import { ACCENTS, DESTINATIONS } from "@/content";

export default function HotspotLayer({ els, activeDest, onGo, disabled }) {
    return (
        <div
            aria-hidden={disabled}
            className={`absolute inset-0 z-10 ${
                disabled ? "pointer-events-none" : ""
            }`}
        >
            {DESTINATIONS.map((d) => (
                <button
                    key={d.id}
                    ref={(el) => {
                        if (el) els.current.set(d.id, el);
                        else els.current.delete(d.id);
                    }}
                    data-testid={`hotspot-${d.id}`}
                    onClick={() => onGo(d.id)}
                    aria-label={`Travel to ${d.title} — ${d.subtitle}`}
                    aria-current={activeDest === d.id}
                    className="hotspot"
                    style={{ color: ACCENTS[d.accent] }}
                >
                    <span className="beacon" aria-hidden />
                    <span className="flex flex-col items-start leading-tight">
                        <span className="hud-mono whitespace-nowrap text-[11px] font-medium tracking-wide text-slate-100">
                            {d.index} · {d.title}
                        </span>
                        <span className="hud-mono hidden whitespace-nowrap text-[9px] tracking-[0.2em] text-slate-400 sm:block">
                            {d.coords}
                        </span>
                    </span>
                </button>
            ))}
        </div>
    );
}
