// features/fivemin/resting.js — 4.7 RESTING (chapter 4, docs/next/five/number37.md): the laugh in the car, East 34th, and on to East 15th. The names of its questions and deeds begin with rs….
// One place from the kerb at City Hall to Bubbe's door: two lines to drive (LINES), the gas is hers, the street does the steering; whoever does nothing is driven, except from her mother's house: there it waits, Ima knocks on the window and waves, and only then it goes by itself.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, glyph, addTouchButton, rumble } from "../../input.js";
import * as H from "../../hud.js";
import * as A from "../../audio.js";
import { tone, noise } from "../interiors/fx.js";
import { facts } from "./state.js";
import * as talk from "./talk.js";
import * as K from "./parking.js";
import * as B from "./bench.js";
import * as FOLK from "./people.js";
import * as KIT from "./drkit.js";
import { wipers } from "./wipers.js";
import { Rail, carOn } from "./drrail.js";
import { fetchHome } from "./ears.js";
import { cue, promptAt } from "./night.js";
import { world, mirelTo, fade } from "./stage.js";
import * as thumbs from "./thumbs.js";
import * as HOUSE from "./imahouse.js";
import { UP, DASH, HOUR, left, door, lamp, key, dressed, film, asks, wet } from "./uptown.js";
import { wx, wz, wH } from "../town/plan.js";
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = cl(k); return k * k * (3 - 2 * k); }, tau = (dt, r) => 1 - Math.exp(-dt * r), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _n = {};
/** The town's own metres. home: from City Hall round the corner to her mother's, on the wrong side of an empty street · bubbe: round the block to East 15th. ima, there: where the car stands [x, z, heading].
 *  Metres a second: with her foot down, nobody's, in the corners · seconds: until nobody's hands drive, Ima knocks, and it goes by itself */
export const RS = { home: [[-36.25, 151.35], [-30, 150.4], [-23, 147.3], [-17, 146.75], [71, 146.75], [77, 147.4], [81, 150.2], [82.9, 155], [83.25, 161], [83.25, 171], [84.8, 179], [89.2, 187.6], [90.9, 191.6], [91.2, 195]], bubbe: [[91.2, 195], [90.8, 200], [87.2, 208.5], [84, 215.5], [83.25, 222], [83.25, 234], [82.4, 238.8], [79.4, 242.2], [74, 243.25], [15, 243.25], [10.2, 242.2], [7.5, 239], [6.75, 233.5], [6.75, 214], [8.4, 208], [10.7, 203], [11.2, 199.6]], ima: [91.2, 195, 0], there: [11.2, 199.6, PI], top: 11.5, calm: 8.4, bend: 5.4, idle: 2.4, knock: 20, self: 33 };
let N = null; export const now = () => N;
const tall = () => ctx.camera.aspect < 1, late = () => facts().came === "late" || !facts().came, face = f => f.B.head, root = () => K.now().town.root;
export const need = () => Promise.all([K.need(), FOLK.ready("mirel"), HOUSE.need(), fetchHome("up")]);
const NEAR = [[UP.car, 14], [RS.ima, 15], [RS.there, 14]], clear = pc => NEAR.some(([q, r]) => Math.hypot(pc.x - q[0], pc.z - q[1]) < r) || Math.abs(pc.x - 85) < 8 && pc.z > 150 && pc.z < 240;

