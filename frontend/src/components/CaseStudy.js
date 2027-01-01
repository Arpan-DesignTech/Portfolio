import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";

const Html = ({ html, as: Tag = "div", className }) => <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;

function Chapter({ c, i }) {
    const empty = !c.intro && !c.html && !c.text;
    return (
        <li data-testid={`case-chapter-${i}`} className="grid gap-4 border-t border-white/10 py-10 md:grid-cols-[120px_1fr] md:gap-10 md:py-14">
            <div className="mono text-[11px] uppercase tracking-[0.2em] text-[#c8f04a]">0{i + 1}</div>
            <div className="case-body min-w-0">
                <h3 className="font-display text-2xl font-semibold sm:text-3xl">{c.title}</h3>
                {c.intro && <Html html={`<p>${c.intro}</p>`} />}
                {c.text && c.text.split(/\n+/).map((p, k) => <p key={k}>{p}</p>)}
                {c.question && <p className="font-serif-ed !mt-6 !max-w-[30em] text-2xl !leading-tight !text-[#f1ecdf] sm:text-3xl">{c.question}</p>}
                {c.html && <Html html={c.html} />}
                {c.note && <p className="fn">{c.note}</p>}
                {empty && <p><span className="ph-tag">Not written yet</span></p>}
            </div>
        </li>
    );
}

// Full case study. The six original studies render Arpan's own markup; later
// projects render the plain text and uploads saved from /studio.
export default function CaseStudy({ project, onClose, onNext, nextName }) {
    const closeRef = useRef(null), scroller = useRef(null);
    useEffect(() => {
        if (!project) return;
        closeRef.current?.focus();
        scroller.current?.scrollTo(0, 0);
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [project, onClose]);

    return (
        <AnimatePresence>
            {project && (
                <motion.div key="case" role="dialog" aria-modal="true" aria-labelledby="case-title" data-testid="case-study"
                    initial={{ clipPath: "circle(0% at 50% 60%)" }} animate={{ clipPath: "circle(150% at 50% 60%)" }} exit={{ clipPath: "circle(0% at 50% 60%)" }}
                    transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }} className="fixed inset-0 z-50 bg-[#0e0e0c]">
                    <div ref={scroller} data-lenis-prevent className="h-full overflow-y-auto overscroll-contain">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#0e0e0c]/90 px-5 py-4 backdrop-blur md:px-12">
                            <p className="mono text-[10px] uppercase tracking-[0.22em] text-[#a39d8f]">Case study · {project.industry}</p>
                            <button ref={closeRef} data-testid="case-close" onClick={onClose} aria-label="Close case study" className="hud-btn flex items-center gap-2">
                                <X size={12} /> Close
                            </button>
                        </div>
                        <div className="mx-auto max-w-6xl px-5 pb-24 md:px-12">
                            <header className="grid gap-8 py-12 md:grid-cols-[1.3fr_1fr] md:items-end md:py-20">
                                <div>
                                    <span className="block h-1 w-16 rounded-full" style={{ background: project.color }} />
                                    <h2 id="case-title" data-testid="case-title" className="font-display mt-6 text-4xl font-semibold uppercase sm:text-5xl lg:text-6xl">
                                        {project.name} {project.sub && <span className="text-[#a39d8f]">· {project.sub}</span>}
                                    </h2>
                                    {project.headline && <p className="font-serif-ed mt-5 text-2xl italic text-[#f1ecdf] sm:text-3xl">{project.headline}</p>}
                                </div>
                                <div>
                                    <p className="text-sm leading-relaxed text-[#d5cfc0] sm:text-base">{project.desc}</p>
                                    <dl className="mono mt-6 grid grid-cols-2 gap-4 text-[10px] uppercase tracking-[0.16em] text-[#a39d8f]">
                                        <div><dt>Role</dt><dd className="mt-1 text-[#f1ecdf]">{project.role || "—"}</dd></div>
                                        {project.year && <div><dt>Year</dt><dd className="mt-1 text-[#f1ecdf]">{project.year}</dd></div>}
                                    </dl>
                                    <ul className="mt-5 flex flex-wrap gap-2">
                                        {project.tags.map((t) => <li key={t} className="hairline rounded-full px-3 py-1 text-xs text-[#d5cfc0]">{t}</li>)}
                                    </ul>
                                    {project.url && (
                                        <a data-testid="case-external-link" href={project.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-sm text-[#c8f04a] underline underline-offset-4">
                                            {project.urlLabel || `Visit ${project.url.replace(/^https:\/\/(www\.)?/, "").replace(/\/.*$/, "")}`} <ArrowUpRight size={14} />
                                        </a>
                                    )}
                                </div>
                            </header>
                            {project.cover ? (
                                <motion.img initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8 }}
                                    src={project.cover} alt={`${project.name} screens`} className="w-full rounded-2xl" style={{ background: project.color }} />
                            ) : (
                                <div className="flex aspect-[16/7] items-center justify-center rounded-2xl border border-dashed border-white/20"><span className="ph-tag">Cover image needed</span></div>
                            )}
                            <ol className="mt-10">{project.chapters.map((c, i) => <Chapter key={c.title} c={c} i={i} />)}</ol>
                            {project.screens?.length > 0 && (
                                <div className="case-body"><div className="sh dk">{project.screens.map((s) => <figure key={s}><img loading="lazy" src={s} alt={`${project.name} screen`} /></figure>)}</div></div>
                            )}
                            <button data-testid="case-next" onClick={onNext} className="group mt-10 flex w-full items-center justify-between border-t border-white/10 pt-10 text-left">
                                <span>
                                    <span className="mono block text-[10px] uppercase tracking-[0.22em] text-[#a39d8f]">Next project</span>
                                    <span className="font-display mt-2 block text-3xl font-semibold uppercase transition-colors group-hover:text-[#c8f04a] sm:text-5xl">{nextName}</span>
                                </span>
                                <ArrowRight className="transition-transform duration-500 group-hover:translate-x-2" size={32} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
