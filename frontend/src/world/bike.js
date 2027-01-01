// Royal Enfield Himalayan 450 and its rider, built in metres (forward = -z).
// Tall adventure stance: 21" front / 17" rear spoked wheels, long-travel USD
// fork, round LED headlamp, beak, humped tank with side frames, upswept
// exhaust, rear rack and soft luggage.
import * as THREE from "three";
import { V, add, ball, box, clamp, cyl, lerp, lit, rod, std, tex } from "./kit";
import { makeFigure } from "./figure";

const RAKE = 0.5, FORK = 0.73, RF = 0.35, RR = 0.33;
const _h = [V(), V()], _f = V();

function wheel(r, parent, x, y, z, mats) {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    const side = (geo, mat) => { const m = add(g, geo, mat); m.rotation.y = Math.PI / 2; return m; };
    side(new THREE.TorusGeometry(r - 0.05, 0.05, 12, 30), mats.tyre);
    side(new THREE.TorusGeometry(r - 0.105, 0.014, 6, 30), mats.alu);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI; rod(V(0.02, Math.cos(a) * (r - 0.11), Math.sin(a) * (r - 0.11)), V(-0.02, -Math.cos(a) * (r - 0.11), -Math.sin(a) * (r - 0.11)), 0.0035, mats.alu, g); }
    cyl(0.035, 0.035, 0.13, mats.dark, 0, 0, 0, g, 10).rotation.z = Math.PI / 2;
    const disc = cyl(0.14, 0.14, 0.006, mats.steel, 0.06, 0, 0, g, 20); disc.rotation.z = Math.PI / 2;
    return g;
}

