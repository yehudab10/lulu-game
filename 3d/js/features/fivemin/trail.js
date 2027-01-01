// features/fivemin/trail.js — 5.1 EIGHT COINS and 5.3 A LIGHT ON (chapter 5, docs/next/five/trail.md): with the cart through the town, at half past four in the morning. The names of its questions and deeds begin with tr….
//   5.1 (place "trail"): East 34th. Lulu comes down in slippers; eight coins; round the corner Mirel, and the cart. ✋ The handle; along Avenue K (push.js); eight, and it jams; the sweeper. Whoever stands still: Mirel comes up the street with the cart and puts it in front of her.
//   5.2 is east.js, 5.4 ride.js. storymode.html?storymode=1&try=push opens the pushing by itself (place "push").
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, glyph, addTouchButton } from "../../input.js";
import * as HUD from "../../hud.js";
import { ensureModels } from "../../models.js";
import * as K from "./parking.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as talk from "./talk.js";
import * as stage from "./stage.js";
import * as CARD from "./card.js";
import * as HOUSE from "./imahouse.js";
import { pick } from "./purse.js";
import { facts } from "./state.js";
import { Rail } from "./drrail.js";
import { Walker } from "./drwalk.js";
import { Headway } from "./headway.js";
import { Push, PUSH } from "./push.js";
import { makeCart, cartReady, HANDLE } from "./cart.js";
import { promptAt } from "./night.js";
import { S as SKY } from "../atmos/common.js";
import { WN } from "../life/windows.js";
import * as A from "../../audio.js";
import { Gold } from "./sheet.js";
import { slippers } from "./slippers.js";
import { HIGH, ringing } from "./coinnotes.js";
import { film } from "./uptown.js";
import * as thumbs from "./thumbs.js";
import { Eye, Clock, sweeper, SWEEP, flying, gone, from, wrap, tau } from "./trailkit.js";
import { overBank, BANK } from "./overbank.js";
import { teach } from "./row.js";
import { toLocal, wx, wz } from "../town/plan.js";
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, G = 0.05, _v = new THREE.Vector3();
/** The town's own metres. The try: along Avenue K, on the right of the yellow line · room: how far one gets off the line, left and right · car: where hers stands · cross: the streets that cross it · wet: how wet it still is */
export const TR = { from: [34, 143.6], to: [-226, 143.6], room: [3.3, 0.9], car: [91.2, 195], cross: [5, -80, -165], wet: 0.8 };
/** 5.1. out: down the path, past the front of her car · coins: where the first lies, and how far to the next · street: how far she may go · comes: Mirel's way round the corner · stands: the cart, waiting [x, z, h]; on: where it goes from there
 *  seconds: until Mirel comes to somebody who stands still, until she puts Lulu's hands on it · near: that close to the cart, and they meet (m) */
export const ONE = { out: [[98.6, 198], [94.6, 197.6], [92.9, 191.2], [88.2, 188.6]], coins: [86.6, 183.6, -3.9], street: [80.6, 91.6, 144, 200], comes: [[60, 147.9], [70, 147.9], [83.6, 148.2]], stands: [83.6, 148.2, PI / 2], on: [[88.2, 147.3], [94, 146.7], [112, 146.6], [152, 146.6]], still: 6, first: 1, waits: 9, corner: 79, hurries: 3, take: 9, near: 5.2 };
/** 5.3. from, to: along Avenue K, on the bank's side · names: how far along she says she has to say a name, and says it · hush: so soon after it the squeaking stops (m) · looks: so long until she looks up by herself, until Mirel shoves (s) · run: so long they run (s) */
export const TWO = { from: [3, 143.3], to: [-135, 143.3], names: [4.5, 14], hush: 1.3, looks: 3, shoves: 3, run: 8 };
let N = null;
export const now = () => N;
export const need = () => Promise.all([K.need(), FOLK.ready("lulu", "mirel", "ima"), ensureModels(SWEEP), X.load("write"), X.load("push"), cartReady(), X.load("sweeper")]);
export const need2 = () => Promise.all([need(), FOLK.ready("bunim")]);
/** Nobody else is up: nobody driving, no bicycles, no dogs, nobody on a stoop, and no light in a window. */
function asleep() { if (ctx.traffic) for (const c of [...ctx.traffic.cars]) ctx.traffic.remove(c); const L = ctx.town.debug.LIFE; if (L) { for (const b of L.bikes || []) b.obj.visible = false; for (const p of L.people || []) p.p.obj.visible = false; } const m = N.T.town.mats; m.glow.emissiveIntensity = 0.02; if (N.T.town.spill) N.T.town.spill.visible = false; }
const root = () => N.T.town.root, late = () => facts().came === "late" || !facts().came;

