// features/fivemin/avenuek.js — 6.8 THE WALK (place "avenuek"; chapter 6, docs/next/five/bigwater.md): Avenue K, the town's own, wet, nobody up. The names of its questions and deeds begin with av….
// ✋ Lulu unties the cart and pushes. In front of her the two of them, a good foot of air between them. The coat, held out behind her without looking. Across there the bank of 5.3 (overbank.js), and nobody at home over it.
// It ends in the middle of the street; what comes round the corner is comein.js. Nobody has to do anything: she unties it by herself, and the thumb that pushes only decides how near she keeps.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { glyph, input, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as K from "./parking.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as talk from "./talk.js";
import * as stage from "./stage.js";
import { Rail } from "./drrail.js";
import { Push } from "./push.js";
import { makeCart, cartReady } from "./cart.js";
import { coatReady } from "./lulu.js";
import { promptAt } from "./night.js";
import { S as SKY } from "../atmos/common.js";
import { WN } from "../life/windows.js";
import { PU } from "../life/puffs.js";
import { setMistPin } from "../life/breath.js";
import { Gold } from "./sheet.js";
import { Eye, tau } from "./trailkit.js";
import { overBank } from "./overbank.js";
import { EA } from "./east.js";
import { faces } from "./guard.js";
import * as thumbs from "./thumbs.js";
import { waits } from "./waits.js";
import { feel, speaker } from "./comeinpose.js";
import { wx, wz, wH, toLocal } from "../town/plan.js";
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, G = 0.05, _v = new V3(), _a = new V3(), _b = new V3(), _c = {};
/** The town's own metres; they walk toward +x. car: where hers stands (City Hall's kerb) · knot: the cart behind it, and where Lulu crouches · z: the line they walk on · air: from the one to the other · from: where they are when they set off · wet: how wet the street is
 *  Seconds: untie: until she does it by herself · Metres a second: v; slow: while the coat changes hands */
export const AV = { car: [-65.4, 151.75], knot: [-69.35, 151.45], z: 149.2, air: 1.10, from: -60.6, wet: 1, untie: 4.5, v: 1.2, slow: 0.62 };
let N = null; export const now = () => N;
const W = (x, z) => [wx(x, z), wz(x, z)], root = () => N.T.town.root;
export const need = () => Promise.all([K.need(), FOLK.ready("lulu", "mirel", "bunim", "coatHeld"), X.load("comein"), X.load("push"), cartReady(), coatReady()]);

