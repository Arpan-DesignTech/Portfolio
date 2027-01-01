// Procedural world for "The Long Way Around". No downloaded models: everything
// is built from primitives and canvas textures so it stays light.
// Three regions: A = mountains + Bengaluru (ch 0,1), B = workshop (ch 2),
// C = the road, the pass and the dawn (ch 3,4,5).
import * as THREE from "three";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;

export function webglSupported() {
    try {
        const c = document.createElement("canvas");
        return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch { return false; }
}

// ---- workshop timing shared with the DOM ----
export const STATION_COUNT = 7;
const ST0 = 0.1, STEP = 0.11;
export const stationT = (i) => ST0 + i * STEP;
export function stationAt(t) {
    const i = Math.round((t - ST0) / STEP);
    return i >= 0 && i < STATION_COUNT && Math.abs(t - stationT(i)) < STEP * 0.5 && t > 0.05 ? i : -1;
}

// ---- noise ----
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
function fbm(x, y) {
    let a = 0.5, f = 1, s = 0;
    for (let i = 0; i < 5; i++) { s += a * (1 - Math.abs(noise(x * f, y * f) * 2 - 1)); a *= 0.5; f *= 2.03; }
    return s;
}

function tex(w, h, draw, repeat) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...o });
function box(w, h, d, mat, x, y, z, parent) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m;
}

// terrain with vertex colours: rock → snow
function terrain(w, d, sx, sz, hFn, snowAt, rock, grass) {
    const g = new THREE.PlaneGeometry(w, d, sx, sz); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    const cR = new THREE.Color(rock), cS = new THREE.Color("#ece7dc"), cG = new THREE.Color(grass), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), h = hFn(x, z); p.setY(i, h.y);
        c.copy(cG).lerp(cR, ss(0.1, 0.45, h.rock)).lerp(cS, ss(snowAt - 8, snowAt + 10, h.y + noise(x * 0.08, z * 0.08) * 14) * h.snow);
        col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }));
}

