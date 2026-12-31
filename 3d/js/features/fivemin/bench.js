// features/fivemin/bench.js — THE BENCH ON OCEAN PARKWAY (chapter 3.1, and whenever somebody comes back to it). It stands in 2.6's street (parking.js) and takes it over from its last picture, without a cut, or sets it up out of nothing.
// Who sits there, the hour and the weather come from outside: PLACES in ch3.js. Everybody's places, the pictures, and what their hands do are here; the words are lines.js, their order ch3.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { planeGone, planeWait } from "../atmos/life.js";
import { input } from "../../input.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as P from "./props.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as K from "./parking.js";
import * as ASK from "./choice.js";
import * as CARD from "./card.js";
import { fetchHome } from "./ears.js";
import * as COAT from "./coat.js";
import { cue } from "./night.js";
import { facts } from "./state.js";
import { ANSWER } from "./lines.js";
import { world, mirelTo } from "./stage.js";
import { wH } from "../town/plan.js";
import { SEE } from "../../core/seethrough.js";
import { again } from "./loading.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, PK = K.PK, UP = new THREE.Vector3(0, 1, 0);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _m = new THREE.Matrix4();
/** Where people are (the town's own metres: +x to the road, +z the way the car looks; the pavement is PK.ground high). */
export const AT = { malka: [-237.55, 105.75], malkaIn: [-238.05, 111.8], malkaBy: [-237.15, 106.35], door: [-237.18, 102.0], lulu: [-237.55, 103.75], front: [-240.1, 103.05], seat: [-240.4, 103.05], edge: [-240.4, 103.66], hail: [-243.0, 104.6], wheel: [-234.35, 101.9] };
let N = null;
export const now = () => N;
/** on: whoever takes the street over next (drive.js) leaves the car where it is. */
export const loose = { on: false };
const G = PK.ground, root = () => K.now().town.root;
/** Somebody stands there, looking toward a place on the ground. */
export function stand(f, [x, z], [tx, tz] = [x, z + 1], y = G) { if (f.obj.parent !== root()) root().add(f.obj); f.obj.position.set(x, y, z); f.obj.rotation.set(0, Math.atan2(tx - x, tz - z), 0); f.obj.visible = true; return f; }
/** Somebody walks, from place to place, and looks toward the last thing named; → when they're there */
export function go(f, way, v = 1.1, face = null) { return new Promise(res => { f.go = { way: way.slice(), v, face, res }; }); }
export function walk(f, dt) {
    const g = f.go; if (!g) return 0; const o = f.obj, w = g.way[0]; if (w) { const dx = w[0] - o.position.x, dz = w[1] - o.position.z, d = Math.hypot(dx, dz), s = Math.min(d, g.v * dt); if (d > 1e-3) { o.position.x += dx / d * s; o.position.z += dz / d * s; turn(o, Math.atan2(dx, dz), dt, 7); } if (d < 0.05) g.way.shift(); return g.way.length ? g.v : g.v * 0.4; }
    if (g.face && Math.abs(turn(o, Math.atan2(g.face[0] - o.position.x, g.face[1] - o.position.z), dt, 6)) > 0.12) return 0; f.go = null; g.res(); return 0;
}
const turn = (o, h, dt, r) => { let d = h - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * (1 - Math.exp(-dt * r)); return d; };

