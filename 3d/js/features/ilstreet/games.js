// features/ilstreet/games.js — 🖐️ the one thing to DO in each shop, played with a stick, a key or one finger; every game gives back
// 0 … 1 (null = she got up before it began). A game takes the lens for itself (lens()), says what's going on through the person
// (d.pop) and through the thing itself: a clean track in the hummus, a needle in the red, a leaf that lifts.
//   hummus   wipe the plate clean, round and round from the rim, never back over your own track
//   zipper   hold to pull; keep the needle in the band; too hard and it snags
//   optics   turn the dial till the chart is sharp, then say what it says
//   socket   type — but whenever Noa looks, hold the cup to your lips; the cup has a bottom
//   buttons  one's missing: find its sister on the tray (color, shape, holes)
//   plants   hold to pour, let go in time; each of them wants something else
import * as THREE from "three";
import { css } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { pick } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { SHOPS } from "./shoplines.js";
import { SS } from "./shopsave.js";

const cl = (v, a, b) => Math.max(a, Math.min(b, v)), V = new THREE.Vector3();
export const AUTO = { on: null };                // (tests: hands that see what the player sees)
css("il-games", `#ilgBar { position: fixed; left: 50%; bottom: max(22px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 38; pointer-events: none; background: rgba(29,21,48,.82); color: #fff; padding: 9px 16px; border-radius: 999px; font: 700 15px var(--font); white-space: nowrap; }
body.touch #ilgBar { bottom: max(104px, env(safe-area-inset-bottom)); } @media (max-width: 560px) { body.touch #ilgBar { bottom: 262px; } }`);
let bar = null;
const hint = t => { if (!t) { if (bar) bar.remove(); bar = null; return; } if (!bar) { bar = document.createElement("div"); bar.id = "ilgBar"; document.body.appendChild(bar); } if (bar.textContent !== t) bar.textContent = t; };
const touch = () => input.device === "touch";
/** The lens for a game (picture coordinates: u right, y, v away); upright phones get their own. */
function lens(rt, from, look, fov, tall) {
    const cam = rt.set.camera, f0 = cam.fov, a = new THREE.Vector3(), b = new THREE.Vector3(); let first = true;
    rt.camFn = (r, dt, snap) => { const F = innerWidth < innerHeight && tall ? tall : { from, look, fov }, k = snap || first ? 1 : 1 - Math.exp(-dt * 5), g = x => (typeof x === "function" ? x() : x), p = g(F.from), q = g(F.look); first = false; a.set(-p[0], p[1], p[2]); b.set(-q[0], q[1], q[2]); cam.position.lerp(a, k); const L = rt._ilLook || (rt._ilLook = b.clone()); L.lerp(b, k); cam.lookAt(L); cam.fov = F.fov; cam.updateProjectionMatrix(); return true; };
    return () => { rt.camFn = null; rt._ilLook = null; cam.fov = f0; cam.updateProjectionMatrix(); };
}
/** One finger on the picture: P.at(y) → where it touches the level plane y ([u, v]); P.down, P.tapped. */
function finger(rt) {
    const P = { down: false, x: 0, y: 0, tapped: false, moved: 0 }, N = new THREE.Vector2(), R = new THREE.Raycaster(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ok = e => !(e.target && e.target.closest && e.target.closest("button, a, input"));
    const pd = e => { if (!ok(e)) return; P.down = true; P.x = e.clientX; P.y = e.clientY; P.x0 = P.x; P.y0 = P.y; P.moved = 0; }, pm = e => { if (!P.down) return; P.x = e.clientX; P.y = e.clientY; P.moved = Math.max(P.moved, Math.hypot(P.x - P.x0, P.y - P.y0)); }, pu = () => { if (P.down && P.moved < 14) P.tapped = true; P.down = false; };
    addEventListener("pointerdown", pd, true); addEventListener("pointermove", pm, true); addEventListener("pointerup", pu, true); addEventListener("pointercancel", pu, true);
    P.at = y => { N.set(P.x / innerWidth * 2 - 1, 1 - P.y / innerHeight * 2); R.setFromCamera(N, rt.set.camera); pl.constant = -y; const h = R.ray.intersectPlane(pl, V); return h ? [-h.x, h.z] : null; };
    P.tap = () => { const t = P.tapped; P.tapped = false; return t; };
    P.off = () => { removeEventListener("pointerdown", pd, true); removeEventListener("pointermove", pm, true); removeEventListener("pointerup", pu, true); removeEventListener("pointercancel", pu, true); };
    return P;
}
const canvas = (rt, w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return { c, g, t, redraw(f) { g.clearRect(0, 0, w, h); f(g, w, h); t.needsUpdate = true; } }; };
const out = (rt, u, v) => { if (rt.lulu) rt.lulu.obj.position.set(-u, 0, v); };
/** She's out of the room in the middle of something: nothing of it stays on the screen or listens. */
export function stopAll() { hint(""); for (const f of LIVE.splice(0)) f.off(); }
const LIVE = [];
async function mode(rt, F, up, update) { LIVE.push(F); try { await rt.runMode({ up, finger: true, update: (r, dt, In) => { if (r.disposed) return true; return update(dt, In || {}); } }); } finally { F.off(); LIVE.splice(0); hint(""); } }

// ═══ 🥣 HUMMUS ═══
const hummus = {
    async play(rt, d) {
        const S = SHOPS.hummus.mid, c = { u: 1.7, y: 0.80, v: 0.3 }, R = 0.4, K = d.K, G = new THREE.Group(); G.position.set(-c.u, 0, c.v); rt.add(G);
        const own = g => rt.own(g), mk = (g, col, x, y, z, o) => { const m = new THREE.Mesh(own(g), own(new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.6 }, o)))); m.position.set(x, y, z); G.add(m); return m; }; void K;
        mk(new THREE.CylinderGeometry(R + 0.06, R - 0.06, 0.05, 40), "#FDFDFB", 0, 0.8, 0); const ring = mk(new THREE.TorusGeometry(R + 0.03, 0.012, 6, 44), "#3E7CB1", 0, 0.827, 0); ring.rotation.x = Math.PI / 2;
        const N = 40, full = new Float32Array(N * N), when = new Float32Array(N * N).fill(-1); let total = 0; for (let i = 0; i < N * N; i++) { const x = ((i % N) + 0.5) / N * 2 - 1, z = (Math.floor(i / N) + 0.5) / N * 2 - 1; if (x * x + z * z < 0.88) { full[i] = 1; total++; } }
        const X = canvas(rt, 512, 512, (g, w) => { const m = w / 2; g.beginPath(); g.arc(m, m, m * 0.955, 0, 7); g.fillStyle = "#E3C98F"; g.fill(); for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(m, m, m * (0.86 - k * 0.1), k, k + 5); g.lineWidth = m * 0.045; g.strokeStyle = k % 2 ? "#D5B878" : "#EFDCAE"; g.stroke(); } g.beginPath(); g.ellipse(m, m, m * 0.3, m * 0.27, 0.3, 0, 7); g.fillStyle = "#C9A227"; g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
            for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(m + Math.cos(k * 2.4) * m * 0.2, m + Math.sin(k * 2.4) * m * 0.16, m * 0.045, 0, 7); g.fillStyle = "#E9CF97"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#B08F4B"; g.stroke(); } g.fillStyle = "#4E8A3A"; for (let k = 0; k < 26; k++) g.fillRect(m + Math.cos(k * 1.9) * m * (0.35 + (k % 5) * 0.1), m + Math.sin(k * 1.9) * m * (0.35 + (k % 5) * 0.1), 7, 5); g.fillStyle = "#B3200F"; for (let k = 0; k < 40; k++) g.fillRect(m + Math.cos(k * 2.7) * m * (0.2 + (k % 7) * 0.1), m + Math.sin(k * 2.7) * m * (0.2 + (k % 7) * 0.1), 3, 3); });
        const lay = new THREE.Mesh(own(new THREE.PlaneGeometry(R * 2.05, R * 2.05)), own(new THREE.MeshStandardMaterial({ map: X.t, transparent: true, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2 }))); lay.rotation.x = -Math.PI / 2; lay.position.y = 0.829; G.add(lay);
        const pita = new THREE.Group(); G.add(pita); for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(own(new THREE.CylinderGeometry(0.075, 0.07, 0.022, 14, 1, false, 0, Math.PI)), own(new THREE.MeshStandardMaterial({ color: k ? "#D9B57A" : "#E9CC98", roughness: 0.9 }))); m.position.y = k * 0.02; pita.add(m); }
        const hand = rt.lulu.obj, st = { x: 0.95, z: 0, t: 0, len: 0, piece: 1, clean: 0, back: 0, went: 0, said: {}, first: null, end: 0, vx: 0, vz: 0 }; out(rt, c.u - 0.2, c.v - 1.7); hand.rotation.y = 0; const F = finger(rt), done = lens(rt, [c.u, 2.02, c.v - 0.74], [c.u, 0.8, c.v + 0.03], 38, { from: [c.u, 2.6, c.v - 0.75], look: [c.u, 0.8, c.v + 0.02], fov: 60 }), LEN = 9.5; let quit = false;
        // (the canvas's right is the world's −x seen from this side: one place turns plate → picture)
        const wipe = (x, z, r) => { const g = X.g, m = 256; g.save(); g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(m + x * m, m + z * m, r * m, 0, 7); g.fill(); g.restore(); X.t.needsUpdate = true; };
        await mode(rt, F, "GET UP", (dt, In) => {
            st.t += dt; if (st.end) return (st.end += dt) > 1.0; if (In.back) { quit = st.clean < 0.15; st.end = 0.9; return quit; }
            let mx = -(input.moveX || 0), mz = input.moveY || 0; const A = AUTO.on ? AUTO.on(st, dt) : null, was = [st.x, st.z];
            if (A) { mx = A[0]; mz = A[1]; } if (F.down) { const h = F.at(0.83); if (h) { const tx = (-h[0] + c.u) / R, tz = (h[1] - c.v) / R; st.x += (tx - st.x) * Math.min(1, dt * 14); st.z += (tz - st.z) * Math.min(1, dt * 14); } st.vx = st.vz = 0; } else { st.vx += (mx * 2.7 - st.vx) * Math.min(1, dt * 12); st.vz += (mz * 2.7 - st.vz) * Math.min(1, dt * 12); st.x += st.vx * dt; st.z += st.vz * dt; }
            const q = Math.hypot(st.x, st.z); if (q > 0.98) { st.x *= 0.98 / q; st.z *= 0.98 / q; }
            const step = Math.hypot(st.x - was[0], st.z - was[1]), wear = cl(st.len / LEN, 0, 1), r = 0.2 - wear * 0.085; let took = 0, over = 0;
            if (step > 0.0006) {
                for (let k = 1, n = Math.max(1, Math.ceil(step / 0.05)); k <= n; k++) { const x = was[0] + (st.x - was[0]) * k / n, z = was[1] + (st.z - was[1]) * k / n; wipe(x, z, r); const i0 = Math.floor((x + 1) / 2 * N), j0 = Math.floor((z + 1) / 2 * N), e = Math.ceil(r / 2 * N) + 1; for (let j = j0 - e; j <= j0 + e; j++) for (let i = i0 - e; i <= i0 + e; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const cx = (i + 0.5) / N * 2 - 1, cz = (j + 0.5) / N * 2 - 1, id = j * N + i; if ((cx - x) ** 2 + (cz - z) ** 2 > r * r) continue; if (full[id] > 0) { full[id] = 0; when[id] = st.t; took++; } else if (when[id] >= 0 && st.t - when[id] > 1.3) over++; } }
                if (took) { st.clean += took / total; if (!st.first) { st.first = q > 0.62 ? "rim" : "mid"; d.pop(st.first === "rim" ? S.rim : S.center, 2.4); } } st.len += took ? step : step * 0.35; st.went += step; if (over > 6 && !took) { st.back += step; if (st.back > 0.9 && st.t - (st.said.b || -9) > 5) { st.said.b = st.t; d.pop(pick(S.back), 2.2); } }
                if ((st.snd = (st.snd || 0) - step) < 0) { st.snd = 0.22; tone(took ? 240 + Math.random() * 40 : 420, 0.05, "sine", took ? 0.035 : 0.02, 180); }
            }
            if (st.clean > 0.5 && !st.said.h) { st.said.h = 1; if (st.t - (st.said.b || -9) > 2) d.pop(S.half, 2.2); } if (st.len >= LEN) { st.piece++; st.len = 0; tone(180, 0.1, "triangle", 0.08); if (st.piece <= 3) d.pop(S.tear, 2.4); }
            st.still = took ? 0 : (st.still || 0) + dt; hint(st.t < 7 ? (touch() ? "Drag the pita round the plate" : "Wipe the plate, round and round") : st.clean > 0.82 ? "Hand it back" : "");
            const s = 1 - wear * 0.4; pita.visible = st.piece <= 3; pita.position.set(st.x * R, 0.855, st.z * R); pita.scale.set(s, 1, s); pita.rotation.y = Math.atan2(st.x, st.z) + Math.PI;
            if (st.clean > 0.975 || st.piece > 3 || (st.clean > 0.9 && st.still > 2.4) || st.still > 25 || ((In.interact || (F.tap() && st.still > 0.5)) && st.clean > 0.82)) st.end = 0.001; return false;
        });
        done(); G.removeFromParent(); if (rt.disposed || quit) return null; d.st = st; if (d.wallPlate) d.wallPlate.visible = true && cl(st.clean, 0, 1) > 0.9; out(rt, 0.6, 0.2);
        return cl(cl((st.clean - 0.3) / 0.62, 0, 1) - cl(st.back / Math.max(3, st.went) - 0.1, 0, 0.5) - (st.first === "mid" ? 0.08 : 0), 0, 1);
    },
};