export function make(W, at = "hall") {
    const p = K.make(W, { sky: "night", weather: ["rain", 0.14], night: true, at: ["Avenue K", -120, -1.75, 0, 1], clear }), T = K.now(), M = W.mirel || (mirelTo("wait"), W.mirel); T.radio = null; T.toot = T.ans = null; T.spot.her.obj.visible = false; T.spot.red.visible = true;
    N = { T, M, L: T.lulu, late: late(), t: 0, at: 0, idle: 0, phase: "kerb", door: door(), lamp: lamp(11), wipe: wipers(), later: [], things: [], shots: SHOTS, house: null, where: at };
    const r = root(); N.lamp.position.set(UP.lamp[0], 0, UP.lamp[1]); N.door.position.set(UP.hall[0], UP.hall[2], UP.hall[1] - 0.16); N.door.rotation.y = PI; r.add(N.lamp, N.door); N.things.push(N.lamp, N.door); N.house = HOUSE.house(ctx.scene); N.L.confetti(!!N.late); dressed(M);
    N.timer = KIT.timer(3600); N.timer.set(left() * 60); N.timer.position.set(...DASH[0]); N.timer.rotation.set(0, DASH[1], 0); N.timer.scale.setScalar(1.35); ctx.car.tilt.add(N.timer); N.timer.visible = !N.late;
    const q = at === "ima" ? RS.ima : [UP.car[0], UP.car[1], PI / 2], c = ctx.car; c.place(wx(q[0], q[1]), wz(q[0], q[1]), wH(q[2])); c.vx = c.vz = 0; c.syncObject && c.syncObject(); wet(T, 0.14); T.guest = { tick, look, controls, dispose }; if (ctx.cam) ctx.cam.snap(); return p;
}
function seats() { const M = N.M; if (!N.late) { mirelTo("car"); return; } mirelTo("none"); (ctx.car.driver.parent || ctx.car.driver).add(M.obj); M.obj.visible = true; M.obj.position.set(-0.07, 1.01 - 0.55 * 0.98 + 0.05, -1.09); M.obj.rotation.set(0, 0, 0); /* (between the two seats: behind one of them nobody would see her laugh) */ M.pose("keykeep", 0); if (N.where === "hall") { M.holds(N.key = key()); N.key.position.set(0, 0, 0); } M.look(null); }
function dispose() { if (!N) return; const n = N; N = null; thumbs.pedals(true); for (const g of n.things) KIT.drop(g); KIT.drop(n.timer); if (n.key) KIT.drop(n.key); if (n.house) n.house.dispose(); n.wipe.free(); n.L.hand = null; n.M.lets(); n.L.confetti(false); H.prompt(""); film(false); ctx.car.showDriver(true); }
const after = (t, fn) => N.later.push({ t, fn }), wait = t => new Promise(r => after(t, r)), pressed = () => !!(input.pressed.interact || input.pressed.confirm), shot = (n, sec = 0) => { if (N.late && SHOTS[n + "L"]) n += "L"; N.pic_ = n; if (n) B.aim(N, n, sec); else if (ctx.cam) ctx.cam.snap(); film(!!n); };

// ── the wheel ──
const bendy = p => p.x > 73 && p.z < 163 || p.z > 236 && (p.x > 76 || p.x < 12) || p.z > 176 && p.z < 218 && p.x > 80;
function follow(ctl, p, v, side = 0) {
    const W = N.rail, at = N.s = Math.max((N.s || 0) - 3, W.near(p.x, p.z).s), t = W.at(Math.min(W.len, at + 4.2 + ctx.car.speed * 0.28), _n), x = t.x + Math.cos(t.h) * side, z = t.z - Math.sin(t.h) * side, da = wrap(Math.atan2(x - p.x, z - p.z) - p.h); ctl.steer = cl(-da * 2.4, -1, 1); ctl.fine = false; ctl.analog = true; ctl.pull = 0; if (v != null) { ctl.throttle = ctx.car.speed < v ? 0.42 : 0; ctl.brake = ctx.car.speed > v + 1 ? 0.35 : 0; ctl.hold = ctl.handbrake = false; }
}
const drives = (line, h1, then) => { N.rail = new Rail(line, null, h1); N.s = 0; N.idle = 0; N.self = false; N.then = then; N.phase = "drive"; N.at = 0; };
function controls(ctl, dt) {
    const c = ctx.car, p = K.at({}), hands = ctl.throttle > 0.05 || Math.abs(ctl.steer) > 0.1; ctl.boost = false;
    if (N.phase === "free") { if (ctl.throttle > 0.05) { off(); } else if (N.at > RS.self && !talk.speaking()) { off(); N.self = true; } }
    if (N.phase === "park") { N.s = carOn(N.rail, N.s, Math.max(0.5, Math.min(N.v, (N.rail.len - N.s) * 0.75 + 0.4)), ctl, dt); return true; } if (N.phase !== "drive") { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0 }); c.vx = c.vz = 0; return true; }
    if (hands || ctl.brake > 0.05) { N.idle = 0; N.self = false; } else if ((N.idle += dt) > RS.idle) N.self = true;
    const top = bendy(p) ? RS.bend : RS.top; if (N.self) follow(ctl, p, Math.min(top, RS.calm)); else { N.lean = lerp(N.lean || 0, ctl.steer, tau(dt, 4)); follow(ctl, p, null, bendy(p) ? 0 : N.lean * 0.9); if (ctl.brake > 0 && c.vF < 0.4) { ctl.brake = 1; ctl.hold = true; } if (c.speed > top) { ctl.throttle = 0; if (c.speed > top + 1) ctl.brake = Math.max(ctl.brake, 0.4); } } if (N.at < 1.2) ctl.brake = 0; return true;
}
/** Off to Bubbe's. Mirel goes on by herself, wherever on the path she is. */
function off() { shot(null); H.prompt(""); N.near = null; drives(RS.bubbe, PI, () => { N.phase = "bubbe"; }); }

