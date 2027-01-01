// features/fivemin/rope.js — THE SEA AND THE TOWER'S DOOR (state "smRope"). Three scenes are played here: 6.2 (promise.js), 6.5 with 6.6 A (over.js), and, in this file, 6.6 B: FIVE PEOPLE ON A ROPE (, played on ropeset.js; docs/next/five/bigwater.md). Lulu has stopped at the turn-off and stays in the car. Zaidy gets up. A PROTOTYPE:
//   storymode.html?storymode=1&try=rope   (&deep=shin, &deep=knee: the water higher, to compare; &from=set|above|half|end|door|car: from there on)
// The Judge and old Feldstein are played by other people until they're made (HOLD).
// THE HANDS keep her headlights on them. They stay by themselves; a wave lifts the car, and the light slides off the road. One nudge (✋, or the stick) and it's back; whoever does nothing: the car settles, and it comes back alone.
// In the dark the five stand still, and nothing else happens to them: nobody slips, nobody is in danger. Halfway they stop anyhow; ✋ is the horn: long, short, short.
// One sees the start, the middle and the end. Between them the picture is up at the lamp, where time goes by: two small lights that don't move, and something dark that does.
import * as THREE from "three";
import { carLamp, HOOK } from "./carlamp.js";
import { ctx, registerState, setState } from "../../core/ctx.js";
import { input, glyph, rumble, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import * as A from "../../audio.js";
import { ensureModels } from "../../models.js";
import { gfx } from "../../core/quality.js";
import { fade } from "./stage.js";
import { ROPES, stepDown } from "./wading.js";
import { KNOT as KNEELS } from "./townmen.js";
import * as thumbs from "./thumbs.js";
import * as talk from "./talk.js";
import { promptAt } from "./night.js";
import * as F from "./neighbors.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as B from "./props.js";
import { faces } from "./guard.js";
import { cord } from "./cord.js";
import { makePlace, DEEP, ROPE } from "./ropeset.js";
import { facts } from "./state.js";
import { RING } from "./waterpath.js";
import { towed } from "./ringcars.js";
import * as FIRST from "./promise.js";
import * as OVER from "./over.js";
import * as WHOHAS from "./whohas.js";

/** v: how fast they walk (m/s) · gap: from one to the next · lead: one sees a wave come for so long · every: from wave to wave · slide: how far beside them the light ends up (m) · off: from here on it's dark for them (m)
 *  help: so long it stays off if nobody does anything · hello: so long till she honks by herself · lift: how high a foot comes out of the water */
export const WAY = { v: 0.56, gap: 1.02, lead: 2.0, every: 7.5, slide: 4.2, off: 1.5, help: 4.0, hello: 6.5, lift: 0.075 };
/** Where the three stretches begin (z of whoever goes first), and how far each one goes. */
export const LEG = { set: [-8.6, 6.4], half: [-92.5, 3.8], on: [-96.3, 2.4], end: [-195.6, 4.1] };
const V = THREE.Vector3, PI = Math.PI, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _a = new V(), _b = new V(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new V(0, 1, 0);
let N = null; export const rope = { get on() { return !!N; }, get st() { return N; } };
Object.assign(X.NEEDS, { rope: ["rain-roof", "rain-ground", "rain-her", "sea-storm", "wind-low", "engine-off", "splash", "wave-road", "gust", "knock", "window", "stair", "front-door", "lamp-off", "lamp-hum", "spoon", "door-open", "door-shut", "hook", "stove", "motor", "motor-catch", "drip", "timer-ring", "handbag", "cart-wet"], promise: ["cart-wet", "rain-roof", "rain-ground", "rain-her", "sea-storm", "wind-low", "timer-wind", "handbag", "step-her"] });
export const need = () => { X.load("rope"); X.load("across"); X.load("who"); return Promise.all([F.luluReady(), ensureModels(["lulu"]), FOLK.ready("zaidy", "leibish", "bubbe", "bathrobe", "fraidy", "judge", "feldstein", "malka", "benchBubby", "mirel", "mirelShoes")]); };

const need5 = () => { X.load("promise"); return Promise.all([F.luluReady(), ensureModels(["lulu"]), FOLK.ready("mirel")]); };

// ───────────── who ─────────────
/** In the order they climb down.  */
const CAST = { zaidy: () => FOLK.zaidy().seat(0.47), leibish: () => { const l = FOLK.leibish(); l.wear({ leash: false, box: true }); return l; }, bubbe: () => { const b = FOLK.bubbe(); b.outside(true); return b; }, bathrobe: () => FOLK.bathrobe(), fraidy: () => FOLK.fraidy() }, HOLD = { feldstein: () => FOLK.feldstein(), judge: () => FOLK.judge(), malka: () => FOLK.malka(), bubby: () => FOLK.benchBubby() };
/** Not in a straight line: how far each one walks beside the middle (m) */
const SIDE = [0.10, -0.24, 0.22, -0.28, 0.16], FIVE = Object.keys(CAST), AHEAD = Object.keys(HOLD);
/** Somebody of ours: a figure, and where it is. path: points it walks through, one after the other. */
function person(key, make) {
    const f = make(), wades = !!f.def.poses.wade; f.soaked(wades ? 0.3 : 1); if (!wades) f.def = { ...f.def, step: { ...f.def.step, lift: Math.max(WAY.lift, (f.def.step || {}).lift || 0) } }; N.P.scene.add(f.obj); N.P.set.own(f.own); const p = { key, f, x: 0, y: 0, z: 0, h: PI, v: 0, path: [], top: WAY.v, rope: 0, look: null, foot: 0, talk: false, side: 0, grasp: ROPES[key] || ROPES.zaidy }; f.obj.visible = false; N.P.reflect(f); p.wades = wades; p.pulls = !!f.def.poses.holds; p.wet = 0;
    if (wades) f.splash = (s, x, z, out) => { if (p.y < 0.05) foot(p, x, z, out); };
    return p;
}
const put = (p, x, z, h = PI, y = 0) => { Object.assign(p, { x, z, y, h, v: 0, path: [] }); p.f.obj.visible = true; return p; };
const walkTo = (p, pts, v = WAY.v) => new Promise(res => { p.path = pts.map(q => ({ ...q })); p.top = v; p.res = res; });
function moves(p, dt) {
    const f = p.f, q = p.path[0]; let want = 0;
    if (q) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), last = p.path.length === 1; want = last ? Math.min(p.top, 0.12 + d * 1.6) : p.top; if (d > 0.02) p.h += wrap(Math.atan2(dx, dz) - p.h) * tau(dt, 5); const s = Math.min(d, p.v * dt); if (d > 1e-4) { p.x += dx / d * s; p.z += dz / d * s; } if (q.y !== undefined) p.y = lerp(p.y, q.y, d < 0.02 ? 1 : cl(s / Math.max(d, s) * 1.6)); if (d - s < 0.02) { p.path.shift(); if (!p.path.length) { if (q.h !== undefined) p.turn = q.h; const r = p.res; p.res = null; if (r) r(); } } }
    else if (p.march) { want = N.pace; p.z += (N.lead + p.slot * WAY.gap - p.z) * tau(dt, 3); p.x += (sideOf(p) - p.x) * tau(dt, 1.2); p.h += wrap(PI - p.h) * tau(dt, 4); }
    else if (p.turn !== undefined) { const d = wrap(p.turn - p.h); p.h += d * tau(dt, 4); if (Math.abs(d) < 0.01) p.turn = undefined; }
    p.v = lerp(p.v, want, tau(dt, 6)); if (p.lit || p.leans) { const to = p.leans ? "leanin" : p.y < 0.05 && N.P.deep > 0 ? "wade" : "lamplow"; if (f.cur.name !== to && !f.hang_) f.pose(to, 0.6); } else if (p.wades && !p.downs) { const is = /^(wade|hold|holds|down)$/.test(f.cur.name), box = p.key === "leibish" && f.on.box, to = p.holds && p.pulls ? "holds" : p.holds || p.y < 0.05 && N.P.deep > 0 && p.v > 0.05 && !(box && !p.head) ? "wade" : box ? (p.head ? "boxhead" : "box") : is ? "stand" : ""; if (to && f.cur.name !== to) f.pose(to, 0.6); } f.obj.position.set(p.x, p.y - N.P.deep, p.z); f.obj.rotation.y = p.h; for (const m of f.inWater) m.visible = p.y < 0.05 && N.P.deep > 0;
    // the left hand on the rope: beside them, at the height of the hip; it goes a little up and down with the step
    p.rope = lerp(p.rope, p.holds ? 1 : 0, tau(dt, 4)); if (p.pulls) { p.f.hand = null; p.grips = N.ropes ? p.f.ropeAt(p.grips || undefined) : null; } else if (p.rope > 0.01) { const s = Math.sin(p.h), c = Math.cos(p.h), own = p.wades, hx = own ? p.grasp.x : 0.27, hz = own ? p.grasp.z : 0.17, y = own ? p.grasp.y : 0.80 + 0.012 * Math.sin(N.t * 2.1 + p.slot * 1.7); p.grip = p.grip || new V(); p.grip.set(p.x + c * hx + s * hz, y + p.y - N.P.deep, p.z - s * hx + c * hz); f.hand = own ? null : { x: p.grip.x, y: p.grip.y, z: p.grip.z, w: p.rope, left: true, g: 0.88 }; } else f.hand = p.wades && f.cur.name === "wade" ? (_a.set(0.29, 0.74, 0.06), { x: p.x + Math.cos(p.h) * _a.x + Math.sin(p.h) * _a.z, y: p.y - N.P.deep + _a.y, z: p.z - Math.sin(p.h) * _a.x + Math.cos(p.h) * _a.z, w: 1, left: true, g: 0.3 }) : null;      // (in the water without the rope: the arm hangs)
    if (p.carry) p.carry(p); f.look(p.look); f.update(dt, { walk: p.v < 0.06 ? 0 : p.v, talk: p.talk && talk.speaking() === p.talk });
    // (a foot comes down in the water: a ring, and one hears it)
    if (!p.wades && p.y < 0.05 && p.v > 0.12) { const k = Math.floor(f.ph * 2); if (k !== p.foot) { p.foot = k; const g = k ? 0.07 : -0.07; foot(p, p.x + Math.cos(p.h) * g, p.z - Math.sin(p.h) * g); } }
    if (p.wades) { p.wet = p.holds ? Math.max(p.wet, wetNow()) : p.wet; if (p.wet > 0.02 && Math.abs(p.wet - (p.was || 0)) > 0.004) f.wetTo(p.was = p.wet); }
}
/** A foot goes in, or comes out: a ring, and one hears it. */
function foot(p, x, z, out) { if (N.P.deep < 0) { if (!out && N.near(p)) N.M.play("step-her", { vol: 0.16, take: 1 + Math.floor(Math.random() * 3), pan: panOf(p) }); return; } N.P.rings(x, z, out ? 0.5 : 0.8); if (N.near(p)) { const c = N.P.cam.position, m = q => Math.hypot(q.x - c.x, c.y, q.z - c.z), near = Math.min(...N.five.filter(q => q.f.obj.visible && q.y < 0.05).map(m)), d = m(p), k = cl(3 / d, 0.2, 1); (N.wade ||= X.wading(N.M)).step(p.key, { out, pan: panOf(p), vol: 0.75 * k ** 0.6 * Math.min(1, near / d) ** 3, hz: 1600 + 6000 * k }); /* (whoever is nearest, one hears; the others are there) */ } }
/** How high they're wet by now: it climbs with the way, in cloth it does (0.12 m at the car, 0.36 at the door) */
const wetNow = () => 0.12 + 0.24 * cl((-N.lead - 8) / 186);
/** The rope runs straight: whoever has the hand further out walks further from it. */
const sideOf = p => p.side + (p.grasp.x - 0.28);
const panOf = q => { _a.set(q.x, 0.5, q.z).applyMatrix4(N.P.cam.matrixWorldInverse); return cl(_a.x / (Math.abs(_a.z) + 2), -0.8, 0.8); };