// ═══ 🧥 THE ZIPPER DOCTOR ═══
const zipper = {
    set(rt, K, d) {        // the monitor on the wall: it beeps along with whoever's on the table
        const M = d.mon = canvas(rt, 256, 180, g => { g.fillStyle = "#0E1A16"; g.fillRect(0, 0, 256, 180); }); M.x = 0; M.p = 0; const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.62, 0.43)), rt.own(new THREE.MeshBasicMaterial({ map: M.t }))); m.position.set(-1.3, 1.75, 2.84); m.rotation.y = Math.PI; rt.add(m); d.pulse = 1;
    },
    idle(rt, d, dt) { const M = d.mon; if (!M) return; M.p += dt; const g = M.g, n = Math.max(1, Math.round(dt * 90)), per = d.flat ? 9 : 1.05 / (d.pulse || 1), u = (M.p % per) / per; g.fillStyle = "#0E1A16"; g.fillRect(M.x, 0, n + 14, 180); const y = 95 - (u < 0.06 ? 60 : u < 0.12 ? -34 : u < 0.2 ? 14 : 0) * (d.flat ? 0 : 1); g.strokeStyle = d.flat || d.pulse > 1.7 ? "#FF6B5E" : "#5EF29B"; g.lineWidth = 5; g.beginPath(); g.moveTo(M.x, M.y == null ? 95 : M.y); g.lineTo(M.x + n, y); g.stroke(); M.y = y; M.x += n; if (M.x > 256) { M.x = 0; } M.t.needsUpdate = true; },
    async play(rt, d) {
        const S = SHOPS.zipper, c = { u: 0, v: 0.8 }, G = new THREE.Group(); G.position.set(-c.u, 0.94, c.v); rt.add(G); const LEN = 0.82, N = 30;
        const teethG = rt.own(new THREE.BoxGeometry(0.034, 0.018, 0.017)), teeth = [0, 1].map(() => { const m = new THREE.InstancedMesh(teethG, rt.own(new THREE.MeshStandardMaterial({ color: "#D8DDE0", roughness: 0.3, metalness: 0.6 })), N); m.frustumCulled = false; G.add(m); return m; });
        const cloth = [0, 1].map(() => { const g = new THREE.PlaneGeometry(0.5, LEN + 0.12, 4, 24); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(rt.own(g), rt.own(new THREE.MeshStandardMaterial({ color: "#1F5E8C", roughness: 0.95, side: THREE.DoubleSide }))); G.add(m); return m; });
        const slid = new THREE.Group(); G.add(slid); const sm = rt.own(new THREE.MeshStandardMaterial({ color: "#F1C232", roughness: 0.3, metalness: 0.5 })); for (const [w, h, l, x, y, z] of [[0.075, 0.035, 0.07, 0, 0.012, 0], [0.03, 0.012, 0.11, 0, 0.04, -0.06]]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(w, h, l)), sm); m.position.set(x, y, z); slid.add(m); }
        const dial = canvas(rt, 256, 150, () => { }), dm = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.46, 0.27)), rt.own(new THREE.MeshBasicMaterial({ map: dial.t, transparent: true }))); dm.position.set(-0.52, 0.2, 0.28); dm.rotation.set(-0.5, Math.PI, 0, "YXZ"); G.add(dm);
        const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), F = finger(rt), st = { z: 0, v: 0, t: 0, i: 0, snags: 0, red: 0, wait: 0.8, end: 0, all: 0 }, gap = z => 0.012 + cl((z - st.z) * 1.1, 0, 1) * 0.15 * cl((z - st.z) * 6, 0, 1); let quit = false;
        const done = lens(rt, [c.u, 1.95, c.v - 0.95], [c.u, 0.95, c.v - 0.05], 42, { from: [c.u, 2.5, c.v - 1.05], look: [c.u, 0.95, c.v - 0.04], fov: 50 }); out(rt, -0.5, c.v - 2.3);
        const COL = ["#4E6E58", "#8D3B2E", "#F48FB1"], place = () => { for (let s = 0; s < 2; s++) { const sg = s ? 1 : -1; for (let k = 0; k < N; k++) { const z = (k + (s ? 0.5 : 0)) / N, w = gap(z); E.set(0, 0, 0); Q.setFromEuler(E); M4.compose(V.set(sg * w, 0.012, (z - 0.5) * LEN), Q, one); teeth[s].setMatrixAt(k, M4); } teeth[s].instanceMatrix.needsUpdate = true; const P = cloth[s].geometry.attributes.position, W0 = 0.5; for (let k = 0; k < P.count; k++) { const col = k % 5, row = Math.floor(k / 5), z = row / 24, near = s ? col / 4 : 1 - col / 4; P.setX(k, sg * (gap(z) + 0.014 + near * W0)); P.setY(k, 0.006 + near * 0.012 * (1 + Math.sin(z * 11 + s * 2 + near * 3))); P.setZ(k, (z - 0.5) * (LEN + 0.1)); } P.needsUpdate = true; cloth[s].geometry.computeVertexNormals(); } slid.position.set(0, 0.012, (st.z - 0.5) * LEN); };
        const enter = i => { st.i = i; st.z = 0; st.v = 0; st.wait = 0.9; st.bad = 0; d.pop(S.patients[i][0], 2.8); for (const m of cloth) m.material.color.set(COL[i]); place(); }; enter(0);
        await mode(rt, F, "PUT IT DOWN", (dt, In) => {
            st.t += dt; st.all += dt; if (st.end) return (st.end += dt) > 1.1; if (In.back) { quit = st.i === 0 && st.z < 0.3; st.end = 0.9; return quit; }
            const lvl = [0.36, 0.46, 0.27][st.i], mid = lvl + Math.sin(st.t * (0.7 + st.i * 0.25)) * 0.09, half = [0.15, 0.12, 0.1][st.i]; st.lo = mid - half; st.hi = mid + half; const held = AUTO.on ? AUTO.on(st, dt) : input.interactHeld || F.down || (input.moveY || 0) < -0.4;
            if (st.wait > 0) st.wait -= dt; else { st.v = cl(st.v + (held ? 0.62 : -0.85) * dt, 0, 1); st.z = Math.min(1, st.z + st.v * dt * 0.42); const inb = st.v >= st.lo && st.v <= st.hi; st.red = st.v > st.hi ? st.red + dt : Math.max(0, st.red - dt * 2); if (inb) st.good = (st.good || 0) + dt; if (st.v > 0.05 && (st.clk = (st.clk || 0) - st.v * dt) < 0) { st.clk = 0.017; tone(1500 + st.v * 900, 0.012, "square", 0.018); }
                if (st.red > 0.42) { st.red = 0; st.v = 0; st.snags++; st.z = Math.max(0, st.z - 0.16); st.wait = 0.7; tone(150, 0.25, "sawtooth", 0.07, 90); rumble(0.6, 0.3, 160); d.pop(pick(S.snag), 1.8); st.bad = (st.bad || 0) + 1; if (st.bad >= 4) { st.lost = (st.lost || 0) + 1; st.bad = 0; d.pop("Give me that one. GIVE. I'll sit with him.", 2.6); if (st.i < 2) { enter(st.i + 1); st.wait = 1.8; } else st.end = 0.001; } } }
            d.pulse = 0.9 + cl(st.v / Math.max(0.01, st.hi), 0, 2) * 0.9; d.flat = st.wait > 0 && st.snags > 0 && st.red === 0 && st.z > 0 && st.wait > 0.35;
            if (st.z >= 1) { tone(880, 0.12, "sine", 0.09); tone(1175, 0.2, "sine", 0.09, 0, 0.1); d.pop(S.patients[st.i][1], 2.4); if (st.i < 2) { enter(st.i + 1); st.wait = 1.6; } else st.end = 0.001; }
            { const up = innerWidth < innerHeight; dm.position.set(up ? -0.14 : -0.62, up ? 0.3 : 0.16, up ? 0.5 : 0.2); } place(); dial.redraw((g, w, h) => { const cx = w / 2, cy = h - 14, R = 108, A = k => Math.PI + cl(k, 0, 1) * Math.PI; g.lineWidth = 26; g.strokeStyle = "#EDEFF0"; g.beginPath(); g.arc(cx, cy, R, Math.PI, 0); g.stroke(); g.strokeStyle = "#FF6B5E"; g.beginPath(); g.arc(cx, cy, R, A(st.hi), 0); g.stroke(); g.strokeStyle = "#43c463"; g.beginPath(); g.arc(cx, cy, R, A(st.lo), A(st.hi)); g.stroke(); const a = A(st.v); g.strokeStyle = "#2b1b2e"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96); g.stroke(); g.fillStyle = "#2b1b2e"; g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill(); });
            hint(st.all < 9 ? (touch() ? "Hold to pull. Keep the needle in the green" : "Hold the button to pull. Keep it green") : ""); return false;
        });
        done(); d.pulse = 1; d.flat = false; G.removeFromParent(); if (rt.disposed || quit) return null; d.st = st; out(rt, -0.2, -0.6); return cl(1.0 - Math.min(st.snags, 6) * 0.1 - (st.lost || 0) * 0.25 - (st.i < 2 ? 0.6 : 0), 0, 1);
    },
};

