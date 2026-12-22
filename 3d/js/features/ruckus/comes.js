// features/ruckus — 🚪 IT COMES TO HER TOO. Now and then, on foot in town, one of three: somebody she sent flying remembers (a GRUDGE), the avenue
// wants its money (the COLLECTOR: stand still = she pays what she owes, walk off = he comes swinging), or somebody is being robbed of his rugelach
// right in front of her (a MUGGING she can stop, or not). One at a time, minutes apart, never by a shul / a school / a child, never while she's
// chased, busy or down to her last heart; she can always walk away. Nothing here pays her: a thank-you is a thank-you.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import { COMES } from "./data.js";
import { ACT, MODES, ON, join, say1, tell, turn, solid, onAnimal } from "./engine.js";
import { PedBody } from "./body.js";
import { offers, never, childNear, placeSays } from "./people.js";
import { R, walking } from "./hands.js";
import { FF } from "./food.js";
import { pose, clamp } from "./moves.js";
import { snd } from "./sound.js";

export const CM = { t: 0, due: COMES.first, S: null, tab: null, ask: 0, kid: 0, last: "", force: null };
const her = () => ctx.foot && ctx.foot.pos;
const goto = (a, x, z, sp, dt) => { const S = a.b.S, dx = x - S.x, dz = z - S.z, d = Math.hypot(dx, dz) || 1; turn(S, Math.atan2(dx, dz), dt, 9); let ux = dx / d, uz = dz / d; if (solid(S.x + ux * 0.6, S.z + uz * 0.6)) { const t = ux; ux = -uz; uz = t; } if (!onAnimal(S.x, S.z, S.x + ux * sp * dt, S.z + uz * sp * dt)) { S.x += ux * sp * dt; S.z += uz * sp * dt; } S.walk = sp; return d; };
const enter = (p, mode, N, o = {}) => { if (!p || never(p) || p.stunt) return null; const a = Object.assign({ p, b: new PedBody(p), nat: mode, N, hp: 0, landed: 0, t: 0, mode, cousin: true, done: true, told: true }, o); ACT.push(a); return a; };

// ── 🍌 somebody's rugelach ───────────────────────────────────────────────
let nanaG = null, nanaM = null;
/** The weapon: ripe, a little big so it reads from across the street. It hangs on his body's anchor, so it goes when he does. */
function banana(a) {
    if (!nanaG) { nanaG = new THREE.TorusGeometry(0.2, 0.05, 7, 12, 2.1); nanaG.rotateZ(-2.6); nanaM = new THREE.MeshLambertMaterial({ color: "#FFD93B", emissive: "#5a4300", emissiveIntensity: 0.5 }); }
    const m = a.nana = new THREE.Mesh(nanaG, nanaM), H = new THREE.Group(); m.name = "ruckusBanana"; m.position.set(-0.2, 1.36, 0.66); m.rotation.y = Math.PI / 2; H.add(m); a.b.anchor.add(H); a.nanaH = H;
}
MODES.mug = (a, dt) => {
    if (!a.nana) banana(a); a.nanaH.rotation.y = a.b.S.h; a.nana.visible = !!a.there; a.nana.rotation.x = Math.sin(a.t * 13) * 0.12;
    const S = a.b.S, v = a.mark, V = v.b.S; if (v.p.stunt !== V) { a.mode = "leave"; a.t = 0; return true; }
    if (!a.there) { if (goto(a, V.x, V.z, 3.1, dt) < 1.35) { a.there = true; a.t = 0; S.walk = 0; a.b.say(say1(COMES.mug.give), 3.2); snd("slap"); tell("comes", { what: "mug", at: "there" }); } else if (a.t > 8) { a.mode = "leave"; a.t = 0; } return true; }
    turn(S, Math.atan2(V.x - S.x, V.z - S.z), dt, 9); pose(S, { armR: -1.5 + Math.sin(a.t * 13) * 0.1, armL: -0.4, lean: 0.2, turn: 0.2 });          // (he waves it about: a banana)
    if (a.t > 6 && !a.l2) { a.l2 = true; a.b.say(say1(COMES.mug.more), 2.6); }
    if (a.t > COMES.mug.secs) { a.took = true; a.mode = "runner"; a.t = 0; S.pose.w = 0; a.b.say(say1(COMES.mug.got), 2.4); }
    return true;
};
MODES.mugged = (a, dt) => {
    const S = a.b.S, k = a.by, K = k.b.S; if (!a.free) {
        turn(S, Math.atan2(K.x - S.x, K.z - S.z), dt, 9); S.walk = 0; if (k.there) pose(S, { armL: -2.8 + Math.sin(a.t * 20) * 0.08, armR: -2.8 - Math.sin(a.t * 20) * 0.08, armLz: 0.25, armRz: -0.25, knee: 0.2 });
        if (k.mode !== "mug") { if (k.nana) k.nana.visible = false; a.free = true; a.t = 0; S.pose.w = 0; a.saved = !k.took && !!k.hits; if (a.saved) { a.b.say(say1(COMES.mug.thanks), 3.4); try { if (ctx.react && ctx.react.did) ctx.react.did("ruckus:rescue", { trusted: 1 }, [], "street"); } catch (e) { /* no react */ } } else if (k.took) a.b.say(say1(COMES.mug.lost), 3); tell("comes", { what: "mug", at: a.saved ? "saved" : k.took ? "took" : "off" }); }
        return true;
    }
    if (a.saved && a.t < 1.6) { const h = her(); if (h) turn(S, Math.atan2(h.x - S.x, h.z - S.z), dt, 9); S.y = Math.abs(Math.sin(a.t * 8)) * 0.2; pose(S, { armR: -2.6, armRz: -0.3 }); return true; }
    S.y = 0; S.pose.w = 0; if (a.t < 3) return true; a.mode = "leave"; a.t = 0.7; return true;
};
function mugging() {
    const h = her(), L = offers(h.x, h.z, 17).filter(o => o.d > 3.5 && !onAnimal(o.p.x + 9, o.p.z, o.p.x, o.p.z)).map(o => o.p); if (L.length < 2) return false;
    for (const v of L) { const k = L.filter(p => p !== v && p.look !== "woman" && Math.hypot(p.x - v.x, p.z - v.z) < 9)[0]; if (!k || childNear(v.x, v.z)) continue;
        const V = enter(v, "mugged", { lines: COMES.mug.lost }); if (!V) continue; const K = enter(k, "mug", { lines: COMES.mug.sorry }, { mark: V }); if (!K) { V.mode = "leave"; return false; }
        V.by = K; K.nat = "leave"; K.b.say(say1(COMES.mug.start), 2.2); return true; }
    return false;
}

