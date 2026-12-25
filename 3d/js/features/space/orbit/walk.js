// features/space/orbit/walk.js: 🧑‍🚀 outside. The suit shut by hand, the little room that hums down to nothing, the door, and the whole thing under her feet. A line on her belt, an antenna made out of a colander, three bolts,
// one of which leaves. No sound out there but her own breath and whoever is on the radio. Too far = the line hums and she is reeled in like laundry. The night side while she works; the sun comes up when she's done.
import * as THREE from "three";
import { ctx, emit } from "../../../core/ctx.js";
import { input, rumble } from "../../../input.js";
import { Parts } from "../site/parts.js";
import { clamp, door, go, mix, once, press, sky, sm, tall, orbit, phases as PH } from "./ride.js";
import { DAWN, L as W, RIDE } from "./orbit-data.js";
import { ANT, HOOK, HALF, LOCK, OUT, DOCK } from "./station.js";
import { Float } from "./float.js";
import { calm } from "./lens.js";
import { chat, host, leave, release, talking } from "./aboard.js";
import * as Hum from "../after/sound.js";

const V3 = THREE.Vector3, _v = new V3(), _w = new V3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), UPV = new V3(0, 1, 0), ONE = new V3(1, 1, 1), L = W.wk, LEN = 11, N = 16, WORK = [ANT.x + 0.62, ANT.y - 0.78, 0.72], MID = [4.55, 0, 0];
export const BOLT = { green: [0.70, 0.86], speed: [0.40, 0.52, 0.62], catch: 0.8, far: 10 };
/** How good was that? k = where she let go, 0..1.1 */
export const score = k => { const [a, b] = BOLT.green, m = (a + b) / 2; if (k >= a && k <= b) return 1 - 0.15 * Math.abs(k - m) / ((b - a) / 2); const d = k < a ? a - k : k - b; return Math.max(0.15, 0.75 - d * 2.2); };
/** The whole job: three turns and whether she caught it → 0..1 */
export const grade = (q, caught) => Math.round(Math.max(0, Math.min(1, 0.72 * (q.reduce((a, b) => a + b, 0) / Math.max(1, q.length)) + (caught ? 0.28 : 0.06))) * 100) / 100;