function place(W, at, clear) {
    const p = K.make(W, { sky: "night", weather: ["clear", 1], night: true, at, clear }), T = K.now(); T.radio = null; T.toot = T.ans = null; T.spot.her.obj.visible = false; ctx.atmos.headlights(0);
    const r = T.town.root, L = FOLK.lulu(), M = FOLK.mirel(), gold = new Gold(400, (u, v, o) => o.set(u, 0.045, v)), power = WN.power; gold.U.uSize.value = 0.42; r.add(gold.obj, L.obj, M.obj); M.wear({ coat: true, bag: true }); WN.power = () => false;
    const c = ctx.car; c.place(wx(...TR.car), wz(...TR.car), PI); c.vx = c.vz = 0; c.syncObject && c.syncObject(); c.showDriver(false);
    const glow = new THREE.PointLight("#ffb54a", 5, 5.5, 1.6), cart = makeCart({ turn: PUSH.turn }); glow.name = "smGlow"; glow.position.set(0, 1.35, 0.1); cart.obj.add(glow); r.add(cart.obj); const lit = new THREE.PointLight("#ffe3bd", 0, 5.2, 1.1); lit.name = "smLit"; r.add(lit);
    N = { T, L, M, gold, cart, lit, V: X.mouth(), shoes: slippers(L), t: 0, clock: new Clock(), lines: [], phase: "", picked: 0, back: () => { WN.power = power || null; }, fly: flying(r) }; N.after = (t, fn) => N.clock.after(t, fn); T.guest = { tick, look, controls, dispose }; return p;
}
const coin = (m, vol, late_ = 0) => N.V.play("coin", { ...ringing(m), vol, late: late_ });
/** The cart where p says, and nobody at it. */
function park(p) { N.pose = { x: p.x, z: p.z, h: p.h }; const o = N.cart.obj; o.position.set(p.x, 0.03, p.z); o.rotation.y = p.h; o.updateWorldMatrix(true, true); }
const spot = (l, f) => { const [x, z] = from(N.pose, l, f); return { x, z }; }, stand = (f, q, to) => { f.obj.position.set(q.x, G, q.z); if (to) f.obj.rotation.set(0, Math.atan2(to.x - q.x, to.z - q.z), 0); };
const W = (x, z) => [wx(x, z), wz(x, z)];
/** They walk there by themselves, and look at something then: { f, x, z, v, to } */
function walks(dt) { for (const g of [...N.going || []]) { const o = g.f.obj, dx = g.x - o.position.x, dz = g.z - o.position.z, d = Math.hypot(dx, dz); if (d > 0.06) { const s = Math.min(d, g.v * dt); o.position.x += dx / d * s; o.position.z += dz / d * s; o.rotation.y += wrap(Math.atan2(dx, dz) - o.rotation.y) * tau(dt, 9); g.f.walkV = g.v; if (g.f === N.M && !g.on) { g.on = true; N.M.pose("walk", 0.25); } } else { const a = Math.atan2(g.to.x - g.x, g.to.z - g.z), e = wrap(a - o.rotation.y); o.rotation.y += e * tau(dt, 8); g.f.walkV = 0; if (Math.abs(e) < 0.08) { N.going.splice(N.going.indexOf(g), 1); if (g.on) N.M.pose("stand", 0.3); g.res(); } } } }
const goes = (f, q, to, v = 1.5) => new Promise(res => (N.going = N.going || []).push({ f, x: q.x, z: q.z, to, v, res }));

// ── the pushing by itself (try) ──
function trying(W_) {
    const p = place(W_, ["Avenue K", -60, -1.75, 0, -1]), rail = new Rail([TR.from, [(TR.from[0] + TR.to[0]) / 2, TR.from[1]], TR.to]); N.phase = "push"; N.gets = true; begins(rail, 1.4, { stops: TR.cross.flatMap(x => [TR.from[0] - x - 7.5]) }, 0); return p;
}
/** From here on it's push.js's. */
function begins(rail, s, o = {}, over = 1.3) {
    N.push = new Push({ L: N.L, M: N.M, cart: N.cart, gold: N.gold, root: root(), rail, s, room: TR.room, ...o }); N.push.on = heard; N.phase = "push"; N.pose = N.push; const f = (dt, cam) => N.push.look(dt, cam); if (N.eye) N.eye.follow(f, over); else N.eye = Object.assign(new Eye(SHOTS, () => N.pose, W), { fn: f });
}
function heard(what, a, b) {
    if (N.heard) N.heard(what, a, b);          // (the tests listen, too)
    if (what === "clank" && a === 1) N.after(0.55, () => say("kickit")); if (what === "kick" && !a) N.after(0.35, () => N.push.jam && say("kicklower")); if (what === "kick" && a) { talk.drop("kickit"); talk.drop("kicklower"); }
    if (what === "coin" && N.sweep && !N.sweep.t && N.push.total >= 4) N.sweep.go(N.push.s + 72); if (what === "coin" && N.B && a === 6) N.push.mute = true;
}
const say = id => { if (N && !N.lines.includes(id)) { N.lines.push(id); void talk.say(id); } };