// ── the pictures ──  [where, what it looks at, how wide] upright, the same sideways; `to`: where it drifts, in `sec`
const SHOT = {
    low: { t: [[-239.2, 0.52, 110.3], [-238.24, 0.8, 102.2], 79], w: [[-239.15, 0.58, 108.0], [-237.9, 0.95, 102.1], 50] },
    rise: { t: [[-240.0, 1.72, 109.0], [-236.75, 1.08, 102.4], 52], w: [[-239.9, 1.72, 108.2], [-236.9, 1.10, 102.6], 34] },
    malka: { t: [[-236.75, 1.50, 103.55], [-237.55, 1.36, 105.75], 46], w: [[-236.75, 1.50, 103.45], [-237.62, 1.36, 105.75], 34] },
    coat: { t: [[-234.0, 2.3, 101.5], [-236.75, 0.92, 101.85], 54], w: [[-233.7, 2.15, 101.45], [-236.9, 1.0, 101.85], 38], to: { t: [[-234.15, 2.24, 101.5], [-236.75, 0.92, 101.85], 51], w: [[-233.85, 2.1, 101.45], [-236.9, 1.0, 101.85], 36] }, sec: 6 },
    knows: { t: [[-238.35, 1.32, 103.75], [-240.3, 1.08, 102.35], 44], w: [[-238.35, 1.32, 103.75], [-240.3, 1.06, 102.45], 32] },
    over: { t: [[-237.9, 1.4, 106.0], [-240.0, 1.0, 102.55], 52], w: [[-236.7, 1.55, 100.2], [-239.9, 0.95, 102.9], 40], to: { t: [[-237.95, 1.3, 105.6], [-240.2, 1.02, 102.7], 48], w: [[-237.0, 1.48, 100.5], [-240.0, 0.93, 102.85], 37] }, sec: 7 },
    ask: { t: [[-236.0, 1.7, 105.4], [-239.45, 1.05, 103.22], 54], w: [[-236.75, 1.5, 105.2], [-240.0, 0.98, 102.4], 41] },
    her: { t: [[-238.55, 1.22, 104.25], [-240.36, 1.02, 103.0], 36], w: [[-238.45, 1.22, 104.25], [-240.3, 1.02, 102.85], 27] },
    away: { t: [[-243.7, 1.7, 104.9], [-238.6, 0.85, 102.4], 60], w: [[-243.0, 1.7, 105.7], [-238.0, 0.95, 101.9], 42] },
    edge: { t: [[-236.8, 1.45, 105.05], [-240.3, 0.92, 103.02], 58], w: [[-236.8, 1.4, 104.7], [-240.3, 0.92, 102.75], 38] },
};
/** On to another picture. sec: how long the way there takes (0: a cut). Q: whoever shows it: { shots, pic, cam } */
export function aim(Q, name, sec = 0) { const S = Q.shots[name]; Q.pic = { S, t: 0, sec, from: sec > 0 && Q.cam ? Q.cam.map(q => q.clone ? q.clone() : q) : null }; Q.name = name; }
export function picture(Q, dt, cam) {
    const p = Q.pic; if (!p) return; p.t += dt; const k = cam.aspect < 1 ? "t" : "w", S = p.S, u = p.sec > 0 ? ease(p.t / p.sec) : 1, d = S.to ? ease((p.t - p.sec) / S.sec) : 0, s = S[k], e = S.to && S.to[k]; K.V(...s[0], _a); K.V(...s[1], _b); let f = s[2]; if (e) { _a.lerp(K.V(...e[0], _c), d); _b.lerp(K.V(...e[1], _c), d); f = lerp(f, e[2], d); }
    if (p.from && u < 1) { _a.lerpVectors(p.from[0], _a, u); _b.lerpVectors(p.from[1], _b, u); f = lerp(p.from[2], f, u); } Q.cam = Q.cam || [new THREE.Vector3(), new THREE.Vector3(), f]; Q.cam[0].copy(_a); Q.cam[1].copy(_b); Q.cam[2] = f;
    cam.position.copy(_a); cam.quaternion.setFromRotationMatrix(_m.lookAt(_a, _b, UP)); cam.fov = f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); SEE.off();      // (the leaves thin out between the chase camera and the car: this is another lens, and all it left of a crown was scraps round the moon)
}
export const shot = (name, sec) => aim(N, name, sec), look = (dt, cam) => picture(N, dt, cam);