// ═══ 👓 THE EYE TEST ═══
const optics = {
    set(rt, K, d) { const X = d.chart = canvas(rt, 768, 832, g => chart(g, 768, 832, 0, 0)), m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(1.42, 1.54)), rt.own(new THREE.MeshStandardMaterial({ map: X.t, roughness: 0.9, emissive: "#ffffff", emissiveMap: X.t, emissiveIntensity: 0.35 }))); m.position.set(0.4, 1.9, 2.89); m.rotation.y = Math.PI; rt.add(m); },
    async play(rt, d) {
        const S = SHOPS.optics, F = finger(rt), X = d.chart, w = S.who, st = { row: 0, f: 0.1, t: 0, right: 0, sharp: 0 }, want = [0.72, 0.28, 0.84, 0.46]; let quit = false; const L = rt.lulu.obj; L.position.set(0.9, 0, -1.7); L.rotation.y = 0;
        const done = lens(rt, () => [0.05, 1.72, st.row > 2 ? 0.7 : 0.1], () => [st.row > 2 ? -0.2 : 0.12, st.row > 2 ? 1.7 : 1.84, 2.9], 44, { from: () => [-0.4, 1.75, st.row > 2 ? -0.3 : -0.9], look: [-0.4, 1.75, 2.9], fov: 46 });
        const ask = async i => { const R = S.rows[i], o = R.o.slice().sort(() => Math.random() - 0.5), k = await rt.choose(w.name, i === 3 ? "And the last line? The LITTLE one?" : "Nu? What does it say?", o, { emoji: w.emoji, color: w.color, person: rt.byId.owner }); if (rt.disposed) return; const ok = o[k] === R.t; if (ok) st.right++; tone(ok ? 700 : 180, 0.12, "triangle", 0.08); await d.say(ok ? R.y : R.n); };
        for (let i = 0; i < 4 && !quit && !rt.disposed; i++) {
            st.row = i; st.f = [0.1, 0.9, 0.2, 0.95][i]; let go = false, dragX = null, drawn = -1; const F2 = i ? finger(rt) : F;
            await mode(rt, F2, "STAND UP", (dt, In) => {
                st.t += dt; if (In.back) { quit = true; return true; } const mx = AUTO.on ? AUTO.on(Object.assign(st, { want: want[i] }), dt) : input.moveX || 0; st.f = cl(st.f + mx * dt * 0.42, 0, 1); if (F2.down) { if (dragX != null) st.f = cl(st.f + (F2.x - dragX) / innerWidth * 0.75, 0, 1); dragX = F2.x; } else dragX = null;
                const e = Math.abs(st.f - want[i]), q = Math.round(e * 150); if (q !== drawn) { drawn = q; if ((st.ck = (st.ck || 0) + 1) % 4 === 0) tone(1200, 0.01, "square", 0.02); X.redraw((g, W, H) => chart(g, W, H, i, e)); } st.e = e;
                hint(e < 0.05 ? (touch() ? "Sharp! Tap" : "Sharp! Tell him") : touch() ? "Drag sideways: turn the dial" : "◀ ▶ Turn the dial"); if ((In.interact || In.confirm || F2.tap() || (AUTO.on && e < 0.02)) && st.t > 0.4) { go = true; st.sharp += e < 0.06 ? 1 : 0; } return go;
            });
            if (quit || rt.disposed) break; await ask(i);
        }
        done(); if (rt.disposed || (quit && st.row === 0)) return null; if (X) X.redraw((g, W, H) => chart(g, W, H, 3, 0)); out(rt, 0.3, -0.4); d.st = st; return cl(st.right / 4 * 0.8 + st.sharp / 4 * 0.2, 0, 1);
    },
};
function chart(g, W, H, row, err) {
    g.fillStyle = "#FFFDF6"; g.fillRect(0, 0, W, H); g.strokeStyle = "#1F2D63"; g.lineWidth = 12; g.strokeRect(12, 12, W - 24, H - 24); g.textAlign = "center"; g.textBaseline = "middle"; const R = SHOPS.optics.rows, y = [175, 400, 560, 700], z = [270, 118, 74, 39];
    R.forEach((q, i) => { g.font = `800 ${z[i]}px Arial, sans-serif`; const r = i === row ? err * 95 + (err > 0.03 ? 2 : 0) : i < row ? 0 : 16; if (r < 1.5) { g.globalAlpha = 1; g.fillStyle = "#1B1B1B"; g.fillText(q.t, W / 2, y[i], W - 70); return; } g.fillStyle = "#1B1B1B"; for (let k = 0; k < 26; k++) { g.globalAlpha = 0.062; const a = k * 2.4, rr = r * Math.sqrt((k + 0.5) / 26); g.fillText(q.t, W / 2 + Math.cos(a) * rr, y[i] + Math.sin(a) * rr, W - 70); } g.globalAlpha = 1; });
    g.fillStyle = "#B23A48"; g.beginPath(); g.moveTo(34, y[row] - 13); g.lineTo(56, y[row]); g.lineTo(34, y[row] + 13); g.fill();
}

