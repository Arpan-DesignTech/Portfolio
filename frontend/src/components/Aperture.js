import { forwardRef, useImperativeHandle, useRef } from "react";

const N = 9;

// The iris. `set(open)` takes 0 (closed) → 1 (fully open) and is driven every
// frame by scroll, so chapter cuts happen behind the blades.
const Aperture = forwardRef(function Aperture(_, ref) {
    const hole = useRef(null), seams = useRef(null), last = useRef(-1);
    useImperativeHandle(ref, () => ({
        set(open) {
            const o = Math.round(open * 500) / 500;
            if (o === last.current || !hole.current) return;
            last.current = o;
            const r = o * 152, rot = (1 - o) * 1.1, pts = [];
            for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + rot; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
            hole.current.setAttribute("d", `M-400 -400H400V400H-400Z M${pts.map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L")}Z`);
            let d = "";
            for (let i = 0; i < N; i++) {
                const a = pts[i], b = pts[(i + 1) % N], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
                const ang = len > 1 ? [(b[0] - a[0]) / len, (b[1] - a[1]) / len] : [Math.cos((i / N) * 6.283 + rot + 2.2), Math.sin((i / N) * 6.283 + rot + 2.2)];
                d += `M${b[0].toFixed(2)} ${b[1].toFixed(2)}L${(b[0] + ang[0] * 420).toFixed(1)} ${(b[1] + ang[1] * 420).toFixed(1)}`;
            }
            seams.current.setAttribute("d", d);
            seams.current.style.opacity = o > 0.98 ? 0 : 1;
        },
    }));
    return (
        <svg data-testid="aperture" aria-hidden viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" className="pointer-events-none fixed inset-0 z-10 h-full w-full">
            <path ref={hole} fill="#0b0b0a" fillRule="evenodd" d="M-400 -400H400V400H-400Z" />
            <path ref={seams} fill="none" stroke="rgba(241,236,223,0.09)" strokeWidth="0.35" />
        </svg>
    );
});

export default Aperture;