// ── 5.1 ──
function one(W_) {
    const p = place(W_, ["Avenue K", 60, -1.75, 0, -1], pc => pc.x > 74 && pc.x < 162 && pc.z > 136 && pc.z < 154 || Math.abs(pc.x - 86) < 8 && pc.z > 184 && pc.z < 206); N.phase = "out"; const h = N.house = HOUSE.house(ctx.scene); if (h) { h.g.visible = false; h.at(null); }
    for (let i = 0; i < 8; i++) N.gold.add(ONE.coins[0] + 0.35 * Math.sin(i * 2.1), ONE.coins[1] + ONE.coins[2] * i, true); N.lie = N.gold.L.map((c, i) => ({ ...c, i }));
    const a = ONE.out[0], w = N.w = new Walker(N.L, N.T.town, [a[0], a[1], -PI / 2], { zone: (x, z) => Math.abs(x - 88) < 26 && z > 130 && z < 214, more: parked(N.T.town) }); w.way = { v: 2.1, pts: ONE.out.slice(1), then: () => { if (N) { N.phase = "walk"; N.w.from = N.w.moved; N.walked = new Headway(); } } };
    N.eye = Object.assign(new Eye(SHOTS, () => N.pose, W), { fn: (dt, cam) => N.w && N.w.look(dt, cam) }); N.rail = new Rail(ONE.comes); N.s = 0; N.cart.level(1); N.cart.on = (what, k) => { if (what === "squeak") N.V.play("pulley", { take: 1 + (N.sq = (N.sq || 0) + 1) % 3, rate: 1.95, vol: 0.02 + 0.22 / (1 + (far() / 9) ** 2), hz: lerp(5200, 1500, cl(far() / 40)) }); }; hers(0, 0); N.sweep = null; return p;
}
const far = () => Math.hypot(N.pose.x - N.L.obj.position.x, N.pose.z - N.L.obj.position.z);
/** Mirel pushes it herself, along N.rail. */
function hers(dt, v) {
    N.s = Math.min(N.rail.len, N.s + v * dt); const a = N.rail.at(N.s, {}), M = N.M; N.cart.tick(dt, v, 0); park(a); const q = spot(0, -0.80); stand(M, q); M.obj.rotation.y = a.h; const o = N.cart.obj.matrixWorld; for (const [k, s] of [["hand", 1], ["hand2", -1]]) { _v.set(HANDLE.x * 0.8 * s, HANDLE.y, HANDLE.z).applyMatrix4(o); M[k] = { x: _v.x, y: _v.y, z: _v.z, w: 1, left: s > 0, g: 0.8 }; } M.walkV = v; return N.s >= N.rail.len - 0.02;
}
const SIDE = [-1.02, -0.28], BEHIND = [0.12, -1.85];
function lets() { const M = N.M; M.hand = M.hand2 = null; M.walkV = 0; M.pose("stand", 0.3); N.stood = 1; void goes(M, spot(...SIDE), spot(...BEHIND), 1.2).then(() => { if (N) N.stood = 2; }); }
/** Nobody comes? Then she does: up the street, once round, and the handle is in front of Lulu. */
function fetches() { const l = N.L.obj.position, z = cl(l.z - 2.3, 158, 196), p = N.pose; if (p.x < ONE.corner && l.z > 160) { p.x = ONE.corner; p.z = 148; p.h = PI / 2; }          // (she's round the corner, where nobody sees her yet)
    N.stood = 0; N.coming = true; N.M.pose("stand", 0.2); N.going = []; N.rail = new Rail([[p.x, p.z], [87.6, 149.6], [89.3, 154], [89.3, (154 + z) / 2], [89.2, z - 2.6], [88.2, z - 1.2], [87.0, z - 1.6], [86.6, z - 3.4]], p.h, PI); N.s = 0; }
