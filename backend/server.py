import asyncio
import re
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated, List

from bson import ObjectId
from fastapi import FastAPI, APIRouter, BackgroundTasks, Depends, File, HTTPException, Query, Request, Response, UploadFile
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel
from pydantic import BaseModel, BeforeValidator, ConfigDict, Field, field_validator
import os
import logging
import time
import uuid
import xml.etree.ElementTree as ET
from html import escape

import httpx
import requests
from pymongo import ReturnDocument
from pymongo.errors import DuplicateKeyError
from starlette.concurrency import run_in_threadpool

from clerk_auth import clerk_router, require_user
from emailer import EMAIL_FROM_NAME, send_email
from storage import APP_NAME, get_object, put_object


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# One entry per collection: every field a route filters, sorts or dedupes on. Add the index in the same edit as the query.
INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("timestamp", DESCENDING)], name="timestamp_desc"),
    ],
    "contact_messages": [
        IndexModel([("created_at", DESCENDING)], name="created_at_desc"),
    ],
    "users": [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
    "files": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "photos": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("created_at", DESCENDING)], name="created_at_desc"),
    ],
    "projects": [IndexModel([("id", ASCENDING)], name="id", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:  # one at a time so a bad spec skips only itself
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:  # never block boot on an index; the log line names what to fix
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ---- ObjectId-safe document helpers (never leak raw BSON into responses) ----

def _coerce_oid(v):
    return str(v) if isinstance(v, ObjectId) else v

PyObjectId = Annotated[str, BeforeValidator(_coerce_oid)]

class BaseDocument(BaseModel):
    model_config = ConfigDict(extra="ignore", populate_by_name=True)

    id: PyObjectId = Field(default_factory=lambda: str(ObjectId()), alias="_id")

    def to_mongo(self) -> dict:
        return self.model_dump(by_alias=True)

    @classmethod
    def from_mongo(cls, doc: dict):
        return cls(**doc)

# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

class ContactCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = Field(max_length=180)
    inquiry: str = Field(default="General", max_length=80)
    message: str = Field(min_length=1, max_length=4000)

    @field_validator("email")
    @classmethod
    def valid_email(cls, v: str) -> str:
        v = v.strip().lower()
        if not EMAIL_RE.match(v):
            raise ValueError("invalid email address")
        return v

    @field_validator("name", "message")
    @classmethod
    def not_blank(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("cannot be blank")
        return v.strip()

class ContactMessage(BaseDocument):
    name: str
    email: str
    inquiry: str
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)

    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()

    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks(limit: int = Query(20, ge=1, le=100)):
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit).to_list(limit)

    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])

    return status_checks

# ---------- roles: the site owner is `admin`; anyone else who signs in is `member` (no access) ----------
ROLES = ["admin", "member"]
DEFAULT_ROLE = "member"
RETIRED_ROLES = {}
RANK = {r: len(ROLES) - i for i, r in enumerate(ROLES)}
ENV = "live" if os.environ.get("CLERK_PUBLISHABLE_KEY", "").startswith("pk_live_") else "preview"
IN_ENV = {"env": {"$in": [ENV, None]}}


def effective_role(role) -> str:
    role = RETIRED_ROLES.get(role, role)
    return role if role in ROLES else DEFAULT_ROLE


def _admin_emails() -> list[str]:
    return [e.strip().lower() for e in os.environ.get("ADMIN_EMAIL", "").split(",") if "@" in e]


def _is_admin_email(user_id: str) -> bool:  # one Clerk lookup on first sign-in, never per request
    admins = set(_admin_emails())
    r = requests.get(f"https://api.clerk.com/v1/users/{user_id}", timeout=10,
                     headers={"Authorization": f"Bearer {os.environ['CLERK_SECRET_KEY']}", "User-Agent": "emergent-app"})
    r.raise_for_status()
    return any(e["email_address"].lower() in admins and (e.get("verification") or {}).get("status") == "verified"
               for e in r.json()["email_addresses"])