// ── the picture ──
const from = (x, y, z, X, Y, Z, f) => [[x, y, z], [X, Y, Z], f];
const SHOTS = {
    key: { t: from(-34.05, 2.12, 151.62, -36.80, 1.30, 151.12, 48), w: from(-34.75, 1.84, 151.80, -36.75, 1.30, 151.28, 31) },          // (from the sidewalk, over the empty seat: both of them, and what goes from one hand to the other)
    // City Hall, through the windshield: the two of them
    front: { t: from(-32.95, 1.98, 151.40, -36.7, 1.42, 151.36, 45), w: from(-33.2, 1.78, 151.10, -36.7, 1.27, 151.36, 34) }, frontL: { t: from(-33.5, 2.80, 151.50, -36.9, 1.36, 151.24, 46), w: from(-33.5, 2.62, 151.25, -36.8, 1.26, 151.36, 33) },          // (L: she's in the back; from higher up, over the seat)
    hers: { t: from(-34.4, 1.55, 149.9, -36.6, 1.04, 151.65, 48), w: from(-34.4, 1.48, 149.8, -36.3, 1.06, 151.6, 37) }, over: { t: from(-34.15, 1.72, 150.5, -37.0, 1.02, 151.5, 47), w: from(-34.2, 1.62, 150.3, -36.7, 1.06, 151.5, 36) },
    // her mother's: from the street, past the car, the path and the door
    house: { t: from(79.6, 2.15, 191.2, 102.5, 2.2, 197.4, 50), w: from(83.0, 1.85, 188.6, 100.5, 2.0, 198.4, 40) }, seatL: { t: from(89.7, 2.75, 198.2, 91.15, 1.36, 194.6, 47), w: from(89.9, 2.55, 198.0, 91.2, 1.28, 194.6, 35) }, seat: { t: from(93.1, 1.72, 198.2, 91.2, 1.36, 194.7, 45), w: from(92.9, 1.62, 198.0, 91.0, 1.14, 194.7, 34) },
    path: { t: from(92.2, 1.75, 196.4, 103.8, 1.95, 198.1, 54), w: from(92.8, 1.70, 192.2, 103.2, 1.55, 198.6, 36), to: { t: from(92.8, 1.75, 200.0, 103.8, 1.95, 197.9, 48), w: from(94.0, 1.70, 193.4, 103.4, 1.55, 198.5, 28) }, sec: 9 },
};
function look(dt, cam) { if (N.pic_ && N.pic) B.picture(N, dt, cam); }

