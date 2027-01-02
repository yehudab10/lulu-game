// features/fivemin/ride.js — 5.4 DOWN TO THE WATER (state "smDown"; chapter 5, docs/next/five/trail.md). The names of its questions and deeds begin with rd….
// Lulu in front in the gold, her slippers over the flap; Mirel on the bar behind her. They're rolling already. One leans (thumb, stick, keys), and the cart goes in long curves over all the lanes; lean well, and it's on two wheels. It lays its coins by itself, and the gold comes after them (rolling.js): the more she leans, the more falls out, the more comes, and the faster they go.
// A red light: Mirel puts her heel down, and it stops exactly at the white line, and so does the gold; one coin can't, and goes back. Three seconds, a click, green. Then faster: the ramp, a bridge (black for a second), the sea, the stars; a bump, and all the coins hang in the air round the two of them, and the light comes over. It rolls out by itself. Behind them, up the whole road: a long gold zigzag.
// Nobody's hands? Mirel leans, and well. Whoever leans wrong goes over the grass and comes back with leaves in her hair. Nobody falls out.
import * as THREE from "three";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import * as talk from "./talk.js";
import * as thumbs from "./thumbs.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as P from "./props.js";
import * as stage from "./stage.js";
import { teach } from "./row.js";
import { makeCart, cartReady, HANDLE } from "./cart.js";
import { Gold } from "./sheet.js";
import { slippers } from "./slippers.js";
import { HIGH, ringing } from "./coinnotes.js";
import { film } from "./uptown.js";
import { Clock, tau } from "./trailkit.js";
import { DH, makeDownhill, ease, cl, lerp, step } from "./downhill.js";
import { makeRolling } from "./rolling.js";
import { makeRush, free } from "./rush.js";
/** from: where it begins, off0: how fast they are there · v: how fast before the light, after it, on the last stretch (m/s), fast: with somebody who leans well · flow: how soon that is (1/s), how soon it's gone · gets: how fast it comes up to that (1/s) · brake: Mirel's heel (m/s²), slower and faster · leans: how far off the road's own way it goes at most (rad), how fast it follows · bank: how far over it goes (rad) · hers: with nobody leaning for so long it's Mirel (s), how far out she goes (m), how long her curves are (m)
 *  red: how long it stays red once they stand (s) · coin: one every so many metres · air: how long the coins hang there (s), how high the cart goes (m) · slow: how slow everything is then · comes: one, a few, and the small crowd that comes in any case: until when, and how long that takes (s) · crowd: how many that are, how many more every second, how many more every second for somebody who leans (of 400) · seat: Lulu in the gold, bar: Mirel behind it (up, forward) · loose: coins in the air · rolls: how it slows down by itself, slower and faster (m/s²) · off: so long over the grass with the same lean, and Mirel leans back; it's hers again when she lets go or leans the other way (s) */
