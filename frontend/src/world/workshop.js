// Region B: arp.fig STUDIO. A long loft: seven project stations lit from a
// ceiling track, then the desk by the window where the work actually happens.
// Every light here has a fitting you can see; every prop belongs to someone.
import * as THREE from "three";
import { V, add, ball, box, cyl, glowTex, hash, lit, rod, speckle, std, tex } from "./kit";
import { casual, makeFigure } from "./figure";

// one illustration per capability, drawn on the station's lit board
function illo(c, i, x, y, w, h) {
    const ivory = "rgba(241,236,223,.8)", dim = "rgba(241,236,223,.28)", lime = "#c8f04a";
    c.save(); c.translate(x, y); c.lineWidth = 3; c.strokeStyle = dim; c.fillStyle = dim; c.lineJoin = "round";
    const card = (X, Y, W, H, f) => { c.fillStyle = f || "rgba(241,236,223,.08)"; c.fillRect(X, Y, W, H); c.strokeRect(X, Y, W, H); };
    if (i === 0) { // strategy: opportunity map, a route through it
        c.strokeRect(0, 0, w, h); c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
        [[0.2, 0.7], [0.32, 0.3], [0.62, 0.62], [0.8, 0.22], [0.7, 0.82], [0.14, 0.2]].forEach(([a, b], k) => { c.fillStyle = k === 3 ? lime : ivory; c.beginPath(); c.arc(a * w, b * h, k === 3 ? 20 : 11, 0, 7); c.fill(); });
        c.strokeStyle = lime; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(0.2 * w, 0.7 * h); c.quadraticCurveTo(0.5 * w, 0.75 * h, 0.8 * w, 0.22 * h); c.stroke();
    } else if (i === 1) { // research: a journey map with its emotional curve
        for (let k = 0; k < 5; k++) { card(k * (w / 5) + 4, 0, w / 5 - 10, 54); c.fillStyle = ivory; c.beginPath(); c.arc(k * (w / 5) + 28, 27, 11, 0, 7); c.fill(); c.fillStyle = dim; c.fillRect(k * (w / 5) + 48, 20, w / 5 - 66, 6); c.fillRect(k * (w / 5) + 48, 32, w / 5 - 86, 6); }
        c.strokeStyle = lime; c.lineWidth = 5; c.beginPath(); [0.5, 0.3, 0.75, 0.55, 0.15].forEach((v, k) => { const X = (k + 0.5) * (w / 5), Y = 80 + v * (h - 100); k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke();
        [0.5, 0.3, 0.75, 0.55, 0.15].forEach((v, k) => { c.fillStyle = "#121311"; c.strokeStyle = lime; c.beginPath(); c.arc((k + 0.5) * (w / 5), 80 + v * (h - 100), 9, 0, 7); c.fill(); c.stroke(); });
    } else if (i === 2) { // prototyping: three phone wireframes linked by flow arrows
        for (let k = 0; k < 3; k++) { const X = k * (w / 3) + 30; c.strokeStyle = ivory; c.strokeRect(X, 0, 120, h); c.strokeStyle = dim; c.strokeRect(X + 12, 26, 96, 70); c.beginPath(); c.moveTo(X + 12, 26); c.lineTo(X + 108, 96); c.moveTo(X + 108, 26); c.lineTo(X + 12, 96); c.stroke(); for (let r = 0; r < 3; r++) c.fillRect(X + 12, 112 + r * 22, 96 - r * 24, 9); c.fillStyle = k === 1 ? lime : dim; c.fillRect(X + 12, h - 40, 96, 22); c.fillStyle = dim; }
        c.strokeStyle = lime; [0, 1].forEach((k) => { const X = k * (w / 3) + 156; c.beginPath(); c.moveTo(X, h / 2); c.lineTo(X + w / 3 - 132, h / 2); c.lineTo(X + w / 3 - 146, h / 2 - 10); c.moveTo(X + w / 3 - 132, h / 2); c.lineTo(X + w / 3 - 146, h / 2 + 10); c.stroke(); });
    } else if (i === 3) { // design system: colour ramp, type scale, components
        ["#f1ecdf", "#c8f04a", "#8a6e52", "#3d5a66", "#24262a"].forEach((col, k) => { c.fillStyle = col; c.fillRect(k * 62, 0, 54, 54); });
        c.fillStyle = ivory; c.font = "600 110px 'Space Grotesk', sans-serif"; c.fillText("Aa", 0, 170); c.font = "400 30px 'Space Grotesk', sans-serif"; c.fillStyle = dim; c.fillText("Display / Body / Mono", 0, h - 6);
        const X = w * 0.55; c.fillStyle = lime; c.fillRect(X, 0, 170, 46); c.strokeStyle = ivory; c.strokeRect(X, 62, 170, 46); card(X, 124, w - X, 40); c.fillStyle = dim; c.fillRect(X + 12, 140, 90, 8);
        c.fillStyle = lime; c.beginPath(); c.arc(X + 26, 200, 14, 0, 7); c.fill(); c.strokeStyle = dim; c.strokeRect(X + 56, 186, 56, 28); c.fillStyle = ivory; c.beginPath(); c.arc(X + 98, 200, 10, 0, 7); c.fill();
    } else if (i === 4) { // enterprise: sidebar, table, status column
        card(0, 0, 110, h); for (let r = 0; r < 6; r++) { c.fillStyle = r === 1 ? lime : dim; c.fillRect(14, 20 + r * 30, 82 - (r % 3) * 14, 9); }
        for (let r = 0; r < 6; r++) { card(126, r * (h / 6), w - 126, h / 6 - 8, r ? undefined : "rgba(241,236,223,.16)"); c.fillStyle = dim; c.fillRect(140, r * (h / 6) + 12, 120, 8); c.fillRect(290, r * (h / 6) + 12, 80 + hash(r, 1) * 70, 8); c.fillStyle = r && r % 3 === 0 ? "#e2a468" : r ? lime : dim; c.fillRect(w - 86, r * (h / 6) + 9, 66, 14); }
    } else if (i === 5) { // fintech: portfolio line, allocation ring
        c.beginPath(); c.moveTo(0, h); c.lineTo(w * 0.62, h); c.moveTo(0, 0); c.lineTo(0, h); c.stroke();
        c.strokeStyle = lime; c.lineWidth = 5; c.beginPath(); [0.8, 0.66, 0.7, 0.48, 0.52, 0.3, 0.16].forEach((v, k) => (k ? c.lineTo(k * w * 0.1, v * h) : c.moveTo(0, v * h))); c.stroke();
        c.lineWidth = 26; const cx = w * 0.83, cy = h * 0.5; [[0, 2.3, lime], [2.3, 4.2, ivory], [4.2, 6.283, dim]].forEach(([a, b, col]) => { c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, 62, a - 1.57, b - 1.62); c.stroke(); });
    } else { // AI: signals flowing through a small network
        const L = [[0.08, [0.2, 0.5, 0.8]], [0.38, [0.12, 0.38, 0.64, 0.9]], [0.68, [0.3, 0.7]], [0.94, [0.5]]];
        L.slice(0, -1).forEach(([ax, as], k) => as.forEach((ay) => L[k + 1][1].forEach((by) => { c.strokeStyle = (ay + by) % 0.4 < 0.14 ? lime : dim; c.lineWidth = 2; c.beginPath(); c.moveTo(ax * w, ay * h); c.lineTo(L[k + 1][0] * w, by * h); c.stroke(); })));
        L.forEach(([ax, as], k) => as.forEach((ay) => { c.fillStyle = k === 3 ? lime : "#121311"; c.strokeStyle = ivory; c.lineWidth = 3; c.beginPath(); c.arc(ax * w, ay * h, k === 3 ? 20 : 13, 0, 7); c.fill(); c.stroke(); }));
    }
    c.restore();
}

export function buildWorkshop(root, stations, lite) {
    const B = new THREE.Group(); B.position.set(0, -400, 0); root.add(B);
    const grain = speckle(256, 128, 70, [6, 18], true);
    const wood = std("#b9b2a6", { roughness: 0.62, metalness: 0, bumpMap: grain, bumpScale: 0.25, map: tex(512, 512, (c, w) => {
        for (let i = 0; i < 8; i++) { // oak boards: each its own tone, with grain streaks and butt joints
            c.fillStyle = `rgb(${96 + hash(i, 1) * 26 | 0},${74 + hash(i, 2) * 20 | 0},${54 + hash(i, 3) * 14 | 0})`; c.fillRect(i * 64, 0, 64, w);
            for (let k = 0; k < 26; k++) { c.fillStyle = `rgba(40,26,14,${0.05 + Math.random() * 0.1})`; c.fillRect(i * 64 + Math.random() * 62, Math.random() * w, 1 + Math.random() * 1.5, 40 + Math.random() * 200); }
            c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(i * 64, 0, 1.5, w); c.fillRect(i * 64, (hash(i, 9) * w) | 0, 64, 1.5);
        }
    }, [3, 9]) });
    const plaster = std("#3b3935", { roughness: 0.94, bumpMap: speckle(256, 128, 60, [10, 3], true), bumpScale: 0.12 }), conc = std("#2c2b29", { roughness: 0.9, bumpMap: grain, bumpScale: 0.2 });
    const dark = std("#0f0f0e", { roughness: 0.5, metalness: 0.5 }), ivory = std("#e9e3d4", { roughness: 0.8 }), steel = std("#a9a9a6", { roughness: 0.3, metalness: 0.9 }), oak = std("#8a6e52", { roughness: 0.5, bumpMap: grain, bumpScale: 0.15 });
    const lime = std("#c8f04a", { roughness: 0.7 }), leaf = std("#2f5a34", { roughness: 0.8, side: THREE.DoubleSide }), terra = std("#9a5a3c", { roughness: 0.9 });
    add(B, new THREE.PlaneGeometry(24, 70).rotateX(-Math.PI / 2), wood, 0, 0, 32, false);
    box(24, 0.3, 70, conc, 0, 7.15, 32, B, false); box(0.3, 7, 70, plaster, -12.15, 3.5, 32, B, false); box(0.3, 7, 70, plaster, 12.15, 3.5, 32, B, false); box(24, 7, 0.3, plaster, 0, 3.5, -3, B, false);
    [-11.93, 11.93].forEach((x) => box(0.08, 0.32, 70, ivory, x, 0.16, 32, B, false)); // skirting
    for (let z = 2; z < 66; z += 8) box(24, 0.42, 0.5, conc, 0, 6.8, z, B, false); // beams
    [-4.6, 4.6].forEach((x) => box(0.09, 0.07, 58, dark, x, 6.52, 30, B, false)); // lighting track

    const plantPot = (x, z, h) => {
        cyl(0.55, 0.42, 0.9, terra, x, 0.45, z, B, 14); cyl(0.05, 0.07, h, std("#4a3a28", { roughness: 1 }), x, 0.9 + h / 2, z, B, 6);
        for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.35 + (k % 3) * 0.28, l = add(B, new THREE.SphereGeometry(0.55, 8, 6), leaf, x + Math.cos(a) * r, 1.2 + h * (0.45 + k * 0.07), z + Math.sin(a) * r); l.scale.set(1, 0.12, 0.55); l.rotation.set(Math.sin(a) * 0.5, -a, 0.5); }
    };

    // --- project stations: a lit board with its illustration, a bench of working objects, a spot on the track
    const boards = [], glow = glowTex();
    const props = [
        (g) => { for (let k = 0; k < 9; k++) box(0.34, 0.012, 0.34, [lime, ivory, std("#e2a468")][k % 3], -0.3 + (k % 3) * 0.38, 0.02 + k * 0.001, -1.2 + ((k / 3) | 0) * 0.4, g).rotation.y = (hash(k, 4) - 0.5) * 0.3; cyl(0.07, 0.07, 1.3, ivory, 0.1, 0.08, 0.9, g, 10).rotation.x = Math.PI / 2; cyl(0.07, 0.07, 1.1, ivory, -0.1, 0.08, 1.15, g, 10).rotation.x = 1.45; },
        (g) => { box(0.75, 0.03, 1.05, dark, 0, 0.02, -0.8, g).rotation.y = 0.1; box(0.66, 0.012, 0.95, ivory, 0, 0.045, -0.8, g).rotation.y = 0.1; box(0.3, 0.06, 0.08, steel, 0, 0.07, -1.28, g); for (let k = 0; k < 4; k++) box(0.5, 0.01, 0.34, ivory, -0.1 + k * 0.05, 0.02 + k * 0.012, 0.7 + k * 0.1, g).rotation.y = k * 0.16; cyl(0.016, 0.016, 0.5, lime, 0.3, 0.08, 0.4, g, 6).rotation.set(Math.PI / 2, 0, 0.5); },
        (g) => { [-0.9, -0.2, 0.5].forEach((z, k) => { const ph = box(0.03, 0.62, 0.32, dark, 0.1, 0.36, z, g); ph.rotation.z = -0.18; box(0.006, 0.54, 0.27, lit(["#3d5a66", "#c8f04a", "#e9e3d4"][k], 0.8), 0.083, 0.36, z, g, false).rotation.z = -0.18; box(0.16, 0.05, 0.3, dark, 0.2, 0.03, z, g); }); for (let k = 0; k < 3; k++) box(0.6, 0.01, 0.42, ivory, -0.15, 0.02 + k * 0.011, 1.25, g).rotation.y = k * 0.12 - 0.1; },
        (g) => { for (let k = 0; k < 12; k++) box(0.26, 0.03, 0.26, std(["#f1ecdf", "#c8f04a", "#8a6e52", "#3d5a66", "#24262a", "#e2a468"][k % 6], { roughness: 0.6 }), -0.2 + ((k / 4) | 0) * 0.3, 0.025, -1.3 + (k % 4) * 0.3, g); box(0.5, 0.05, 0.7, dark, 0, 0.03, 0.7, g).rotation.y = 0.2; box(0.44, 0.012, 0.64, ivory, 0, 0.062, 0.7, g).rotation.y = 0.2; },
        (g) => { box(0.75, 0.04, 1.1, steel, 0, 0.03, -0.3, g); const s = box(0.04, 0.72, 1.1, steel, 0.42, 0.37, -0.3, g); s.rotation.z = 0.28; box(0.006, 0.64, 1.02, lit("#2b4250", 1), 0.395, 0.37, -0.3, g, false).rotation.z = 0.28; cyl(0.12, 0.1, 0.24, ivory, -0.1, 0.12, 1, g, 14); },
        (g) => { const t = box(0.55, 0.03, 0.8, dark, 0, 0.1, -0.5, g); t.rotation.z = -0.2; box(0.5, 0.006, 0.74, lit("#1e2d24", 1), -0.004, 0.118, -0.5, g, false).rotation.z = -0.2; for (let k = 0; k < 5; k++) box(0.34, 0.006, 0.22, std(k % 2 ? "#24262a" : "#c8b27a", { metalness: 0.4, roughness: 0.4 }), -0.1 + k * 0.03, 0.02 + k * 0.007, 0.8 + k * 0.07, g).rotation.y = 0.3 + k * 0.1; },
        (g) => { [[-0.9, 0.16], [-0.3, 0.12], [0.3, 0.2]].forEach(([z, r]) => { box(r * 2, r, r * 2.6, dark, 0, r / 2 + 0.01, z, g); box(0.02, 0.02, 0.02, lit("#c8f04a", 3), r * 0.6, r + 0.02, z, g, false); }); rod(V(0, 0.03, -0.75), V(0.1, 0.03, 0.9), 0.012, dark, g); box(0.55, 0.03, 0.8, dark, 0, 0.03, 1.1, g); box(0.5, 0.006, 0.74, lit("#1c2530", 1), 0, 0.05, 1.1, g, false); },
    ];
    stations.forEach((s, i) => {
        const side = i % 2 ? 1 : -1, z = 10 + i * 6.5, x = side * 11.6;
        const map = tex(768, 512, (c, w, h) => {
            c.fillStyle = "#121311"; c.fillRect(0, 0, w, h);
            c.fillStyle = "#c8f04a"; c.font = "500 26px 'IBM Plex Mono', monospace"; c.fillText(`STATION ${s.no}`, 40, 62);
            c.fillStyle = "#f1ecdf"; c.font = "600 44px 'Space Grotesk', sans-serif"; c.fillText(s.capability, 40, 118, w - 80);
            illo(c, i, 40, 170, w - 80, h - 210);
        });
        const mat = new THREE.MeshStandardMaterial({ color: "#111", emissive: "#fff", emissiveMap: map, emissiveIntensity: 0.5, roughness: 0.35 });
        const b = add(B, new THREE.PlaneGeometry(4.6, 3.07), mat, x, 3.1, z, false); b.rotation.y = -side * Math.PI / 2;
        const fr = box(0.1, 3.27, 4.8, dark, x + side * 0.07, 3.1, z, B); fr.castShadow = false;
        const bench = new THREE.Group(); bench.position.set(x - side * 1.15, 0, z); bench.rotation.y = side > 0 ? Math.PI : 0; B.add(bench);
        box(1.25, 0.08, 3.7, oak, 0, 1.02, 0, bench); [[-0.5, -1.7], [0.5, -1.7], [-0.5, 1.7], [0.5, 1.7]].forEach(([a, c]) => box(0.07, 1, 0.07, dark, a, 0.5, c, bench)); box(0.04, 0.05, 3.4, dark, 0, 0.3, 0, bench);
        const top = new THREE.Group(); top.position.y = 1.06; bench.add(top); props[i % props.length](top);
        if (!lite) {
            const sp = new THREE.SpotLight("#ffe7c4", 55, 13, 0.62, 0.7, 1.4); sp.position.set(side * 4.6, 6.35, z); sp.target.position.set(x, 2.2, z); B.add(sp, sp.target);
            const head = cyl(0.13, 0.17, 0.42, dark, side * 4.6, 6.25, z, B, 12); head.lookAt(B.localToWorld(V(x, 2.2, z))); head.rotateX(Math.PI / 2);
        }
        if (i % 3 === 1) plantPot(side * 10.9, z + 3.3, 1.6);
        boards.push({ mat, pos: V(x, 2.9, z), side });
    });

    // pendants over the walk: cord, spun shade, a bulb you can see
    const baked = [];
    [14, 34, 52].forEach((z, k) => {
        rod(V(0, 6.6, z), V(0, 5.3, z), 0.012, dark, B); const sh = add(B, new THREE.ConeGeometry(0.62, 0.5, 20, 1, true), std("#1b1b1a", { roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide }), 0, 5.2, z);
        sh.castShadow = false; ball(0.11, lit("#ffe6bd", 3), 0, 5.03, z, B, 10).castShadow = false;
        const l = new THREE.PointLight("#ffdfb2", k < 2 ? 40 : 16, 30, 1.8); l.position.set(0, 4.9, z); B.add(l);
        if (!lite && k < 2) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.004; l.shadow.autoUpdate = false; baked.push(l); }
    });

    // --- the window wall: mullions, deep sill, the city out of focus beyond, light spilling in
    const bokeh = tex(1024, 512, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0a0f1f"); g.addColorStop(0.55, "#1c1a2c"); g.addColorStop(1, "#33283a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 26; i++) { const x = hash(i, 1) * w, bw = 30 + hash(i, 2) * 60, bh = 60 + hash(i, 3) * 220; c.fillStyle = "rgba(6,7,12,.75)"; c.fillRect(x, h - bh, bw, bh); }
        for (let i = 0; i < 260; i++) { const r = 4 + Math.random() * 13, x = Math.random() * w, y = h * 0.3 + Math.random() * h * 0.7;
            const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 7 ? "rgba(255,205,140,.6)" : "rgba(200,240,74,.6)"); gr.addColorStop(0.7, i % 7 ? "rgba(255,190,120,.35)" : "rgba(200,240,74,.3)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
    });
    box(24, 1.3, 0.3, plaster, 0, 0.65, 66.85, B, false); box(24, 0.7, 0.3, plaster, 0, 6.65, 66.85, B, false); [-11, 11].forEach((x) => box(2, 5, 0.3, plaster, x, 3.8, 66.85, B, false));
    add(B, new THREE.PlaneGeometry(20, 5), new THREE.MeshBasicMaterial({ map: bokeh, color: new THREE.Color(1.5, 1.5, 1.5) }), 0, 3.8, 67.4, false).rotation.y = Math.PI;
    for (let x = -10; x <= 10; x += 4) box(0.14, 5, 0.18, dark, x, 3.8, 66.7, B, false); box(20, 0.12, 0.18, dark, 0, 4.9, 66.7, B, false);
    add(B, new THREE.PlaneGeometry(20, 5), new THREE.MeshStandardMaterial({ color: "#8fa6b8", transparent: true, opacity: 0.1, roughness: 0.02, metalness: 0.9 }), 0, 3.8, 66.78, false).rotation.y = Math.PI;
    box(20.4, 0.12, 0.9, oak, 0, 1.33, 66.35, B);
    [-10.6, 10.6].forEach((x) => { const cu = add(B, new THREE.PlaneGeometry(1.7, 5.6, 12, 1), std("#6a665c", { roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }), x, 3.8, 66.3); const p = cu.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 9) * 0.1); cu.geometry.computeVertexNormals(); cu.rotation.y = Math.PI; });
    const fill = new THREE.PointLight("#7fa2e0", 38, 26, 1.6); fill.position.set(0, 4, 64.8); B.add(fill);
    for (let k = 0; k < 4; k++) { // soft shafts from the glass; dust drifts through them
        const sh = add(B, new THREE.PlaneGeometry(3.4, 9), new THREE.MeshBasicMaterial({ map: glow, color: "#6f8fc4", transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), -6 + k * 4, 2.6, 63.6, false); sh.rotation.set(-0.95, 0, 0);
    }
    const DN = lite ? 60 : 160, dp = new Float32Array(DN * 3); for (let i = 0; i < DN; i++) dp.set([(hash(i, 1) - 0.5) * 16, 0.6 + hash(i, 2) * 5, 55 + hash(i, 3) * 11], i * 3);
    const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: glow, color: "#ffe9c8", size: 0.06, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); B.add(dust);
    [[-7.4, 0.5], [-5.9, 0.34], [6.6, 0.42]].forEach(([x, r]) => { cyl(r * 0.6, r * 0.45, r, terra, x, 1.39 + r / 2, 66.3, B, 12); for (let k = 0; k < 6; k++) { const l = ball(r * 0.75, leaf, x + Math.cos(k * 1.1) * r * 0.5, 1.5 + r * 1.5 + (k % 2) * r * 0.5, 66.3 + Math.sin(k * 1.1) * r * 0.3, B, 8); l.scale.set(1, 0.16, 0.5); l.rotation.set(k, k * 1.3, 0.6); } });
    plantPot(9.2, 64.2, 2.6);

    // --- the desk zone
    const D = new THREE.Group(); D.position.set(0, 0, 59); B.add(D);
    add(D, new THREE.PlaneGeometry(9.5, 7).rotateX(-Math.PI / 2), std("#ffffff", { roughness: 1, map: tex(256, 256, (c, w) => {
        c.fillStyle = "#4a4336"; c.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 4) { c.fillStyle = `rgba(20,16,10,${0.1 + (i % 12) * 0.02})`; c.fillRect(0, i, w, 2); }
        c.strokeStyle = "#8f8467"; c.lineWidth = 6; c.strokeRect(14, 14, w - 28, w - 28); c.strokeStyle = "#6c7a3a"; c.lineWidth = 3; c.strokeRect(28, 28, w - 56, w - 56);
    }), bumpMap: speckle(128, 128, 120, [8, 6], true), bumpScale: 0.3 }), -0.4, 0.025, -0.9, false);
    box(6.6, 0.11, 2.7, oak, 0, 1.5, 0, D); box(6.6, 0.03, 0.04, dark, 0, 1.44, -1.33, D);
    [-2.9, 2.9].forEach((x) => { rod(V(x, 1.44, -1.1), V(x - 0.25, 0, -1.2), 0.05, dark, D); rod(V(x, 1.44, 1.1), V(x - 0.25, 0, 1.2), 0.05, dark, D); rod(V(x - 0.12, 0.7, -1.15), V(x - 0.12, 0.7, 1.15), 0.035, dark, D); });
    const ped = box(1.1, 1.25, 2.2, std("#24221f", { roughness: 0.6 }), 2.2, 0.68, 0.1, D); [0.32, 0.72, 1.12].forEach((y) => { box(1.0, 0.02, 0.02, dark, 2.2, y - 0.12, -1.01, D); box(0.3, 0.03, 0.05, steel, 2.2, y, -1.03, D); }); ped.name = "drawers";
    // monitor on an arm; the screen shows the project in focus
    const screen = tex(512, 288, (c, w, h) => {
        c.fillStyle = "#0e0f10"; c.fillRect(0, 0, w, h); c.fillStyle = "#1b1d1f"; c.fillRect(0, 0, 92, h); c.fillRect(92, 0, w, 30); c.fillStyle = "#c8f04a"; c.fillRect(16, 14, 40, 8);
        for (let i = 0; i < 7; i++) { c.fillStyle = "rgba(241,236,223,.25)"; c.fillRect(16, 50 + i * 26, 56, 8); }
        [[112, 50, 180, 100], [304, 50, 190, 100], [112, 164, 120, 106], [244, 164, 120, 106], [376, 164, 118, 106]].forEach(([x, y, a, b], i) => { c.fillStyle = i === 1 ? "#c8f04a" : "#f1ecdf"; c.globalAlpha = i === 1 ? 0.9 : 0.12; c.fillRect(x, y, a, b); c.globalAlpha = 1; c.strokeStyle = "rgba(241,236,223,.4)"; c.strokeRect(x, y, a, b); });
    });
    const monMat = new THREE.MeshBasicMaterial({ map: screen });
    add(D, new THREE.PlaneGeometry(3.4, 1.92), monMat, 0, 2.95, 0.55, false).rotation.y = Math.PI;
    box(3.56, 2.08, 0.07, dark, 0, 2.95, 0.6, D); box(0.5, 0.1, 0.02, steel, 0, 1.96, 0.565, D, false); rod(V(0, 2.9, 0.66), V(0, 2.2, 0.95), 0.05, steel, D); rod(V(0, 2.2, 0.95), V(0, 1.56, 0.95), 0.055, steel, D); cyl(0.24, 0.26, 0.04, steel, 0, 1.575, 0.95, D, 20);
    // laptop on a stand, keyboard, mouse, desk mat
    box(3.3, 0.012, 1.25, std("#1c1b19", { roughness: 1 }), -0.3, 1.562, -0.55, D, false);
    const keys = tex(256, 96, (c, w, h) => { c.fillStyle = "#141414"; c.fillRect(0, 0, w, h); for (let r = 0; r < 5; r++) for (let k = 0; k < 15; k++) { c.fillStyle = r === 4 && k > 3 && k < 10 ? "#2a2a2a" : "#2c2c2c"; c.fillRect(6 + k * 16.4, 6 + r * 17.4, 13.6, 14); } });
    box(1.55, 0.05, 0.5, [dark, dark, std("#fff", { map: keys, roughness: 0.6 }), dark, dark, dark], 0, 1.595, -0.5, D);
    const mouse = ball(0.1, std("#d8d3c6", { roughness: 0.4 }), -1.08, 1.6, -0.74, D, 12); mouse.scale.set(0.7, 0.42, 1.15);
    rod(V(2.05, 1.56, 0.1), V(2.05, 1.86, 0.3), 0.025, steel, D); rod(V(2.75, 1.56, 0.1), V(2.75, 1.86, 0.3), 0.025, steel, D);
    const lap = box(1.3, 0.04, 0.9, steel, 2.4, 1.88, -0.05, D); lap.rotation.x = -0.16; const lid = box(1.3, 0.86, 0.03, steel, 2.4, 2.34, 0.47, D); lid.rotation.x = 0.2;
    add(D, new THREE.PlaneGeometry(1.22, 0.78), new THREE.MeshBasicMaterial({ map: screen }), 2.4, 2.34, 0.425, false).rotation.set(-0.2, Math.PI, 0);
    // working clutter, each thing where a hand would leave it
    box(0.62, 0.05, 0.85, ivory, -2.1, 1.585, -0.55, D).rotation.y = 0.18; box(0.58, 0.02, 0.8, lime, -2.1, 1.62, -0.55, D).rotation.y = 0.18; cyl(0.014, 0.014, 0.42, dark, -1.75, 1.6, -0.5, D, 6).rotation.set(Math.PI / 2, 0, 0.5);
    [0, 1, 2].forEach((k) => box(0.8, 0.008, 1.1, ivory, -2.6 + k * 0.06, 1.565 + k * 0.009, 0.45, D).rotation.y = -0.2 + k * 0.13); // loose sketches
    const mug = cyl(0.12, 0.1, 0.26, std("#d8d3c6", { roughness: 0.35 }), -1.55, 1.69, 0.25, D, 16); cyl(0.1, 0.1, 0.01, std("#2a1a10", { roughness: 0.2 }), -1.55, 1.8, 0.25, D, 14); add(D, new THREE.TorusGeometry(0.07, 0.02, 6, 12, Math.PI), mug.material, -1.68, 1.69, 0.25).rotation.z = Math.PI / 2;
    // camera, spare lens, cap
    const cam = new THREE.Group(); cam.position.set(1.1, 1.75, 0.35); cam.rotation.y = 2.5; D.add(cam);
    const camB = std("#161617", { roughness: 0.75, bumpMap: speckle(64, 128, 160, [4, 3], true), bumpScale: 0.25 }), ring = std("#1e1e20", { metalness: 0.7, roughness: 0.3 });
    box(0.62, 0.36, 0.26, camB, 0, 0, 0, cam); box(0.24, 0.12, 0.2, camB, -0.02, 0.22, 0, cam); box(0.14, 0.36, 0.1, camB, 0.26, 0, -0.15, cam); cyl(0.045, 0.045, 0.04, steel, 0.22, 0.2, 0, cam, 12); cyl(0.035, 0.035, 0.04, steel, -0.24, 0.2, 0, cam, 12);
    [[0.17, 0.17, 0.16, -0.21], [0.155, 0.17, 0.1, -0.34], [0.165, 0.155, 0.12, -0.45]].forEach(([a, b, l, z], k) => { cyl(a, b, l, k === 1 ? steel : ring, -0.03, -0.01, z, cam, 24).rotation.x = Math.PI / 2; });
    const gl = add(cam, new THREE.CircleGeometry(0.13, 24), std("#1a2836", { metalness: 1, roughness: 0.04, emissive: "#c8f04a", emissiveIntensity: 0.08 }), -0.03, -0.01, -0.512, false); gl.rotation.y = Math.PI;
    cyl(0.14, 0.15, 0.32, ring, 0.25, 1.72, 0.55, D, 20); cyl(0.13, 0.13, 0.02, steel, 0.25, 1.885, 0.55, D, 20); cyl(0.15, 0.15, 0.03, dark, 0.62, 1.575, 0.8, D, 20);
    // desk lamp: base, two arms, shade, and the light it really throws
    cyl(0.2, 0.22, 0.05, dark, -2.7, 1.58, 0.75, D, 18); rod(V(-2.7, 1.6, 0.75), V(-2.5, 2.65, 0.95), 0.025, dark, D); rod(V(-2.5, 2.65, 0.95), V(-1.75, 3.05, 0.35), 0.025, dark, D);
    const shade = add(D, new THREE.ConeGeometry(0.3, 0.36, 18, 1, true), std("#c8f04a", { roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide }), -1.68, 2.96, 0.28); shade.rotation.set(-0.5, 0, 0.5);
    ball(0.07, lit("#ffe9c2", 3.5), -1.64, 2.88, 0.24, D, 10).castShadow = false;
    const lamp = new THREE.SpotLight("#ffd9a8", 60, 15, 0.95, 0.55, 1.6); lamp.position.set(-1.64, 2.86, 0.24); lamp.target.position.set(-0.6, 1.5, -0.9); lamp.castShadow = true; lamp.shadow.mapSize.set(lite ? 512 : 1024, lite ? 512 : 1024); lamp.shadow.bias = -0.0015; lamp.shadow.camera.near = 0.3; D.add(lamp, lamp.target);
    const scrGlow = new THREE.PointLight("#cfe0ff", 9, 7, 2); scrGlow.position.set(0, 2.9, -0.5); D.add(scrGlow);

    // chair: seat, curved back, arms, gas stem, five-star base on castors
    const CH = new THREE.Group(); CH.position.set(0, 0, -1.62); D.add(CH);
    const fabric = std("#2b2b29", { roughness: 1, bumpMap: speckle(64, 128, 160, [6, 6], true), bumpScale: 0.3 });
    box(1.12, 0.16, 1.05, fabric, 0, 0.98, 0, CH); const back = box(1.0, 0.92, 0.12, fabric, 0, 1.72, -0.5, CH); back.rotation.x = -0.1; rod(V(0, 1.0, -0.45), V(0, 1.4, -0.56), 0.04, dark, CH);
    [-1, 1].forEach((s) => { rod(V(s * 0.6, 0.98, -0.1), V(s * 0.62, 1.42, -0.1), 0.03, dark, CH); box(0.1, 0.05, 0.6, dark, s * 0.62, 1.44, 0, CH); });
    cyl(0.05, 0.05, 0.62, steel, 0, 0.6, 0, CH, 10);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 + 0.3, e = V(Math.cos(a) * 0.62, 0.12, Math.sin(a) * 0.62); rod(V(0, 0.3, 0), e, 0.035, dark, CH); ball(0.07, dark, e.x, 0.07, e.z, CH, 8); }

    // Arpan at work: seated, hands on keyboard and mouse, headphones on
    const rig = makeFigure(casual({ headphones: true })); rig.root.scale.setScalar(2); rig.root.rotation.y = Math.PI; rig.root.position.set(0, 0, -1.6); D.add(rig.root);
    const hand = [V(), V()], foot = V();

    // the dog, asleep on its bed beside the chair
    const G = new THREE.Group(); G.position.set(-3.9, 0, -0.9); G.rotation.y = 2.5; G.scale.setScalar(1.3); D.add(G);
    const fur = std("#b58b58", { roughness: 1, bumpMap: speckle(64, 128, 200, [5, 5], true), bumpScale: 0.5 }), furD = std("#6e5233", { roughness: 1 }), furL = std("#e6d3b3", { roughness: 1 });
    const bed = cyl(1.05, 1.1, 0.16, std("#3d4630", { roughness: 1, bumpMap: speckle(64, 128, 160, [5, 5], true), bumpScale: 0.4 }), 0.1, 0.08, 0, G, 22); bed.scale.z = 0.72; add(G, new THREE.TorusGeometry(1.0, 0.13, 8, 26), bed.material, 0.1, 0.17, 0).rotation.x = Math.PI / 2;
    const dBody = add(G, new THREE.CapsuleGeometry(0.3, 0.62, 6, 14), fur, -0.05, 0.42, 0); dBody.rotation.z = Math.PI / 2; dBody.scale.set(0.95, 1, 1.18);
    ball(0.31, fur, -0.42, 0.4, 0.12, G, 12).scale.set(1, 0.9, 1.1); ball(0.2, furL, 0.3, 0.3, 0.02, G, 10).scale.set(1, 0.8, 1.2);
    const dHead = new THREE.Group(); dHead.position.set(0.62, 0.3, 0.26); dHead.rotation.set(0, -0.5, -0.12); G.add(dHead);
    ball(0.22, fur, 0, 0, 0, dHead, 14).scale.set(1.05, 0.92, 0.95); const muz = ball(0.13, furL, 0.2, -0.05, 0, dHead, 10); muz.scale.set(1.25, 0.75, 0.85); ball(0.04, dark, 0.35, -0.03, 0, dHead, 8);
    const ears = [-1, 1].map((e) => { const ear = ball(0.1, furD, -0.03, 0.1, e * 0.17, dHead, 8); ear.scale.set(0.9, 1.2, 0.35); ear.rotation.x = e * 0.75; box(0.05, 0.012, 0.012, dark, 0.13, 0.03, e * 0.1, dHead, false); return ear; });
    [-1, 1].forEach((e) => { const paw = add(G, new THREE.CapsuleGeometry(0.06, 0.34, 4, 8), fur, 0.66, 0.2, 0.02 + e * 0.13); paw.rotation.z = Math.PI / 2; ball(0.07, furL, 0.86, 0.2, 0.02 + e * 0.13, G, 8); });
    const tail = new THREE.Group(); tail.position.set(-0.7, 0.32, 0.12); G.add(tail); const tl = add(tail, new THREE.CapsuleGeometry(0.045, 0.5, 4, 8), furD, -0.05, 0, 0.26); tl.rotation.x = Math.PI / 2 - 0.2;
    cyl(0.2, 0.16, 0.12, steel, 1.5, 0.06, 0.9, G, 14); // water bowl

    // --- the left wall by the window: what he owns when he is not at the desk
    const WX = -11.95;
    [[2.2, 58.4, 3.6], [3.6, 58.4, 3.6], [5, 58.4, 3.6]].forEach(([y, z, l]) => { box(0.7, 0.07, l, oak, WX + 0.38, y, z, B); [-1.5, 1.5].forEach((d) => box(0.5, 0.05, 0.05, dark, WX + 0.3, y - 0.06, z + d, B)); });
    for (let k = 0; k < 15; k++) { const h = 0.48 + hash(k, 7) * 0.26; box(0.42, h, 0.09 + hash(k, 8) * 0.07, std(["#6c7a3a", "#e9e3d4", "#24262a", "#9a5a3c", "#3d5a66"][k % 5], { roughness: 0.8 }), WX + 0.36, 3.64 + h / 2, 56.9 + k * 0.17, B).rotation.x = k === 14 ? 0.3 : 0; }
    const helmet = ball(0.42, std("#ece7da", { roughness: 0.28, metalness: 0.1 }), WX + 0.45, 5.45, 59.6, B, 20); helmet.scale.set(0.95, 1, 1.1); add(B, new THREE.SphereGeometry(0.43, 18, 10, -0.95, 1.9, 1.05, 0.72), std("#0b0d10", { roughness: 0.1, metalness: 0.8 }), WX + 0.45, 5.45, 59.6).scale.set(0.95, 1, 1.1);
    box(0.4, 0.5, 0.5, camB, WX + 0.38, 5.29, 57.4, B); cyl(0.17, 0.17, 0.3, ring, WX + 0.7, 5.26, 57.4, B, 18).rotation.z = Math.PI / 2; cyl(0.16, 0.18, 0.5, ring, WX + 0.38, 5.29, 58.3, B, 18); // second body, a long lens
    [[56.8, "#2a3b55", "#d48a58"], [57.75, "#33402e", "#cbd4d6"], [58.7, "#4a3b34", "#e9b47c"]].forEach(([z, a, b2]) => { // framed prints leaning on the low shelf
        const pr = box(0.04, 0.95, 0.75, dark, WX + 0.42, 2.72, z, B); pr.rotation.z = -0.12;
        add(B, new THREE.PlaneGeometry(0.62, 0.82), new THREE.MeshBasicMaterial({ map: tex(64, 96, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(0.6, b2); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#14161a"; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.7); c.lineTo(w * 0.3, h * 0.45); c.lineTo(w * 0.55, h * 0.68); c.lineTo(w * 0.8, h * 0.5); c.lineTo(w, h * 0.72); c.lineTo(w, h); c.fill(); }) }), WX + 0.45, 2.72, z, false).rotation.set(0, Math.PI / 2, 0);
    });
    // riding jacket on its hook, boots under it, tripod in the corner
    cyl(0.03, 0.03, 0.3, steel, WX + 0.15, 4.6, 62.2, B, 8).rotation.z = Math.PI / 2;
    const jk = add(B, new THREE.CapsuleGeometry(0.42, 1.0, 6, 12), std("#4a4f3c", { roughness: 1, bumpMap: speckle(64, 128, 150, [4, 6], true), bumpScale: 0.4 }), WX + 0.42, 3.55, 62.2); jk.scale.set(0.5, 1, 1.05);
    [-1, 1].forEach((s) => { const sl = add(B, new THREE.CapsuleGeometry(0.15, 0.95, 4, 8), jk.material, WX + 0.44, 3.5, 62.2 + s * 0.56); sl.rotation.x = s * 0.1; }); box(0.03, 0.06, 0.9, lime, WX + 0.66, 3.75, 62.2, B);
    [61.9, 62.45].forEach((z) => { box(0.5, 0.3, 0.26, dark, WX + 0.5, 0.15, z, B); box(0.28, 0.75, 0.26, dark, WX + 0.4, 0.55, z, B); });
    const tp = V(-10.3, 0, 64.6); [0, 2.1, 4.2].forEach((a) => rod(V(tp.x, 3.1, tp.z), V(tp.x + Math.cos(a) * 0.9, 0, tp.z + Math.sin(a) * 0.9), 0.035, dark, B)); cyl(0.05, 0.05, 0.5, dark, tp.x, 3.3, tp.z, B, 8); box(0.3, 0.12, 0.22, steel, tp.x, 3.6, tp.z, B);
    box(1.3, 0.75, 0.7, std("#2a2d24", { roughness: 1 }), -10.6, 0.38, 60.3, B); box(1.32, 0.06, 0.1, lime, -10.6, 0.6, 59.94, B); // camera bag

    let wasVisible = false;
    B.userData = { monitor: { mat: monMat, base: screen }, boards, lights: [lamp, ...baked] };
    B.userData.update = (dt, time, t, reduced) => {
        if (!wasVisible) { wasVisible = true; baked.forEach((l) => { l.shadow.needsUpdate = true; }); }
        const k = reduced ? 0 : 1, breath = Math.sin(time * 1.25) * k, atDesk = t > 0.82 ? 1 : 0.4;
        // seated pose: weight on the seat, feet planted, forearms resting toward the desk
        rig.hips.position.set(0, 0.585, 0); rig.hips.rotation.set(0.04, 0, 0);
        rig.chest.rotation.set(-0.14 + breath * 0.012, Math.sin(time * 0.21) * 0.03 * k, 0); rig.torso.scale.set(1.14 + breath * 0.012, 1, 0.7 + breath * 0.014);
        rig.neck.rotation.set(0.1 + Math.sin(time * 0.37) * 0.03 * k, Math.sin(time * 0.23) * 0.1 * k, 0);
        const burst = Math.sin(time * 0.6) > -0.2 ? 1 : 0, ty = (i) => Math.max(0, Math.sin(time * 13 + i * 2.1)) * 0.012 * burst * k; // typing comes in bursts
        hand[0].set(-0.12 + Math.sin(time * 1.7) * 0.02 * burst * k, 0.835 + ty(0), -0.5); rig.armTo(0, hand[0]);
        const onMouse = 1 - burst; hand[1].set(0.12 + onMouse * (0.42 + Math.sin(time * 0.9) * 0.015 * k), 0.835 + ty(1) * burst, -0.5 + onMouse * (0.04 + Math.cos(time * 1.1) * 0.012 * k)); rig.armTo(1, hand[1]);
        if (onMouse) mouse.position.set(-2 * hand[1].x, 1.6, -1.6 - 2 * hand[1].z - 0.06); // the mouse goes where the hand takes it
        rig.legs.forEach((l, i) => { foot.set(l.s * 0.14, 0.08, -0.4 - i * 0.07); rig.legTo(i, foot, 0); });
        dBody.scale.set(0.95 + breath * 0.02, 1, 1.18 + breath * 0.03); tail.rotation.y = Math.sin(time * (atDesk > 0.5 ? 7 : 1.2)) * (atDesk > 0.5 ? 0.35 : 0.05) * k;
        ears.forEach((e, i) => { e.rotation.z = Math.max(0, Math.sin(time * 0.8 + i * 1.7) - 0.93) * 6 * k; }); dHead.rotation.z = -0.12 + breath * 0.012;
        if (k) { const p = dg.attributes.position; for (let i = 0; i < DN; i++) { let y = p.getY(i) + dt * (0.03 + (i % 5) * 0.012); if (y > 6) y = 0.5; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(time * 0.3 + i) * dt * 0.03); } p.needsUpdate = true; }
    };
    return B;
}