export const enter = o => opens(o), enter5 = o => opens(o, true), enter7 = o => opens({ ...o, from: "who" });
function opens({ free = false, empty = null, from = "hump" } = {}, first = false) {
    HUD.prompt(""); const q = new URLSearchParams(location.search), low = gfx.tier === "low", P = makePlace({ low, deep: DEEP[free && q.get("deep")] || DEEP.ankle, cars: first ? RING.cars : 0 });
    N = { P, low, empty, free, M: X.mouth(), t: 0, w: [], log: [], phase: "still", shot: "", fov: 50, snap: true, c: new V(), l: new V(), lead: LEG.set[0], pace: 0, go: 0, th: 0, goal: 0, rate: 5, on: 1, wave: null, next: 1e9, side: 1, brace: 0, off: 0, lifted: 0, horn: null, bright: 1, sh: 0, open: 0, beam: { x: -340, z: -220, on: 1, k: 0 }, want: false, near: p => Math.hypot(p.x - P.cam.position.x, p.z - P.cam.position.z) < 14 };
    N.tied = towed(low); P.scene.add(N.tied.cart);   N.first = first; P.S.U.uRoad.value = 0.5; if (first) { N.who = { mirel: person("mirel", () => FOLK.mirel()) }; N.five = []; N.held = []; N.lamp = lamp(); if (P.L.glasses) P.L.glasses(false); A.setMusic(null); faces(P.cam); setState("smRope"); void FIRST.promise(N); return; }
    N.who = {}; for (const k of FIVE) N.who[k] = person(k, CAST[k]); for (const k of AHEAD) N.who[k] = person(k, HOLD[k]); N.who.mirel = person("mirel", () => FOLK.mirel()); N.five = FIVE.map((k, i) => Object.assign(N.who[k], { slot: i, side: SIDE[i] })); N.held = AHEAD.map(k => N.who[k]);
    box(N.who.leibish); N.lamp = lamp(); N.knot = knot(); for (const p of N.five) p.f.feel(p.key === "bubbe" ? "worried" : p.f.def.mood);
    const R = { r: 0.012, colour: "#8d7a55", rough: 0.9 }; N.r1 = cord(Array.from({ length: 9 }, (_, i) => [0, 0, i]), { ...R, seg: 56, sag: 0.10 }); N.r2 = cord(Array.from({ length: 7 }, (_, i) => [0, 0, i]), { ...R, seg: 48, sag: 0.10 }); for (const r of [N.r1, N.r2]) { const q = r.m.geometry.index.array; for (let i = 0; i < q.length; i += 3) [q[i], q[i + 1]] = [q[i + 1], q[i]]; /* (cord.js winds them inward: thin ones don't show it, a rope in the light does) */ P.scene.add(r.m); P.set.own(r.m.geometry, r.m.material); r.m.visible = false; }
    if (P.L.glasses) P.L.glasses(false); A.setMusic(null); faces(P.cam); setState("smRope"); void begins(N, free && q.get("from") || from);
}
/** The turn-off; and then the one way or the other. */
async function begins(n, from) {
    if (from === "who") return WHOHAS.whohas(n);
    if (/^(over|tower|home|arms)$/.test(from)) { if (from === "over") n.P.level(-OVER.DRIVE.dry); return OVER.across(n, from); }
    if (from === "hump") { if (await OVER.turnoff(n) === "lulu") return OVER.across(n, "over"); OVER.hides(n); n.each = n.drive = n.beamAt = n.lookL = n.ears = n.road = undefined; n.lt = n.sash = n.told = false; n.P.at(0, 0, 0); n.rise = 0; for (const p of [...n.five, ...n.held]) { p.sits = false; p.look = null; p.f.hand = p.f.hand2 = null; p.f.pose("stand", 0); p.f.obj.visible = false; } from = "roof"; }
    return play(n, from);
}
registerState("smRope", {
    hud: true, touch: true, pausable: true, world: false, driving: false,
    enter() { if (!N) return; N.was = input.stick2d; input.stick2d = true; document.body.classList.add("lulu-interior"); { const l = document.querySelector("#stickZone span"); if (l) { N.lbl = l.textContent; l.textContent = ""; } } A.updateEngine(0, 0, 0, 0, false, false); N.P.set.show(); },
    exit() { if (!N) return; input.stick2d = N.was; document.body.classList.remove("lulu-interior"); { const l = document.querySelector("#stickZone span"); if (l && N.lbl != null) l.textContent = N.lbl; } HUD.prompt(""); const n = N; N = null; A.sfxHorn(false); n.M.stop(1); n.tied.free(); n.tied.cart.traverse(o => { if (o.isMesh) { if (!o.geometry.userData.kept) o.geometry.dispose(); for (const m of [].concat(o.material)) m.dispose(); } }); n.P.dispose(); X.free(n.first ? "promise" : "rope"); X.free("across"); X.free("who"); A.updateEngine(0, 0, 0, 0, false, false); ctx.view = null; },
    update(dt, Pr) { if (N) tick(dt, Pr); },
});
addTouchButton({ id: "smRopeHand", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.want) });