// ── every picture ──
function tick(dt, T) {
    const c = ctx.car, p = K.at({}), says = talk.speaking(), L = N.L, M = N.M; if (!N.t) seats(); N.t += dt; N.at += dt; for (const q of [...N.later]) if ((q.t -= dt) <= 0) { N.later.splice(N.later.indexOf(q), 1); q.fn(); if (!N) return; }
    const film_ = N.phase === "park" || N.phase !== "drive" && N.phase !== "free"; if (N.phase === "free") thumbs.stick("off"); if (N.phase === "drive" || N.phase === "free") thumbs.pedals(true); else { thumbs.pedals(false); thumbs.stick("off"); } void film_;
    if (N.phase === "drive" && N.rail.len - (N.s || 0) < 13) { N.phase = "park"; N.v = Math.max(3, Math.min(8, c.speed)); const end = N.rail === null ? null : N.then; N.after = end; } if (N.phase === "park" && N.s >= N.rail.len - 0.06) { A.updateEngine(0, 0, 0, 0, false, false); c.vx = c.vz = 0; const f = N.after; N.after = null; if (f) f(); if (!N) return; }
    if (N.wish) { const q = N.wish; if (q(dt) === false) N.wish = null; }
    // she goes up the path
    const h = N.house; if (N.goes) { const w = B.walk(M, dt); M.update(dt, { walk: w, talk: says === "mirel" }); if (h) { const o = M.obj.position; o.y = h.y(o.x, o.z); const d = Math.hypot(o.x - h.door[0], o.z - h.door[1]); if (d < 5.2 && !h.open) { h.open = 1; h.at("door"); cue("up.door", () => noise(0.25, 0.05, 500), true); } h.reach = cl(h.reach + (d < 1.9 ? dt * 1.8 : -dt * 2)); if (d < 1.2 && !N.towel) { N.towel = true; cue("up.towel", () => noise(0.2, 0.03, 900)); } } if (!M.go && !N.inn) { N.inn = true; const m = N.M; N.goes = false; m.obj.visible = false; after(0.55, () => { if (h) { h.open = 0; h.at(null); } cue("up.door", () => { tone(120, 0.12, "sine", 0.08, 70); noise(0.06, 0.08, 500); }, false); }); } }
    if (h) h.update(dt, says === "ima");
    // …and if nobody drives: a knock on the pane, and a hand
    if (N.phase === "free" && h) { if (N.inn && N.at > RS.knock && !N.knocked) { N.knocked = true; h.at("window"); h.wave = 0.01; cue("up.knock", () => { for (let i = 0; i < 3; i++) tone(420, 0.06, "triangle", 0.09, 300, i * 0.2); }); after(3.9, () => { if (N && h.where === "window") h.at(null); }); } if (N.inn && N.at > 2.5 && !N.asked && !says) { N.near = h.knob(); if (pressed()) { N.asked = true; N.near = null; N.at = Math.min(N.at, RS.knock - 6); N.knocked = true; h.at("out"); h.open = 1; cue("up.door", null, true); after(0.7, () => { talk.aside("sheseating"); h.wave = 0.01; }); after(5.2, () => { h.open = 0; h.at(null); cue("up.door", null, false); }); } } else N.near = null; }
    if (N.near && !ctx.paused) promptAt(glyph("interact"), N.near, ctx.camera, 0); else if (N.shown) H.prompt(""); N.shown = !!N.near;
    N.wipe.tick(dt, false); L.steer = c.steerVal || 0; L.update(dt, { talk: says === "lulu", sit: true, wind: c.speed * 0.4 }); if (!N.goes && !N.inn && world.mode !== "car") M.update(dt, { talk: says === "mirel", sit: true }); T.ears.update({ t: T.t, v: c.speed, near: 1 }); if (!N.late) N.timer.set(Math.min(HOUR, left()) * 60);
}
addTouchButton({ id: "smRest", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && (N.near || N.asks)) });

