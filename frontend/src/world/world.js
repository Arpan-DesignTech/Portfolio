import * as THREE from "three";
import { DESTINATIONS, OVERVIEW, INTRO_CAM } from "@/content";

const C = {
    bg: 0x05070d,
    fog: 0x060912,
    zenith: 0x030408,
    horizon: 0x111827,
    glow: 0xf5a623,
    rock: 0x1a2234,
    snow: 0xa5b4fc,
    violet: 0x818cf8,
};

export function webglSupported() {
    try {
        const c = document.createElement("canvas");
        const gl = c.getContext("webgl2") || c.getContext("webgl");
        if (!gl) return false;
        // a context can exist yet be non-functional (headless/GPU-blocked):
        // any getParameter round-trip must succeed before we trust WebGL
        return !!gl.getParameter(gl.MAX_TEXTURE_SIZE);
    } catch {
        return false;
    }
}

// ---------- deterministic value noise ----------
function hash(ix, iz) {
    const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453;
    return n - Math.floor(n);
}
function smooth(t) {
    return t * t * (3 - 2 * t);
}
function vnoise(x, z) {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fz = z - iz;
    const a = hash(ix, iz);
    const b = hash(ix + 1, iz);
    const c = hash(ix, iz + 1);
    const d = hash(ix + 1, iz + 1);
    const u = smooth(fx);
    const v = smooth(fz);
    return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}
function fbm(x, z, oct) {
    let amp = 0.5;
    let f = 1;
    let s = 0;
    for (let i = 0; i < (oct || 4); i++) {
        s += amp * vnoise(x * f, z * f);
        f *= 2;
        amp *= 0.5;
    }
    return s;
}
function ridge(x, z) {
    const n = fbm(x, z, 4);
    return Math.pow(1 - Math.abs(2 * n - 1), 2.4);
}