/** Outside: she stays off the walls, off the mast, off the wings. */
function keepOut(p, m, v) {
    let hit = false; const push = (nx, ny, nz, d) => { p.x += nx * d; p.y += ny * d; p.z += nz * d; if (v) { const o = v.x * nx + v.y * ny + v.z * nz; if (o < 0) { v.x -= nx * o * 1.35; v.y -= ny * o * 1.35; v.z -= nz * o * 1.35; hit = true; } } };
    { const ex = Math.max(0, Math.abs(p.x) - HALF), d = Math.hypot(p.y, p.z), Rm = OUT + m; if (Math.abs(p.x) < HALF + 0.7 + m && d < Rm && ex < 0.7 + m) { const a = Rm - d, b = HALF + 0.7 + m - Math.abs(p.x); if (a < b && d > 0.01) push(0, p.y / d, p.z / d, a); else push(Math.sign(p.x), 0, 0, b); } }
    { const d = Math.hypot(p.y, p.z), Rm = LOCK.r + 0.15 + m; if (p.x > HALF + 0.6 && p.x < LOCK.x1 - 0.1 && d < Rm && d > LOCK.r - 0.1) push(0, p.y / d, p.z / d, Rm - d); }
    { _v.set(p.x + 8.5 - DOCK.x - 5.05 + 0, 0, 0); const dx = p.x + 8.45, d = Math.hypot(dx, p.y, p.z), Rm = 3.75 + m; if (d < Rm && d > 0.01) push(dx / d, p.y / d, p.z / d, Rm - d); }
    if (Math.abs(p.x + 1.2) < 1.6 + m && Math.abs(p.z) > 2.5 && Math.abs(p.z) < 10.6 && Math.abs(p.y - 0.35) < 0.12 + m) push(0, Math.sign(p.y - 0.35) || 1, 0, 0.12 + m - Math.abs(p.y - 0.35)); return hit;
}
const seeOut = (p, fix) => { const q = _w.copy(p); keepOut(q, 0.25, null); const off = q.distanceToSquared(p) > 1e-4; if (fix && off) p.copy(q); return off; };
/** The line, the bolts, a lamp on the antenna. */
function gear(r) {
    const own = [], S = r.stn, C = new Parts(); C.add(new THREE.CylinderGeometry(0.017, 0.017, 1, 6, 1, true), "#F2B93B", { gloss: 0.3 }); const cg = C.build(); own.push(cg); const line = new THREE.InstancedMesh(cg, S.ext, N - 1); line.frustumCulled = false; line.name = "Space_tether"; S.g.add(line); const pts = Array.from({ length: N }, (_, i) => ({ p: new V3(), q: new V3() })); void pts[0];
    const bolts = [0, 1, 2].map(i => { const B = new Parts(); B.add(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 6), "#D9A441", { gloss: 1 }); B.add(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 10), "#AEB6BD", { y: -0.06, gloss: 1 }); B.add(new THREE.CylinderGeometry(0.095, 0.095, 0.018, 16), "#D8432E", { y: -0.035, gloss: 0.6 }); const g = B.build(); own.push(g); const m = new THREE.Mesh(g, S.ext); m.name = "Space_bolt"; m.frustumCulled = false; const a = 0.55 + (i - 1) * 0.85; m.userData.a = a; seat(m); S.g.add(m); return m; });
    const lg = new THREE.SphereGeometry(0.06, 14, 10), lm = new THREE.MeshBasicMaterial({ color: "#FFB23A", toneMapped: false, fog: false }), lamp = new THREE.Mesh(lg, lm); own.push(lg, lm); lamp.position.set(ANT.x + 0.02, ANT.y + 0.98, 0); lamp.name = "Space_lamp"; S.g.add(lamp); r.trash.push({ dispose() { own.forEach(x => x.dispose()); line.dispose(); } }); return { line, pts, bolts, lamp, tight: [0, 0, 0] };
}
function seat(m) { const a = m.userData.a; m.position.set(ANT.x + Math.sin(a) * 0.20, ANT.y - 0.04, Math.cos(a) * 0.20); m.quaternion.setFromUnitVectors(UPV, _v.set(Math.sin(a), 0.25, Math.cos(a)).normalize()); }
/** A line that weighs nothing: it keeps the way it was going, and it only pulls when it is straight. */
function rope(r, dt, first) {
    const G = r.gear, P = G.pts, a = _v.fromArray(HOOK).clone(), b = _w.set(0, 1.02, -0.14).applyQuaternion(r.her.obj.quaternion).add(r.her.obj.position).clone(), d = a.distanceTo(b), seg = Math.max(d * 1.02, Math.min(LEN, d + 1.4 + 0.25 * d)) / (N - 1); if (first) P.forEach((o, i) => { const u = i / (N - 1); o.p.lerpVectors(a, b, u); o.p.y += Math.sin(u * 9) * 0.10; o.p.z += Math.sin(u * 7 + 1) * 0.14; o.q.copy(o.p); }); const h = Math.min(dt, 0.05), k = Math.exp(-h * 0.9);
    for (const o of P) { _q.set(0, 0, 0, 1); const x = o.p.x + (o.p.x - o.q.x) * k, y = o.p.y + (o.p.y - o.q.y) * k, z = o.p.z + (o.p.z - o.q.z) * k; o.q.copy(o.p); o.p.set(x, y, z); } for (let n = 0; n < 12; n++) { P[0].p.copy(a); P[N - 1].p.copy(b); for (let i = 0; i < N - 1; i++) { const p = P[i].p, q = P[i + 1].p, l = p.distanceTo(q) || 1e-4, e = (l - seg) / l * 0.5 * (l > seg ? 1 : 0.12); const dx = (q.x - p.x) * e, dy = (q.y - p.y) * e, dz = (q.z - p.z) * e; if (i) { p.x += dx; p.y += dy; p.z += dz; } if (i < N - 2) { q.x -= dx; q.y -= dy; q.z -= dz; } } }
    for (let i = 1; i < N - 1; i++) if (P[i].p.x < LOCK.x1 && P[i].p.x > -HALF - 1) { const p = P[i].p, m = Math.hypot(p.y, p.z), Rm = p.x < HALF + 0.5 ? OUT + 0.08 : LOCK.r + 0.2; if (m < Rm && m > 0.01) { p.y *= Rm / m; p.z *= Rm / m; } } const hum = r.taut > 0.3 && !calm() ? 0.03 * Math.min(1, r.taut) : 0; for (let i = 0; i < N - 1; i++) { const p = P[i].p, q = P[i + 1].p; _v.subVectors(q, p); const l = _v.length() || 1e-4; _q.setFromUnitVectors(UPV, _v.multiplyScalar(1 / l)); _w.addVectors(p, q).multiplyScalar(0.5); if (hum) _w.y += hum * Math.sin(r.secs * 90 + i * 2) * Math.sin(i / (N - 1) * Math.PI); _m.compose(_w, _q, ONE.set(1, l * 1.04, 1)); r.gear.line.setMatrixAt(i, _m); } ONE.set(1, 1, 1); r.gear.line.instanceMatrix.needsUpdate = true; return d;
}

