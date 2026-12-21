// features/hotel/gates.js — 🗝️ THE HOTEL'S DOORS ARE PEOPLE (ci/freedom, golden rule 14). Three places the TKA used to say no
// with a sign now say it with a person, and each has a way round that can go wrong (numbers: data.js › GATES):
//   • LOU AT THE JET'S AIR STAIRS, after dark (index.js › board): the first ✋ is his question ("Got a room key?") — never a
//     cost. Then, for GATES.window s, the same ✋ TIPS him (a cost; some nights the manager's watching and he won't), and a
//     second ✋ beside the stairs SLIPS UP while his back is turned: caught → walked down in front of the guests, a react mark,
//     and Lou knows her face for the rest of the day (no tip, no sneak). The odds of being caught grow with every sneak.
//   • BERNIE AT THE POOL LIFT (tubes.js › wingHots): "Room key, please." → never mind (first) · bluff a room number (worse odds
//     each time lately) · slip him a tenner. A failed bluff → he walks her back down the tube to the lobby, and the lift is
//     shut to her for the day (a person who remembers, not a lock in the code).
//   • A GUEST'S DOOR (tubes.js › wingHots): Doris's line first; then for GATES.window s the ✋ TRIES THE LOCK — security may
//     walk past (TRESPASSING, walked out to the lobby) or it clicks: a stranger's room, nothing to take — but a quiet place
//     to cool off if the cops are after her (perks' hideout).
// Shabbos / Yom Tov: just the person's plain line (no tips, no bluffs, no locks). Never coins out of any of it. Her room key
// (a real stay) skips all three.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { dayKey } from "../shops/kit.js";
import { holyNow } from "../storefronts/hours.js";
import { GATES } from "./data.js";

const S = store("hotelGates", { sneaks: 0, bluffs: 0, locks: 0, day: "", louBar: "", liftBar: "" });
/** Live state + test knobs: force = { tip, sneak, bluff, lock } (true/false = the outcome) · log of what happened. */
export const GT = { lou: 0, lock: 0, force: {}, log: [] };
const pick = a => (Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a);
const now = () => ctx.time || 0;
const stayNow = () => !!(ctx.hotel && ctx.hotel.stay && ctx.hotel.stay());
const forced = (k, p) => (GT.force[k] != null ? !!GT.force[k] : Math.random() < p);
function calm() {
    const k = dayKey();
    if (S.day && S.day !== k) { S.sneaks = Math.max(0, S.sneaks - GATES.calm); S.bluffs = Math.max(0, S.bluffs - GATES.calm); S.locks = Math.max(0, S.locks - GATES.calm); }
    S.day = k;
}
const note = (ev, extra) => { GT.log.push(Object.assign({ ev }, extra || {})); if (GT.log.length > 40) GT.log.shift(); emit("hotel:gate", Object.assign({ ev }, extra || {})); };
function mark(kind, group) { try { if (ctx.react && ctx.react.did) ctx.react.did(kind, { sneaky: 1 }, [], group || "hotel"); } catch (e) { /* no react */ } }