export const RD = { from: -26, off0: 3.6, v: [10.4, 13, 12.6], fast: [13.5, 17.5, 17], flow: [0.42, 0.10], gets: 0.45, brake: [2.6, 3.7], leans: [0.60, 2.1], bank: 0.44, hers: [1.3, 6.6, 62], red: 3.0, coin: 1.35, air: [3.4, 1.25], slow: 0.34, seat: [0.60, 0.02], bar: [0.21, -0.71], loose: 90, rolls: [0.96, 1.5], halt: 440, off: 3, comes: [0.7, 2.0, 4], crowd: [56, 1.1, 21] };
const PI = Math.PI, V3 = THREE.Vector3, _v = new V3(), _w = new V3(), _a = new V3(), _b = new V3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), ONE = new V3(1, 1, 1), LINE = DH.stop - 0.40;
let N = null; export const now = () => N;
export const need = () => Promise.all([FOLK.ready("lulu", "mirel"), X.load("write"), X.load("push"), cartReady(), X.load("ride")]);
/** Leaves for one head: each lies on the outermost hair there is in its direction (all in the head bone's own meters; info.headc is measured from the feet). */
function leaves(f) {
    const B = f.B.head, c = f.info.headc, h = f.at0.head, mid = new V3(c[0] - h.x, c[1] - h.y, c[2] - h.z), P0 = [], g = new THREE.Group(), cs = ["#7c8f35", "#b0612a", "#c98a2b"]; f.obj.updateMatrixWorld(true); _m.copy(B.matrixWorld).invert(); f.obj.traverseVisible(o => { const p = o.isMesh && o.geometry.attributes.position; if (p) for (let i = 0; i < p.count; i++) { const v = o.getVertexPosition(i, new V3()).applyMatrix4(o.matrixWorld).applyMatrix4(_m).sub(mid); if (v.y > 0) P0.push(v); } });
    for (let i = 0; i < 5; i++) { const s = new THREE.Shape(); s.moveTo(0, -0.05); s.quadraticCurveTo(0.045, 0, 0, 0.065); s.quadraticCurveTo(-0.045, 0, 0, -0.05); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 6), P.M(cs[i % 3], { side: THREE.DoubleSide, roughness: 0.8 })), a = [2.55, 3.8, 1.35, 5.0, 0.35][i], d = new V3(Math.sin(a) * 0.86, 0.62 + 0.2 * (i % 2), Math.cos(a) * 0.78).normalize(); let best = null, r = 0; for (const v of P0) { const k = v.dot(d); if (k > r && k > 0.985 * v.length()) { r = k; best = v; } } m.position.copy(best || d.clone().multiplyScalar(0.2)).addScaledVector(d, 0.012).add(mid); m.scale.setScalar(1.35); m.quaternion.setFromUnitVectors(_v.set(0, 0, 1), d); m.rotateZ(0.5 - i * 1.4); m.rotateX(0.22); g.add(m); }
    g.name = "smLeaves"; g.visible = false; B.add(g); return g;
}
/** What was in the cart, in the air. */
function loose() { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.066, 0.066, 0.014, 14), new THREE.MeshStandardMaterial({ color: "#ffc93d", emissive: "#b87208", emissiveIntensity: 0.75, roughness: 0.28, metalness: 0.45 }), RD.loose), L = []; for (let i = 0; i < RD.loose; i++) { const k = (i + 0.5) / RD.loose; L.push({ a: i * 2.39996, r: 0.34 + 1.25 * Math.sqrt(k) * (0.6 + 0.4 * Math.sin(i * 7.1)), y: 0.55 + 1.75 * ((i * 0.618) % 1), w: 1.5 + 2.6 * ((i * 0.37) % 1), t: i, s: 0.25 + 0.4 * ((i * 0.71) % 1) }); } m.frustumCulled = false; m.visible = false; m.name = "smLoose"; return { m, L }; }

export function enter() {
    HUD.prompt(""); const H = makeDownhill({ low: gfx.tier === "low" }), sc = H.set.scene, L = FOLK.lulu(), M = FOLK.mirel(), cart = makeCart(), V = X.mouth(), gold = new Gold(620, (u, v, o) => H.at(u, v, 0.025, o)); gold.U.uSize.value = 0.42; sc.add(gold.obj, cart.obj, L.obj, M.obj); M.wear({ coat: true, bag: false }); teach(L, M); const lo = loose(); sc.add(lo.m); const low = gfx.tier === "low", lim = s => free(H, s), roll = makeRolling(H, low, lim), rush = makeRush(H, low); sc.add(roll.obj, rush.obj);
    const D = L.def.poses, F = D.floor; D.rdride ||= { ...F, turn: [-0.06, 0, 0], hips: [0, F.hips[1], 0.02], spine: [0.06, 0, 0], chest: [0.06, 0, 0], neck: [0, 0, 0], head: [-0.10, 0, 0], fL: [0.085, 0.10, 0.60, 0.16, -0.25], fR: [-0.085, 0.13, 0.57, -0.16, -0.2] };
    const glow = new THREE.PointLight("#ffb54a", 6, 6, 1.5), face = new THREE.PointLight("#ffd9a0", 0, 7, 1.5); glow.position.set(0, 1.5, 0.75); face.position.set(0.7, 1.9, 2.0); cart.obj.add(glow, face); cart.level(1);
    N = { H, L, M, cart, V, K: X.cart(V), gold, lo, glow, face, shoes: slippers(L), leaf: [leaves(L), leaves(M)], clock: new Clock(), t: 0, s: RD.from, d: -4.6, a: 0, v: RD.off0, lean: 0, bank: 0, y: 0, phase: "go", idle: 9, laid: 1e9, n: 0, roll, rush, lim, low, flow: 0, got: 0, cam: "both", grass: 0, shake: 0, k: null }; cart.on = (w, k) => { if (w === "land") N.K.land(k); };
    L.pose("rdride", 0); pose(0); film(true); A.setMusic(null); setState("smDown");
}
registerState("smDown", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; A.updateEngine(0, 0, 0, 0, false, false); N.stick = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } N.H.set.show(); },
    exit() {
        if (!N) return; HUD.prompt(""); const n = N; N = null; n.clock.off = true; input.stick2d = n.stick; document.body.classList.remove("lulu-interior"); const l = document.querySelector("#stickZone span"); if (l && n.lbl != null) l.textContent = n.lbl; film(false); n.V.stop(0.7); n.cart.dispose(); n.roll.dispose(); n.rush.dispose(); if (n.gold.dispose) n.gold.dispose(); n.lo.m.geometry.dispose(); n.lo.m.material.dispose(); n.lo.m.dispose();
        for (const g of n.leaf) { g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.removeFromParent(); } for (const k in n.shoes) n.shoes[k].traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const p of [n.L, n.M]) { p.hand = p.hand2 = null; p.obj.removeFromParent(); if (p.own) p.own.dispose(); } n.H.dispose(); ctx.view = null;
    },
    update(dt) { if (N) tick(dt); },
});