// ---- region A: mountains + city ----
function buildA(root, lite) {
    const A = new THREE.Group(); root.add(A);
    const peaks = terrain(1100, 520, lite ? 90 : 150, lite ? 50 : 80, (x, z) => {
        const rise = ss(170, -60, z + 0); // z local: +260 (near) → -260 (far)
        const y = fbm(x * 0.0045 + 3, z * 0.0045) * 150 * rise + rise * 18;
        return { y, rock: rise, snow: 1 };
    }, 118, "#2b2d33", "#232b1f");
    peaks.position.set(0, -2, -350); A.add(peaks);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900), std("#171a16", { roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.05, 260); A.add(ground);

    // streets
    const streets = tex(512, 512, (c, w) => {
        c.fillStyle = "#1b1c1c"; c.fillRect(0, 0, w, w); c.fillStyle = "#0f1010"; c.fillRect(0, 0, w, 150); c.fillRect(0, 0, 150, w);
        c.strokeStyle = "#d9d2b8"; c.setLineDash([26, 30]); c.lineWidth = 5;
        c.beginPath(); c.moveTo(0, 75); c.lineTo(w, 75); c.moveTo(75, 0); c.lineTo(75, w); c.stroke();
    }, [14, 12]);
    const roads = new THREE.Mesh(new THREE.PlaneGeometry(252, 216), std("#ffffff", { map: streets, roughness: 0.6, metalness: 0.2 }));
    roads.rotation.x = -Math.PI / 2; roads.position.set(0, 0.02, 262); A.add(roads);

    const win = (warm) => tex(128, 256, (c, w, h) => {
        c.fillStyle = "#08090a"; c.fillRect(0, 0, w, h);
        for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 15) {
            const r = Math.random(); if (r < 0.42) continue;
            c.fillStyle = r > 0.9 ? "#d9f27a" : warm ? `rgba(255,${190 + r * 40 | 0},${120 + r * 60 | 0},${0.5 + r * 0.5})` : `rgba(190,215,255,${0.35 + r * 0.5})`;
            c.fillRect(x, y, 9, 10);
        }
    });
    const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
    [win(true), win(false), win(true)].forEach((map, k) => {
        const mat = std("#2a2c30", { emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 1.25, roughness: 0.5, metalness: 0.35 });
        const list = [];
        for (let i = -7; i <= 7; i++) for (let j = -6; j <= 5; j++) {
            if (i === 0 || (i + j * 3 + 300) % 3 !== k) continue; // i === 0 is the avenue the camera flies down
            const x = i * 18, z = 262 + j * 18 + 9, c = 1 - Math.min(1, Math.hypot(i / 7, j / 6));
            list.push([x + (hash(i, j) - 0.5) * 3, z, 9 + hash(j, i) * 4, 6 + c * 34 * (0.4 + hash(i * 3, j * 7)) + hash(i, j * 2) * 8]);
        }
        const im = new THREE.InstancedMesh(geo, mat, list.length), m = new THREE.Matrix4();
        list.forEach(([x, z, w, h], n) => { m.compose(V(x, 0, z), new THREE.Quaternion(), V(w, h, w)); im.setMatrixAt(n, m); });
        A.add(im);
    });
    // the studio building at the end of the avenue
    const glass = std("#14181c", { emissive: "#ffffff", emissiveMap: win(true), emissiveIntensity: 1.1, roughness: 0.25, metalness: 0.7 });
    box(30, 46, 22, glass, 0, 23, 385, A);
    box(34, 1.2, 26, std("#0c0c0b"), 0, 46.6, 385, A);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 7), new THREE.MeshBasicMaterial({ color: "#ffe9c2" }));
    door.rotation.y = Math.PI; door.position.set(0, 3.5, 373.9); A.add(door);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.2), new THREE.MeshBasicMaterial({ transparent: true, map: tex(512, 96, (c) => {
        c.fillStyle = "#c8f04a"; c.font = "600 58px 'Space Grotesk', sans-serif"; c.textBaseline = "middle"; c.fillText("arp.fig STUDIO", 14, 50);
    }) }));
    sign.rotation.y = Math.PI; sign.position.set(0, 9.2, 373.85); A.add(sign);
    const doorLight = new THREE.PointLight("#ffd9a0", 260, 60, 2); doorLight.position.set(0, 5, 368); A.add(doorLight);

    // traffic: head and tail lights drifting along the avenue and a cross street
    const N = 70, cp = new Float32Array(N * 3), cc = new Float32Array(N * 3), seeds = [];
    for (let i = 0; i < N; i++) { const tail = i % 2; seeds.push([Math.random(), 0.05 + Math.random() * 0.05, i % 5 === 0 ? 1 : 0, tail]); cc.set(tail ? [1, 0.15, 0.1] : [1, 0.93, 0.75], i * 3); }
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(cp, 3)); cg.setAttribute("color", new THREE.BufferAttribute(cc, 3));
    const cars = new THREE.Points(cg, new THREE.PointsMaterial({ size: 1.1, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    A.add(cars);
    A.userData.tick = (time) => {
        for (let i = 0; i < N; i++) {
            const [o, sp, cross, tail] = seeds[i], u = ((o + time * sp * (tail ? 1 : -1)) % 1 + 1) % 1;
            if (cross) cp.set([lerp(-126, 126, u), 0.5, 271 + (tail ? 1.6 : -1.6) + (i % 3) * 36], i * 3);
            else cp.set([tail ? 2.2 : -2.2, 0.5, lerp(156, 372, u)], i * 3);
        }
        cg.attributes.position.needsUpdate = true;
    };
    return A;
}

// ---- region B: the workshop ----
function buildB(root, stations) {
    const B = new THREE.Group(); B.position.set(0, -400, 0); root.add(B);
    const wood = std("#3b2f25", { roughness: 0.55, map: tex(256, 256, (c, w) => {
        c.fillStyle = "#6d5946"; c.fillRect(0, 0, w, w);
        for (let i = 0; i < 8; i++) { c.fillStyle = `rgba(30,20,12,${0.08 + (i % 3) * 0.06})`; c.fillRect(0, i * 32, w, 31); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(0, i * 32 + 31, w, 1); }
    }, [6, 18]) });
    const wall = std("#34322e", { roughness: 0.95 }), dark = std("#0f0f0e", { roughness: 0.6 }), ivory = std("#e9e3d4", { roughness: 0.7 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 68), wood); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 32); B.add(floor);
    box(24, 0.3, 68, wall, 0, 7.15, 32, B); box(0.3, 7, 68, wall, -12, 3.5, 32, B); box(0.3, 7, 68, wall, 12, 3.5, 32, B); box(24, 7, 0.3, wall, 0, 3.5, 66, B);
    // window wall with the city out of focus behind the desk
    const bokeh = tex(512, 256, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0b1020"); g.addColorStop(1, "#2a2233"); c.fillStyle = g; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 170; i++) { const r = 3 + Math.random() * 9, x = Math.random() * w, y = h * 0.35 + Math.random() * h * 0.65;
            const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, i % 7 ? "rgba(255,200,130,.55)" : "rgba(200,240,74,.6)"); gr.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); }
    });
    const winM = new THREE.Mesh(new THREE.PlaneGeometry(18, 5), new THREE.MeshBasicMaterial({ map: bokeh })); winM.rotation.y = Math.PI; winM.position.set(0, 3.8, 65.8); B.add(winM);
    for (let x = -9; x <= 9; x += 4.5) box(0.12, 5, 0.12, dark, x, 3.8, 65.7, B);
    for (let z = 6; z < 64; z += 8) { box(0.25, 0.12, 5, dark, 0, 6.8, z, B); box(0.5, 0.1, 1.2, new THREE.MeshBasicMaterial({ color: "#fff1d6" }), 0, 6.7, z, B); }
    [14, 34, 54].forEach((z) => { const l = new THREE.PointLight("#ffe2b8", 190, 40, 1.7); l.position.set(0, 6.2, z); B.add(l); });

    // project stations: a lit board on a stand, alternating walls
    const boards = [];
    stations.forEach((s, i) => {
        const side = i % 2 ? 1 : -1, z = 10 + i * 6.5, x = side * 10.6;
        const map = tex(512, 340, (c, w, h) => {
            c.fillStyle = "#121311"; c.fillRect(0, 0, w, h); c.strokeStyle = "rgba(241,236,223,.18)"; c.lineWidth = 2; c.strokeRect(12, 12, w - 24, h - 24);
            c.fillStyle = "#c8f04a"; c.font = "500 26px 'IBM Plex Mono', monospace"; c.fillText(`STATION ${s.no}`, 34, 58);
            c.fillStyle = "#f1ecdf"; c.font = "600 40px 'Space Grotesk', sans-serif";
            const words = s.capability.split(" "); let line = "", y = 112;
            words.forEach((wd) => { if (c.measureText(line + wd).width > w - 70) { c.fillText(line, 34, y); y += 46; line = ""; } line += wd + " "; }); c.fillText(line, 34, y);
            c.strokeStyle = "rgba(241,236,223,.45)"; c.lineWidth = 2; // a small wireframe motif, different per station
            for (let k = 0; k < 5; k++) { const bx = 34 + k * 90, bh = 26 + ((i * 37 + k * 53) % 70); c.strokeRect(bx, h - 40 - bh, 70, bh); }
            c.beginPath(); c.moveTo(34, h - 40); c.lineTo(w - 34, h - 40); c.stroke();
        });
        const mat = new THREE.MeshStandardMaterial({ color: "#111", emissive: "#fff", emissiveMap: map, emissiveIntensity: 0.55, roughness: 0.4 });
        const b = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.05), mat); b.position.set(x, 2.9, z); b.rotation.y = -side * Math.PI / 2; B.add(b);
        box(0.12, 3.3, 4.9, dark, x + side * 0.1, 2.9, z, B);
        box(1.1, 0.9, 3.4, std("#24221f"), x - side * 1.1, 0.45, z, B); // plinth with objects
        box(0.7, 0.05, 1, ivory, x - side * 1.1, 0.93, z - 0.8, B); box(0.5, 0.12, 0.7, std("#6c7a3a"), x - side * 1.15, 0.97, z + 0.7, B);
        boards.push({ mat, pos: V(x, 2.9, z), side });
    });

    // the desk, the monitor and Arpan at work
    const D = new THREE.Group(); D.position.set(0, 0, 59); B.add(D);
    box(6.4, 0.14, 2.6, std("#8a6e52", { roughness: 0.5 }), 0, 1.5, 0, D);
    [[-3, -1.1], [3, -1.1], [-3, 1.1], [3, 1.1]].forEach(([x, z]) => box(0.12, 1.5, 0.12, dark, x, 0.75, z, D));
    const screen = tex(512, 288, (c, w, h) => {
        c.fillStyle = "#0e0f10"; c.fillRect(0, 0, w, h); c.fillStyle = "#1b1d1f"; c.fillRect(0, 0, 92, h); c.fillRect(92, 0, w, 30);
        c.fillStyle = "#c8f04a"; c.fillRect(16, 14, 40, 8);
        for (let i = 0; i < 7; i++) { c.fillStyle = "rgba(241,236,223,.25)"; c.fillRect(16, 50 + i * 26, 56, 8); }
        [[112, 50, 180, 100], [304, 50, 190, 100], [112, 164, 120, 106], [244, 164, 120, 106], [376, 164, 118, 106]].forEach(([x, y, a, b], i) => {
            c.fillStyle = i === 1 ? "#c8f04a" : "#f1ecdf"; c.globalAlpha = i === 1 ? 0.9 : 0.12; c.fillRect(x, y, a, b); c.globalAlpha = 1; c.strokeStyle = "rgba(241,236,223,.4)"; c.strokeRect(x, y, a, b); });
    });
    const monMat = new THREE.MeshBasicMaterial({ map: screen });
    const mon = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.9), monMat); mon.rotation.y = Math.PI; mon.position.set(0, 2.85, 0.55); D.add(mon);
    box(3.5, 2, 0.08, dark, 0, 2.85, 0.6, D); box(0.25, 0.5, 0.1, dark, 0, 1.8, 0.6, D); box(1, 0.04, 0.5, dark, 0, 1.59, 0.55, D);
    const lap = box(1.3, 0.04, 0.9, std("#9a9a96", { metalness: 0.7, roughness: 0.3 }), -2.1, 1.6, -0.1, D);
    const lapS = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.85), new THREE.MeshBasicMaterial({ map: screen })); lapS.rotation.set(0.25, Math.PI, 0); lapS.position.set(-2.1, 2.02, 0.42); D.add(lapS); lap.rotation.y = 0;
    box(1.5, 0.04, 0.45, dark, 0, 1.6, -0.5, D); // keyboard
    box(0.5, 0.06, 0.7, ivory, 1.5, 1.61, -0.3, D); box(0.45, 0.05, 0.62, std("#c8f04a"), 1.55, 1.66, -0.28, D); box(0.8, 0.02, 1.1, ivory, 2.4, 1.585, -0.2, D); // notebooks + sketches
    // camera on the desk
    const cam = new THREE.Group(); cam.position.set(2.5, 1.85, 0.5); D.add(cam);
    box(0.55, 0.36, 0.3, dark, 0, 0, 0, cam); const lensM = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.34, 24), std("#18181a", { metalness: 0.6, roughness: 0.3 })); lensM.rotation.x = Math.PI / 2; lensM.position.z = -0.3; cam.add(lensM);
    const glassL = new THREE.Mesh(new THREE.CircleGeometry(0.12, 24), std("#203040", { metalness: 1, roughness: 0.05, emissive: "#c8f04a", emissiveIntensity: 0.15 })); glassL.rotation.y = Math.PI; glassL.position.z = -0.475; cam.add(glassL);
    const lamp = new THREE.PointLight("#ffd7a0", 60, 16, 2); lamp.position.set(-1.2, 3, -0.4); D.add(lamp);
    const glow = new THREE.PointLight("#cfe6ff", 10, 8, 2); glow.position.set(0, 2.8, -0.6); D.add(glow);
    // figure (seen from behind), chair, headphones
    const P = new THREE.Group(); P.position.set(0, 0, -1.7); D.add(P);
    const cloth = std("#2b3238", { roughness: 0.9 }), skin = std("#b98a66", { roughness: 0.8 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.75, 6, 14), cloth); torso.position.set(0, 1.75, 0); torso.scale.set(1.15, 1, 0.7); P.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), skin); head.position.set(0, 2.72, 0.04); P.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.285, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), std("#121212")); hair.position.set(0, 2.75, 0.0); hair.rotation.x = -0.35; P.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 24, Math.PI), dark); band.position.set(0, 2.74, 0.02); P.add(band);
    [-1, 1].forEach((s) => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), dark); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.31, 2.72, 0.02); P.add(cup);
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.8, 4, 10), cloth); arm.position.set(s * 0.55, 1.78, 0.5); arm.rotation.x = 1.15; arm.rotation.z = -s * 0.2; P.add(arm);
        const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.7, 4, 10), std("#1a1c20")); leg.position.set(s * 0.24, 1.08, 0.5); leg.rotation.x = Math.PI / 2; P.add(leg);
    });
    box(1.15, 1.25, 0.12, dark, 0, 1.75, -0.38, P); box(1.1, 0.12, 1.05, dark, 0, 0.98, 0.15, P);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 10), dark); stem.position.set(0, 0.5, 0.15); P.add(stem);
    // the dog, curled up beside the chair
    const G = new THREE.Group(); G.position.set(-4.6, 0, 0.3); G.rotation.y = 2.3; G.scale.setScalar(1.35); D.add(G);
    const fur = std("#b08a5a", { roughness: 1 }), furD = std("#6e5233", { roughness: 1 });
    const dBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.75, 6, 12), fur); dBody.rotation.z = Math.PI / 2; dBody.position.set(0, 0.32, 0); dBody.scale.set(1, 1, 1.15); G.add(dBody);
    const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), fur); dHead.position.set(0.72, 0.36, 0.12); G.add(dHead);
    box(0.24, 0.14, 0.18, furD, 0.93, 0.3, 0.14, G); box(0.05, 0.05, 0.06, dark, 1.06, 0.33, 0.14, G);
    [-1, 1].forEach((e) => { box(0.1, 0.2, 0.06, furD, 0.66, 0.5, 0.12 + e * 0.2, G).rotation.x = e * 0.5; box(0.42, 0.1, 0.12, fur, 0.62, 0.06, e * 0.2, G); });
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.45, 4, 8), furD); tail.position.set(-0.72, 0.2, 0.2); tail.rotation.set(0.9, 0, 1.2); G.add(tail);
    box(1.9, 0.06, 1.2, std("#3d4630", { roughness: 1 }), 0.15, 0.03, 0.05, G); // dog bed
    B.userData.monitor = { mat: monMat, base: screen };
    // wall of sketches
    for (let i = 0; i < 6; i++) box(0.04, 1 + (i % 2) * 0.5, 1.2, ivory, 11.8, 3 + (i % 3) * 0.4, 54.5 + i * 1.6, B).material = i === 2 ? std("#c8f04a") : ivory;
    B.userData.boards = boards;
    return B;
}