// ═══ 🔌 ONE COFFEE AN HOUR ═══
const socket = {
    async play(rt, d) {
        const S = SHOPS.socket, c = { u: 1.75, y: 0.775, v: 0.35 }, G = new THREE.Group(); G.position.set(-c.u, 0, c.v); rt.add(G); const add = (g, col, u, y, v, o) => { const m = new THREE.Mesh(rt.own(g), col.isMaterial ? col : rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.6 }, o)))); m.position.set(-u, y, v); G.add(m); return m; };
        const scr = canvas(rt, 320, 200, () => { }), sm = rt.own(new THREE.MeshBasicMaterial({ map: scr.t })); add(new THREE.BoxGeometry(0.4, 0.02, 0.27), "#B0BEC5", 0.02, 0.79, 0.05); const lid = add(new THREE.BoxGeometry(0.4, 0.27, 0.015), "#90A4AE", 0.02, 0.93, 0.2); lid.rotation.x = 0.22; const pn = add(new THREE.PlaneGeometry(0.37, 0.235), sm, 0.02, 0.932, 0.185); pn.rotation.set(-0.22, Math.PI, 0, "YXZ"); add(new THREE.BoxGeometry(0.34, 0.004, 0.13), "#455A64", 0.02, 0.802, 0.08);
        const cup = new THREE.Group(); G.add(cup); { const m = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.052, 0.038, 0.1, 18, 1, true)), rt.own(new THREE.MeshStandardMaterial({ color: "#FFFFFF", side: THREE.DoubleSide, roughness: 0.4 }))); cup.add(m); } const cof = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.046, 0.046, 0.008, 18)), rt.own(new THREE.MeshStandardMaterial({ color: "#6D4427", roughness: 0.4 }))); cup.add(cof); add(new THREE.CylinderGeometry(0.09, 0.08, 0.012, 20), "#ECEFF1", -0.27, 0.782, 0.02);
        const o = rt.byId.owner, F = finger(rt), th = models(rt), st = { t: 0, work: 0, cup: 1, look: 0, next: 3.4, strikes: 0, ph: "away", face: 0, th: null, tn: 11, end: 0, clean: 1 }; let quit = false; const L = rt.lulu, seat = { u: c.u - 0.02, v: c.v - 0.66 }; L.obj.position.set(-seat.u, 0, seat.v); L.obj.rotation.y = 0; rt.luluPose = { sit: true }; add(new THREE.BoxGeometry(0.42, 0.05, 0.42), "#00897B", -0.02, 0.45, -0.7); add(new THREE.BoxGeometry(0.34, 0.43, 0.34), "#37474F", -0.02, 0.215, -0.7);
        const done = lens(rt, [c.u - 1.55, 1.75, c.v - 1.5], [c.u - 0.5, 1.0, c.v + 0.3], 48, { from: [c.u - 1.75, 1.95, c.v - 1.9], look: [c.u - 0.42, 1.05, c.v + 0.35], fov: 68 }); const home = { x: o.p.obj.position.x, z: o.p.obj.position.z, r: o.p.obj.rotation.y }, bar = Object.assign({}, home); home.x = -0.42; home.z = 1.22; o.p.obj.position.set(home.x, 0, home.z);          // (she wipes the next table while you type: near enough to feel it)
        await mode(rt, F, "GIVE UP THE TABLE", (dt, In) => {
            st.t += dt; if (st.end) return (st.end += dt) > 1.2; if (In.back) { quit = st.work < 0.12; st.end = 0.9; return quit; } const drink = AUTO.on ? AUTO.on(st, dt) : input.interactHeld || F.down;
            st.sip = drink ? Math.min(1, (st.sip || 0) + dt * 7) : Math.max(0, (st.sip || 0) - dt * 7); if (drink && st.cup > 0) st.cup = Math.max(0, st.cup - dt / 20); if (!drink) { st.work = Math.min(1, st.work + dt / 28); if ((st.k = (st.k || 0) - dt) < 0) { st.k = 0.09 + Math.random() * 0.1; tone(700 + Math.random() * 300, 0.012, "square", 0.014); } } else if ((st.k = (st.k || 0) - dt) < 0) { st.k = 0.5; tone(330, 0.12, "sine", 0.03, 420); }
            // Noa: she wipes the bar; she looks up (a beat before, she stops wiping); if there's no cup at those lips…
            st.next -= dt; if (st.ph === "away" && st.next < 0) { st.ph = "up"; st.next = 0.55; tone(523, 0.07, "triangle", 0.05); } else if (st.ph === "up" && st.next < 0) { st.ph = "look"; st.next = 1.25 + Math.random() * 0.5; st.ok = 0; } else if (st.ph === "look") { if (st.sip > 0.6 && st.cup > 0) st.ok += dt; if (st.next < 0) { st.ph = "away"; st.next = 2.6 + Math.random() * 2.6; if (st.ok < 0.6) { st.strikes++; tone(196, 0.2, "triangle", 0.08, 160); d.pop(S.look[Math.min(2, st.strikes - 1)], 2.2); st.clean -= 0.16; } } }
            const dx = c.u - 0.0 - -home.x, face = st.ph === "away" ? home.r + 0.9 : Math.atan2(-c.u - home.x, c.v - home.z); void dx; let a = face - o.p.obj.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); o.faceLulu = false; o.p.obj.rotation.y += a * Math.min(1, dt * 9); if (st.ph === "away" && (st.wp = (st.wp || 0) - dt) < 0) { st.wp = 1.4; if (o.p.act) o.p.act("sweep"); }
            // …and the man with nine percent
            st.tn -= dt; if (!st.th && st.tn < 0 && th) { st.th = { u: 3.0, v: -1.9, t: 0 }; th.obj.visible = true; d.thief = th; rt.bubble(pick(S.thief), th.obj, 2.4); } if (st.th) { const q = st.th; q.t += dt; const tu = q.away ? 3.2 : c.u + 1.05, tv = q.away ? -2.6 : c.v - 0.5, du = tu - q.u, dv = tv - q.v, D = Math.hypot(du, dv); if (D > 0.05) { q.u += du / D * dt * 0.75; q.v += dv / D * dt * 0.75; } th.obj.position.set(-q.u, 0, q.v); th.obj.rotation.y = Math.atan2(-du, dv); th.update(dt, { walk: D > 0.1 ? 0.8 : 0 }); if (!q.away && ((In.interact && !st.was) || F.tap() || AUTO.on) && q.t > 1.4) { q.away = true; rt.bubble(pick(S.mine), L.obj, 1.8); tone(300, 0.12, "square", 0.05); } if (!q.away && D < 0.1 && q.t > 7) { q.away = true; st.work = Math.max(0, st.work - 0.2); st.clean -= 0.12; tone(160, 0.3, "sawtooth", 0.05, 100); d.pop("He got to eleven percent. You lost a page.", 2.2); } if (q.away && D < 0.1) { st.th = null; st.tn = 14; th.obj.visible = false; } } st.was = !!input.interactHeld;
            if (st.cup <= 0 && !st.dry) { st.dry = 1; d.pop("That's an empty cup.", 2); st.end = 0.001; } if (st.strikes >= 3) st.end = 0.001; if (st.work >= 1) { st.done = 1; st.end = 0.001; tone(784, 0.1, "triangle", 0.1); tone(1047, 0.2, "triangle", 0.1, 0, 0.1); }
            const s = st.sip; cup.position.set(0.27 - s * 0.24, 0.83 + s * 0.42, 0.02 - s * 0.56); cup.rotation.x = -s * 0.75; cof.position.y = -0.045 + st.cup * 0.08; cof.visible = st.cup > 0.02; L.hand = { x: -(c.u) + cup.position.x, y: cup.position.y, z: c.v + cup.position.z, w: s, lean: 0 };
            scr.redraw((g, W, H) => { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H); g.fillStyle = "#00897B"; g.fillRect(0, 0, W, 30); g.fillStyle = "#CFD8DC"; const n = Math.floor(st.work * 34); for (let i = 0; i < n; i++) g.fillRect(16 + (i % 2) * 6, 44 + Math.floor(i / 2) * 8, 60 + (i * 37) % 190, 4); g.fillStyle = "#ECEFF1"; g.fillRect(16, 180, W - 32, 10); g.fillStyle = "#43c463"; g.fillRect(16, 180, (W - 32) * st.work, 10); });
            hint(st.t < 9 ? (touch() ? "She's looking? Hold: drink" : "When she looks, hold the button: drink") : ""); return false;
        });
        L.hand = null; rt.luluPose = null; done(); o.faceLulu = true; o.p.obj.position.set(bar.x, 0, bar.z); o.p.obj.rotation.y = bar.r; if (th) th.obj.visible = false; G.removeFromParent(); out(rt, 0.4, -0.9); if (rt.disposed || quit) return null; d.st = st; return st.done ? cl(st.clean, 0.55, 1) : cl(st.work * 0.48, 0, 0.48);
    },
};
/** The man who needs a plug (one of him, made once a room). */
function models(rt) { const d = rt.data; if (d.plugMan) return d.plugMan; const r = rt.person("plugman", "npcMan", { x: -3.0, z: -1.9, ry: 0 }, { colors: { Top: "#EF6C00", Bottom: "#37474F", Hair: "#212121" }, collide: false, faceLulu: false }); d.plugMan = r.p; r.p.obj.visible = false; return r.p; }

