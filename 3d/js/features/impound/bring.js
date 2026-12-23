// features/impound/bring.js — 🚛 "BRING IT TO ME" (ci/towhome). Once the release is paid with "Bring it to me" (the default
// at City Hall's window, 📞 Contacts and the 📱 Map), she never has to find the lot: TOW.eta s later — counted only while
// she's on foot out in the world — Tuvia's truck brings THAT car to where she stands (tow.js stages it on the repairs
// engine, the same scene for anyone nearby): a free stretch of kerb near her in a town, the shoulder beside her on the
// highway, the lot beside her at a rest area. Inside a building it waits: when she walks out, the truck is already at the
// kerb and the car is coming down. At the record's `until` the car is a real parked car of hers there (ctx.cars.leaveAt —
// legal, today) with ✋ GET IN. The order is saved (a reload: the truck still comes); collecting it at the gate instead
// (she walked there anyway) cancels it. Without the repairs engine the car is simply set down beside her.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { TOW } from "./data.js";
import { MINE, SHOW, shareAt, truckAt } from "./tow.js";

/** Per page: the live delivery's record key, when the countdown started. */
export const BRG = { key: null, due: null, away: false, log: [] };
const lg = (ev, d = {}) => { BRG.log.push(Object.assign({ ev, t: +(ctx.time || 0).toFixed(2) }, d)); if (BRG.log.length > 30) BRG.log.shift(); emit("impound:" + ev, d); };
const repairsOn = () => !!(ctx.repairs && ctx.repairs.note && ctx.enabled("repairs"));
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
/** Out in the world on foot, nothing on screen: where the truck can find her. */
export function reachable() {
    return ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active) && ctx.foot.phase === "walk" && !ctx.dialogOpen && !(ctx.foot.walkingIn);
}

/** Nothing standing where the car goes down or where the truck parks in front of it (her own car, traffic, her other cars). */
function clear(at) {
    const { x: tx, z: tz } = truckAt(at, at.dbl), F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F;
    const pts = (ctx.traffic ? ctx.traffic.cars : []).filter(c => !(c.speed > 1)).map(c => [c.x, c.z]);      // (who's driving will be gone by then)
    if (F && F.car && F.car.stub) pts.push([F.car.stub.x, F.car.stub.z]);
    try { for (const p of ctx.cars.props()) pts.push([p.x, p.z]); } catch (e) { /* no cars */ }
    return !pts.some(([x, z]) => Math.hypot(x - at.x, z - at.z) < 5.2 || Math.hypot(x - tx, z - tz) < 6.2);
}
/** Where the car goes down near her: { x, z, h } (the car's spot; the truck parks TOW.gap in front of it). */
export function dropSpot() {
    const me = herPos();
    if (!me || !ctx.world) return null;
    if (ctx.town && ctx.town.active && ctx.town.curbSpot) {
        // a free stretch of kerb, long enough for the truck + the car (its middle → the car sits behind it)
        // (the kerb finder doesn't count her own parked car / her other cars as taken: a few tries, the first clear one)
        // (Lakewood's kerbs are full: the next 20 m were 115 m away, and she never saw him come. A gap for ONE car is nearly always near:
        //  then he double-parks beside it, like everybody there, and swings the car in; on Route 9, where nobody parks, at the edge of the road — ci/polish-home)
        for (const [maxD, dbl] of [[TOW.kerb[1], 0], [TOW.kerb[1], 1], [60, 0], [60, 1], [120, 0], [120, 1]]) for (let i = 0; i < 6; i++) {
            const k = ctx.town.curbSpot({ near: me, minD: TOW.kerb[0], maxD, len: dbl ? 6.5 : 20, closest: true, edge: !!dbl }), b = dbl ? 0 : 3.2;
            if (!k) break;
            const at = { x: k.x - Math.sin(k.h) * b, z: k.z - Math.cos(k.h) * b, h: k.h }; if (dbl) at.dbl = 1;
            if (clear(at)) return at;
        }
    }
    const rd = ctx.world.road;
    if (!rd) return null;
    // (her own lap metre on foot — the car's can be a lap off: the highway's copies are 16 km apart)
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, hint = ctx.foot && ctx.foot.active && F && Number.isFinite(F.s) ? F.s : ctx.car ? ctx.car.s : 0;
    const n = rd.nearest(me.x, me.z, hint, {});
    if (!(ctx.town && ctx.town.active) && Math.abs(n.d) < 14) {
        // the highway: the shoulder on her side, just behind her, facing that side's traffic
        const side = Math.sign(n.d) || 1, p = rd.point(n.s - side * 3, side * 8.4, {});
        return { x: p.x, z: p.z, h: side > 0 ? p.h : p.h + Math.PI };
    }
    // a lot off the road (a rest area, a yard, JFK) / a town with no free kerb: beside her, lined up with the road
    const h = (rd.point(n.s, n.d, {}).h) || 0;
    return { x: me.x + Math.cos(h) * 3.2, z: me.z - Math.sin(h) * 3.2, h };
}

