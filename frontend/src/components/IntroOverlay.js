import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { DESIGNER } from "@/content";

export default function IntroOverlay({ onEnter, onSkip, reduced }) {
    const [leaving, setLeaving] = useState(false);
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const go = (skip) => {
        if (leaving) return;
        setLeaving(true);
        timer.current = setTimeout(
            () => (skip ? onSkip() : onEnter()),
            reduced ? 30 : 320
        );
    };

    const fade = (delay) => ({
        initial: { opacity: 0, y: 10, filter: "blur(6px)" },
        animate: {
            opacity: leaving ? 0 : 1,
            y: leaving ? -6 : 0,
            filter: leaving ? "blur(4px)" : "blur(0px)",
        },
        transition: {
            duration: reduced ? 0 : 0.7,
            delay: reduced ? 0 : delay,
            ease: [0.16, 1, 0.3, 1],
        },
    });

    return (
        <div
            data-testid="intro-overlay"
            className="grain fixed inset-0 z-50 overflow-hidden"
        >
            <div aria-hidden className="absolute inset-0 bg-[#05070d]" />
            <div
                aria-hidden
                className="iris-hole"
                style={{
                    transform: `translate(-50%,-50%) scale(${
                        leaving ? 420 : 0.02
                    })`,
                }}
            />
            <motion.div
                className="relative z-10 flex h-full flex-col"
                animate={{ opacity: leaving ? 0 : 1 }}
                transition={{ duration: reduced ? 0 : 0.3 }}
            >
                <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                    <motion.p
                        {...fade(0.1)}
                        className="hud-mono text-[10px] uppercase tracking-[0.3em] text-slate-500"
                        data-testid="focal-lens-hud"
                    >
                        Lens 35mm · Aperture f/1.4 · ISO 320
                    </motion.p>
                    <motion.div
                        {...fade(0.15)}
                        className="relative my-8 h-36 w-36 sm:h-44 sm:w-44"
                        aria-hidden
                    >
                        <svg
                            className="iris-ring absolute inset-0 h-full w-full"
                            viewBox="0 0 160 160"
                        >
                            <circle
                                cx="80"
                                cy="80"
                                r="74"
                                fill="none"
                                stroke="rgba(245,166,35,0.4)"
                                strokeWidth="1"
                                strokeDasharray="2 7"
                            />
                        </svg>
                        <svg
                            className="iris-ring-2 absolute inset-0 h-full w-full"
                            viewBox="0 0 160 160"
                        >
                            <circle
                                cx="80"
                                cy="80"
                                r="58"
                                fill="none"
                                stroke="rgba(129,140,248,0.35)"
                                strokeWidth="1"
                                strokeDasharray="46 18"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="hud-mono text-[10px] tracking-[0.2em] text-amber-300/90">
                                FL 35
                            </span>
                        </div>
                    </motion.div>
                    <motion.h1
                        {...fade(0.25)}
                        data-testid="intro-title"
                        className="font-display text-4xl font-light tracking-tight sm:text-5xl lg:text-6xl"
                    >
                        {DESIGNER.name}
                    </motion.h1>
                    <motion.p
                        {...fade(0.35)}
                        className="font-display mt-3 text-lg italic text-slate-300 sm:text-xl"
                    >
                        {DESIGNER.siteTitle}
                    </motion.p>
                    <motion.p
                        {...fade(0.45)}
                        className="hud-mono mt-5 text-[11px] uppercase tracking-[0.25em] text-amber-400/90"
                    >
                        {DESIGNER.role}
                    </motion.p>
                    <motion.p
                        {...fade(0.55)}
                        className="mt-5 max-w-md text-sm leading-relaxed text-slate-400"
                    >
                        {DESIGNER.tagline} {DESIGNER.creed}
                    </motion.p>
                </div>
                <motion.div
                    {...fade(0.65)}
                    className="flex flex-col items-center gap-3 px-6 pb-10 sm:flex-row sm:justify-center"
                >
                    <button
                        data-testid="enter-experience-btn"
                        onClick={() => go(false)}
                        className="btn-primary"
                    >
                        Enter Experience
                    </button>
                    <button
                        data-testid="skip-intro-btn"
                        onClick={() => go(true)}
                        className="btn-ghost"
                    >
                        Skip Intro
                    </button>
                </motion.div>
                <motion.p
                    {...fade(0.75)}
                    className="hud-mono pb-6 text-center text-[10px] tracking-wider text-slate-600"
                >
                    Silent experience · no autoplay audio · keyboard friendly
                </motion.p>
            </motion.div>
        </div>
    );
}