// ── who's there ──
/** Malka's pad. */
function pad() { const g = new THREE.Group(); g.add(P.box(0.105, 0.150, 0.014, "#f4efdd"), P.box(0.110, 0.030, 0.018, "#2f3f74", 0, 0.066, 0)); return g; }
const malka = () => { if (FOLK.malka) return FOLK.malka(); const f = FOLK.neighbor(1); if (f.soaked) f.soaked(false); const p = pad(); p.position.set(0.02, -0.09, 0.05); f.B.handL.add(p); return f; };
export const need = () => Promise.all([K.need(), COAT.need(), fetchHome("bench"), FOLK.ready("mirel", ...(FOLK.malka ? ["malka"] : ["neighbor"]))]);
/** o: { sky, weather, night, who: { bubby, malka }, mirel: "car" | "bench", parked: the car stands at the hydrant } */
export function make(W, o = {}) { const p = K.make(W, { ...o, parked: o.parked !== false }); take(o); return p; }
/** From here on the street is ours. */
export function take(o = {}) {
    planeGone();
    const T = K.now(), W = world; if (T.guest) return N; K.settle(); const M = W.mirel || (mirelTo("car"), W.mirel); F.knit(M);
    N = { o, T, t: 0, shots: { ...SHOT }, pic: null, M, L: T.lulu, her: T.spot.her, malka: null, said: 0, seat: {}, film: true, s0: T.park ? T.park.s : 1, tall: false };
    if (o.mirel === "bench") { N.first = () => { sits(true); luluOut(); M.wear({ coat: false, bag: true }); COAT.seat({}); T.spot.her.room(true, true); if (!o.nobody) { N.malka = malka(); stand(N.malka, AT.malkaBy, [PK.row, PK.car + 1]); } }; shot("ask"); } T.guest = { tick, look, controls, dispose }; document.body.classList.add("sm-film"); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = "0"; return N;
}
function tick(dt) {
    if (N.first) { const f = N.first; N.first = null; f(); } N.t += dt; planeWait(20); /* (no banner behind their faces) */ const { M, L, her, malka: K_ } = N, says = talk.speaking(), T = N.T, talks = n => says === n; ASK.tick(dt);
    if (N.out) { M.update(dt, { walk: walk(M, dt), talk: talks("mirel") }); if (N.inn) L.update(dt, { sit: true, talk: talks("lulu"), wind: ctx.car.speed * 0.4 }); else { const w = walk(L, dt); L.update(dt, { walk: w, talk: talks("lulu") }); } }
    else L.update(dt, { sit: true, talk: talks("lulu") });
    if (her.obj.visible) her.update(dt, { talk: talks("bubby") }); if (K_) K_.update(dt, { walk: walk(K_, dt), talk: talks("malka") }); T.ears.update({ t: T.t, v: ctx.car.speed, row: 1, still: 1 });
    if (N.each) N.each(dt); if (ASK.asking() && (ctx.car && input.throttle > 0.6)) { N.gas = (N.gas || 0) + dt; if (N.gas > 0.7) ASK.pick("back"); } else N.gas = 0;          // (a foot on the gas is an answer, too)
}
function controls(ctl, dt) { if (!N) return true; if (N.drive) return N.drive(ctl, dt); Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); const c = ctx.car; c.vx = c.vz = 0; return true; }
function dispose() { const n = N; N = null; if (!n) return; ASK.drop(); CARD.clear(); COAT.unseat(); if (n.malka) { if (n.malka.own) n.malka.own.dispose(); n.malka.obj.removeFromParent(); } n.M.wear({ coat: true }); n.M.obj.removeFromParent(); ctx.car.showDriver(true); document.body.classList.remove("sm-film"); const tc = document.getElementById("touch"); if (tc) tc.style.opacity = ""; world.mode = "none"; }