// ── ✈️ Lou at the stairs ──
const louSays = (stairs, text) => { try { if (ctx.foot && ctx.foot.say) ctx.foot.say(new THREE.Vector3(stairs.x, 2.6, stairs.z), text, 3.6, { own: true }); } catch (e) { /* */ } };
const herSays = text => { try { if (ctx.foot && ctx.foot.say) ctx.foot.say(ctx.foot.obj, text, 2.8); } catch (e) { /* */ } };
export const louBarred = () => S.louBar === dayKey();
const louLive = () => now() < GT.lou;
/** The sneak's odds of being caught now. */
export function sneakOdds() { calm(); const L = GATES.lou; return Math.max(L.min, Math.min(L.max, L.caught + L.more * S.sneaks)); }
/** Lou takes a tip tonight? (stable for the day) */
export function louSoft() { if (GT.force.tip != null) return !!GT.force.tip; let h = 7; for (const c of "lou|" + dayKey()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000 < GATES.lou.soft; }

/** ✋ at the stairs after dark with no room. → true = she boards (the caller does it), false = she stays down. */
export function louStairs(stairs) {
    const L = GATES.lou;
    if (holyNow()) { louSays(stairs, L.holy); note("lou:holy"); return false; }
    if (louBarred()) { louSays(stairs, L.barred); note("lou:barred"); return false; }
    if (!louLive()) { GT.lou = now() + GATES.window; louSays(stairs, pick(L.ask)); note("lou:ask"); return false; }
    // the second ✋: the tip
    GT.lou = 0;
    if (!louSoft()) { louSays(stairs, L.tipNo); note("lou:tipNo"); return false; }
    if (!(wallet.coins >= L.tip) || !wallet.spend(L.tip)) { louSays(stairs, L.broke); note("lou:broke"); return false; }
    louSays(stairs, pick(L.tipOk)); note("lou:tip", { n: L.tip });
    emit("stat", { id: "hotelTips", n: 1 });
    return true;
}
/** The stairs ✋'s label after dark with no room ("" = the usual line). */
export function louLabel() {
    if (holyNow() || louBarred() || !louLive()) return "";
    return GATES.lou.label.tip(GATES.lou.tip);
}
/** Is the sneak ✋ there? (after dark, no room, not Shabbos, Lou doesn't know her yet) */
export const sneakable = () => !holyNow() && !louBarred() && !stayNow();
/** ✋ SLIP UP THE STAIRS. → true = she's up (the caller boards), false = walked down. */
export function louSneak(stairs) {
    const p = sneakOdds();
    S.sneaks++; saveSoon();
    const seen = forced("sneak", p);
    if (!seen) { note("lou:sneak", { ok: true }); herSays(GATES.lou.sneakOk); return true; }
    S.louBar = dayKey(); saveSoon();
    GT.lou = 0;
    louSays(stairs, pick(GATES.lou.busted));
    setTimeout(() => { try { if (ctx.foot && ctx.foot.say && ctx.foot.obj) ctx.foot.say(new THREE.Vector3(stairs.x + 2.4, 2.2, stairs.z + 1.5), pick(GATES.lou.crowd), 2.8, { own: true }); } catch (e) { /* */ } }, 900);
    mark("hotelSneak", "hotel");
    emit("stat", { id: "hotelWalkedOut", n: 1 });
    note("lou:caught", { odds: p });
    return false;
}

// ── 🛗 Bernie at the pool lift (an interiors room: rt.choose) ──
export const liftBarred = () => S.liftBar === dayKey();
export function bluffOdds() { calm(); const B = GATES.lift; return Math.max(B.min, B.ok - B.more * S.bluffs); }
const BO = () => ({ emoji: GATES.lift.emoji, color: GATES.lift.color });
/** ✋ the pool lift with no room. goPool(rt) rides up; back(rt) = walked back to the lobby. → Promise<boolean> (up?) */
export async function liftGate(rt, { goPool, back }) {
    const B = GATES.lift;
    if (holyNow()) { await rt.say(B.name, B.holy, BO()); note("lift:holy"); return false; }
    if (liftBarred()) { await rt.say(B.name, B.barred, BO()); note("lift:barred"); return false; }
    const i = await rt.choose(B.name, B.ask, [B.opts.no, B.opts.bluff, B.opts.tip(B.tip)], BO());
    if (rt.disposed || !(i === 1 || i === 2)) { note("lift:no"); return false; }
    if (i === 2) {
        if (!(wallet.coins >= B.tip) || !rt.pay(B.tip)) { await rt.say(B.name, B.broke, BO()); note("lift:broke"); return false; }
        await rt.say(B.name, B.tipOk, BO()); note("lift:tip", { n: B.tip });
        emit("stat", { id: "hotelTips", n: 1 });
        return !!goPool(rt);
    }
    const p = bluffOdds();
    S.bluffs++; saveSoon();
    if (forced("bluff", p)) { await rt.say(B.name, pick(B.bluffOk), BO()); note("lift:bluff", { ok: true }); return !!goPool(rt); }
    await rt.say(B.name, pick(B.bluffNo), BO());
    if (rt.disposed) return false;
    S.liftBar = dayKey(); saveSoon();
    mark("hotelBluff", "hotel");
    note("lift:caught", { odds: p });
    back(rt);
    rt.bubble(pick(B.walked), rt.lulu.obj, 3);
    return false;
}

// ── 🔓 a guest's door ──
const lockLive = () => now() < GT.lock;
export function lockOdds() { calm(); const K = GATES.lock; return Math.min(K.max, K.caught + K.more * S.locks); }
/** The door's label ("" = the usual line). */
export const lockLabel = () => (!holyNow() && lockLive() ? GATES.lock.try : "");
/** ✋ the locked door with no room. line = the old line (Doris). back(rt) = walked out to the lobby. */
export function lockGate(rt, { line, back }) {
    const K = GATES.lock;
    if (holyNow() || !lockLive()) { rt.bubble(line, rt.lulu.obj, 2.6); if (!holyNow()) GT.lock = now() + GATES.window; note("lock:line"); return false; }
    GT.lock = 0;
    const p = lockOdds();
    S.locks++; saveSoon();
    rt.bubble(pick(K.jiggle), rt.lulu.obj, 1.6);
    const seen = forced("lock", p);
    rt.timers.push({ once: true, t: 1.3, gate: false, fn: () => {
        if (rt.disposed) return;
        if (!seen) {
            const hot = !!(ctx.law && ((ctx.law.wanted | 0) > 0 || ctx.law.chasing));
            rt.bubble(hot ? K.hide : K.ok, rt.lulu.obj, 3.2);
            if (hot) try { if (ctx.perks && ctx.perks.hideout) ctx.perks.hideout(true, rt); } catch (e) { /* */ }
            note("lock:open", { hot });
            return;
        }
        rt.bubble(pick(K.busted), rt.lulu.obj, 3);
        try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([K.charge]); } catch (e) { /* no law */ }
        mark("hotelLock", "hotel");
        note("lock:caught", { odds: p });
        rt.timers.push({ once: true, t: 1.6, gate: false, fn: () => { if (!rt.disposed) back(rt); } });
    } });
    return true;
}
export const GATES_DEBUG = { S, GT, sneakOdds, bluffOdds, lockOdds, louSoft, louBarred, liftBarred };
