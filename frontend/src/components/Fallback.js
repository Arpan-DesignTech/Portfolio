import { ArrowDown, Globe } from "lucide-react";
import { DESTINATIONS, DESIGNER } from "@/content";
import { SectionBody } from "./DestinationPanel";

const HERO_IMG = "/images/hero.jpg";

export default function Fallback({ onBackToWorld }) {
    return (
        <div
            data-testid="fallback-root"
            className="min-h-screen bg-[#05070d] text-slate-100"
        >
            <header className="glass sticky top-0 z-30 flex items-center justify-between border-b border-white/10 px-4 py-3 md:px-8">
                <div>
                    <div className="font-display text-base leading-none sm:text-lg">
                        {DESIGNER.name}
                    </div>
                    <div className="hud-mono mt-1 text-[9px] uppercase tracking-[0.3em] text-slate-400">
                        {DESIGNER.siteTitle}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {onBackToWorld && (
                        <button
                            data-testid="back-to-world-btn"
                            onClick={onBackToWorld}
                            className="hud-btn"
                        >
                            <Globe size={12} className="mr-1.5 inline" />
                            3D World
                        </button>
                    )}
                    <a href="#fallback-contact" className="hud-btn">
                        Contact
                    </a>
                </div>
            </header>

            <section className="relative flex min-h-[72vh] items-end overflow-hidden">
                <img
                    src={HERO_IMG}
                    alt="Star trails over a snow-capped Himalayan peak"
                    className="absolute inset-0 h-full w-full object-cover opacity-60"
                />
                <div
                    aria-hidden
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(to top, #05070d 8%, rgba(5,7,13,0.55) 55%, rgba(5,7,13,0.35))",
                    }}
                />
                <div className="relative z-10 px-5 pb-14 md:px-16">
                    <p className="hud-mono text-[10px] uppercase tracking-[0.3em] text-amber-400/90">
                        Editorial view · no WebGL needed
                    </p>
                    <h1 className="font-display mt-4 max-w-3xl text-4xl font-light tracking-tight sm:text-5xl lg:text-6xl">
                        {DESIGNER.name}
                    </h1>
                    <p className="font-display mt-3 text-lg italic text-slate-300 sm:text-xl">
                        {DESIGNER.siteTitle}
                    </p>
                    <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                        {DESIGNER.tagline} {DESIGNER.creed}
                    </p>
                    <a
                        href="#fallback-destinations"
                        data-testid="fallback-explore-btn"
                        className="btn-primary mt-8 inline-flex items-center gap-2"
                    >
                        <ArrowDown size={15} /> Explore the journey
                    </a>
                </div>
            </section>

            <nav
                aria-label="Destinations"
                className="flex flex-wrap gap-2 px-5 py-6 md:px-16"
            >
                {DESTINATIONS.map((d) => (
                    <a
                        key={d.id}
                        href={`#${d.id}`}
                        data-testid={`editorial-nav-${d.id}`}
                        className="hud-btn"
                    >
                        {d.index} · {d.title}
                    </a>
                ))}
            </nav>

            <main id="fallback-destinations" className="pb-8">
                {DESTINATIONS.map((d) => (
                    <section
                        key={d.id}
                        id={d.id}
                        className="border-t border-white/10 px-5 py-14 md:px-16 md:py-20"
                    >
                        <div className="mx-auto max-w-3xl">
                            <p className="hud-mono text-[10px] uppercase tracking-[0.25em] text-amber-400/90">
                                Destination {d.index} · {d.subtitle}
                            </p>
                            <h2 className="font-display mt-3 text-2xl font-light tracking-tight sm:text-3xl">
                                {d.title}
                            </h2>
                            <div className="mt-8">
                                <SectionBody dest={d} />
                            </div>
                        </div>
                    </section>
                ))}
            </main>

            <footer className="border-t border-white/10 px-5 py-10 text-center md:px-16">
                <p className="font-display text-lg italic text-slate-300">
                    Still exploring. Still designing.
                </p>
                <a
                    data-testid="fallback-email-link"
                    href={`mailto:${DESIGNER.email}`}
                    className="hud-mono mt-3 inline-block text-xs text-amber-300"
                >
                    {DESIGNER.email}
                </a>
                <p className="hud-mono mt-6 text-[10px] text-slate-600">
                    Silent experience · no autoplay audio · editable
                    placeholders throughout
                </p>
            </footer>
        </div>
    );
}