export function makeBike() {
    const bike = new THREE.Group(), body = new THREE.Group(); bike.add(body);
    const M = {
        tyre: std("#0c0c0c", { roughness: 0.95 }), alu: std("#b9b9b6", { roughness: 0.3, metalness: 0.9 }), steel: std("#8d8d8a", { roughness: 0.35, metalness: 0.95 }),
        dark: std("#141414", { roughness: 0.55, metalness: 0.5 }), paint: std("#e6e1d3", { roughness: 0.32, metalness: 0.25 }), seat: std("#17150f", { roughness: 0.95 }),
        bag: std("#4b5038", { roughness: 1 }), gold: std("#9c8550", { roughness: 0.35, metalness: 0.9 }),
    };
    const rear = wheel(RR, body, 0, RR, 0.72, M);
    // engine, frame, exhaust
    box(0.26, 0.26, 0.34, M.dark, 0, 0.5, -0.02, body); box(0.2, 0.24, 0.2, M.dark, 0, 0.7, -0.1, body).rotation.x = -0.25;
    for (let i = 0; i < 4; i++) box(0.24, 0.012, 0.23, M.steel, 0, 0.64 + i * 0.045, -0.105 - i * 0.012, body).rotation.x = -0.25;
    cyl(0.1, 0.1, 0.3, M.alu, 0, 0.46, 0.1, body, 16).rotation.z = Math.PI / 2; // clutch / alternator covers
    box(0.3, 0.02, 0.44, M.alu, 0, 0.3, -0.06, body).rotation.x = 0.12; // bash plate
    rod(V(0, 0.97, -0.38), V(0, 0.42, -0.24), 0.022, M.dark, body); rod(V(0, 0.42, -0.24), V(0, 0.33, 0.16), 0.02, M.dark, body);
    [-1, 1].forEach((s) => {
        rod(V(s * 0.1, 0.42, 0.14), V(s * 0.1, RR, 0.72), 0.022, M.alu, body); // swingarm
        rod(V(s * 0.12, 0.8, 0.1), V(s * 0.13, 0.78, 0.98), 0.014, M.dark, body); // subframe
        rod(V(s * 0.17, 1.02, -0.36), V(s * 0.19, 0.84, -0.3), 0.011, M.dark, body); rod(V(s * 0.17, 1.02, -0.36), V(s * 0.18, 0.98, -0.02), 0.011, M.dark, body); rod(V(s * 0.19, 0.84, -0.3), V(s * 0.18, 0.98, -0.02), 0.011, M.dark, body); // tank frames
        cyl(0.014, 0.014, 0.1, M.steel, s * 0.21, 0.36, 0.2, body, 8).rotation.z = Math.PI / 2; // pegs
        box(0.2, 0.32, 0.44, M.bag, s * 0.29, 0.68, 0.74, body); box(0.205, 0.02, 0.45, M.seat, s * 0.29, 0.74, 0.74, body); // panniers + straps
    });
    const pipe = cyl(0.03, 0.03, 0.5, M.steel, 0.14, 0.36, 0.1, body, 10); pipe.rotation.x = Math.PI / 2;
    const can = cyl(0.055, 0.048, 0.5, M.dark, 0.19, 0.55, 0.62, body, 14); can.rotation.x = Math.PI / 2 - 0.38; cyl(0.05, 0.05, 0.03, M.steel, 0.19, 0.645, 0.85, body, 14).rotation.x = Math.PI / 2 - 0.38;
    // tank, seat, tail
    const tank = ball(0.2, M.paint, 0, 0.93, -0.14, body, 20); tank.scale.set(0.82, 0.62, 1.3);
    box(0.16, 0.012, 0.3, M.dark, 0, 1.045, -0.14, body).rotation.x = 0.04; cyl(0.035, 0.035, 0.02, M.alu, 0, 1.056, -0.2, body, 12);
    box(0.13, 0.05, 0.3, M.paint, 0, 0.9, -0.5, body).rotation.x = -0.28; // beak
    const seat = box(0.27, 0.08, 0.42, M.seat, 0, 0.86, 0.28, body); seat.rotation.x = 0.04; box(0.24, 0.08, 0.3, M.seat, 0, 0.91, 0.62, body);
    box(0.3, 0.015, 0.28, M.dark, 0, 0.965, 0.9, body); box(0.17, 0.03, 0.34, M.dark, 0, 0.8, 0.98, body).rotation.x = -0.2; // rack + fender
    const roll = cyl(0.12, 0.12, 0.52, M.bag, 0, 1.09, 0.88, body, 14); roll.rotation.z = Math.PI / 2; [-0.14, 0.14].forEach((x) => cyl(0.123, 0.123, 0.03, M.seat, x, 1.09, 0.88, body, 14).rotation.z = Math.PI / 2);
    box(0.1, 0.03, 0.02, lit("#ff2a1a", 2.2), 0, 0.84, 1.15, body, false); box(0.16, 0.11, 0.008, std("#f1ecdf"), 0, 0.72, 1.16, body).rotation.x = -0.2;
    // front end: everything that turns with the bars
    const rake = new THREE.Group(), steer = new THREE.Group(); rake.position.set(0, 0.98, -0.42); rake.rotation.x = RAKE; body.add(rake); rake.add(steer);
    const front = wheel(RF, steer, 0, -FORK, 0, M);
    [-1, 1].forEach((s) => { cyl(0.027, 0.027, 0.42, M.gold, s * 0.095, -0.12, 0, steer, 10); cyl(0.022, 0.022, 0.42, M.steel, s * 0.095, -0.5, 0, steer, 10); });
    box(0.25, 0.03, 0.09, M.dark, 0, 0.09, 0, steer); box(0.25, 0.03, 0.09, M.dark, 0, -0.1, 0, steer);
    const guard = add(steer, new THREE.TorusGeometry(RF + 0.045, 0.045, 6, 14, 1.5), M.dark, 0, -FORK, 0); guard.rotation.order = "YXZ"; guard.rotation.set(0, Math.PI / 2, 0.55); guard.scale.set(1, 1, 1.6);
    const bar = cyl(0.013, 0.013, 0.8, M.dark, 0, 0.2, 0.12, steer, 8); bar.rotation.z = Math.PI / 2;
    [-1, 1].forEach((s) => {
        cyl(0.02, 0.02, 0.13, M.tyre, s * 0.37, 0.2, 0.12, steer, 8).rotation.z = Math.PI / 2; rod(V(s * 0.1, 0.1, 0.02), V(s * 0.1, 0.2, 0.12), 0.014, M.dark, steer);
        box(0.09, 0.07, 0.03, M.dark, s * 0.38, 0.2, 0.07, steer); // hand guards
        rod(V(s * 0.27, 0.2, 0.12), V(s * 0.36, 0.4, 0.1), 0.006, M.dark, steer); const mir = cyl(0.055, 0.055, 0.008, M.dark, s * 0.36, 0.42, 0.1, steer, 14); mir.rotation.x = Math.PI / 2;
    });
    const lampRing = cyl(0.095, 0.095, 0.1, M.dark, 0, 0.02, -0.15, steer, 20); lampRing.rotation.x = Math.PI / 2;
    const lens = cyl(0.08, 0.08, 0.012, lit("#fff3cf", 3), 0, 0.02, -0.205, steer, 20); lens.rotation.x = Math.PI / 2; lens.castShadow = false;
    cyl(0.055, 0.055, 0.03, M.dark, 0, 0.19, -0.06, steer, 16).rotation.x = Math.PI / 2 - 0.5; // round TFT pod
    const scr = box(0.3, 0.27, 0.006, new THREE.MeshStandardMaterial({ color: "#9fb0b8", transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.2 }), 0, 0.33, -0.13, steer, false); scr.rotation.x = -0.25;
    const beam = new THREE.SpotLight("#fff1cf", 60, 60, 0.5, 0.6, 1.6); beam.position.set(0, 0.02, -0.2); beam.target.position.set(0, -0.9, -9); steer.add(beam, beam.target);
    const grips = [-1, 1].map((s) => { const g = new THREE.Object3D(); g.position.set(s * 0.37, 0.235, 0.125); steer.add(g); return g; });

    // the rider: textile jacket, gloves, boots, full-face helmet, backpack
    const jacket = tex(128, 128, (c, w) => { c.fillStyle = "#4a4f3c"; c.fillRect(0, 0, w, w); c.fillStyle = "#23261d"; c.fillRect(0, 0, w, 30); c.fillRect(0, 96, w, 6); c.fillStyle = "#c8f04a"; c.fillRect(0, 58, w, 5); c.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i < 128; i += 4) c.fillRect(i, 0, 1, w); });
    const rig = makeFigure({ top: "#ffffff", topMap: jacket, pants: "#24262a", shoe: "#0d0d0d", gloves: true, helmet: "#ece7da", collar: "#23261d", pack: "#2a2d24" });
    body.add(rig.root);

    const st = { spin: 0 };
    // dist: metres travelled this frame; lean: roll into the bend; steerA: bar angle; stop: 0 riding … 1 at a standstill (left foot down)
    bike.pose = (dist, lean, steerA, stop, time, speed) => {
        st.spin -= dist; front.rotation.x = st.spin / RF; rear.rotation.x = st.spin / RR;
        steer.rotation.y = steerA;
        const buzz = speed > 0.02 ? Math.sin(time * 31) * 0.0025 + Math.sin(time * 5.3) * 0.006 * clamp(speed) : Math.sin(time * 24) * 0.0012;
        body.position.y = buzz; body.rotation.z = lean + stop * 0.07;
        rig.hips.position.set(-lean * 0.1, 0.975 + buzz, 0.27); rig.hips.rotation.set(0, 0, -lean * 0.35 - stop * 0.07);
        rig.chest.rotation.set(-0.3 + Math.sin(time * 1.3) * 0.008, -steerA * 0.25, -lean * 0.25);
        rig.neck.rotation.set(0.16, -steerA * 1.2 - lean * 0.5, -lean * 0.5); // head stays level and looks through the corner
        body.updateWorldMatrix(true, true);
        grips.forEach((g, i) => { rig.armTo(i, rig.root.worldToLocal(g.getWorldPosition(_h[i]))); });
        rig.legs.forEach((l, i) => {
            const down = i === 0 ? stop : 0; // left foot reaches for the ground when stopped
            _f.set(lerp(l.s * 0.215, -0.36, down), lerp(0.45, 0.1, down), lerp(0.2, 0.16, down));
            rig.legTo(i, _f, -0.1 - down * 0.25);
        });
    };
    bike.rig = rig;
    return bike;
}