/** The cake's box, when he hasn't got it on his head: on his knees, or in between his hands and somebody else's. */
function box(p) { const g = new THREE.Group(), w = B.M("#f3efe4", { roughness: 0.7 }); g.add(B.box(0.30, 0.15, 0.30, w, 0, 0.075, 0), B.box(0.31, 0.012, 0.022, "#c5434d", 0, 0.152, 0), B.box(0.022, 0.012, 0.31, "#c5434d", 0, 0.153, 0)); g.traverse(o => { if (o.isMesh) N.P.set.own(o.geometry, o.material); }); N.P.scene.add(g); g.visible = false; p.box = g; p.head = true;
    p.carry = () => { const f = p.f, s = Math.sin(p.h), c = Math.cos(p.h), lap = !!(p.sits && f.obj.visible); if (!!f.on.box === lap || !lap && !f.on.box) f.wear({ box: !lap }); g.visible = lap; f.hand2 = null; if (lap) { g.position.set(p.x + s * 0.30, p.y - N.P.deep + 0.56, p.z + c * 0.30); g.rotation.y = p.h; f.hand2 = { x: g.position.x - c * 0.16, y: g.position.y + 0.06, z: g.position.z + s * 0.16, w: 1, left: false, g: 0.12 }; } }; }
/** The small lamp from the window. It burns, and it's all the light there is where she goes. */
function lamp(signal = false) { const g = carLamp({ signal }), l = new THREE.PointLight("#ffba66", 0, 7, 1.5); g.at.add(l); g.light = l; g.visible = false; g.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); N.P.scene.add(g); N.P.set.own({ dispose: g.free }); return g; }

// ───────────── time ───────────── (the story's own: a pause stops it)
const when = (fn, max = 1e9) => new Promise(res => N && N.w.push({ fn, max, t: 0, res })), wait = s => when(() => false, s), says = (id, p) => { p.talk = p.f.def.name && talkOf[id] || p.key; return talk.say(id); }, talkOf = { mendelsit: "bubbe", zaidyno: "zaidy", itsmendel6: "zaidy", lettingwetin: "mirel", yousaidfive: "mirel" };
const cut = name => { N.shot = name; N.snap = true; N.st = 0; N.log.push(name); };
/** Out of the bus and down into the water, a hand on the pole (wading.js); then to their place on the rope. */
const SECS = { fraidy: 1.2, bathrobe: 1.7 };
async function down(p, i) { const D = N.P.DOOR, z = D.z[0] + 0.35, h = PI / 2 + ROPE.bus[2], at = (x, y) => { const v = N.P.fromBus(x, 0, z); return { x: v.x, z: v.z, y }; }; await walkTo(p, [{ ...at(0.92, D.floor), h }], 0.5); const n = N; await when(() => p.turn === undefined, 1); if (N !== n) return; const e = at(1.62, 0); Object.assign(p, { x: e.x, z: e.z, y: 0, h, downs: true, v: 0 }); p.f.obj.position.set(p.x, -N.P.deep, p.z); await stepDown(p.f, { steps: [[0.40, 0.70], [0.19, 0.34]], secs: SECS[p.key] || 1.45, pole: { x: -0.30, z: -0.62 } }); if (N !== n) return; p.downs = false; await walkTo(p, [{ x: p.side - 0.9 + i * 0.1, y: 0, z: -7.6 + i * 0.5 }, { x: sideOf(p), y: 0, z: LEG.set[0] + p.slot * WAY.gap, h: PI }], 0.5); p.holds = true; }
const inBus = (p, x, dz) => { const D = N.P.DOOR, v = N.P.fromBus(x, 0, (D.z[0] + D.z[1]) / 2 + dz); put(p, v.x, v.z, PI / 2 + ROPE.bus[2], D.floor); };
/** All five on the rope, the first one at z. */
function march(z) { N.lead = z; for (const p of N.five) { put(p, sideOf(p), z + p.slot * WAY.gap); p.march = p.holds = true; p.rope = 1; p.look = null; } }
async function leg([z, long], secs) { const to = z - long; N.phase = "walk"; N.go = 1; await when(() => N.lead <= to, secs || 1e9); N.phase = "still"; N.go = 0; N.next = 1e9; }
/** From up at the lamp: the two lights, and what's dark in front of them. a: how far along they are when one looks, and how fast that time goes (it isn't the same time: a minute goes by up there in a few seconds) */
async function above(z, secs, fast) { march(z); N.phase = "above"; N.go = 1; N.fast = fast; cut("above"); await wait(secs); N.fast = 1; N.go = 0; }