/** Her shoulder, when she sits there. */
const SHOULDER = 0.84;
/** THE BENCH AS ONE DRIVES BY, for whoever plays in this street between the two scenes. root: the town's; spot: { g } of parking.js. → { tick(dt), bubby(on), wave(): a small arm goes up, hail(k): 1 she has seen the car on the Parkway and stands behind the bench, at the edge of the grass; 2 one arm up; 0 she sits again. dispose() }: Mirel on her half in the green sweater, and beside her the bubby under her umbrella, as long as she's there. */
export function company(spot, o = {}) {
    const M = world.mirel || (mirelTo("wait"), world.mirel), her = spot.her; mirelTo("none"); F.knit(M); M.wear({ coat: false, bag: true, bakery: !!o.rain }); M.soaked(!!o.rain); M.pose(o.rain ? "benchRain" : "bench", 0); M.look(null); spot.g.add(M.obj); M.obj.visible = true; M.obj.position.set(AT.seat[0], G, AT.seat[1]); M.obj.rotation.set(0, Math.PI / 2, 0); her.room(true, true); her.obj.visible = o.bubby !== false; let up = 0, long = 0, stood = false; const arm = { up: false, x: 0, y: 0, z: 0, w: 0, t: 0, left: false, g: 0.02 }, sat = () => { M.obj.position.set(AT.seat[0], G, AT.seat[1]); M.obj.rotation.set(0, Math.PI / 2, 0); M.hand = null; M.look(null); M.pose(o.rain ? "benchRain" : "bench", 0); };
    return { M, bubby(on) { her.obj.visible = !!on; }, hail(k) { arm.up = k > 1; if (stood === k > 0) return; stood = k > 0; if (!stood) { sat(); return; } M.obj.position.set(AT.hail[0], G, AT.hail[1]); M.obj.rotation.set(0, -0.15, 0); M.pose("stand", 0); M.look(ctx.car.obj); }, get waving() { return up > 0 || arm.up; }, wave() { if (stood) return; up = 2.4; long = 0; M.look(ctx.car.obj); M.pose(o.rain ? "benchRainWave" : "benchWave", 0.3); }, tick(dt) { if (stood) { up = 0; M.face(M.obj.position.x - 1.5, M.obj.position.z + 10, dt, 9); arm.w += ((arm.up ? 1 : 0) - arm.w) * (1 - Math.exp(-dt * 8)); arm.t += dt; const h = M.obj.rotation.y, a = 0.80 + 0.36 * Math.sin(arm.t * 8), p = M.obj.position, o = 0.19 + 0.75 * Math.cos(a), v = K.V(p.x - Math.cos(h) * o, G + 1.04 + 0.75 * Math.sin(a), p.z + Math.sin(h) * o); arm.x = v.x; arm.y = v.y; arm.z = v.z; M.hand = arm.w > 0.02 ? arm : null; }          // (the whole arm, out over the road: hers are short, and straight up it disappears behind her hair)
        // (sitting: the arm out over the path and high, seen from the side; toward the car it would be in front of her own face. And it stays up till the car is past; from the wheel she's small, and between trees)
        if (!stood && (up > 0 || arm.w > 0.02)) { const p = K.at({}), m = M.obj.position, d = p.z - m.z; if (up > 0 && d > -5 && d < 40 && (long += dt) < 7) up = Math.max(up, 0.5); arm.w += ((up > 0 ? 1 : 0) - arm.w) * (1 - Math.exp(-dt * 8)); arm.t += dt; const a = 0.98 + 0.34 * Math.sin(arm.t * 8), v = K.V(m.x + 0.75 * Math.cos(a), G + SHOULDER + 0.75 * Math.sin(a), m.z + 0.24); arm.x = v.x; arm.y = v.y; arm.z = v.z; M.hand = arm.w > 0.02 ? arm : null; }
        if (up > 0 && (up -= dt) <= 0) { M.look(null); M.pose(o.rain ? "benchRain" : "bench", 0.5); } M.update(dt, stood ? { wave: arm.up } : {}); if (her.obj.visible) her.update(dt, {}); }, dispose() { M.hand = null; M.wear({ coat: true, bakery: false, bag: true }); M.soaked(false); M.obj.removeFromParent(); } };
}
/** Has she come back to the bench: the car stands beside it, on the side road or anywhere on the main road over the grass. p: { x, z } in the town's metres, v: how fast. (What else counts at the wheel: drive.js, beside.) */
export const near = (p, v = 0) => Math.abs(p.x + 243) < 14 && Math.abs(p.z - PK.bench[1]) < 9 && v < 1.2;
/** The same on her own two feet: she's there when she's there, running or not. */
export const close = p => Math.hypot(p.x - PK.bench[0], p.z - PK.bench[1]) < 7.5;

