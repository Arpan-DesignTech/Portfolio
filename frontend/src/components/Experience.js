import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { CHAPTERS, DESIGNER, STATIONS } from "@/content";
import { createWorld, stationAt, stationT, webglSupported } from "@/world/world";
import { useSite } from "@/lib/site";
import Aperture from "./Aperture";
import Viewfinder from "./Viewfinder";
import CaseStudy from "./CaseStudy";
import { Beyond, City, FirstFrame, NextFrame, Road, Workshop } from "./Chapters";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const STATIC_FOCAL = [85, 35, 28, 35, 50, 85];

function Intro({ onEnter, onSkip, leaving }) {
    return (
        <div data-testid="intro-overlay" className={`fixed inset-0 z-40 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-700 ${leaving ? "pointer-events-none opacity-0" : "opacity-100"}`}>
            <svg aria-hidden viewBox="-110 -110 220 220" className="absolute left-1/2 top-1/2 h-[135vmin] w-[135vmin] -translate-x-1/2 -translate-y-1/2">
                <defs><path id="engrave" d="M0 -84a84 84 0 1 1 -0.01 0" /></defs>
                <circle r="104" fill="none" stroke="rgba(241,236,223,.10)" strokeWidth="6" />
                <circle r="96" fill="none" stroke="rgba(241,236,223,.22)" strokeWidth=".4" />
                <g className="lens-ring">
                    <circle r="90" fill="none" stroke="rgba(241,236,223,.18)" strokeWidth="5" strokeDasharray=".6 2.2" />
                    <text fill="rgba(241,236,223,.55)" fontSize="4.2" letterSpacing="2.4" fontFamily="'IBM Plex Mono', monospace">
                        <textPath href="#engrave">ARP.FIG STUDIO · 35MM 1:1.4 · THE LONG WAY AROUND · Ø72 · MADE BY OBSERVING ·</textPath>
                    </text>
                </g>
                <circle r="74" fill="none" stroke="rgba(200,240,74,.5)" strokeWidth=".5" />
                <circle r="58" fill="none" stroke="rgba(241,236,223,.12)" strokeWidth="10" />
                <path d="M-40 -30a50 50 0 0 1 34 -19" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="relative">
                <p className="mono text-[10px] uppercase tracking-[0.3em] text-[#a39d8f]">{DESIGNER.siteTitle}</p>
                <h1 data-testid="intro-name" className="font-display mt-5 text-4xl font-semibold uppercase leading-none sm:text-5xl lg:text-6xl">{DESIGNER.name}</h1>
                <p className="mt-4 text-sm text-[#d5cfc0] sm:text-base">{DESIGNER.role}</p>
                <p className="font-serif-ed mx-auto mt-5 max-w-md text-xl italic text-[#f1ecdf] sm:text-2xl">{DESIGNER.creed.join(" ")}</p>
                <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                    <button data-testid="enter-experience-btn" onClick={onEnter} className="btn-primary" autoFocus>Enter Experience</button>
                    <button data-testid="skip-intro-btn" onClick={onSkip} className="btn-ghost">Skip Intro</button>
                </div>
                <p className="mono mt-8 text-[9px] uppercase tracking-[0.22em] text-[#a39d8f]">Silent · scroll to travel · keys 1–6 jump chapters</p>
            </div>
        </div>
    );
}

