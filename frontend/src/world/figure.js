// One articulated figure, built in metres, used for every appearance of Arpan:
// walking to the studio, working at the desk, riding, and at the summit.
// Hands and feet are placed with two-bone IK, so they actually touch what they
// touch (ground, pegs, grips, keyboard) and a planted foot never slides.
import * as THREE from "three";
import { V, clamp, frac, lerp, std, tex } from "./kit";

const TH = 0.45, SH = 0.45, UP = 0.3, FO = 0.28, ANKLE = 0.08;
export const STRIDE = 1.24; // one full gait cycle (two steps), metres
const STANCE = 0.62, REACH = 0.36;
// resting points of the gait: one foot under the hip, the other passing it
export const restAt = (d) => (Math.round(d / (STRIDE / 2) - 0.6) + 0.6) * (STRIDE / 2);

const _a = V(), _b = V(), _c = V(), _x = V(), _y = V(), _z = V(), _t = V(), _m = new THREE.Matrix4();
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), X = V(1, 0, 0);
const FWD = V(0, 0.15, -1), ELBOW = [V(-0.5, -0.7, 0.8), V(0.5, -0.7, 0.8)];

function limb(len, r1, r2, mat) { // a joint with a tapered segment hanging down -y
    const g = new THREE.Group(), seg = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, 10), mat), cap = new THREE.Mesh(new THREE.SphereGeometry(r1, 10, 8), mat);
    seg.position.y = -len / 2; seg.castShadow = cap.castShadow = true; g.add(seg, cap); return g;
}
const part = (geo, mat, parent, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };

// a → b is a two-bone chain hanging from `a`; aim its end at `target` (in a's parent space), bending toward `pole`
function ik(a, b, l1, l2, target, pole) {
    _a.copy(target).sub(a.position); const d = clamp(_a.length(), 0.06, l1 + l2 - 0.004); _a.normalize();
    const al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), bend = Math.PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
    _b.copy(pole).addScaledVector(_a, -pole.dot(_a)).normalize();
    _c.copy(_a).multiplyScalar(Math.cos(al)).addScaledVector(_b, Math.sin(al));
    _y.copy(_c).negate(); _x.crossVectors(_a, _b).normalize(); _z.crossVectors(_x, _y);
    a.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); b.rotation.set(-bend, 0, 0);
}