/** Start the truck for car `key` now (waiting: it's been waiting at the door — it's already parked). → the record | null */
export function stage(key, waiting = false) {
    const at = dropSpot();
    if (!at) return null;
    if (!repairsOn()) { land({ data: { skin: key }, at, key: null }); return { at }; }
    const t = ctx.repairs.now(), since = t - (waiting ? 9000 : 2000);
    const rec = { kind: "towbring", key: `towbring:${key}:${Math.round(t).toString(36)}`, since, until: since + TOW.dur * 1000, at: shareAt(at), data: at.dbl ? { skin: key, dbl: 1 } : { skin: key } };
    MINE.add(rec.key); SHOW.add(rec.key);
    const r = ctx.repairs.note(rec);
    if (!r) { MINE.delete(rec.key); land({ data: { skin: key }, at, key: null }); return { at }; }
    BRG.key = rec.key;
    lg("bring", { key, waiting, x: +at.x.toFixed(1), z: +at.z.toFixed(1) });
    return r;
}

/** The car is down: a real parked car of hers right there (the impound's bookkeeping: hooks.done). */
let HOOKS = null;
export function land(r) {
    const k = r.data && r.data.skin;
    if (!k || !ctx.cars || !ctx.cars.leaveAt) return false;
    const P = r.key && ctx.repairs ? ctx.repairs.where(r, {}) : r.at;      // (this screen's world spot of the record)
    ctx.cars.leaveAt(k, { kind: "left", legal: true, x: P.x, z: P.z, h: P.h });
    if (r.key) MINE.delete(r.key);
    BRG.key = null; BRG.due = null; BRG.away = false;
    lg("delivered", { key: k });
    if (HOOKS && HOOKS.done) HOOKS.done(k);
    return true;
}

/** Every 0.25 s (index.js): the order → the truck, when she can be found. order = the car's key | null. */
export function bringTick(order, hooks) {
    HOOKS = hooks;
    if (!order) { BRG.due = null; BRG.away = false; return; }
    if (BRG.key) {
        const r = ctx.repairs && ctx.repairs.get(BRG.key);
        if (r && !r.fixed) {
            // on its way — but she's gone far from where it's heading before it got there (she drove off, a ramp, a
            // building in another part of town): it comes to where she is NOW instead
            const ph = ctx.repairs.phaseOf(r), me = herPos(), P = ctx.repairs.where(r, {});
            if (!((ph === "broken" || ph === "arrive") && reachable() && me && Math.hypot(P.x - me.x, P.z - me.z) > TOW.lost)) return;
            lg("reroute", { key: order });
            cancelBring();
            stage(order, false);
            return;
        }
        BRG.key = null;                                   // (gone — a reload of the run — or done: stage it again if still owed)
    }
    // (inside a building when it's due: it waits at the door — parked, the car coming down as she walks out)
    if (!reachable()) { if (BRG.due != null && ctx.time >= BRG.due && ctx.state === "interior") BRG.away = true; return; }
    if (BRG.due == null) BRG.due = ctx.time + TOW.eta;
    if (ctx.time < BRG.due) return;
    stage(order, BRG.away);
}
/** Cancel a delivery (she collected it at the gate after all). */
export function cancelBring() {
    if (BRG.key && ctx.repairs) { try { ctx.repairs.clear(BRG.key); } catch (e) { /* gone */ } MINE.delete(BRG.key); }
    BRG.key = null; BRG.due = null; BRG.away = false;
    saveSoon();
}