/** The cars at the curb: she doesn't walk through them. */
function parked(town) { const L = []; for (const c of town.colliders) { if (c.off || c.kind !== "car") continue; const p = toLocal(c.x, c.z, {}); if (Math.abs(p.x - 88) < 16 && p.z > 138 && p.z < 206) L.push([p.x, p.z, c.r]); } return (x, z, fn) => { for (const c of L) if (Math.abs(c[0] - x) < 4 && Math.abs(c[1] - z) < 4) fn(c[0], c[1], c[2]); }; }
const moved = () => N.w.moved > N.w.from + 0.15;
/** She does come down by herself, and Mirel is hardly round the corner: then Mirel waits there with the cart, as always. */
function waits() { const p = N.pose, x = p.x, z = p.z; N.coming = false; N.rail = new Rail(x < 82 ? [[x, z], ONE.stands.slice(0, 2)] : [[x, z], [x + 0.2, z + 1.4], [x - 1.4, z + 2.6], [x - 3.6, z + 1.6], [81.4, 149.6], ONE.stands.slice(0, 2)], p.h, ONE.stands[2]); N.s = 0; }
/** The two times her hand's asked for in 5.3: at her eyes, and at the handle. Nobody there? She looks up by herself; Mirel shoves. */
function asks3(dt) {
    const P = N.push, ph = N.phase; if (ph !== "look" && ph !== "ready") return; N.at += dt; const go = pressed() || ph === "ready" && Math.hypot(input.moveX || 0, input.moveY || 0) > 0.4 && (input.moveY || 0) < 0.3 || ph === "look" && -(input.moveY || 0) > 0.5; N.asks = true; if (ph === "look") N.L.obj.updateWorldMatrix(true, true); const v = ph === "look" ? N.L.B.head.getWorldPosition(_v) : _v.set(0, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld); if (ph === "look") v.y += 0.42; if (!ctx.paused) promptAt(glyph("interact"), v, ctx.camera, 26);
    if (N.at > 0.3 && go) { input.pressed.interact = input.pressed.confirm = false; if (ph === "look") N.up = true; else { N.ran = N.t; P.v = Math.max(P.v, 1.6); P.up = 1; } } else if (ph === "look" && N.at > TWO.looks) N.up = true; else if (ph === "ready" && N.at > TWO.shoves) { N.ran = N.t; P.hers = true; P.idle = 99; P.up = 1; P.v = 2.4; P.lag = 0.95; N.cart.jolt(0.6, 0.3); N.V.play("cart-kick", { vol: 0.5 }); }
}
function walking(dt) {
    const w = N.w, l = N.L.obj.position; if (N.phase === "walk") { const S = ONE.street; w.x = cl(w.x, S[0], S[1]); w.z = cl(w.z, S[2], S[3]); }
    if (w) { w.tick(dt, { mine: N.phase === "walk", talk: talk.speaking() === "lulu" }); for (const c of N.lie) if (!c.got && Math.hypot(c.u - w.x, c.v - w.z) < 0.95) { c.got = true; gone(N.gold, c.i); N.fly.go(c.u, c.v, w); coin(HIGH(N.picked), 0.7); facts().picked = ++N.picked; pick("5.1", c.i); } }
    // (she stands, and nobody has turned the picture: it turns to the next coin)
    if (w && N.phase === "walk" && w.still > 0.8 && !w.own) { const c = N.lie.find(q => !q.got && q.v < w.z + 1.5); if (c) w.cy += wrap(Math.atan2(c.u - w.x, c.v - w.z) - w.cy) * tau(dt, 1.1); }
    if (N.stood) return; const go = N.coming || N.t > 3.5 && (l.z < 181 || N.t > 9 || N.s > 0); if (go) { const end = N.rail.len - N.s, v = N.v = Math.min((N.v || 0) + dt * (N.coming ? 2 : 1), N.coming ? ONE.hurries : 1.45, N.coming ? 0.4 + end * 1.4 : 0.25 + end * 0.9); N.cart.flap(false); if (N.mw !== true) { N.mw = true; N.M.pose("walk", 0.3); } if (hers(dt, v) || N.coming && far() < 3.6) { N.mw = false; N.v = 0; lets(); } }
}