async def current_member(user: dict = Depends(require_user)) -> dict:
    uid = user["user_id"]
    member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member is None or not member.get("role"):
        role = "admin" if await run_in_threadpool(_is_admin_email, uid) else DEFAULT_ROLE
        await db.users.update_one({"user_id": uid, "role": {"$in": [None, ""]}}, {"$set": {"role": role}})
        try:
            member = await db.users.find_one_and_update(
                {"user_id": uid}, {"$setOnInsert": {"user_id": uid, "role": role}},
                upsert=True, projection={"_id": 0}, return_document=ReturnDocument.AFTER)
        except DuplicateKeyError:
            member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member.get("env") != ENV:
        await db.users.update_one({"user_id": uid}, {"$set": {"env": ENV}})
    return {**member, "env": ENV, "role": effective_role(member["role"])}


def require_role(*roles: str):
    async def check(member: dict = Depends(current_member)) -> dict:
        if member["role"] not in roles:
            raise HTTPException(status_code=403, detail="Not allowed")
        return member
    return check


owner_only = require_role("admin")


@api_router.get("/me")
async def me(member: dict = Depends(current_member)):
    return {"user_id": member["user_id"], "role": member["role"]}


@api_router.get("/users")
async def list_users(admin: dict = Depends(owner_only)):
    people = await db.users.find(IN_ENV, {"_id": 0}).to_list(1000)
    return {"roles": [r for r in ROLES if RANK[r] <= RANK[admin["role"]]],
            "users": [{**p, "role": effective_role(p.get("role"))} for p in people]}


class RoleIn(BaseModel):
    role: str


@api_router.patch("/users/{user_id}/role")
async def set_role(user_id: str, body: RoleIn, admin: dict = Depends(owner_only)):
    if body.role not in ROLES or RANK[body.role] > RANK[admin["role"]]:
        raise HTTPException(status_code=403, detail="Not allowed")
    target = await db.users.find_one({"user_id": user_id, **IN_ENV}, {"_id": 0})
    if target is None:
        raise HTTPException(status_code=404, detail="Not found")
    if (effective_role(target.get("role")) == "admin" and body.role != "admin"
            and await db.users.count_documents({"role": "admin", **IN_ENV}) <= 1):
        raise HTTPException(status_code=409, detail="Keep at least one admin")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": body.role}})
    return {"user_id": user_id, "role": body.role}


# ---------- contact: saved first, then an alert email to the owner ----------
_contact_hits: dict[str, list[float]] = {}
_alert_times: list[float] = []


def _allow(bucket: list[float], limit: int, window: int = 600) -> bool:
    now = time.time()
    bucket[:] = [t for t in bucket if now - t < window]
    if len(bucket) >= limit:
        return False
    bucket.append(now)
    return True


async def _alert_owner(msg: "ContactMessage") -> None:
    to = _admin_emails()
    if not to or not _allow(_alert_times, 8):  # provider allows ~10 sends / 10 min per app
        return
    row = lambda k, v: (f'<tr><td style="padding:6px 16px 6px 0;color:#777;font-size:12px;vertical-align:top">{k}</td>'
                        f'<td style="padding:6px 0;font-size:14px;color:#111">{v}</td></tr>')
    body = escape(msg.message).replace("\n", "<br>")
    html = ('<table role="presentation" width="100%" style="background:#f6f3ea"><tr><td style="padding:28px;font-family:Arial,sans-serif">'
            '<p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;color:#777">NEW MESSAGE FROM YOUR PORTFOLIO</p>'
            f'<h2 style="margin:0 0 18px;font-size:20px;color:#111">{escape(msg.name)} wrote to you</h2>'
            '<table role="presentation">'
            + row("From", f'{escape(msg.name)} &middot; <a href="mailto:{escape(msg.email, quote=True)}" style="color:#111">{escape(msg.email)}</a>')
            + row("About", escape(msg.inquiry)) + row("Message", body) +
            '</table>'
            f'<p style="margin:22px 0 0;font-size:12px;color:#888">Sent by {escape(EMAIL_FROM_NAME)}, the portfolio of Arpan Chatterjee. '
            'The message is also saved in your Studio. We never ask for passwords or card details by email.</p>'
            '</td></tr></table>')
    try:
        await send_email(to=to, subject=f"New portfolio message from {msg.name}"[:120], html=html,
                         idempotency_key=f"contact-{msg.id}")
        await db.contact_messages.update_one({"_id": msg.id}, {"$set": {"alerted": True}})
    except Exception as exc:  # the message is already saved; the owner still sees it in the Studio
        logger.warning("contact alert not sent for %s: %s", msg.id, getattr(exc, "detail", exc))


