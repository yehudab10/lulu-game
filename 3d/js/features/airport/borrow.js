// features/airport — 🚗 JFK'S CARS DRIVE LIKE ANY OTHER CARS (ci/jfkcars; the owner, 2026-11-29: "jfk cars should be
// drivable just as any other cars"). Nothing here is a copy of a town's car code — it hands the airport's vehicles to
// the SAME code paths the towns use:
//   • the LOT's parked cars (merged decor, build.js) — she walks up → the car lifts out of the merge (its own tag:
//     town/kit.js hideTagged) and joins foot's parked cars (ctx.foot.addParked): ✋ 🚗 HOTWIRE CAR, the same minigame,
//     alarm and law consequences (foot's finalizeBorrow / hotwireFail); taken → its colliders off, gone for the visit.
//   • the KERB's taxis + shuttles (instanced, life.js's loop): one standing still beside her is handed to the traffic as
//     a real car (kinds airport_taxi / airport_shuttle, free-placed + held, `data.jackParked`) → streets' ✋ 🚗 CARJACK
//     (its door, the yanked driver, crime()); back on the loop when she walks away, gone once jacked. A moving one:
//     ✋ 🚕 HAIL — it pulls up beside her and she hops in (foot's hail beat, ctx.foot.hopInto; the same odds as a
//     town's cars — a shuttle always stops).
//   • AIRPORT SECURITY sees it like a town patrol would: a theft within SEE.door m of a terminal door, SEE.booth m of the
//     lot's booth, or SEE.segal m of Officer Segal on his Segway → ctx.law.startChase (then security.js does the rest:
//     Segal + Rex slow a wanted Lulu at the kerb). Highway cops see it the usual way (law's copSees).
// What she drives away in is just a car (foot's drive / hopIn): the airport's roads + on-ramp, fuel, care, ctx.cars.
// Nothing pays coins; the JFK taxi JOB (stage3-taxi.js) is her own car's fixed fares, untouched.
// 🌍 Multiplayer (golden rule 11): a LOT car she drives away is gone for everyone at JFK — one reliable event ("jfklot",
// the seeded lot's index). A kerb taxi / shuttle she takes: online the kerb runs on the world clock (kerbclock.js — the
// same vehicle i on every screen), so one reliable event ("jfkveh") takes it off everyone's kerb; offline it's her own.
import { ctx, on, emit, pick } from "../../core/ctx.js";
import { models, cloneWithColors } from "../../models.js";
import { registerKind, kindSpec } from "../../traffic.js";
import { hideTagged } from "../town/kit.js";
import * as LY from "./layout.js";
import * as L from "./lines.js";
import { luluSays, sayOver } from "./life.js";

export const BORROW = {
    tick: 0.2,          // s between the lot / kerb scans
    near: 10, far: 24,  // m: a lot car lifts out of the merge within `near`, settles back past `far` (town/parked.js's numbers)
    vehNear: 9, vehFar: 18, vehMax: 2,   // m: a standing kerb vehicle becomes a real traffic car within vehNear (the nearest vehMax)
    hailR: 11, hailLat: 4.8,             // ✋ HAIL reach (foot's hail: 4.8 m across, ahead of the car)
    hailOdds: 0.42,                      // foot's town odds (ctx.foot.force.hail decides in tests)
    pendingT: 6,                         // s after a lot car drives off that security may still have seen it
    memMins: 20,                         // min a taken JFK vehicle stays gone for everyone (a room note: ≤ 30)
    driveIn: 11, arriveT: 5, seeArrive: 260,   // its way back: a car drives into the lot space from 11 m out over 5 s (seen ≤ 260 m)
    backFrom: 70,                        // m behind its place a replacement taxi / shuttle pulls round from
};
/** What airport security sees (m): the terminal doors, the lot's booth, Officer Segal when he's out. */
export const SEE = { door: 40, booth: 28, segal: 45 };
const SHELL = { town_minivan_lod: "town_minivan", town_mw_sedan_lod: "sedan" };
const KIND = { taxi: "airport_taxi", shuttle: "airport_shuttle" };

