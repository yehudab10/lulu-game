// features/ruckus — 🤝 WITH A FRIEND (step 5), and only because BOTH of them want to, this once. In a 👯 group, on foot, side by side: one asks (✋ SQUARE UP),
// the other sees it over her friend's head and says yes with ✋ — or does nothing, and nobody is told. Then for a minute each can hit the OTHER one.
//   · Off till she switches it on herself (⚙️ Fighting with friends). With it off an ask never even shows.
//   · What lands on a player is decided on HER OWN device (`take`): the switch, the match, who it is, how near, how often, how hard. A message can only ask.
//   · Nothing is lost: no heart, no coin, no thing out of a bag, nothing written down (no law, no memory). Three falls or 75 s and it's over.
//   · One press ends it (✋ ENOUGH), so do walking off, a child, a quiet place, a door, a car, the group ending, a block (that ends the group).
//   · Nobody else is in it: she can only aim at her friend, and a hit names one player: every other screen just sees the swing.
// The wire: the group's own small broadcasts (rka ask · rky yes · rkx enough · rkh a blow · rkd I'm down); the relay knows nothing new.
import * as THREE from "three";
import { ctx, on } from "../../core/ctx.js";
import { WEAPONS, PALS } from "./data.js";
import { HER, impact, say1, tell } from "./engine.js";
import { placeSays } from "./people.js";
import { snd } from "./sound.js";

/** M: the match { uid, id, t, falls, theirs, last } · out: what I asked { uid, id, t } · inc: what I was asked { uid, id, t } */
export const PL = { S: null, R: null, wanted: () => false, M: null, out: null, inc: null, cool: new Map(), chk: 0, force: {} };
const P = () => ctx.party, now = () => performance.now() / 1000;
const say = (o, t, s = 2.6) => { try { ctx.foot.say(o, t, s, { own: true }); } catch (e) { /* */ } };
const mine = t => say(ctx.foot.obj, t);
const send = (k, ...a) => { try { P().broadcast(k, ...a); } catch (e) { /* the group is gone */ } };
/** Could she be in one here and now (her own side of it)? */
export const able = () => PL.wanted() && !!(PL.S && PL.S.pals) && !!(P() && P().active) && !!ctx.G && ctx.G.mode !== "dina" && !!(ctx.town && ctx.town.active) && !(ctx.region && ctx.region.abroad) && !!(ctx.foot && ctx.foot.active) && ctx.state === "footRun";
const place = () => { const me = ctx.foot.pos; return PL.force.place != null ? PL.force.place : placeSays(me.x, me.z); };
/** Friends on foot near her: { uid, x, z, d, p (their figure) } | null */
const _v = new THREE.Vector3();
export function friend(uid) {
    const rc = P() && P().active && P().remoteCar(uid), me = ctx.foot && ctx.foot.pos; if (!rc || !rc.shown || !rc.foot || !rc.walker || !me) return null;
    rc.walker.obj.getWorldPosition(_v); return { uid, x: _v.x, z: _v.z, d: Math.hypot(_v.x - me.x, _v.z - me.z), p: rc.walker };
}
function nearest(r) { let b = null; for (const p of P().members()) { const u = p && p.uid || p; if (u === P().uid) continue; const f = friend(u); if (f && f.d < r && (!b || f.d < b.d)) b = f; } return b; }
export const fightOn = () => !!PL.M;
/** The only one she can aim at. (Looks like a guest to hands.js: nothing of the street's is ever written on it.) */
export const palTarget = r => { const f = PL.M && friend(PL.M.uid); return f && f.d < Math.max(r, 3) ? { friend: true, guest: true, stunt: null, uid: f.uid, x: f.x, z: f.z } : null; };
/** What she may swing at a friend: nothing that's used up, thrown or fired. */
export const palWeapon = id => { const W = WEAPONS[id]; return W && W.charge && !W.launch && !W.throws && !W.jet && !W.trap && id !== "kugel" ? id : "hands"; };

function start(uid, id) { PL.M = { uid, id, t: 0, falls: 0, theirs: 0, last: -9 }; PL.out = PL.inc = null; PL.R.dukes = 3; snd("bell"); mine(say1(PALS.go)); tell("pals", { what: "start", uid }); }
export function stop(how, quiet = false) {
    const M = PL.M; if (!M) return; PL.M = null; PL.R.dukes = 0; if (!quiet) send("rkx", M.uid, M.id);
    if (ctx.foot && ctx.foot.active) { snd("bell"); mine(say1(how === "over" || how === "time" ? (M.falls > M.theirs ? PALS.lost : M.falls < M.theirs ? PALS.won : PALS.even) : PALS.stop)); }
    PL.cool.set(M.uid, now() + 6); tell("pals", { what: "stop", how });
}
/** ✋ beside a friend */
export function ask(uid) { if (!able() || PL.M || place()) return false; const id = 1 + Math.floor(Math.random() * 99998); PL.out = { uid, id, t: now() }; send("rka", uid, id); mine(say1(PALS.ask)); tell("pals", { what: "ask", uid }); return true; }
export function yes() { const q = PL.inc; if (!q || !able() || PL.M) return false; const why = place(); if (why) { PL.R.refuse(why); return false; } send("rky", q.uid, q.id); start(q.uid, q.id); return true; }
/** Her swing got there: it goes over as a question. */
export function blow(wid, power, S) { const M = PL.M; if (!M) return; M.n = (M.n | 0) + 1; send("rkh", M.uid, M.id, M.n, wid, Math.round(Math.min(0.5, power) * 100), Math.round(Math.sin(S.h) * 100), Math.round(Math.cos(S.h) * 100)); }