export const SHOTS = {
    both: { t: [[4.5, 1.50, -1.35], [-0.4, 0.96, -1.13], 56], w: [[3.5, 1.35, -1.6], [-0.4, 1.00, -0.85], 40] },
    her: { t: [[1.05, 1.46, -1.42], [-1.02, 0.93, -0.28], 38], w: [[1.05, 1.42, -1.40], [-0.86, 1.13, -0.30], 35] },
    lulu: { t: [[0.55, 1.62, 1.55], [-0.02, 1.06, -1.80], 40], w: [[0.75, 1.55, 1.35], [0.16, 1.24, -1.80], 35] },
    take: { t: [[-3.2, 1.80, -3.1], [-0.10, 0.86, -1.28], 63], w: [[-2.5, 1.60, -2.7], [-0.35, 0.86, -0.5], 42] },
};
const shot = (n, sec = 0) => N.eye.aim(n, sec);
export const COND = {
    trmet: () => !!N && N.phase === "met", trpicked: () => !!N && (N.picked || facts().picked || 0) > 0, trlate: late, trhands: () => !!N && N.phase === "push", trswept: () => !!N && N.sweep && N.sweep.by && N.sweep.far > 2,
    trgoes: () => !!N && N.push && N.push.hits > 0 && N.push.t - N.swept > 2.2 && N.push.laid >= 1,
};
export const ACT = {
    trcard: () => { delete facts().picked; CARD.chapter("5 · THE TRAIL"); },
    /** They stand there: she sees who it is. */
    trmeet: async () => { const n = N; film(true); HUD.prompt(""); const w = N.w; if (w.way) w.way = null; w.dispose(); N.w = null; const L = N.L; shot("both", 0.9); await goes(L, spot(...BEHIND), spot(...SIDE), Math.min(3.4, 1.4 + far() * 0.35)); if (N !== n) return; if (N.stood < 2) await N.clock.until(() => N.stood === 2); if (N !== n) return; L.look(N.M.B.head); N.M.look(L.B.head); L.feel("surprised"); await N.clock.wait(0.35); shot("her"); N.M.look(L.B.handR); await N.clock.wait(0.7); if (N === n) N.M.look(L.B.head); },
    trshot: (n, sec = 0) => { if (N) shot(n, sec); }, trpose: (who, p, t = 0.3) => { if (N) N[who === "lulu" ? "L" : "M"].pose(p, t); }, trfeel: (who, m) => { if (N) N[who === "lulu" ? "L" : "M"].feel(m); },
    /** ✋ The handle. */
    trtake: async () => {
        const n = N; N.phase = "take"; N.at = 0; shot("take"); N.L.look(null); film(false); await N.clock.until(() => N.took); if (N !== n) return; HUD.prompt(""); N.asked = false; const L = N.L, a = spot(...BEHIND), b = spot(0, -PUSH.behind); L.pose("stand", 0.2);
        if (N.took === "mirel") { const M = N.M; void goes(M, spot(-0.72, -0.72), spot(0, -PUSH.behind), 1.1); } await N.clock.over(0.75, k => { L.obj.position.set(lerp(a.x, b.x, k), G, lerp(a.z, b.z, k)); L.obj.rotation.y += wrap(N.pose.h - L.obj.rotation.y) * 0.2; L.walkV = 1; }); if (N !== n) return; if (N.took === "mirel") { const o = N.cart.obj.matrixWorld; _v.set(-0.2, HANDLE.y + 0.03, HANDLE.z).applyMatrix4(o); N.M.hand = { x: _v.x, y: _v.y, z: _v.z, w: 1, left: false, g: 0.4 }; await N.clock.wait(1.1); if (N !== n) return; N.M.hand = null; }
        N.going = []; const p = N.pose, f = [Math.sin(p.h), Math.cos(p.h)], back = [p.x - f[0] * 1.5, p.z - f[1] * 1.5], pts = N.coming ? [back, [p.x, p.z], [86.6, (p.z + 156) / 2], [86.8, 154.5], [88.6, 149.4], [92.6, 147.1], ...ONE.on.slice(2)] : [back, [p.x, p.z], ...ONE.on]; const m = N.M.obj, r = new Rail(pts); N.sweep = sweeper(root(), r); begins(r, 1.5, { stops: [] }); Object.assign(N.push.mi, { x: m.position.x, z: m.position.z, h: m.rotation.y, new: false }); N.L.feel("calm");
    },
    trswept: () => { if (N) N.swept = N.push.t; }, trout: () => stage.fade(1, 1.1),
};
export const BEATS = [{ id: "trail", cut: true, from: { place: "trail", mirel: "none" }, steps: [
    ["do", "trcard"], ["until", "trmet"], ["do", "trmeet"], ["if", "trpicked", ["justputdown"], ["walkedpast"]], ["do", "trshot", "lulu"], ["do", "trfeel", "lulu", "surprised"], 0.25, "thecoins", ["do", "trshot", "her"], "shhsleeping", ["do", "trshot", "lulu"], "everynight", ["do", "trshot", "her"], 0.3, "notfriday",
    ["do", "trshot", "both"], ["if", "trlate", ["youjustleft", 0.3, "foldedit"], ["leftanote", 0.3, "supposedup"]], ["if", "trpicked", [["do", "trshot", "lulu"], "wantback"]], ["do", "trshot", "her"], "thisstreet", 0.4, "havework", ["do", "trtake"], ["until", "trswept"], "thesweeper", "liftsbrush", 0.4, "neverasked", ["do", "trswept"], ["until", "trgoes"], ["do", "trout"] ] }];