// ── what they do ──
/** Mirel on the bench, on her half. */
export function sits(now = false) { const M = N.M; if (!N.out) leaveCar(); N.sat = true; M.go = null; if (now) stand(M, AT.seat, [AT.seat[0] + 1, AT.seat[1]]); M.pose("bench", now ? 0 : 0.7); }
/** Both out of the car; hers is empty. */
export function leaveCar() { N.out = true; mirelTo("none"); world.mode = "none"; root().add(N.M.obj); N.M.look(null); N.M.pose5(false); }
export function luluOut() { const L = N.L; if (L.seat) L.leave(); L.steer = 0; L.hand = null; ctx.car.showDriver(false); ctx.car.driver.userData.taken = true; N.inn = false; stand(L, AT.lulu, AT.door); L.feel("calm"); }
export function luluIn() { ctx.car.showDriver(true); N.L.go = null; N.edge = false; N.L.drive(ctx.car); N.inn = true; }
export const face = f => f.B.head, door = (k, sec) => { const D = ctx.carDoors, c = ctx.car.model; if (D && D.has(c, -1)) sec ? D.swing(c, -1, k, sec) : D.set(c, -1, k); };
export const ACT = {
    /** Malka comes along the pavement; the picture gets up off the ground, and there she is. */
    bcbegin: async () => { if (!N) { await again(need); if (!K.now()) return; take(); } shot("low"); N.name = "low"; },          // (straight on from 2.6: who comes now has to be fetched first; till then its last picture stands)
    bccard: () => { CARD.chapter("3 · A SPOT"); },
    bcmalka: async () => { const K_ = N.malka = malka(); K_.feel("polite"); stand(K_, AT.malkaIn, AT.malka); K_.update(0, {}); N.M.look(face(K_)); N.L.look(face(K_)); cue("bench.steps", () => { }); const p = go(K_, [AT.malka], 1.75, [-236.2, 101.9]); setTimeout_(1.1, () => shot("rise", 2.4)); await p; K_.look(face(N.M)); },
    bcface: () => shot("malka"),
    /** The cut: they're out, the coat goes into the seat. */
    bcout: () => {
        const c = ctx.car; if (N.s0 < 0) { N.T.park.s = 1; c.place(K.V(PK.row, 0, PK.car).x, K.V(PK.row, 0, PK.car).z, wH(0)); }
        leaveCar(); luluOut(); const M = N.M, L = N.L; M.wear({ coat: false, bag: false }); COAT.seat({}); stand(M, AT.door, [PK.row, AT.door[1] - 0.15]); M.pose("buckle", 0); M.look(null); door(1); L.look(face(M)); N.her.look(face(M)); if (N.malka) { N.malka.go = null; stand(N.malka, AT.malkaBy, [PK.row, PK.car + 1]); N.malka.look(null); } shot("coat"); cue("bench.belt", () => { });
        setTimeout_(2.0, () => { M.pose("stand", 0.6); M.look(face(L)); });
    },
    bcknows: () => { shot("knows"); const h = N.her; h.look(face(N.M)); h.feel("knows"); },
    bcroom: () => { N.her.act("room"); cue("bench.bag", () => { }); setTimeout_(2.1, () => { N.her.feel("polite"); N.her.act("pat"); }); },
    /** Across the pavement, round, and down. */
    bcover: async () => { const M = N.M; M.wear({ bag: true }); shot("over"); M.look(null); stand(M, [-237.7, 102.3], AT.front); door(0, 0.4); await go(M, [[-239.4, 103.2], AT.front], 0.95, [AT.front[0] + 2, AT.front[1]]); },
    bcsit: async () => { const M = N.M; if (M.go) await new Promise(r => { const g = M.go.res; M.go.res = () => { g(); r(); }; }); N.sat = true; cue("bench.sit", () => { }); M.look(face(N.L)); await M.settle(1.5); },
    /** The two answers; and a hand on the free edge of the bench. */
    bcask: () => { if (N.name !== "ask" && !N.edge) shot("ask", N.name === "over" ? 0 : 1.2); const L = N.L; if (!N.edge) { stand(L, AT.lulu, AT.seat); L.look(face(N.M)); } N.M.look(face(L)); ASK.ask([["with", ANSWER.with], ["back", ANSWER.back]], N.edge ? {} : { spots: [{ id: "edge", at: K.V(AT.edge[0] + 0.1, 0.62, AT.edge[1] + 0.05) }] }); },
    /** Nobody leaves her by doing nothing. */
    bcedge: () => { if (ASK.asking()) ASK.pick("edge"); },
    bcdown: () => { const L = N.L; shot("edge", 1.4); N.edge = true; L.go = null; stand(L, AT.edge, [AT.edge[0] + 1, AT.edge[1]]); L.pose(L.def.poses.bench ? "bench" : "sit", 0.6); L.look(null); N.M.look(null); },
    /** Half a second longer than one looks at somebody. */
    bchalf: () => { shot("her"); N.M.look(face(N.L)); N.M.feel("calm"); setTimeout_(1.0, () => N.M.sure()); },
    /** Into the car, and away from the kerb. The two on the bench stay where they are. */
    bcgo: async () => { const L = N.L; facts().sent = 0; N.M.look(null); N.her.feel("away"); go(L, [[-237.3, 105.6]], 1.6); await wait(0.5); shot("away"); L.look(null); N.M.look(ctx.car.obj); await pulls(); },
    /** Up again: the two answers are back. */
    bcstand: async () => { const L = N.L; N.edge = false; L.pose("stand", 0.6); stand(L, [AT.edge[0] + 0.75, AT.edge[1] + 0.1], AT.door); await go(L, [AT.lulu], 1.2, AT.seat); },
    bcwith: () => { facts().came = "with"; }, bclate: () => { facts().came = "late"; },
    bccomes: async () => { const M = N.M; M.look(face(N.L)); await M.rise(1.7); N.sat = false; N.her.look(face(M)); await go(M, [[-238.4, 102.9]], 0.95); },
};
/** She's at the wheel, and away from the kerb, up the lane. → after 5.2 s, still rolling */
export function pulls() {
    luluIn(); cue("bench.door", () => A.sfxCarDoor("shut")); let t = -0.9, res; const c = ctx.car, z0 = PK.car, X = z => lerp(PK.row, PK.lane, ease((z - z0 - 0.8) / 7)), Z = u => z0 + 0.55 * u * u;
    N.drive = (ctl, dt) => { const was = t; t += dt; if (t < 0) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); c.vx = c.vz = 0; return true; } if (was < 0) cue("bench.off", () => { }); const z = Z(t), x = X(z), z2 = Z(t + 0.05), x2 = X(z2), p = K.V(x, 0, z, _c); c.pos.x = p.x; c.pos.z = p.z; c.h = wH(Math.atan2(x2 - x, z2 - z)); c.vx = c.vz = 0; N.v = 1.1 * t; Object.assign(ctl, { throttle: 0.2, brake: 0, hold: false, steer: 0 }); if (t > 5.2 && res) { const r = res; res = null; r(); } return true; };
    return new Promise(r => { res = r; });
}
/** Seconds of the story, not of the clock on the wall. */
export const setTimeout_ = (sec, fn) => { const n = N; let t = 0; const old = n.later || []; n.later = old; old.push({ at: sec, fn, step(dt) { t += dt; return t >= sec; } }); if (!n.runs) { n.runs = true; const up = n.T.guest.tick; n.T.guest.tick = (dt, T) => { for (const q of [...n.later]) if (q.step(dt)) { n.later.splice(n.later.indexOf(q), 1); q.fn(); if (N !== n) return; } up(dt, T); }; } };
export const wait = sec => new Promise(r => setTimeout_(sec, r));
export const COND = { bcanswered: () => !ASK.asking() && !!ASK.last, bccame: () => ASK.last === "with", bcedged: () => ASK.last === "edge", bcback: () => ASK.last === "back",
    /** She stays sitting till a hand moves. */
    bcstays: () => !(input.throttle > 0.4 || Math.abs(input.steer) > 0.6 || input.pressed.confirm || input.pressed.interact) };