/** Everybody's asleep: nobody drives, no light in a window. (As in 5.1.) */
function asleep() { if (ctx.traffic) for (const c of [...ctx.traffic.cars]) ctx.traffic.remove(c); const L = ctx.town.debug.LIFE; if (L) { for (const b of L.bikes || []) b.obj.visible = false; for (const p of L.people || []) p.p.obj.visible = false; } N.T.town.mats.glow.emissiveIntensity = 0.02; if (N.T.town.spill) N.T.town.spill.visible = false; }
/** No steam out of the street where they walk: they would vanish in it. (The town finds its manholes when it likes.) */
function dry() { if (N.holes === PU.manholes) return; N.holes = PU.manholes; for (const m of N.holes) { const q = toLocal(m.x, m.z, _c); if (m.steam && Math.abs(q.z - AV.z) < 9 && q.x > -90 && q.x < 0) { m.steam = false; N.steam.push(m); } } }
/** The rope from her bumper to the cart: it sags, and it has a bow in it. */
function knotted() {
    const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#c9a56a", roughness: 0.95 }), a = [AV.car[0] - 2.12, 0.50, AV.car[1] - 0.12], b = [AV.knot[0] + 0.46, 0.60, AV.knot[1]], mid = [(a[0] + b[0]) / 2, 0.36, (a[2] + b[2]) / 2], tube = (P, r = 0.013) => { const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(v => new V3(...v))), 26, r, 7), m); g.add(q); };
    tube([a, mid, b]); for (const s of [-1, 1]) tube([a, [a[0] - 0.05, a[1] + 0.05, a[2] + 0.07 * s], [a[0] - 0.02, a[1] + 0.01, a[2] + 0.12 * s], a], 0.011); tube([a, [a[0] - 0.05, a[1] - 0.10, a[2] + 0.03], [a[0] - 0.03, a[1] - 0.20, a[2] + 0.05]], 0.011); g.name = "smRope"; g.free = () => { g.removeFromParent(); for (const q of g.children) q.geometry.dispose(); m.dispose(); }; return g;
}
function make(W_) {
    const p = K.make(W_, { sky: 0.872, weather: ["clear", 1], night: true, at: ["Avenue K", -60, -1.75, 0, 1], clear: pc => pc.x > -78 && pc.x < 0 && pc.z > 136 && pc.z < 154 }), T = K.now(); T.radio = null; T.toot = T.ans = null; T.spot.her.obj.visible = false; ctx.atmos.headlights(0);
    const r = T.town.root, L = FOLK.lulu(), M = FOLK.mirel(), U = FOLK.bunim({ suit: true }), gold = new Gold(8, (u, v, o) => o.set(u, 0.045, v)), power = WN.power; WN.power = () => false; r.add(L.obj, M.obj, U.obj); M.wear({ coat: true, bag: true }); U.hat("hands");
    const c = ctx.car; c.place(wx(...AV.car), wz(...AV.car), wH(PI / 2)); c.vx = c.vz = 0; c.syncObject && c.syncObject(); c.showDriver(false);
    const glow = new THREE.PointLight("#ffb54a", 5, 5.5, 1.6), cart = makeCart({ turn: EA.turn }), key = new THREE.PointLight("#cfd9ff", 0, 8, 1.3); glow.position.set(0, 1.35, 0.1); cart.obj.add(glow); cart.level(1); r.add(cart.obj, key);
    N = { T, L, M, U, cart, gold, key, V: X.mouth(), Z: waits(), rope: knotted(), bank: overBank(r), arm: FOLK.coatArm(), t: 0, px: AV.from, pv: 0, said: [], took: [], log: [], phase: "knot", shot: "", back: () => { WN.power = power || null; } }; r.add(N.rope); N.arm.visible = false; N.say = speaker(N, () => N);
    // (over the bank there's nobody at home; the bank has its night light on)
    { const B = N.bank; B.g.traverse(o => { if (o.isLight) o.intensity = 0; if (o.material && o.material.isMeshBasicMaterial) o.visible = false; if (o.material && o.material.emissive && o.material.emissiveIntensity > 0.2 && o.material.emissiveIntensity < 1) o.material.emissiveIntensity = 0.02; if (/smGoodShoe|smBrush/.test(o.name)) o.visible = false; }); B.b.obj.visible = false; for (const [x, y, z, k, d] of [[0, 2.2, 1.6, 16, 8], [-4.3, 1.7, 1.0, 5, 5], [4.3, 1.7, 1.0, 5, 5]]) { const l = new THREE.PointLight("#ffd9a0", k, d, 1.6); l.position.set(x, y, z); B.g.add(l); } }
    N.steam = []; setMistPin(false); /* (the town's own dawn mist drifted right in front of the lens) */ N.eye = new Eye({}, () => ({ x: N.px, z: AV.z, h: PI / 2 }), W); T.guest = { tick, look, controls, dispose }; cart.obj.position.set(AV.knot[0], 0.03, AV.knot[1]); cart.obj.rotation.y = PI / 2; stands(0); void plays(N); return p;
}