// ── 5.3 ──
function light(W_) {
    const p = place(W_, ["Avenue K", -60, -1.75, 0, -1], pc => pc.x > -140 && pc.x < 26 && pc.z > 137 && pc.z < 153); teach(N.L, N.M); N.M.def.poses.trduck ||= { ...N.L.def.poses.crouch, turn: [0.30, 0, 0], head: [-0.42, 0.10, 0] }; N.B = overBank(root()); begins(new Rail([TWO.from, [(TWO.from[0] + TWO.to[0]) / 2, TWO.from[1]], TWO.to]), 1.4, { stops: [] }, 0); N.eye.aim("clock"); N.after(2.3, () => N.eye.follow((dt, cam) => N.push.look(dt, cam))); return p;
}
/** Pictures of the window are measured from the bank: [x, y, z] of the town; those of a run go along with the cart. */
const AT = (t, w) => (dt, cam) => { const [a, b, f] = cam.aspect < 1 ? t : w, q = v => { const [x, z] = W(v[0], v[2]); return new THREE.Vector3(x, v[1], z); }; cam.position.copy(q(a)); cam.lookAt(q(b)); cam.fov = f; };
const UP = () => { const l = N.L.obj.position, b = N.B.at, d = Math.hypot(b[0] - l.x, b[2] - l.z), f = [(b[0] - l.x) / d, (b[2] - l.z) / d], q = [f[1], -f[0]], from = (k, y, s) => [l.x - f[0] * k + q[0] * s, y, l.z - f[1] * k + q[1] * s]; return AT([from(2.3, 1.35, 0.55), [b[0], 4.0, b[2]], 44], [from(2.1, 1.35, 0.95), [b[0] + 1, 3.6, b[2]], 36]); };
const NEAR = () => { const [x, y, z] = N.B.at; return AT([[x + 1.5, y - 0.35, z + 4.2], [x - 0.02, y - 0.02, z - 0.6], 32], [[x + 1.6, y - 0.35, z + 4.0], [x - 0.02, y, z - 0.6], 30]); };
/** In front of them, going backwards as fast as they come: two faces, and behind them the window. */
const CHASE = (dt, cam) => { const P = N.push, t = cam.aspect < 1, [x, z] = from(P, t ? 1.35 : 1.7, t ? 4.6 : 3.7), [u, v] = from(P, t ? 0.16 : 0.1, -0.7), a = W(x, z), b = W(u, v); cam.position.set(a[0], t ? 1.75 : 1.5, a[1]); cam.lookAt(b[0], t ? 1.12 : 1.1, b[1]); cam.fov = t ? 45 : 32; };
/** Mirel in 5.3: beside the cart, down behind it, and then running, bent, with a hand on the rim. */
function ducks(dt, says, m) {
    const M = N.M, P = N.push, run = N.phase === "run", q = run ? [0.80, 0.02] : [0.86, -0.06], [x, z] = from(P, ...q), d = Math.hypot(x - m.x, z - m.z), k = Math.min(1, (run ? 9 : 2.6) * dt / Math.max(d, 1e-3)); m.x += (x - m.x) * k; m.z += (z - m.z) * k; const down = N.duck && !run, to = down ? P.h - 0.35 : P.h; m.h += wrap(to - m.h) * tau(dt, 6); const po = run ? "walk" : d > 0.25 ? "walk" : down ? "trduck" : "stand"; if (po !== N.mp) { N.mp = po; M.pose(po, down ? 0.45 : 0.25); }
    M.obj.position.set(m.x, G, m.z); M.obj.rotation.set(0, m.h, 0); if (run) { const h = N.cart.obj.matrixWorld; _v.set(0.27, 0.93, -0.12).applyMatrix4(h); M.hand = { x: _v.x, y: _v.y, z: _v.z, w: 1, left: false, g: 0.5 }; } else M.hand = null; M.update(dt, { walk: po === "walk" ? Math.max(run ? P.v : 1.4, 0.6) : 0, talk: says === "mirel" });
}
Object.assign(COND, { trsays: () => !!N && N.push.s > TWO.names[0], trname: () => !!N && N.push.s > TWO.names[1], trstill: () => !!N && N.push.v < 0.05, trpast: () => !!N && N.ran != null && N.t - N.ran > TWO.run });
Object.assign(ACT, {
    trhush: () => { const P = N.push; P.mute = true; P.halt = P.s + TWO.hush; P.stuck = true; }, trhalts: () => { film(true); const P = N.push; P.up = 1; N.L.look(N.M.B.head); N.M.look(N.L.B.head); shot("her3"); },
    /** ✋ Look up. */
    trlook: async () => { const n = N; film(false); N.phase = "look"; N.at = 0; N.up = false; await N.clock.until(() => N.up); if (N !== n) return; HUD.prompt(""); N.asks = false; N.phase = "seen"; film(true); const w = root().localToWorld(new THREE.Vector3(...N.B.at)); N.L.look(w); await N.clock.wait(0.35); if (N !== n) return; N.M.look(w); N.eye.follow(UP(), 1.1); N.L.feel("surprised"); await N.clock.wait(1.5); }, trnear: (sec = 0) => { if (N) N.eye.follow(NEAR(), sec); }, trup: (sec = 0) => { if (N) N.eye.follow(UP(), sec); },
    trfaces: () => { N.L.look(N.M.B.head); }, trhair: () => { const M = N.M; N.push.away = (dt, s, m) => { M.obj.position.set(m.x, G, m.z); M.obj.rotation.set(0, m.h, 0); M.update(dt, { talk: s === "mirel" }); }; M.pose("hair", 0.5); M.feel("shy" in (M.def.moods || {}) ? "shy" : "calm"); },
    /** He holds it to the light, he comes to the window; and she isn't there any more. */
    trcomes: async () => { const n = N; N.eye.follow(NEAR(), 0); N.B.light(); await N.clock.wait(1.7); if (N !== n) return; N.B.comes(); await N.clock.wait(1.3); if (N !== n) return; N.M.look(null); N.L.look(null); N.duck = true; N.mp = ""; { const [x, z] = from(N.push, 0.86, -0.06); Object.assign(N.push.mi, { x, z, h: N.push.h - 0.35 }); } N.push.away = ducks; shot("low", 0); await N.clock.wait(0.7); },
    trrun: async () => { const n = N, P = N.push; film(false); N.phase = "ready"; N.at = 0; N.ran = null; P.stuck = false; P.wild = 1; P.halt = null; N.eye.follow((dt, cam) => CHASE(dt, cam), 0.7); N.eye.runs = true; await N.clock.until(() => N.ran != null); if (N !== n) return; N.phase = "run"; HUD.prompt(""); N.asks = false; N.L.feel("laugh"); N.M.def.moods.runs ||= { smile: 1, open: 0.24, wide: 0.35, browL: 0.7, browR: 0.7, head: [-0.08, 0, 0.04] }; N.M.feel("runs"); await N.clock.wait(1.3); },
    trbehind: () => { if (N) { const P = N.push; P.far = 0.55; P.cam = null; P.seen = P.t; P.swing = 0; N.eye.runs = false; N.eye.follow((dt, cam) => P.look(dt, cam)); } },
});
Object.assign(SHOTS, {
    clock: { t: [[-6.3, 1.6, 10], [21.3, 9.0, 37.0], 42], w: [[-6.3, 1.6, 10], [21.3, 8.0, 38.4], 34] }, hair: { t: [[-1.10, 1.52, 2.75], [-0.56, 1.10, -0.60], 54], w: [[-1.20, 1.48, 2.60], [-0.50, 1.30, -0.60], 38] },
    her3: { by: { t: p => { const o = N.M.obj.position, x = o.x - p.x, z = o.z - p.z, s = Math.sin(p.h), c = Math.cos(p.h); return [x * c - z * s, x * s + z * c]; } }, t: [[1.86, 1.50, 1.47], [-0.06, 1.02, 0], 42], w: [[1.25, 1.46, 0.95], [-0.80, 1.14, 0.0], 35] }, lulu3: { t: [[-0.40, 1.66, 2.15], [0.02, 1.17, -0.95], 39], w: [[-0.45, 1.50, 1.70], [0.10, 1.32, -0.95], 38] },
    two3: { t: [[1.9, 1.55, 2.9], [-0.42, 0.93, -0.42], 50], w: [[1.7, 1.45, 2.5], [-0.35, 1.08, -0.42], 38] }, low: { t: [[2.3, 0.95, 1.9], [0.42, 0.72, -0.35], 50], w: [[2.35, 1.12, 2.00], [0.55, 0.88, -0.30], 40] },
});
BEATS.push({ id: "light", cut: true, from: { place: "traillight", mirel: "none" }, steps: [
    ["until", "trsays"], "tellyouname", 0.2, "atfour", ["until", "trname"], "itsbunim", ["do", "trhush"], ["until", "trstill"], 0.5, ["do", "trhalts"], 0.7, "wasntbakery", ["do", "trshot", "lulu3"], "whatbakery", ["do", "trshot", "her3"], "wasashamed", ["do", "trshot", "lulu3"], "wentin", ["do", "trshot", "two3"], "gaveanumber", ["do", "trshot", "her3"], "whatnumber", ["do", "trshot", "lulu3"], "thirtyeight", ["do", "trshot", "her3", 0], 0.6, "inline", 0.9,
    ["do", "trshot", "two3", 0.6], ["do", "trlook"], "thatshim", ["do", "trnear"], 1.6, ["do", "trhair"], ["do", "trshot", "hair"], 0.7, "verylate", ["do", "trfaces"], ["do", "trshot", "lulu3"], "itsearly", "goodshoes", ["do", "trshot", "her3"], "whatitoldhim", ["do", "trcomes"], "pushpush", ["do", "trrun"], "yourerunning", 0.2, "imworking", ["do", "trbehind"], ["until", "trpast"], ["do", "trout"] ] });

