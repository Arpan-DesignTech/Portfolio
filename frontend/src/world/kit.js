// Shared helpers for the procedural world: maths, canvas textures, mesh shortcuts.
import * as THREE from "three";

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ss = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const frac = (v) => v - Math.floor(v);

export const hash = (x, y) => frac(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
export function fbm(x, y) {
    let a = 0.5, f = 1, s = 0;
    for (let i = 0; i < 5; i++) { s += a * (1 - Math.abs(noise(x * f, y * f) * 2 - 1)); a *= 0.5; f *= 2.03; }
    return s;
}

// canvas texture; `data` marks non-colour maps (bump / roughness)
export function tex(w, h, draw, repeat, data) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
    if (!data) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    return t;
}
// fine grain: gives flat colours a surface (used as bump and as albedo variation)
export const speckle = (size, base, spread, repeat, data, extra) => tex(size, size, (c, w) => {
    c.fillStyle = `rgb(${base},${base},${base})`; c.fillRect(0, 0, w, w);
    for (let i = 0; i < size * size * 0.35; i++) {
        const v = clamp(base + (Math.random() - 0.5) * spread, 0, 255) | 0;
        c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * w, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    extra?.(c, w);
}, repeat, data);
export const glowTex = () => tex(128, 128, (c, w) => {
    const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.35, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, w, w);
});

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...o });
export const lit = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }); // a light source; k > 1 blooms
export function add(parent, geo, mat, x = 0, y = 0, z = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
export const box = (w, h, d, mat, x, y, z, parent, cast) => add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y, z, cast);
export const cyl = (r1, r2, h, mat, x, y, z, parent, seg = 14) => add(parent, new THREE.CylinderGeometry(r1, r2, h, seg), mat, x, y, z);
export const ball = (r, mat, x, y, z, parent, seg = 14) => add(parent, new THREE.SphereGeometry(r, seg, Math.max(6, (seg * 0.7) | 0)), mat, x, y, z);
// a thin rod between two points (frames, cables, stems)
export function rod(a, b, r, mat, parent) {
    const d = b.clone().sub(a), m = add(parent, new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
    m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}

// terrain with vertex colours: grass → rock → snow
export function terrain(w, d, sx, sz, hFn, snowAt, rock, grass) {
    const g = new THREE.PlaneGeometry(w, d, sx, sz); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 3);
    const cR = new THREE.Color(rock), cS = new THREE.Color("#ece7dc"), cG = new THREE.Color(grass), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), h = hFn(x, z); p.setY(i, h.y);
        c.copy(cG).lerp(cR, ss(0.1, 0.45, h.rock)).lerp(cS, ss(snowAt - 8, snowAt + 10, h.y + noise(x * 0.08, z * 0.08) * 14) * h.snow);
        c.multiplyScalar(0.86 + noise(x * 0.35, z * 0.35) * 0.28); // patchy ground, never one flat tone
        col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 })); m.receiveShadow = true; return m;
}