async function play(n, from) {
    const W = n.who, ORDER = ["roof", "set", "above", "half", "end", "door", "car"], at = ORDER.indexOf(from), skip = k => at > ORDER.indexOf(k);
    AHEAD.forEach((k, i) => { W[k].slot = i; W[k].at = [-1.45 - 0.06 * i, -3.05 + i * 0.92]; });
    if (!skip("roof")) {
        // the key; the rain on the roof; the door over there, and the light up there that waits
        n.key = true; cut("roof"); await wait(1.0); n.M.play("engine-off", { vol: 0.8 }); await wait(4.6); n.rise = null; n.P.level(DEEP.ankle); cut("top"); await wait(4.2);
        // nobody moves. Then somebody does
        n.P.busLamp.position.z = -1.6; inBus(W.zaidy, -0.50, 1.35); W.zaidy.h = ROPE.bus[2] + 0.4; W.zaidy.f.pose("sit", 0); W.zaidy.sits = true; W.bubbe.f.obj.visible = false; inBus(W.bubbe, 0.58, 1.35); W.bubbe.h = ROPE.bus[2] + 0.55; W.bubbe.f.pose("sit", 0); W.bubbe.sits = true; inBus(W.leibish, 0.58, 2.5); inBus(W.bathrobe, -0.58, 3.65); inBus(W.fraidy, -0.58, 2.5); for (const k of ["leibish", "bathrobe", "fraidy"]) { W[k].f.pose("sit", 0); W[k].sits = true; W[k].h = ROPE.bus[2]; } cut("bus"); await wait(4.4);
        const Z = W.zaidy; void Z.f.pose("lean", 0.7); await wait(1.2); await Z.f.rise(1.8); Z.sits = false; void walkTo(Z, [{ ...N.P.fromBus(-0.05, 0, -1.35), y: N.P.DOOR.floor }, { ...N.P.fromBus(0.72, 0, -2.02), y: N.P.DOOR.floor, h: PI / 2 }], 0.42); await when(() => !Z.path.length, 4); await wait(0.2); await says("mendelsit", W.bubbe);
        Z.f.pose("no", 0.6).feel("hears"); Z.look = _headOf(W.bubbe); cut("no"); await wait(1.1); Z.f.feel("no"); await wait(0.4); await says("zaidyno", Z); await wait(0.8); Z.look = null; Z.f.pose("stand", 0.5); await wait(0.3);
        // he climbs down; then the cake; then for a long moment nobody
        cut("down"); const off = down, stand = (p, dz = 0) => { p.f.pose("stand", 0.5); p.sits = false; inBus(p, 0.30, dz); };
        n.log.push("first"); void off(W.zaidy, 0); await wait(4.8); stand(W.leibish); n.log.push("second"); void off(W.leibish, 1); await wait(7.4); cut("nobody"); await wait(3.0); stand(W.bubbe); n.log.push("third"); cut("she"); void off(W.bubbe, 2); await wait(4.2); stand(W.bathrobe); void off(W.bathrobe, 3); await wait(4.6); stand(W.fraidy); const last = off(W.fraidy, 4); await wait(2.4);
        for (const p of n.held) { put(p, p.at[0], p.at[1]); p.holds = true; } n.ropes = true; n.knot.visible = true; const F = W.feldstein, was = [F.x, F.z]; put(F, ...TIES, TIED); F.holds = false; F.rope = 0; F.grip = null; F.f.pose("tie", 0); F.tie = n.t; cut("tie"); n.M.play("rope-creak", { vol: 0.5 }); n.M.play("rope-tied", { vol: 0.8, late: 1.0 }); await wait(3.0); F.tie = 0; F.f.pose("stand", 0); put(F, ...was); F.holds = true; F.rope = 1; cut("start"); await Promise.race([last, wait(5)]); await wait(0.3);
    }
    for (const p of n.held) { put(p, p.at[0], p.at[1]); p.holds = true; } n.ropes = true; n.knot.visible = true; n.key = true;
    if (!skip("set")) { march(LEG.set[0]); if (n.shot !== "start") cut("start"); n.next = 5.0; void leg(LEG.set); await wait(3.2); cut("ankles"); await wait(4.0); cut("front"); await when(() => n.phase !== "walk"); }
    if (!skip("above")) await above(-24, 6.0, 9);
    // halfway. Bubbe has gone ahead, right behind him. They're wet a good deal higher
    if (!skip("half")) {
        order(["zaidy", "bubbe", "leibish", "bathrobe", "fraidy"]); march(LEG.half[0]); cut("front"); n.next = 1.6; await leg(LEG.half); cut("hands"); for (const p of n.five) p.look = null; await wait(3.2);
        cut("back"); n.phase = "hello"; n.idle = 0; await when(() => n.honked); await wait(0.5); for (const p of n.five) p.look = _car; await wait(1.5); for (const p of n.five) p.look = null; cut("front"); n.next = 5; await leg(LEG.on);
    }
    if (!skip("end")) { order(["zaidy", "bubbe", "leibish", "bathrobe", "fraidy"]); march(LEG.end[0]); cut("toward"); n.next = 2.2; await leg(LEG.end); }
    if (!skip("door")) {
        n.phase = "door"; const spot = { zaidy: [-0.98, -200.12], bubbe: [0.35, -199.70], leibish: [-1.86, -199.30], bathrobe: [-1.40, -198.45], fraidy: [-0.38, -198.35] }; if (skip("end")) { order(["zaidy", "bubbe", "leibish", "bathrobe", "fraidy"]); march(LEG.end[0] - 4); } for (const p of n.five) { const [x, z] = spot[p.key]; p.march = p.holds = false; void walkTo(p, [{ x, z, y: 0, h: PI + (x + 0.98) * 0.25 }], 0.6); } W.leibish.head = false; n.dropped = [-0.62, n.lead]; cut("step"); await wait(3.0);
        const z = W.zaidy; await when(() => !z.path.length && z.turn === undefined, 3); z.f.pose("knock", 0.5); await wait(0.55); for (let i = 0; i < 3; i++) { n.M.play("knock", { vol: 0.7, take: 1 + i }); await wait(0.36); } await wait(1.3); cut("him"); z.f.feel("almost"); await wait(1.0); z.f.feel("sorry"); await says("itsmendel6", z); z.f.pose("waits", 0.8); await z.f.silence(2.4);
        // above them the light goes: off the road, out over the sea; a window; a small crack; dark
        cut("up"); n.beam.goes = true; await wait(4.0); n.M.play("window-bangs", { vol: 0.55, hz: 5200 }); await wait(1.3); n.M.play("lens-cracks", { vol: 0.7, hz: 7000 }); await wait(0.9); n.beam.dark = true; await wait(2.0); cut("wait"); for (let i = 0; i < 9; i++) { n.M.play("stair", { vol: 0.10 + 0.05 * i, hz: 900 + i * 260, take: 1 + i % 5 }); await wait(i < 6 ? 0.42 : 0.55); }
        put(W.mirel, -0.96, ROPE.door - 0.62, 0, 0.12); W.mirel.f.soaked(false); n.M.play("front-door", { vol: 0.8 }); n.opens = true; await wait(1.6); put(W.bubbe, 0.90, -199.62, PI); /* (not in front of the lens) */ cut("she6"); W.mirel.look = _headOf(z); await wait(2.0); const was = n.five.map(p => [p, p.x, p.z]), near = { bubbe: [-0.50, -199.40], leibish: [-1.50, -199.30], bathrobe: [-1.28, -198.50], fraidy: [-0.62, -198.35] }; for (const p of n.five) { if (near[p.key]) put(p, ...near[p.key], PI); p.look = _headOf(W.mirel); } cut("them"); await wait(2.8); for (const [p, x, z] of was) put(p, x, z, PI); W.mirel.look = _feet; cut("she6"); await wait(1.0); W.mirel.look = _headOf(z); await says("lettingwetin", W.mirel); z.f.feel("moved"); await wait(0.8);
    }
    // from the car: a small window, and six of them in it, standing up
    n.phase = "car"; n.P.far(true); n.beam.goes = n.beam.dark = true; n.beam.k = 1; n.beam.on = 0; n.opens = false; n.open = 0; for (const p of n.held) p.f.obj.visible = false; inside(n); cut("window"); await wait(6.5);
    const m = W.mirel; m.sip = false; n.opens = true; await wait(0.8); put(m, -0.9, ROPE.door + 0.4, 0); lit(m); n.opens = false; void walkTo(m, [{ x: -0.35, z: -150, y: 0 }], 1.6); cut("small"); await wait(4.6);
    for (const p of n.five) p.f.obj.visible = false; put(m, -0.60, -6.3, 0); void walkTo(m, [{ x: -0.55, z: -4.2, y: 0 }, { x: -0.05, z: -3.06, y: 0, h: 0 }], 0.70); cut("comes"); await when(() => m.z > -3.5 || !m.path.length, 14); cut("hangs"); await when(() => !m.path.length && m.turn === undefined, 5); await wait(0.4); m.holds = false; m.look = n.lamp.position; void wait(1.35).then(() => n.M.play("hook", { vol: 0.5 })); await hang(m); m.look = null; await wait(0.7); void walkTo(m, [{ x: -1.35, z: -2.4, y: 0 }, { x: -1.32, z: -1.25, y: 0, h: 1.05 }], 0.6); await when(() => !m.path.length && m.turn === undefined, 7); m.leans = true; await wait(0.4);
    m.look = _headOf({ f: n.P.L }); cut("glass"); n.P.L.look(_headOf(m)); await wait(1.4); await says("yousaidfive", m); await wait(0.7); cut("lulu"); await wait(0.5); n.lt = true; await talk.say("iknowisaid"); await wait(1.2); m.leans = false; beside(m); n.M.play("door-shut", { vol: 0.7 }); cut("both"); await wait(2.4); await timer(n); await wait(1.0); await fade(1, 1.6); if (n.empty) n.empty(); n.log.push("over"); n.over = true;
}
const _car = new V(0, 1.0, -2), _feet = new V(-1.0, 0.1, -199.9), _headOf = p => p.f.B.head;
function order(keys) { N.five = keys.map(k => N.who[k]); N.five.forEach((p, i) => { p.slot = i; p.side = SIDE[i]; }); }
/** Six people and no chairs. (Something hot, in whatever there was) */
function inside(n) { const at = { zaidy: [0.52, -2.05, 0.6], bubbe: [0.98, -1.75, -0.5], leibish: [1.42, -2.2, -1.2], bathrobe: [0.18, -2.5, 1.2], fraidy: [0.80, -2.75, 0.2], mirel: [1.72, -1.6, -1.6] }; n.ropes = false; for (const k in at) { const p = n.who[k], [x, z, h] = at[k]; put(p, x, ROPE.door + z, h, n.P.deep + 0.02); p.march = p.holds = false; p.rope = 0; p.look = null; p.talk = false; p.sip = true; p.phase = x * 5; } n.who.leibish.box.visible = false; n.who.leibish.carry = null; n.who.leibish.f.wear({ box: false }); }
function sips(p) { if (!p.sip) return; const q = Math.max(0, Math.sin(N.t * 0.55 + p.phase)) ** 3, s = Math.sin(p.h), c = Math.cos(p.h); p.f.hand2 = { x: p.x - c * 0.05 + s * 0.20, y: lerp(0.92, 1.10, q), z: p.z + s * 0.05 + c * 0.20, w: 1, left: false, g: 0.7 }; }
/** She has the lamp in her right hand: on dry ground low beside her, in the water with the step for water. */
function lit(m) { m.lit = true; m.carry = null; m.f.hand = m.f.hand2 = null; N.lamp.visible = true; m.f.lamp(N.lamp); }
/** She hooks it onto the front of the car (at: how far left or right of its middle). Afterwards it stays there, wherever the car goes. */
async function hang(m) { const c = N.P.car; await m.f.hangs(N.lamp, N.P.fromCar(HOOK[0], HOOK[1] + c.position.y, -HOOK[2], new V())); m.lit = false; hooked(); }
function hooked() { const c = N.P.car; N.P.fromCar(HOOK[0], HOOK[1] + c.position.y, -HOOK[2], N.lamp.position); N.lamp.rotation.set(Math.sin(N.t * 3.1) * 0.03, c.rotation.y, 0); N.lamp.visible = true; }
/** Where the rope goes round the bumper · how old Feldstein stands there, bent over it */
const KNOT = [-0.44, 0.40, -2.09], TIED = -0.84, TIES = [KNOT[0] - KNEELS[2] * Math.sin(TIED), KNOT[2] - KNEELS[2] * Math.cos(TIED)];      // (he bends over the bumper, his knot is where the car's is)
/** Three times round, and through. */
function knot() { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#8d7a55", roughness: 0.9 }), G = []; for (let i = 0; i < 3; i++) { const t = new THREE.TorusGeometry(1, 0.13, 7, 26); t.scale(0.092, 0.115, 0.092 * 1.0); t.rotateY(PI / 2 + (i - 1) * 0.10); const o = new THREE.Mesh(t, m); o.position.set((i - 1) * 0.026, 0, 0.055); g.add(o); G.push(t); } for (const [x, y, z, k] of [[0.004, 0.012, -0.045, 1], [-0.022, -0.012, -0.052, 0.8], [0.026, -0.006, -0.048, 0.8]]) { const t = new THREE.SphereGeometry(0.024 * k, 10, 8), o = new THREE.Mesh(t, m); t.scale(1.25, 0.9, 0.9); o.position.set(x, y, z); g.add(o); G.push(t); } g.position.set(KNOT[0], KNOT[1] - N.P.deep, KNOT[2]); g.visible = false; N.P.scene.add(g); N.P.set.own(m, ...G); return g; }
/** Old Feldstein ties the rope to her bumper: one sees his two hands. Twice he pulls, then he lays the flat hand on it. */
/** In the front. */
function beside(m) { m.look = null; m.path = []; m.turn = undefined; m.f.pose("sit", 0); m.sits = true; N.P.L.obj.updateWorldMatrix(true, false); _a.setFromMatrixPosition(N.P.L.obj.matrixWorld); Object.assign(m, { x: -_a.x, y: _a.y + N.P.deep + 0.15, z: _a.z, h: PI }); N.P.L.look(null); }
/** What promise.js and over.js play with. */
/** Five minutes are over: Getz's timer, in her handbag (if she took it along in chapter 3 and wound it up in 6.2). */
async function timer(n) { if (!/with|back/.test(facts().came || "")) return; n.M.play("timer-ring", { vol: 0.45 }); await wait(0.9); n.M.play("handbag", { vol: 0.3 }); }
export const kit = { timer: () => timer(N), when, wait, says, cut, put, walkTo, inBus, lit, hang, hooked, lamp, headOf: p => p.f.B.head, own: g => g.traverse(o => { if (o.isMesh) N.P.set.own(o.geometry, o.material); }), sits(m) { m.path = []; m.turn = undefined; m.f.pose("sit", 0); m.sits = true; } };

// ───────────── once a frame ─────────────
const LSS = [[0, 0.62], [0.80, 0.24], [1.18, 0.26]];
function tick(dt, Pr) {
    N.t += dt; N.st = (N.st || 0) + dt; const { P } = N, use = !!(Pr.interact || Pr.confirm), stick = Math.abs(input.moveX || 0) > 0.35, hand = use || stick; N.want = false;
    for (const r of [...N.w]) { r.t += dt; const y = r.fn(); if (y || r.t >= r.max) { N.w.splice(N.w.indexOf(r), 1); r.res(!!y); } } if (!N) return;
    // ── a wave, and what it does to the light ──
    const dist = Math.max(6, -N.lead), walking = N.phase === "walk"; if (walking && !N.wave && (N.next -= dt) <= 0) { N.wave = { t: 0, side: N.side }; N.side = -N.side; N.next = WAY.every; N.M.play("gust", { vol: 0.35, pan: 0.5 * N.wave.side }); N.log.push("wave"); }
    if (N.wave) { const G = N.wave; G.t += dt; const k = G.t < WAY.lead ? G.t / WAY.lead - 1 : (G.t - WAY.lead) / 1.6; P.wave(k, G.side, Math.max(ROPE.door + 40, N.shot === "above" ? -30 : N.lead - 6)); if (!G.hit && G.t >= WAY.lead) { G.hit = true; N.lifted = 1; { const k = N.shot === "above" ? 0.15 : 1; N.M.play("wave-road", { vol: 0.35 * k, pan: -0.2 * G.side }); N.M.play("car-lifts", { vol: 1.1 * k }); N.M.play("rope-creak", { vol: 0.6 * k, late: 0.3, pan: -0.1 }); } if (N.brace > 0) { N.log.push("held"); rumble(0.25, 0.2, 140); } else if (walking) { N.goal = -G.side * cl(WAY.slide / dist, 0.02, 0.22); N.rate = 2.6; N.off = 0; N.log.push("off"); rumble(0.4, 0.3, 200); } } if (k >= 1) N.wave = null; } else P.wave(1, 1, 0);
    N.brace = Math.max(0, N.brace - dt); if (hand && walking) { if (N.goal) { N.goal = 0; N.rate = 6; N.log.push("nudged"); rumble(0.2, 0.3, 60); N.M.play("lamp-off", { vol: 0.12 }); } else if (use || !N.stuck) N.brace = WAY.lead + 0.4; } N.stuck = stick;
    if (N.goal) { N.off += dt; if (N.off > WAY.help || !walking) { N.goal = 0; N.rate = 1.6; N.log.push("settled"); } else N.want = N.off > 0.7; } N.th += (N.goal - N.th) * tau(dt, N.rate); N.lifted = Math.max(0, N.lifted - dt * 0.55);
    const dark = Math.abs(N.th) * dist > WAY.off; N.dark = dark; const lift = Math.sin(N.lifted * PI) * 0.045; P.car.position.y = (N.cy ?? -P.deep) + lift; P.car.rotation.z = lift * 0.7 * -N.side; P.car.rotation.y = PI + P.me.turn + N.th * 0.35; P.car.rotation.x = -lift * 0.25;
    // ── what the scene wants (promise.js, over.js) ──
    if (N.rise != null) { N.rise += dt; P.level(lerp(-OVER.DRIVE.dry, 0.04, ease(N.rise / 5.4))); }      // (two, three minutes: while the key's turned, the sea takes the last dry bit)
    if (N.each) N.each(dt, hand); if (N.phase === "choose") OVER.choice(N, dt, use); if (N.asks != null) { N.want = (N.asks += dt) > 0.5; if (N.want && use) { N.gave = true; N.asks = null; N.want = false; } } N.sill = lerp(N.sill || 0, N.sash ? 1 : 0, tau(dt, 2.6)); P.sill(N.sill); if (N.drip) N.drip(dt);
    { const v = N.drive ? N.drive.v : 0, T = N.tied; T.go({ x: P.me.x, z: P.me.z, h: PI + P.me.turn, v }, dt, N.cy ?? -P.deep); T.cart.visible = !/glance|above|top|crawl|window|small/.test(N.shot); if (T.C.squeak && v > 0.3) N.M.play("cart-wet", { vol: 0.24, rate: 0.95 + 0.12 * cl(v / 8) }); }
    // ── they walk, or they stand ──
    N.pace = lerp(N.pace, N.go && !dark ? WAY.v : 0, tau(dt, dark ? 4 : 1.8)); N.lead -= N.pace * dt * (N.phase === "above" ? N.fast || 1 : 1);
    for (const k in N.who) { const p = N.who[k]; if (!p.f.obj.visible) continue; sips(p); if (p.sits) { for (const m of p.f.inWater) m.visible = false; p.f.obj.position.set(p.x, p.y - P.deep, p.z); p.f.obj.rotation.y = p.h; if (p.carry) p.carry(p); p.f.look(p.look || null); p.f.update(dt, { sit: true, talk: p.talk && talk.speaking() === p.talk }); } else moves(p, dt); }
    // ── hello ──
    if (N.phase === "hello" && !N.honked) { N.idle += dt; if (!N.horn) { N.want = N.idle > 0.6; if (N.want && hand || N.idle > WAY.hello) { N.horn = { t: 0, i: 0 }; N.log.push(hand ? "hello" : "hello by itself"); } } else { const H = N.horn; H.t += dt; let on = false; for (const [a, l] of LSS) if (H.t >= a && H.t < a + l) on = true; if (on !== H.on) { H.on = on; A.sfxHorn(on); if (on) rumble(0.25, 0.2, 120); } N.on = on ? 1.25 : 1; if (H.t > 1.7) { A.sfxHorn(false); N.on = 1; N.honked = true; } } }
    // ── light ──
    const B0 = N.beam; if (B0.goes) B0.k = Math.min(1, B0.k + dt / 4.6); const a = lerp(Math.atan2(-340, 60), Math.atan2(-160, -300), ease(B0.k)); if (B0.dark) B0.on = Math.max(0, B0.on - dt * 5) * (Math.random() < 0.4 ? 0.6 : 1); const wide = N.shot === "above" ? 9 : 13; if (N.beamAt) P.beam(...N.beamAt); else P.beam(Math.sin(a) * 330, 0, ROPE.door - 7 + Math.cos(a) * 330, wide, B0.on);
    const who = N.shot === "above" ? 40 : N.lightAt || (/bus|no|down|nobody|she$/.test(N.shot) ? 5 : dist); P.lights(N.th, (N.key ? 1 : 0.9) * N.on, who, SHOT[N.shot] && SHOT[N.shot].k || 1); if (N.road !== undefined) P.S.U.uRoad.value = N.road; if (N.strip || N.hung) strip(); N.sh = lerp(N.sh, dark ? 0 : 1, tau(dt, 6)); P.shade([...N.five, ...N.held].filter(p => p.f.obj.visible && p.y < 0.05), N.each ? 0 : N.sh); P.busLamp.intensity = N.each ? lerp(P.busLamp.intensity, P.busLamp.userData.k || 0, tau(dt, 9)) : N.shot === "no" ? 2.6 : 5.0; N.open = lerp(N.open, N.opens ? 1 : 0, tau(dt, 3.2)); P.door(N.open); if (N.shot === "she6") { P.spill.intensity *= 0.22; P.stove.intensity *= 0.6; } /* (the room is bright behind her, not her face) */ N.lamp.light.intensity = N.lamp.visible ? 3.2 * N.lamp.flicker(dt) : 0;
    ropes(dt); P.L.look(N.each ? N.lookL || null : N.phase === "car" && N.shot !== "window" ? P.L.target : null); P.L.obj.visible = !N.noLulu && !/above|up|wait|she6|them|him|step/.test(N.shot); { const m = N.who.mirel, o = m.f.obj, hid = /them|lulu/.test(N.shot); if (hid && o.visible) { m.hid = true; o.visible = false; } else if (!hid && m.hid) { m.hid = false; o.visible = true; } if (/she6|both|glass/.test(N.shot)) o.visible = true; } if (P.L.obj.visible) P.L.update(dt, { sit: true, idle: false, talk: N.lt && talk.speaking() === "lulu" });
    view(dt); if (N.mirror) N.mirror.draw(); P.update(dt); sounds();
    if (N.phase === "five") thumbs.one(); { const D = N.each && N.drive, on = !!(D && D.on && !/glance|crawl|arms6|pair/.test(N.shot)) || N.phase === "choose"; thumbs.pedals(on); thumbs.stick(on ? "on" : "soft"); } if (N.free) talk.tick(dt); /* (in the story run.js does) */ if (N.want && !ctx.paused) promptAt(glyph("interact"), N.phase === "hello" ? _a.set(0.55, 0.12, N.lead - 0.7) : N.phase === "choose" ? P.fromCar(-0.1, 1.0, -0.6, _a) : N.phase === "five" ? _a.set(WORDAT[0] + 0.05, 0.95 - P.deep, WORDAT[1] + 0.3) : _a.set(Math.sin(N.th) * dist * 0.4, 0.25, N.lead + 0.4), P.cam, 40); else HUD.prompt("");
}
const WORDAT = FIRST.WORD.mirel;
/** The light in front of her wheels, as wide as the car · or, on the way home, a lamp that shows a ring of water */
function strip() { const { P } = N, U = P.S.U, { x, z } = P.me, s = N.strip; if (s) { U.uA.value.set(s.x, z - 3.4); U.uB.value.set(s.x, z - 46); U.uW.value = 1.7; U.uOn.value = lerp(U.uOn.value, 0.72, s.k); } else { const f = P.fromCar(0, 0, -2.6, _a), h = P.fromCar(0, 0, -4.2, _b); U.uA.value.set(f.x, f.z); U.uB.value.set(h.x, h.z); U.uW.value = 2.3; U.uOn.value = 0.42; P.head.intensity *= 0.35; } }
/** The rope: through the five, back into the water; and out of it again to the ones who hold it, and to her bumper. */
function ropes(dt) {
    if (N.first) return; N.r1.m.visible = N.r2.m.visible = !!N.ropes; if (!N.ropes) return; const G = N.five.filter(p => p.grip && p.rope > 0.5).map(p => p.grip), d = N.P.deep;
    if (G.length > 1) { const a = G[0], z = G[G.length - 1], n = 6, L = [[a.x + 0.05, 0.34, a.z - 0.05], [a.x + 0.05, 0.62, a.z - 0.075], ...G.map(g => [g.x, g.y - 0.01, g.z])]; while (L.length < n + 1) L.push(L[L.length - 1]); L.push([z.x + 0.08, 0.10, z.z + 2.2], [z.x + 0.16, -d - 0.05, z.z + 3.2]); N.r1.set(L); } else if (N.dropped) N.r1.set([[-0.36, 1.10, ROPE.door + 0.10], [-0.33, 0.55, ROPE.door + 0.14], [-0.2, 0.03, ROPE.door + 0.5], [0.3, 0.0, ROPE.door + 1.6], [0.4, -d, ROPE.door + 3]]); else N.r1.m.visible = false;
    const kn = [KNOT[0] - 0.01, KNOT[1] - 0.01 - d, KNOT[2] - 0.05], T = N.who.feldstein, H = N.held.flatMap(p => p.pulls ? (p.grips ? [...p.grips].sort((a, b) => a.z - b.z) : []) : p.grip ? [p.grip] : []); if (T.tie && T.grips) { const q = T.grips[0].toArray(); N.r2.set([[-1.5, 0.02, -5.6], [-0.95, 0.0, -3.6], [q[0] - 0.12, q[1] - 0.20, q[2] - 0.30], q, kn, kn, kn]); } else if (H.length >= N.held.length) { N.r2.set([[-0.55, -d - 0.05, -7.4], [-1.0, 0.12, -5.6], ...H.map(g => [g.x, g.y - 0.01, g.z]), kn]); } N.r1.tick(dt); N.r2.tick(dt);
}

// ───────────── pictures ───────────── t upright, w sideways: [from, to, how wide]. rel: "lead": z counts from whoever goes first. k: how bright the people stand in the light. drift: metres a second the lens goes along, [x, y, z]
const SHOT = {
    roof: { t: [[1.15, 2.55, 6.4], [0, 1.5, -30], 52], w: [[1.5, 2.05, 5.6], [0.4, 1.7, -30], 36], drift: [0, 0, -0.10] },
    top: { t: [[1.0, 27.6, -206.2], [-0.4, 0, -10], 13], w: [[1.0, 27.6, -206.2], [-0.4, 0, -10], 9] },
    above: { rel: "look", t: [[1.0, 27.6, -206.2], [-0.4, 0, 6], 10], w: [[1.0, 27.6, -206.2], [-0.4, 0, 6], 6.5] },
    bus: { t: [[0.9, 1.30, -4.6], [-4.6, 1.25, -6.6], 40], w: [[0.9, 1.30, -4.6], [-4.4, 1.35, -7.0], 34], k: 0.55 },
    no: { t: [[-5.10, 1.68, -7.38], [-4.60, 1.48, -5.45], 40], w: [[-5.10, 1.66, -7.38], [-4.50, 1.58, -5.5], 27], k: 0.45 },
    down: { t: [[1.0, 0.85, -4.4], [-3.4, 0.85, -5.8], 44], w: [[1.0, 0.80, -4.4], [-3.0, 0.95, -6.2], 36], k: 0.8 },
    tie: { t: [[-1.75, 0.80, -3.65], [-0.30, 0.46, -2.20], 40], w: [[-1.55, 0.78, -3.55], [-0.38, 0.50, -2.16], 26], k: 0.9 },
    nobody: { t: [[0.4, 1.15, -4.9], [-4.4, 1.20, -6.2], 38], w: [[0.4, 1.15, -4.9], [-4.4, 1.25, -6.6], 30], k: 0.7 },
    she: { t: [[0.0, 0.66, -4.2], [-3.4, 0.90, -5.8], 44], w: [[0.0, 0.66, -4.2], [-3.1, 0.95, -6.0], 36], k: 0.8 },
    start: { t: [[2.3, 1.9, 2.6], [-0.7, 0.55, -8.0], 50], w: [[2.7, 1.55, 1.8], [-0.9, 0.75, -8.0], 34] },
    ankles: { rel: 1, t: [[-1.55, 0.34, -0.9], [0.0, 0.40, 1.6], 52], w: [[-1.75, 0.30, -0.7], [0.0, 0.42, 1.5], 38], go: 1 },
    front: { rel: 1, t: [[1.0, 1.95, -3.9], [-0.02, 0.66, 1.4], 48], w: [[1.7, 1.15, -3.4], [-0.25, 0.88, 1.9], 38], go: 0.85 },
    hands: { rel: 1, t: [[-2.45, 1.15, -0.9], [-0.15, 0.74, 1.8], 46], w: [[-2.0, 1.0, -0.6], [-0.1, 0.80, 1.9], 34] },
    back: { rel: 1, t: [[1.05, 2.05, -3.7], [-0.02, 0.92, 3.4], 44], w: [[1.25, 1.45, -3.0], [-0.1, 1.0, 5.0], 34] },
    toward: { rel: 1, t: [[0.95, 1.75, 7.4], [-0.35, 1.25, -6.0], 46], w: [[1.5, 1.45, 7.2], [-0.2, 1.25, -6.0], 32], go: 0.8 },
    step: { t: [[1.35, 1.45, -196.4], [-0.9, 0.95, -200.6], 48], w: [[1.6, 1.35, -196.6], [-0.7, 1.02, -200.6], 36] },
    him: { t: [[0.62, 1.36, -200.80], [-0.98, 1.20, -200.20], 40], w: [[0.62, 1.34, -200.80], [-0.92, 1.24, -200.12], 28], k: 0.6 },
    up: { t: [[2.1, 0.75, -194.4], [-1.6, 13.5, -207], 62], w: [[2.6, 0.75, -192.2], [-2.5, 11.5, -207], 52] },
    wait: { t: [[1.35, 1.45, -196.4], [-0.9, 0.95, -200.6], 44], w: [[1.6, 1.35, -196.6], [-0.7, 1.02, -200.6], 33] },
    she6: { t: [[-0.26, 1.48, -199.25], [-0.98, 1.08, -201.5], 44], w: [[-0.24, 1.44, -199.25], [-1.02, 1.12, -201.3], 32], k: 0.4 },
    them: { t: [[-0.96, 1.62, -202.35], [-0.99, 0.86, -199.6], 55], w: [[-0.96, 1.50, -202.1], [-0.97, 0.92, -199.6], 38], k: 0.8 },
    window: { t: [[0.35, 1.45, -2.7], [0.80, 1.55, -201], 1.5], w: [[0.35, 1.45, -2.7], [0.55, 1.35, -201], 0.95], zoom: 1, k: 0.10 },
    small: { t: [[0.35, 1.45, -2.7], [0.10, 1.2, -201], 5.4], w: [[0.35, 1.45, -2.7], [0.10, 1.2, -201], 3.8], k: 0.10 },
    comes: { t: [[1.55, 1.62, 0.9], [-0.35, 0.72, -5.0], 50], w: [[1.95, 1.45, 0.5], [-0.45, 0.80, -4.6], 38] },
    hangs: { rel: "car", t: [[-3.25, 1.30, -2.80], [0.25, 0.80, -2.52], 48], w: [[-2.95, 1.22, -3.0], [0.30, 0.86, -2.50], 33], k: 0.5 },
    glass: { t: [[0.42, 1.62, 0.45], [-1.26, 1.10, -1.25], 40], w: [[0.42, 1.60, 0.45], [-1.15, 1.10, -1.20], 32] },
    lulu: { t: [[-1.15, 1.62, -2.7], [-0.38, 1.20, 0.1], 34], w: [[-1.15, 1.58, -2.7], [-0.30, 1.24, 0.1], 26] },
    both: { t: [[0.10, 1.50, -5.1], [0.0, 0.86, 0], 36], w: [[0.12, 1.20, -5.4], [0.0, 0.86, 0], 25] },
};
Object.assign(SHOT, FIRST.SHOT, OVER.SHOT, WHOHAS.SHOT); export { SHOT };
function view(dt) {
    const P = N.P, c = P.cam, up = c.aspect < 1, s = SHOT[N.shot]; if (!s) return; const [from, to, fov] = s[up ? "t" : "w"], d = up && s.up || s.drift || [0, 0, 0], t = N.st, pan = up && s.up ? 1 : 0;
    if (s.rel === "car") { const y = N.shot === "glance" ? P.car.position.y : Math.max(N.cy ?? -P.deep, 0), k = N.sx = N.snap ? N.each && P.me.x : lerp(N.sx, P.me.x, tau(dt, 3)), tn = P.me.turn, sw = 0.012, at = (q, o, dy = 0) => { P.fromCar(q[0] + d[0] * t, q[1] + dy + y, q[2] + d[2] * t, o); if (N.drive && N.drive.on && q[2] > 1.5) { o.x = k + q[0] * Math.sign(Math.cos(tn)); } return o; }; at(from, _a, d[1] * t); at(to, _b); if (N.shot !== "glance") _a.y += Math.sin(N.t * 0.83) * sw; }
    else {
    if (N.snap) { N.z0 = N.lead; } const rz = s.rel && s.rel !== "look" ? lerp(N.z0, N.lead, s.go ?? 1) : 0, sway = 0.012; _a.set(from[0] + d[0] * t + Math.sin(N.t * 0.6) * sway, from[1] + d[1] * t + Math.sin(N.t * 0.83) * sway, from[2] + d[2] * t + rz); _b.set(to[0] + pan * d[0] * t, to[1], to[2] + pan * d[2] * t + (s.rel ? lerp(N.z0, N.lead, s.go ? 0.5 + s.go / 2 : 1) : 0));
    }
    _m.lookAt(_a, _b, UP); c.position.copy(_a); c.quaternion.setFromRotationMatrix(_m); c.fov = fov * (s.zoom ? 1 - 0.10 * ease(t / 6) : 1); N.snap = false; c.near = /window|small/.test(N.shot) ? 1 : 0.1; c.updateProjectionMatrix(); c.updateMatrixWorld();
    // a little light from beside the lens, so that a face is one: never as much as the lamps behind them give
    const sun = P.set.sun, dim = N.phase === "walk" || N.phase === "still" ? 0.42 + 0.58 * N.sh : 1, far = /window|small/.test(N.shot), toward = /^(front|back|hands|ankles)$/.test(N.shot), him = N.shot === "him", near = N.shot === "hangs" || N.each && /^(asks|lulu6|lu|told|malka|dry6|pair|button|lamps6|shoe7|two7|finger7|me7)$/.test(N.shot);
    // (they walk toward the tower: its light, and the wet road's, lie on them from the front, low, a little warm · at the door it's the little window beside it)
    if (toward) sun.position.set(0.9, 1.5, -6); else if (him) sun.position.set(3.6, 1.6, -2.6); else sun.position.set(_a.x - _b.x, 0, _a.z - _b.z).normalize().multiplyScalar(6).setY(5);
    sun.color.set(toward ? "#ffe6c4" : him ? "#ffcf8e" : "#ffffff"); if (near) sun.color.set("#ffe2bd"); sun.intensity = far ? 0 : (N.shot === "feet6" ? 0.16 : near ? 1.25 : toward ? 1.5 : him ? 1.5 : N.shot === "she6" ? 0.75 : N.shot === "tie" ? 1.5 : /above|top/.test(N.shot) ? 0.2 : 0.55) * dim;
    P.set.hemi.intensity = far ? 0.16 : 0.62 * dim; if (far) P.S.U.uOn.value *= 0.35; P.mirror.uniforms.uL.value = N.sh;
}
function sounds() {
    const { M } = N, car = N.ears ? !/aloft|crawl|arms6|feet6|cake6|lamps6|hooks|good|eight/.test(N.shot) : /roof|start|window|small|comes|glass|lulu/.test(N.shot), top = /above|top|crawl/.test(N.shot), out = !car && !top; M.tick(); const win = /window|small/.test(N.shot); M.to("rain-roof", win ? 0.16 : car ? 0.42 : 0, { tc: win ? 0.6 : 0.12 }); M.to("six-drink", win ? 1.8 : 0, { tc: 0.5, hz: 2600 }); /* (the ear goes along with the lens) */ M.to("rain-ground", out ? 0.26 : 0.08, { tc: 0.12, wide: 1 }); M.to("rain-her", out ? 0.22 : 0, { tc: 0.12 }); M.to("sea-storm", top ? 0.16 : 0.10, { tc: 0.3, wide: 1, hz: top ? 2400 : 900 }); M.to("wind-low", top ? 0.24 : 0.12, { tc: 0.3, wide: 1 }); if (N.spins) M.to("motor", top || N.shot === "aloft" ? 0.4 : 0.06, { tc: 0.4 }); M.to("lamp-hum", top && !N.beam.dark ? 0.20 : 0, { tc: 0.15 });
}
const till = () => new Promise(res => { const n = N; if (!n || n.over) res(); else n.empty = res; });
export const BEATS = [{ id: "promise", cut: true, from: { set: "promise", mirel: "none" }, steps: [["do", "rpover"]] }, { id: "turnoff", cut: true, from: { set: "rope", mirel: "none" }, steps: [["do", "rpover"]] }, { id: "whohas", cut: true, from: { set: "whohas", mirel: "none" }, steps: [["do", "rpover"]] }];
export const COND = {}, ACT = { /** The scene plays itself, to its end. */ rpover: till }, PLACES = {}, SETS = { promise: { need: need5, enter: enter5 }, rope: { need, enter }, whohas: { need, enter: () => enter7() } };