export const COND = { rsback: () => !late(), rsthere: () => !N || N.where === "ima" || N.phase === "ima", rsbubbe: () => !N || N.phase === "bubbe" };
export const ACT = {
    rsin: async () => { talk.setNumber(left); N.phase = "kerb"; seats(); N.t = 0.001; N.L.look(null); N.M.look(null); shot(N.late ? "over" : "front"); cue("up.door", () => A.sfxCarDoor("shut")); await wait(0.8); },
    /** The key comes over the front seat. It's warm. ✋ takes it; after a while Lulu takes it anyway. */
    rskey: async () => {
        const n = N, L = n.L, M = n.M, k = n.key, there = w => { M.B.propL.getWorldPosition(_v); return { x: _v.x, y: _v.y + 0.03, z: _v.z, w, left: false }; }; shot("key"); M.look(face(L)); M.pose("keyhold", 0.8); const t0 = n.t; asks(n, true);
        await new Promise(r => { n.wish = () => { const u = n.t - t0; if (u > 0.7) { L.look(k); if (!ctx.paused) promptAt(glyph("interact"), k.getWorldPosition(_w), ctx.camera, 62); /* (under the key, not on it) */ if (pressed() || u > 4.6) { input.pressed.interact = false; r(); return false; } } }; }); if (N !== n) return; asks(n, false); H.prompt("");
        const t1 = n.t; let got = false; await new Promise(r => { n.wish = () => { const u = n.t - t1; L.hand = there(ease(u / 0.4) * (1 - ease((u - 0.9) / 0.5))); if (u > 0.5 && !got) { got = true; M.holds(null); L.B.handR.add(k); k.position.set(0, -0.08, 0.02); cue("up.key", () => tone(2300, 0.09, "triangle", 0.03)); rumble(0.1, 0.1, 50); } if (u > 0.8 && M.cur.name !== "keykeep") M.pose("keykeep", 0.8); if (u > 1.5) { k.visible = false; L.hand = null; r(); return false; } }; }); if (N === n) { L.look(null); shot("front", 0.9); }
    },
    rstimer: () => { N.M.look(N.timer); shot("front"); }, rsasks: () => { N.M.look(face(N.L)); N.L.look(face(N.M)); }, rsface: () => { N.M.feel("blank"); },
    /** Nothing, for a second. Then one short laugh, and her hand over her mouth. Then Lulu has to laugh too. */
    rslaugh: async () => { const L = N.L, M = N.M; M.look(face(L)); await wait(1.25); if (!N) return; M.look(null); M.act("laughSit"); cue("up.laugh", null, "mirel"); await wait(1.15); if (!N) return; L.look(null); L.act("laughSit"); cue("up.laugh", null, "lulu"); await wait(2.3); if (!N) return; M.feel("calm"); L.feel("calm"); L.look(face(M)); },
    rsno: () => { N.M.look(null); }, rsdrive: () => { const L = N.L; L.look(null); shot(null); drives(RS.home, 0, () => { N.phase = "ima"; N.where = "ima"; }); },
    rswindow: () => { if (N.phase !== "ima") { N.phase = "ima"; } N.M.look(N.house ? N.house.win() : null); N.L.look(null); shot("house"); }, rsseat: () => { N.M.look(face(N.L)); N.L.look(face(N.M)); shot("seat"); },
    /** She's out, and up the path. From here on the player may drive. */
    rsgoes: () => { const M = N.M, h = N.house; M.look(null); cue("up.door", () => A.sfxCarDoor("shut")); mirelTo("none"); M.pose5(false); M.pose("stand", 0); M.feel("calm"); B.stand(M, [94.3, 198.3], h ? h.way[0] : [100, 198]); N.goes = true; B.go(M, h ? h.way : [[100, 198]], 1.05); N.L.look(M.obj); shot("path"); thumbs.under(true); /* (the pedals: she can go; the ✋: the door) */ N.phase = "free"; N.at = 0; },
    /** East 15th. She gets out, and knocks. */
    rsknock: async () => { await fade(1, 0.7); cue("up.knock", () => { for (let i = 0; i < 3; i++) tone(300, 0.08, "triangle", 0.12, 200, i * 0.24); }); await wait(1.1); },
};
const place = at => ({ need, make: W => make(W, at) });
export const PLACES = { rshall: place("hall"), rsima: place("ima") };
const go = (...a) => ["go", ...a];
export const BEATS = [
    { id: "resting", cut: true, from: { place: "rshall", mirel: "car" }, steps: [["do", "rsin"], ["if", "rsback", [go("rstimer"), 0.7, "minutesleft"], [["do", "rskey"]]], go("rsasks"), "whatsaid", go("rsface"), "saidfivemin", ["do", "rslaugh"], "amaninside", go("rsno"), "notonight", go("rsdrive"), ["until", "rsthere"]] },
    { id: "sheresting", from: { place: "rsima", mirel: "car" }, steps: [go("rswindow"), 0.9, "sheresting", go("rsseat"), "tobubbe", ["if", "rsback", ["whereiscouch"], ["gowet"]], go("rsgoes"), ["until", "rsbubbe"], ["do", "rsknock"]] },
];