@api_router.post("/contact", status_code=201)
async def create_contact_message(input: ContactCreate, request: Request, background: BackgroundTasks):
    ip = (request.headers.get("x-forwarded-for") or (request.client.host if request.client else "")).split(",")[0].strip()
    if not _allow(_contact_hits.setdefault(ip, []), 5):
        raise HTTPException(429, "Too many messages from this connection. Try again in a few minutes.")
    msg = ContactMessage(**input.model_dump())
    await db.contact_messages.insert_one(msg.to_mongo())
    background.add_task(_alert_owner, msg)
    return {"id": msg.id, "received": True}


@api_router.get("/contact", response_model=List[ContactMessage])
async def list_contact_messages(limit: int = Query(50, ge=1, le=100), _: dict = Depends(owner_only)):
    docs = await db.contact_messages.find().sort("created_at", -1).limit(limit).to_list(limit)
    return [ContactMessage.from_mongo(d) for d in docs]


# ---------- media: owner uploads, public reads (portfolio images are public by design) ----------
MIME_TYPES = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}
MAX_BYTES = 12 * 1024 * 1024


@api_router.post("/upload")
async def upload(file: UploadFile = File(...), owner: dict = Depends(owner_only)):
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "That image is over 12 MB. Export a smaller version and try again.")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else ""
    if ext not in MIME_TYPES:
        raise HTTPException(415, "Only JPG, PNG or WebP images can be uploaded.")
    path = f"{APP_NAME}/uploads/{owner['user_id']}/{uuid.uuid4()}.{ext}"
    try:
        result = await run_in_threadpool(put_object, path, data, MIME_TYPES[ext])
    except requests.HTTPError as exc:
        code = exc.response.status_code
        msg = {402: "Storage is paused: the account is out of credits.", 403: "File storage is turned off for this account.",
               439: "The storage quota is full."}.get(code, "Storage is busy. Try again in a moment.")
        raise HTTPException(503, msg)
    except RuntimeError:
        raise HTTPException(503, "File storage is not set up yet.")
    record = {"id": str(uuid.uuid4()), "owner_id": owner["user_id"], "storage_path": result["path"],
              "original_filename": file.filename, "content_type": MIME_TYPES[ext], "size": result["size"],
              "is_deleted": False, "created_at": datetime.now(timezone.utc).isoformat()}
    await db.files.insert_one(record.copy())
    return {"id": record["id"], "url": f"/api/media/{record['id']}"}