export function makeFigure(o = {}) {
    const top = std(o.top || "#2b3238", { roughness: 0.92, map: o.topMap || null, bumpMap: o.topMap || null, bumpScale: 0.6 }), pants = std(o.pants || "#1b1d21", { roughness: 0.9 }), skin = std(o.skin || "#b1835f", { roughness: 0.7 });
    const shoe = std(o.shoe || "#151515", { roughness: 0.55 }), glove = o.gloves ? std("#121212", { roughness: 0.7 }) : skin;
    const root = new THREE.Group(), hips = new THREE.Group(), chest = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group();
    root.add(hips); hips.add(chest); chest.add(neck); neck.add(head);
    part(new THREE.SphereGeometry(0.15, 14, 10), pants, hips, 0, 0.03, 0).scale.set(1.12, 0.78, 0.82);
    const torso = part(new THREE.CapsuleGeometry(0.15, 0.27, 6, 14), top, chest, 0, 0.3, 0); torso.scale.set(1.14, 1, 0.7);
    part(new THREE.SphereGeometry(0.16, 14, 10), top, chest, 0, 0.44, 0.005).scale.set(1.32, 0.62, 0.74); // shoulder line
    neck.position.set(0, 0.57, 0); part(new THREE.CylinderGeometry(0.047, 0.055, 0.1, 10), skin, neck, 0, 0.04, 0);
    head.position.set(0, 0.16, -0.01);
    if (o.collar) { const c = part(new THREE.TorusGeometry(0.062, 0.02, 8, 18), std(o.collar, { roughness: 0.9 }), neck, 0, 0.005, 0); c.rotation.x = Math.PI / 2 + 0.2; c.scale.set(1.1, 1, 1); }
    if (o.pack) { const pk = part(new THREE.BoxGeometry(0.27, 0.36, 0.13), std(o.pack, { roughness: 0.95 }), chest, 0, 0.3, 0.17); pk.castShadow = true; }
    if (o.helmet) {
        part(new THREE.SphereGeometry(0.15, 18, 14), std(o.helmet, { roughness: 0.3, metalness: 0.1 }), head, 0, 0.02, 0).scale.set(0.96, 1, 1.1);
        part(new THREE.SphereGeometry(0.153, 18, 10, Math.PI * 1.5 - 0.95, 1.9, 1.05, 0.72), std("#0b0d10", { roughness: 0.1, metalness: 0.8 }), head, 0, 0.02, 0).scale.set(0.96, 1, 1.1);
    } else {
        part(new THREE.SphereGeometry(0.105, 18, 14), skin, head, 0, 0, 0).scale.set(0.92, 1.1, 1);
        const hair = part(new THREE.SphereGeometry(0.112, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), std(o.hair || "#141312", { roughness: 1 }), head, 0, 0.012, 0.012); hair.scale.set(0.95, 1.08, 1.02); hair.rotation.x = 0.42;
        [-1, 1].forEach((s) => part(new THREE.SphereGeometry(0.022, 8, 6), skin, head, s * 0.098, -0.005, 0.01));
        part(new THREE.ConeGeometry(0.016, 0.04, 6), skin, head, 0, -0.012, -0.105).rotation.x = -1.9;
        if (o.beard) part(new THREE.SphereGeometry(0.098, 14, 10, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.4), std(o.beard, { roughness: 1 }), head, 0, -0.008, -0.012).scale.set(0.95, 1.12, 1.04);
    }
    if (o.headphones) {
        const dark = std("#0f0f0e", { roughness: 0.5 }), band = part(new THREE.TorusGeometry(0.118, 0.012, 8, 24, Math.PI), dark, head, 0, 0.02, 0.01);
        band.rotation.y = 0; [-1, 1].forEach((s) => { const c = part(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 14), dark, head, s * 0.112, -0.005, 0.012); c.rotation.z = Math.PI / 2; });
    }
    const arms = [-1, 1].map((s) => {
        const up = limb(UP, 0.052, 0.043, top), fore = limb(FO, 0.043, 0.033, o.sleeves === false ? skin : top), hand = new THREE.Group();
        up.position.set(s * 0.205, 0.49, 0); fore.position.y = -UP; hand.position.y = -FO; chest.add(up); up.add(fore); fore.add(hand);
        part(new THREE.BoxGeometry(0.03, 0.085, 0.078), glove, hand, 0, -0.04, 0); // palm, four fingers, thumb
        for (let f = 0; f < 4; f++) { const fg = part(new THREE.CapsuleGeometry(0.0085, 0.05, 3, 6), glove, hand, 0.004 * s, -0.112, -0.03 + f * 0.02); fg.rotation.z = -s * 0.18; }
        const th = part(new THREE.CapsuleGeometry(0.0095, 0.04, 3, 6), glove, hand, -s * 0.012, -0.06, -0.052); th.rotation.x = 0.7;
        if (o.cuff) part(new THREE.CylinderGeometry(0.046, 0.044, 0.05, 10), std(o.cuff, { roughness: 0.9 }), fore, 0, -0.1, 0);
        if (o.watch && s < 0) part(new THREE.CylinderGeometry(0.037, 0.037, 0.022, 12), std("#0d0d0d", { roughness: 0.3, metalness: 0.6 }), fore, 0, -FO + 0.03, 0);
        return { up, fore, hand, s };
    });
    const legs = [-1, 1].map((s) => {
        const thigh = limb(TH, 0.082, 0.06, pants), shin = limb(SH, 0.06, 0.044, pants), foot = new THREE.Group();
        thigh.position.set(s * 0.1, 0, 0); shin.position.y = -TH; foot.position.y = -SH; hips.add(thigh); thigh.add(shin); shin.add(foot);
        part(new THREE.BoxGeometry(0.095, 0.075, 0.27), shoe, foot, 0, -0.043, -0.065); part(new THREE.BoxGeometry(0.09, 0.05, 0.1), shoe, foot, 0, 0.01, 0.02);
        return { thigh, shin, foot, s };
    });

    const inHips = (p) => _t.copy(p).sub(hips.position).applyQuaternion(_q.copy(hips.quaternion).invert());
    const rig = {
        root, hips, chest, neck, head, arms, legs, torso,
        // ankle at `p` (figure space), sole tilted by `pitch` (+ = toes up)
        legTo(i, p, pitch = 0) {
            const l = legs[i]; ik(l.thigh, l.shin, TH, SH, inHips(p), FWD);
            l.foot.quaternion.copy(_q.copy(hips.quaternion).multiply(l.thigh.quaternion).multiply(l.shin.quaternion).invert()).multiply(_q2.setFromAxisAngle(X, pitch));
        },
        // wrist at `p` (figure space)
        armTo(i, p, pole = ELBOW[i]) {
            const a = arms[i]; inHips(p).sub(chest.position).applyQuaternion(_q.copy(chest.quaternion).invert()); ik(a.up, a.fore, UP, FO, _t, pole);
        },
    };
    return rig;
}