// ── 🧾 what she owes the avenue ──────────────────────────────────────────
MODES.collect = (a, dt) => {
    const S = a.b.S, h = her(); if (!h) return false; const d = Math.hypot(h.x - S.x, h.z - S.z), owed = CM.tab.get(); if (owed <= 0) { a.mode = "leave"; a.t = 0; return true; }
    if (!a.there) { if (goto(a, h.x, h.z, 3.4, dt) < 1.9) { a.there = true; a.t = 0; S.walk = 0; a.b.say(say1(COMES.collect.ask).replace("{n}", owed), 4); } else if (a.t > 12) { a.mode = "leave"; a.t = 0; } return true; }
    turn(S, Math.atan2(h.x - S.x, h.z - S.z), dt, 9); S.walk = 0; const u = Math.sin(clamp(a.t / 0.8, 0, 1) * Math.PI / 2); pose(S, { armR: -1.3 * u, elbow: 0.3, lean: 0.08 });          // (his hand out, palm up)
    if (d > COMES.collect.walk) { a.mode = "fight"; a.ph = "square"; a.cool = 0.9; a.t = 0; a.N = COMES.collect.row; a.hp = a.N.fight; S.pose.w = 0; a.b.say(say1(COMES.collect.off), 2.6); tell("comes", { what: "collect", at: "fight" }); return true; }
    if (a.t > COMES.collect.secs) { const n = Math.min(owed, wallet.coins); if (n > 0) wallet.spend(n); if (n > 0) { const left = owed - n; CM.tab.clear(); if (left > 0) CM.tab.add(left); snd("pop"); } a.b.say((n >= owed ? say1(COMES.collect.paid) : n > 0 ? COMES.collect.some : COMES.collect.none).replace("{n}", n), 3.2); tell("comes", { what: "collect", at: "paid", n }); a.mode = "leave"; a.t = 0; S.pose.w = 0; }
    return true;
};
const someone = (r0, r1) => { const h = her(); const o = offers(h.x, h.z, r1).find(o => o.d > r0); return o && o.p; };
const collector = () => { const a = enter(someone(5, 20), "collect", { lines: COMES.collect.off }); if (a) { CM.S.mem.col = Date.now(); saveSoon(); a.b.say(say1(COMES.collect.hey), 2); } return !!a; };
const grudge = () => { const p = someone(5, 18), a = p && join(p, COMES.grudge); if (a) { CM.S.mem.gr = Math.max(0, (CM.S.mem.gr | 0) - 1); saveSoon(); } return !!a; };

// ── whose turn it is ─────────────────────────────────────────────────────
ON.push((ev, d) => { if (ev === "hit" && CM.S && !d.defence && !d.unseen && d.power >= 0.45) { CM.S.mem.gr = Math.min(3, (CM.S.mem.gr | 0) + 1); CM.S.mem.grT = Date.now(); } });
const free = () => { const G = ctx.G; return walking() && !R.mode && !R.tum && !ACT.length && !FF.on && G && G.hearts > 1 && !(G.invT > 0) && !(ctx.law && (ctx.law.chasing || ctx.law.fugitive)) && !(ctx.foot && ctx.foot.chasing) && !(ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher)); };
/** What could come now (in this order). */
export function options() { const S = CM.S, now = Date.now(), full = !R.gentle(), L = []; if (full && CM.tab.get() >= COMES.collect.from && now - (S.mem.col || 0) > COMES.collect.again) L.push("collect"); if (full && (S.mem.gr | 0) > 0 && now - (S.mem.grT || 0) > COMES.after) L.push("grudge"); L.push("mug"); return L; }
export function come(what) { const ok = what === "collect" ? collector() : what === "grudge" ? grudge() : mugging(); if (ok) { CM.last = what; tell("comes", { what, at: "start" }); } return ok; }
export function tickComes(dt) {
    // (a child turned up: whatever it was, it's over)
    if (ACT.length && (CM.kid -= dt) <= 0) { CM.kid = 0.8; const h = her(); if (h && ACT.some(a => (a.mode === "fight" || a.mode === "mug" || a.mode === "collect")) && childNear(h.x, h.z)) { let said = false; for (const a of ACT) if (a.mode === "fight" || a.mode === "mug" || a.mode === "collect") { a.mode = "leave"; a.t = 0; a.b.S.pose.w = 0; if (!said) { said = true; a.b.say(say1(COMES.kids), 2.6); } } tell("over", { how: "kids" }); } }
    if (!walking()) return; CM.t += dt; if (CM.t < CM.due || (CM.ask -= dt) > 0) return; CM.ask = 4;
    if (!free()) return; const h = her(); if (placeSays(h.x, h.z)) return;
    for (const w of options()) if (come(w)) { CM.t = 0; CM.due = COMES.every[0] + Math.random() * (COMES.every[1] - COMES.every[0]); return; }
}
