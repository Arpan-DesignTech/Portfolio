import { useCallback, useEffect, useState } from "react";
import staticProjects from "@/data/projects.json";
import { CASE_CHAPTERS } from "@/content";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const mediaUrl = (id) => `${API}/media/${id}`;

// Projects added in /studio are plain text + uploads; give them the same
// shape as the six original case studies so one renderer shows both.
const fromStudio = (p) => ({
    id: p.id, station: p.station, name: p.name, sub: "", industry: p.industry, role: p.role, year: p.year,
    url: p.url, urlLabel: "", headline: p.headline, desc: p.desc, tags: p.tags || [], color: "#5d6b3c", ink: "#fff",
    cover: p.cover ? mediaUrl(p.cover) : "",
    chapters: CASE_CHAPTERS.map((title, i) => ({ title, text: (p.sections || [])[i] || "" })),
    screens: (p.screens || []).map(mediaUrl), raw: p,
});

export function useSite() {
    const [data, setData] = useState({ projects: staticProjects, photos: [], videos: [], added: [] });
    const reload = useCallback(async () => {
        const get = (path) => fetch(`${API}${path}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        const [site, vids] = await Promise.all([get("/site"), get("/videos")]);
        setData({
            projects: [...staticProjects, ...(site?.projects || []).map(fromStudio)],
            added: site?.projects || [], photos: site?.photos || [], videos: vids?.videos || [],
        });
    }, []);
    useEffect(() => { reload(); }, [reload]);
    return { ...data, reload };
}
