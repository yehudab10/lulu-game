// features/bossnap/play.js — 💤 THE SCENE: he's asleep in the big chair; she wheels him to the head of the table, sits down behind him, a lampshade on her head and her arms in his sleeves. Two hands on
// springs (a finger takes hold of one, a stick each on a controller) shake, sign, lift the coffee, clap; ✋ makes the whole man nod, and coughs when he snores. Then the elevator, standing up. Everything
// happens in corporate's own room; its people are borrowed and put back.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { input } from "../../input.js";
import { film } from "../interiors/film.js";
import { canvasPlane, tone, noise } from "../interiors/fx.js";
import { Kit, disposeObj } from "../decor/props.js";
import { AT, SEAT_Y } from "../corporate/room.js";
import { BOSS, L } from "./words.js";
import * as R from "./rules.js";
import * as DUO from "./duo.js";
import * as CARRY from "./carry.js";

const pick = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const HEAD = AT.meetHead;
const PX = HEAD.x + 0.56, DOWN = new THREE.Vector3(0, -1, 0), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
/** (u right, v up) of the picture, on the glass in front of him → the world. */
export const at = (u, v, out = new THREE.Vector3()) => out.set(PX, v, HEAD.z - u);
export const REST = { A: [-0.3, 0.84], B: [0.3, 0.84] };
/** The scene that's on (one at a time): hands A (the left of the picture = his right) and B, the task, what the room thinks. force: tests. */
export const N = { rt: null, co: "", boss: null, on: false, mode: "", A: null, B: null, task: null, doubt: 0, snoreT: 8, snore: 0, bob: 0, bobs: 0, a: { a: 0, w: 0, gust: 0 }, force: {}, sig: [], prepare };
const people = () => ctx.corp.debug.ST.people;