// ---- region C: the road ----
const ROAD_LEN = 700;
const roadX = (z) => 34 * Math.sin(z / 58) + 13 * Math.sin(z / 24 + 1.3);
const roadY = (z) => 96 * Math.pow(ss(0, ROAD_LEN, -z), 1.15);
const roadP = (s, up = 0) => { const z = -clamp(s) * (ROAD_LEN - 14) - 6; return V(roadX(z), roadY(z) + up, z); };
const groundC = (x, z) => {
    const d = Math.abs(x - roadX(z)), k = ss(8, 52, d);
    return { y: roadY(z) + k * (fbm(x * 0.012 + 9, z * 0.012) * 58 + d * 0.16) - 0.7, k, d };
};
function buildC(root, lite) {
    const C = new THREE.Group(); C.position.set(1500, 0, 0); root.add(C);
    const land = terrain(340, 800, lite ? 70 : 110, lite ? 170 : 260, (x, z) => {
        const g = groundC(x, z - 370); return { y: g.y, rock: g.k * (0.35 + ss(20, 90, roadY(z - 370)) * 0.65), snow: g.k };
    }, 112, "#4a4843", "#2a3520");
    land.position.z = -370; C.add(land);
    const far = terrain(1700, 460, lite ? 80 : 130, lite ? 30 : 46, (x, z) => ({ y: 70 + fbm(x * 0.004 + 40, z * 0.004) * 210 * ss(230, -40, z), rock: 1, snow: 1 }), 150, "#3d3e44", "#3d3e44");
    far.position.set(0, 0, -1010); C.add(far);

    // road ribbon
    const seg = 320, pos = [], uv = [], idx = [];
    for (let i = 0; i <= seg; i++) {
        const z = -(i / seg) * ROAD_LEN, x = roadX(z), dx = roadX(z - 1) - roadX(z + 1), n = V(2, 0, dx).normalize();
        pos.push(x - n.x * 3.6, roadY(z) + 0.12, z - n.z * 3.6, x + n.x * 3.6, roadY(z) + 0.12, z + n.z * 3.6); uv.push(0, i / 3, 1, i / 3);
        if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
    const rt = tex(128, 128, (c, w) => { c.fillStyle = "#232323"; c.fillRect(0, 0, w, w); c.fillStyle = "#e8e2d0"; c.fillRect(6, 0, 3, w); c.fillRect(w - 9, 0, 3, w); c.fillStyle = "#e0c23c"; c.fillRect(w / 2 - 2, 0, 4, 70); }, [1, 1]);
    const road = new THREE.Mesh(rg, std("#fff", { map: rt, roughness: 0.75, side: THREE.DoubleSide })); C.add(road);

    // forest (thins out with altitude), village, clouds
    const N = lite ? 380 : 950, trees = new THREE.InstancedMesh(new THREE.ConeGeometry(1.7, 7.5, 7), std("#1f3324", { roughness: 1 }), N), m = new THREE.Matrix4();
    let n = 0, guard = 0;
    while (n < N && guard++ < 20000) {
        const z = -Math.random() * ROAD_LEN * 0.74, x = roadX(z) + (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 70), g = groundC(x, z);
        if (Math.random() < ss(40, 78, roadY(z))) continue;
        const s = 0.7 + Math.random() * 0.9; m.compose(V(x, g.y + 0.7 + 3.4 * s, z), new THREE.Quaternion(), V(s, s, s)); trees.setMatrixAt(n++, m);
    }
    trees.count = n; C.add(trees);
    const hut = std("#6b5b4b"), roof = std("#3a2a24"), lit = new THREE.MeshBasicMaterial({ color: "#ffc98a" });
    for (let i = 0; i < 9; i++) {
        const z = -430 - i * 9 - hash(i, 3) * 6, side = i % 2 ? 1 : -1, x = roadX(z) + side * (9 + hash(i, 9) * 14), y = groundC(x, z).y, H = new THREE.Group();
        box(4.5, 3, 4, hut, 0, 1.5, 0, H); const r = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.8, 4), roof); r.position.y = 3.9; r.rotation.y = Math.PI / 4; H.add(r);
        box(0.9, 0.9, 0.05, lit, -side * 0, 1.6, 2.03, H); box(0.05, 0.9, 0.9, lit, -side * 2.28, 1.6, 0, H);
        H.position.set(x, y + 0.6, z); H.rotation.y = hash(i, 5) * 0.8; C.add(H);
    }
    const puff = tex(128, 128, (c, w) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); });
    const clouds = [];
    for (let i = 0; i < (lite ? 14 : 28); i++) {
        const z = -180 - Math.random() * 480, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, opacity: 0.32, depthWrite: false, color: "#efe9dd" }));
        sp.position.set(roadX(z) + (Math.random() - 0.5) * 200, roadY(z) + 6 + Math.random() * 40, z); const s = 40 + Math.random() * 70; sp.scale.set(s, s * 0.45, 1); C.add(sp); clouds.push(sp);
    }
    const SN = lite ? 500 : 1400, sp = new Float32Array(SN * 3); for (let i = 0; i < SN * 3; i++) sp[i] = (Math.random() - 0.5) * 60;
    const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    const snow = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: "#fff", size: 0.07, transparent: true, opacity: 0, depthWrite: false })); C.add(snow);
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: "#ffd9a8", transparent: true, depthWrite: false, fog: false, opacity: 0.9 })); sun.scale.set(150, 150, 1); sun.position.set(40, 150, -1250); C.add(sun);

    // the motorcycle: tall adventure stance, beak, screen, luggage, rider
    const bike = new THREE.Group(); C.add(bike);
    const body = std("#d8d2c2", { roughness: 0.5, metalness: 0.2 }), blk = std("#101010", { roughness: 0.5, metalness: 0.4 });
    [1.0, -0.95].forEach((z, i) => { const w = new THREE.Mesh(new THREE.TorusGeometry(i ? 0.42 : 0.5, 0.13, 10, 22), blk); w.rotation.y = Math.PI / 2; w.position.set(0, i ? 0.55 : 0.63, -z); bike.add(w); });
    box(0.42, 0.42, 0.95, body, 0, 1.2, -0.25, bike); box(0.38, 0.5, 0.6, blk, 0, 0.8, 0, bike); box(0.4, 0.14, 0.95, blk, 0, 1.18, 0.6, bike);
    box(0.24, 0.1, 0.6, body, 0, 1.12, -1.05, bike); box(0.5, 0.42, 0.04, std("#9fb0b8", { transparent: true, opacity: 0.35 }), 0, 1.72, -0.82, bike); box(0.95, 0.05, 0.06, blk, 0, 1.5, -0.62, bike);
    box(0.09, 0.8, 0.09, blk, 0, 1.05, -0.8, bike).rotation.x = 0.4; box(0.12, 0.12, 0.8, blk, 0.24, 0.72, 0.7, bike);
    box(0.5, 0.42, 0.45, std("#4a4f3a"), 0, 1.5, 1.05, bike); box(0.32, 0.4, 0.5, blk, 0.45, 1.05, 0.85, bike); box(0.32, 0.4, 0.5, blk, -0.45, 1.05, 0.85, bike);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), new THREE.MeshBasicMaterial({ color: "#fff3cf" })); hl.position.set(0, 1.32, -0.93); bike.add(hl);
    box(0.16, 0.07, 0.03, new THREE.MeshBasicMaterial({ color: "#ff2a1a" }), 0, 1.2, 1.09, bike);
    const rider = new THREE.Group(); bike.add(rider);
    const jk = std("#3a3f33", { roughness: 0.9 });
    const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.5, 4, 10), jk); tr.position.set(0, 1.85, 0.25); tr.rotation.x = -0.3; rider.add(tr);
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), std("#e9e3d4", { roughness: 0.35 })); hm.position.set(0, 2.42, 0.05); rider.add(hm);
    [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.62, 4, 8), jk); a.position.set(s * 0.36, 1.82, -0.22); a.rotation.set(-1.15, 0, s * 0.25); rider.add(a);
        const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.6, 4, 8), std("#20221f")); l.position.set(s * 0.26, 1.1, 0.25); l.rotation.x = -0.9; rider.add(l); });
    const beam = new THREE.SpotLight("#fff1cf", 90, 70, 0.5, 0.6, 1.6); beam.position.set(0, 1.3, -1); beam.target.position.set(0, 0.2, -16); bike.add(beam, beam.target);

    C.userData = { bike, rider, snow, clouds, sun };
    return C;
}

