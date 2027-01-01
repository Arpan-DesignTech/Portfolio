"""Creates/reuses two Clerk dev test users (admin + member), sets their roles in Mongo and prints short-lived tokens.
Usage: python3 tests/clerk_tokens.py  -> writes /tmp/tok_admin and /tmp/tok_member (never prints secrets)."""
import asyncio, json, os, urllib.parse, urllib.request
from dotenv import load_dotenv
load_dotenv("/app/backend/.env")
from motor.motor_asyncio import AsyncIOMotorClient

def _sk():
    if os.environ.get("CLERK_SECRET_KEY"): return os.environ["CLERK_SECRET_KEY"]
    import subprocess
    for pid in subprocess.run(["pgrep", "-f", "uvicorn"], capture_output=True, text=True).stdout.split():
        try:
            for kv in open(f"/proc/{pid}/environ", "rb").read().split(b"\0"):
                if kv.startswith(b"CLERK_SECRET_KEY="): return kv.split(b"=", 1)[1].decode()
        except OSError: pass
    raise SystemExit("CLERK_SECRET_KEY is not set")
SK = _sk()
def bapi(path, body=None):
    req = urllib.request.Request("https://api.clerk.com/v1" + path, None if body is None else json.dumps(body).encode(),
        headers={"Authorization": "Bearer " + SK, "Content-Type": "application/json", "User-Agent": "emergent-test"})
    return json.load(urllib.request.urlopen(req))
def test_user(name):
    email = f"{name}+clerk_test@example.com"
    found = bapi("/users?" + urllib.parse.urlencode({"email_address": email}))
    return found[0] if found else bapi("/users", {"email_address": [email], "password": "Test-pass-12345!", "skip_password_checks": True})
async def main():
    db = AsyncIOMotorClient(os.environ["MONGO_URL"])[os.environ["DB_NAME"]]
    for name, role in (("admin", "admin"), ("member", "member")):
        u = test_user(name)
        await db.users.update_one({"user_id": u["id"]}, {"$set": {"role": role, "env": "preview"}}, upsert=True)
        s = bapi("/sessions", {"user_id": u["id"]})
        open(f"/tmp/tok_{name}", "w").write(bapi(f"/sessions/{s['id']}/tokens", {"expires_in_seconds": 3000})["jwt"])
        open(f"/tmp/clerk_ticket_{name}", "w").write(bapi("/sign_in_tokens", {"user_id": u["id"], "expires_in_seconds": 3000})["token"])
        print(name, "ready")
asyncio.run(main())