// Walking pose for a figure that has travelled `s` metres (the caller moves the
// root). `w` blends from standing (0) to walking (1). A foot in stance stays at
// a fixed point on the ground while the body passes over it.
const foot = V();
export function poseWalk(rig, s, w, time = 0) {
    const p = s / STRIDE, a = p * Math.PI * 2, breath = Math.sin(time * 1.4) * 0.004;
    rig.hips.position.set(Math.sin(a) * 0.018 * w, lerp(0.93 + breath, 0.9 - 0.022 * Math.cos(a * 2), w), 0);
    rig.hips.rotation.set(0, Math.sin(a) * 0.09 * w, Math.sin(a) * 0.035 * w);
    rig.chest.rotation.set(-0.05 * w + breath * 2, -Math.sin(a) * 0.17 * w, -Math.sin(a) * 0.03 * w);
    rig.neck.rotation.set(0.03 * w, Math.sin(a) * 0.08 * w, 0);
    rig.legs.forEach((l, i) => {
        const ph = p + (i ? 0.5 : 0), q = frac(ph), plant = (Math.floor(ph) - (i ? 0.5 : 0)) * STRIDE + REACH;
        let ahead, y = ANKLE, pitch = 0;
        if (q < STANCE) {
            const k = q / STANCE, off = clamp((k - 0.72) / 0.28); // heel strike → flat → heel lifts
            ahead = plant - s + off * 0.03; y += off * 0.09; pitch = k < 0.14 ? lerp(0.28, 0, k / 0.14) : -off * 0.55;
        } else {
            const u = (q - STANCE) / (1 - STANCE), e = u * u * (3 - 2 * u);
            ahead = lerp(plant + 0.03, plant + STRIDE, e) - s; y += 0.1 * Math.sin(Math.PI * u) + 0.09 * (1 - u) * (1 - u); pitch = lerp(-0.55, 0.28, e);
        }
        foot.set(lerp(l.s * 0.1, l.s * 0.085, w), lerp(ANKLE, y, w), -ahead * w);
        rig.legTo(i, foot, pitch * w);
    });
    rig.arms.forEach((arm, i) => {
        const sw = (i ? 1 : -1) * Math.cos(a) * w; // each arm swings with the opposite leg
        arm.up.rotation.set(sw * 0.44 - 0.04, 0, arm.s * 0.07); arm.fore.rotation.set(0.16 + w * 0.12 + Math.max(0, sw) * 0.3, 0, 0);
    });
}

// A walker follows a target distance at a human pace and always comes to rest
// on a balanced pose, whatever the scroll does.
export function makeWalker(rig) {
    const wk = {
        rig, s: restAt(0), v: 0, w: 0,
        update(dt, target, time, snap) {
            const goal = restAt(target), err = goal - wk.s;
            if (snap) { wk.s = goal; wk.v = 0; wk.w = 0; }
            else {
                const vmax = Math.abs(err) > 2.5 ? 3 : 1.5, want = clamp(err * 2.6, -vmax, vmax);
                wk.v += clamp(want - wk.v, -dt * 3.5, dt * 3.5);
                if (Math.abs(err) < 0.006 && Math.abs(wk.v) < 0.12) { wk.s = goal; wk.v = 0; } else wk.s += wk.v * dt;
                wk.w = lerp(wk.w, clamp(Math.abs(wk.v) / 0.35), 1 - Math.exp(-dt * 8));
            }
            poseWalk(rig, wk.s, wk.w, time);
            return wk.s;
        },
    };
    return wk;
}

// Arpan off the bike: checked overshirt with rolled sleeves, denim, sneakers.
let shirt;
export const casual = (extra = {}) => {
    shirt = shirt || tex(128, 128, (c, w) => {
        c.fillStyle = "#3d5a66"; c.fillRect(0, 0, w, w);
        for (let i = 0; i < w; i += 16) { c.fillStyle = "rgba(14,22,28,.55)"; c.fillRect(i, 0, 5, w); c.fillRect(0, i, w, 5); c.fillStyle = "rgba(233,227,212,.35)"; c.fillRect(i + 9, 0, 1.5, w); c.fillRect(0, i + 9, w, 1.5); }
    }, [3, 3]);
    return { top: "#ffffff", topMap: shirt, sleeves: false, cuff: "#34505b", collar: "#34505b", pants: "#27323f", shoe: "#d8d3c6", hair: "#141210", beard: "#1a1715", watch: true, ...extra };
};