// the kerb vehicles as traffic kinds (a pooled clone each; the shuttle in its stripe) + streets' table of rides
registerKind(KIND.taxi, { len: 4.8, halfW: 0.95, circles: [1.3, -1.3], r: 1.05, mass: 1.2, model: "airport_taxi" });
registerKind(KIND.shuttle, { len: 9.3, halfW: 1.25, circles: [-3.1, -1.05, 1.05, 3.1], r: 1.3, mass: 5, model: "airport_shuttle", colors: { Stripe: "#1E5AA8" } });
on("boot", () => {
    const R = ctx.streets && ctx.streets.rides;
    if (R && !R[KIND.taxi]) R[KIND.taxi] = { model: "airport_taxi", label: "🚕 STEAL THE TAXI", vtype: "car", feel: "plain", half: 0.95, fwd: 0.1, len: 1.05, y: [0.45, 1.05], paint: "TaxiYellow",
        handling: { top: 1.05, acc: 1.0, grip: 1.0, brake: 1.0 } };
    if (R && !R[KIND.shuttle]) R[KIND.shuttle] = { model: "airport_shuttle", label: "🚌 STEAL THE SHUTTLE", vtype: "bus", feel: "heavy", half: 1.27, fwd: 3.4, len: 1.0, y: [0.5, 2.4], paint: "Paint",
        handling: { top: 0.7, acc: 0.5, grip: 0.8, brake: 0.6 } };
    const CAM = ctx.streets && ctx.streets.cams;
    if (CAM && !CAM.airport_shuttle) CAM.airport_shuttle = { d: 4.2, h: 1.9 };
});

const onFoot = () => !!(ctx.foot && ctx.foot.active && ctx.foot.pos && ctx.state === "footRun");
const isLow = () => !!(ctx.gfx && ctx.gfx.tier === "low");

