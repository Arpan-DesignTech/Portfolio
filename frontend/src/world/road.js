// Region C: the road. Forest, cloud, the high pass, and a last bend where the
// tarmac runs out beside a river valley. The bike is a Himalayan 450; the
// rider stays on it for the whole ride and steps off at the end.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { V, add, ball, box, clamp, cyl, fbm, glowTex, hash, lerp, rod, speckle, ss, std, terrain, tex } from "./kit";
import { makeBike } from "./bike";
import { casual, makeFigure, makeWalker, restAt } from "./figure";

export const ROAD_LEN = 700;
export const roadX = (z) => 34 * Math.sin(z / 58) + 13 * Math.sin(z / 24 + 1.3);
export const roadY = (z) => 96 * Math.pow(ss(0, ROAD_LEN, -z), 1.15);
export const roadP = (s, up = 0) => { const z = -clamp(s) * (ROAD_LEN - 14) - 6; return V(roadX(z), roadY(z) + up, z); };
const DROP = 74;
// the ground: hills rise on both sides; near the end the right side falls away into the valley
const groundC = (x, z) => {
    const side = x - roadX(z), d = Math.abs(side), k = ss(8, 52, d), hill = roadY(z) + k * (fbm(x * 0.012 + 9, z * 0.012) * 58 + d * 0.16) - 0.7;
    const v = ss(-470, -545, z) * ss(3.5, 9, side);
    if (v <= 0) return { y: hill, k, d, v: 0 };
    const rough = fbm(x * 0.02, z * 0.02) * 9 * ss(8, 40, side) * (1 - ss(60, 80, side) * (1 - ss(100, 120, side)));
    return { y: lerp(hill, roadY(z) - 0.7 - DROP * ss(7, 80, side) + ss(98, 165, side) * 130 + rough, v), k, d, v: v * ss(7, 26, side) };
};
const riverX = (z) => roadX(z) + 89 + 6 * Math.sin(z / 21);

