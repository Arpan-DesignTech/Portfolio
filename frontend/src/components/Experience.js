import { useCallback, useEffect, useRef, useState } from "react";
import { DESTINATIONS, DESIGNER } from "@/content";
import { createWorld, webglSupported } from "@/world/world";
import IntroOverlay from "./IntroOverlay";
import HotspotLayer from "./HotspotLayer";
import Hud from "./Hud";
import DestinationPanel from "./DestinationPanel";
import Fallback from "./Fallback";

export default function Experience() {
    const [phase, setPhase] = useState("intro"); // intro | world
    const [webgl] = useState(() => webglSupported());
    const [engineFailed, setEngineFailed] = useState(false);
    const [editorial, setEditorial] = useState(false);
    const [sysReduced] = useState(
        () =>
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ??
            false
    );
    const [reduced, setReduced] = useState(sysReduced);
    const [activeDest, setActiveDest] = useState(null);
    const [panelDest, setPanelDest] = useState(null);
    const [telemetry, setTelemetry] = useState({
        fps: 0,
        alt: 0,
        heading: 0,
        coords: "--",
    });

    const containerRef = useRef(null);
    const engineRef = useRef(null);
    const hotspotEls = useRef(new Map());
    const pendingArrival = useRef(null);
    const exitMode = useRef("enter");
    const enteredRef = useRef(false);

    const goTo = useCallback(
        (id, instant) => {
            const dest = DESTINATIONS.find((d) => d.id === id);
            if (!dest) return;
            setActiveDest(id);
            setPanelDest(null);
            pendingArrival.current = id;
            const eng = engineRef.current;
            if (eng) {
                eng.flyTo(id, instant ?? reduced);
            } else {
                // editorial / fallback: no engine, just open the content
                pendingArrival.current = null;
                setPanelDest(id);
            }
        },
        [reduced]
    );

    const useEditorial = editorial || !webgl || engineFailed;

    // create the 3D engine once (world warms up behind the intro overlay).
    // A fresh canvas per engine keeps StrictMode's double mount safe — the
    // first engine's forceContextLoss() must never poison the next one.
    useEffect(() => {
        if (useEditorial) return;
        const container = containerRef.current;
        if (!container || engineRef.current) return;
        const canvas = document.createElement("canvas");
        canvas.setAttribute("data-testid", "world-canvas");
        canvas.className = "absolute inset-0 h-full w-full";
        canvas.style.touchAction = "none";
        container.appendChild(canvas);
        let engine;
        try {
            engine = createWorld(canvas, {
                reduced,
                onTelemetry: setTelemetry,
                onArrive: (id) => {
                    if (pendingArrival.current === id) {
                        pendingArrival.current = null;
                        setPanelDest(id);
                    }
                },
            });
        } catch (e) {
            console.error("WebGL init failed:", e);
            setEngineFailed(true);
            return;
        }
        engineRef.current = engine;
        engine.registerHotspots(hotspotEls.current);
        return () => {
            engine.dispose();
            engineRef.current = null;
            if (canvas.parentNode === container) container.removeChild(canvas);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [useEditorial]);

    // intro exit → fly the camera in
    useEffect(() => {
        if (
            phase === "world" &&
            !useEditorial &&
            engineRef.current &&
            !enteredRef.current
        ) {
            enteredRef.current = true;
            engineRef.current.enterWorld(exitMode.current === "skip" || reduced);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, useEditorial]);

    useEffect(() => {
        engineRef.current?.setReduced(reduced);
    }, [reduced]);

    // keyboard controls
    useEffect(() => {
        if (phase !== "world" || useEditorial) return;
        const onKey = (e) => {
            const tag = e.target?.tagName;
            if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
            if (e.key === "Escape") {
                setPanelDest(null);
                return;
            }
            if (panelDest) return;
            const i = DESTINATIONS.findIndex((d) => d.id === activeDest);
            if (e.key === "ArrowRight") {
                goTo(DESTINATIONS[(i + 1) % DESTINATIONS.length].id);
            } else if (e.key === "ArrowLeft") {
                goTo(
                    DESTINATIONS[
                        (i - 1 + DESTINATIONS.length) % DESTINATIONS.length
                    ].id
                );
            } else if (/^[1-6]$/.test(e.key)) {
                goTo(DESTINATIONS[Number(e.key) - 1].id);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [phase, useEditorial, panelDest, activeDest, goTo]);

    const nextDest = () => {
        const i = DESTINATIONS.findIndex((d) => d.id === activeDest);
        goTo(DESTINATIONS[(i + 1) % DESTINATIONS.length].id);
    };
    const prevDest = () => {
        const i = DESTINATIONS.findIndex((d) => d.id === activeDest);
        goTo(
            DESTINATIONS[(i - 1 + DESTINATIONS.length) % DESTINATIONS.length].id
        );
    };

    if (useEditorial) {
        return (
            <Fallback
                onBackToWorld={
                    webgl && !engineFailed
                        ? () => {
                              setEditorial(false);
                              setEngineFailed(false);
                          }
                        : undefined
                }
            />
        );
    }

    const panelOpen = DESTINATIONS.find((d) => d.id === panelDest) || null;

    return (
        <div
            data-testid="experience-root"
            className={`fixed inset-0 overflow-hidden bg-[#05070d] ${
                reduced ? "motion-reduced" : ""
            }`}
        >
            <div
                ref={containerRef}
                data-testid="world-container"
                className="absolute inset-0"
            />
            {/* vignette + legibility gradients */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{
                    background:
                        "radial-gradient(ellipse at center, transparent 55%, rgba(5,7,13,0.55) 100%), linear-gradient(to bottom, rgba(5,7,13,0.5), transparent 22%, transparent 78%, rgba(5,7,13,0.6))",
                }}
            />

            {phase === "world" && (
                <HotspotLayer
                    els={hotspotEls}
                    activeDest={activeDest}
                    onGo={(id) => goTo(id)}
                    disabled={!!panelOpen}
                />
            )}

            {phase === "world" && (
                <Hud
                    activeDest={activeDest}
                    onGo={(id) => goTo(id)}
                    onNext={nextDest}
                    telemetry={telemetry}
                    reduced={reduced}
                    onToggleMotion={() => setReduced((r) => !r)}
                    onEditorial={() => setEditorial(true)}
                />
            )}

            <DestinationPanel
                dest={panelOpen}
                onClose={() => setPanelDest(null)}
                onPrev={prevDest}
                onNext={nextDest}
            />

            {phase === "intro" && (
                <IntroOverlay
                    onEnter={() => setPhase("world")}
                    onSkip={() => setPhase("world")}
                    reduced={reduced}
                />
            )}

            {/* screen-reader destination list (world view) */}
            <ul className="sr-only" aria-label="Portfolio destinations">
                {DESTINATIONS.map((d) => (
                    <li key={d.id}>
                        {d.index} {d.title} — {d.subtitle}
                    </li>
                ))}
                <li>
                    Contact {DESIGNER.email}
                </li>
            </ul>
        </div>
    );
}