export default function Experience() {
    const site = useSite();
    const [phase, setPhase] = useState("intro"); // intro | leaving | world
    const [webgl] = useState(() => webglSupported());
    const [engineFailed, setEngineFailed] = useState(false);
    const [reduced, setReduced] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
    const [ch, setCh] = useState(0);
    const [station, setStation] = useState(-1);
    const [pulse, setPulse] = useState(false);
    const [openCase, setOpenCase] = useState(null);
    const use3d = webgl && !engineFailed;

    const rootRef = useRef(null), containerRef = useRef(null), engineRef = useRef(null), canvasRef = useRef(null);
    const apRef = useRef(null), dimRef = useRef(null), focalRef = useRef(null), progressRef = useRef(null), cursorRef = useRef(null);
    const secs = useRef([]), lenisRef = useRef(null);
    const iris = useRef({ v: 0, target: 0, speed: 1.9 });
    const live = useRef({});
    live.current = { phase, reduced, ch, station, projects: site.projects, locked: phase !== "world" || !!openCase };

    // 3D engine on a fresh canvas per mount (StrictMode-safe); any failure falls back to the static scenes
    useEffect(() => {
        if (!use3d) return;
        const container = containerRef.current, canvas = document.createElement("canvas");
        canvas.setAttribute("data-testid", "world-canvas"); canvas.className = "absolute inset-0 h-full w-full";
        container.appendChild(canvas);
        let engine;
        try { engine = createWorld(canvas, { reduced: live.current.reduced, stations: STATIONS, onError: () => setEngineFailed(true) }); }
        catch (e) { console.warn("3D unavailable, using static scenes:", e?.message); container.removeChild(canvas); setEngineFailed(true); return; }
        engineRef.current = engine; canvasRef.current = canvas;
        engine.setMonitor(live.current.projects[0]?.cover || null);
        return () => { engine.dispose(); engineRef.current = null; canvasRef.current = null; canvas.remove(); };
    }, [use3d]);
    useEffect(() => { engineRef.current?.setReduced(reduced); }, [reduced]);

    useEffect(() => {
        if (reduced) return;
        const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 }); lenisRef.current = lenis;
        return () => { lenis.destroy(); lenisRef.current = null; };
    }, [reduced]);
    useEffect(() => {
        const locked = phase !== "world" || !!openCase;
        document.documentElement.style.overflow = locked ? "hidden" : "";
        locked ? lenisRef.current?.stop() : lenisRef.current?.start();
        return () => { document.documentElement.style.overflow = ""; };
    }, [phase, openCase, reduced]);

    // one loop: scroll → chapter + progress → camera, iris, focus, beats, read-outs
    useEffect(() => {
        let raf, prev = performance.now(), frame = 0, lastBlur = -1, lastDim = -1;
        const loop = (now) => {
            raf = requestAnimationFrame(loop);
            const dt = Math.min(0.05, (now - prev) / 1000); prev = now; frame++;
            const L = live.current, vh = window.innerHeight, engine = engineRef.current;
            lenisRef.current?.raf(now);
            let c = 0, t = 0;
            if (L.phase === "world") secs.current.forEach((el, i) => {
                if (!el) return; const r = el.getBoundingClientRect();
                if (r.top <= vh * 0.5) { c = i; t = clamp(-r.top / Math.max(1, r.height - vh)); }
            });
            const io = iris.current; if (io.v < io.target) io.v = Math.min(io.target, io.v + dt / (L.reduced ? 0.01 : io.speed));
            const eased = 1 - Math.pow(1 - io.v, 3);
            const open = c === 1 ? 1 - ss(0.93, 1, t) : c === 2 ? ss(0, 0.035, t) * (1 - ss(0.965, 1, t)) : c === 3 ? ss(0, 0.045, t) : c === 5 ? 1 - 0.5 * ss(0.9, 1, t) : 1;
            apRef.current?.set(eased * open);
            engine?.set(c, t);
            const blur = Math.round(((1 - eased) * 12 + (c === 2 ? (1 - ss(0, 0.07, t)) * 5 : c === 3 ? (1 - ss(0, 0.09, t)) * 6 : 0)) * 2) / 2;
            if (blur !== lastBlur && canvasRef.current) { lastBlur = blur; canvasRef.current.style.filter = blur ? `blur(${blur}px)` : ""; }
            const dim = Math.round((c === 4 ? ss(0, 0.05, t) * 0.8 : c === 5 ? 0.86 - 0.5 * ss(0.8, 0.97, t) : 0) * 100) / 100;
            if (dim !== lastDim && dimRef.current) { lastDim = dim; dimRef.current.style.opacity = dim; }
            rootRef.current?.querySelectorAll("[data-beat]").forEach((el) => {
                const [bc, from, to] = el.dataset.beat.split(":").map(Number);
                const vis = L.phase === "world" && bc === c ? Math.round(ss(from, from + 0.035, t) * (1 - ss(to - 0.035, to, t)) * 100) / 100 : 0;
                if (el._vis === vis) return; el._vis = vis;
                el.style.opacity = vis; el.style.visibility = vis > 0.01 ? "visible" : "hidden"; el.style.pointerEvents = vis > 0.5 ? "auto" : "none";
                el.style.transform = L.reduced ? "" : `translate3d(0,${((1 - vis) * 26).toFixed(1)}px,0)`;
                el.classList.toggle("is-in", vis > 0.35);
            });
            if (frame % 6 === 0 && focalRef.current) focalRef.current.textContent = engine ? engine.focal() : STATIC_FOCAL[c];
            if (progressRef.current) progressRef.current.style.transform = `scaleY(${((c + t) / 6).toFixed(4)})`;
            if (c !== L.ch) { L.ch = c; setCh(c); setPulse(true); setTimeout(() => setPulse(false), 520); }
            const s = c === 2 ? stationAt(t) : -1;
            if (s !== L.station) {
                L.station = s; setStation(s); engine?.setStation(s);
                const p = s >= 0 && L.projects.find((x) => x.station === STATIONS[s].id);
                engine?.setMonitor((p && p.cover) || (c === 2 ? L.projects[0]?.cover : null) || null);
            }
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, []);

    // jumps happen behind a quick shutter so the camera never rushes through the world
    const scrollToY = useCallback((y) => {
        iris.current = { v: 0, target: 1, speed: 0.9 };
        lenisRef.current ? lenisRef.current.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y);
    }, []);
    const jumpStation = useCallback((i) => { const el = secs.current[2]; scrollToY(el.offsetTop + stationT(i) * (el.offsetHeight - window.innerHeight)); }, [scrollToY]);
    const jump = useCallback((i) => {
        if (i === 2) return jumpStation(0);
        const el = secs.current[i]; scrollToY(el.offsetTop + (i > 0 && i < 4 ? 0.06 * (el.offsetHeight - window.innerHeight) : i >= 4 ? window.innerHeight * 0.3 : 0));
    }, [scrollToY, jumpStation]);
    const toContact = useCallback(() => { const el = document.getElementById("contact"); scrollToY(el.getBoundingClientRect().top + window.scrollY - 90); }, [scrollToY]);

    useEffect(() => {
        const onKey = (e) => {
            const L = live.current;
            if (L.locked || e.metaKey || e.ctrlKey || e.altKey || ["INPUT", "TEXTAREA", "SELECT"].includes(e.target?.tagName)) return;
            if (/^[1-6]$/.test(e.key)) jump(Number(e.key) - 1);
            else if (L.ch === 2 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
                e.preventDefault(); jumpStation(clamp((L.station < 0 ? 0 : L.station) + (e.key === "ArrowRight" ? 1 : -1), 0, STATIONS.length - 1));
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [jump, jumpStation]);

    // lens cursor (fine pointers only)
    useEffect(() => {
        const el = cursorRef.current; if (!el || !window.matchMedia("(pointer: fine)").matches) return;
        const move = (e) => { el.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`; el.classList.toggle("on", !!e.target.closest?.("a,button")); };
        window.addEventListener("pointermove", move, { passive: true });
        return () => window.removeEventListener("pointermove", move);
    }, []);

    const enter = (skip) => {
        window.scrollTo(0, 0);
        iris.current = skip ? { v: 1, target: 1, speed: 1 } : { v: 0, target: 1, speed: 2.1 };
        setPhase("leaving"); setTimeout(() => setPhase("world"), skip || reduced ? 0 : 650);
    };
    const nextOf = (p) => site.projects[(site.projects.findIndex((x) => x.id === p.id) + 1) % site.projects.length];
    const content = [<FirstFrame />, <City />, <Workshop station={station} projects={site.projects} onOpen={setOpenCase} onStation={jumpStation} />, <Road videos={site.videos} />];

    return (
        <div ref={rootRef} data-testid="experience-root" className={reduced ? "motion-reduced" : ""}>
            <div ref={containerRef} data-testid="world-container" className="fixed inset-0 z-0 bg-[#0e0e0c]" />
            {!use3d && <div data-testid="static-scene" data-ch={ch} className="scene-fallback fixed inset-0 z-0" />}
            <div aria-hidden className="pointer-events-none fixed inset-0 z-[5]" style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(14,14,12,.6) 100%), linear-gradient(to bottom, rgba(14,14,12,.55), transparent 24%, transparent 62%, rgba(14,14,12,.8))" }} />
            <Aperture ref={apRef} />
            <div ref={dimRef} aria-hidden className="pointer-events-none fixed inset-0 z-[11] bg-[#0e0e0c]" style={{ opacity: 0 }} />

            <main className="relative z-20" aria-hidden={phase === "intro"}>
                {content.map((node, i) => (
                    <section key={CHAPTERS[i].id} ref={(el) => (secs.current[i] = el)} data-testid={`chapter-${CHAPTERS[i].id}`} aria-label={`Chapter ${CHAPTERS[i].no}: ${CHAPTERS[i].title}`} style={{ height: `${CHAPTERS[i].vh}vh` }}>
                        <div className="pointer-events-none sticky top-0 h-screen overflow-hidden">{node}</div>
                    </section>
                ))}
                <section ref={(el) => (secs.current[4] = el)} data-testid="chapter-beyond" aria-label="Chapter 05: Beyond the Frame"><Beyond photos={site.photos} /></section>
                <section ref={(el) => (secs.current[5] = el)} data-testid="chapter-next-frame" aria-label="Chapter 06: The Next Frame"><NextFrame projects={site.projects} onOpen={setOpenCase} /></section>
            </main>

            {phase === "world" && (
                <Viewfinder ch={ch} focalRef={focalRef} progressRef={progressRef} onJump={jump} onContact={toContact} reduced={reduced}
                    onToggleMotion={() => setReduced((r) => !r)} staticView={!use3d} pulse={pulse} />
            )}
            {phase !== "world" && <Intro leaving={phase === "leaving"} onEnter={() => enter(false)} onSkip={() => enter(true)} />}
            <CaseStudy project={openCase} onClose={() => setOpenCase(null)} onNext={() => setOpenCase(nextOf(openCase))} nextName={openCase ? nextOf(openCase).name : ""} />
            <div ref={cursorRef} aria-hidden className="lens-cursor" style={{ transform: "translate3d(-100px,-100px,0)" }} />
        </div>
    );
}
