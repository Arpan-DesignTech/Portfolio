import { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Play, X } from "lucide-react";
import { CHAPTERS, DESIGNER, EDUCATION, EXPERTISE, PLACES, PROCESS, STATIONS, TIMELINE, TOOLS } from "@/content";
import { mediaUrl } from "@/lib/site";
import ContactForm from "./ContactForm";

const ease = [0.16, 1, 0.3, 1];
export const Beat = ({ ch, from, to, className = "", children, ...rest }) => (
    <div data-beat={`${ch}:${from}:${to}`} className={`absolute ${className}`} {...rest}>{children}</div>
);
const Lines = ({ lines, className }) => (
    <span className={className}>{lines.map((l) => <span key={l} className="mask-line"><span>{l}</span></span>)}</span>
);
const Reveal = ({ children, delay = 0, className }) => (
    <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-12% 0px" }} transition={{ duration: 0.9, ease, delay }}>
        {children}
    </motion.div>
);
const Eyebrow = ({ i }) => <p className="eyebrow">Chapter {CHAPTERS[i].no} — {CHAPTERS[i].title}</p>;
const PAD = "left-6 right-6 md:left-16 md:right-24";

export function FirstFrame() {
    return (
        <>
            <Beat ch={0} from={-1} to={0.46} className={`${PAD} bottom-[16vh]`}>
                <Eyebrow i={0} />
                <h1 data-testid="hero-headline" className="font-display mt-5 max-w-5xl text-[1.9rem] font-semibold uppercase leading-[0.98] sm:text-5xl lg:text-7xl">
                    <Lines lines={["The world looks", "different when you", "start observing."]} />
                </h1>
                <p className="mono mt-6 text-[10px] uppercase tracking-[0.22em] text-[#a39d8f]">Scroll to travel ↓</p>
            </Beat>
            <Beat ch={0} from={0.54} to={1.2} className={`${PAD} bottom-[14vh] md:left-auto md:w-[36rem]`}>
                <p className="font-serif-ed text-3xl leading-tight sm:text-4xl lg:text-5xl">“{DESIGNER.statement}”</p>
                <div className="mt-7 border-l border-[#c8f04a] pl-4">
                    <p className="font-display text-lg font-semibold uppercase">{DESIGNER.name}</p>
                    <p className="mt-1 text-sm text-[#d5cfc0]">{DESIGNER.role}</p>
                    <p className="text-sm text-[#a39d8f]">Founder of {DESIGNER.studio} · {DESIGNER.siteTitle}</p>
                </div>
            </Beat>
        </>
    );
}

export function City() {
    return (
        <>
            <Beat ch={1} from={0.2} to={0.5} className={`${PAD} top-[22vh]`}>
                <Eyebrow i={1} />
                <h2 className="font-display mt-5 max-w-3xl text-4xl font-semibold uppercase leading-[0.98] sm:text-5xl lg:text-6xl">
                    <Lines lines={["From the mountains", "to Bengaluru."]} />
                </h2>
            </Beat>
            <Beat ch={1} from={0.56} to={0.86} className={`${PAD} bottom-[16vh] md:w-[34rem]`}>
                <p className="font-serif-ed text-3xl leading-tight sm:text-4xl">{DESIGNER.creed.join(" ")}</p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#d5cfc0] sm:text-base">The same eye that frames a ridge line reads a city: its systems, its flows, the people moving through them.</p>
            </Beat>
            <Beat ch={1} from={0.86} to={1.2} className="inset-x-6 bottom-[18vh] text-center">
                <p className="mono text-[11px] uppercase tracking-[0.3em] text-[#c8f04a]">{DESIGNER.studio} · step inside</p>
            </Beat>
        </>
    );
}

