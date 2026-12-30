// features/fivemin/trail.js — 5.1 TO 5.4, WITH THE CART THROUGH THE TOWN (chapter 5, docs/next/five/trail.md). The names of its questions and deeds begin with tr….
// So far: Avenue K at half past four in the morning, and the cart in one's hands (push.js). storymode.html?storymode=1&try=push opens it by itself; the scenes come next.
import { ctx } from "../../core/ctx.js";
import { addTouchButton } from "../../input.js";
import * as K from "./parking.js";
import * as FOLK from "./people.js";
import * as X from "./sound.js";
import * as talk from "./talk.js";
import * as stage from "./stage.js";
import { Rail } from "./drrail.js";
import { Push, PUSH } from "./push.js";
import { makeCart } from "./cart.js";
import { S as SKY } from "../atmos/common.js";
import * as THREE from "three";
import { Gold } from "./sheet.js";
import { slippers } from "./slippers.js";
import { wx, wz } from "../town/plan.js";
/** The town's own metres: along Avenue K, on the right of the yellow line, from Lulu's street down toward the Parkway · where the kerbs of the streets that cross it are (along the line) · how wet it still is */
export const TR = { from: [34, 143.6], to: [-226, 143.6], room: [3.3, 0.9], car: [96, 140.4], cross: [5, -80, -165], wet: 0.8 };
let N = null;
export const now = () => N;
export const need = () => Promise.all([K.need(), FOLK.ready("lulu", "mirel"), X.load("write")]);
/** Nobody else is up: no bicycles, no dogs, nobody on a stoop. */
function asleep() { const L = ctx.town.debug.LIFE; if (!L) return; for (const b of L.bikes || []) b.obj.visible = false; for (const p of L.people || []) p.p.obj.visible = false; }
export function make(W) {
    const p = K.make(W, { sky: "night", weather: ["clear", 1], night: true, at: ["Avenue K", -60, -1.75, 0, -1] }), T = K.now(); T.radio = null; T.toot = T.ans = null; T.spot.her.obj.visible = false; ctx.atmos.headlights(0);
    const root = T.town.root, L = FOLK.lulu(), M = FOLK.mirel(), rail = new Rail([TR.from, [(TR.from[0] + TR.to[0]) / 2, TR.from[1]], TR.to]), gold = new Gold(400, (u, v, o) => o.set(u, 0.045, v)); gold.U.uSize.value = 0.42; root.add(gold.obj); M.wear({ coat: true, bag: true }); const shoes = slippers(L);
    const c = ctx.car; c.place(wx(...TR.car), wz(...TR.car), 0); c.vx = c.vz = 0; c.syncObject && c.syncObject(); ctx.car.showDriver(false);
    const glow = new THREE.PointLight("#ffb54a", 5, 5.5, 1.6); glow.name = "smGlow"; N = { T, L, M, gold, glow, shoes, t: 0, lines: [] }; N.push = new Push({ L, M, cart: makeCart({ turn: PUSH.turn }), gold, root, rail, s: 1.4, room: TR.room, stops: TR.cross.flatMap(x => [TR.from[0] - x - 7.5]) }); N.push.on = heard; glow.position.set(0, 1.35, 0.1); N.push.cart.obj.add(glow); T.guest = { tick, look: (dt, cam) => N.push.look(dt, cam), controls, dispose }; return p;
}
function heard(what, a, b) { if (what === "clank" && a === 1) after(0.55, () => say("kickit")); if (what === "kick" && !a) after(0.35, () => N.push.jam && say("kicklower")); if (what === "kick" && a) { talk.drop("kickit"); talk.drop("kicklower"); } if (N.heard) N.heard(what, a, b); }
const say = id => { if (N && !N.lines.includes(id)) { N.lines.push(id); void talk.say(id); } }, after = (t, fn) => { (N.later = N.later || []).push({ t, fn }); };
function controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; return true; }
function tick(dt) { N.t += dt; asleep(); SKY.wet = TR.wet; if (!stage.world.run) talk.tick(dt); for (const q of [...N.later || []]) if ((q.t -= dt) <= 0) { N.later.splice(N.later.indexOf(q), 1); q.fn(); } N.gold.tick(dt); N.push.tick(dt, { talk: talk.speaking() }); }
function dispose() { if (!N) return; const n = N; N = null; n.push.dispose(); n.gold.dispose && n.gold.dispose(); n.gold.obj.removeFromParent(); for (const k in n.shoes) n.shoes[k].traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const f of [n.L, n.M]) { f.obj.removeFromParent(); if (f.own) f.own.dispose(); } ctx.car.showDriver(true); }
addTouchButton({ id: "smPush", emoji: "✋", label: "\u00a0", action: "interact", visible: () => !!(N && N.push.near) });
export const PLACES = { trail: { need, make } };
/** By itself (try.js) */
export async function enter() { stage.extend({ PLACES }); await stage.setup({ place: "trail" }); }
