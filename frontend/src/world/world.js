// Procedural world for "The Long Way Around". Everything is built from
// primitives and canvas textures (no downloaded models), so it stays light.
// Three regions: A = mountains + Bengaluru (ch 0,1), B = workshop (ch 2),
// C = the road, the valley and the dawn (ch 3,4,5).
// Realism comes from a few shared systems rather than object count: shadow
// maps that follow the subject, image-based reflections, bloom on real light
// sources, filmic tone mapping, and one IK-driven character used throughout.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { V, clamp, lerp, ss } from "./kit";
import { buildCity } from "./city";
import { buildWorkshop } from "./workshop";
import { buildRoad, roadP } from "./road";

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

export function createWorld(canvas, opts = {}) {
    const lite = window.innerWidth < 768;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.5);
    renderer.setPixelRatio(dpr);
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2("#000", 0.003);
    const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; pmrem.dispose();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 2600);
    const hemi = new THREE.HemisphereLight("#c9d6e8", "#2a241c", 0.9); scene.add(hemi);
    const SUN = V(-1, 0.62, 0.3).normalize(), sunL = new THREE.DirectionalLight("#ffd9b0", 1.6); scene.add(sunL, sunL.target);
    sunL.castShadow = true; sunL.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048); sunL.shadow.bias = -0.0005; sunL.shadow.normalBias = 0.08;
    Object.assign(sunL.shadow.camera, { near: 1, far: 420 });

    let composer = null;
    if (!lite) try { // bloom only where something is genuinely bright: lamps, windows, the headlamp, the sun
        composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
        composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.26, 0.7, 1.15)); composer.addPass(new OutputPass());
    } catch { composer = null; }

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

    const A = buildCity(scene, lite), B = buildWorkshop(scene, opts.stations || [], lite), C = buildRoad(scene, lite);
    const monitor = B.userData.monitor, loader = new THREE.TextureLoader(), covers = new Map();
    let monUrl = null;
    const boards = B.userData.boards, { snow, sun } = C.userData;
    const CO = C.position, BO = B.position;

    // looks: [skyTop, horizon, fog, sun, hemi, stars, reflections]
    const LOOK = {
        dawn: ["#0f1a30", "#c98a62", 0.0013, 1.9, 0.45, 0.8, 0.2], dusk: ["#080b16", "#3a3550", 0.0042, 0.3, 0.42, 1, 0.3],
        room: ["#0e0e0c", "#0e0e0c", 0.004, 0.0, 0.2, 0, 0.12], morning: ["#5b84ad", "#cbd4d6", 0.0038, 2.6, 0.85, 0, 0.35],
        mist: ["#8b959b", "#b9bcbb", 0.013, 1.1, 1.0, 0, 0.3], high: ["#2f4f7a", "#d9cbb5", 0.0042, 2.7, 0.8, 0, 0.35],
        gold: ["#293d60", "#e2a468", 0.0036, 2.3, 0.7, 0.1, 0.35], last: ["#131b30", "#e9b47c", 0.003, 1.9, 0.6, 0.6, 0.3],
    };
    const cA = new THREE.Color(), cB = new THREE.Color();
    function applyLook(a, b, k) {
        const x = LOOK[a], y = LOOK[b];
        skyU.top.value.copy(cA.set(x[0])).lerp(cB.set(y[0]), k); skyU.hor.value.copy(cA.set(x[1])).lerp(cB.set(y[1]), k);
        scene.fog.color.copy(skyU.hor.value); scene.fog.density = lerp(x[2], y[2], k);
        sunL.intensity = lerp(x[3], y[3], k); hemi.intensity = lerp(x[4], y[4], k); stars.material.opacity = lerp(x[5], y[5], k); scene.environmentIntensity = lerp(x[6], y[6], k);
    }

    // camera keyframes for the authored chapters: [t, pos, target, fov]
    const K0 = [[0, V(0, 64, -60), V(0, 84, -360), 24], [1, V(0, 50, -30), V(0, 60, -360), 40]];
    const K1 = [[0, V(0, 50, -30), V(0, 60, -360), 40], [0.16, V(30, 60, 0), V(380, 40, -120), 44], [0.34, V(34, 62, 60), V(40, 6, 300), 46],
        [0.56, V(0, 36, 150), V(0, 10, 330), 44], [0.78, V(0.6, 7, 322), V(0, 6, 385), 42], [1, V(0.5, 3.4, 367), V(-0.3, 3.5, 385), 50]];
    const K2 = [[0, V(0, 2.3, 1.5), V(0, 2.5, 24), 50]];
    boards.forEach((b, i) => K2.push([stationT(i), V(-b.side * 3.4, 2.5, b.pos.z - 2.4), V(b.pos.x, 2.6, b.pos.z - 0.3), 46]));
    K2.push([0.86, V(3.8, 3.2, 52.6), V(-0.6, 1.9, 59.2), 42], [1, V(2.1, 3.35, 55.7), V(-0.2, 2.75, 59.6), 38]);
    K2.forEach((k) => { k[1].add(BO); k[2].add(BO); });
    function key(K, t, out) {
        let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
        const a = K[i], b = K[i + 1], u = ss(a[0], b[0], t);
        out.pos.lerpVectors(a[1], b[1], u); out.tar.lerpVectors(a[2], b[2], u); out.fov = lerp(a[3], b[3], u);
    }

    const st = { ch: 0, t: 0, station: -1, reduced: !!opts.reduced, mx: 0, my: 0, snap: true };
    const want = { pos: V(), tar: V(), fov: 40 }, base = V(), curTar = V(), tmp = V(), off = V(), last = V();
    let bikeS = 0.02, pov = 0, walkD = 0, walkK = 0;

    function desire() {
        const { ch, t } = st;
        A.visible = ch <= 1; B.visible = ch === 2; C.visible = ch >= 3; sky.visible = stars.visible = ch !== 2; sunL.visible = ch !== 2; pov = 0;
        if (ch === 0) { key(K0, t, want); applyLook("dawn", "dawn", 0); }
        else if (ch === 1) { key(K1, t, want); applyLook("dawn", "dusk", ss(0.1, 0.55, t)); }
        else if (ch === 2) { key(K2, t, want); applyLook("room", "room", 0); }
        else {
            if (ch === 3) {
                bikeS = lerp(0.02, 0.76, ss(0.06, 1, t));
                const P = roadP(bikeS), H = roadP(bikeS + 0.005).sub(P).normalize(), w = [1 - ss(0.1, 0.2, t), ss(0.1, 0.2, t) * (1 - ss(0.52, 0.6, t)), ss(0.52, 0.6, t) * (1 - ss(0.8, 0.88, t)), ss(0.8, 0.88, t)];
                const cand = [
                    [tmp.copy(P).add(V(7.5, 2.1, 5.5)).clone(), roadP(bikeS, 1.5), 38], // beside the bike as it pulls away
                    [roadP(bikeS - 0.017, 3.3).add(V(1.8, 0, 0)), roadP(bikeS + 0.02, 1.6), 46], // chase
                    [P.clone().addScaledVector(H, -0.55).setY(P.y + 3.15), P.clone().addScaledVector(H, 7).setY(P.y + 7 * H.y + 0.6), 66], // rider's eyes: his arms, the bars, the road ahead
                    [roadP(bikeS - 0.035, lerp(6, 34, ss(0.8, 1, t))), roadP(bikeS + 0.09, 2), 44], // lifting away as the valley opens
                ];
                want.pos.set(0, 0, 0); want.tar.set(0, 0, 0); want.fov = 0;
                pov = w[2] > 0.6 && base.distanceTo(tmp.copy(P).add(CO).setY(P.y + 2.8)) < 1.5 ? 1 : 0; // only hide the helmet once the lens is inside it
                cand.forEach((c, i) => { want.pos.addScaledVector(c[0], w[i]); want.tar.addScaledVector(c[1], w[i]); want.fov += c[2] * w[i]; });
                if (t < 0.5) applyLook("morning", "mist", ss(0.25, 0.5, t)); else applyLook("mist", "high", ss(0.55, 0.85, t));
                snow.material.opacity = ss(0.42, 0.6, t) * (1 - ss(0.8, 0.95, t)) * 0.85;
            } else if (ch === 4) {
                bikeS = lerp(0.76, 0.965, ss(0, 1, t));
                want.pos.copy(roadP(bikeS - 0.04, 34)).add(tmp.set(-22, 0, 0)); want.tar.copy(roadP(bikeS + 0.1, 2)); want.fov = 40;
                applyLook("high", "gold", ss(0, 0.5, t)); snow.material.opacity = 0;
            } else {
                bikeS = 0.972; const P = roadP(bikeS), a = lerp(0.5, 1.8, t);
                want.pos.copy(P).add(tmp.set(Math.cos(a) * 7.5, 2.4 + t * 1.3, Math.sin(a) * 7.5 + 4)); want.tar.copy(P).add(tmp.set(lerp(8, 34, t), 5 + t * 5, -110)); want.fov = lerp(38, 32, t);
                applyLook("gold", "last", ss(0, 0.6, t)); snow.material.opacity = 0;
            }
            want.pos.add(CO); want.tar.add(CO);
            sun.material.opacity = ch === 3 ? 0.25 : 0.95;
        }
        boards.forEach((b, i) => { b.mat.emissiveIntensity = lerp(b.mat.emissiveIntensity, i === st.station ? 1.15 : 0.5, 0.12); });
    }

    const clock = new THREE.Clock(); let raf = 0, dead = false, time = 0;
    function resize() {
        const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
        renderer.setSize(w, h, false); composer?.setPixelRatio(dpr); composer?.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    // Slow device? Step the cost down rather than the frame rate: first bloom and
    // resolution, then the shadow maps. The scene, the people and the motion stay.
    let slow = 0, level = 0, seen = 0;
    function adapt(real) {
        if (++seen < 12 || level > 1) return;
        slow = real > 0.045 ? slow + 1 : Math.max(0, slow - 2);
        if (slow < 24) return;
        slow = 0; level++;
        if (level === 1) { composer?.dispose(); composer = null; renderer.setPixelRatio(Math.min(dpr, 1)); }
        else { sunL.castShadow = false; B.userData.lights.forEach((l) => { l.castShadow = false; }); renderer.setPixelRatio(0.75); }
        resize();
    }
    function frame() {
        if (dead) return;
        raf = requestAnimationFrame(frame);
        try {
            const real = clock.getDelta(), dt = Math.min(real, 0.05); time += dt;
            adapt(real);
            desire();
            const snap = st.snap || st.reduced, k = snap ? 1 : 1 - Math.exp(-Math.min(real, 0.3) * (st.ch === 3 ? 7 : 3.2)); st.snap = false;
            last.copy(base); base.lerp(want.pos, k); curTar.lerp(want.tar, k);
            camera.fov = lerp(camera.fov, want.fov, k); camera.updateProjectionMatrix();
            // the people and machines in each region
            const { ch, t } = st; let focus = null, span = 40;
            if (ch <= 1) { A.userData.update(dt, time, ch === 1 ? t : 0, st.reduced, !st.reduced); focus = A.userData.focus; span = 26; }
            else if (ch === 2) B.userData.update(dt, time, t, st.reduced);
            else { C.userData.update(dt, time, { ch, t, s: bikeS, pov, reduced: st.reduced }); focus = C.userData.focus; span = ch === 3 ? 44 : 60; }
            if (focus) { // the sun's shadow map follows whoever the shot is about
                sunL.target.position.copy(focus); sunL.position.copy(focus).addScaledVector(SUN, 170);
                const sc = sunL.shadow.camera; if (sc.right !== span) { sc.left = sc.bottom = -span; sc.right = sc.top = span; sc.updateProjectionMatrix(); }
            }
            // handheld breath, pointer parallax, and footfall when the camera is on foot
            off.set(0, 0, 0);
            if (!st.reduced) {
                const onFoot = ch === 2 || (ch === 1 && base.y < 9), amp = ch === 2 ? 0.02 : pov ? 0.03 : 0.16;
                off.set(Math.sin(time * 0.7) * amp + st.mx * amp * 5, Math.sin(time * 0.9 + 1) * amp - st.my * amp * 4, 0);
                const step = snap ? 0 : Math.hypot(base.x - last.x, base.z - last.z); walkD += step;
                walkK = lerp(walkK, onFoot ? clamp(step / Math.max(dt, 0.001) / 2.6) : 0, 1 - Math.exp(-dt * 5));
                off.y += Math.sin(walkD / 1.4 * Math.PI * 2) * 0.045 * walkK; off.x += Math.sin(walkD / 1.4 * Math.PI) * 0.03 * walkK;
                if (pov) off.y += Math.sin(time * 5.3) * 0.012;
                const sp = snow.geometry.attributes.position;
                if (snow.material.opacity > 0.01) { for (let i = 0; i < sp.count; i++) { let y = sp.getY(i) - dt * 5; if (y < -30) y = 30; sp.setY(i, y); } sp.needsUpdate = true; }
            }
            camera.position.copy(base).add(off);
            snow.position.copy(camera.position).sub(CO);
            camera.lookAt(curTar); sky.position.copy(camera.position); stars.position.copy(camera.position);
            composer ? composer.render(dt) : renderer.render(scene, camera);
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
            scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.emissiveMap?.dispose(); m.bumpMap?.dispose(); m.dispose(); }); });
            scene.environment?.dispose(); composer?.dispose(); renderer.dispose(); renderer.forceContextLoss?.();
        },
    };
}