const int = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : null);
/** A blow somebody says she landed on ME. Every line of this is mine to check. → did it land */
function take(uid, a) {
    const M = PL.M; if (!M || M.uid !== uid || a[1] !== M.id || !able()) return false;
    const wid = typeof a[3] === "string" && palWeapon(a[3]) === a[3] ? a[3] : null, pw = int(a[4], 0, 50), dx = int(a[5], -100, 100), dz = int(a[6], -100, 100), f = friend(uid);
    if (!wid || pw == null || dx == null || dz == null || !f || f.d > 4.2 || now() - M.last < 0.35) return false;
    if (place()) { stop("place"); return false; }
    M.last = now(); const l = Math.hypot(dx, dz) || 1; if (!HER.hit({ dx: dx / l, dz: dz / l, W: WEAPONS[wid], power: PL.R.gentle() ? 0.2 : pw / 100, free: true })) return false;
    if (pw >= 30 && !PL.R.gentle()) { M.falls++; send("rkd", M.uid, M.id, M.falls); tell("pals", { what: "fell", n: M.falls }); if (M.falls >= PALS.falls) PL.over = 1.4; } return true;
}
on("party:bc", ({ p, k, a }) => {
    if (!p || !Array.isArray(a) || !/^rk[ayxhd]$/.test(k) || !P() || !P().active) return; const uid = p.uid, forMe = a[0] === P().uid, id = int(a[1], 1, 99999); if (uid === P().uid || id == null) return;
    if (k === "rkh") { const f = friend(uid), W = WEAPONS[palWeapon(a[3])]; if (f && f.d < 40 && PL.wanted() && ctx.G && ctx.G.mode !== "dina") { try { f.p.act(W.how === "swing" ? "swing" : W.how === "swat" ? "swat" : "give"); } catch (e) { /* a body without gestures */ } } if (forMe) take(uid, a); return; }
    if (!forMe) return;
    if (k === "rka") { if (!able() || PL.M || (PL.cool.get(uid) || 0) > now()) return; const f = friend(uid); if (!f || f.d > 8) return; PL.cool.set(uid, now() + PALS.again); PL.inc = { uid, id, t: now() }; say(f.p.obj, say1(PALS.ask), 4); tell("pals", { what: "asked", uid }); }          // (off, busy, far: silence. The same one again: not for a while)
    else if (k === "rky") { const o = PL.out; if (!o || o.uid !== uid || o.id !== id || now() - o.t > PALS.wait + 3 || PL.M) return; const f = able() && friend(uid); if (!f || f.d > 12 || place()) { PL.out = null; send("rkx", uid, id); return; } start(uid, id); }
    else if (k === "rkx") { if (PL.M && PL.M.uid === uid && PL.M.id === id) stop("they", true); else if (PL.inc && PL.inc.uid === uid) PL.inc = null; }
    else if (k === "rkd") { const M = PL.M, n = int(a[2], 1, 9); if (M && M.uid === uid && M.id === id && n != null && n > M.theirs) { M.theirs = n; const f = friend(uid); if (f) impact(f.x, 1.25, f.z, WEAPONS.hands, 0.5, true); } }
});
// ✋ one spot: ask her · yes · enough
let near = null;
export const palSpot = {
    r: 2.4, short: "🥊",
    pos() { near = null; if (!able() || ctx.dialogOpen) return null; const me = ctx.foot.pos; if (PL.M) return { x: me.x, z: me.z }; near = PL.inc ? friend(PL.inc.uid) : PL.out ? null : nearest(1.6);          // (nose to nose; a step back it's partners' KEEP WATCH, as ever)
         if (near && !PL.inc && (PL.cool.get("me:" + near.uid) || 0) > now()) near = null; return near && near.d < 6 ? (PL.inc ? { x: me.x, z: me.z } : { x: me.x + (near.x - me.x) * 0.3, z: me.z + (near.z - me.z) * 0.3 }) : null; },
    label: () => (PL.M ? PALS.enough : PL.inc ? PALS.yes : PALS.up).replace("{n}", (() => { try { return P().displayName(PL.inc ? PL.inc.uid : near.uid); } catch (e) { return "them"; } })()),
    act() { if (PL.M) stop("me"); else if (PL.inc) yes(); else if (near) { PL.cool.set("me:" + near.uid, now() + PALS.wait); ask(near.uid); } },
};
export function tickPals(dt) {
    if (PL.inc && now() - PL.inc.t > PALS.wait) PL.inc = null; if (PL.out && now() - PL.out.t > PALS.wait + 3) PL.out = null;
    const M = PL.M; if (!M) { PL.over = 0; return; } M.t += dt; PL.R.dukes = Math.max(PL.R.dukes, 0.5);
    if (PL.over > 0 && (PL.over -= dt) <= 0) { stop("over"); return; } if (M.theirs >= PALS.falls && !PL.over) PL.over = 1.4;
    if (!able()) { stop("gone"); return; } if (M.t > PALS.secs) { stop("time"); return; }
    if ((PL.chk -= dt) <= 0) { PL.chk = 0.5; const f = friend(M.uid); M.lost = f && f.d < 14 ? 0 : (M.lost || 0) + 1; if (M.lost > 5) stop("far"); else if (place()) stop("place"); }
}
/** Off foot, out of town, a new run: it ends whatever is on. */
export function clearPals() { if (PL.M) stop("gone"); PL.inc = PL.out = null; }