function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// ---------- scene pieces ----------
function makeSky() {
    const geo = new THREE.SphereGeometry(420, 32, 24);
    const mat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
            top: { value: new THREE.Color(C.zenith) },
            horizon: { value: new THREE.Color(C.horizon) },
            glow: { value: new THREE.Color(C.glow) },
            sunDir: {
                value: new THREE.Vector3(-0.35, 0.1, -1).normalize(),
            },
        },
        vertexShader: `
            varying vec3 vDir;
            void main() {
                vDir = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
        fragmentShader: `
            varying vec3 vDir;
            uniform vec3 top; uniform vec3 horizon; uniform vec3 glow; uniform vec3 sunDir;
            void main() {
                vec3 d = normalize(vDir);
                vec3 col = mix(horizon, top, smoothstep(-0.05, 0.5, d.y));
                float g = pow(max(dot(d, sunDir), 0.0), 20.0);
                col += glow * g * 0.45;
                float band = exp(-abs(d.y) * 9.0) * 0.06;
                col += vec3(0.05, 0.09, 0.16) * band;
                gl_FragColor = vec4(col, 1.0);
            }`,
    });
    return new THREE.Mesh(geo, mat);
}

function makeStars() {
    const n = 1300;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
        const th = Math.random() * Math.PI * 2;
        const y = 0.08 + Math.random() * 0.92;
        const r = Math.sqrt(1 - y * y) * 395;
        pos[i * 3] = Math.cos(th) * r;
        pos[i * 3 + 1] = y * 395;
        pos[i * 3 + 2] = Math.sin(th) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
        color: 0xdfe7ff,
        size: 1.15,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        fog: false,
    });
    return new THREE.Points(geo, mat);
}

function paintTerrain(geo, h, base, cap) {
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const rock = new THREE.Color(C.rock);
    const snow = new THREE.Color(C.snow);
    const deep = new THREE.Color(0x0a101c);
    const col = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = Math.min(1, Math.max(0, (y - h * 0.42) / (h * 0.34)));
        col.copy(rock).lerp(snow, t);
        if (y < h * 0.14) col.lerp(deep, 0.55);
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    void base;
    void cap;
}

function makeRidge(w, d, h, seed, x, y, z) {
    const geo = new THREE.PlaneGeometry(w, d, 110, 42);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i) + x + seed;
        const pz = pos.getZ(i) + z;
        let e = ridge(px * 0.013, pz * 0.02) * h;
        e += fbm(px * 0.05, pz * 0.05, 3) * h * 0.16;
        const ex = Math.min(1, Math.abs(pos.getX(i)) / (w * 0.45));
        const ez = Math.min(1, Math.abs(pos.getZ(i)) / (d * 0.5));
        e *= smooth(Math.min(ex, ez));
        pos.setY(i, e);
    }
    geo.computeVertexNormals();
    paintTerrain(geo, h);
    const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 1,
        metalness: 0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    return mesh;
}

function makeValleyFloor() {
    const geo = new THREE.PlaneGeometry(380, 280, 56, 40);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
        pos.setY(
            i,
            fbm(pos.getX(i) * 0.03, pos.getZ(i) * 0.03, 3) * 1.6 - 0.8
        );
    }
    geo.computeVertexNormals();
    const colors = new Float32Array(pos.count * 3);
    const a = new THREE.Color(0x0a0f1a);
    const b = new THREE.Color(0x101a2e);
    const col = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
        col.copy(a).lerp(b, hash(i, 7));
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
            vertexColors: true,
            flatShading: true,
            roughness: 1,
        })
    );
    mesh.position.set(0, 0, -20);
    return mesh;
}

function windowTexture(warm) {
    const cv = document.createElement("canvas");
    cv.width = 64;
    cv.height = 128;
    const g = cv.getContext("2d");
    g.fillStyle = "#000000";
    g.fillRect(0, 0, 64, 128);
    for (let r = 0; r < 16; r++) {
        for (let c = 0; c < 6; c++) {
            if (Math.random() < 0.5) {
                g.fillStyle = warm
                    ? Math.random() < 0.7
                        ? "#fbbf24"
                        : "#f59e0b"
                    : Math.random() < 0.7
                    ? "#60a5fa"
                    : "#93c5fd";
                g.globalAlpha = 0.35 + Math.random() * 0.65;
                g.fillRect(c * 10 + 3, r * 8 + 2, 5, 4);
            }
        }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function makeCity(scene) {
    const warmGeo = new THREE.BoxGeometry(1, 1, 1);
    warmGeo.translate(0, 0.5, 0);
    const mkMat = (warm) =>
        new THREE.MeshStandardMaterial({
            color: 0x0b1120,
            emissive: 0xffffff,
            emissiveMap: windowTexture(warm),
            emissiveIntensity: 1.35,
            roughness: 0.7,
            metalness: 0.15,
        });
    const warm = new THREE.InstancedMesh(warmGeo, mkMat(true), 92);
    const cool = new THREE.InstancedMesh(warmGeo, mkMat(false), 46);
    const dummy = new THREE.Object3D();
    const rnd = (i) => hash(i * 3.7, i * 9.1);
    let wi = 0;
    let ci = 0;
    for (let gx = -5; gx <= 5; gx++) {
        for (let gz = -4; gz <= 4; gz++) {
            if (Math.abs(gx) < 1 && Math.abs(gz) < 1) continue;
            const jitterX = (rnd(gx * 31 + gz) - 0.5) * 1.2;
            const jitterZ = (rnd(gx * 17 + gz * 7) - 0.5) * 1.2;
            const x = 12 + gx * 2.5 + jitterX;
            const z = -2 + gz * 2.5 + jitterZ;
            const distC = Math.hypot(gx, gz);
            const h =
                2.5 +
                Math.pow(rnd(gx * 5 + gz * 13), 2) * 10 +
                Math.max(0, 4 - distC);
            const target =
                rnd(gx * 11 + gz * 3) < 0.67 && wi < 92
                    ? [warm, wi++]
                    : ci < 46
                    ? [cool, ci++]
                    : [warm, wi++];
            dummy.position.set(x, 0, z);
            const fw = 1.3 + rnd(gx + gz * 29) * 1.2;
            dummy.scale.set(fw, h, fw);
            dummy.updateMatrix();
            target[0].setMatrixAt(target[1], dummy.matrix);
            if (target[0] === cool && wi < 92 && ci >= 46) wi++;
        }
    }
    warm.count = wi;
    cool.count = ci;
    warm.instanceMatrix.needsUpdate = true;
    cool.instanceMatrix.needsUpdate = true;
    scene.add(warm, cool);

    // glowing streets
    const streetMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.5), streetMat);
    s1.rotation.x = -Math.PI / 2;
    s1.position.set(12, 0.06, -2);
    const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 22), streetMat);
    s2.rotation.x = -Math.PI / 2;
    s2.position.set(12, 0.06, -2);
    scene.add(s1, s2);
}

function makeMonoliths() {
    const group = new THREE.Group();
    const wire = (geo, color, op) =>
        new THREE.Mesh(
            geo,
            new THREE.MeshBasicMaterial({
                color,
                wireframe: true,
                transparent: true,
                opacity: op,
            })
        );
    const octa = wire(new THREE.OctahedronGeometry(5), C.violet, 0.45);
    octa.position.set(-4, 22, -36);
    const box = wire(new THREE.BoxGeometry(7, 11, 0.4), C.violet, 0.3);
    box.position.set(6, 19, -30);
    box.rotation.y = 0.6;
    const portal = new THREE.Mesh(
        new THREE.TorusGeometry(8, 0.28, 8, 48),
        new THREE.MeshBasicMaterial({
            color: C.violet,
            transparent: true,
            opacity: 0.5,
        })
    );
    portal.position.set(-16, 13, -44);
    portal.rotation.y = 0.7;
    const beamMat = new THREE.MeshBasicMaterial({
        color: C.violet,
        transparent: true,
        opacity: 0.07,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });
    const b1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.6, 46, 12, 1, true),
        beamMat
    );
    b1.position.set(-8, 23, -38);
    const b2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 52, 12, 1, true),
        beamMat
    );
    b2.position.set(2, 26, -33);
    group.add(octa, box, portal, b1, b2);
    return { group, octa, box, portal };
}

function makeSignalTower() {
    const g = new THREE.Group();
    const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.3, 10, 6),
        new THREE.MeshStandardMaterial({
            color: 0x1a2234,
            roughness: 0.8,
            emissive: 0x818cf8,
            emissiveIntensity: 0.12,
        })
    );
    mast.position.set(26, 5, 6);
    const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xf5a623 })
    );
    beacon.position.set(26, 10.3, 6);
    const halo = new THREE.Mesh(
        new THREE.SphereGeometry(1.4, 16, 16),
        new THREE.MeshBasicMaterial({
            color: 0xf5a623,
            transparent: true,
            opacity: 0.16,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        })
    );
    halo.position.copy(beacon.position);
    g.add(mast, beacon, halo);
    return { group: g, beacon, halo };
}

function makeSnow() {
    const n = 850;
    const pos = new Float32Array(n * 3);
    const vel = new Float32Array(n);
    for (let i = 0; i < n; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 150;
        pos[i * 3 + 1] = Math.random() * 45;
        pos[i * 3 + 2] = -75 + Math.random() * 100;
        vel[i] = 0.35 + Math.random() * 0.75;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const cv = document.createElement("canvas");
    cv.width = cv.height = 32;
    const g = cv.getContext("2d");
    const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 32);
    const mat = new THREE.PointsMaterial({
        color: C.snow,
        size: 0.22,
        map: new THREE.CanvasTexture(cv),
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    return { pts, vel, n };
}

// ---------- engine ----------
export function createWorld(canvas, opts) {
    const reduced = { value: !!opts.reduced };
    const onTelemetry = opts.onTelemetry || (() => {});
    const onArrive = opts.onArrive || (() => {});

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        powerPreference: "high-performance",
    });
    const dprCap = window.innerWidth < 768 ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, dprCap));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(C.bg, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(C.fog, 0.0052);
    scene.add(makeSky(), makeStars());

    scene.add(
        makeRidge(480, 130, 52, 0, 0, 0, -95),
        makeRidge(420, 110, 34, 40, -20, 0, -68),
        makeRidge(300, 100, 26, 90, -70, 0, -50),
        makeRidge(300, 100, 24, 140, 70, 0, -52),
        makeValleyFloor()
    );

    makeCity(scene);
    const monoliths = makeMonoliths();
    scene.add(monoliths.group);
    const tower = makeSignalTower();
    scene.add(tower.group);
    const snow = makeSnow();
    scene.add(snow.pts);

    scene.add(new THREE.HemisphereLight(0x818cf8, 0x0a0f1c, 0.55));
    const moon = new THREE.DirectionalLight(0xb6c7ff, 1.15);
    moon.position.set(-60, 80, -50);
    scene.add(moon);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.3);
    rim.position.set(50, 30, 40);
    scene.add(rim);
    const pl1 = new THREE.PointLight(0xf5a623, 550, 70, 1.7);
    pl1.position.set(14, 10, -2);
    const pl2 = new THREE.PointLight(0x60a5fa, 320, 60, 1.7);
    pl2.position.set(4, 8, -10);
    const pl3 = new THREE.PointLight(0x818cf8, 420, 60, 1.8);
    pl3.position.set(-8, 22, -36);
    scene.add(pl1, pl2, pl3);

    const camera = new THREE.PerspectiveCamera(
        55,
        window.innerWidth / window.innerHeight,
        0.1,
        700
    );

    // camera rig state
    const basePos = new THREE.Vector3(...INTRO_CAM.pos);
    const baseTarget = new THREE.Vector3(...INTRO_CAM.target);
    let yaw = 0;
    let pitch = 0;
    let yawT = 0;
    let pitchT = 0;
    let parX = 0;
    let parY = 0;
    let parXT = 0;
    let parYT = 0;
    let idleT = 0;
    let flying = false;
    let flight = null;

    function applyRig(dt) {
        yaw += (yawT - yaw) * Math.min(1, dt * 6);
        pitch += (pitchT - pitch) * Math.min(1, dt * 6);
        parX += (parXT - parX) * Math.min(1, dt * 3);
        parY += (parYT - parY) * Math.min(1, dt * 3);
        const off = new THREE.Vector3().copy(basePos).sub(baseTarget);
        const sph = new THREE.Spherical().setFromVector3(off);
        sph.theta += yaw;
        sph.phi = Math.min(
            Math.max(sph.phi + pitch, 0.14),
            Math.PI / 2.02
        );
        off.setFromSpherical(sph);
        camera.position.copy(baseTarget).add(off);
        const look = new THREE.Vector3().copy(baseTarget);
        look.x += parX * 2.2;
        look.y += parY * 1.2;
        camera.lookAt(look);
    }

    function flyTo(destId, instant) {
        const dest = DESTINATIONS.find((d) => d.id === destId);
        if (!dest) return;
        yawT = 0;
        pitchT = 0;
        if (instant || reduced.value) {
            basePos.set(...dest.view.pos);
            baseTarget.set(...dest.view.target);
            flying = false;
            onArrive(destId);
            return;
        }
        flight = {
            t0: performance.now(),
            dur: 2400,
            fromPos: basePos.clone(),
            fromTarget: baseTarget.clone(),
            toPos: new THREE.Vector3(...dest.view.pos),
            toTarget: new THREE.Vector3(...dest.view.target),
            destId,
        };
        flying = true;
    }

    function enterWorld(instant) {
        yawT = 0;
        pitchT = 0;
        if (instant || reduced.value) {
            basePos.set(...OVERVIEW.pos);
            baseTarget.set(...OVERVIEW.target);
            camera.fov = 55;
            camera.updateProjectionMatrix();
            return;
        }
        flight = {
            t0: performance.now(),
            dur: 2700,
            fromPos: basePos.clone(),
            fromTarget: baseTarget.clone(),
            toPos: new THREE.Vector3(...OVERVIEW.pos),
            toTarget: new THREE.Vector3(...OVERVIEW.target),
            fromFov: 34,
            toFov: 55,
        };
        flying = true;
    }

    // ---- input ----
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onDown = (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
    };
    const onMove = (e) => {
        if (e.pointerType === "mouse") {
            parXT = (e.clientX / window.innerWidth) * 2 - 1;
            parYT = (e.clientY / window.innerHeight) * 2 - 1;
        }
        if (!dragging || flying || reduced.value) return;
        yawT = Math.min(
            Math.max(yawT + (e.clientX - lastX) * 0.003, -0.55),
            0.55
        );
        pitchT = Math.min(
            Math.max(pitchT + (e.clientY - lastY) * 0.0022, -0.2),
            0.3
        );
        lastX = e.clientX;
        lastY = e.clientY;
    };
    const onUp = () => {
        dragging = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    // ---- hotspots ----
    let hotspotsMap = null; // live Map<id, el> owned by React; read every frame
    const v3 = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    function projectHotspots() {
        if (!hotspotsMap || !hotspotsMap.size) return;
        camera.getWorldDirection(camDir);
        const w = window.innerWidth;
        const h = window.innerHeight;
        hotspotsMap.forEach((el, id) => {
            const dest = DESTINATIONS.find((d) => d.id === id);
            if (!dest) return;
            v3.set(...dest.anchor);
            const toA = v3.clone().sub(camera.position);
            const dist = toA.length();
            if (toA.dot(camDir) < 0.5) {
                el.style.opacity = "0";
                el.style.pointerEvents = "none";
                return;
            }
            el.style.pointerEvents = "";
            v3.project(camera);
            const sx = (v3.x * 0.5 + 0.5) * w;
            const sy = (-v3.y * 0.5 + 0.5) * h;
            const scale = Math.min(Math.max(15 / dist, 0.62), 1);
            el.style.opacity = String(Math.min(1, Math.max(0.82, 40 / dist)));
            el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(
                1
            )}px) translate(-50%, -100%) scale(${scale.toFixed(3)})`;
        });
    }

    // ---- loop ----
    let raf = 0;
    let running = true;
    let last = performance.now();
    let fpsS = 60;
    let telT = 0;
    let heading = 0;
    const snowPos = snow.pts.geometry.attributes.position;

    function tick(now) {
        if (!running) return;
        raf = requestAnimationFrame(tick);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const t = now / 1000;

        if (flight) {
            const k = Math.min(1, (now - flight.t0) / flight.dur);
            const e = easeInOutCubic(k);
            basePos.lerpVectors(flight.fromPos, flight.toPos, e);
            baseTarget.lerpVectors(flight.fromTarget, flight.toTarget, e);
            if (flight.fromFov !== undefined) {
                camera.fov = flight.fromFov + (flight.toFov - flight.fromFov) * e;
                camera.updateProjectionMatrix();
            }
            if (k >= 1) {
                const done = flight.destId;
                flight = null;
                flying = false;
                if (done) onArrive(done);
            }
        } else if (!reduced.value) {
            idleT += dt;
            yawT = Math.sin(idleT * 0.12) * 0.06;
        }

        applyRig(dt);

        if (!reduced.value) {
            monoliths.octa.rotation.y += dt * 0.14;
            monoliths.box.rotation.y -= dt * 0.1;
            monoliths.portal.rotation.z += dt * 0.05;
            monoliths.group.position.y = Math.sin(t * 0.5) * 0.6;
            tower.beacon.scale.setScalar(
                1 + Math.sin(t * 2.4) * 0.18
            );
            tower.halo.scale.setScalar(1 + Math.sin(t * 2.4) * 0.3);
            for (let i = 0; i < snow.n; i++) {
                let y = snowPos.getY(i) - snow.vel[i] * dt;
                if (y < 0) y = 45;
                snowPos.setY(i, y);
                snowPos.setX(i, snowPos.getX(i) + Math.sin(t + i) * 0.003);
            }
            snowPos.needsUpdate = true;
        }

        projectHotspots();

        fpsS = fpsS * 0.95 + (1 / Math.max(dt, 0.001)) * 0.05;
        telT += dt;
        if (telT > 0.25) {
            telT = 0;
            heading = Math.round(((yaw + parX * 0.4) * 57.3 + 360) % 360);
            onTelemetry({
                fps: Math.round(fpsS),
                alt: Math.round(camera.position.y * 320 + 2860),
                heading,
                coords:
                    heading > 180
                        ? "28°14'N · 84°02'E"
                        : "27°43'N · 85°19'E",
            });
        }

        renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(tick);

    const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight, false);
    };
    onResize();
    window.addEventListener("resize", onResize);

    const onVis = () => {
        if (document.hidden) {
            running = false;
            cancelAnimationFrame(raf);
        } else if (!running) {
            running = true;
            last = performance.now();
            raf = requestAnimationFrame(tick);
        }
    };
    document.addEventListener("visibilitychange", onVis);

    return {
        enterWorld,
        flyTo,
        registerHotspots(map) {
            hotspotsMap = map;
        },
        setReduced(v) {
            reduced.value = v;
        },
        dispose() {
            running = false;
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            document.removeEventListener("visibilitychange", onVis);
            canvas.removeEventListener("pointerdown", onDown);
            scene.traverse((o) => {
                if (o.geometry) o.geometry.dispose();
                if (o.material) {
                    (Array.isArray(o.material)
                        ? o.material
                        : [o.material]
                    ).forEach((m) => {
                        if (m.map) m.map.dispose();
                        if (m.emissiveMap) m.emissiveMap.dispose();
                        m.dispose();
                    });
                }
            });
            renderer.dispose();
            if (renderer.forceContextLoss) renderer.forceContextLoss();
        },
    };
}