const coin = (m, vol, o = {}) => N.V.play("coin", { ...ringing(m), vol, ...o });
export const COND = {
    rdmore: () => !!N && (N.out > 4.2 || N.s > 60), rdstood: () => !!N && (N.phase === "red" || N.braking && N.v < 5), rdclick: () => !!N && N.phase === "red" && N.stood > RD.red, rddone: () => !!N && N.phase === "out" && (N.roll.lying > 0.7 * N.roll.n || (N.still || 0) > 2.5),
};
export const ACT = {
    /** Her heel against the flap: one coin falls out, and doesn't lie down. */
    rdfirstone: async () => { const n = N, w = s => N.clock.wait(s); N.M.pose("wr_kick", 0.12); N.K.creak(); N.stays = { s: N.s - 0.15, d: N.d, x: N.s }; N.cam = "one"; N.cart.jolt(0.4, 0.2); N.cart.flap(true); N.roll.want = 1; coin(HIGH(4), 0.3); N.clock.after(0.42, () => coin(HIGH(6), 0.42)); N.clock.after(0.66, () => coin(HIGH(6), 0.16)); N.clock.after(0.5, () => N.M.pose("stand", 0.3)); await w(1.95); if (N !== n) return; N.out = 0.001; N.laid = N.s; N.cam = "ride"; film(false); N.L.feel("surprised"); },
    rdclicks: () => { if (N) { N.V.play("light-clunk", { take: 1 }); N.cam = "up"; } }, /** And up, so that one sees what they have written */ rdhigh: () => { if (N) N.high = 0.001; },
    rdgreen: async () => { const n = N, w = s => N.clock.wait(s); await w(0.3); if (N !== n) return; N.V.play("light-clunk", { take: 2 }); N.H.sig.now("green"); N.H.red.color.set("#35ff96"); await w(0.35); if (N !== n) return; N.M.pose("wr_kick", 0.12); await w(0.15); if (N !== n) return; N.v = 2.6; N.phase = "go"; N.after = true; N.cam = "ride"; film(false); rumble(0.4, 0.3, 120); N.clock.after(0.3, () => N.M.pose("stand", 0.3)); N.clock.after(1.2, () => N.L.feel("laugh")); },
    /** From in front, down low: all of it comes after them. */ rdtail: () => { if (N && N.phase === "go") { N.cam = "tail"; film(true); } }, rdahead: () => { if (N && N.cam === "tail") { N.cam = "ride"; film(false); } },
    /** They stand beside the cart, where it stopped. */
    rdstand: () => { if (!N) return; N.clock.off = true; N.clock = new Clock(); const { L, M } = N; if (N.phase !== "out") { N.phase = "out"; N.s = RD.halt; } N.stand = N.t; N.d = cl(N.d, -3, 3); N.a = N.lean = N.bank = N.v = N.y = N.grass = 0; N.k = null; N.lo.m.visible = false; L.hand = L.hand2 = M.hand = M.hand2 = null; M.wear({ coat: true, bag: true }); for (const f of [L, M]) { f.pose("stand", 0); f.feel("calm"); } L.look(M.B.head); M.look(L.B.head); N.gold.U.uSize.value = 0.75; N.H.dimmed = 0.3; N.cam = "stand"; film(true); },
    rdcam: n => { if (N) N.cam = n; }, /** "Go on": the empty road before them. */ rdgo: () => { if (!N) return; N.cam = "ahead"; const p = N.H.at(N.s + 30, N.d, 1, new V3()); N.M.look(p); N.clock.after(0.9, () => N.L.look(p)); N.L.feel("smile"); },
    rdout: () => stage.fade(1, 0.9),
};
/** 5.5 out of nothing: it has all been written, and the gold lies there. */
function enterEnd() { enter(); const R = N.roll, n = N.low ? 200 : 400; N.out = 99; N.got = 400; N.phase = "out"; N.s = N.laid = RD.halt; N.d = -1; N.v = 0; for (let s = RD.from + 48, i = 0; s < RD.halt - 1; s += RD.coin, i++) { const A = s < DH.ramp[0] - 20 ? 5.6 : 5.2; N.gold.add(s, -A * Math.cos((s + 9) / RD.hers[2] * 2 * PI), true); } N.n = N.gold.n; R.lies(n, RD.halt, { s: N.s, d: N.d }); ACT.rdstand(); }
export const SETS = { ride: { need, enter }, rideEnd: { need, enter: enterEnd } }, PLACES = {};
export const BEATS = [{ id: "ride", cut: true, from: { set: "ride", mirel: "none" }, steps: [
    0.3, "istandback", ["do", "rdfirstone"], ["until", "rdmore"], ["do", "rdtail"], 2.7, ["do", "rdahead"], ["until", "rdstood"], "nobodyhere", 0.2, "itsred", ["until", "rdclick"], ["do", "rdclicks"], ["do", "rdgreen"], ["until", "rddone"], 0.5, "zigzags", ["do", "rdhigh"], 0.9, "whatdidthink", 1.6 ] },
    // 5.5: they've climbed out, there where it stopped. Nobody pushes and nobody kicks; behind them everything they've written
    { id: "row", from: { set: "rideEnd", mirel: "none" }, steps: [
        ["do", "rdstand"], 0.7, ["do", "rdcam", "mirel"], "envelopes", 0.2, ["do", "rdcam", "stand"], "nobodyknocked", 0.3, ["do", "rdcam", "her"], "turnedaround", 0.2, ["do", "rdcam", "lulu"], 0.2, "thatwasme5", 0.3, ["do", "rdcam", "both2"], "likedacurve", 0.5, ["do", "rdgo"], 0.2, "whateveryoulike", 0.2, ["do", "rdout"] ] }];