// ── the suit, the little room ──
export function toWalk(r) { r.did.lock = 0; go(r, "gloves"); }
PH.gloves = (r, dt, P) => {
    orbit(r, dt); talking(r, dt); host(r, dt, r.fl.c); const F = r.fl, t = tall(); r.floaty += dt; F.hold = F.hold || { p: new V3(2.35, 0, 0.05), yaw: Math.PI / 2 + 0.55, pitch: 0, k: 2 }; F.step(dt, 0, 0); F.put(r.her.obj); r.act.set("catch", 0.7, 8); r.lens.in(r.stn.g); r.lens.shot([3.3, 0.55, t ? 1.05 : 1.0], [2.35, 0.42, 0.0], t ? 58 : 48, 1.9); door(r, ""); if (r.t > 0.8) once(r, "gl0", () => chat(r, ["V", L.suit])); r.gl = r.gl || 0;
    if (r.t > 1.4 && r.gl < 3) { press(r, L.sGlove[r.gl]); if (P.interact) r.lap = (r.lap || 0) + 0.2; if (input.interactHeld) { r.lap = (r.lap || 0) + dt / 0.6; if ((r.zipT = (r.zipT || 0) - dt) < 0) { r.zipT = 0.08; Hum.zip(r.lap); } } r.act.add.Head = [0.16, 0, r.gl === 0 ? -0.2 : r.gl === 1 ? 0.2 : 0]; if ((r.lap || 0) >= 1) { r.lap = 0; r.gl++; Hum.buckle(1); rumble(0.4, 0.4, 80); if (r.gl === 3) { r.suit.out(true); Hum.knock(0.16); r.act.add = {}; r.act.talk(0.6); chat(r, ["L", L.echo], ["V", L.job]); } } }
    if (r.gl >= 3) { press(r, ""); r.lk = (r.lk || 0) + dt; r.stn.doors(sm((r.lk - 0.5) / 1.3)); if (r.lk > 0.5) once(r, "ld0", () => Hum.thunk(0.2)); if (r.lk > 1.5) { F.hold = { p: new V3(...MID), yaw: Math.PI / 2, pitch: 0.02, k: 1.5 }; go(r, "lock"); } }
};
PH.lock = (r, dt) => {
    talking(r, dt); r.floaty += dt; const F = r.fl, t = tall(), s = r.t; F.step(dt, 0, 0); F.put(r.her.obj); r.act.set("float", 0.7, 6); r.lens.in(r.stn.g); r.lens.lead = 0; const inn = F.c.x > 4.0; r.lens.shot(inn ? [3.98, 0.42, t ? 0.20 : 0.42] : [2.9, 0.40, 0.45], [5.2, 0.24, -0.10], t ? 80 : 68, 1.5); if (!r.shutD && r.lens.c.x > 3.86) r.shutD = 0.001;
    if (!r.shutD) { orbit(r, dt); host(r, dt, F.c); return; } r.shutD += dt; const q = r.shutD; r.stn.doors(1 - sm(q / 1.3)); if (q > 1.25) once(r, "lkshut", () => { Hum.thunk(0.35); rumble(0.4, 0.5, 120); });
    // the air goes out, and every sound with it
    r.vac = sm((q - 1.8) / 4.2); if (q > 1.8) once(r, "pump", () => { Hum.whoosh(0.09, 3.6); r.stn.inn.visible = false; r.vayterHid = true; if (r.orbW == null) { const T = RIDE.round, o = Math.floor(r.orb / T) * T + RIDE.dawn; r.orb = o < r.orb ? o + T : o; r.sun.go = 2; r.sun.a = DAWN.up - 0.40; r.sun.side = r.sun.to = 0.62; sky(r); r.orbW = r.orb; } }); if (q > 4.6) once(r, "brw", () => Hum.breath(0.05)); if (q <= 1.8) orbit(r, dt); else sky(r);
    if (q > 6.4) once(r, "od", () => { r.stn.out.visible = true; rumble(0.25, 0.1, 500); r.gear = r.gear || gear(r); r.gear.bolts.forEach(b => { b.visible = true; }); }); r.stn.outer(sm((q - 6.6) / 2.6)); if (q > 8.6) { r.at = "out"; F.hold = null; F.o = r.oOut; F.v.set(0.75, 0.02, 0); F.cy = -Math.PI / 2; F.cp = -0.05; F.idle = 0; r.job0 = r.job0 || { i: 0, stage: "go", q: [], caught: null, k: 0 }; rope(r, 0.016, true); r.act.set("float", 1, 5); go(r, "walk"); r.taut = 0; emit("space:walk", { on: true }); }
};
PH.walk = (r, dt, P) => {
    const F = r.fl, t = tall(), J = r.job0, s = r.t, G = r.gear, S = r.stn; talking(r, dt); r.floaty += dt; r.walkT = (r.walkT || 0) + dt; if (J.wait > 0 && (J.wait -= dt) <= 0) G.bolts[1].visible = true; const dawn = r.jobDone ? (r.out.st.turn < r.sunA ? 3.2 : 1) : 0.22; r.rate = (r.rate || 1) + (dawn - (r.rate || 1)) * Math.min(1, dt * 0.5); r.cityT = 0; orbit(r, dt); document.body.classList.toggle("sp-bare", s < 9 && r.walkT < 12); document.body.classList.toggle("sp-steer", J.stage !== "turn");
    if ((r.brT = (r.brT ?? 2) - dt) < 0) { r.brT = 5.2; Hum.breath(0.034); }
    // the first look: the door goes by, the camera tips down, and there it is
    const mx = s > 4 ? P.moveX || input.moveX || 0 : 0, my = s > 4 ? P.moveY || input.moveY || 0 : 0; if (s < 6.5 && F.idle > 1 && r.walkT < 8) F.cp += (-0.62 - F.cp) * Math.min(1, dt * 0.55); F.look(dt); const turn = J.stage === "turn"; let hit = P.interact; const near = F.c.distanceTo(_v.fromArray(WORK));
    const x = F.c.x, home1 = _v.set(5.9, 0, 0).distanceTo(F.c); let word = ""; if (J.stage === "go" && near < 1.7) word = L.sGrab; else if (J.stage === "fly") word = ""; else if (home1 < 1.5 && s > 14 && J.stage !== "turn") word = L.sIn; press(r, turn ? r.word2 || "" : word); door(r, turn ? "" : L.sBack);
    if (hit && word === L.sGrab) { J.stage = "turn"; J.k = 0; J.st = 0; F.hold = { p: new V3(...WORK), yaw: Math.atan2(ANT.x - WORK[0], -WORK[2]), pitch: 0.06, k: 2.6 }; hit = false; } if (hit && word === L.sIn) { r.reelIn(r, false); return; }
    F.step(dt, turn ? 0 : mx, turn ? 0 : my, hit && !turn); F.put(r.her.obj); const d = rope(r, dt), over = d - LEN; r.taut = clamp((d - LEN + 1.6) / 1.6); if (over > 0) { _v.fromArray(HOOK).sub(F.c).normalize(); F.v.addScaledVector(_v, over * 6 * dt + 0.2 * dt); const o = F.v.dot(_v); if (o < 0) F.v.addScaledVector(_v, -o * Math.min(1, dt * 5)); r.tug = (r.tug || 0) + dt; if ((r.tugR = (r.tugR || 0) - dt) < 0) { r.tugR = 0.3; rumble(0.25, 0.1, 140); } once(r, "taut", () => chat(r, ["V", L.taut])); if (r.tug > 4.5) { r.tug = 0; r.reelIn(r, false, true); return; } } else r.tug = Math.max(0, (r.tug || 0) - dt);
    if (turn) work(r, dt, P); else if (J.stage === "fly") flyoff(r, dt); r.act.set(turn ? "catch" : F.s > 0.8 ? "fly" : J.stage === "fly" ? "catch" : "float", turn ? 0.4 : 1, 6); if (s > 6) once(r, "wk0", () => chat(r, ["L", L.under])); if (s > 13 && !r.jobDone) once(r, "wk1", () => chat(r, ["V", L.rail]));
    G.lamp.material.color.set(r.jobDone ? "#7BE0A0" : turn ? (J.k < BOLT.green[0] ? "#FFB23A" : J.k <= BOLT.green[1] ? "#54F09A" : "#FF6B4A") : Math.sin(r.secs * 4) > 0 ? "#FFB23A" : "#5A3A10"); G.lamp.scale.setScalar(turn && J.k >= BOLT.green[0] && J.k <= BOLT.green[1] ? 1.9 : 1.3); if (r.jobDone) { r.jobDone += dt; const u = sm(r.jobDone / 4); S.ant.rotation.set(0.42 * u + 0.05 * Math.sin(r.secs * 0.6) * u, 0.8 * u, -0.3 * u); if (r.out.st.turn >= r.sunA - 0.10) once(r, "sun", () => chat(r, ["V", L.sun])); if (r.jobDone > 6) Hum.music(true, r.secs, 1); }
    r.lens.in(S.g); r.lens.reach = [0, 0]; r.lens.hand(dt); r.lens.lead = 0; if (turn) { r.lens.reach = [0.4, 0.3]; r.lens.shot([WORK[0] + (t ? 0.62 : 0.85), WORK[1] + 1.12, WORK[2] + (t ? 1.15 : 1.0)], [ANT.x + 0.10, ANT.y - 0.20, 0.12], t ? 62 : 50, 1.5); } else { const [a, b] = F.eye(t); r.lens.shot(a, b, t ? 74 : 62, s < 5 ? 1.5 : 2.6); }
};
/** Turning: hold, and let go when the lamp says so. */
function work(r, dt, P) {
    const J = r.job0, G = r.gear, b = G.bolts[J.i]; J.st += dt; r.fl.hold.yaw = Math.atan2(ANT.x - WORK[0], -WORK[2]); if (J.st > 0.55) once(r, "grab" + J.i, () => Hum.touch(0.4)); if (J.st < 0.9) { r.word2 = ""; return; }
    if (J.i === 1 && J.caught === null) { J.stage = "fly"; J.fv = new V3(0.40, 0.05, 0.42); J.ft = 0; r.fl.hold = null; r.fl.idle = 0; rumble(0.6, 0.4, 120); chat(r, ["L", L.nono], ["V", L.africa]); r.fl.cy = Math.atan2(-0.40, -0.42); r.fl.cp = -0.30; r.word2 = ""; return; }
    r.word2 = L.sTurn; const held = input.interactHeld || (P.interact && !J.auto); if (held) { J.on = true; J.k = Math.min(1.12, J.k + dt * BOLT.speed[J.i] * (1 - 0.25 * J.k)); b.rotateY(-dt * 5.5); if ((J.rt = (J.rt || 0) - dt) < 0) { J.rt = 0.11; Hum.turn(Math.min(1, J.k)); rumble(0.05 + 0.18 * J.k, 0.1, 40); } r.act.add.ForeArmR = [0.18 * Math.sin(J.st * 9), 0]; } else r.act.add.ForeArmR = [0, 0];
    if (J.on && (!held || J.k >= 1.1)) { if (J.k < 0.22) { J.on = false; return; } const q = score(J.k); J.q.push(q); rumble(0.5, 0.5, 90); r.act.add = {}; chat(r, ["V", q > 0.8 ? L.good[J.i % L.good.length] : J.k > BOLT.green[1] ? L.tight : L.loose]); J.i++; J.k = 0; J.on = false; J.st = 0; Hum.touch(0.7); if (J.i >= 3) done(r); }
}
function flyoff(r, dt) {
    const J = r.job0, F = r.fl, b = r.gear.bolts[1]; J.ft += dt; b.position.addScaledVector(J.fv, dt); b.rotateX(dt * 2.2); b.rotateZ(dt * 1.3); _w.set(0, 0.25, 0.45).applyQuaternion(r.her.obj.quaternion).add(F.c); const d = b.position.distanceTo(_w); if (F.idle > 0.8 && J.ft < 9) { _v.copy(b.position).sub(F.c); const cy = Math.atan2(-_v.x, -_v.z); F.cy += Math.atan2(Math.sin(cy - F.cy), Math.cos(cy - F.cy)) * Math.min(1, dt * 1.6); F.cp += (clamp(Math.atan2(_v.y, Math.hypot(_v.x, _v.z)), -1, 1) - F.cp) * Math.min(1, dt * 1.4); }
    if (d < BOLT.catch) { J.caught = true; J.stage = "go"; b.visible = false; Hum.touch(0.6); rumble(0.6, 0.8, 140); chat(r, ["L", L.got], ["V", L.back]); setBack(r); } else if (b.position.distanceTo(_v.fromArray(WORK)) > BOLT.far || J.ft > 28) { J.caught = false; J.stage = "go"; b.visible = false; chat(r, ["L", L.gone], ["V", L.extra]); setBack(r); }
}
const setBack = r => { const b = r.gear.bolts[1]; r.job0.st = 0; seat(b); r.job0.wait = 1.2; };
function done(r) {
    const J = r.job0; J.stage = "done"; r.fl.hold = null; r.fl.v.set(0.12, 0.10, 0.25); r.fl.idle = 0; r.fl.cy = Math.PI * 0.5; r.fl.cp = -0.12; r.jobDone = 0.001; r.sunA = r.out.st.turn + 1; { const T = r.out.st.turn, base = Math.floor(T / 6.2832) * 6.2832; let a = base + 4.17; if (a < T - 0.02) a += 6.2832; r.sunA = a; } const g = grade(J.q, J.caught); r.job = { id: r.jobId || "antenna", grade: g }; r.saw.push("antenna"); emit("space:job", { id: "antenna", grade: g }); chat(r, ["R", L.kvetch], ["V", L.kvetch2], ["V", L.stay]);
}
/** In, hand over hand (his hands). laundry = she went too far */
export function reelIn(r, home, laundry) { if (r.phase !== "walk") return; r.goingHome = !!home; if (r.fl.hold) r.fl.hold = null; press(r, ""); door(r, ""); r.act.add = {}; document.body.classList.remove("sp-steer", "sp-bare"); const c = r.fl.c.clone(), P = [c]; if (c.x < 5.2 || Math.hypot(c.y, c.z) > 2) P.push(new V3(6.9, clamp(c.y * 0.6, -2, 3.2), clamp(c.z * 0.6, -2.5, 2.5))); P.push(new V3(6.3, 0.1, 0)); r.rp = new THREE.CatmullRomCurve3(P, false, "centripetal"); r.rl = Math.max(2.6, r.rp.getLength() / 1.7); r.laundry = laundry; if (laundry) chat(r, ["V", L.laundry]); go(r, "reel"); }
PH.reel = (r, dt) => {
    const F = r.fl, u = clamp(r.t / r.rl), k = sm(u), t = tall(); orbit(r, dt); talking(r, dt); r.floaty += dt; F.c.copy(r.rp.getPointAt(k)); F.yaw += Math.atan2(Math.sin(Math.PI / 2 - F.yaw), Math.cos(Math.PI / 2 - F.yaw)) * Math.min(1, dt * 1.4); F.pitch += ((r.laundry ? 0.9 * Math.sin(r.t * 1.1) : 0.1) - F.pitch) * Math.min(1, dt * 1.5); F.t += dt; F.put(r.her.obj); rope(r, dt); r.taut = 0.5 * (1 - u); r.act.set("float", 1, 5); const [a, b] = F.eye(t); r.lens.in(r.stn.g); r.lens.shot(a, b, t ? 74 : 62, 2); F.cy += Math.atan2(Math.sin(Math.PI / 2 + 0.5 - F.cy), Math.cos(Math.PI / 2 + 0.5 - F.cy)) * Math.min(1, dt * 0.8); F.cp += (-0.05 - F.cp) * Math.min(1, dt);
    if (u >= 1) { if (r.laundry) { r.laundry = false; F.v.set(0.1, 0, 0); F.idle = 0; F.cy = -Math.PI / 2 + 0.4; go(r, "walk"); r.t = 20; return; } r.back = 0; go(r, "comein"); }
};
/** Back in, feet first, and the sounds come back one at a time. */
PH.comein = (r, dt) => {
    talking(r, dt); r.floaty += dt; const F = r.fl, t = tall(), s = r.t; F.hold = F.hold || { p: new V3(...MID), yaw: Math.PI / 2, pitch: 0, k: 1.2 }; F.step(dt, 0, 0); F.put(r.her.obj); r.act.set("float", 0.7, 6); r.lens.in(r.stn.g); r.lens.shot([3.98, 0.42, t ? 0.20 : 0.42], [5.2, 0.24, -0.10], t ? 80 : 68, 1.15); orbit(r, dt); if (s < 4) rope(r, dt); if (s > 3.0) { r.at = r.at === "out" && s > 4.4 ? "lock" : r.at; r.stn.outer(1 - sm((s - 3.0) / 1.5)); } Hum.music(false); if (s > 4.6) once(r, "shutx" + r.nIn, () => { rumble(0.4, 0.5, 120); r.gear.line.visible = false; });
    r.vac = 1 - sm((s - 4.8) / 2.6); if (s > 4.9) once(r, "airin", () => Hum.whoosh(0.09, 2.6)); if (s > 6.6) { r.stn.inn.visible = true; r.stn.doors(sm((s - 7.0) / 1.2)); once(r, "airok", () => { Hum.thunk(0.2); r.suit.out(false); Hum.buckle(0.6); r.at = "room"; }); host(r, dt, F.c); } if (s > 7.6) { F.hold.p.set(2.6, 0, 0); F.hold.yaw = -Math.PI / 2; r.lens.shot([1.0, 0.45, 0.3], [2.7, 0.3, 0], t ? 72 : 60, 1.6); }
    if (s > 10.4) { r.stn.doors(0); r.rate = 1; r.did.lock = 1; r.walk = { secs: Math.round(r.walkT), caught: r.job0 ? r.job0.caught : null }; r.saw.push("walk"); emit("space:walk", { on: false, secs: r.walk.secs }); F.o = r.oIn; release(r); F.cy = Math.PI / 2; F.cp = -0.05; chat(r, ["V", r.jobDone ? L.inJob : L.inNo]); if (r.goingHome) leave(r); else go(r, "room"); }
};
export function wire(r) { r.toWalk = toWalk; r.reelIn = reelIn; r.oIn = r.fl.o; r.oOut = { push: 1.25, drag: 0.16, top: 1.9, kick: 0.9, dist: 3.1, low: -1.35, high: 0.9, keep: keepOut, see: seeOut, thud: k => { Hum.touch(clamp(0.25 + 0.6 * k)); rumble(0.3 * k, 0.4 * k, 80); } }; r.stn.lock.visible = true; }