// ═══ 🔘 FRIDA'S BUTTONS ═══
const BC = ["#C2185B", "#1F5E8C", "#F9A825", "#F5F1E6", "#2E7D32", "#3A2A33"], BS = ["round", "square", "flower"], BH = [2, 4];
function buttonGeo(rt, b, r) {
    const parts = [], own = m => m; void own; const g = new THREE.Group(), mat = rt.own(new THREE.MeshStandardMaterial({ color: BC[b.c], roughness: 0.35 })), dark = rt.own(new THREE.MeshStandardMaterial({ color: b.c === 5 ? "#D7B98E" : "#2b1b2e", roughness: 0.8 })), rim = rt.own(new THREE.MeshStandardMaterial({ color: new THREE.Color(BC[b.c]).offsetHSL(0, 0, b.c === 5 ? 0.12 : -0.1), roughness: 0.4 })); void parts;
    const put = (geo, m, x, y, z) => { const q = new THREE.Mesh(rt.own(geo), m); q.position.set(x, y, z); g.add(q); return q; };
    if (b.s === "square") { put(new THREE.BoxGeometry(r * 1.75, 0.02, r * 1.75), mat, 0, 0, 0); put(new THREE.BoxGeometry(r * 1.25, 0.024, r * 1.25), rim, 0, 0.001, 0); }
    else if (b.s === "flower") { for (let k = 0; k < 6; k++) put(new THREE.CylinderGeometry(r * 0.42, r * 0.42, 0.02, 12), mat, Math.cos(k * Math.PI / 3) * r * 0.62, 0, Math.sin(k * Math.PI / 3) * r * 0.62); put(new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.024, 16), rim, 0, 0.001, 0); }
    else { put(new THREE.CylinderGeometry(r, r * 0.94, 0.02, 24), mat, 0, 0, 0); put(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.024, 20), rim, 0, 0.001, 0); }
    const hs = b.h === 2 ? [[-0.22, 0], [0.22, 0]] : [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]; for (const [x, z] of hs) put(new THREE.CylinderGeometry(r * 0.12, r * 0.12, 0.004, 8), dark, x * r * 1.1, 0.0145, z * r * 1.1); return g;
}
const buttons = {
    async play(rt, d) {
        const S = SHOPS.buttons, c = { u: 0, y: 0.98, v: 1.12 }, st = { round: 0, wrong: 0, t: 0, i: 7, end: 0, wait: 0, right: 0 }; let quit = false; const G = new THREE.Group(); G.position.set(-c.u, c.y, c.v); rt.add(G);
        const tray = new THREE.Mesh(rt.own(new THREE.BoxGeometry(1.24, 0.02, 0.56)), rt.own(new THREE.MeshStandardMaterial({ color: "#F3E9DA", roughness: 0.95 }))); tray.position.set(-0.24, -0.008, -0.02); G.add(tray); const ringM = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.085, 0.009, 6, 28)), rt.own(new THREE.MeshBasicMaterial({ color: "#FF4F9A" }))); ringM.rotation.x = Math.PI / 2; G.add(ringM);
        const coat = new THREE.Group(); G.add(coat); let list = [], tgt = null; const F = finger(rt), pos = i => [0.24 - 0.0 + (i % 5 - 2) * 0.235, (Math.floor(i / 5) - 1) * -0.17];          // (u, v on the tray; the coat lies to the left of it)
        const CC = ["#1F2D63", "#F7F3EA", "#8A8F98"];
        const deal = n => {
            for (const b of list) b.g.removeFromParent(); list = []; coat.clear(); tgt = { c: Math.floor(Math.random() * 6), s: pick(BS), h: pick(BH) }; if (n === 2) tgt = { c: 3, s: "round", h: 4 }; const seen = new Set([JSON.stringify(tgt)]), pool = [];
            const near = () => { const b = Object.assign({}, tgt), k = Math.random(); if (k < 0.34) b.h = b.h === 2 ? 4 : 2; else if (k < 0.67) b.s = pick(BS.filter(x => x !== b.s)); else b.c = Math.floor(Math.random() * 6); if (n < 2 && Math.random() < 0.5) b.c = Math.floor(Math.random() * 6); if (Math.random() < 0.3) b.s = pick(BS); return b; }; let guard = 0;
            while (pool.length < 14 && guard++ < 900) { const b = near(), k = JSON.stringify(b); if (seen.has(k)) continue; seen.add(k); pool.push(b); } pool.splice(Math.floor(Math.random() * (pool.length + 1)), 0, tgt);
            pool.forEach((b, i) => { const g = buttonGeo(rt, b, 0.056), [u, v] = pos(i); g.position.set(-u, 0.014, v); g.rotation.y = Math.random() * 0.5 - 0.25; G.add(g); list.push({ b, g, u, v }); });
            const cloth = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.4, 0.03, 0.62)), rt.own(new THREE.MeshStandardMaterial({ color: CC[n], roughness: 1 }))); cloth.position.set(0.72, 0, -0.02); coat.add(cloth); const pl = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.02, 0.034, 0.62)), rt.own(new THREE.MeshStandardMaterial({ color: new THREE.Color(CC[n]).offsetHSL(0, 0, -0.08), roughness: 1 }))); pl.position.set(0.72, 0.001, -0.02); coat.add(pl);
            for (let k = 0; k < 4; k++) { if (k === 2) { const x = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.05, 0.004, 5, 18)), rt.own(new THREE.MeshBasicMaterial({ color: "#FF4F9A" }))); x.rotation.x = Math.PI / 2; x.position.set(0.72, 0.02, 0.22 - k * 0.155); coat.add(x); st.hole = [-0.72, 0.22 - k * 0.155]; continue; } const g = buttonGeo(rt, tgt, 0.052); g.position.set(0.72, 0.026, 0.22 - k * 0.155); coat.add(g); }
            d.pop(S.coats[n], 2.8); st.i = 7; st.wait = 0.4; st.fly = null;
        };
        deal(0); out(rt, 0.4, -1.4); const done = lens(rt, [-0.03, 2.12, c.v - 0.66], [-0.03, 0.98, c.v - 0.03], 42, { from: [0.24, 2.9, c.v - 0.5], look: [0.24, 0.98, c.v + 0.12], fov: 66 }); let hx = 0, hy = 0;
        await mode(rt, F, "ENOUGH BUTTONS", (dt, In) => {
            st.t += dt; if (st.end) return (st.end += dt) > 0.9; if (In.back) { quit = st.round === 0 && st.t < 12; st.end = 0.6; return quit; }
            if (st.fly) { const f = st.fly; f.t += dt * 2.2; const k = Math.min(1, f.t); const hu = st.up ? 0.24 + st.hole[1] + 0.02 : st.hole[0], hv = st.up ? 0.45 : st.hole[1]; f.b.g.position.set(-(f.b.u + (hu - f.b.u) * k), 0.014 + Math.sin(k * Math.PI) * 0.22, f.b.v + (hv - f.b.v) * k); f.b.g.rotation.y += dt * 9; if (k >= 1 && f.t > 1.7) { st.round++; if (st.round > 2) st.end = 0.001; else deal(st.round); } return false; }
            st.wait -= dt; const mx = Math.abs(input.moveX) > 0.5 ? Math.sign(input.moveX) : 0, my = Math.abs(input.moveY) > 0.5 ? Math.sign(input.moveY) : 0; let press = !!(In.interact || In.confirm);
            if (mx && mx !== hx) { const q = st.i % 5 + mx; if (q >= 0 && q < 5) { st.i += mx; tone(900, 0.015, "square", 0.02); } } if (my && my !== hy) { const q = st.i + my * 5; if (q >= 0 && q < 15) { st.i = q; tone(900, 0.015, "square", 0.02); } } hx = mx; hy = my;
            if (F.tap()) { const h = F.at(c.y + 0.02); if (h) { let b = -1, bd = 0.1; list.forEach((q, i) => { const e = Math.hypot(q.u - (h[0] - c.u), q.v - (h[1] - c.v)); if (e < bd) { bd = e; b = i; } }); if (b >= 0) { st.i = b; press = true; } } } if (AUTO.on && st.wait < -0.5) { st.i = list.findIndex(q => q.b === tgt); press = true; }
            { const up = innerWidth < innerHeight; if (up !== st.up) { st.up = up; coat.rotation.y = up ? Math.PI / 2 : 0; coat.position.set(up ? -0.24 : 0, 0, up ? 1.17 : 0); } } const q = list[st.i]; ringM.position.set(-q.u, 0.02, q.v); ringM.scale.setScalar(1 + Math.sin(st.t * 5) * 0.05); if (press && st.wait <= 0) { st.wait = 0.45; if (q.b === tgt) { st.right++; tone(784, 0.09, "triangle", 0.1); tone(1047, 0.16, "triangle", 0.1, 0, 0.08); st.fly = { b: q, t: 0 }; } else { st.wrong++; tone(200, 0.14, "triangle", 0.08, 150); rumble(0.2, 0.2, 80); d.pop(q.b.h !== tgt.h && q.b.s === tgt.s ? S.no[0] : q.b.s !== tgt.s && q.b.c === tgt.c ? S.no[1] : S.no[2], 2); } }
            hint(st.t < 9 ? (touch() ? "Tap the one that belongs on the coat" : "Find the one that belongs on the coat") : ""); return false;
        });
        done(); G.removeFromParent(); if (rt.disposed || quit) return null; out(rt, 0, -0.3); d.st = st; return cl(st.right / 3 - st.wrong * 0.12, 0, 1);
    },
};

