import { DESTINATIONS } from "@/content";

export default function Hud({
    activeDest,
    onGo,
    onNext,
    telemetry,
    reduced,
    onToggleMotion,
    onEditorial,
}) {
    const activeIndex = DESTINATIONS.findIndex((d) => d.id === activeDest);
    const active = activeIndex >= 0 ? DESTINATIONS[activeIndex] : null;

    return (
        <>
            <header
                data-testid="hud-top"
                className="fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-4 py-4 md:px-8 md:py-5"
            >
                <div>
                    <div className="font-display text-base leading-none sm:text-lg">
                        Arpan Chatterjee
                    </div>
                    <div className="hud-mono mt-1.5 text-[9px] uppercase tracking-[0.3em] text-slate-400 sm:text-[10px]">
                        The Long Way Around
                    </div>
                </div>
                <nav
                    data-testid="nav-direct-route"
                    aria-label="Direct route to destinations"
                    className="glass hidden items-center gap-1 rounded-full border border-white/10 px-2 py-1.5 lg:flex"
                >
                    {DESTINATIONS.map((d) => (
                        <button
                            key={d.id}
                            data-testid={`nav-direct-route-${d.id}`}
                            onClick={() => onGo(d.id)}
                            aria-current={activeDest === d.id}
                            className={`hud-mono whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] tracking-wider transition-colors ${
                                activeDest === d.id
                                    ? "bg-amber-400/15 text-amber-300"
                                    : "text-slate-400 hover:text-slate-100"
                            }`}
                        >
                            <span className="mr-1.5 text-slate-500">
                                {d.index}
                            </span>
                            {d.nav}
                        </button>
                    ))}
                </nav>
                <div className="flex items-center gap-2">
                    <button
                        data-testid="motion-toggle-btn"
                        onClick={onToggleMotion}
                        aria-pressed={reduced}
                        className="hud-btn hidden sm:block"
                    >
                        Motion: {reduced ? "Reduced" : "Full"}
                    </button>
                    <button
                        data-testid="mode-toggle-btn"
                        onClick={onEditorial}
                        className="hud-btn"
                    >
                        Editorial view
                    </button>
                </div>
            </header>

            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden items-end justify-between px-8 py-5 md:flex">
                <div
                    data-testid="telemetry-readout"
                    className="hud-mono text-[10px] leading-relaxed text-slate-500"
                >
                    ALT {telemetry.alt.toLocaleString()}M · HDG{" "}
                    {telemetry.heading}°
                    <br />
                    {telemetry.coords} · {telemetry.fps} FPS
                </div>
                <div className="text-center">
                    <div
                        data-testid="waypoint-indicator"
                        className="hud-mono text-[10px] tracking-[0.2em] text-slate-400"
                    >
                        {active
                            ? `${active.index} / 06 — ${active.title}`
                            : "OVERVIEW — DRAG TO LOOK"}
                    </div>
                    <div
                        data-testid="keyboard-hints"
                        className="hud-mono mt-1.5 text-[9px] tracking-wider text-slate-600"
                    >
                        ← → travel · 1–6 jump · drag to look · esc close
                    </div>
                </div>
                <button
                    data-testid="next-destination-btn"
                    onClick={onNext}
                    className="hud-btn pointer-events-auto"
                >
                    Next destination →
                </button>
            </div>

            <nav
                aria-label="Destinations"
                className="fixed inset-x-0 bottom-0 z-30 flex gap-2 overflow-x-auto px-4 py-3 md:hidden"
                style={{
                    background:
                        "linear-gradient(to top, rgba(5,7,13,0.92), rgba(5,7,13,0))",
                }}
            >
                {DESTINATIONS.map((d) => (
                    <button
                        key={d.id}
                        data-testid={`mobile-route-${d.id}`}
                        onClick={() => onGo(d.id)}
                        aria-current={activeDest === d.id}
                        className={`hud-mono flex-none rounded-full border px-3 py-2 text-[10px] tracking-wider ${
                            activeDest === d.id
                                ? "border-amber-400/60 bg-amber-400/10 text-amber-300"
                                : "border-white/15 bg-[#080c16]/80 text-slate-300"
                        }`}
                    >
                        {d.index} {d.nav}
                    </button>
                ))}
            </nav>
        </>
    );
}
