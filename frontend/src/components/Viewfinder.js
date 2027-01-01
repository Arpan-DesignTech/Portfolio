import { Link } from "react-router-dom";
import { CHAPTERS, DESIGNER } from "@/content";

// The viewfinder is the navigation: frame corners, live camera read-out and a
// route indicator with one stop per chapter.
export default function Viewfinder({ ch, focalRef, progressRef, onJump, onContact, reduced, onToggleMotion, staticView, pulse }) {
    const meta = CHAPTERS[ch].meta;
    return (
        <div data-testid="viewfinder" className="pointer-events-none fixed inset-0 z-30">
            {ch > 3 && <><span aria-hidden className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0e0e0c] via-[#0e0e0c]/80 to-transparent" /><span aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0e0e0c] via-[#0e0e0c]/80 to-transparent" /></>}
            <span className="vf-corner left-3 top-3 border-l border-t md:left-5 md:top-5" />
            <span className="vf-corner right-3 top-3 border-r border-t md:right-5 md:top-5" />
            <span className="vf-corner bottom-3 left-3 border-b border-l md:bottom-5 md:left-5" />
            <span className="vf-corner bottom-3 right-3 border-b border-r md:bottom-5 md:right-5" />

            <header className="absolute left-6 right-6 top-6 flex items-start justify-between md:left-10 md:right-10 md:top-9">
                <button data-testid="hud-brand" onClick={() => onJump(0)} className="pointer-events-auto text-left">
                    <span className="font-display block text-sm font-semibold uppercase tracking-[0.02em] sm:text-base">{DESIGNER.name}</span>
                    <span className="mono mt-0.5 block text-[9px] uppercase tracking-[0.28em] text-[#a39d8f]">{DESIGNER.studio}</span>
                </button>
                <nav className="pointer-events-auto flex items-center gap-2" aria-label="Primary">
                    <button data-testid="hud-motion-toggle" onClick={onToggleMotion} aria-pressed={reduced} className="hud-btn hidden sm:block">
                        {reduced ? "Motion off" : "Motion on"}
                    </button>
                    <button data-testid="hud-work-btn" onClick={() => onJump(2)} className="hud-btn">Work</button>
                    <button data-testid="hud-contact-btn" onClick={onContact} className="hud-btn">Contact</button>
                </nav>
            </header>

            <div aria-hidden className={`vf-reticle absolute left-1/2 top-1/2 -ml-7 -mt-7 hidden h-14 w-14 md:block ${pulse ? "pulse" : ""} ${ch > 3 ? "opacity-0" : "opacity-60"}`}>
                <span className="absolute left-0 top-0 h-3 w-3 border-l border-t border-[#c8f04a]" />
                <span className="absolute right-0 top-0 h-3 w-3 border-r border-t border-[#c8f04a]" />
                <span className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-[#c8f04a]" />
                <span className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-[#c8f04a]" />
            </div>

            <div data-testid="hud-metadata" className="mono absolute bottom-6 left-6 text-[10px] uppercase leading-relaxed tracking-[0.16em] text-[#a39d8f] md:bottom-9 md:left-10">
                <p className="text-[#f1ecdf]">
                    <span ref={focalRef}>35</span>mm · f/{meta.f} · ISO {meta.iso}
                </p>
                <p className="hidden sm:block">{meta.coords} · {meta.place}</p>
                {staticView && <p data-testid="static-view-note" className="text-[#c8f04a]">Static view · 3D unavailable on this device</p>}
            </div>

            <nav aria-label="Chapters" data-testid="route-indicator"
                className="pointer-events-auto absolute bottom-5 right-6 flex items-center gap-3 md:bottom-auto md:right-9 md:top-1/2 md:-translate-y-1/2 md:flex-col md:items-end md:gap-4">
                <span aria-hidden className="absolute bottom-0 right-[5px] top-0 hidden w-px bg-white/15 md:block">
                    <span ref={progressRef} className="block w-px origin-top bg-[#c8f04a]" style={{ height: "100%", transform: "scaleY(0)" }} />
                </span>
                {CHAPTERS.map((c, i) => (
                    <button key={c.id} data-testid={`route-stop-${i}`} onClick={() => onJump(i)} aria-current={i === ch}
                        aria-label={`Chapter ${c.no}: ${c.title}`} className="group relative flex items-center gap-3">
                        <span className={`mono hidden text-[10px] uppercase tracking-[0.18em] transition-opacity duration-300 md:block ${i === ch ? "text-[#f1ecdf] opacity-100" : "text-[#a39d8f] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
                            {c.no} {c.title}
                        </span>
                        <span className={`relative z-10 block h-[11px] w-[11px] rounded-full border transition-colors duration-300 ${i === ch ? "border-[#c8f04a] bg-[#c8f04a]" : i < ch ? "border-[#c8f04a] bg-[#0e0e0c]" : "border-white/40 bg-[#0e0e0c]"}`} />
                    </button>
                ))}
            </nav>
            <Link to="/studio" data-testid="hud-studio-link" className="sr-only pointer-events-auto focus:not-sr-only">Owner studio</Link>
        </div>
    );
}