/** Two answers, all the time, and no clock. Nothing said: Malka reminds her of the car, and then Lulu sits down, too. */
const TWO = [["do", "bcask"], ["until", "bcanswered", [[25, "thecar"], [50, ["do", "bcedge"]]]]];
export const BEATS = [
    { id: "bench", from: { place: "hydrant", mirel: "car" }, enter: "bcbegin", steps: [
        0.7, ["do", "bccard"], 3.0, ["do", "bcmalka"], "mhydrant", "ofcourse", "sincewhen", ["do", "bcface"], "sincealways", "tuviatruck", ["do", "bcout"], 0.7, "leavecoat", 0.5, ["do", "bcknows"], 1.7, ["do", "bcroom"], 2.0, "sithere", ["go", "bcover"], 0.7, "youmove", ["do", "bcsit"], 0.3, "eightythree", ["beat", "answer"]] },
    { id: "answer", from: { place: "seated", mirel: "car" }, steps: [
        ...TWO, ["if", "bcedged", [["beat", "five"]]],
        ["if", "bccame", ["comewith", "noparkcar", ...TWO, ["if", "bcedged", [["beat", "five"]]], ["if", "bccame", ["comeon", "askedtwice", ["do", "bcwith"], ["do", "bccomes"], ["beat", "withher"]]]]],
        "backinfive", ["do", "bchalf"], 1.5, "sure", 0.5, ["do", "bcgo"], ["beat", "spot"]] },
];