// ── every picture ──
function controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; return true; }
const pressed = () => !!(input.pressed.interact || input.pressed.confirm);
function look(dt, cam) { if (!N || !N.eye) return; asleep(); N.eye.look(N.seen == null ? 0 : N.t - N.seen, cam); N.seen = N.t; }
function tick(dt) {
    N.t += dt; asleep(); thumbs.pedals(false); SKY.wet = TR.wet; const says = talk.speaking(), n = N; if (!stage.world.run) talk.tick(dt); N.clock.tick(dt); if (N !== n) return; N.gold.tick(dt); N.fly.tick(dt); A.updateEngine(0, 0, 0, 0, false, false); N.V.to("night-out", 1, { tc: 0.3 }); N.V.tick();
    // (a street lamp's worth of light on their faces, from where one looks: while she's down behind the cart, and while they run)
    { const on = N.duck && (N.eye.name === "low" || N.eye.runs), q = N.lit, c = ctx.camera.position, m = N.M.obj.position, d = Math.hypot(c.x - m.x, c.z - m.z) || 1; q.intensity += ((on ? N.eye.runs ? 8 : 4.2 : 0) - q.intensity) * tau(dt, 6); if (on) q.position.set(m.x + (c.x - m.x) / d * 1.25, m.y + (N.eye.runs ? 1.35 : 1.15), m.z + (c.z - m.z) / d * 1.25); }
    if (N.B) { N.B.tick(dt); N.push.mi.h ??= 0; asks3(dt); }
    if (N.push) { N.push.tick(dt, { talk: says, mine: !N.B || N.phase === "push" || N.phase === "ready" || N.phase === "run" }); const q = N.sweep; if (q) { q.tick(dt, { s: N.push.s, left: PUSH.side, stands: N.push.hits > 0 || !!N.push.jam && N.push.jam.t > 1.2, coins: N.gold.L.slice(N.lie ? N.lie.length : 0) }); N.push.front = q.on && q.came && q.far > -34 && q.far < 24; noise(q); if (q.greets !== N.hi) { N.hi = q.greets; N.L.look(q.greets ? q.g : null); if (q.greets) N.M.pose("wave", 0.25); else { N.M.pose("stand", 0.3); N.push.mgo = null; } } } return; }
    walking(dt); if (!N) return; walks(dt); if (N.phase === "walk") { N.walked.tick(dt, Math.hypot(N.w.x - ONE.stands[0], N.w.z - ONE.stands[1])); if (N.stood === 2 && (N.coming || far() < ONE.near)) N.phase = "met"; else if (!N.coming && (N.stood ? N.stood === 2 && (N.w.still > ONE.waits || N.walked.gone) : N.w.still > (moved() ? ONE.still : ONE.first) || N.walked.gone)) fetches(); else if (N.coming && !N.stood && N.pose.z < 156 && moved() && !N.walked.gone) waits(); }
    if (N.phase === "take") { N.at += dt; const go = -(input.moveY || 0) > 0.4; if (!N.took && N.at > 0.4 && (pressed() || go)) { input.pressed.interact = input.pressed.confirm = false; N.took = "lulu"; } else if (!N.took && N.at > ONE.take) N.took = "mirel"; N.asks = !N.took; if (N.asks && !ctx.paused) { promptAt(glyph("interact"), _v.set(0, HANDLE.y, HANDLE.z).applyMatrix4(N.cart.obj.matrixWorld), ctx.camera, 26); N.asked = true; } else if (N.asked) { N.asked = false; HUD.prompt(""); } }
    const L = N.L, M = N.M; if (!N.w) L.update(dt, { walk: L.walkV || 0, talk: says === "lulu" }); if (!N.stood || N.stood) M.update(dt, { walk: M.walkV || 0, talk: says === "mirel" });
}
/** What one hears of the sweeper (sound.js): his engine, the brush, up in front of a coin and down behind it. While somebody speaks he stays farther off. */
function noise(q) { const B = N.ears || (N.ears = X.sweeper(N.V)); if (!q.on) return; const m = Math.max(Math.abs(q.far), talk.speaking() ? 12 : 3); B.update(1 / 30, { m, v: q.v, pan: cl(q.far / 30, -0.5, 0.5) }); if (q.was) B.up(); else B.down(); }
function dispose() {
    if (!N) return; const n = N; N = null; n.clock.off = true; n.back(); if (n.w) n.w.dispose(); if (n.push) n.push.dispose(); else n.cart.dispose(); if (n.sweep) n.sweep.free(); if (n.house) { n.house.dispose(); } if (n.B) n.B.free(); n.fly.free(); n.V.stop(0.6); if (n.T.town.spill) n.T.town.spill.visible = true; film(false); HUD.prompt("");
    if (n.gold.dispose) n.gold.dispose(); n.gold.obj.removeFromParent(); for (const k in n.shoes) n.shoes[k].traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const f of [n.L, n.M]) { f.hand = f.hand2 = null; f.obj.removeFromParent(); if (f.own) f.own.dispose(); } ctx.car.showDriver(true);
}
addTouchButton({ id: "smPush", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && (N.push && N.push.near || N.asks)) });
export const PLACES = { trail: { need, lamps: 2, make: one }, push: { need, make: trying }, traillight: { need: need2, make: light } };
/** By itself (try.js) */
export async function enter() { stage.extend({ PLACES }); await stage.setup({ place: "push" }); }