/** The airport's borrowing, for airport state S (index.js). → { tick(dt), reset(), hailSpot, sees(x, z), stats } */
export function makeBorrow(S, sec) {
    const B = { G: null, group: null, veh: null, t: 0, lifted: new Set(), stand: new Map(), pending: null, hail: null,
        stats: { lifts: 0, taken: 0, standIns: 0, jacked: 0, hailed: 0, seen: 0, notes: 0, restored: 0 }, arriving: [] };

    // ── airport security as a witness ──
    const _p = {};
    B.sees = (x, z) => {
        const G = S.G;
        if (!G) return null;
        const q = G.F.local(x, z, _p);
        for (const f of LY.DOORS) if (Math.hypot(q.f - f, q.r - LY.TERM.r0) < SEE.door) return "door";
        if (Math.hypot(q.f - (-LY.LOT.f1 + 4), q.r - (LY.AISLE.r + 6.4)) < SEE.booth) return "booth";
        const g = sec && sec.guard && sec.guard.obj;
        if (g && Math.hypot(g.position.x - x, g.position.z - z) < SEE.segal) return "segal";
        return null;
    };
    function seenBySecurity(charge, x, z) {
        const law = ctx.law;
        if (!law || !law.startChase || law.chasing) return false;
        const who = B.sees(x, z);
        if (!who) return false;
        try { law.startChase(charge, { msg: L.BORROW.seen, at: { x, z } }); } catch (e) { console.error("[airport] seen", e); return false; }
        B.stats.seen++;
        emit("airport:seen", { charge, by: who });
        return true;
    }

    // ── the lot's parked cars ──
    function liftLot(c) {
        if (c.live) return c.live;
        const tpl = models[c.key];
        if (!tpl || !c.tag || !c.tag.parts || !S.group) return null;
        hideTagged(c.tag, true);
        const p = S.G.F.world(c.f, c.r, {}), h = S.G.F.yaw(0, c.face);
        const obj = cloneWithColors(tpl, { Paint: c.color, Body: c.color });
        obj.position.set(p.x, 0, p.z); obj.rotation.y = h;
        obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        S.group.add(obj);
        c.live = { obj, x: p.x, z: p.z, h };
        B.lifted.add(c); B.stats.lifts++;
        return c.live;
    }
    function settleLot(c) {
        if (!c.live || c.fp) return;
        if (c.live.obj.parent) c.live.obj.parent.remove(c.live.obj);
        if (!c.gone) hideTagged(c.tag, false);
        c.live = null; B.lifted.delete(c);
    }
    function footPc(c) {
        const lv = c.live;
        return {
            vtype: "car", key: SHELL[c.key] || "sedan", colors: { Paint: c.color }, obj: lv.obj, x: lv.x, z: lv.z, h: lv.h, circles: [1.2, -1.2], r: 1.0,
            ext: {
                taken: () => {            // she drove off in it: gone from the lot for the rest of the visit
                    c.gone = true; c.fp = null; c.rm = null;
                    for (const k of c.cols || []) { k.gone = true; k.off = true; }
                    if (lv.obj.parent) lv.obj.parent.remove(lv.obj);
                    c.live = null; B.lifted.delete(c);
                    B.stats.taken++;
                    shareLot(c);
                    B.pending = { x: lv.x, z: lv.z, t: ctx.time, charge: "GRAND THEFT AUTO" };
                    emit("airport:borrow", { kind: "lot", how: "hotwire", key: c.key });
                    if (Math.random() < 0.5) setTimeout(() => luluSays(pick(L.BORROW.lulu.lot), 2.6), 1400);
                },
                drop: () => { c.fp = null; c.rm = null; },
            },
        };
    }
    // ── 🌍 TAKEN = GONE FOR EVERYONE AT JFK, FOR A WHILE (golden rule 11 (d); the coordinator 2026-11-29): a lot car / kerb taxi
    //    / shuttle she drives away is a ROOM NOTE (ctx.roomMemory, room "jfk:<exit metre>", key l<i> / t<i> / s<i>; one message
    //    each): everyone at JFK now AND whoever arrives later sees it gone; when the note ends (BORROW.memMins), it comes back
    //    VISIBLY — a car in that paint drives into the lot space, a replacement taxi / shuttle pulls round onto the kerb —
    //    never a silent reset. The lot is seeded (car i is the same everywhere); a kerb vehicle's index only means the same
    //    taxi where the kerb runs on the world clock (life.js › V.isShared), so another player's t/s note applies only there.
    //    (No roomMemory — an older build: the one-time events of before, jfklot / jfkveh.) ──
    const RM = () => ctx.roomMemory && ctx.roomMemory.remember ? ctx.roomMemory : null;
    const room = () => "jfk:" + S.E;
    const keyOf = v => (v.kind === "taxi" ? "t" : "s") + v.i;
    function shareLot(c) {
        const i = S.G ? S.G.cars.indexOf(c) : -1;
        if (i < 0) return;
        const M = RM();
        if (M) { try { M.remember(room(), "l" + i, { g: 1 }, { mins: BORROW.memMins }); B.stats.notes++; } catch (e) { console.error("[airport] note", e); } return; }
        if (ctx.mp && ctx.mp.event) try { ctx.mp.event("jfklot", { e: S.E, i }); } catch (e) { console.error("[airport] share", e); }
    }
    function shareVeh(v) {
        const V = S.veh, M = RM();
        if (M) { try { M.remember(room(), keyOf(v), { g: 1 }, { mins: BORROW.memMins }); B.stats.notes++; } catch (e) { console.error("[airport] note", e); } return; }
        if (!V || !V.isShared || !V.isShared() || !(ctx.mp && ctx.mp.event)) return;
        try { ctx.mp.event("jfkveh", { e: S.E, k: v.kind === "taxi" ? 0 : 1, i: v.i }); } catch (e) { console.error("[airport] share", e); }
    }
    /** Someone else drove lot car c away: off the lot here too (if she was right beside it, it's no longer hers to take). */
    function goneElsewhere(c) {
        if (c.gone) return;
        c.gone = true;
        for (const k of c.cols || []) { k.gone = true; k.off = true; }
        if (c.rm) c.rm();
        c.rm = null; c.fp = null;
        if (c.live) { if (c.live.obj.parent) c.live.obj.parent.remove(c.live.obj); c.live = null; B.lifted.delete(c); }
        if (c.tag && c.tag.parts) hideTagged(c.tag, true);
        B.stats.goneElsewhere = (B.stats.goneElsewhere || 0) + 1;
    }
    /** Someone else took kerb vehicle v (or a note says so on arrival): off this kerb. */
    function vehGone(v) {
        const V = S.veh;
        if (!V || !v || v.gone) return;
        const c = B.stand.get(v);
        if (c && c.data && c.data.streetsJack) return;          // (she's yanking that very driver out right now: hers wins here)
        if (c) { B.stand.delete(v); if (ctx.traffic && ctx.traffic.cars.includes(c)) ctx.traffic.remove(c); }
        if (B.hail && B.hail.v === v) { v.hold = null; B.hail = null; }
        V.hide(v, true);
        B.stats.goneElsewhere = (B.stats.goneElsewhere || 0) + 1;
    }
    /** A note's key → what it is: { lot: car } | { veh: v } | null (a kerb key only where the kerb is shared — or it's mine). */
    function target(key, mine) {
        if (!S.G || typeof key !== "string") return null;
        const n = +key.slice(1);
        if (!Number.isInteger(n) || n < 0) return null;
        if (key[0] === "l") return S.G.cars[n] ? { lot: S.G.cars[n] } : null;
        const V = S.veh, kind = key[0] === "t" ? "taxi" : key[0] === "s" ? "shuttle" : null;
        if (!kind || !V || !(mine || (V.isShared && V.isShared()))) return null;
        const v = V.cars.find(c => c.kind === kind && c.i === n);
        return v ? { veh: v } : null;
    }
    function applyNote(key, mine) {
        const t = target(key, mine);
        if (t && t.lot) goneElsewhere(t.lot);
        else if (t && t.veh) vehGone(t.veh);
    }
    // a note now (mine or another player's at JFK — a late one in my hello too)
    on("room:mem", e => {
        if (!e || !S.G || e.room !== room() || !e.data) return;
        const r = RM() && RM().recall(e.room, e.key);
        applyNote(e.key, !!(r && r.mine));
    });
    /** The airport (re)built / its kerb made: whatever the room remembers is gone here too. */
    function recallAll() {
        const M = RM();
        if (!M || !S.G) return;
        for (let i = 0; i < S.G.cars.length; i++) { const r = M.recall(room(), "l" + i); if (r) applyNote("l" + i, r.mine); }
        for (const v of S.veh ? S.veh.cars : []) { const r = M.recall(room(), keyOf(v)); if (r) applyNote(keyOf(v), r.mine); }
    }
    // the way back to normal, when a note ends (on every screen that has it)
    function restore(key) {
        const t = target(key, true);
        if (!t) return;
        if (t.lot) restoreLot(t.lot);
        else if (t.veh && t.veh.gone) {
            const v = t.veh, V = S.veh;
            v.gone = false;
            for (const cc of v.col) cc.away = false;
            // (a replacement pulls round from behind its place — on the clock's kerb it catches up, offline it drives on)
            if (V.isShared && V.isShared()) v.lag = BORROW.backFrom; else v.v -= BORROW.backFrom;
            V.show(v);
            B.stats.restored++;
            emit("airport:restore", { kind: v.kind, i: v.i });
        }
    }
    /** A car in that paint drives into lot space c (from its aisle, ~5 s), then it's part of the lot again. */
    function restoreLot(c) {
        if (!c.gone) return;
        c.gone = false;
        const low = isLow();
        for (const k of c.cols || []) { k.gone = false; k.off = !!(k.notLow && low); }
        B.stats.restored++;
        emit("airport:restore", { kind: "lot", i: S.G.cars.indexOf(c) });
        const me = (onFoot() && ctx.foot.pos) || (ctx.car && ctx.car.pos);
        const p = S.G.F.world(c.f, c.r, {});
        const tpl = models[c.key];
        if (!S.ready || !S.group || !tpl || !c.tag || !me || Math.hypot(p.x - me.x, p.z - me.z) > BORROW.seeArrive) {
            if (c.tag && c.tag.parts) hideTagged(c.tag, false);
            return;
        }
        const obj = cloneWithColors(tpl, { Paint: c.color, Body: c.color });
        obj.traverse(o => { if (o.isMesh) o.castShadow = false; });
        const h = S.G.F.yaw(0, c.face), from = S.G.F.world(c.f, c.r - c.face * BORROW.driveIn, {});
        obj.rotation.y = h; obj.position.set(from.x, 0, from.z);
        S.group.add(obj);
        B.arriving.push({ c, obj, from, to: p, t: 0 });
    }
    function tickArrive(dt) {
        for (let k = B.arriving.length - 1; k >= 0; k--) {
            const a = B.arriving[k];
            a.t += dt;
            const u = Math.min(1, a.t / BORROW.arriveT), e = 1 - (1 - u) * (1 - u);
            a.obj.position.set(a.from.x + (a.to.x - a.from.x) * e, 0, a.from.z + (a.to.z - a.from.z) * e);
            if (u < 1 && !a.c.gone) continue;
            if (a.obj.parent) a.obj.parent.remove(a.obj);
            if (!a.c.gone && a.c.tag && a.c.tag.parts) hideTagged(a.c.tag, false);
            B.arriving.splice(k, 1);
        }
    }
    function tickLot(me) {
        const G = S.G, low = isLow();
        if (me && ctx.foot.addParked) for (const c of G.cars) {
            if (c.gone || c.fp || (low && c.low === false)) continue;
            const lv = c.live || null, p = lv || G.F.world(c.f, c.r, _p);
            if (Math.abs(p.x - me.x) > BORROW.near || Math.abs(p.z - me.z) > BORROW.near) continue;
            if (!liftLot(c)) continue;
            c.fp = footPc(c);
            c.rm = ctx.foot.addParked(c.fp);
            if (!c.rm) c.fp = null;
        }
        const ph = ctx.foot && ctx.foot.phase;
        for (const c of [...B.lifted]) {
            const far = !me || !c.live || Math.hypot(c.live.x - me.x, c.live.z - me.z) > BORROW.far || (low && c.low === false);
            if (c.fp && far && ph !== "hotwire" && ph !== "approach") { if (c.rm) c.rm(); c.rm = null; c.fp = null; }
            if (!c.fp && far) settleLot(c);
        }
    }

    // ── the kerb's taxis + shuttles: a standing one beside her = a real traffic car (streets' carjack) ──
    function standIn(v) {
        const T = ctx.traffic, rd = ctx.world && ctx.world.road;
        if (!T || !rd || !models[kindSpec(KIND[v.kind]).model]) return null;
        const n = rd.nearest(v.x, v.z, ctx.car ? ctx.car.s : 0, {});
        const pose = { x: v.x, z: v.z, h: v.h };
        const hold = (dt, cc) => { cc.speed = 0; cc.x = pose.x; cc.z = pose.z; cc.h = pose.h; };
        const c = T.add(KIND[v.kind], n.s, n.d, n.d >= 0 ? 1 : -1, 0, { ai: hold, keep: true, noNearMiss: true, immune: true,
            data: { airportVeh: v.kind, jackParked: true, streetsHold: true } });
        c.free = true; c.x = pose.x; c.z = pose.z; c.h = pose.h;
        T.place(c, 0);
        S.veh.hide(v);
        B.stand.set(v, c); B.stats.standIns++;
        return c;
    }
    function giveBack(v, c) {
        B.stand.delete(v);
        if (c && ctx.traffic && ctx.traffic.cars.includes(c)) ctx.traffic.remove(c);
        if (S.veh && S.veh.cars.includes(v)) S.veh.show(v);
    }
    function tickKerb(me) {
        const V = S.veh;
        // the stand-ins: jacked → gone for the visit; walked away / back at the wheel → back on the loop
        for (const [v, c] of [...B.stand]) {
            const inT = ctx.traffic && ctx.traffic.cars.includes(c);
            if (!inT) {
                B.stand.delete(v);
                if (c.data && c.data.streetsJack) {
                    V.hide(v, true); B.stats.jacked++; shareVeh(v);
                    emit("airport:borrow", { kind: v.kind, how: "jack" });
                    if (Math.random() < 0.5) setTimeout(() => luluSays(pick(L.BORROW.lulu[v.kind]), 2.6), 1600);
                } else V.show(v);
                continue;
            }
            const busy = c.data && c.data.streetsJack;
            if (!busy && (!me || Math.hypot(c.x - me.x, c.z - me.z) > BORROW.vehFar)) giveBack(v, c);
        }
        if (!me) return;
        // the nearest standing ones (not knocked about, not lifted)
        const cand = [];
        for (const v of V.cars) {
            if (v.lifted || v.gone || v.hit || v.speed > 0.4 || v.x == null || v.hold != null) continue;      // (hold: she hailed it)
            const d = Math.hypot(v.x - me.x, v.z - me.z);
            if (d < BORROW.vehNear) cand.push([d, v]);
        }
        cand.sort((a, b) => a[0] - b[0]);
        for (const [, v] of cand) { if (B.stand.size >= BORROW.vehMax) break; standIn(v); }
    }

    // ── ✋ HAIL a moving one (foot's hail beat: it pulls up beside her, she hops in) ──
    let hailCand = null;
    const _h = {};
    function hailable(me) {
        const V = S.veh;
        if (!V || B.hail) return null;
        let best = null, bs = 1e9;
        for (const v of V.cars) {
            if (v.lifted || v.gone || v.hit || v.speed < 1 || v.x == null) continue;
            const fx = Math.sin(v.h), fz = Math.cos(v.h), dx = me.x - v.x, dz = me.z - v.z;
            const lon = dx * fx + dz * fz, lat = -dx * fz + dz * fx;       // (her, from the vehicle: ahead + to the side)
            if (Math.abs(lat) > BORROW.hailLat || lon < -3 || lon > 14) continue;
            const s = Math.hypot(lon, lat);
            if (s < bs) { bs = s; best = v; }
        }
        return best;
    }
    B.hailSpot = {
        r: BORROW.hailR, short: "HAIL",
        pos() {
            const me = onFoot() && S.ready ? ctx.foot.pos : null;
            hailCand = me ? hailable(me) : null;
            return hailCand ? { x: hailCand.x, z: hailCand.z } : null;
        },
        label: () => (hailCand ? (hailCand.kind === "taxi" ? "🚕 HAIL TAXI" : "🚌 HAIL SHUTTLE") : null),
        act() {
            const v = hailCand;
            if (!v) return;
            const forced = ctx.foot.force && ctx.foot.force.hail;
            const ok = v.kind === "shuttle" || (forced != null ? forced : Math.random() < BORROW.hailOdds);
            S.veh.anchor.position.set(v.x, v.kind === "taxi" ? 0 : 1.2, v.z);
            if (!ok) { sayOver(S.veh.anchor, pick(L.BORROW.hailNo.taxi), 2.2); v.snubT = ctx.time; return; }
            B.hail = { v, t: 0 };
            sayOver(S.veh.anchor, pick(L.BORROW.hailYes[v.kind]), 2.6);
        },
    };
    function tickHail(dt, me) {
        const bo = B.boarding;
        if (bo && (bo.v.gone || ctx.time - bo.t > 5)) { if (!bo.v.gone) bo.v.hold = null; B.boarding = null; }
        const h = B.hail;
        if (!h) return;
        const v = h.v;
        h.t += dt;
        if (!me || v.gone || v.lifted || v.hit || h.t > 8) { v.hold = null; B.hail = null; return; }
        // brake to stand beside her (life.js reads v.hold: the most it may go)
        const fx = Math.sin(v.h), fz = Math.cos(v.h), lon = (me.x - v.x) * fx + (me.z - v.z) * fz;
        v.hold = Math.max(0, lon * 0.9);
        if (v.speed > 0.3) return;
        v.hold = 0; B.hail = null; B.boarding = { v, t: ctx.time };      // (it waits while she hops in)
        const R = ctx.streets && ctx.streets.rides && ctx.streets.rides[KIND[v.kind]];
        const colors = v.kind === "shuttle" ? { Paint: "#F5F5F5", Stripe: "#1E5AA8" } : null;
        const ride = { vtype: R ? R.vtype : "car", key: R ? R.model : "sedan", colors, x: v.x, z: v.z, h: v.h, how: "hail", handling: R ? R.handling : null };
        ctx.foot.hopInto(ride, {
            before: () => { if (S.veh && S.veh.cars.includes(v)) { S.veh.hide(v, true); shareVeh(v); } },
            after: () => {
                B.stats.hailed++;
                if (ctx.law && ctx.law.changeLook && !ctx.law.chasing) { try { ctx.law.changeLook("car"); } catch (e) { console.error(e); } }   // (a stranger's ride: not what they're looking for)
                emit("airport:borrow", { kind: v.kind, how: "hail" });
                setTimeout(() => luluSays(pick(L.BORROW.lulu[v.kind]), 2.6), 900);
            },
        });
    }

    // ── per frame (index.js tick, once the airport stands) ──
    B.reset = () => {
        for (const [v, c] of [...B.stand]) giveBack(v, c);
        B.stand.clear();
        for (const c of [...B.lifted]) { if (c.rm) c.rm(); c.rm = null; c.fp = null; if (c.live && c.live.obj.parent) c.live.obj.parent.remove(c.live.obj); c.live = null; }
        B.lifted.clear();
        if (B.hail) { B.hail.v.hold = null; B.hail = null; }
        if (B.boarding) { B.boarding.v.hold = null; B.boarding = null; }
        for (const a of B.arriving) { if (a.obj.parent) a.obj.parent.remove(a.obj); if (!a.c.gone && a.c.tag && a.c.tag.parts) hideTagged(a.c.tag, false); }
        B.arriving.length = 0;
        B.pending = null; B.G = null; B.group = null; B.veh = null;
    };
    B.tick = dt => {
        const G = S.G;
        if (!G || !S.ready || !S.group) { if (B.G || B.stand.size || B.lifted.size) B.reset(); return; }
        // a new plan / build / loop: start clean (a car she took stays gone while the plan stands — its tag re-hidden)
        if (B.G !== G || B.group !== S.group || B.veh !== S.veh) {
            B.reset();
            const fresh = B.room !== S.E;
            B.G = G; B.group = S.group; B.veh = S.veh;
            // (gone while the plan stands — hers, or another player's at JFK: hidden in this build too)
            for (const c of G.cars) if (c.gone && c.tag) hideTagged(c.tag, true);
            // …and whatever the room remembers (a late arrival); its way back when a note ends
            if (fresh && RM() && RM().onRestore) { B.room = S.E; const E0 = S.E; RM().onRestore(room(), key => { if (S.E === E0) restore(key); }); }
            recallAll();
        }
        tickArrive(dt);
        const me = onFoot() ? ctx.foot.pos : null;
        // a lot car she drove away: did security see it? (foot's own check — the highway cops — came first)
        const P = B.pending;
        if (P && ctx.time - P.t > BORROW.pendingT) B.pending = null;
        else if (P && ctx.state === "playing" && !(ctx.foot && ctx.foot.active)) { B.pending = null; seenBySecurity(P.charge, P.x, P.z); }
        if (S.veh) tickHail(dt, me);
        B.t -= dt;
        if (B.t > 0) return;
        B.t = BORROW.tick;
        tickLot(me);
        if (S.veh) tickKerb(me);
    };
    // streets' carjack at the kerb: no highway cop saw it → did security? A failed hotwire in the lot: the same.
    on("streets:carjack", e => { if (e && !e.witnessed && S.G && S.inside) seenBySecurity("CARJACKING", e.x, e.z); });
    on("foot:hotwireFail", e => {
        if (!e || !S.G || !S.inside || !B.sees(e.x, e.z)) return;
        const law = ctx.law;
        if (law && law.copSees && law.copSees(e.x, e.z, 45)) return;     // (foot already put it on her file)
        if (law && law.addWanted) { try { law.addWanted(["ATTEMPTED GRAND THEFT AUTO"]); B.stats.seen++; emit("airport:seen", { charge: "ATTEMPTED GRAND THEFT AUTO" }); } catch (err) { console.error(err); } }
    });
    return B;
}