export function createWorld(canvas, opts = {}) {
    const lite = window.innerWidth < 768;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.6));
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2("#000", 0.003);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 2600);
    const hemi = new THREE.HemisphereLight("#c9d6e8", "#2a241c", 0.9); scene.add(hemi);
    const sunL = new THREE.DirectionalLight("#ffd9b0", 1.6); sunL.position.set(-1, 0.55, 0.3); scene.add(sunL, sunL.target);

    const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(2000, 24, 16), new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
        vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
        fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = normalize(p).y; vec3 c = mix(hor, top, smoothstep(-0.02, 0.55, h)); c = mix(c, hor * 0.55, smoothstep(0.0, -0.3, h)); gl_FragColor = vec4(c, 1.0); }",
    }));
    scene.add(sky);
    const sN = 800, sPos = new Float32Array(sN * 3);
    for (let i = 0; i < sN; i++) { const a = Math.random() * Math.PI * 2, e = Math.acos(Math.random() * 0.95); sPos.set([Math.sin(e) * Math.cos(a) * 1800, Math.cos(e) * 1800 + 40, Math.sin(e) * Math.sin(a) * 1800], i * 3); }
    const sG = new THREE.BufferGeometry(); sG.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    const stars = new THREE.Points(sG, new THREE.PointsMaterial({ color: "#fff", size: 2.2, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); scene.add(stars);

    const A = buildA(scene, lite), B = buildB(scene, opts.stations || []), C = buildC(scene, lite);
    const monitor = B.userData.monitor, loader = new THREE.TextureLoader(), covers = new Map();
    let monUrl = null;
    const boards = B.userData.boards, { bike, rider, snow, clouds, sun } = C.userData;
    const CO = C.position, BO = B.position;

    // looks: [skyTop, horizon, fog, sun, hemi, stars]
    const LOOK = {
        dawn: ["#0f1a30", "#c98a62", 0.0013, 1.7, 0.5, 0.8], dusk: ["#080b16", "#3a3550", 0.0042, 0.35, 0.55, 1],
        room: ["#0e0e0c", "#0e0e0c", 0.004, 0.0, 1.25, 0], morning: ["#5b84ad", "#cbd4d6", 0.0038, 2.1, 1.1, 0],
        mist: ["#8b959b", "#b9bcbb", 0.015, 0.9, 1.15, 0], high: ["#2f4f7a", "#d9cbb5", 0.0046, 2.2, 1.0, 0],
        gold: ["#293d60", "#e2a468", 0.004, 1.9, 0.9, 0.1], last: ["#131b30", "#e9b47c", 0.003, 1.6, 0.8, 0.6],
    };
    const cA = new THREE.Color(), cB = new THREE.Color();
    function applyLook(a, b, k) {
        const x = LOOK[a], y = LOOK[b];
        skyU.top.value.copy(cA.set(x[0])).lerp(cB.set(y[0]), k); skyU.hor.value.copy(cA.set(x[1])).lerp(cB.set(y[1]), k);
        scene.fog.color.copy(skyU.hor.value); scene.fog.density = lerp(x[2], y[2], k);
        sunL.intensity = lerp(x[3], y[3], k); hemi.intensity = lerp(x[4], y[4], k); stars.material.opacity = lerp(x[5], y[5], k);
    }

    // camera keyframes for the authored chapters: [t, pos, target, fov]
    const K0 = [[0, V(0, 64, -60), V(0, 84, -360), 24], [1, V(0, 50, -30), V(0, 60, -360), 40]];
    const K1 = [[0, V(0, 50, -30), V(0, 60, -360), 40], [0.16, V(30, 60, 0), V(380, 40, -120), 44], [0.34, V(34, 62, 60), V(40, 6, 300), 46],
        [0.56, V(0, 36, 150), V(0, 10, 330), 44], [0.78, V(0, 8, 300), V(0, 9, 385), 42], [1, V(0, 3.3, 366), V(0, 3.4, 385), 50]];
    const K2 = [[0, V(0, 2.3, 1.5), V(0, 2.5, 24), 50]];
    boards.forEach((b, i) => K2.push([stationT(i), V(-b.side * 3.2, 2.45, b.pos.z - 2.2), V(b.pos.x, 2.75, b.pos.z), 46]));
    K2.push([0.86, V(3.6, 3.1, 52.8), V(-0.4, 1.9, 59.3), 42], [1, V(2.3, 2.7, 54.6), V(-0.9, 2.1, 59.5), 36]);
    K2.forEach((k) => { k[1].add(BO); k[2].add(BO); });
    function key(K, t, out) {
        let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
        const a = K[i], b = K[i + 1], u = ss(a[0], b[0], t);
        out.pos.lerpVectors(a[1], b[1], u); out.tar.lerpVectors(a[2], b[2], u); out.fov = lerp(a[3], b[3], u);
    }

    const st = { ch: 0, t: 0, station: -1, reduced: !!opts.reduced, mx: 0, my: 0, snap: true };
    const want = { pos: V(0, 0, 0), tar: V(0, 0, 0), fov: 40 }, curTar = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
    let bikeS = 0.02;

    function desire() {
        const { ch, t } = st;
        A.visible = ch <= 1; B.visible = ch === 2; C.visible = ch >= 3; sky.visible = ch !== 2;
        if (ch === 0) { key(K0, t, want); applyLook("dawn", "dawn", 0); }
        else if (ch === 1) { key(K1, t, want); applyLook("dawn", "dusk", ss(0.1, 0.55, t)); }
        else if (ch === 2) { key(K2, t, want); applyLook("room", "room", 0); }
        else {
            if (ch === 3) {
                bikeS = lerp(0.02, 0.76, ss(0.06, 1, t));
                const P = roadP(bikeS), w = [1 - ss(0.1, 0.2, t), ss(0.1, 0.2, t) * (1 - ss(0.52, 0.6, t)), ss(0.52, 0.6, t) * (1 - ss(0.8, 0.88, t)), ss(0.8, 0.88, t)];
                const cand = [
                    [tmp.copy(P).add(V(9, 2.4, 7)).clone(), roadP(bikeS, 1.2), 38],
                    [roadP(bikeS - 0.02, 3.4).add(V(1.6, 0, 0)), roadP(bikeS + 0.02, 1.3), 48],
                    [roadP(bikeS - 0.0008, 2.55), roadP(bikeS + 0.05, 1.6), 64],
                    [roadP(bikeS - 0.035, lerp(6, 34, ss(0.8, 1, t))), roadP(bikeS + 0.09, 2), 44],
                ];
                want.pos.set(0, 0, 0); want.tar.set(0, 0, 0); want.fov = 0;
                cand.forEach((c, i) => { want.pos.addScaledVector(c[0], w[i]); want.tar.addScaledVector(c[1], w[i]); want.fov += c[2] * w[i]; });
                if (t < 0.5) applyLook("morning", "mist", ss(0.25, 0.5, t)); else applyLook("mist", "high", ss(0.55, 0.85, t));
                snow.material.opacity = ss(0.42, 0.6, t) * (1 - ss(0.8, 0.95, t)) * 0.85;
            } else if (ch === 4) {
                bikeS = lerp(0.76, 0.965, ss(0, 1, t));
                want.pos.copy(roadP(bikeS - 0.04, 34)).add(tmp.set(-22, 0, 0)); want.tar.copy(roadP(bikeS + 0.1, 2)); want.fov = 40;
                applyLook("high", "gold", ss(0, 0.5, t)); snow.material.opacity = 0;
            } else {
                bikeS = 0.972; const P = roadP(bikeS), a = lerp(0.5, 1.5, t);
                want.pos.copy(P).add(tmp.set(Math.cos(a) * 7, 2.3 + t * 1.5, Math.sin(a) * 7 + 4)); want.tar.copy(P).add(tmp.set(8, 12 + t * 14, -160)); want.fov = lerp(38, 30, t);
                applyLook("gold", "last", ss(0, 0.6, t)); snow.material.opacity = 0;
            }
            want.pos.add(CO); want.tar.add(CO);
            const P = roadP(bikeS), F = roadP(bikeS + 0.004).sub(P);
            bike.position.copy(P); bike.rotation.set(Math.atan2(F.y, Math.hypot(F.x, F.z)), Math.atan2(-F.x, -F.z), 0);
            const bend = roadX(P.z - 6) - 2 * roadX(P.z) + roadX(P.z + 6); bike.rotation.z = st.ch === 5 ? 0.12 : clamp(bend * 0.09, -0.45, 0.45);
            rider.visible = !(ch === 5) && !(ch === 3 && t > 0.56 && t < 0.86);
            sun.material.opacity = ch === 3 ? 0.25 : 0.95;
        }
        boards.forEach((b, i) => { b.mat.emissiveIntensity = lerp(b.mat.emissiveIntensity, i === st.station ? 1.5 : 0.45, 0.12); });
    }

    const clock = new THREE.Clock(); let raf = 0, dead = false, time = 0;
    function resize() {
        const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    function frame() {
        if (dead) return;
        raf = requestAnimationFrame(frame);
        try {
            const dt = Math.min(clock.getDelta(), 0.05); time += dt;
            desire();
            const k = st.snap || st.reduced ? 1 : 1 - Math.exp(-dt * 3.2); st.snap = false;
            camera.position.lerp(want.pos, k); curTar.lerp(want.tar, k);
            camera.fov = lerp(camera.fov, want.fov, k); camera.updateProjectionMatrix();
            if (!st.reduced) { // handheld breath + pointer parallax
                const amp = st.ch === 2 ? 0.02 : 0.12;
                tmp2.set(Math.sin(time * 0.7) * amp + st.mx * amp * 4, Math.sin(time * 0.9 + 1) * amp - st.my * amp * 3, 0);
                camera.position.add(tmp2.multiplyScalar(k < 1 ? 0.25 : 0));
                clouds.forEach((c, i) => { c.position.x += Math.sin(time * 0.05 + i) * 0.01; });
                const sp = snow.geometry.attributes.position;
                if (snow.material.opacity > 0.01) { for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - dt * 5; if (y < -30) y = 30; sp.setY(i, y); } sp.needsUpdate = true; }
                A.visible && A.userData.tick(time);
            }
            snow.position.copy(camera.position).sub(CO);
            camera.lookAt(curTar); sky.position.copy(camera.position); stars.position.copy(camera.position);
            renderer.render(scene, camera);
        } catch (e) { fail(e); }
    }
    function fail(e) { if (dead) return; dead = true; cancelAnimationFrame(raf); opts.onError?.(e); }
    const onLost = (e) => { e.preventDefault(); fail(new Error("WebGL context lost")); };
    const onMove = (e) => { st.mx = e.clientX / window.innerWidth - 0.5; st.my = e.clientY / window.innerHeight - 0.5; };
    canvas.addEventListener("webglcontextlost", onLost); window.addEventListener("resize", resize); window.addEventListener("pointermove", onMove, { passive: true });
    resize(); frame();

    return {
        set(ch, t) { if (ch !== st.ch && (ch === 2 || st.ch === 2)) st.snap = true; st.ch = ch; st.t = t; },
        setStation(i) { st.station = i; },
        // show a real project cover on the studio monitor (falls back to the UI sketch)
        setMonitor(url) {
            if (url === monUrl) return; monUrl = url;
            const use = (t) => { if (monUrl === url) { monitor.mat.map = t; monitor.mat.needsUpdate = true; } };
            if (!url) return use(monitor.base);
            if (covers.has(url)) return use(covers.get(url));
            loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; covers.set(url, t); use(t); }, undefined, () => {});
        },
        setReduced(v) { st.reduced = v; },
        focal: () => Math.round(12 / Math.tan((camera.fov * Math.PI) / 360)),
        dispose() {
            dead = true; cancelAnimationFrame(raf);
            canvas.removeEventListener("webglcontextlost", onLost); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove);
            scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.emissiveMap?.dispose(); m.dispose(); }); });
            renderer.dispose(); renderer.forceContextLoss?.();
        },
    };
}