/** Upright, sideways: [from, to, how wide, k], from the middle between the two of them: metres to their left (the bank's side), up, ahead. It goes along with them; k: how much of their way (1: all of it), and how much of it what it looks at does */
const SHOTS = {
    pair: { t: [[0.15, 1.42, 4.9], [0, 0.98, -0.6], 46, 0.75], w: [[0.5, 1.30, 4.1], [-0.1, 1.05, -0.8], 36, 0.8] },
    coat: { t: [[-5.7, 1.5, -1.6], [-0.3, 0.92, -0.95], 56, 1], w: [[-3.9, 1.4, -1.5], [-0.3, 1.0, -0.95], 42, 1] },
    bank: { t: [[-1.1, 1.62, -3.4], [2.9, 1.85, 2.8], 64, 1, 0.75], w: [[-1.0, 1.55, -3.2], [2.6, 1.68, 2.8], 44, 1, 0.75] },
    pair2: { t: [[1.6, 1.42, 3.0], [-0.02, 1.10, 0], 56, 0.95], w: [[1.5, 1.38, 2.5], [-0.08, 1.12, 0], 36, 0.95] },
    away: { t: [[-1.6, 2.6, -7.4], [0.5, 0.7, 2.5], 54, 0.7], w: [[-1.6, 2.1, -6.6], [0.4, 0.9, 3.0], 42, 0.7] },
};
/** …and in the town's: [x, y, z] */
const FIXED = { untie: { t: [[-71.4, 1.62, 148.6], [-67.6, 0.72, 151.3], 52], w: [[-70.6, 1.30, 148.3], [-67.4, 0.78, 151.3], 40] } };
const cut = name => {
    N.shot = name; N.st = 0; N.log.push([+N.t.toFixed(2), name]); const F = FIXED[name], x0 = N.px;
    N.eye.follow((dt, cam) => { const [a, b, f, k = 0, l = k] = (F || SHOTS[name])[cam.aspect < 1 ? "t" : "w"], w = (v, j) => F ? W(v[0], v[2]) : W(x0 + (N.px - x0) * j + v[2], AV.z - v[0]), p = w(a, k), q = w(b, l); cam.position.set(p[0], a[1], p[1]); cam.lookAt(q[0], b[1], q[1]); cam.fov = f; });
};
const wait = s => N.Z.wait(s), when = (f, max) => N.Z.when(f, max), hear = (n, o) => N.V.play(n, o), at = (x, y, z) => { const q = W(x, z); return new V3(q[0], y, q[1]); };

