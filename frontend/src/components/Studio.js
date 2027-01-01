import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserButton, useAuth } from "@clerk/react";
import { toast } from "sonner";
import { Trash2, Upload } from "lucide-react";
import { CASE_CHAPTERS, PLACES, STATIONS } from "@/content";
import { API, mediaUrl } from "@/lib/site";

const field = "w-full rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2.5 text-sm text-[#f1ecdf] placeholder:text-stone-500 focus:border-lime-300/60 focus:outline-none";
const Label = ({ children }) => <span className="mono mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-[#a39d8f]">{children}</span>;
const BLANK = { station: "strategy", name: "", industry: "", role: "", year: "", headline: "", desc: "", url: "", tags: "", sections: ["", "", "", "", "", ""], cover: "", screens: [] };

// shrink big camera files in the browser so uploads stay quick
async function shrink(file) {
    if (file.size < 1.5e6 || !/jpe?g|png|webp/.test(file.type)) return file;
    const img = await createImageBitmap(file), k = Math.min(1, 2400 / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
    return new File([blob], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
}

export default function Studio() {
    const { getToken } = useAuth();
    const [me, setMe] = useState(null);
    const [tab, setTab] = useState("projects");
    const [site, setSite] = useState({ projects: [], photos: [] });
    const [messages, setMessages] = useState([]);
    const [people, setPeople] = useState({ roles: [], users: [] });
    const [busy, setBusy] = useState(false);
    const [form, setForm] = useState(BLANK);
    const [editing, setEditing] = useState(null);
    const [photo, setPhoto] = useState({ place: PLACES[0].id, other: "", caption: "", meta: "" });

    const call = useCallback(async (path, opts = {}) => {
        const res = await fetch(`${API}${path}`, { ...opts, headers: { ...(opts.body && !(opts.body instanceof FormData) ? { "Content-Type": "application/json" } : {}), Authorization: `Bearer ${await getToken()}` } });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "That did not work. Check the fields and try again.");
        return data;
    }, [getToken]);
    const load = useCallback(async () => {
        const [s, m, u] = await Promise.all([fetch(`${API}/site`).then((r) => r.json()), call("/contact"), call("/users")]);
        setSite(s); setMessages(m); setPeople(u);
    }, [call]);
    useEffect(() => { call("/me").then((m) => { setMe(m); if (m.role === "admin") load().catch((e) => toast.error(e.message)); }).catch(() => setMe({ role: "error" })); }, [call, load]);

    const run = async (fn, ok) => { setBusy(true); try { await fn(); ok && toast.success(ok); await load(); } catch (e) { toast.error(e.message); } finally { setBusy(false); } };
    const uploadOne = async (file) => { const fd = new FormData(); fd.append("file", await shrink(file)); return (await call("/upload", { method: "POST", body: fd })).id; };

    const addPhotos = (files) => run(async () => {
        const place = photo.place === "__other" ? photo.other.trim() : photo.place;
        if (!place) throw new Error("Name the place first.");
        for (const f of files) await call("/photos", { method: "POST", body: JSON.stringify({ file_id: await uploadOne(f), place, caption: photo.caption, meta: photo.meta }) });
    }, "Added to the archive");
    const saveProject = (e) => { e.preventDefault(); run(async () => {
        const body = JSON.stringify({ ...form, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) });
        await call(editing ? `/projects/${editing}` : "/projects", { method: editing ? "PUT" : "POST", body });
        setForm(BLANK); setEditing(null);
    }, "Project saved. It is live on the site now."); };
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    if (!me) return <div className="flex min-h-screen items-center justify-center bg-[#0e0e0c]"><p className="mono text-xs text-[#a39d8f]">Opening the studio…</p></div>;
    if (me.role !== "admin") return (
        <div data-testid="studio-denied" className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#0e0e0c] px-6 text-center">
            <h1 className="font-display text-3xl font-semibold uppercase">This room is for the site owner.</h1>
            <p className="max-w-sm text-sm text-[#a39d8f]">{me.role === "error" ? "Your session could not be checked. Refresh to try again." : "You are signed in, but this account cannot edit the portfolio."}</p>
            <div className="flex items-center gap-4"><UserButton /><Link to="/" className="btn-ghost">Back to the portfolio</Link></div>
        </div>
    );

    return (
        <div data-testid="studio-root" className="min-h-screen bg-[#0e0e0c] px-5 pb-24 pt-6 md:px-12">
            <header className="flex items-center justify-between">
                <div><p className="eyebrow">Owner studio</p><h1 className="font-display mt-2 text-3xl font-semibold uppercase sm:text-4xl">Update the portfolio</h1></div>
                <div className="flex items-center gap-4"><Link to="/" data-testid="studio-view-site" className="hud-btn">View site</Link><UserButton /></div>
            </header>
            <nav className="mt-8 flex flex-wrap gap-2">
                {[["projects", "Projects"], ["photos", "Photos"], ["messages", `Messages (${messages.length})`], ["people", "People"]].map(([id, label]) => (
                    <button key={id} data-testid={`studio-tab-${id}`} onClick={() => setTab(id)} aria-current={tab === id} className="hud-btn">{label}</button>
                ))}
            </nav>

            {tab === "projects" && (
                <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
                    <div>
                        <p className="text-sm leading-relaxed text-[#a39d8f]">Your six original case studies are built into the site. Projects you add here appear at their workshop station and in Selected work straight away.</p>
                        <ul className="mt-5 space-y-2">
                            {site.projects.map((p) => (
                                <li key={p.id} data-testid={`studio-project-${p.id}`} className="hairline flex items-center justify-between gap-3 rounded-lg p-3">
                                    <span><span className="font-display font-semibold">{p.name}</span><span className="block text-xs text-[#a39d8f]">{STATIONS.find((s) => s.id === p.station)?.capability}</span></span>
                                    <span className="flex gap-2">
                                        <button className="hud-btn" onClick={() => { setEditing(p.id); setForm({ ...BLANK, ...p, tags: (p.tags || []).join(", "), sections: [...(p.sections || []), "", "", "", "", "", ""].slice(0, 6) }); }}>Edit</button>
                                        <button aria-label={`Delete ${p.name}`} data-testid={`project-delete-${p.id}`} className="hud-btn" onClick={() => window.confirm(`Delete ${p.name}?`) && run(() => call(`/projects/${p.id}`, { method: "DELETE" }), "Project removed")}><Trash2 size={12} /></button>
                                    </span>
                                </li>
                            ))}
                            {!site.projects.length && <li className="text-sm text-[#a39d8f]">No added projects yet.</li>}
                        </ul>
                    </div>
                    <form onSubmit={saveProject} data-testid="studio-project-form" className="hairline space-y-4 rounded-2xl p-5">
                        <h2 className="font-display text-xl font-semibold uppercase">{editing ? "Edit project" : "Add a project"}</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label><Label>Project name</Label><input data-testid="project-name" required className={field} value={form.name} onChange={set("name")} /></label>
                            <label><Label>Workshop station</Label><select data-testid="project-station" className={field} value={form.station} onChange={set("station")}>{STATIONS.map((s) => <option key={s.id} value={s.id} className="bg-[#171715]">{s.no} · {s.capability}</option>)}</select></label>
                            <label><Label>Industry</Label><input className={field} value={form.industry} onChange={set("industry")} /></label>
                            <label><Label>Your role</Label><input className={field} value={form.role} onChange={set("role")} /></label>
                            <label><Label>Year</Label><input className={field} value={form.year} onChange={set("year")} /></label>
                            <label><Label>Link (https://)</Label><input className={field} value={form.url} onChange={set("url")} placeholder="https://" /></label>
                        </div>
                        <label className="block"><Label>Headline</Label><input className={field} value={form.headline} onChange={set("headline")} /></label>
                        <label className="block"><Label>Short description</Label><textarea rows={2} className={field} value={form.desc} onChange={set("desc")} /></label>
                        <label className="block"><Label>Tags (comma separated)</Label><input className={field} value={form.tags} onChange={set("tags")} /></label>
                        {CASE_CHAPTERS.map((t, i) => (
                            <label key={t} className="block"><Label>0{i + 1} · {t}</Label><textarea data-testid={`project-section-${i}`} rows={3} className={field} value={form.sections[i]} onChange={(e) => setForm((f) => ({ ...f, sections: f.sections.map((s, k) => (k === i ? e.target.value : s)) }))} /></label>
                        ))}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block"><Label>Cover image</Label><input data-testid="project-cover" type="file" accept="image/jpeg,image/png,image/webp" className="text-xs" disabled={busy}
                                onChange={(e) => e.target.files[0] && run(async () => { const id = await uploadOne(e.target.files[0]); setForm((f) => ({ ...f, cover: id })); })} />{form.cover && <img src={mediaUrl(form.cover)} alt="" className="mt-2 h-20 rounded" />}</label>
                            <label className="block"><Label>Screens ({form.screens.length}/12)</Label><input data-testid="project-screens" type="file" multiple accept="image/jpeg,image/png,image/webp" className="text-xs" disabled={busy}
                                onChange={(e) => run(async () => { const ids = []; for (const f of e.target.files) ids.push(await uploadOne(f)); setForm((f) => ({ ...f, screens: [...f.screens, ...ids].slice(0, 12) })); })} /></label>
                        </div>
                        <div className="flex gap-3">
                            <button data-testid="project-save" disabled={busy} className="btn-primary disabled:opacity-50">{busy ? "Working…" : editing ? "Save changes" : "Publish project"}</button>
                            {editing && <button type="button" className="btn-ghost" onClick={() => { setEditing(null); setForm(BLANK); }}>Cancel</button>}
                        </div>
                    </form>
                </div>
            )}

            {tab === "photos" && (
                <div className="mt-8">
                    <div className="hairline grid gap-4 rounded-2xl p-5 md:grid-cols-4">
                        <label><Label>Place</Label><select data-testid="photo-place" className={field} value={photo.place} onChange={(e) => setPhoto({ ...photo, place: e.target.value })}>{PLACES.map((p) => <option key={p.id} className="bg-[#171715]">{p.id}</option>)}<option value="__other" className="bg-[#171715]">Another place…</option></select>
                            {photo.place === "__other" && <input className={`${field} mt-2`} placeholder="Place name" value={photo.other} onChange={(e) => setPhoto({ ...photo, other: e.target.value })} />}</label>
                        <label><Label>Caption (optional)</Label><input className={field} value={photo.caption} onChange={(e) => setPhoto({ ...photo, caption: e.target.value })} /></label>
                        <label><Label>Camera note (optional)</Label><input className={field} placeholder="35mm · f/2.8" value={photo.meta} onChange={(e) => setPhoto({ ...photo, meta: e.target.value })} /></label>
                        <label className="btn-primary flex cursor-pointer items-center justify-center gap-2 self-end"><Upload size={14} /> {busy ? "Uploading…" : "Choose photos"}
                            <input data-testid="photo-files" type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => e.target.files.length && addPhotos([...e.target.files])} /></label>
                    </div>
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                        {site.photos.map((p) => (
                            <figure key={p.id} data-testid={`studio-photo-${p.id}`} className="relative">
                                <img src={mediaUrl(p.file_id)} alt={p.caption} loading="lazy" className="aspect-square w-full rounded-md object-cover" />
                                <figcaption className="mono mt-1 text-[9px] uppercase tracking-[0.14em] text-[#a39d8f]">{p.place}</figcaption>
                                <button aria-label="Delete photo" data-testid={`photo-delete-${p.id}`} onClick={() => run(() => call(`/photos/${p.id}`, { method: "DELETE" }), "Photo removed")} className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1.5 text-white hover:text-[#c8f04a]"><Trash2 size={12} /></button>
                            </figure>
                        ))}
                    </div>
                    {!site.photos.length && <p className="mt-6 text-sm text-[#a39d8f]">No photos yet. Pick a place and choose your original frames; they appear in Chapter 05 immediately.</p>}
                </div>
            )}

            {tab === "messages" && (
                <ul className="mt-8 space-y-3" data-testid="studio-messages">
                    {messages.map((m) => (
                        <li key={m.id} className="hairline rounded-xl p-4">
                            <p className="mono text-[10px] uppercase tracking-[0.16em] text-[#c8f04a]">{m.inquiry} · {new Date(m.created_at).toLocaleString()}</p>
                            <p className="mt-2 font-medium">{m.name} · <a className="text-[#c8f04a] underline" href={`mailto:${m.email}`}>{m.email}</a></p>
                            <p className="mt-2 whitespace-pre-wrap text-sm text-[#d5cfc0]">{m.message}</p>
                        </li>
                    ))}
                    {!messages.length && <li className="text-sm text-[#a39d8f]">No messages yet. New ones are also emailed to you.</li>}
                </ul>
            )}

            {tab === "people" && (
                <ul className="mt-8 space-y-2" data-testid="studio-people">
                    {people.users.map((u) => (
                        <li key={u.user_id} className="hairline flex items-center justify-between gap-3 rounded-lg p-3">
                            <span className="mono truncate text-xs">{u.user_id}{u.user_id === me.user_id && " (you)"}</span>
                            <select aria-label="Role" className={`${field} !w-36`} value={u.role} onChange={(e) => run(() => call(`/users/${u.user_id}/role`, { method: "PATCH", body: JSON.stringify({ role: e.target.value }) }), "Role updated")}>
                                {people.roles.map((r) => <option key={r} className="bg-[#171715]">{r}</option>)}
                            </select>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