const tint = (g, r, gg, b) => { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([r, gg, b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g.toNonIndexed(); };
// a deodar: bare lower trunk, four drooping tiers that narrow to the tip
function conifer() {
    const parts = [tint(new THREE.CylinderGeometry(0.16, 0.3, 3.4, 6).translate(0, 1.7, 0), 0.32, 0.22, 0.15)];
    [[2.3, 3.0, 2.4], [1.9, 2.8, 4.1], [1.45, 2.6, 5.7], [0.95, 2.6, 7.3]].forEach(([r, h, y], i) => parts.push(tint(new THREE.ConeGeometry(r, h, 8).translate(0, y + h / 2 - 0.6, 0), 0.5 + i * 0.1, 0.72 + i * 0.09, 0.5 + i * 0.07)));
    const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
}
// a broadleaf for the valley floor: forked trunk, clumped crown
function broadleaf() {
    const parts = [tint(new THREE.CylinderGeometry(0.2, 0.34, 3.2, 6).translate(0, 1.6, 0), 0.3, 0.22, 0.15)];
    [[0, 5.2, 0, 2.3], [1.5, 4.4, 0.4, 1.6], [-1.3, 4.6, -0.6, 1.7], [0.2, 4.2, -1.5, 1.4], [-0.3, 6.4, 0.5, 1.5]].forEach(([x, y, z, r], i) => parts.push(tint(new THREE.IcosahedronGeometry(r, 1).translate(x, y, z), 0.55 + i * 0.07, 0.8 + i * 0.04, 0.45)));
    const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
}

export function buildRoad(root, lite) {
    const C = new THREE.Group(); C.position.set(1500, 0, 0); root.add(C);
    const land = terrain(340, 800, lite ? 80 : 150, lite ? 180 : 330, (x, z) => {
        const g = groundC(x, z - 370); return { y: g.y, rock: (1 - g.v) * g.k * (0.35 + ss(20, 90, roadY(z - 370)) * 0.65) + g.v * 0.08, snow: g.k * (1 - g.v) };
    }, 112, "#4d4a44", "#2c3a22");
    land.material.bumpMap = speckle(256, 128, 130, [50, 110], true); land.material.bumpScale = 1.2; land.castShadow = true; land.position.z = -370; C.add(land);
    const far = terrain(1700, 460, lite ? 80 : 150, lite ? 30 : 60, (x, z) => ({ y: 40 + (fbm(x * 0.004 + 40, z * 0.004) * 210 + fbm(x * 0.02, z * 0.02) * 24) * ss(230, -40, z), rock: 1, snow: 1 }), 150, "#3d3e44", "#3d3e44");
    far.position.set(0, 0, -1010); C.add(far);

    // --- the road: worn asphalt with a gravel shoulder under it
    const ribbon = (half, up, z0, z1) => {
        const seg = 320, pos = [], uv = [], idx = [];
        for (let i = 0; i <= seg; i++) {
            const z = lerp(z0, z1, i / seg), x = roadX(z), n = V(2, 0, roadX(z - 1) - roadX(z + 1)).normalize();
            pos.push(x - n.x * half, roadY(z) + up, z - n.z * half, x + n.x * half, roadY(z) + up, z + n.z * half); uv.push(0, i / 2.4, 1, i / 2.4);
            if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    const asphalt = tex(256, 512, (c, w, h) => {
        c.fillStyle = "#2b2b2a"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 9000; i++) { const v = 30 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v - 2})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
        [70, 186].forEach((x) => { const g = c.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(70,68,64,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - 26, 0, 52, h); }); // polished wheel tracks
        c.strokeStyle = "rgba(8,8,8,.8)"; c.lineWidth = 1.5; for (let k = 0; k < 7; k++) { c.beginPath(); let x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (Math.random() - 0.5) * 40; y += 18; c.lineTo(x, y); } c.stroke(); }
        c.fillStyle = "rgba(20,20,20,.7)"; c.fillRect(150, 300, 60, 44); // a patch repair
        c.fillStyle = "rgba(226,220,204,.75)"; for (let y = 0; y < h; y += 6) { Math.random() > 0.12 && c.fillRect(9, y, 6, 6); Math.random() > 0.12 && c.fillRect(w - 15, y, 6, 6); }
        c.fillStyle = "rgba(220,190,60,.8)"; c.fillRect(w / 2 - 3, 20, 6, 200);
    }, [1, 1]);
    add(C, ribbon(5.4, 0.04, 0, -ROAD_LEN), std("#6b655a", { roughness: 1, bumpMap: speckle(128, 128, 200, [3, 160], true), bumpScale: 0.8 }), 0, 0, 0, false);
    add(C, ribbon(3.6, 0.13, 0, -ROAD_LEN), std("#fff", { map: asphalt, roughness: 0.78, bumpMap: speckle(128, 128, 120, [4, 300], true), bumpScale: 0.25, side: THREE.DoubleSide }), 0, 0, 0, false);

    // --- the river in the valley: flowing water over a stony bed
    const rg = (() => { const seg = 90, pos = [], uv = [], idx = [];
        for (let i = 0; i <= seg; i++) { const z = lerp(-520, -770, i / seg), x = riverX(z), y = roadY(z) - DROP + 0.5; pos.push(x - 8, y, z, x + 8, y, z); uv.push(0, i / 6, 1, i / 6); if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
    const flow = tex(256, 256, (c, w) => { c.fillStyle = "#3f7278"; c.fillRect(0, 0, w, w); for (let i = 0; i < 240; i++) { c.fillStyle = `rgba(${200 + Math.random() * 55 | 0},255,250,${0.05 + Math.random() * 0.22})`; c.fillRect(Math.random() * w, Math.random() * w, 1 + Math.random() * 3, 14 + Math.random() * 60); } c.fillStyle = "rgba(20,50,50,.35)"; c.fillRect(70, 0, 110, w); }, [1, 1]);
    const river = add(C, rg, std("#ffffff", { map: flow, roughness: 0.12, metalness: 0.45, transparent: true, opacity: 0.93, side: THREE.DoubleSide }), 0, 0, 0, false);

    const VX = roadP(0.972).x + 7.2, VZ = roadP(0.972).z - 2.5;
    // --- vegetation: instanced, each tree its own size, lean and tone
    const col = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const grove = (geo, N, place, tone) => {
        const im = new THREE.InstancedMesh(geo, std("#ffffff", { vertexColors: true, roughness: 1 }), N); let n = 0, guard = 0;
        while (n < N && guard++ < N * 30) { const p = place(); if (!p) continue; const s = p[3] * (0.7 + Math.random() * 0.8);
            m.compose(V(p[0], p[1] - 0.3, p[2]), q.setFromEuler(e.set((Math.random() - 0.5) * 0.09, Math.random() * 6.3, (Math.random() - 0.5) * 0.09)), V(s, s * (0.85 + Math.random() * 0.4), s)); im.setMatrixAt(n, m);
            im.setColorAt(n++, col.setHSL(tone[0] + Math.random() * 0.05, tone[1], tone[2] + Math.random() * 0.07)); }
        im.count = n; im.castShadow = true; im.receiveShadow = true; C.add(im); return im;
    };
    grove(conifer(), lite ? 380 : 1000, () => { // the climb: forest that thins with altitude
        const z = -Math.random() * ROAD_LEN * 0.76, x = roadX(z) + (Math.random() < 0.5 ? -1 : 1) * (8.5 + Math.pow(Math.random(), 1.4) * 74), g = groundC(x, z);
        return Math.random() < ss(40, 80, roadY(z)) || g.v > 0.02 ? null : [x, g.y, z, 1];
    }, [0.31, 0.32, 0.085]);
    grove(conifer(), lite ? 260 : 800, () => { // valley walls: dense, tall
        const z = -505 - Math.random() * 262, side = Math.random() < 0.62 ? 13 + Math.random() * 58 : 102 + Math.random() * 56, x = roadX(z) + side, g = groundC(x, z);
        return g.v < 0.5 || Math.hypot(x - VX, z - VZ) < 17 ? null : [x, g.y, z, 1.25]; // keep the view from the end of the road open
    }, [0.33, 0.36, 0.07]);
    grove(broadleaf(), lite ? 90 : 260, () => { // valley floor, along the water
        const z = -515 - Math.random() * 250, x = riverX(z) + (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 16), g = groundC(x, z);
        return g.v < 0.5 ? null : [x, g.y, z, 1.1];
    }, [0.26, 0.4, 0.11]);
    // boulders and scree: by the road, in the river bed
    const RN = lite ? 160 : 460, rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 1), std("#ffffff", { roughness: 0.95, flatShading: true }), RN);
    for (let i = 0; i < RN; i++) {
        const inRiver = i % 4 === 0, z = inRiver ? -525 - hash(i, 1) * 240 : -hash(i, 1) * ROAD_LEN, x = inRiver ? riverX(z) + (hash(i, 2) - 0.5) * 24 : roadX(z) + (hash(i, 2) < 0.5 ? -1 : 1) * (7.2 + Math.pow(hash(i, 3), 2) * 34), g = groundC(x, z), s = (0.25 + Math.pow(hash(i, 4), 3) * 2.4) * (inRiver ? 1 : 0.45 + hash(i, 3) * 0.55);
        m.compose(V(x, (inRiver ? Math.max(g.y, roadY(z) - DROP + 0.3) : g.y) + s * 0.25, z), q.setFromEuler(e.set(hash(i, 5) * 6, hash(i, 6) * 6, 0)), V(s * 1.3, s * 0.75, s)); rocks.setMatrixAt(i, m);
        rocks.setColorAt(i, col.setHSL(0.08, 0.07, 0.13 + hash(i, 7) * 0.12));
    }
    rocks.castShadow = rocks.receiveShadow = true; C.add(rocks);

    // --- roadside: painted parapet stones above the drop, marker posts, kilometre stones
    const PN = 150, para = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.75, 1.15), std("#ffffff", { roughness: 0.9 }), PN); let pn = 0;
    const edge = (z, off) => { const n = V(2, 0, roadX(z - 1) - roadX(z + 1)).normalize(); return V(roadX(z) + n.x * off, roadY(z), z + n.z * off); }, yawAt = (z) => Math.atan2(roadX(z - 1) - roadX(z + 1), -2);
    for (let z = -478; z > -698 && pn < PN; z -= 2.1) {
        if (Math.abs(z + 671) < 9) continue; // the viewpoint opens the wall
        const p = edge(z, 4.7); m.compose(p.setY(p.y + 0.45), q.setFromEuler(e.set(0, yawAt(z), 0)), V(1, 1, 1)); para.setMatrixAt(pn, m); para.setColorAt(pn, col.set(pn % 2 ? "#1a1a1a" : "#e9e5d8")); pn++;
    }
    para.count = pn; para.castShadow = true; C.add(para);
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), std("#e9e5d8", { roughness: 0.8 }), 70), refl = [];
    for (let i = 0; i < 70; i++) { const z = -8 - i * 6.7, p = edge(z, i % 2 ? 4.3 : -4.3); m.compose(V(p.x, p.y + 0.55, p.z), q.set(0, 0, 0, 1), V(1, 1, 1)); posts.setMatrixAt(i, m); refl.push(p.x, p.y + 0.92, p.z); }
    posts.castShadow = true; C.add(posts);
    const rfg = new THREE.BufferGeometry(); rfg.setAttribute("position", new THREE.Float32BufferAttribute(refl, 3)); C.add(new THREE.Points(rfg, new THREE.PointsMaterial({ color: "#ff4a2a", size: 0.16 })));
    for (let i = 0; i < 6; i++) { // kilometre stones: yellow cap, white body
        const z = -60 - i * 112, p = edge(z, -4.6), K = new THREE.Group(); K.position.copy(p); K.rotation.y = yawAt(z); C.add(K);
        box(0.9, 0.9, 0.3, std("#efeadb", { roughness: 0.9, map: tex(128, 128, (c) => { c.fillStyle = "#efeadb"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#1a1a1a"; c.font = "700 44px 'Space Grotesk', sans-serif"; c.textAlign = "center"; c.fillText(String(72 - i * 12), 64, 64); c.font = "600 26px 'Space Grotesk', sans-serif"; c.fillText("KM", 64, 100); }) }), 0, 0.5, 0, K);
        const cap = cyl(0.45, 0.45, 0.3, std("#e0b528", { roughness: 0.8 }), 0, 0.95, 0, K, 16); cap.rotation.x = Math.PI / 2; cap.scale.set(1, 1, 0.75);
    }
    // village on the climb: stone bases, timber walls, slate roofs, woodpiles
    const stoneM = std("#6f6a60", { roughness: 1, bumpMap: speckle(64, 128, 200, [3, 1], true), bumpScale: 0.8 }), timber = std("#5a4330", { roughness: 0.9 }), slate = std("#33363a", { roughness: 0.7 });
    for (let i = 0; i < 9; i++) {
        const z = -300 - i * 11 - hash(i, 3) * 6, sd = i % 2 ? 1 : -1, x = roadX(z) + sd * (11 + hash(i, 9) * 14), H = new THREE.Group();
        box(5, 1.3, 4.4, stoneM, 0, 0.65, 0, H); box(4.8, 2, 4.2, timber, 0, 2.3, 0, H);
        const roof = add(H, new THREE.CylinderGeometry(0.02, 3.5, 1.9, 4, 1), slate, 0, 4.25, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, 1);
        box(1, 1.9, 0.08, std("#2a1f16"), 0, 1.45, 2.24, H); [-1.5, 1.5].forEach((wx) => { box(0.8, 0.8, 0.08, std("#1c2a33", { roughness: 0.1, metalness: 0.6 }), wx, 2.5, 2.13, H); box(0.9, 0.08, 0.14, timber, wx, 2.06, 2.16, H); });
        cyl(0.22, 0.26, 1.2, stoneM, 1.2, 4.6, -0.6, H, 6); for (let k = 0; k < 5; k++) cyl(0.13, 0.13, 1.1, timber, 2.75, 0.2 + (k > 2 ? 0.26 : 0), -1 + (k % 3) * 0.3, H, 6).rotation.x = Math.PI / 2;
        H.position.set(x, groundC(x, z).y + 0.3, z); H.rotation.y = -sd * Math.PI / 2 + (hash(i, 5) - 0.5) * 0.6; C.add(H);
    }

    // --- the end of the road: a stone viewpoint over the valley, a cairn, prayer flags in the wind
    const END = 0.972, PE = roadP(END), vp = V(PE.x + 7.2, PE.y, PE.z - 2.5);
    cyl(5.2, 5.8, 9, stoneM, vp.x, vp.y - 4.42, vp.z, C, 22); add(C, new THREE.CircleGeometry(5.2, 22).rotateX(-Math.PI / 2), std("#6b655a", { roughness: 1, bumpMap: speckle(128, 128, 200, [6, 6], true), bumpScale: 0.8 }), vp.x, vp.y + 0.1, vp.z, false);
    for (let k = 0; k < 11; k++) { const a = -1.25 + k * 0.32; box(0.5, 0.7, 1.05, std(k % 2 ? "#1a1a1a" : "#e9e5d8", { roughness: 0.9 }), vp.x + Math.cos(a) * 4.9, vp.y + 0.45, vp.z + Math.sin(a) * 4.9, C).rotation.y = -a; }
    [1.1, 0.85, 0.62, 0.44, 0.28].reduce((y, r, k) => { const s = ball(r, std("#7d776b", { roughness: 1, flatShading: true }), vp.x + 2.6 + k * 0.05, y + r * 0.5, vp.z - 3.1, C, 7); s.scale.y = 0.6; s.rotation.y = k; return y + r * 0.95; }, vp.y);
    const flags = [], FC = ["#2f62c4", "#f1ecdf", "#c8362c", "#2f8a4a", "#e0b528"], pole = std("#4a3a28", { roughness: 1 });
    [[V(PE.x - 5.4, PE.y, PE.z + 26), V(PE.x + 5.6, PE.y, PE.z + 24), 5.4], [V(vp.x + 2.6, vp.y + 2.6, vp.z - 3.1), V(vp.x - 4.2, vp.y, vp.z + 3), 4.6]].forEach(([a, b, h], li) => {
        if (li === 0) cyl(0.07, 0.09, h, pole, a.x, a.y + h / 2, a.z, C, 6); cyl(0.07, 0.09, h, pole, b.x, b.y + h / 2, b.z, C, 6);
        const A0 = a.clone().setY(a.y + (li ? 0 : h)), B0 = b.clone().setY(b.y + h), n = 22, dir = B0.clone().sub(A0), yaw = Math.atan2(dir.x, dir.z) + Math.PI / 2;
        for (let i = 1; i < n; i++) { const u = i / n, p = A0.clone().lerp(B0, u); p.y -= Math.sin(u * Math.PI) * 1.1;
            const f = add(C, new THREE.PlaneGeometry(0.5, 0.42).translate(0, -0.21, 0), std(FC[i % 5], { roughness: 1, side: THREE.DoubleSide }), p.x, p.y, p.z); f.rotation.y = yaw; flags.push(f); }
        rod(A0, B0.clone().lerp(A0, 0.5).setY(Math.min(A0.y, B0.y) - 0.55), 0.008, pole, C); rod(B0.clone().lerp(A0, 0.5).setY(Math.min(A0.y, B0.y) - 0.55), B0, 0.008, pole, C);
    });

    // --- atmosphere: cloud, snow, dust off the rear wheel
    const puff = glowTex(), clouds = [];
    for (let i = 0; i < (lite ? 14 : 30); i++) {
        const z = -150 - Math.random() * 520, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, opacity: 0.3, depthWrite: false, color: "#efe9dd" }));
        sp.position.set(roadX(z) + (Math.random() - 0.5) * 220, roadY(z) + (z < -500 ? -20 - Math.random() * 30 : 6 + Math.random() * 40), z); const s = 40 + Math.random() * 70; sp.scale.set(s, s * 0.45, 1); C.add(sp); clouds.push(sp);
    }
    const SN = lite ? 500 : 1400, snp = new Float32Array(SN * 3); for (let i = 0; i < SN * 3; i++) snp[i] = (Math.random() - 0.5) * 60;
    const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute("position", new THREE.BufferAttribute(snp, 3));
    const snow = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: "#fff", size: 0.07, transparent: true, opacity: 0, depthWrite: false })); C.add(snow);
    const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: new THREE.Color("#ffd9a8").multiplyScalar(2), transparent: true, depthWrite: false, fog: false, opacity: 0.9 })); sun.scale.set(150, 150, 1); sun.position.set(40, 150, -1250); C.add(sun);
    const dust = Array.from({ length: lite ? 10 : 22 }, () => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: "#b8ab97", transparent: true, opacity: 0, depthWrite: false })); sp.userData.age = 9; C.add(sp); return sp; });

    // --- the bike and its rider; at the summit he gets off and walks to the edge with the camera
    const bike = makeBike(); bike.scale.setScalar(1.6); C.add(bike);
    const spare = ball(0.24, std("#ece7da", { roughness: 0.28 }), 0, 1.78, 0.42, C, 16); spare.visible = false; // helmet left on the seat
    const rig = makeFigure(casual({ top: "#4a4f3c", topMap: null, sleeves: true, cuff: null, collar: "#23261d", shoe: "#0d0d0d", pants: "#24262a" })), walker = makeWalker(rig), W = rig.root, ORIGIN = restAt(0);
    W.scale.setScalar(1.6); W.visible = false; C.add(W);
    const camP = new THREE.Group(); box(0.13, 0.085, 0.06, std("#161617", { roughness: 0.7 }), 0, 0, 0, camP); cyl(0.036, 0.04, 0.09, std("#1e1e20", { metalness: 0.7, roughness: 0.3 }), 0, 0, -0.07, camP, 14).rotation.x = Math.PI / 2; rig.chest.add(camP);
    const wStart = V(PE.x + 1.9, PE.y + 0.13, PE.z + 0.4), wEnd = V(vp.x + 2.3, vp.y + 0.12, vp.z - 0.6), wDir = wEnd.clone().sub(wStart), wLen = wDir.length() / 1.6; wDir.normalize();
    W.rotation.y = Math.atan2(-wDir.x, -wDir.z);
    const st = { s: 0.02, dist: 0, speed: 0, stop: 1, raise: 0, dustT: 0 }, hand = V(), F = V(), P = V();

    C.userData.focus = V();
    C.userData.vp = vp;
    C.userData.update = (dt, time, o) => {
        const parked = o.ch === 5, ds = (o.s - st.s) * (ROAD_LEN - 14) / 1.6; st.s = o.s;
        st.speed = lerp(st.speed, clamp(Math.abs(ds) / Math.max(dt, 0.001), 0, 30), 1 - Math.exp(-dt * 6));
        st.stop = lerp(st.stop, parked ? 0 : 1 - clamp(st.speed / 1.2), 1 - Math.exp(-dt * (st.speed > 1 ? 6 : 2.2)));
        P.copy(roadP(o.s)); F.copy(roadP(o.s + 0.004)).sub(P);
        bike.position.copy(P).setY(P.y + 0.13); bike.rotation.set(Math.atan2(F.y, Math.hypot(F.x, F.z)), Math.atan2(-F.x, -F.z), 0);
        const bend = roadX(P.z - 6) - 2 * roadX(P.z) + roadX(P.z + 6), lean = parked ? 0.14 : clamp(bend * 0.09, -0.45, 0.45) * (1 - st.stop * 0.85);
        bike.pose(o.reduced ? 0 : ds, lean, parked ? 0.5 : -lean * 0.22, st.stop, o.reduced ? 0 : time, st.speed);
        bike.rig.root.visible = !parked; bike.rig.head.visible = !o.pov; spare.visible = parked; if (parked) spare.position.set(P.x - 0.3, P.y + 1.78, P.z + 0.5);
        C.userData.focus.copy(parked ? W.position : P).add(C.position);
        // dust kicked up behind the rear wheel while moving
        st.dustT += dt; const emit = !o.reduced && st.speed > 2 && st.dustT > 0.05;
        dust.forEach((d) => {
            if (d.userData.age > 1.4 && emit && st.dustT > 0) { st.dustT = -0.02; d.userData.age = 0; d.position.copy(P).addScaledVector(F.clone().normalize(), -1.3).add(V((Math.random() - 0.5) * 0.5, 0.25, (Math.random() - 0.5) * 0.5)); }
            const a = d.userData.age += dt; d.material.opacity = a < 1.4 ? 0.22 * (1 - a / 1.4) * clamp(st.speed / 8 + 0.3) : 0; d.scale.setScalar(0.8 + a * 3.2); d.position.y += dt * 0.5;
        });
        flags.forEach((f, i) => { f.rotation.x = o.reduced ? 0.2 : 0.25 + Math.sin(time * 3.1 + i * 0.9) * 0.28 + Math.sin(time * 7.3 + i) * 0.08; });
        if (!o.reduced) { flow.offset.y = -time * 0.16; clouds.forEach((c, i) => { c.position.x += Math.sin(time * 0.05 + i) * 0.01; }); }
        // the walk to the edge, then the camera comes up to the eye
        W.visible = parked;
        if (parked) {
            const s = walker.update(dt, ORIGIN + ss(0.84, 0.95, o.t) * wLen, time, o.reduced), u = clamp((s - ORIGIN) / wLen);
            W.position.copy(wStart).addScaledVector(wDir, (s - ORIGIN) * 1.6);
            st.raise = lerp(st.raise, u > 0.97 && walker.w < 0.08 ? 1 : 0, o.reduced ? 1 : 1 - Math.exp(-dt * 2.4));
            const r = st.raise * st.raise * (3 - 2 * st.raise);
            camP.position.set(0, lerp(0.3, 0.665, r), lerp(-0.14, -0.17, r)); rig.neck.rotation.x = -0.04 * r;
            if (r > 0.01) rig.arms.forEach((arm, i) => { hand.set(lerp(arm.s * 0.24, arm.s * 0.085, r), lerp(0.93, 1.585, r), lerp(-0.02, -0.15, r)); rig.armTo(i, hand, V(arm.s * 0.9, -0.6, 0.25)); });
        }
        return { snow, sun };
    };
    C.userData.snow = snow; C.userData.sun = sun; C.userData.river = river;
    return C;
}