async function plays(n) {
    const { M, L, U } = n;
    // the rope off the bumper; whoever does nothing sees her do it
    cut("untie"); await wait(1.1); N.near = [AV.car[0] - 2.15, 0.62, AV.car[1] - 0.15]; await when(() => N.hit, AV.untie); N.near = null; HUD.prompt(""); hear("strap", { vol: 0.6 }); rumble(0.1, 0.3, 60); N.rope.visible = false; await wait(0.55);
    begins(); cut("pair"); await wait(3.0);
    // the coat, held out behind her, and she doesn't look
    N.busy = true; M.pose("button", 0.3); await wait(1.0); N.push.x = N.px - 1.7; cut("coat"); N.slow = true; await wait(0.45); M.wear({ coat: false }); M.pose("holdsout", 0.2); N.out = FOLK.coatOut(M); hear("coat-sleeve", { vol: 0.5 }); await wait(1.35); N.out.free(); N.out = null; N.arm.visible = true; N.slow = false; feel(L, "smile"); await wait(0.9); N.busy = false; N.going = null;
    // across there
    N.px = -62.4; N.push.x = N.px - 5.4; N.behind = 5.2; N.stroll = 0.85; cut("bank"); await wait(0.6); N.points = true; await N.say("mystore", 0.5); M.look(at(-46, 1.7, 136)); await N.say("greenhat", 0.45); N.stroll = N.behind = 0; N.push.x = N.px - 2.7; cut("pair2"); N.points = false; M.look(null); U.look(null); feel(U, "hopes"); await N.say("stillhaveit", 0.9); feel(M, "wellgood1"); await wait(1.7);
    // nobody says any more
    cut("away"); await wait(3.2); n.done = true; if (n.end) n.end();
}
/** From here on the cart is pushed (push.js), and the two go ahead. */
function begins() {
    const n = N; n.phase = "walk"; n.px = AV.from; const p = n.push = new Push({ L: n.L, M: n.M, cart: n.cart, gold: n.gold, root: root(), rail: new Rail([[-70, AV.z], [-30, AV.z], [10, AV.z]]), s: 70 + n.px - 2.7, room: [0.5, 0.5], turn: EA.turn, mute: true, away: () => { }, halt: 0 }); p.idle = 9; p.v = 0.8; p.up = 1;
}
function stands(dt) {
    const { M, U, L } = N, side = [[M, AV.air / 2], [U, -AV.air / 2]], v = N.phase === "walk" ? N.pv : 0, go = v > 0.15; if (go !== N.going && !N.busy) { N.going = go; for (const [f] of side) f.pose(go ? "walk" : f === U ? "hathands" : "stand", 0.3); }
    for (const [f, d] of side) { f.obj.position.set(N.px + (f === U ? 0.08 : 0), G, AV.z + d); f.obj.rotation.set(0, PI / 2, 0); f.update(dt, { walk: go ? v : 0, talk: talk.speaking() === (f === M ? "mirel" : "bunim") }); }
    if (N.phase === "knot") { if (L.cur.name !== "crouch") L.pose("crouch", 0); L.obj.position.set(AV.car[0] - 2.30, G, AV.car[1] - 0.95); L.obj.rotation.set(0, -0.10, 0); const q = W(AV.car[0] - 2.14, AV.car[1] - 0.14), k = 0.03 * Math.sin(N.t * 6); L.hand = { x: q[0], y: 0.54 + k, z: q[1], w: 1, left: true, g: 0.8 }; L.hand2 = { x: q[0], y: 0.50 - k, z: q[1], w: 1, left: false, g: 0.8 }; L.update(dt, {}); }
}
const tap = () => { const p = !!(input.pressed.interact || input.pressed.confirm); if (p) input.pressed.interact = input.pressed.confirm = false; return p; };
function tick(dt) {
    const n = N; N.t += dt; thumbs.pedals(false); thumbs.stick(N.push ? "on" : "off"); asleep(); dry(); SKY.wet = AV.wet; if (!stage.world.run) talk.tick(dt); N.hit = tap(); N.Z.tick(dt); if (N !== n) return; const { U, push } = N;
    if (push) { const gap = N.px - push.x, to = N.slow ? AV.slow : cl((N.stroll || AV.v) - (N.behind ? 0 : gap - 2.7) * 0.45, 0.3, 1.6); N.pv += (to - N.pv) * tau(dt, 3); N.px += N.pv * dt; push.halt = push.s + Math.max(0, gap - (N.behind || (N.slow ? 1.35 : 2.1))); push.idle = Math.max(push.idle, 9); }
    stands(dt); if (push) push.tick(dt, { talk: talk.speaking(), mine: true }); U.hand = N.points ? { ...point(), w: 1, left: true, g: 0.2 } : null; if (N.points) U.look(at(-46, 1.9, 136)); if (N.out) N.out.update(dt); if (N.arm.visible) N.arm.on(N.L); N.gold.tick(dt); N.V.tick();
    if (N.near && !ctx.paused) { const q = W(N.near[0], N.near[2]); promptAt(glyph("interact"), _v.set(q[0], N.near[1], q[1]), ctx.camera, 26); }
}
/** His arm, out toward the bank; not across anybody. */
const point = () => { const q = W(N.px + 0.20, AV.z - AV.air / 2 - 0.46); return { x: q[0], y: 1.22, z: q[1] }; };
function look(dt, cam) {
    if (!N) return; asleep(); N.eye.look(N.seen == null ? 0 : N.t - N.seen, cam); N.seen = N.t; const near = N.shot !== "away";
    // (a little light from beside the lens)
    N.T.town.root.worldToLocal(_a.copy(cam.position)); cam.getWorldDirection(_b).multiplyScalar(1.2).add(cam.position); N.T.town.root.worldToLocal(_b); N.key.position.set(_b.x, _b.y + 0.7, _b.z); N.key.intensity = near ? 2.6 : 0; faces(cam, ...(/pair/.test(N.shot) ? [N.M, N.U] : N.shot === "coat" ? [N.M, N.L] : []));
}
function controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; return true; }
function dispose() {
    if (!N) return; const n = N; N = null; n.back(); setMistPin(null); for (const m of n.steam) m.steam = true; if (n.push) n.push.dispose(); else n.cart.dispose(); n.rope.free(); n.bank.free(); n.arm.free(); n.V.stop(0.6); if (n.T.town.spill) n.T.town.spill.visible = true; HUD.prompt(""); if (n.gold.dispose) n.gold.dispose(); n.gold.obj.removeFromParent(); n.key.removeFromParent();
    for (const f of [n.L, n.M, n.U]) { f.hand = f.hand2 = null; f.obj.removeFromParent(); if (f.own) f.own.dispose(); } ctx.car.showDriver(true);
}
addTouchButton({ id: "smWalk", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.near) });
export const PLACES = { avenuek: { need, make } }, SETS = {}, COND = { avdone: () => !N || !!N.done }, ACT = { avout: () => stage.fade(1, 0.8) };
export const BEATS = [{ id: "avenuek", cut: true, from: { place: "avenuek", mirel: "none" }, steps: [["until", "avdone"], ["do", "avout"]] }];