@api_router.get("/media/{file_id}")
async def media(file_id: str):
    record = await db.files.find_one({"id": file_id, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(404, "File not found")
    try:
        data, _ = await run_in_threadpool(get_object, record["storage_path"])
    except Exception:
        raise HTTPException(502, "The image could not be loaded right now.")
    return Response(content=data, media_type=record["content_type"],
                    headers={"Cache-Control": "public, max-age=31536000, immutable"})


async def _live_file_ids(ids: list[str]) -> list[str]:
    found = await db.files.find({"id": {"$in": ids}, "is_deleted": False}, {"_id": 0, "id": 1}).to_list(len(ids) or 1)
    ok = {f["id"] for f in found}
    return [i for i in ids if i in ok]


# ---------- archive photos ----------
class PhotoIn(BaseModel):
    file_id: str = Field(max_length=64)
    place: str = Field(min_length=1, max_length=40)
    caption: str = Field(default="", max_length=200)
    meta: str = Field(default="", max_length=80)


@api_router.post("/photos", status_code=201)
async def add_photo(body: PhotoIn, _: dict = Depends(owner_only)):
    if not await _live_file_ids([body.file_id]):
        raise HTTPException(404, "Upload not found")
    doc = {"id": str(uuid.uuid4()), **body.model_dump(), "created_at": datetime.now(timezone.utc).isoformat()}
    await db.photos.insert_one(doc.copy())
    return doc


@api_router.delete("/photos/{photo_id}")
async def delete_photo(photo_id: str, _: dict = Depends(owner_only)):
    doc = await db.photos.find_one_and_delete({"id": photo_id})
    if not doc:
        raise HTTPException(404, "Not found")
    await db.files.update_one({"id": doc["file_id"]}, {"$set": {"is_deleted": True}})
    return {"deleted": True}


# ---------- projects the owner adds later (the six original case studies ship with the site) ----------
STATIONS = {"strategy", "research", "prototyping", "systems", "enterprise", "fintech", "ai"}


class ProjectIn(BaseModel):
    station: str
    name: str = Field(min_length=1, max_length=80)
    industry: str = Field(default="", max_length=80)
    role: str = Field(default="", max_length=120)
    year: str = Field(default="", max_length=20)
    headline: str = Field(default="", max_length=160)
    desc: str = Field(default="", max_length=600)
    url: str = Field(default="", max_length=300)
    tags: List[str] = Field(default_factory=list, max_length=8)
    sections: List[str] = Field(default_factory=list, max_length=6)  # context, challenge, research, thinking, solution, impact
    cover: str = Field(default="", max_length=64)
    screens: List[str] = Field(default_factory=list, max_length=12)

    @field_validator("url")
    @classmethod
    def https_only(cls, v: str) -> str:
        v = v.strip()
        if v and not v.startswith("https://"):
            raise ValueError("link must start with https://")
        return v


async def _project_data(body: ProjectIn) -> dict:
    if body.station not in STATIONS:
        raise HTTPException(422, "Unknown workshop station")
    data = body.model_dump()
    data["sections"] = [x[:4000] for x in data["sections"]]
    data["tags"] = [t[:30] for t in data["tags"] if t.strip()]
    data["screens"] = await _live_file_ids(data["screens"])
    data["cover"] = (await _live_file_ids([data["cover"]]) or [""])[0] if data["cover"] else ""
    return data


@api_router.post("/projects", status_code=201)
async def add_project(body: ProjectIn, _: dict = Depends(owner_only)):
    doc = {"id": str(uuid.uuid4()), **await _project_data(body), "created_at": datetime.now(timezone.utc).isoformat()}
    await db.projects.insert_one(doc.copy())
    return doc


@api_router.put("/projects/{project_id}")
async def update_project(project_id: str, body: ProjectIn, _: dict = Depends(owner_only)):
    doc = await db.projects.find_one_and_update({"id": project_id}, {"$set": await _project_data(body)},
                                                projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    if not doc:
        raise HTTPException(404, "Not found")
    return doc


@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str, _: dict = Depends(owner_only)):
    if (await db.projects.delete_one({"id": project_id})).deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"deleted": True}


@api_router.get("/site")
async def site():
    photos = await db.photos.find({}, {"_id": 0}).sort("created_at", -1).to_list(300)
    projects = await db.projects.find({}, {"_id": 0}).sort("created_at", 1).to_list(100)
    return {"photos": photos, "projects": projects}


# ---------- Moto Yatra: latest uploads from the channel's public feed ----------
YT_FEED = "https://www.youtube.com/feeds/videos.xml?channel_id=UCcyvmmddSDoEJmwv3PgcEgA"
_videos = {"at": 0.0, "items": []}
_NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


@api_router.get("/videos")
async def videos():
    if time.time() - _videos["at"] > 1800:
        _videos["at"] = time.time()  # also backs off for 30 min after a failed fetch
        try:
            async with httpx.AsyncClient(timeout=10) as http:
                resp = await http.get(YT_FEED)
            resp.raise_for_status()
            items = []
            for e in ET.fromstring(resp.text).findall("a:entry", _NS)[:6]:
                vid = e.findtext("yt:videoId", "", _NS)
                href = (e.find("a:link", _NS).get("href") if e.find("a:link", _NS) is not None else "")
                items.append({"id": vid, "title": e.findtext("a:title", "", _NS), "published": e.findtext("a:published", "", _NS),
                              "short": "/shorts/" in href, "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
                              "poster": f"https://i.ytimg.com/vi/{vid}/{'oar2' if '/shorts/' in href else 'maxresdefault'}.jpg"})
            _videos["items"] = [i for i in items if re.fullmatch(r"[\w-]{6,20}", i["id"])]
        except Exception as exc:
            logger.warning("Moto Yatra feed unavailable: %s", exc)
    return {"videos": _videos["items"]}


# Include the router in the main app
app.include_router(api_router)
app.include_router(clerk_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def start_index_build():
    app.state.index_task = asyncio.create_task(ensure_indexes())  # background: a big index build must not block boot

@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()  # stop a build still running before its client closes
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
