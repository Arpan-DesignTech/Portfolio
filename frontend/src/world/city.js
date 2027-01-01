// Region A: the Himalayan skyline of the first frame and Bengaluru at dusk,
// ending on the plaza in front of arp.fig STUDIO.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { V, add, box, cyl, fbm, glowTex, hash, lerp, lit, noise, rod, speckle, ss, std, terrain, tex } from "./kit";
import { casual, makeFigure, makeWalker, restAt } from "./figure";

const tint = (g, v) => { const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(v); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
// a hatchback silhouette: body, tapered glasshouse, four wheels (metres, forward = -z)
export function carGeometry() {
    const bodyG = tint(new THREE.BoxGeometry(1.75, 0.55, 4.2), 1).translate(0, 0.55, 0);
    const cab = new THREE.BoxGeometry(1.6, 0.52, 2.5), p = cab.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * 0.66 + 0.12); p.setX(i, p.getX(i) * 0.86); }
    const parts = [bodyG, tint(cab, 0.1).translate(0, 1.08, 0.25), tint(new THREE.BoxGeometry(1.5, 0.2, 0.9), 1).translate(0, 0.88, -1.55)];
    [[-0.85, -1.35], [0.85, -1.35], [-0.85, 1.35], [0.85, 1.35]].forEach(([x, z]) => parts.push(tint(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 12).rotateZ(Math.PI / 2), 0.04).translate(x, 0.33, z)));
    const g = mergeGeometries(parts.map((q) => q.toNonIndexed())); g.computeVertexNormals(); return g;
}
const PAINTS = ["#d9d6cf", "#1c1d20", "#7d1f1c", "#2c3e55", "#a9acb0", "#c2a24a", "#f1ecdf"];