// ── him, asleep ──
function lids(p) {
    const B = p.limbs.Body, b = B.userData.basePos, k = p.piv ? p.piv.Arm_R.y / 1.3 : p.limbs.Arm_R.userData.basePos.y / 1.3, K = new Kit(); for (const s of [-1, 1]) { K.ball(0.05, "#F7C6A2", s * 0.07, 1.562, 0.166, { sx: 0.92, sy: 1.02, sz: 0.62 }, 12); for (let i = -2; i < 3; i++) K.box(0.016, 0.007, 0.008, "#4E342E", s * 0.07 + i * 0.014, 1.543 + i * i * 0.0022, 0.197, { rz: i * 0.2 }); }
    const o = K.build("Lids"); o.scale.setScalar(k); o.position.set(-b.x, -b.y, -b.z); B.add(o); return () => { o.removeFromParent(); disposeObj(o); };
}
export const SHADE = () => { const K = new Kit(); K.cyl(0.2, 0.36, 0.36, "#FFE9B0", 0, 0, 0, {}, 22); K.cyl(0.362, 0.362, 0.025, "#C9A227", 0, -0.17, 0, {}, 22); K.cyl(0.202, 0.202, 0.025, "#C9A227", 0, 0.17, 0, {}, 22); K.ball(0.03, "#C9A227", 0, 0.21, 0); return K.build("Lampshade"); };
const snoreSound = () => { tone(74, 0.7, "sawtooth", 0.09, 112); noise(0.6, 0.05, 300); tone(150, 0.45, "sine", 0.05, 90, 0.8); };
/** The big chair, on its wheels. */
export const CHAIR = () => { const K = new Kit(); K.box(0.52, 0.08, 0.5, "#263238", 0, 0.43, 0); K.box(0.52, 0.62, 0.08, "#263238", 0, 0.82, -0.28); K.cyl(0.04, 0.04, 0.3, "#90A4AE", 0, 0.26, 0); for (let i = 0; i < 5; i++) { const a = i * 1.257; K.box(0.26, 0.04, 0.05, "#90A4AE", Math.cos(a) * 0.13, 0.1, Math.sin(a) * 0.13, { ry: -a }); K.ball(0.035, "#212121", Math.cos(a) * 0.26, 0.04, Math.sin(a) * 0.26); } return K.build("Nap", { shadow: true }); };
/** The three from the big meeting, in their places. */
export const guests = (rt, B) => B.guests.map(([name, key, colors], j) => { const s = [[-5.2, 5.5, Math.PI + 0.7], [-5.2, 3.4, -0.7], [-6.5, 3.3, 0.35]][j], stands = j === 2, q = rt.person("nap" + j, key, { x: s[0], z: s[1], ry: s[2] }, { name, colors, pose: { sit: !stands }, faceLulu: false, collide: false, y: SEAT_Y }); q.home = { x: s[0], z: s[1], ry: s[2] }; return q; });
/** Whoever sat in the meeting room goes and stands somewhere else. → what puts them back */
export function clear(st, A) { const off = []; for (const q of Object.values(people())) { if (q === st) continue; const o = q.rec.p.obj; if (o.visible && ((o.position.z > 2.2 && o.position.x < -0.8) || q === A)) { const busy = q.busy; q.busy = true; o.visible = false; off.push(() => { q.busy = q === A ? false : busy; o.visible = true; q.cur = null; }); } } return off; }
/** She walks in, and there he is. Whoever has been wringing their hands stands beside him. */
export function prepare(rt, co) {
    const P = people(), st = P.boss, B = BOSS[co]; if (!st || !st.rec) return; Object.assign(N, { rt, co, boss: st, on: false, mode: "chair", task: null, doubt: 0, snoreT: 8, snore: 0, bob: 0, bobs: 0, sig: [], cup: null }); st.busy = true;
    const o = st.rec.p.obj, C = AT.corner; o.visible = true; o.position.set(C.x, SEAT_Y, C.z); o.rotation.set(0, C.ry, 0); st.rec.pose = { sit: true }; st.rec.p.idleRole = "sleep"; if (st.hot) st.hot.enabled = () => false; N.lids = lids(st.rec.p); rt.own({ dispose: N.lids });
    const old = st.rec.post; st.rec.post = (p, dt, t) => { if (st.busy && N.rt === rt) sleeping(p, dt || 0.016, t); else if (old) old(p, dt, t); };
    // (the chair by the desk is his: nobody sits down on him)
    for (const id of ["file", "bigchair"]) { const h = rt.hots.find(q => q.id === id); if (h) { const en = h.enabled; h.enabled = q => !(N.rt === rt && N.mode) && (!en || en(q)); } }
    const key = Object.keys(P).find(k => P[k].def.name === B.aide), A = N.aide = key ? P[key] : null; if (A) { A.busy = true; const a = A.rec.p.obj; a.visible = true; a.position.set(2.75, 0, 3.7); a.rotation.y = 2.4; A.rec.pose = {}; if (A.hot) A.hot.enabled = () => false; rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { if (!rt.disposed && N.mode === "chair" && !rt.busy) rt.bubble(pick(L.door), a, 3.6, { hold: true }); } }); }
    rt.every(5, 8, q => { if (N.rt === q && N.mode === "chair" && !q.busy) { snoreSound(); q.bubble(L.snore, o, 1.6); } }, { first: 3, mine: true });
}
export const reach = (p, left, to) => { const n = p.limbs[left ? "Arm_L" : "Arm_R"]; if (!n) return; p.obj.updateWorldMatrix(true, false); _v.copy(to); p.obj.worldToLocal(_v).sub(n.position); if (_v.lengthSq() < 1e-4) return; n.quaternion.copy(_q.setFromUnitVectors(DOWN, _v.normalize())).multiply(n.userData.base); };
/** After the room has posed him: the sleep, the nod, and whatever her hands are doing in his sleeves. */
function sleeping(p, dt, t) {
    if (N.on && DUO.D.on) follow(dt); const B = p.limbs.Body; N.bob = Math.max(0, N.bob - dt * 3.2); const b = Math.sin(Math.min(1, 1 - N.bob) * Math.PI) * (N.bob > 0 ? 1 : 0), deep = N.mode === "chair" ? 0.3 : 0.1; if (B && N.mode !== "lift") B.rotateX(deep + Math.sin(t * 1.5) * 0.035 + b * 0.42 + (N.snore > 0 ? Math.sin(t * 30) * 0.012 : 0));
    if (N.mode === "seen") { if (N.seen) N.seen(p, dt); return; }
    if (N.mode === "out") airborne(p, dt);
    if (N.mode === "table") { if (DUO.isRole("arms")) drive(dt); else mirror(dt); reach(p, false, at(N.A.u, N.A.v, _w)); reach(p, true, at(N.B.u, N.B.v, _w)); if (N.cup) { const h = N.cup.held ? N.B : null; if (h) N.cup.o.position.copy(at(h.u - 0.02, h.v - 0.03, _w)).setX(PX + 0.05); } if (N.pen) N.pen.position.copy(at(N.A.u, N.A.v, _w)).setX(PX + 0.04); }
    if (N.shade && N.rt) { const d = DUO.D.on, l = N.rt.lulu.obj.position, a = d && DUO.near(d.uid, d.co), O = a ? { x: a[2] / 100, z: a[3] / 100 } : null, S = !d || d.role === "arms" ? l : O, V = d ? (d.role === "voice" ? l : O) : null;
        N.shade.visible = !!S && N.mode !== "" && N.mode !== "chair"; if (S) N.shade.position.set(S.x, 1.66, S.z); N.shade.rotation.z = Math.sin(t * 1.3) * 0.02; if (N.plant) { N.plant.visible = !!V && N.shade.visible; if (V) N.plant.position.set(V.x, 1.62, V.z); N.plant.rotation.z = Math.sin(t * 1.1) * 0.05; } }
}
/** Out of the door, four corners of a chair in the air (carry.js). */
function airborne(p, dt) { const s = CARRY.C.s, q = (s && s.pose) || CARRY.pathAt(0), up = s && s.n ? 0.14 : 0, t = s ? s.tip.x * 0.16 : 0, e = 1 - Math.exp(-dt * 8); N.up = (N.up || 0) + (up - (N.up || 0)) * e; N.tip = (N.tip || 0) + (t - (N.tip || 0)) * e; for (const [o, y] of [[p.obj, SEAT_Y], [N.seat, 0]]) { o.position.set(q.x, y + N.up, q.z); o.rotation.set(0, q.h, N.tip); } }
// ── 👯 the other one's half of it (duo.js): what comes over is played here as it is there ──
function follow(dt) {
    DUO.tick(N, dt); const d = DUO.D.on, q = DUO.theirs(); if (!q || !d || d.gone) return;
    if (d.role === "arms") { if (q.coughs !== N.c0) { N.c0 = q.coughs; cough(); } if (q.nods !== N.n0) { const n = q.nods - (N.n0 | 0); N.n0 = q.nods; if (N.task && N.task.kind === "nod") { N.bob = 1; N.bobs += Math.max(1, Math.min(3, n)); tone(120, 0.08, "sine", 0.09, 90); } } }
    else { N.doubt = q.doubt; if (q.snores !== N.s0) { N.s0 = q.snores; N.snore = R.T.snore.tell; snoreSound(); if (N.mouth) N.rt.bubble(L.snore, N.mouth, 1.7, { hold: true }); } }
}
/** The voice's screen: his arms are where her friend has them. */
function mirror(dt) { const q = DUO.theirs(), e = 1 - Math.exp(-dt * 12); if (!q) return; for (const [k, a] of [["A", q.A], ["B", q.B]]) { const h = N[k]; h.u += (a[0] - h.u) * e; h.v += (a[1] - h.v) * e; h.speed = 0; } if (N.cup) { const held = q.kind === "coffee" && q.i > 0; if (N.cup.held && !held) N.cup.o.position.copy(N.cup.home); N.cup.held = held; } if (q.kind === "sign" && q.i > 0 && N.sig.length < 90) { const l = N.sig[N.sig.length - 1]; if (!l || Math.hypot(l[0] - N.A.u, l[1] - N.A.v) > 0.03) { N.sig.push([N.A.u, N.A.v]); if (N.paper && N.sig.length % 4 === 0) N.paper.redraw(); } } }
function cough() { if (!(N.snore > 0)) return; N.snore = 0; noise(0.16, 0.16, 900); tone(190, 0.16, "sawtooth", 0.08, 120); if (N.guests) say(L.cough, 1.6); }
/** Both have to be here before it goes on (whoever is alone doesn't wait). */
async function meet(rt) { const d = DUO.D.on; if (!d || d.gone || rt.disposed) return; d.step++; await rt.runMode({ update: () => { const q = DUO.theirs(); return DUO.both() || (q && q.step >= d.step); } }); }
// ── her hands ──
const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -PX);
function uv(e) { v2.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(v2, N.rt.set.camera); return ray.ray.intersectPlane(plane, _v) ? [HEAD.z - _v.z, _v.y] : null; }
function drive(dt) {
    const T = N.task, one = T && T.arm, a = Math.hypot(input.moveX || 0, input.moveY || 0) > 0.12, b = Math.hypot(input.lookX || 0, input.lookY || 0) > 0.12;
    const go = (k, x, y) => { const h = N[k], r = REST[k]; h.u0 = r[0] + x * 0.62; h.v0 = r[1] + 0.12 - y * 0.55; h.stick = true; }; if (a && !N.fingers.size) go(one || "A", input.moveX, input.moveY); if (b && !N.fingers.size) go(one === "B" && a ? "A" : "B", input.lookX, input.lookY);
    for (const k of ["A", "B"]) { const h = N[k], held = [...N.fingers.values()].includes(k); if (!held && !h.stick) { h.u0 = REST[k][0]; h.v0 = REST[k][1]; } h.stick = false; h.speed = R.arm(h, cl(h.u0, -0.85, 0.85), cl(h.v0, 0.8, 1.55), dt); }
}
function fingers() {
    N.fingers = new Map(); const down = e => { if (ctx.dialogOpen || N.mode !== "table" || (e.target && e.target.closest && e.target.closest("button"))) return; const q = uv(e); if (!q) return; const T = N.task, d = k => Math.hypot(N[k].u - q[0], N[k].v - q[1]), k = T && T.arm && !N.fingers.size ? T.arm : d("A") < d("B") ? "A" : "B"; if ([...N.fingers.values()].includes(k)) return; N.fingers.set(e.pointerId, k); [N[k].u0, N[k].v0] = q; e.preventDefault(); e.stopPropagation(); };
    const move = e => { const k = N.fingers.get(e.pointerId); if (!k) return; const q = uv(e); if (q) [N[k].u0, N[k].v0] = q; e.stopPropagation(); }, up = e => { N.fingers.delete(e.pointerId); };
    const E = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of E) addEventListener(n, f, true); return () => { for (const [n, f] of E) removeEventListener(n, f, true); N.fingers.clear(); };
}
// ── one thing to do with them ──
const SIGN = [[-0.34, 0.86], [-0.22, 0.95], [-0.12, 0.85], [0.0, 0.96], [0.12, 0.86], [0.24, 0.92]];
const TASK = {
    shake: { arm: "A", at: [[-0.5, 1.05]], hold: 0.8 }, coffee: { arm: "B", at: [[0.42, 0.88], [0.05, 1.27], [0.42, 0.9]], hold: 0.35 }, sign: { arm: "A", at: SIGN, hold: 0 }, clap: { arm: "", hold: 0 }, nod: { arm: "", hold: 0 },
};
async function task(rt, kind) {
    const D = TASK[kind], ring = N.ring, G = N.guests; await meet(rt); if (rt.disposed || caught()) return; const du = DUO.D.on, voice = du && !du.gone && du.role === "voice", n1 = du ? du.done + 1 : 0; const T = N.task = { kind, arm: D.arm, i: 0, h: 0, t: 0, n: 0, apart: true, over: 0, wait: 0 }; N.bobs = 0;
    const g = kind === "shake" ? G[0] : null; if (g) { g.pose = {}; g.p.obj.position.set(-5.02, 0, 5.34); g.p.obj.rotation.y = -2.4; tone(500, 0.05, "square", 0.04); }
    if (kind === "sign") N.pen.visible = true; if (ctx.G) ctx.G.hint = voice && kind !== "nod" ? L.duo.hold : L.task[kind];
    await rt.runMode({
        up: "ENOUGH", prompt: () => (N.snore > 0 && DUO.isRole("voice") ? L.task.snore : T.over ? "" : kind === "nod" && DUO.isRole("voice") ? "Nod" : ""),
        update(r, dt, P) {
            T.t += dt; if (g) g.p.hand = { x: PX + 0.06, y: 1.05, z: HEAD.z + 0.53, w: Math.min(1, T.t * 2) * (T.over ? Math.max(0, 1 - T.over) : 1), lean: 0.12 };
            // (the voice's screen: coughing and nodding are hers; the rest she watches)
            const q = DUO.theirs(); if (voice && !DUO.both()) {
                if (P.interact) { if (N.snore > 0) { du.coughs++; cough(); } else if (kind === "nod" && N.bob < 0.35) { du.nods++; N.bob = 1; N.bobs++; tone(120, 0.08, "sine", 0.09, 90); } } if (N.snore > 0) N.snore -= dt;
                if (q) T.i = q.i; if (D.at && !T.over) { const [u, v] = D.at[Math.min(T.i, D.at.length - 1)]; ring.visible = true; at(u, v, ring.position).x += 0.1; } if (q && q.done >= n1 && !T.over) { T.over = 0.001; tone(660, 0.1, "triangle", 0.08); } if (T.over) { ring.visible = false; return (T.over += dt) > 0.7; } return false;
            }
            // he snores, whatever she's doing
            if (N.snore > 0) { if (P.interact && DUO.isRole("voice")) { cough(); P.interact = false; } else if ((N.snore -= dt) <= 0) { N.snore = 0; wonder(L.heard); } }
            else if (!T.over && kind !== "nod" && (N.snoreT -= dt) <= 0) { N.snoreT = R.between(...R.T.snore.every, Math.random()); N.snore = R.T.snore.tell + (du && !du.gone ? 1 : 0); N.snores = (N.snores | 0) + 1; snoreSound(); r.bubble(L.snore, N.mouth, 1.7, { hold: true }); }
            if (T.over) { ring.visible = false; return (T.over += dt) > 0.7 && !(N.snore > 0); }
            let ok = false; const h = D.arm && N[D.arm];
            if (D.at) { const [u, v] = D.at[T.i], d = Math.hypot(h.u - u, h.v - v); ring.visible = true; at(u, v, ring.position).x += 0.1; ring.scale.setScalar(1 + Math.sin(T.t * 6) * 0.08 - T.h * 0.4);
                if (kind === "coffee" && T.i > 0 && h.speed > R.T.spill && T.t - (T.spilt || -9) > 2) { T.spilt = T.t; r.burst(at(h.u, h.v), ["#4E342E", "#795548"], 16, 2.4, 0.04); noise(0.2, 0.1, 2200); const q = G[1]; r.bubble(pick(L.spill), q.p.obj, 2.4, { hold: true }); if (q.p.act) q.p.act("flinch"); if ((T.spills = (T.spills | 0) + 1) > 1) N.doubt++; }
                if (d < R.T.near) { if ((T.h += dt) >= D.hold) { T.h = 0; if (kind === "coffee") { if (T.i === 0) { N.cup.held = true; tone(1500, 0.04, "sine", 0.06); } if (T.i === 1) { tone(320, 0.35, "sine", 0.07, 200); noise(0.3, 0.05, 900); } if (T.i === 2) { N.cup.held = false; N.cup.o.position.copy(N.cup.home); } } if (kind === "sign") tone(700 + T.i * 40, 0.03, "sawtooth", 0.02); if (++T.i >= D.at.length) ok = true; } } else T.h = Math.max(0, T.h - dt);
                if (kind === "sign" && T.i > 0) { const s = N.sig, l = s[s.length - 1]; if (s.length < 90 && (!l || Math.hypot(l[0] - h.u, l[1] - h.v) > 0.02)) { s.push([+h.u.toFixed(2), +h.v.toFixed(2)]); if (s.length % 4 === 0) N.paper.redraw(); } } }
            else if (kind === "clap") { const d = Math.hypot(N.A.u - N.B.u, N.A.v - N.B.v); ring.visible = true; at((N.A.u + N.B.u) / 2, (N.A.v + N.B.v) / 2 + 0.16, ring.position).x += 0.1; if (T.apart && d < 0.2) { T.apart = false; T.n++; noise(0.05, 0.22, 1700); for (const q of G) if (T.n === 2 && q.p.act) q.p.act("clap", 1.6); } if (d > 0.36) T.apart = true; ok = T.n >= 3; }
            else { ring.visible = false; if (P.interact && DUO.isRole("voice") && N.bob < 0.35) { N.bob = 1; N.bobs++; tone(120, 0.08, "sine", 0.09, 90); } ok = N.bobs >= 3; }
            if (ok) { T.over = 0.001; for (const [f, w] of [[660, 0], [880, 0.08]]) tone(f, 0.1, "triangle", 0.08, 0, w); say(L.ok[kind], 2.2); }
            else if (T.t > R.T.late * (kind === "sign" || kind === "coffee" ? 1.5 : 1) || (P.back && T.t > 1)) { T.over = 0.001; T.late = true; if (kind === "coffee" && N.cup.held) { N.cup.held = false; N.cup.o.position.copy(N.cup.home); } N.doubt++; const q = pick(G); r.bubble(L.late[kind], q.p.obj, 2.6, { hold: true }); }
            return false;
        },
    });
    if (du) du.done = n1; N.task = null; ring.visible = false; if (kind === "sign") N.pen.visible = false; if (g) { g.p.hand = null; g.pose = { sit: true }; g.p.obj.position.set(g.home.x, SEAT_Y, g.home.z); g.p.obj.rotation.y = g.home.ry; } if (ctx.G && (ctx.G.hint === L.task[kind] || ctx.G.hint === L.duo.hold)) ctx.G.hint = ""; if (!rt.disposed) await rt.wait(0.5);
}
let turn = 0;
const say = (list, s) => { const q = N.guests[turn++ % N.guests.length]; N.rt.bubble(pick(list), q.p.obj, s, { hold: true }); if (q.p.act) q.p.act(pick(["gab", "nod", "clap"])); };
function wonder(list) { N.doubt++; const q = pick(N.guests); N.rt.bubble(N.doubt >= 3 ? pick(L.doubt) : pick(list), q.p.obj, 2.4, { hold: true }); tone(260, 0.2, "sine", 0.06, 200); }
const caught = () => R.verdict(N.doubt) === "caught";