function StationCard({ station, projects, onOpen }) {
    return (
        <motion.div key={station.id} data-testid={`station-card-${station.id}`} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease }}
            className="glass hairline pointer-events-auto absolute bottom-16 left-4 right-4 rounded-2xl p-5 md:bottom-20 md:left-16 md:right-auto md:w-[30rem] md:p-6">
            <p className="mono text-[10px] uppercase tracking-[0.2em] text-[#c8f04a]">Station {station.no} / 07</p>
            <h3 className="font-display mt-2 text-2xl font-semibold uppercase leading-none sm:text-3xl">{station.capability}</h3>
            <div className="mt-4 space-y-4">
                {projects.map((p) => (
                    <button key={p.id} data-testid={`open-case-${p.id}`} onClick={() => onOpen(p)} className="frame-hover group flex w-full items-center gap-4 text-left">
                        <span className="block h-16 w-24 flex-none overflow-hidden rounded-lg sm:h-20 sm:w-32" style={{ background: p.color }}>
                            {p.cover && <img src={p.cover} alt="" loading="lazy" className="h-full w-full object-cover" />}
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="font-display block text-lg font-semibold">{p.name}{p.sub ? ` · ${p.sub}` : ""}</span>
                            <span className="block truncate text-xs text-[#a39d8f]">{[p.industry, p.role, p.year].filter(Boolean).join(" · ")}</span>
                            <span className="mono mt-1.5 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#c8f04a]">Open case study <ArrowRight size={11} className="transition-transform group-hover:translate-x-1" /></span>
                        </span>
                    </button>
                ))}
                {projects.length === 0 && (
                    <div>
                        <p className="text-sm leading-relaxed text-[#d5cfc0]">{station.note}</p>
                        <p className="mono mt-3 text-[10px] uppercase tracking-[0.16em] text-[#c8f04a]">Case study in progress</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
}

export function Workshop({ station, projects, onOpen, onStation }) {
    const s = STATIONS[station];
    return (
        <>
            <Beat ch={2} from={0.005} to={0.05} className={`${PAD} bottom-[18vh]`}>
                <Eyebrow i={2} />
                <h2 className="font-display mt-5 max-w-3xl text-4xl font-semibold uppercase leading-[0.98] sm:text-5xl lg:text-6xl">
                    <Lines lines={["Where loose thoughts", "become refined", "interfaces."]} />
                </h2>
            </Beat>
            <Beat ch={2} from={0.045} to={0.84} className="inset-x-0 top-[84px] flex justify-center md:top-24">
                <div data-testid="station-index" className="flex gap-1.5">
                    {STATIONS.map((x, i) => (
                        <button key={x.id} data-testid={`station-jump-${i}`} onClick={() => onStation(i)} aria-label={`Station ${x.no}: ${x.capability}`} aria-current={i === station} className="hud-btn !px-2.5">{x.no}</button>
                    ))}
                </div>
            </Beat>
            <AnimatePresence mode="wait">
                {s && <StationCard key={s.id} station={s} projects={projects.filter((p) => p.station === s.id)} onOpen={onOpen} />}
            </AnimatePresence>
            <Beat ch={2} from={0.87} to={0.965} className={`${PAD} glass hairline bottom-[12vh] rounded-2xl p-5 md:bottom-auto md:left-auto md:top-[15vh] md:w-[27rem] md:p-6`}>
                <p className="mono text-[10px] uppercase tracking-[0.2em] text-[#c8f04a]">The desk</p>
                <p className="font-serif-ed mt-3 text-2xl leading-tight sm:text-3xl">{DESIGNER.philosophy}</p>
            </Beat>
        </>
    );
}

// hashtags and handles belong on YouTube, not on the card
const cleanTitle = (t) => t.replace(/[#@][^\s#@]+/g, "").replace(/[\u200b-\u206f]/g, "").replace(/\s+/g, " ").replace(/^(shot on|by)\s*(by)?\s*$/i, "").trim() || "On the road";
const filmDate = (d) => new Date(d).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
function VideoCard({ v, onPlay }) {
    const [src, setSrc] = useState(v.poster || v.thumb);
    return (
        <button data-testid={`video-${v.id}`} onClick={() => onPlay(v)} aria-label={`Play ${cleanTitle(v.title)}`} className={`frame-hover group relative flex-none overflow-hidden rounded-xl bg-black text-left ${v.short ? "w-28 sm:w-36" : "w-60 sm:w-80"}`}>
            <img src={src} alt={`Frame from the Moto Yatra film: ${cleanTitle(v.title)}`} loading="lazy" onError={() => src !== v.thumb && setSrc(v.thumb)} className={`w-full object-cover ${v.short ? "aspect-[9/16]" : "aspect-video"}`} />
            <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/25" />
            <span className="absolute left-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#c8f04a] text-[#0e0e0c] transition-transform duration-300 group-hover:scale-110"><Play size={13} fill="currentColor" /></span>
            <span className="absolute bottom-2.5 left-3 right-3">
                <span className="mono block text-[9px] uppercase tracking-[0.16em] text-[#c8f04a]">{v.short ? "Short" : "Film"} · {filmDate(v.published)}</span>
                <span className="mt-1 line-clamp-2 block text-xs font-medium leading-snug">{cleanTitle(v.title)}</span>
            </span>
        </button>
    );
}

export function Road({ videos }) {
    const [playing, setPlaying] = useState(null);
    return (
        <>
            <Beat ch={3} from={0.05} to={0.2} className={`${PAD} top-[20vh]`}>
                <Eyebrow i={3} />
                <h2 className="font-display mt-5 max-w-3xl text-4xl font-semibold uppercase leading-[0.98] sm:text-5xl lg:text-7xl">
                    <Lines lines={["The long", "way around."]} />
                </h2>
                <p className="mono mt-5 text-[10px] uppercase tracking-[0.22em] text-[#f1ecdf]">Royal Enfield Himalayan 450</p>
            </Beat>
            <Beat ch={3} from={0.27} to={0.5} className={`${PAD} bottom-[16vh] md:left-auto md:w-[30rem]`}>
                <p className="font-serif-ed text-3xl leading-tight sm:text-4xl">Curiosity rarely takes the highway.</p>
                <p className="mt-4 text-sm leading-relaxed text-[#f1ecdf] sm:text-base">Forest, cloud, then thin air. The road teaches the same thing every project does: you commit to the bend before you can see the way out of it.</p>
            </Beat>
            <Beat ch={3} from={0.6} to={0.8} className="inset-x-6 top-[16vh] text-center">
                <p className="mono text-[10px] uppercase tracking-[0.3em] text-[#f1ecdf]">Rider's view · 24mm</p>
            </Beat>
            <Beat ch={3} from={0.86} to={1.2} className={`${PAD} bottom-[12vh]`}>
                <p className="eyebrow">Moto Yatra · latest from the saddle</p>
                {videos.length ? (
                    <div data-testid="moto-videos" className="mt-4 flex items-end gap-3 overflow-x-auto pb-2" data-lenis-prevent>
                        {videos.slice(0, 5).map((v) => <VideoCard key={v.id} v={v} onPlay={setPlaying} />)}
                        <a href={DESIGNER.links[4].href} target="_blank" rel="noopener noreferrer" data-testid="moto-channel-link" className="hud-btn flex-none self-center whitespace-nowrap">All rides <ArrowUpRight size={11} className="inline" /></a>
                    </div>
                ) : (
                    <a href={DESIGNER.links[4].href} target="_blank" rel="noopener noreferrer" data-testid="moto-channel-link" className="btn-ghost mt-4 inline-flex items-center gap-2">Watch Moto Yatra on YouTube <ArrowUpRight size={14} /></a>
                )}
            </Beat>
            {createPortal(<AnimatePresence>
                {playing && (
                    <motion.div data-testid="video-lightbox" role="dialog" aria-modal="true" aria-label={playing.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="pointer-events-auto fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4" onClick={() => setPlaying(null)}>
                        <button data-testid="video-close" autoFocus onClick={() => setPlaying(null)} aria-label="Close video" className="hud-btn absolute right-5 top-5 flex items-center gap-2"><X size={12} /> Close</button>
                        <iframe title={playing.title} onClick={(e) => e.stopPropagation()} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
                            src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0`}
                            className={playing.short ? "aspect-[9/16] h-[84vh] max-w-full rounded-xl" : "aspect-video w-full max-w-5xl rounded-xl"} />
                    </motion.div>
                )}
            </AnimatePresence>, document.body)}
        </>
    );
}

// A roll with no photographs yet is shown as what it is: exposed film, not yet
// developed. It reads as part of the archive rather than as a missing image.
function EmptyRoll({ place, i }) {
    return (
        <Reveal>
            <div data-testid={`roll-empty-${place.id}`} className="film-strip" role="img" aria-label={`${place.id}: this roll has not been developed yet`}>
                <div className="film-frames">
                    {[0, 1, 2, 3].map((k) => (
                        <div key={k} className="film-frame" style={{ "--tone": `${(i * 47 + k * 19) % 360}` }}>
                            <span className="mono absolute left-2 top-1.5 text-[8px] tracking-[0.18em] text-[#e2a468]/70">{String(i * 4 + k + 1).padStart(2, "0")}A</span>
                        </div>
                    ))}
                </div>
                <p className="mono mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[9px] uppercase tracking-[0.18em] text-[#a39d8f]">
                    <span>Roll {String(i + 1).padStart(2, "0")} · {place.id} · exposed</span><span className="text-[#c8f04a]">In the darkroom</span>
                </p>
            </div>
        </Reveal>
    );
}
function PlaceRow({ place, photos, i }) {
    return (
        <div data-testid={`place-${place.id}`} className="grid gap-6 border-t border-white/10 py-12 md:grid-cols-[260px_1fr] md:gap-12 md:py-16">
            <Reveal className="md:sticky md:top-28 md:self-start">
                <p className="mono text-[10px] uppercase tracking-[0.2em] text-[#c8f04a]">Roll {String(i + 1).padStart(2, "0")}</p>
                <h3 className="font-display mt-2 text-3xl font-semibold uppercase sm:text-4xl">{place.id}</h3>
                <p className="mono mt-3 text-[10px] uppercase leading-relaxed tracking-[0.16em] text-[#a39d8f]">{place.coords}{place.alt && <><br />Alt {place.alt}</>}</p>
            </Reveal>
            {photos.length === 0 ? <EmptyRoll place={place} i={i} /> : (
                <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-3 md:gap-5">
                    {photos.map((ph, k) => (
                        <Reveal key={ph.id} delay={k * 0.08} className={k % 3 === 1 ? "md:translate-y-8" : ""}>
                            <figure className="frame-hover">
                                <div className="overflow-hidden rounded-md"><img src={mediaUrl(ph.file_id)} alt={ph.caption || `${place.id} frame`} loading="lazy" className="w-full object-cover" /></div>
                                {(ph.caption || ph.meta) && <figcaption className="mt-2 text-xs text-[#d5cfc0]">{ph.caption} {ph.meta && <span className="mono text-[10px] text-[#a39d8f]">· {ph.meta}</span>}</figcaption>}
                            </figure>
                        </Reveal>
                    ))}
                </div>
            )}
        </div>
    );
}

export function Beyond({ photos }) {
    const known = new Set(PLACES.map((p) => p.id));
    const others = [...new Set(photos.map((p) => p.place).filter((p) => !known.has(p)))].map((id) => ({ id, coords: "", alt: "" }));
    return (
        <div className="mx-auto max-w-7xl px-6 pb-24 pt-[38vh] md:px-16">
            <Reveal>
                <Eyebrow i={4} />
                <h2 className="font-display mt-5 max-w-4xl text-4xl font-semibold uppercase leading-[0.98] sm:text-5xl lg:text-7xl">Beyond the frame.</h2>
                <p className="mt-6 max-w-xl text-sm leading-relaxed text-[#d5cfc0] sm:text-base">
                    A camera roll of field notes, one roll per place. Some rolls are still in the darkroom; every frame that appears here is an original, never stock.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    {DESIGNER.links.filter((l) => ["instagram", "facebook"].includes(l.id)).map((l) => (
                        <a key={l.id} data-testid={`archive-link-${l.id}`} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2">{l.label} <ArrowUpRight size={14} /></a>
                    ))}
                </div>
            </Reveal>
            <div className="mt-14">
                {[...PLACES, ...others].map((pl, i) => <PlaceRow key={pl.id} place={pl} i={i} photos={photos.filter((p) => p.place === pl.id)} />)}
            </div>
        </div>
    );
}

const H = ({ children }) => <h3 className="mono text-[10px] uppercase tracking-[0.22em] text-[#a39d8f]">{children}</h3>;

export function NextFrame({ projects, onOpen }) {
    const words = [...EXPERTISE, ...EXPERTISE];
    return (
        <div className="pb-10 pt-24">
            <div className="mx-auto max-w-7xl px-6 md:px-16">
                <Reveal>
                    <Eyebrow i={5} />
                    <p className="font-serif-ed mt-6 max-w-5xl text-3xl leading-[1.12] sm:text-5xl lg:text-6xl">{DESIGNER.philosophy}</p>
                </Reveal>
                <Reveal className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-5">
                    {PROCESS.map((p, i) => (
                        <div key={p.step} className="bg-[#121210] p-5">
                            <p className="mono text-[10px] text-[#c8f04a]">0{i + 1}</p>
                            <p className="font-display mt-3 text-xl font-semibold uppercase">{p.step}</p>
                            <p className="mt-1.5 text-sm text-[#a39d8f]">{p.note}</p>
                        </div>
                    ))}
                </Reveal>
            </div>

            <div aria-hidden className="mt-20 overflow-hidden border-y border-white/10 py-5">
                <div className="marquee font-display text-4xl font-semibold uppercase text-[#f1ecdf]/90 sm:text-6xl">
                    {words.map((w, i) => <span key={i} className="mx-6 flex items-center gap-12">{w}<span className="h-2.5 w-2.5 rounded-full bg-[#c8f04a]" /></span>)}
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-6 md:px-16">
                <section className="mt-20" aria-labelledby="work-h">
                    <Reveal><H>Selected work</H><h2 id="work-h" className="font-display mt-3 text-4xl font-semibold uppercase sm:text-5xl">What I leave behind.</h2></Reveal>
                    <ul className="mt-8">
                        {projects.map((p, i) => (
                            <Reveal key={p.id} delay={i * 0.04}>
                                <li>
                                    <button data-testid={`work-row-${p.id}`} onClick={() => onOpen(p)} className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 border-t border-white/10 py-5 text-left md:gap-8 md:py-7">
                                        <span className="mono text-[10px] text-[#a39d8f]">{String(i + 1).padStart(2, "0")}</span>
                                        <span>
                                            <span className="font-display block text-2xl font-semibold uppercase transition-colors duration-300 group-hover:text-[#c8f04a] sm:text-4xl">{p.name}{p.sub ? ` · ${p.sub}` : ""}</span>
                                            <span className="mt-1 block text-xs text-[#a39d8f] sm:text-sm">{[p.industry, p.role, p.year].filter(Boolean).join(" · ")}</span>
                                        </span>
                                        <ArrowRight className="text-[#a39d8f] transition-transform duration-500 group-hover:translate-x-2 group-hover:text-[#c8f04a]" />
                                    </button>
                                </li>
                            </Reveal>
                        ))}
                    </ul>
                </section>

                <section className="mt-24 grid gap-14 lg:grid-cols-[1.25fr_1fr]">
                    <div>
                        <Reveal><H>Experience</H></Reveal>
                        <ol className="mt-5">
                            {TIMELINE.map((m, i) => (
                                <Reveal key={m.when} delay={i * 0.04}>
                                    <li data-testid={`career-milestone-${i}`} className="grid gap-1 border-t border-white/10 py-5 sm:grid-cols-[170px_1fr] sm:gap-6">
                                        <span className="mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-[#c8f04a]">{m.when}</span>
                                        <span>
                                            <span className="font-display block text-lg font-semibold">{m.role} · {m.org}</span>
                                            {m.place && <span className="block text-xs text-[#a39d8f]">{m.place}</span>}
                                            <span className="mt-1.5 block text-sm leading-relaxed text-[#d5cfc0]">{m.note}</span>
                                        </span>
                                    </li>
                                </Reveal>
                            ))}
                        </ol>
                    </div>
                    <div className="space-y-10">
                        <Reveal>
                            <H>Education & certifications</H>
                            <ul className="mt-5 space-y-3">
                                {EDUCATION.map((e) => <li key={e.title} className="border-l border-[#c8f04a] pl-4"><p className="text-sm font-medium">{e.title}</p>{e.org && <p className="text-sm text-[#a39d8f]">{e.org}</p>}</li>)}
                            </ul>
                        </Reveal>
                        <Reveal>
                            <H>Capabilities & tools</H>
                            <ul className="mt-5 flex flex-wrap gap-2">
                                {[...EXPERTISE, ...TOOLS].map((t) => <li key={t} className="hairline rounded-full px-3 py-1.5 text-xs text-[#d5cfc0]">{t}</li>)}
                            </ul>
                        </Reveal>
                    </div>
                </section>

                <section id="contact" data-testid="contact-section" className="mt-24 grid gap-12 border-t border-white/10 pt-16 lg:grid-cols-2">
                    <Reveal>
                        <H>Contact</H>
                        <p className="font-serif-ed mt-4 text-4xl leading-tight sm:text-5xl">Let’s create something extraordinary.</p>
                        <a data-testid="contact-email-link" href={`mailto:${DESIGNER.email}`} className="mt-6 inline-block break-all text-lg text-[#c8f04a] underline underline-offset-4">{DESIGNER.email}</a>
                        <p className="mt-2 text-sm text-[#a39d8f]">{DESIGNER.location}</p>
                        <ul className="mt-8 flex flex-wrap gap-2.5">
                            {DESIGNER.links.map((l) => (
                                <li key={l.id}><a data-testid={`contact-link-${l.id}`} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-1.5 !py-2.5">{l.label} <ArrowUpRight size={13} /></a></li>
                            ))}
                        </ul>
                    </Reveal>
                    <Reveal delay={0.1}><ContactForm /></Reveal>
                </section>

                <div className="flex min-h-[86vh] flex-col items-start justify-center py-24">
                    <motion.h2 data-testid="closing-statement" initial="out" whileInView="in" viewport={{ once: true, margin: "-20% 0px" }} className="font-display max-w-6xl text-5xl font-semibold uppercase leading-[0.95] sm:text-7xl lg:text-8xl">
                        {["The next frame", "is still", "unwritten."].map((l, i) => (
                            <span key={l} className="block overflow-hidden pb-[0.06em]">
                                <motion.span className="block" variants={{ out: { y: "112%" }, in: { y: 0 } }} transition={{ duration: 1.1, ease, delay: i * 0.12 }}>{l}</motion.span>
                            </span>
                        ))}
                    </motion.h2>
                </div>
                <footer className="mono mb-20 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-[10px] uppercase tracking-[0.16em] text-[#a39d8f]">
                    <span>{DESIGNER.name} · {DESIGNER.studio}</span>
                    <span>Silent experience · no autoplay audio</span>
                    <Link to="/studio" data-testid="footer-studio-link" className="hover:text-[#c8f04a]">Owner studio</Link>
                </footer>
            </div>
        </div>
    );
}