export function buildCity(root, lite) {
    const A = new THREE.Group(); root.add(A);
    // --- the range: ridged peaks, snow that thins on steep faces, a forest belt and mist at the foot
    const ridge = (x, z) => Math.pow(fbm(x * 0.0045 + 3, z * 0.0045), 1.35) * 190 + fbm(x * 0.019 + 7, z * 0.019) * 34 + noise(x * 0.09, z * 0.09) * 6;
    const peaks = terrain(1100, 520, lite ? 110 : 210, lite ? 60 : 110, (x, z) => { const rise = ss(170, -60, z); return { y: ridge(x, z) * rise + rise * 14, rock: rise, snow: 1 }; }, 132, "#34363d", "#1d2a1c");
    const pg = peaks.geometry, pn = pg.attributes.normal, pc = pg.attributes.color, pp = pg.attributes.position, rockC = new THREE.Color("#3a3b41"), cc = new THREE.Color();
    for (let i = 0; i < pp.count; i++) { // bare rock on cliffs, strata bands, dark gullies
        const steep = 1 - ss(0.78, 0.95, pn.getY(i)), y = pp.getY(i); cc.fromBufferAttribute(pc, i);
        cc.lerp(rockC, steep * (y > 60 ? 0.92 : 0.3)).multiplyScalar(0.9 + 0.14 * Math.sin(y * 0.55 + noise(pp.getX(i) * 0.02, 1) * 9));
        pc.setXYZ(i, cc.r, cc.g, cc.b);
    }
    peaks.material.bumpMap = speckle(256, 128, 70, [22, 11], true); peaks.material.bumpScale = 1.1;
    peaks.position.set(0, -2, -350); A.add(peaks);
    const firs = new THREE.InstancedMesh(new THREE.ConeGeometry(2.6, 11, 6), std("#16261b", { roughness: 1 }), lite ? 500 : 1500), m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
    for (let i = 0; i < firs.count; i++) {
        const x = (hash(i, 1) - 0.5) * 1000, z = -80 - hash(i, 2) * 170, rise = ss(170, -60, z + 350), y = ridge(x, z + 350) * rise + rise * 14 - 2, s = 0.6 + hash(i, 3) * 0.9;
        m4.compose(V(x, y + 4.5 * s, z), q0, V(s, s * (0.8 + hash(i, 4) * 0.6), s)); firs.setMatrixAt(i, m4);
    }
    A.add(firs);
    const glow = glowTex();
    for (let i = 0; i < 16; i++) { // valley mist between the city and the range
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: "#8f93a6", transparent: true, opacity: 0.16, depthWrite: false })); sp.position.set((hash(i, 8) - 0.5) * 900, 14 + hash(i, 9) * 26, -70 - hash(i, 7) * 120); sp.scale.set(260, 46, 1); A.add(sp);
    }
    add(A, new THREE.PlaneGeometry(1600, 900).rotateX(-Math.PI / 2), std("#141713", { roughness: 1 }), 0, -0.05, 260, false);

    // --- streets: wet asphalt, lane marks, zebra crossings, kerbs
    const streets = tex(512, 512, (c, w) => {
        c.fillStyle = "#24231f"; c.fillRect(0, 0, w, w); c.fillStyle = "#3a3935"; c.fillRect(150, 150, w, w); // pavements + plots
        c.fillStyle = "#1d1e1b"; c.fillRect(168, 168, w - 186, w - 186);
        c.fillStyle = "#0e0f10"; c.fillRect(0, 0, w, 150); c.fillRect(0, 0, 150, w);
        for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.04})`; c.fillRect(Math.random() * w, Math.random() * w, 2, 2); }
        c.strokeStyle = "#cfc8ae"; c.setLineDash([22, 26]); c.lineWidth = 4; c.beginPath(); c.moveTo(160, 75); c.lineTo(w, 75); c.moveTo(75, 160); c.lineTo(75, w); c.stroke();
        c.fillStyle = "#d8d2bd"; for (let i = 0; i < 9; i++) { c.fillRect(156, 10 + i * 15, 18, 8); c.fillRect(10 + i * 15, 156, 8, 18); }
    }, [14, 12]);
    const roads = add(A, new THREE.PlaneGeometry(252, 216).rotateX(-Math.PI / 2), std("#8f8f8c", { map: streets, roughness: 0.5, metalness: 0.2 }), -2.64, 0.02, 262, false);
    roads.receiveShadow = true;

    // --- buildings: lit floors on the sides, plain roofs, setbacks, rooftop plant
    const win = (warm) => tex(256, 512, (c, w, h) => {
        c.fillStyle = "#0a0b0d"; c.fillRect(0, 0, w, h);
        for (let y = 8; y < h; y += 20) for (let x = 6; x < w; x += 18) {
            const r = Math.random(); if (r < 0.4) { c.fillStyle = "rgba(120,140,170,.10)"; c.fillRect(x, y, 13, 13); continue; }
            c.fillStyle = r > 0.985 ? "#d9f27a" : warm ? `rgba(255,${190 + r * 40 | 0},${120 + r * 60 | 0},${0.45 + r * 0.55})` : `rgba(190,215,255,${0.3 + r * 0.5})`;
            c.fillRect(x, y, 13, 13); c.fillStyle = "rgba(0,0,0,.45)"; c.fillRect(x + 6, y, 1, 13); c.fillRect(x, y + 9, 13 * Math.random(), 4); // mullion + furniture
        }
        c.fillStyle = "rgba(0,0,0,.5)"; for (let y = 0; y < h; y += 20) c.fillRect(0, y + 2, w, 3);
    });
    const geo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), roofM = std("#1c1d1f", { roughness: 0.9 }), all = [];
    [win(true), win(false), win(true)].forEach((map, k) => {
        const wall = std(["#2c2b2a", "#24282e", "#33302b"][k], { emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 1.2, roughness: 0.55, metalness: 0.3 }), list = [];
        for (let i = -7; i <= 7; i++) for (let j = -6; j <= 5; j++) {
            if (i === 0 || (i + j * 3 + 300) % 3 !== k || (Math.abs(i) <= 1 && j >= 5)) continue; // i === 0 is the avenue; the last block is the plaza
            const x = i * 18 + (hash(i, j) - 0.5) * 3, z = 262 + j * 18 + 9, c = 1 - Math.min(1, Math.hypot(i / 7, j / 6)), w = 9 + hash(j, i) * 3.4, h = 6 + c * 34 * (0.4 + hash(i * 3, j * 7)) + hash(i, j * 2) * 8;
            list.push([x, 0, z, w, h, w]); all.push([x, z, w, h]);
            if (h > 22) list.push([x, h, z, w * 0.62, h * 0.32, w * 0.62]);
        }
        const im = new THREE.InstancedMesh(geo, [wall, wall, roofM, roofM, wall, wall], list.length);
        list.forEach(([x, y, z, w, h, d], n) => { m4.compose(V(x, y, z), q0, V(w, h, d)); im.setMatrixAt(n, m4); });
        A.add(im);
    });
    const plant = new THREE.InstancedMesh(geo, std("#3b3c3d", { roughness: 0.8, metalness: 0.3 }), all.length * 2);
    all.forEach(([x, z, w, h], n) => [0, 1].forEach((k) => {
        const tall = h > 22, top = tall ? h * 1.32 : h, r = (tall ? w * 0.62 : w) * 0.3;
        m4.compose(V(x + (hash(n, k) - 0.5) * r * 2, top, z + (hash(k, n) - 0.5) * r * 2), q0, k ? V(1.6, 1.1, 1.6) : V(2.4, 0.7, 1.5)); plant.setMatrixAt(n * 2 + k, m4);
    }));
    A.add(plant);

    // --- street furniture along the avenue: trees, lamps
    const nT = 46, trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.24, 2.6, 6), std("#3a2c20", { roughness: 1 }), nT), crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7, 1), std("#1f3a24", { roughness: 1, flatShading: true }), nT);
    const lampPos = [], poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.09, 5.4, 6), std("#101010", { roughness: 0.5, metalness: 0.6 }), 26);
    for (let i = 0; i < nT; i++) {
        const s = i % 2 ? 1 : -1, z = 150 + (i >> 1) * 6.6 + hash(i, 5) * 2, k = 0.8 + hash(i, 6) * 0.5;
        m4.compose(V(s * 3.9, 1.3, z), q0, V(1, 1, 1)); trunks.setMatrixAt(i, m4); m4.compose(V(s * 3.9, 3.4 + k * 0.4, z), q0, V(k, k * 0.8, k)); crowns.setMatrixAt(i, m4);
    }
    for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = 150 + (i >> 1) * 12.4; m4.compose(V(s * 3.2, 2.7, z), q0, V(1, 1, 1)); poles.setMatrixAt(i, m4); lampPos.push(s * 2.7, 5.45, z); }
    A.add(trunks, crowns, poles);
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lampPos, 3));
    A.add(new THREE.Points(lg, new THREE.PointsMaterial({ map: glow, size: 2.4, color: new THREE.Color("#ffd9a0").multiplyScalar(1.3), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));

    // --- traffic: real car shapes with head and tail lights
    const N = lite ? 40 : 70, carG = carGeometry().scale(0.62, 0.62, 0.62), cars = new THREE.InstancedMesh(carG, std("#ffffff", { vertexColors: true, roughness: 0.35, metalness: 0.5 }), N);
    const lp = new Float32Array(N * 12), lc = new Float32Array(N * 12), seeds = [], col = new THREE.Color();
    for (let i = 0; i < N; i++) {
        seeds.push([hash(i, 11), 0.03 + hash(i, 12) * 0.03, i % 5 === 0, i % 2]); cars.setColorAt(i, col.set(PAINTS[i % PAINTS.length]));
        lc.set([3, 2.8, 2.2, 3, 2.8, 2.2, 3, 0.3, 0.2, 3, 0.3, 0.2], i * 12);
    }
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(lp, 3)); cg.setAttribute("color", new THREE.BufferAttribute(lc, 3));
    A.add(cars, new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, depthWrite: false })));
    const qa = new THREE.Quaternion(), UPV = V(0, 1, 0), one = V(1, 1, 1), cp = V();
    const traffic = (time) => {
        for (let i = 0; i < N; i++) {
            const [o, sp, cross, back] = seeds[i], dir = back ? 1 : -1, u = ((o + time * sp * dir) % 1 + 1) % 1; let yaw, hx, hz;
            if (cross) { cp.set(lerp(-126, 126, u), 0.03, 271 - 2.64 + (back ? 1.5 : -1.5) + (i % 3) * 36); yaw = back ? -Math.PI / 2 : Math.PI / 2; hx = dir; hz = 0; }
            else { cp.set(back ? 1.5 : -1.5, 0.03, lerp(156, 318, u)); yaw = back ? Math.PI : 0; hx = 0; hz = dir; }
            m4.compose(cp, qa.setFromAxisAngle(UPV, yaw), one); cars.setMatrixAt(i, m4);
            const sx = hz * 0.42, sz = hx * 0.42; // lamps sit left and right of the nose and tail
            lp.set([cp.x + hx * 1.32 + sx, 0.42, cp.z + hz * 1.32 - sz, cp.x + hx * 1.32 - sx, 0.42, cp.z + hz * 1.32 + sz, cp.x - hx * 1.32 + sx, 0.46, cp.z - hz * 1.32 - sz, cp.x - hx * 1.32 - sx, 0.46, cp.z - hz * 1.32 + sz], i * 12);
        }
        cars.instanceMatrix.needsUpdate = true; cg.attributes.position.needsUpdate = true;
    };
    traffic(0);

    // --- the plaza and the studio entrance (street level, 2 units = 1 m)
    const stone = std("#6d685f", { roughness: 0.55, metalness: 0.1, map: tex(256, 256, (c, w) => {
        c.fillStyle = "#7a746a"; c.fillRect(0, 0, w, w);
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = `rgba(${20 + hash(x, y) * 60 | 0},${18 + hash(y, x) * 50 | 0},14,${0.12 + hash(x * 3, y) * 0.25})`; c.fillRect(x * 64 + (y % 2) * 32 - 32, y * 64, 62, 62); c.fillRect(x * 64 + (y % 2) * 32 + 224, y * 64, 62, 62); }
    }, [11, 17]), bumpMap: speckle(128, 128, 90, [22, 34], true), bumpScale: 0.4 });
    add(A, new THREE.PlaneGeometry(26, 40).rotateX(-Math.PI / 2), stone, 0, 0.06, 354, false);
    const dark = std("#0d0d0c", { roughness: 0.45, metalness: 0.6 }), conc = std("#4a4843", { roughness: 0.9 });
    for (let i = -4; i <= 4; i++) { cyl(0.16, 0.16, 1.5, dark, i * 1.5, 0.8, 334.4, A, 10); box(0.34, 0.04, 0.34, lit("#ffe2b0", 1.6), i * 1.5, 1.57, 334.4, A, false); } // bollards close the road
    [[-8.2, 344], [8.2, 344], [-8.2, 360], [8.2, 360]].forEach(([x, z], i) => { // planters with rain trees, a bench beside each
        box(3.2, 0.9, 3.2, conc, x, 0.5, z, A); box(2.9, 0.1, 2.9, std("#2a2118", { roughness: 1 }), x, 0.96, z, A);
        cyl(0.2, 0.3, 4.6, std("#3a2c20", { roughness: 1 }), x, 3.2, z, A, 7);
        [[0, 6.3, 0, 2.6], [1.5, 5.6, 0.6, 1.8], [-1.4, 5.8, -0.7, 1.9], [0.3, 5.4, -1.6, 1.6]].forEach(([a, b, c, r]) => add(A, new THREE.IcosahedronGeometry(r, 1), std(i % 2 ? "#24422a" : "#1d3a25", { roughness: 1, flatShading: true }), x + a, b, z + c));
        const bx = x - Math.sign(x) * 2.6; box(0.9, 0.12, 3, std("#7a5a3c", { roughness: 0.6 }), bx, 0.95, z, A); [-1.2, 1.2].forEach((d) => box(0.8, 0.9, 0.14, dark, bx, 0.45, z + d, A));
    });
    [[-5.4, 338], [5.4, 352], [-5.4, 366]].forEach(([x, z]) => { // plaza lamps: the light sources that actually light the walk
        cyl(0.08, 0.12, 7, dark, x, 3.5, z, A, 8); box(1.5, 0.1, 0.34, dark, x - Math.sign(x) * 0.7, 7, z, A); box(0.9, 0.06, 0.26, lit("#ffe2b0", 3), x - Math.sign(x) * 0.95, 6.93, z, A, false);
        const l = new THREE.PointLight("#ffd9a0", 130, 34, 1.8); l.position.set(x - Math.sign(x) * 0.95, 6.6, z); A.add(l);
    });
    const parked = carGeometry().scale(2, 2, 2); // two cars at the kerb, full size
    [[-10.4, 336.5, 0.12, "#7d1f1c"], [10.2, 337, -0.08, "#d9d6cf"]].forEach(([x, z, r, c]) => { const car = add(A, parked, std(c, { vertexColors: true, roughness: 0.3, metalness: 0.55 }), x, 0.06, z); car.rotation.y = Math.PI / 2 + r; });

    // the building: board-marked concrete base, glazed lobby, canopy, sign, sliding doors
    const facade = tex(512, 1024, (c, w, h) => {
        c.fillStyle = "#101214"; c.fillRect(0, 0, w, h);
        for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) {
            const r = hash(x + 3, y + 9), X = 10 + x * 84, Y = 14 + y * 62;
            c.fillStyle = r < 0.3 ? "#15191d" : `rgba(255,${200 + r * 40 | 0},${140 + r * 60 | 0},${0.35 + r * 0.6})`; c.fillRect(X, Y, 74, 50);
            if (r >= 0.3) { c.fillStyle = "rgba(20,14,8,.55)"; c.fillRect(X + 6 + r * 30, Y + 26, 16, 24); c.fillRect(X + 40, Y + 34, 26 * r, 16); c.fillStyle = "rgba(200,240,74,.5)"; r > 0.86 && c.fillRect(X + 50, Y + 8, 14, 10); }
            c.fillStyle = "#0b0c0d"; c.fillRect(X + 36, Y, 2, 50);
        }
    });
    const glassM = std("#1a1d20", { emissive: "#ffffff", emissiveMap: facade, emissiveIntensity: 1.1, roughness: 0.2, metalness: 0.7 });
    box(30, 38, 22, [glassM, glassM, roofM, roofM, glassM, glassM], 0, 27, 385, A); box(34, 1.2, 26, dark, 0, 46.6, 385, A);
    const base = std("#3b3935", { roughness: 0.85, bumpMap: speckle(128, 128, 110, [8, 3], true), bumpScale: 0.5 });
    box(11.4, 8, 22, base, -9.3, 4, 385, A); box(11.4, 8, 22, base, 9.3, 4, 385, A); box(30, 1.4, 22, base, 0, 7.3, 385, A);
    box(9.4, 0.28, 4.2, dark, 0, 6.5, 372.4, A); [-4.4, 4.4].forEach((x) => rod(V(x, 6.5, 370.6), V(x, 8.4, 373.9), 0.04, dark, A)); // canopy on tie rods
    box(7.6, 0.1, 3, lit("#ffe9c2", 0.9), 0, 6.33, 372.6, A, false);
    const lobby = new THREE.Group(); lobby.position.set(0, 0, 374.2); A.add(lobby);
    box(7.2, 6.4, 0.1, lit("#e8c48f", 1.15), 0, 3.2, 5.6, lobby, false); add(lobby, new THREE.PlaneGeometry(7.2, 6).rotateX(-Math.PI / 2), std("#8a6e52", { roughness: 0.4 }), 0, 0.07, 2.9, false);
    box(2.6, 2.2, 0.8, std("#2a2724", { roughness: 0.6 }), 1.6, 1.1, 4.4, lobby); box(0.1, 3.4, 2.2, lit("#c8f04a", 1.2), -3.3, 3.2, 3.6, lobby, false); // reception desk, lime light fin
    [-3.7, 3.7].forEach((x) => box(0.2, 6.4, 0.3, dark, x, 3.2, 0, lobby)); box(7.6, 0.24, 0.3, dark, 0, 6.3, 0, lobby); box(7.6, 0.1, 0.3, dark, 0, 5, 0, lobby);
    const pane = new THREE.MeshStandardMaterial({ color: "#9fb7c2", transparent: true, opacity: 0.22, roughness: 0.03, metalness: 0.6 });
    const doors = [-1, 1].map((s) => { const d = new THREE.Group(); box(1.78, 4.9, 0.06, pane, 0, 2.5, 0, d, false); box(0.07, 4.9, 0.09, dark, -s * 0.87, 2.5, 0, d); box(0.05, 1.2, 0.12, std("#b9b9b6", { metalness: 0.9, roughness: 0.3 }), -s * 0.7, 2.3, -0.08, d); d.position.set(s * 0.9, 0, 0.02); lobby.add(d); return d; });
    [-1, 1].forEach((s) => box(1.8, 4.9, 0.06, pane, s * 2.72, 2.5, 0.1, lobby, false));
    const sign = add(A, new THREE.PlaneGeometry(9, 1.65), new THREE.MeshBasicMaterial({ transparent: true, map: tex(512, 96, (c) => { c.fillStyle = "#c8f04a"; c.font = "600 58px 'Space Grotesk', sans-serif"; c.textBaseline = "middle"; c.fillText("arp.fig STUDIO", 14, 50); }), color: new THREE.Color(1.8, 1.8, 1.8) }), 0, 7.45, 373.95, false);
    sign.rotation.y = Math.PI;
    const doorLight = new THREE.PointLight("#ffd9a0", 160, 40, 2); doorLight.position.set(0, 5, 371); A.add(doorLight);
    add(A, new THREE.PlaneGeometry(3.2, 1.8).rotateX(-Math.PI / 2), std("#1f1d1a", { roughness: 1 }), 0, 0.075, 372.6, false); // door mat

    // Arpan walks the last stretch to the door; the doors slide open for him
    const rig = makeFigure(casual({ pack: "#23251f" })), walker = makeWalker(rig), W = rig.root, START = 356.5, ORIGIN = restAt(0);
    W.scale.setScalar(2); W.rotation.y = Math.PI; W.position.set(-0.9, 0.07, START); A.add(W);
    const blob = add(A, new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glow, color: "#000", transparent: true, opacity: 0.5, depthWrite: false }), 0, 0.09, START, false);

    A.userData.focus = W.position;
    A.userData.update = (dt, time, t, reduced, moving) => {
        if (moving) traffic(time);
        const s = walker.update(dt, ORIGIN + ss(0.79, 0.985, t) * 8.4, time, reduced || t < 0.6);
        W.position.z = START + (s - ORIGIN) * 2; blob.position.set(W.position.x, 0.09, W.position.z);
        const open = ss(9, 4.5, 374.2 - W.position.z); doors.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (0.9 + open * 1.8); });
    };
    return A;
}