/** The whole of it. o: { S, finish(co, how, picks, dinner) } → how it went, or "" (she was never here) */
export async function play(rt, co, { S, finish, duo = null }) {
    const B = BOSS[co], st = N.boss, p = st.rec.p, A = N.aide, aide = l => rt.say(B.aide, l, { emoji: "😰", color: "#5D4037", person: A && A.rec.p }), F = film(rt), junk = new THREE.Group(), geos = [], again = (S.co[co] || {}).n > 0, off = []; let how = "", picks = [], dinner = false, L0 = null;
    const make = K => { const o = K.build("Nap", { shadow: true }); geos.push(o); junk.add(o); return o; };
    F.to({ pos: [4.0, 1.75, 2.75], look: [4.05, 1.02, 5.6], fov: 46, up: { pos: [3.9, 1.7, 2.9], look: [4.15, 1.05, 5.6], fov: 62 } });
    // (she stood wherever she had pressed ✋, right at the lens as often as not: her hair hid the man who is falling asleep)
    { const o = rt.lulu.obj; if (o.position.z < 4.5) { o.position.x = 3.0; o.position.z = 4.9; rt.vel.set(0, 0, 0); } o.rotation.y = Math.atan2(4.1 - o.position.x, 5.6 - o.position.z); }
    try {
        if (duo) { const d = DUO.begin(duo.role, duo.uid, co); Object.assign(N, { on: true, c0: 0, n0: 0, s0: 0, snores: 0 }); if (d.role === "voice") { for (const q of rt.hots) if (q.id === "bossnap") q.enabled = () => false; } }
        else if (!again) { await rt.say(B.name, B.last, { emoji: "😪", color: "#37474F", person: p }); rt.bubble(L.after, p.obj, 1.8, { hold: true }); snoreSound(); await aide(L.asleep()); } else await aide(pick(L.again));
        if (!duo) await aide(B.big); { const w = ctx.weave && ctx.weave.aside ? ctx.weave.aside("aide") : ""; if (w && !duo) await aide(w); } if (!duo) for (let tried = false; ;) { const i = await rt.choose(B.aide, L.ask, [L.yes].concat(tried ? [] : [L.wake], DUO.friends().length && !DUO.asked(co) ? [L.duo.ask] : [], L.no), { emoji: "😰", color: "#5D4037", person: A && A.rec.p }); if (i === 0) break; if (DUO.friends().length && !DUO.asked(co) && i === (tried ? 1 : 2)) { if (DUO.offer()) await aide(L.duo.asked); return ""; } if (!tried && i === 1) { tried = true; snoreSound(); await aide(pick(L.woke)); continue; } return ""; }
        if (rt.disposed) return ""; await aide(duo && duo.role === "voice" ? L.duo.plant : L.lamp); await meet(rt); rt.data.napOver = true; rt.lock = true; N.on = true; rt.add(junk);
        // the chair goes for a ride
        const me = rt.lulu.obj; L0 = { x: me.position.x, z: me.position.z, ry: me.rotation.y }; N.shade = SHADE(); geos.push(N.shade); junk.add(N.shade); if (duo) { N.plant = PLANT(); geos.push(N.plant); junk.add(N.plant); } const back = duo && duo.role === "voice" ? 1.5 : 0.72;
        const seat = N.seat = CHAIR(); geos.push(seat); junk.add(seat);
        N.mode = "ride"; const path = [[4.0, 4.0], [1.75, 3.2], [1.75, 1.5], [-0.4, 1.35], [-1.75, 1.6], [-1.75, 3.0]]; let i = 0, x = path[0][0], z = path[0][1], h = Math.PI, v = 0;
        F.to({ pos: [-0.4, 2.0, -2.0], look: () => [x, 0.9, z], fov: 48, up: { pos: [-0.4, 2.1, -2.2], look: () => [x, 0.95, z], fov: 62 } }, { k: 3, cut: true });
        await rt.runMode({ update: (r, dt) => { const [tx, tz] = path[Math.min(i, path.length - 1)], dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz); v += (2.6 - v) * Math.min(1, dt * 2); if (l < 0.12) { if (++i >= path.length) return true; if (i > 1) { noise(0.08, 0.12, 400); N.bob = Math.max(N.bob, 0.6); } } else { x += dx / l * v * dt; z += dz / l * v * dt; let e = Math.atan2(dx, dz) - h; while (e > Math.PI) e -= 6.2832; while (e < -Math.PI) e += 6.2832; h += e * Math.min(1, dt * 7); }
            p.obj.position.set(x, SEAT_Y, z); p.obj.rotation.set(0, h, 0); seat.position.set(x, 0, z); seat.rotation.y = h; me.position.set(x - Math.sin(h) * back, 0, z - Math.cos(h) * back); me.rotation.y = h; rt.lulu.update && 0; if (Math.random() < dt * 9) tone(900 + Math.random() * 500, 0.03, "sine", 0.02); return false; } });
        if (rt.disposed) return ""; seat.visible = false;
        // the table
        off.push(...clear(st, A));
        N.guests = guests(rt, B);
        p.obj.position.set(HEAD.x, SEAT_Y, HEAD.z); p.obj.rotation.set(0, Math.PI / 2, 0); if (duo && duo.role === "voice") me.position.set(HEAD.x - 0.15, 0, HEAD.z + 1.0); else me.position.set(HEAD.x - 0.36, 0, HEAD.z); me.rotation.y = Math.PI / 2; N.A = { u: REST.A[0], v: REST.A[1], du: 0, dv: 0, u0: REST.A[0], v0: REST.A[1] }; N.B = { u: REST.B[0], v: REST.B[1], du: 0, dv: 0, u0: REST.B[0], v0: REST.B[1] };
        N.ring = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.075, 0.011, 8, 28)), rt.own(new THREE.MeshBasicMaterial({ color: "#FFD54F", toneMapped: false, depthTest: false, transparent: true }))); N.ring.rotation.y = Math.PI / 2; N.ring.renderOrder = 9; N.ring.visible = false; junk.add(N.ring); N.mouth = new THREE.Object3D(); N.mouth.position.set(HEAD.x, 0.35, HEAD.z); junk.add(N.mouth);
        const Kc = new Kit(); Kc.cyl(0.05, 0.04, 0.1, "#FFFFFF", 0, 0.05, 0, {}, 14); Kc.cyl(0.043, 0.043, 0.01, "#4E342E", 0, 0.096, 0, {}, 14); Kc.torus(0.03, 0.008, "#FFFFFF", 0, 0.05, -0.06, { ry: Math.PI / 2 }); const cup = make(Kc); N.cup = { o: cup, held: false, home: at(0.42, 0.78, new THREE.Vector3()).setX(PX + 0.12) }; cup.position.copy(N.cup.home);
        const Kp = new Kit(); Kp.cyl(0.011, 0.004, 0.2, "#1A237E", 0, 0.05, 0, { rx: -0.4 }); N.pen = make(Kp); N.pen.visible = false; N.paper = canvasPlane(rt.set, 0.95, 0.42, (g, w, h) => { g.fillStyle = "#FFFDF5"; g.fillRect(0, 0, w, h); g.fillStyle = "#B0BEC5"; for (let j = 0; j < 4; j++) g.fillRect(w * 0.08, h * (0.1 + j * 0.1), w * (0.8 - j * 0.12), h * 0.035); g.fillStyle = "#C62828"; g.font = `800 ${h * 0.2}px Fredoka, Arial`; g.fillText("X", w * 0.06, h * 0.82); g.fillRect(w * 0.12, h * 0.84, w * 0.8, 3); g.strokeStyle = "#1A237E"; g.lineWidth = 5; g.lineJoin = "round"; g.beginPath(); N.sig.forEach(([u, y], j) => { const X = w * (0.5 + u * 1.05), Y = h * (0.86 - (y - 0.8) * 2.2); j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }, { px: 512, lit: true }); N.paper.mesh.position.set(PX + 0.36, 0.785, HEAD.z); N.paper.mesh.rotation.set(-Math.PI / 2, 0, Math.PI / 2); rt.add(N.paper.mesh);
        rt.lulu.hand = null; N.mode = "table"; N.snoreT = 5; const unhand = fingers(); rt.onGone(unhand);
        F.to({ pos: [-3.15, 1.72, HEAD.z], look: [HEAD.x, 1.08, HEAD.z], fov: 44, up: { pos: [-1.35, 1.95, HEAD.z], look: [HEAD.x, 0.98, HEAD.z], fov: 56 } }, { k: 6 });
        try {
            let qn = 0; const speak = (w, l) => rt.say(B.guests[w][0], l, { emoji: "💼", color: "#455A64", person: N.guests[w].p }), Q = async q => { if (caught() || rt.disposed) return; await speak(q.who, q.q); const i = await words(rt, B, q, p, qn++), a = q.a[i < 0 ? q.a.length - 1 : i]; picks.push(a.fx); if (a.dinner) dinner = true; await task(rt, "nod"); if (!caught() && !rt.disposed) await speak(q.who, a.say); };
            await rt.wait(0.7); await speak(0, L.in(B.sir)); await task(rt, "shake"); await Q(B.qs[0]); await task(rt, "coffee"); await Q(B.qs[1]); await task(rt, "sign"); await Q(B.qs[2]); await task(rt, "clap");
        } finally { unhand(); }
        if (rt.disposed) return "";
        if (caught()) { how = "caught"; for (const l of L.caught) await rt.say(B.guests[1][0], l, { emoji: "💼", color: "#455A64", person: N.guests[1].p }); }
        else { await rt.say(B.guests[2][0], pick(L.done), { emoji: "💼", color: "#455A64", person: N.guests[2].p }); await rt.say(B.guests[0][0], L.lift(B.sir), { emoji: "💼", color: "#455A64", person: N.guests[0].p }); await across(rt, co, p, F); if (rt.disposed) return ""; await lift(rt, co, p, F, make, junk); DUO.settle(); how = R.verdict(N.doubt); if (how === "caught") how = "fine"; }
        if (rt.disposed) return "";
        // back in the big chair, and up
        N.mode = "chair"; const C = AT.corner; p.obj.position.set(C.x, SEAT_Y, C.z); p.obj.rotation.set(0, C.ry, 0); st.rec.pose = { sit: true }; me.position.set(3.6, 0, 4.0); me.rotation.y = 0.45; for (const f of off.splice(0)) f(); if (A) { A.busy = true; A.rec.p.obj.position.set(2.75, 0, 3.7); A.rec.p.obj.rotation.y = 0.9; A.rec.pose = {}; }
        F.to({ pos: [4.0, 1.75, 2.75], look: [4.05, 1.02, 5.6], fov: 46, up: { pos: [3.9, 1.7, 2.9], look: [4.15, 1.05, 5.6], fov: 62 } }, { k: 9, cut: true }); await rt.wait(1.1); N.lids(); N.mode = ""; p.idleRole = null; N.shade.visible = false; tone(520, 0.1, "triangle", 0.09); if (p.act) p.act("cheer");
        for (const l of L.up[how]) await rt.say(B.name, l, { emoji: how === "caught" ? "😳" : "😃", color: "#37474F", person: p });
        const du = DUO.D.on, half = !!(du && du.met && !du.gone),      // (a friend who walked out leaves it all to the one who stayed)
             pay = half ? Math.floor(R.T.pay[how] / 2) : R.T.pay[how], hers = !duo || duo.role === "arms"; if (pay) { wallet.add(pay); H.toast(L.envelope(pay), "gold"); } emit("stat", { id: "bossNaps", n: 1 }); if (!hers) { emit("bossnap:helped", { co, how, with: duo.uid }); return how; }
        finish(co, how, picks, dinner); emit("bossnap:done", { co, how, picks: picks.length, dinner, name: B.name, sir: B.sir, company: ctx.corp.company(co)?.name || co });
        return how;
    } finally {
        N.on = false; N.task = null; N.plant = null; N.seat = null; DUO.end(); if (!rt.disposed) { F.off(); rt.lock = false; rt.lulu.hand = null; for (const f of off) f(); for (const q of N.guests || []) { q.p.obj.removeFromParent(); const i = rt.people.indexOf(q); if (i >= 0) rt.people.splice(i, 1); delete rt.byId[q.id]; } N.guests = null; if (N.paper) { N.paper.mesh.removeFromParent(); N.paper = null; } junk.removeFromParent();
            if (how) { N.mode = ""; p.obj.rotation.set(0, p.obj.rotation.y, 0); for (const q of [st, A]) if (q) { q.busy = false; q.cur = null; q.rec.p.idleRole = null; } } if (L0 && !how) { rt.lulu.obj.position.set(L0.x, 0, L0.z); rt.lulu.obj.rotation.y = L0.ry; } }
        for (const o of geos) disposeObj(o); N.shade = null; N.cup = null; N.pen = null; if (ctx.G && Object.values(L.task).concat(L.liftTask).includes(ctx.G.hint)) ctx.G.hint = "";
    }
}
/** What he says: hers to pick, or her friend's (then she waits for it). → 0…2 */
async function words(rt, B, q, p, n) {
    const d = DUO.D.on, pickIt = () => rt.choose(`${B.name} (you)`, "What does he say?", q.a.map(a => a.t), { emoji: "💤", color: "#37474F", person: p }); await meet(rt); if (rt.disposed) return 0;
    if (!d || d.gone) return pickIt(); if (d.role === "voice") { let i = await pickIt(); if (!(i >= 0 && i < q.a.length)) i = q.a.length - 1; d.says = d.says.padEnd(n, "0").slice(0, n) + i; return i; }
    let got = -1; if (ctx.G) ctx.G.hint = L.duo.think; await rt.runMode({ update: () => { const o = DUO.theirs(); if (o && o.says.length > n) { got = Math.max(0, Math.min(q.a.length - 1, +o.says[n] || 0)); return true; } return DUO.both(); } }); if (ctx.G && ctx.G.hint === L.duo.think) ctx.G.hint = "";
    if (got < 0 && !rt.disposed) return pickIt(); rt.bubble(q.a[got].t, N.mouth, 2.6, { hold: true }); await rt.wait(1.6); return got;
}
const PLANT = () => { const K = new Kit(); for (let j = 0; j < 11; j++) { const a = j * 2.4, r = 0.1 + (j % 3) * 0.05; K.box(0.07, 0.5, 0.012, j % 2 ? "#66BB6A" : "#43A047", Math.cos(a) * r, 0.05 + (j % 4) * 0.05, Math.sin(a) * r, { rz: Math.cos(a) * -0.55, rx: Math.sin(a) * 0.55, ry: a }); } K.cyl(0.2, 0.15, 0.2, "#A1887F", 0, 0.3, 0, {}, 16); K.cyl(0.215, 0.215, 0.04, "#8D6E63", 0, 0.4, 0, {}, 16); return K.build("Plant"); };
// ── 🙌 past reception, with whoever's there ──
async function across(rt, co, p, F) {
    await meet(rt); if (rt.disposed || !CARRY.stand(rt, co) || CARRY.C.h.over) return; const q = CARRY.pathAt(0), me = rt.lulu.obj, side = DUO.D.on && DUO.D.on.role === "voice" ? 0.6 : -0.6; for (const g of N.guests) g.p.obj.visible = false; N.up = N.tip = 0; N.mode = "out"; N.seat.visible = true; me.position.set(q.x + side, 0, q.z + 0.6); me.rotation.y = q.h;
    F.to(CARRY.aim(q), { k: 3 }); rt.bubble(L.carry.up, me, 2.6, { hold: true });
    try { await CARRY.out(rt, co); } finally { if (!rt.disposed) { N.seat.visible = false; p.obj.rotation.set(0, 0, 0); for (const g of N.guests || []) g.p.obj.visible = true; } }
}
// ── 🛗 down in the elevator, standing up ──
async function lift(rt, co, p, F, make, junk) {
    await meet(rt); if (rt.disposed) return; const du = DUO.D.on, voice = du && !du.gone && du.role === "voice", side = voice ? -1 : 1, two = !!du && !du.gone;
    const X = 30, G = N.guests, me = rt.lulu.obj, floor0 = (ctx.corp.company(co) || {}).floor || 2, K = new Kit(); K.box(2.5, 0.06, 2.0, "#5D4037", 0, -0.03, 0); K.box(2.5, 2.5, 0.08, "#B08D57", 0, 1.25, 1.0); for (const s of [-1, 1]) { K.box(0.08, 2.5, 2.0, "#A47F48", s * 1.25, 1.25, 0); K.box(0.05, 0.05, 1.9, "#ECEFF1", s * 1.18, 0.95, 0); } K.box(2.4, 0.05, 0.05, "#ECEFF1", 0, 0.95, 0.93); for (let i = -2; i < 3; i++) K.box(0.02, 2.4, 0.02, "#8D6E3C", i * 0.45, 1.25, 0.95); K.box(2.5, 0.06, 2.0, "#F5F5F5", 0, 2.5, 0); const cab = make(K); cab.position.x = X;
    let fl = floor0 + 0.99; const num = canvasPlane(rt.set, 0.42, 0.26, (g, w, h) => { g.fillStyle = "#1B0E08"; g.fillRect(0, 0, w, h); g.fillStyle = "#FF7043"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${h * 0.75}px Fredoka, Arial`; g.fillText(fl < 1.02 ? "L" : String(Math.floor(fl)), w / 2, h * 0.55); }, { px: 128 }); num.mesh.position.set(X, 2.26, 0.93); num.mesh.rotation.y = Math.PI; rt.add(num.mesh);
    const B0 = rt.bounds; rt.bounds = { x0: X - 1.1, x1: X + 1.1, z0: -1, z1: 1 }; N.mode = "lift"; N.boss.rec.pose = {}; p.obj.position.set(X, 0, 0.1); p.obj.rotation.set(0, Math.PI, 0); me.position.set(X + 0.56 * side, 0, 0.2); me.rotation.y = -1.9 * side; if (two) G[2].p.obj.visible = false; G.forEach((q, i) => { q.pose = {}; const s = [[-0.6, 0.62, 2.75], [0.05, 0.78, 3.14], [-1.0, -0.05, 2.0]][i]; q.p.obj.position.set(X + s[0], 0, s[1]); q.p.obj.rotation.y = s[2]; });
    F.to({ pos: [X, 1.55, -3.3], look: [X, 1.15, 0.2], fov: 44, up: { pos: [X, 1.6, -4.0], look: [X, 1.2, 0.2], fov: 50 } }, { k: 60 }); const S = N.a = { a: 0.06, w: 0, gust: 0, t: 0, fell: 0, down: 0 }; if (ctx.G) ctx.G.hint = L.liftTask; let grab = null, push = 0, said = 0; tone(980, 0.3, "sine", 0.08);
    const pd = e => { if (e.target && e.target.closest && e.target.closest("button")) return; grab = e.clientX; e.stopPropagation(); }, pm = e => { if (grab != null) { push = cl((e.clientX - grab) / 70, -1, 1); e.stopPropagation(); } }, pu = () => { grab = null; push = 0; }, E = [["pointerdown", pd], ["pointermove", pm], ["pointerup", pu], ["pointercancel", pu]]; for (const [n, f] of E) addEventListener(n, f, true); rt.onGone(() => { for (const [n, f] of E) removeEventListener(n, f, true); });
    await rt.runMode({ update(r, dt) {
        S.t += dt; const f = floor0 + 0.99 - S.t / R.T.lift.secs * (floor0 + 0.05); if (Math.floor(f) !== Math.floor(fl) || (f < 1.02 && fl >= 1.02)) { tone(980, 0.25, "sine", 0.07); S.gust = (Math.random() < 0.5 ? -1 : 1) * 1.3; fl = f; num.redraw(); } fl = f; S.gust *= Math.exp(-dt * 2.2);
        const x = grab != null ? push : cl(input.moveX || 0, -1, 1);
        const o = DUO.theirs(), ghost = voice && !DUO.both(); if (du) du.push = x;
        if (ghost) { if (o) { S.a += (o.lean - S.a) * Math.min(1, dt * 12); if (o.fell > S.fell) { S.fell = o.fell; S.down = 1.5; noise(0.2, 0.2, 200); r.bubble(L.fell[(S.fell - 1) % 2], G[0].p.obj, 2.3, { hold: true }); } } S.down = Math.max(0, S.down - dt); }
        else if (S.down > 0) { S.a += (Math.sign(S.a) * 0.9 - S.a) * Math.min(1, dt * 8); if ((S.down -= dt) <= 0) { S.down = 0; S.a = 0.05 * Math.sign(S.a); S.w = 0; } }
        else if (R.lean(S, cl(x + (o ? o.push : 0), -1.3, 1.3), dt)) { S.down = 1.5; S.fell++; N.doubt++; noise(0.2, 0.2, 200); r.bubble(L.fell[(S.fell - 1) % 2], G[(S.fell + 1) % 3].p.obj, 2.3, { hold: true }); }
        p.obj.rotation.set(0, Math.PI, -S.a); p.obj.position.y = -Math.abs(S.a) * 0.05; rt.lulu.hand = { x: X + 0.2 * side - S.a * 1.1, y: 1.2, z: 0.12, w: 1, lean: 0.08, left: side < 0 }; me.position.set(X + 0.56 * side, 0, 0.2);
        if (said < 3 && S.t > 1 + said * 3.6 && !S.down) { r.bubble(L.liftSay[said], G[said].p.obj, 2.7, { hold: true }); said++; } if (Math.abs(S.a) > 0.3 && ctx.G && ctx.G.hint === L.liftTask && S.t > 5) ctx.G.hint = ""; return S.t > R.T.lift.secs && !(S.down > 0);
    } });
    for (const [n, f] of E) removeEventListener(n, f, true); if (ctx.G && ctx.G.hint === L.liftTask) ctx.G.hint = ""; rt.lulu.hand = null; p.obj.rotation.set(0, Math.PI, 0); if (!rt.disposed) await rt.say(BOSS[co].guests[0][0], L.bye, { emoji: "💼", color: "#455A64", person: G[0].p }); num.mesh.removeFromParent(); rt.bounds = B0;
}
