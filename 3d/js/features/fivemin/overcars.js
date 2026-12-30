// features/fivemin/overcars.js — OVER THE PARKED CARS: two lines of them, and Lulu runs over the roofs by herself (footrun.js); one steers left and right and jumps. So far only by itself, to put a thumb on it (try.js: &try=run).
// A finger dragged anywhere takes her left and right, and there she stays when it lifts; a tap or a flick upward: she jumps. Stick or arrow keys, and the button or Space. Nothing is held down for long, nothing is kept.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble, fingerPlay } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as FOLK from "./people.js";
import { tone, noise, Particles } from "../interiors/fx.js";
import { nearCarsMesh, setShapeAt, SHAPES } from "../town/carshape.js";
import { Runner, topY } from "./footrun.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** Meters, seconds. lines: where the two lines stand · long: how much street · lens: behind her, above her, field of view (upright, sideways) · drag: one width of the phone is so many meters · tap: at most so many pixels, so many seconds · flick: so many pixels up */
export const OC = { lines: [-1.14, 1.14], long: 235, lens: [[5.6, 3.0, 64], [5.8, 2.3, 46]], drag: 7, tap: [14, 0.3], flick: 34, rules: { speed: 5.8, hop: 3.6, jump: 7.1, most: 8.8, floor: 0.5, pull: 0.45, near: 1.7, aims: true } };
const KINDS = ["minivan", "sedan", "suv", "minivan", "wagon", "sedan", "minivan"], PAINT = ["#C3C8CE", "#7F2B2B", "#2E4057", "#E4E0D6", "#4A5A48", "#B9A37E", "#5B6E86"], GAPS = [0.7, 0.9, 3.2, 0.8, 1.1, 0.7, 3.6, 0.9, 1.2, 0.8, 3.0], TUNE = [0, 4, 7, 9, 7, 4, 2, 5, 9, 11, 9, 5, 4, 7, 12, 11, 9, 7, 5, 2, 0], hz = n => 196 * 2 ** (n / 12);
/** How high a car is, from its trunk to its hood */
const PROFILE = Object.fromEntries(Object.entries(SHAPES).map(([id, s]) => { const van = s.zD < -s.L + 0.2, P = van ? [[-s.L, s.roof - 0.06], [s.zC, s.roof], [s.zB, s.roof], [s.zA, s.belt], [s.L, s.noseY - 0.1]] : [[-s.L, s.tailY - 0.06], [s.zD, s.tailY + 0.04], [s.zC, s.roof], [s.zB, s.roof], [s.zA, s.belt], [s.L, s.noseY - 0.1]]; return [id, k => { const z = -s.L + 2 * s.L * k; let i = 1; while (i < P.length - 1 && P[i][0] < z) i++; const [a, b] = [P[i - 1], P[i]]; return lerp(a[1], b[1], cl((z - a[0]) / (b[0] - a[0]))); }]; }));
let N = null; const C = new THREE.Color();
export const now = () => N;
export const need = () => FOLK.ready("lulu");
/** boxes [x, foot y, z, w, h, d, color, shine], balls ["o", x, y, z, r, color], in one geometry */
function shape(parts) {
    const P = [], M = [], K = [], I = [], m = new THREE.Matrix4(); for (const p of parts) { const o = p[0] === "o", g = o ? new THREE.IcosahedronGeometry(p[4], 1) : new THREE.BoxGeometry(p[3], p[4], p[5]); g.applyMatrix4(o ? m.makeTranslation(p[1], p[2], p[3]) : m.makeTranslation(p[0], p[1] + p[4] / 2, p[2])); C.set(p[o ? 5 : 6]).multiplyScalar(o ? 1 : p[7] || 1); const a = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); M.push(n.getX(i), n.getY(i), n.getZ(i)); K.push(C.r, C.g, C.b); } if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < a.count; i++) I.push(b + i); g.dispose(); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(M, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g;
}
/** Twenty-four meters of a street in Brooklyn: the road, two sidewalks, three houses with stoops on each side, a tree, a lamp */
const TILE = 24;
function block() {
    const L = [[0, -0.3, 0, 11, 0.3, TILE, "#5E6064"]]; for (const s of [-1, 1]) {
        L.push([s * 7.5, -0.2, 0, 4, 0.34, TILE, "#B4AEA4"], [s * 5.55, -0.2, 0, 0.16, 0.36, TILE, "#CFC9BD"]); [["#9A5B49", 7.6], ["#B58A68", 8.6], ["#8C6A5C", 7.2]].forEach(([wall, h], i) => { const z = (i - 1) * 8, q = (i + (s > 0 ? 1 : 0)) % 3; L.push([s * 13, 0, z, 7, h, 7.9, wall], [s * 9.4, h, z, 0.5, 0.35, 7.9, "#D9CFBE"], [s * 8.9, 0.14, z + 2.6, 1.5, 0.9, 1.7, "#A39A8E"], [s * 9.45, 1.05, z + 2.6, 0.12, 2.1, 1, ["#3E5C50", "#6B2F2B", "#2F4560"][q]]); for (const y of [1.6, 4.5]) for (const u of [-2.4, 0.2, 2.6]) if (y > 2 || u < 2) L.push([s * 9.46, y, z + u, 0.1, 1.5, 1.05, (i + y + u) % 2 > 0.9 ? "#F3DDA6" : "#8FA6B5"], [s * 9.4, y - 0.14, z + u, 0.3, 0.14, 1.3, "#D9CFBE"]); });
        L.push([s * 6.3, 0.1, s * 5, 0.28, 2.3, 0.28, "#6B5444"], ["o", s * 6.5, 3.5, s * 5, 1.45, "#6E9650"], ["o", s * 6.9, 4.4, s * 5 + 0.7, 1.05, "#7FA65C"], [s * 6.0, 0.1, -s * 6, 0.12, 4.6, 0.12, "#3F4A46"], [s * 5.6, 4.7, -s * 6, 0.9, 0.12, 0.25, "#3F4A46"]);
    }
    return shape(L);
}
/** o: { free: true (nothing is kept), empty(): she's at the end of the street and has caught her breath } */
export function enter(o = {}) {
    HUD.prompt(""); const low = !gfx.T.shadows, sky = "#BFDDEB", set = makeSet({ light: "day", sky, shadows: !low }), S = set.scene, cam = set.camera, L = FOLK.lulu(); cam.near = 0.2; cam.far = 260; S.fog = new THREE.Fog(sky, 38, 104); if (!low) Object.assign(set.sun.shadow.camera, { left: -11, right: 11, top: 18, bottom: -10 }); const paint = set.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })), still = (g, n = 0) => { const m = n ? new THREE.InstancedMesh(set.own(g), paint, n) : new THREE.Mesh(set.own(g), paint); m.frustumCulled = false; m.receiveShadow = !low; set.add(m); return m; };
    const tiles = still(block(), 6), soft = still(shape([[0, -0.5, 0, 1.7, 0.3, 1.5, "#D8D2E0"], [0.05, -0.2, 0, 1.66, 0.2, 1.46, "#EDE8F0"], [0, -0.33, 0.02, 1.72, 0.05, 1.52, "#8FA3C4"]])); soft.visible = false; const near = nearCarsMesh(low ? 14 : 22, false, { solid: true }); near.frustumCulled = false; near.receiveShadow = near.castShadow = !low; set.add(near, L.obj);
    const cars = []; for (const l of [0, 1]) { let w = l ? 1.4 : -6, i = l * 5; while (w < OC.long) { const id = KINDS[(i * 3 + l) % 7], s = SHAPES[id]; w += s.L; cars.push({ id, x: OC.lines[l] + ((i * 7) % 5 - 2) * 0.03, w, hw: s.W, hl: s.L, y: (k, T) => PROFILE[id](k) - T.dip, dip: 0, dv: 0, color: PAINT[(i * 5 + l * 2) % 7], vx: 0, vw: 0, wall: l ? 1 : -1, n: i }); w += s.L + GAPS[(i * 4 + l * 3) % 11]; i++; } }
    const end = Math.max(...cars.map(c => c.w + c.hl)), road = { x: 0, w: end + 24, hw: 2.4, hl: 25.2, y: 0, vx: 0, vw: 0, rail: true, road: true }; const spot = new THREE.Mesh(set.own(new THREE.CircleGeometry(0.42, 18).rotateX(-Math.PI / 2)), set.own(new THREE.MeshBasicMaterial({ color: "#1c1418", transparent: true, opacity: 0.26, depthWrite: false }))); set.add(spot);
    L.def = { ...L.def, poses: { ...L.def.poses } }; const P = L.def.poses; N = { set, cam, L, tiles, soft, near, cars, road, end, spot, low, fx: new Particles(set), o, t: 0, done: 0, tune: 0, foot: 1, air: 0, miss: 0, dip: 0, nudge: 0, jump: false, min: 9, m: new THREE.Matrix4(), q: new THREE.Quaternion(), s1: new THREE.Vector3(1, 1, 1), p: new THREE.Vector3(), a: new THREE.Vector3() }; L.def.step = { ...(L.def.step || { stride: 0.62, lift: 0.05, bob: 0.012, sway: 0.02, roll: 0.03 }), stride: 1.02, lift: 0.085, bob: 0.02 };
    P.overAir = { ...P.stand, stiff: true, live: S1 => { const k = N ? N.air : 0, q = N ? N.foot : 1, up = cl(k), dn = cl(-k), a = [0.075, 0.30 + 0.10 * up, 0.34, 0, -0.25], b = [-0.075, 0.26 - 0.14 * dn, -0.30 + 0.34 * dn, 0, 0.7 - 0.5 * dn]; S1.turn = [0.10 + 0.10 * dn, 0, 0]; S1.spine = [0.05, 0, 0]; S1.head = [-0.10 - 0.12 * up, 0, 0]; S1.fL = q > 0 ? a : [-b[0], ...b.slice(1)]; S1.fR = q > 0 ? b : [-a[0], ...a.slice(1)]; for (const [s, g] of [["L", 1], ["R", -1]]) S1[s] = { h: [g * (0.46 + 0.05 * dn), 1.16 + 0.24 * dn + 0.06 * up, 0.10 * g * q], e: [g, -0.6, -0.4], g: 0.12 }; } };
    const fly = () => { if (N) N.L.pose("overAir", 0.12); }, tin = (T, v) => { if (T.road) return; T.dv = cl(v * 0.1, 0.2, 0.9); };
    N.run = new Runner({ rules: OC.rules, tops: () => N.now, on: { step: T => { tone(T.road ? 90 : 170 + (T.n % 4) * 22, 0.05, "triangle", 0.06, T.road ? 60 : 120); noise(0.03, 0.05, T.road ? 700 : 1900); }, hop: () => { noise(0.05, 0.03, 1200); fly(); }, jump: () => { tone(300, 0.14, "triangle", 0.08, 620); noise(0.09, 0.05, 1500); rumble(0.1, 0.3, 60); fly(); }, bump: fly, up: () => { tone(110, 0.32, "sine", 0.22, 420); fly(); },
        soft: T => { N.miss++; tone(200, 0.3, "sine", 0.22, 78); noise(0.16, 0.12, 300); rumble(0.4, 0.2, 140); L.pose("crouch", 0.1); N.bed = T; N.bedT = 0; }, land: (T, v, own) => { L.pose("stand", 0.1); N.foot = -N.foot; if (v < 0.5) return; const a = cl(v / 8, 0.35, 1); tone(T.road ? 80 : 128, 0.16, "sine", 0.28 * a, 56); noise(0.07, 0.15 * a, T.road ? 420 : 1300); rumble(cl(v * 0.05), 0.1, 70); tin(T, v); if (!T.road) { tone(hz(TUNE[N.tune % 21]), 0.4, "triangle", own ? 0.15 : 0.06); if (own) tone(hz(TUNE[N.tune % 21]) * 2, 0.3, "sine", 0.06); N.tune++; } for (let i = 0; i < 5; i++) { const q = i / 5 * 6.28; N.fx.emit(N.run.x + Math.cos(q) * 0.25, N.run.y + 0.05, -N.run.w + Math.sin(q) * 0.25, Math.cos(q) * 1.1, 0.5, Math.sin(q) * 1.1 + 0.8, 0.06, 0.4, "#E9E2D6", 2); } } } });
    tops(); N.run.put(cars[1], 0.25); N.cx = N.run.x; N.cy = N.run.y; N.cw = N.run.w; N.off = fingers(); draw(0); lens(1); setState("smOver"); return N;
}
function tops() { const w = N.run ? N.run.w : 0; N.now = N.cars.filter(c => c.w > w - 14 && c.w < w + 32); if (N.end < w + 40) N.now.push(N.road); }
function fingers() {
    const el = document.getElementById("scene"); let D = null; const ok = () => N && !ctx.paused && ctx.state === "smOver", down = e => { if (D || !ok() || e.button > 0) return; D = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, t: e.timeStamp, far: 0 }; try { el.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } }, move = e => { if (!D || D.id !== e.pointerId || !ok()) return; N.nudge += (e.clientX - D.x) * OC.drag / Math.min(innerWidth, innerHeight); D.x = e.clientX; const dx = e.clientX - D.x0, dy = e.clientY - D.y0; D.far = Math.max(D.far, Math.hypot(dx, dy)); if (!D.up && dy < -OC.flick && -dy > Math.abs(dx)) { D.up = true; N.jump = true; } }, up = e => { if (!D || D.id !== e.pointerId) return; if (ok() && !D.up && D.far < OC.tap[0] && (e.timeStamp - D.t) / 1000 < OC.tap[1]) N.jump = true; D = null; }, lost = e => { if (D && D.id === e.pointerId) D = null; };
    const all = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", lost]]; for (const [n, f] of all) el.addEventListener(n, f); return () => { for (const [n, f] of all) el.removeEventListener(n, f); };
}
function draw(dt) {
    const { near, tiles, m, q, s1, p, run: r } = N; for (const c of N.cars) { c.dv -= (160 * c.dip + 9 * c.dv) * dt; c.dip = cl(c.dip + c.dv * dt, -0.05, 0.1); }          // (its springs)
    const L = N.cars.filter(c => c.w > r.w - 10 && c.w < r.w + 96).sort((a, b) => Math.abs(a.w - r.w) - Math.abs(b.w - r.w)).slice(0, near.instanceMatrix.count); q.setFromAxisAngle(p.set(0, 1, 0), Math.PI); L.forEach((c, i) => { near.setMatrixAt(i, m.compose(p.set(c.x, -c.dip, -c.w), q, s1)); near.setColorAt(i, C.set(c.color)); setShapeAt(near, i, c.id); }); near.count = L.length; near.instanceMatrix.needsUpdate = near.instanceColor.needsUpdate = near.geometry.attributes.ishape.needsUpdate = true;
    const t0 = Math.floor((r.w - 14) / TILE); for (let i = 0; i < 6; i++) tiles.setMatrixAt(i, m.makeTranslation(0, 0, -(t0 + i + 0.5) * TILE)); tiles.instanceMatrix.needsUpdate = true;
}
function lens(dt) {
    const r = N.run, wide = innerWidth > innerHeight, [back, up, fov] = OC.lens[+wide], f = k => 1 - Math.exp(-dt * k), c = N.cam, e = N.done ? cl(N.done / 1.5) : 0; if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } N.cx += (r.x * 0.75 - N.cx) * f(5); const low = r.sitting || (r.flying || !r.on) && r.y < 1.1 && !N.done; N.cy += ((low ? 1.75 : r.y) - N.cy) * f(r.on ? 4 : low ? 6 : 2); N.dip += ((low ? 1 : 0) - N.dip) * f(low ? 8 : 4);          // (between two cars: from higher up, or the last one would be in the way)
    N.cw += (r.w - N.cw) * f(14); c.position.set(N.cx, N.cy + lerp(up, 1.9, e), -N.cw + lerp(back, 4.2, e) - N.dip * 1.7); c.lookAt(N.a.set(N.cx, N.cy + 0.8 - N.dip * 2.6, -N.cw - 6)); N.min = Math.min(N.min, N.L.B.head.getWorldPosition(N.a).distanceTo(c.position) - 0.24);
    const s = N.set.sun; s.target.position.set(r.x, 0, -r.w - 6); s.position.copy(s.target.position).add(N.p.set(-9, 20, 9)); s.target.updateMatrixWorld();
}
registerState("smOver", {
    hud: true, touch: false, pausable: true, world: false, driving: false,
    enter() { if (!N) return; fingerPlay(true); document.body.classList.add("lulu-interior"); A.updateEngine(0, 0, 0, 0, false, false); N.set.show(); },
    exit() { if (!N) return; fingerPlay(false); document.body.classList.remove("lulu-interior"); const n = N; N = null; n.off(); n.L.free(); const g = n.near.geometry; for (const k of Object.keys(g.attributes)) if (k !== "ishape") g.deleteAttribute(k); g.dispose(); n.near.dispose(); n.near.removeFromParent(); n.set.dispose(); ctx.view = null; },
    update(dt, P) {
        if (!N) return; dt = Math.min(dt, 0.05); N.t += dt; const r = N.run, jump = N.jump || !!(P && input.device !== "touch" && (P.confirm || P.interact || P.jump || P.up)), nudge = N.nudge, steer = Math.abs(input.moveX) > 0.12 ? input.moveX : 0; N.jump = false; N.nudge = 0; tops();
        if (!N.done) { const out = r.w > N.end + 0.5; r.update(dt, { steer, nudge, jump: jump && !out }); if (out && r.on === N.road) { r.speed = Math.max(0, r.speed - dt * 5); if (r.speed < 0.1) N.done = 1e-6; } } else { N.done += dt; if (N.done > 2.2 && N.o.empty) { const f = N.o.empty; N.o.empty = null; f(); } }
        const o = N.L.obj; o.position.set(r.x, r.y, -r.w); const a = N.done ? 0.35 : Math.PI - cl(r.vx / 9, -0.6, 0.6); o.rotation.y += Math.atan2(Math.sin(a - o.rotation.y), Math.cos(a - o.rotation.y)) * (1 - Math.exp(-dt * (N.done ? 5 : 12))); N.air = cl(r.vy / 6, -1, 1); N.L.update(dt, { walk: r.sitting || r.air || N.done ? 0 : r.speed * r.slow, mood: r.sitting ? "gasp" : N.done ? "laugh" : "calm" });
        const T = r.under(r.x, r.w, r.y + 0.1), y = T ? topY(T, r.w) : 0; N.spot.position.set(r.x, y + 0.03, -r.w); N.spot.scale.setScalar(1 / (1 + (r.y - y) * 0.4)); if (N.bed) { N.bedT += dt; const b = N.bed; N.soft.visible = true; N.soft.position.set(b.x, b.y - 0.12 * Math.sin(cl(N.bedT / 0.42) * Math.PI), -b.w); if (b.w < r.w - 8) { N.bed = null; N.soft.visible = false; } }
        draw(dt); lens(dt); N.fx.update(dt);
    },
});