// ── who leans, and what the cart does with it (lean: + to the right, d: + to the left) ──
function leaning(dt) {
    const on = N.phase === "go" || N.phase === "roll", mx = N.out ? input.moveX || 0 : 0, side = Math.abs(mx) > 0.15 ? Math.sign(mx) : 0; if (side !== N.side) { N.side = side; N.off = 0; } else if (side && N.d * -side > Math.min(N.H.half(N.s) + 0.2, N.lim(N.s) - 0.3)) N.off += dt; const his = on && !!side && N.off < RD.off; if (his) N.idle = 0; else N.idle += dt; const w = N.H.half(N.s), cars = N.lim(N.s) < w - 0.3, bridge = N.s > DH.under[0] - 34 && N.s < DH.under[1] + 4, lim = bridge ? 6.2 : N.lim(N.s) - 0.4; let to = 0;
    // (Mirel's: a curve over all the lanes, as she has always driven it)
    const amp = Math.min(RD.hers[1], lim - 1), goal = -amp * Math.cos((N.s + 9) / RD.hers[2] * 2 * PI); if (his) to = cl(mx, -1, 1); else if (on && N.idle > RD.hers[0]) to = cl((N.d - goal) * 0.42 + N.a * 1.7, -1, 1);
    const over = N.d > lim ? N.d - lim : N.d < -lim ? N.d + lim : 0; if (over) to = cl(to + over * 0.55, -1, 1); if (N.braking) to = cl((N.d + 4.0) * 0.2 + N.a * 2.2, -1, 1);
    N.lean += (to - N.lean) * tau(dt, his ? 5.5 : 3.2); N.a += (-N.lean * RD.leans[0] * 13 / Math.max(13, N.v) - N.a) * tau(dt, RD.leans[1]) * cl(N.v / 5); N.d += Math.sin(N.a) * N.v * dt; const hard = bridge ? 8 : cars ? N.lim(N.s) - 0.25 : w + 3.3; if (Math.abs(N.d) > hard) { N.d = Math.sign(N.d) * hard; if (N.a * N.d > 0) N.a *= 0.5; }
    // (over on two wheels, on the asphalt: it goes faster, and more falls out)
    { const good = his && Math.abs(N.d) < lim - 0.05 ? Math.abs(N.lean) : 0; if (good > 0.3) { N.flow = Math.min(1, N.flow + RD.flow[0] * good * dt); N.got += RD.crowd[2] * good * dt; } else if (N.phase === "go") N.flow = Math.max(0, N.flow - RD.flow[1] * dt); }
    // over the grass
    if (Math.abs(N.d) > w + 0.2 && N.v > 1) { N.grass += dt; N.v -= N.v * 0.35 * dt; N.shake = 1; if ((N.gb = (N.gb || 0) - dt) <= 0) { N.gb = 0.16; N.cart.hop(0.5); rumble(0.5, 0.4, 70); } if (N.grass > 0.45 && !N.leaf[0].visible) { N.leaf[0].visible = N.leaf[1].visible = true; N.L.feel("surprised"); } } N.shake = Math.max(0, N.shake - dt * 3); N.V.to("leaves", N.shake * 0.9, { tc: 0.08, rate: 1.2 });
}
function speed(dt) {
    if (N.phase === "go") {
        const left = LINE - N.s, br = N.br || lerp(...RD.brake, N.flow); if (!N.after && left < N.v * N.v / 2 / br + 0.1) {
            if (!N.braking) { N.braking = true; N.br = br; N.M.pose("wr_back", 0.2); N.L.feel("surprised"); N.K.creak(); rumble(0.5, 0.3, 200); } N.v = Math.sqrt(Math.max(0, 2 * br * Math.max(0, left)));
            if (left < 0.02) { N.v = 0; N.s = LINE; N.phase = "red"; N.stood = 0; N.braking = false; N.cart.jolt(0.25, 0); N.K.sigh(); N.M.pose("stand", 0.35); N.L.feel("calm"); N.cam = "light"; film(true); }
        } else { const i = N.after ? N.s > DH.under[1] ? 2 : 1 : 0; N.v += (lerp(RD.v[i], RD.fast[i], N.flow) - N.v) * RD.gets * dt * (N.v < 3 ? 1.5 : 1); }
        if (N.after && N.s > DH.bump) { N.phase = "air"; N.air = 0; N.k = 0; N.cam = "air"; film(true); N.K.kick(0.8); rumble(0.8, 0.8, 160); N.L.feel("surprised"); }
    } else if (N.phase === "red") { N.stood += dt; N.lean *= 1 - tau(dt, 6); N.a *= 1 - tau(dt, 5); N.L.look(N.stood > 1.2 && N.stood < 3 ? N.M.B.head : null); }
    else if (N.phase === "roll") { const rest = RD.halt - N.s, rl = N.rl ||= lerp(...RD.rolls, N.flow); if (N.v < 10) N.roll.lie(RD.halt); N.v = Math.min(N.v, Math.sqrt(Math.max(0, 2 * rl * rest))); if (N.v < 5.5 && N.cam !== "back") { N.cam = "back"; film(true); } if (N.v < 0.25) { N.v = 0; N.phase = "out"; N.K.sigh(); N.L.look(N.M.B.head); } }
}
/** Everything's up, and nobody's in a hurry. */
function flying(dt) {
    N.air += dt; const u = N.k = cl(N.air / RD.air[0]); N.y = RD.air[1] * Math.sin(PI * u) ** 0.8; N.lo.m.visible = true; if (!N.laughs && u > 0.42) { N.laughs = true; N.M.feel("laugh"); N.L.feel("laugh"); N.V.play("up-laugh-mirel", { vol: 1 }); N.V.play("up-laugh-lulu", { vol: 0.7, late: 0.9 }); }
    if ((N.tw = (N.tw || 0) - dt) <= 0 && u > 0.1 && u < 0.85) { N.tw = 0.17; coin(HIGH(6 + (N.tn = (N.tn || 0) + 1) * 3 % 9), 0.13, { pan: Math.sin(N.tn * 2) * 0.7 }); }
    if (u >= 1) { N.phase = "roll"; N.y = 0; N.k = null; N.lo.m.visible = false; N.cart.hop(1); N.cart.jolt(0.8, 0.3); N.K.land(1); rumble(1, 0.9, 260); for (let i = 0; i < 16; i++) { coin(HIGH(i * 5 % 11), 0.20, { late: i * 0.035, pan: Math.sin(i * 2.4) * 0.6 }); N.gold.add(N.s - 0.6 - (i * 0.37 % 2.2), cl(N.d + 1.5 * Math.sin(i * 2.4), -8, 8)); } N.laid = N.s; N.cam = "ride2"; film(false); }
}
/** Where the two of them are, and whose hands are where. On two wheels it turns about the lower ones. */
function pose(dt) {
    const H = N.H, o = N.cart.obj, w = H.way(N.s, {}), L = N.L, M = N.M, h = w.h + N.a, u = N.k || 0, air = N.phase === "air"; H.at(N.s, N.d, 0.02 + (Math.abs(N.d) > H.half(N.s) ? 0.09 : 0) + N.y + Math.sin(Math.abs(N.bank)) * 0.19 + 0.012 * N.shake * Math.sin(N.t * 60), o.position); o.rotation.order = "YXZ"; o.rotation.set(Math.atan(w.p) - (air ? 0.22 * Math.cos(PI * u) : 0), h, N.bank); o.updateMatrixWorld(true); o.getWorldQuaternion(_q);
    const put = (f, x, y, z) => { f.obj.position.set(x, y, z).applyMatrix4(o.matrixWorld); f.obj.rotation.order = "YXZ"; f.obj.quaternion.copy(_q); }, hand = (x, y, z, left) => { _v.set(x, y, z).applyMatrix4(o.matrixWorld); return { x: _v.x, y: _v.y, z: _v.z, w: 1, left, g: 0.8 }; }, float = air ? 0.16 * Math.sin(PI * u) : 0;
    if (N.stand != null) { const who = talk.speaking(), dt_ = dt, at = (f, l, a, turn) => { _v.set(l, 0, a).applyMatrix4(o.matrixWorld); H.at(N.s + a, N.d + l, 0.02, f.obj.position); f.obj.rotation.order = "YXZ"; f.obj.rotation.set(0, h + turn, 0); }; at(L, -0.86, -0.20, 0.62); at(M, 0.80, -0.05, -0.75); L.update(dt_, { talk: who === "lulu" }); M.update(dt_, { talk: who === "mirel" }); return; }
    put(L, 0, RD.seat[0] + float, RD.seat[1]); L.hand = hand(0.275, 0.93, 0.16, true); L.hand2 = hand(-0.29, 0.93, 0.16, false); put(M, 0, RD.bar[0] + float * 0.5, RD.bar[1]);
    M.hand = hand(HANDLE.x, HANDLE.y, HANDLE.z, true); M.hand2 = hand(-HANDLE.x, HANDLE.y, HANDLE.z, false); const who = talk.speaking(), wind = cl(N.v / 1.6, 0, 9); L.update(dt, { talk: who === "lulu", wind }); M.update(dt, { talk: who === "mirel", wind });
}
function swirl() { const m = N.lo.m, o = N.cart.obj.matrixWorld, u = N.k || 0, up = ease(u / 0.35) * (1 - ease((u - 0.80) / 0.20)); N.lo.L.forEach((c, i) => { const a = c.a + N.t * c.s * 1.2, r = c.r * up; _v.set(Math.sin(a) * r, 0.62 + c.y * up, Math.cos(a) * r - 0.2).applyMatrix4(o); _q.setFromEuler(_e.set(c.t + N.t * c.w, c.t * 2, N.t * c.w * 0.7)); m.setMatrixAt(i, _m.compose(_v, _q, ONE)); }); m.instanceMatrix.needsUpdate = true; }
/** A coin every so many metres; toward the sea they ring higher. */
function lays() { if (N.phase !== "go" && N.phase !== "roll" || N.v < 1.2) return; while (N.s - 0.9 > N.laid) { N.laid += RD.coin; const i = N.n++, m = HIGH(Math.round(lerp(9, 1, cl((N.d + 8.5) / 17)))); N.gold.add(N.laid, N.d - Math.sin(N.a) * 0.9); N.cart.flap(i % 2 === 0); if (i % 2 === 0) coin(m, i % 8 === 0 ? 0.42 : 0.24, { pan: cl(-N.d / 12, -0.6, 0.6) }); if (i % 8 === 0) coin(m - 12, 0.2, { late: 0.01 }); rumble(0.02, 0.12, 12); } }
/** One, a few, a small crowd; and everything that falls out while she leans. And how it rings. */
function comes(dt, v) {
    const R = N.roll; if (N.out) { N.out += dt; const [a, b, c] = RD.comes; R.want = N.out < a ? 1 + Math.floor(N.out / a * 2) : N.out < b ? 3 + 9 * (N.out - a) / (b - a) : Math.min(400, (12 + (RD.crowd[0] - 12) * ease((N.out - b) / c) + RD.crowd[1] * Math.max(0, N.out - b - c) + N.got)) * (N.low ? 0.5 : 1); } if (N.phase === "out") N.still = (N.still || 0) + dt; R.tick(dt, { s: N.s, d: N.d, v, k: N.k, bar: N.after ? null : DH.stop - 0.3, cap: gfx.tier === "low" ? 200 : gfx.demoted ? 300 : 400 }); N.rush.tick(dt, { s: N.s, d: N.d, v, n: R.n, eye: N.H.set.camera.position });
    { const l = R.late; if (l && l.step !== N.ls) { N.ls = l.step; if (l.step === 1) coin(HIGH(10), 0.3, { pan: 0.3 }); if (l.step === 3) { coin(HIGH(7), 0.2); coin(HIGH(7), 0.12, { late: 0.12 }); } } }
    N.rg = (N.rg || 0) - dt; if (R.n > 2 && N.rg <= 0 && R.move > 0.02) { const red = N.phase === "red", i = N.ri = (N.ri || 0) + 1; N.rg = red ? 0.10 : lerp(0.34, 0.075, R.move); coin(HIGH((red ? 8 : 2) + i * 7 % (red ? 5 : 9)), (red ? 0.035 : 0.06 + 0.09 * R.move) * (0.6 + 0.4 * ((i * 0.618) % 1)), { pan: Math.sin(i * 2.4) * 0.8 }); }
}
function tick(dt) {
    thumbs.pedals(false); if (N.phase !== "go" && N.phase !== "roll") thumbs.stick("off"); const n = N, H = N.H; N.t += dt; N.clock.tick(dt); if (N !== n) return; leaning(dt); speed(dt); const air = N.phase === "air", v = air ? RD.v[2] * RD.slow : N.v; N.s = Math.min(N.phase === "go" && !N.after ? LINE : RD.halt, N.s + v * Math.cos(N.a) * dt); if (air) { flying(dt); N.a *= 1 - tau(dt, 1.5); N.d += (cl(N.d, -5, 5) - N.d) * tau(dt, 1); }
    N.bank += (N.lean * cl(N.v / 9) * RD.bank * (air ? 0.4 : 1) - N.bank) * tau(dt, 6); N.cart.tick(dt, v, 0); pose(dt); if (N.lo.m.visible) swirl(); lays(); comes(dt, v); N.gold.tick(dt); const dk = H.dark(N.s); const front = !(N.cam.startsWith("ride") || N.cam === "one" || N.cam === "up" || N.cam === "ahead"); const st = N.stand != null, near = st || N.cam === "back" || N.cam === "air"; N.glow.intensity = (st ? 2.6 : near ? 0.8 : front ? 1.5 : 6) * (1 - 0.98 * dk); N.face.intensity = (st ? 1.1 : near ? 0.75 : front ? 1.5 : 0) * (1 - dk); N.roll.light += ((near ? 0.5 : front ? 0.8 : 1) - N.roll.light) * (near ? 1 : tau(dt, 4));
    const sea = step(DH.under[1], DH.under[1] + 30, N.s); N.K.update(dt, { v: air ? 0 : N.v, left: 0.9, high: 0 }); N.V.to("sea-below", 0.7 * sea, { tc: 0.8 }); const wv = cl((air ? 14 : N.v) / 13, 0, 1.08); N.V.to("ride-wind", 0.9 * wv ** 1.5, { rate: 0.8 + 0.3 * wv, hz: 500 + 4000 * wv, tc: 0.25 }); N.V.to("night-out", (1 - 0.7 * cl(wv, 0, 1)) * (1 - sea), { tc: 0.3 }); N.V.tick(); H.red.intensity = H.sig.is === "red" ? 10 : 10 * (1 - step(DH.stop + 12, DH.stop + 40, N.s)); if (H.lit > 0.5 && sea > 0.5 && !(N.t - (N.ov ?? -9) < 5)) { N.ov = N.t; N.V.play("beam-over", { vol: 0.8 }); }
    look(dt);
}
/** Pictures: [from (left, up, ahead of the cart), to, how wide]. */
const VIEW = {
    tail: { t: [[1.5, 1.15, 5.2], [-0.1, 1.2, -2.5], 60], w: [[1.9, 0.95, 4.4], [-0.2, 1.05, -2.5], 48] },
    up: { t: [[0.35, 2.05, -3.9], [-0.55, 2.85, 9.0], 54], w: [[1.6, 1.8, -3.6], [-0.9, 2.5, 9.0], 40] }, both: { t: [[1.25, 1.75, 3.3], [0.0, 1.16, -0.25], 46], w: [[1.3, 1.6, 3.0], [0, 1.2, -0.25], 36] },
    stand: { t: [[0.35, 2.55, 6.1], [-0.02, 0.98, -3.0], 57], w: [[0.9, 2.1, 5.0], [0.05, 1.0, -3.0], 42] }, both2: { t: [[-0.25, 1.95, 5.1], [-0.02, 1.10, -1.2], 55], w: [[-0.5, 1.7, 4.1], [0.05, 1.05, -1.2], 36] }, mirel: { t: [[-0.35, 1.30, 2.75], [0.72, 1.16, -0.05], 39], w: [[0.0, 1.20, 2.25], [0.72, 1.17, -0.05], 30] }, /* (over Lulu's shoulder: to her) */ her: { t: [[-2.05, 1.62, 0.32], [0.80, 1.08, 0.02], 46], w: [[-2.2, 1.56, 0.66], [0.62, 1.14, 0.02], 29] }, lulu: { t: [[0.25, 1.45, 2.5], [-0.80, 1.36, -0.20], 38], w: [[0.0, 1.42, 2.15], [-0.72, 1.33, -0.20], 29] }, ahead: { t: [[0.0, 2.45, -5.0], [0.0, 0.85, 7.0], 54], w: [[0.9, 1.9, -3.9], [-0.2, 0.85, 7.0], 42] },
    light: { t: [[2.0, 2.35, 4.9], [-0.35, 0.95, -2.0], 52], w: [[2.5, 2.1, 4.9], [-0.45, 0.85, -2.0], 50] }, air: { t: [[3.6, 0.75, 3.5], [0, 1.72, -0.3], 58], w: [[3.4, 0.8, 3.1], [0, 1.55, -0.3], 48] }, back: { t: [[0.6, 2.9, 5.6], [0.1, 0.9, -2.6], 52], w: [[1.3, 2.4, 5.0], [0.3, 1.0, -3.0], 42] },
};
/** From behind, high enough to see the curves they've still got room for; and for faces, from in front. */
function look(dt) {
    const c = N.H.set.camera, H = N.H, tall = c.aspect < 1, o = N.cart.obj, cam = N.cam, was = N.wasCam; if (cam !== was) { N.cut = true; N.wasCam = cam; N.ct = 0; } N.ct += dt; let f, roll = 0;
    if (cam.startsWith("ride")) { const k = cl(N.v / 15), g = N.wide = lerp(N.wide || 0, N.roll.n / 400, tau(dt, 1)), R = (tall ? lerp(4.6, 6.2, k) : lerp(3.6, 4.8, k)) + 1.6 * g, y = (tall ? lerp(2.6, 2.95, k) : lerp(2.0, 2.15, k)) + 0.6 * g; N.cd = N.cut ? N.d : lerp(N.cd ?? N.d, N.d, tau(dt, 6)); H.at(N.s - R, N.cd, y, _v); H.at(N.s + 7, lerp(N.cd, N.d, 0.7) * 0.94, tall ? 0.35 : 0.75, _w); f = (tall ? 58 : 48) + 14 * k + 5 * N.flow; roll = -N.bank * 0.16; }
    // (it stays where it is, low over the road: the coin falls before it, and they roll on)
    else if (cam === "one") { const q = N.stays, k = ease(N.ct / 1.6); H.at(q.s - (tall ? 1.95 : 2.9), q.d + 0.62, 0.44, _v); /* (sideways from farther off: her head was above the picture) */ H.at(lerp(q.x + 0.5, N.s, 0.16 * k), lerp(q.d + 0.1, N.d, 0.12 * k), tall ? lerp(0.50, 0.66, k) : lerp(0.72, 0.86, k), _w); f = tall ? 54 : 40; }
    else { const [a, b, fov] = VIEW[cam][tall ? "t" : "w"], y = H.way(N.s, {}), h = y.h + (cam === "back" ? 0 : N.a * 0.5), O = o.position, q = (p, out) => out.set(O.x + Math.cos(h) * p[0] + Math.sin(h) * p[2], O.y - (cam === "air" ? N.y * 0.75 : 0) + p[1] - p[2] * y.p, O.z - Math.sin(h) * p[0] + Math.cos(h) * p[2]); q(a, _v); q(b, _w); f = fov; if (cam === "back" && N.high) { const u = ease((N.high += dt) / 4.6); _v.addScaledVector(q(tall ? [0, 11, 8] : [0, 6.5, 7], _a).sub(O), u); q([-N.d, 0, -34], _b); _w.lerp(_b, u * (tall ? 0.8 : 0.42)); N.gold.U.uSize.value = lerp(0.42, 1.0, u); } }
    if (N.cut || !N.cp) { N.cp = _v.clone(); N.cl = _w.clone(); N.cf = f; N.cut = false; } else { const k = cam === "back" ? tau(dt, 4.5) : 1; N.cp.lerp(_v, k); N.cl.lerp(_w, k); N.cf += (f - N.cf) * tau(dt, 3); } c.position.copy(N.cp); c.up.set(0, 1, 0); c.lookAt(N.cl); c.rotateZ(roll); if (Math.abs(c.fov - N.cf) > 0.01) { c.fov = N.cf; c.updateProjectionMatrix(); } c.updateMatrixWorld(); H.tick(dt, N.s, c, o.position, N.k);
}