// ═══ 🪴 A HOME FOR PLANTS ═══
const plants = {
    async play(rt, d) {
        const S = SHOPS.plants.pots, c = { u: 0.9, y: 0.9, v: 0.95 }, G = new THREE.Group(); G.position.set(-c.u, c.y, c.v); rt.add(G); const mk = (g, col, u, y, v, o, to = G) => { const m = new THREE.Mesh(rt.own(g), rt.own(new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.8 }, o)))); m.position.set(-u, y, v); to.add(m); return m; };
        const P = S.map((p, i) => { const u = -0.98 + i * 0.655, g = new THREE.Group(); g.position.set(-u, 0, 0); G.add(g); mk(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 20, 1, true), "#DDF1F5", 0, 0.15, 0, { transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }, g); mk(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 20), "#8D6E4F", 0, 0.012, 0, {}, g); const w = mk(new THREE.CylinderGeometry(0.15, 0.13, 1, 20), "#4FA3D1", 0, 0, 0, { transparent: true, opacity: 0.75 }, g); w.scale.y = 0.001;
            for (const k of p.t) { const r = mk(new THREE.TorusGeometry(0.135 + k * 0.035, 0.006, 6, 24), "#FF4F9A", 0, 0.02 + k * 0.27, 0, {}, g); r.rotation.x = Math.PI / 2; } const top = new THREE.Group(); top.position.y = 0.3; g.add(top);
            if (p.k === "cactus") { mk(new THREE.SphereGeometry(0.12, 10, 8), p.c, 0, 0.12, 0, {}, top).scale.y = 1.5; mk(new THREE.SphereGeometry(0.05, 8, 6), p.c, 0.13, 0.18, 0, {}, top); mk(new THREE.SphereGeometry(0.035, 8, 6), "#FF4F9A", 0, 0.31, 0, {}, top); } else { const n = p.k === "sprout" ? 2 : 9; for (let k = 0; k < n; k++) { const a = k * 6.28 / n, L = p.k === "sprout" ? 0.14 : 0.26, lf = mk(new THREE.ConeGeometry(p.k === "sprout" ? 0.05 : 0.045, L, 5), k % 2 ? p.c : "#5E8E3A", Math.cos(a) * 0.06, L * 0.45, Math.sin(a) * 0.06, { flatShading: true }, top); lf.userData.a = a; lf.rotation.set(Math.sin(a) * (p.k === "droop" ? 1.5 : 0.6), 0, Math.cos(a) * (p.k === "droop" ? 1.5 : 0.6)); } mk(new THREE.CylinderGeometry(0.015, 0.02, 0.14, 6), "#6D8B3A", 0, 0.05, 0, {}, top); }
            return { p, u, g, w, top, lv: 0, ok: null }; });
        const can = new THREE.Group(); G.add(can); mk(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 14), "#4FA3B8", 0, 0, 0, {}, can); const sp = mk(new THREE.CylinderGeometry(0.018, 0.03, 0.26, 8), "#3F8A9E", -0.19, 0.04, 0, {}, can); sp.rotation.z = -0.95; const jet = mk(new THREE.CylinderGeometry(0.012, 0.016, 1, 6), "#9AD8F0", 0, 0, 0, { transparent: true, opacity: 0.8 });
        const F = finger(rt), st = { i: 0, t: 0, x: P[0].u, tilt: 0, end: 0, poured: false, good: 0, wait: 0 }; let quit = false; out(rt, 0.2, -2.1); const done = lens(rt, () => [0.95, 1.75, c.v - 1.8], [0.95, 1.2, c.v], 46, { from: () => [c.u + st.x + 0.06, 1.75, c.v - 1.8], look: () => [c.u + st.x + 0.06, 1.2, c.v], fov: 52 }); d.pop(S[0].l, 4.2);
        await mode(rt, F, "PUT THE CAN DOWN", (dt, In) => {
            st.t += dt; const q = P[Math.min(3, st.i)]; for (const o of P) if (o.ok != null) { o.k = Math.min(1, (o.k || 0) + dt * 1.6); const s = o.ok ? 1 + Math.sin(o.k * Math.PI) * 0.18 : 1; o.top.scale.set(1, s, 1); if (o.p.k === "droop" && o.ok) o.top.rotation.z = Math.sin(o.k * 9) * 0.06; if (!o.ok) o.top.rotation.x = 0.35 * o.k; }
            if (st.end) return (st.end += dt) > 1.6; if (In.back) { quit = st.i === 0 && !st.poured; st.end = 1; return quit; } st.x += (q.u - st.x) * Math.min(1, dt * 5); st.wait -= dt; const near = Math.abs(q.u - st.x) < 0.05 && st.wait <= 0, held = near && (AUTO.on ? AUTO.on(Object.assign(st, { lv: q.lv, lo: q.p.t[0], hi: q.p.t[1] }), dt) : input.interactHeld || F.down);
            st.tilt += ((held ? 1 : 0) - st.tilt) * Math.min(1, dt * 9); const flow = cl((st.tilt - 0.55) / 0.45, 0, 1); if (flow > 0) { q.lv = Math.min(1.12, q.lv + flow * dt * 0.34); st.poured = true; if ((st.s = (st.s || 0) - dt) < 0) { st.s = 0.09; tone(500 + q.lv * 700, 0.07, "sine", 0.028, 560 + q.lv * 700); } } q.w.scale.y = Math.max(0.001, q.lv * 0.27); q.w.position.y = 0.02 + q.lv * 0.135;
            can.position.set(-(st.x + 0.27), 0.72 - st.tilt * 0.03, -0.02); can.rotation.z = -st.tilt * 0.62; jet.visible = flow > 0.05; if (jet.visible) { const y1 = 0.66, y0 = 0.03 + q.lv * 0.27; jet.position.set(-(st.x + 0.02), (y0 + y1) / 2, -0.1); jet.scale.set(flow, y1 - y0, flow); }
            if (st.poured && !held && st.tilt < 0.2) { const ok = q.lv >= q.p.t[0] - 0.01 && q.lv <= q.p.t[1] + 0.015; q.ok = ok; st.poured = false; if (ok) { st.good++; tone(660, 0.09, "triangle", 0.09); tone(880, 0.14, "triangle", 0.09, 0, 0.08); } else tone(200, 0.18, "triangle", 0.07, 150); d.pop(ok ? pick(["She's pleased. Look at that posture.", "Perfect. They're whispering about you.", "Mm. MM. That's a pour."]) : q.lv > q.p.t[1] ? "That's a SWIM. Sorry. Sorry, sweetheart. Not you." : `${q.p.n} is being polite about it. ${q.p.n} is thirsty.`, 2.3); st.i++; st.wait = 2.0; if (st.i > 3) st.end = 0.001; else setTimeout(() => { if (!rt.disposed && d.playing) d.pop(S[st.i].l, 4.2); }, 2100); }
            hint(st.t < 12 && st.i < 2 ? (touch() ? "Hold to pour, let go between the ribbons" : "Hold to pour. Let go between the ribbons") : ""); return false;
        });
        done(); G.removeFromParent(); if (rt.disposed || quit) return null; out(rt, 0, -0.6); d.st = st; return [0.2, 0.35, 0.6, 0.8, 1][st.good];
    },
};
export const GAMES = { hummus, zipper, optics, socket, buttons, plants };
void SS;
