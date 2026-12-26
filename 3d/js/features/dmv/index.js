// ─────────────────────────────────────────────────────────────────────────
//  features/dmv — 🪪 THE DMV + LICENCE POINTS (roadmap 53; the owner's list, 2026-12-06: "camera tickets / court put points
//  on her licence → suspended → the DMV … driving while suspended is a real risk and the coach / the Q are the way round it").
//
//  • POINTS (licence.js): camera tickets READ from ctx.cameras (a ticket the judge dismisses or the mayor "loses" takes its
//    points with it — features/power stays consistent by itself) + court convictions for driving charges (law:verdict). Each
//    fades after TUNE.fade real days. TUNE.limit at once → SUSPENDED (a 💬 line from the DMV; the 📱 licence is stamped).
//  • SUSPENDED: driving her car HERSELF on the highway → now and then a cruiser pulls her over (law.stop) for DRIVING WITH A
//    SUSPENDED LICENCE — its own charge in court (+4 points, one more day). The car is never taken by it. The ways round:
//    ⚡ AUTO (a car that drives itself), the Mazel Trails coach, the Q, a friend's passenger seat — none of those is her
//    driving. In town the precinct has bigger fish; on the highway the troopers check. It ends at the DMV (the fee → the
//    written test → the road test) or by itself after TUNE.wait real days: never a dead end, never a car or a home.
//  • THE DMV (office.js, model.js, place.js): Midwood, Avenue K block 1,2 south face — take a number, the line really moves,
//    WINDOW 1 asks what she came for (golden rule 13); WINDOW 2 has been closed since 2009.
//  • THE ROAD TEST = the parking challenge: booked at window 1 → the nearest rest-area course is marked; while it's booked
//    (today) she may drive herself to it, and the START box starts a run without the 1,000 unlock (features/parking asks
//    ctx.dmv.roadTest()); level 1 parked → the licence is back. A test run pays no coins and ends after level 1.
//  • buzz's second DUI suspends through here while this is live (features/buzz/habit.js asks ctx.dmv.live()).
//  • THE 📱: a pinned row in 💬 Messages → her licence (card.js).
//  Behind THE SWITCH (data.js › SWITCH; `?dmv=1`); US-only (ctx.region.allows("dmv")); never Dina's mode or a party game.
//  ctx.dmv { live, points, records, suspended, suspend, reinstate, roadTest, enter, spot, debug } · events dmv:<…>
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { shared } from "../../core/save.js";
import { SHARED } from "../together/rooms.js";
import { ID, SWITCH, TUNE, CHARGE, L } from "./data.js";
import * as LC from "./licence.js";
import { OFFICE_DEF, OF } from "./office.js";
import { cardHtml, rowOf } from "./card.js";
import "./model.js";
import { EVENT_HOOKS } from "../law/court.js";

// ── THE SWITCH ──
const Q = (typeof location !== "undefined" && location.search) || "";
const QD = (Q.match(/[?&]dmv=([^&]*)/) || [])[1];
if (QD === "1" || QD === "on") SWITCH.on = true;
if (QD === "0" || QD === "off") SWITCH.on = false;
if (ctx.TEST && QD == null) SWITCH.on = /[?&]enable=[^&]*\bdmv\b/.test(Q);

const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
// (a party GAME: beside friends on her own run she has a license like anybody. The door, its card and the stops were gone while a friend was in the group)
const party = () => !!((ctx.party && ctx.party.active && !(ctx.group && ctx.group.roaming)) || (ctx.G && ctx.G.mode === "party"));
const us = () => !ctx.region || !ctx.region.allows || ctx.region.allows(ID);
/** Is the licence system on for her right now? */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && us();
const inTown = () => !!(ctx.town && ctx.town.active);
const herPos = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos);
const pick = a => a[Math.floor(Math.random() * a.length)];
const DV = { t: 0, stopT: TUNE.stop.first, said: "", doorsAt: 0, outAt: null, passSaid: false, force: {}, testRun: false };

// ── the stops: driving herself while suspended, on the highway ──
/** A car that drives itself (⚡ AUTO — dealers' schlep / a self-driving car). */
const auto = () => !!((ctx.dealers && ctx.dealers.schlep && ctx.dealers.schlep.on) || (ctx.G && ctx.G.selfDriving) || (ctx.car && (ctx.car.selfDrive || ctx.car.autopilot)));
/** Why a suspended-licence stop can't happen now ("" = it can). */
export function stopBlocked() {
    if (!live()) return "off";
    if (!LC.suspended()) return "licensed";
    if (LC.testBooked()) return "permit";
    if (party()) return "party";
    if (auto()) return "auto";
    if (ctx.state !== "playing" || (ctx.foot && ctx.foot.active)) return "notDriving";
    if (ctx.openworld && ctx.openworld.riding) return "riding";
    if (ctx.rides && ctx.rides.siren) return "siren";         // (an ambulance / a cruiser on a call: an emergency, not her licence)
    if (!ctx.law || !ctx.law.stop || !ctx.enabled("law")) return "noLaw";
    if (inTown()) return "town";
    if (ctx.law.chasing || ctx.law.fugitive) return "chase";
    if (ctx.engaged && ctx.engaged()) return "busy";
    const m = ctx.G && ctx.G.mode;
    if (m && !/^(cruise|story)$/.test(m)) return "mode:" + m;
    return "";
}
/** Pull her over for driving on a suspended licence (never the car: no impound). → bool */
export function stopNow() {
    if (stopBlocked()) return false;
    LC.note("stop", {}); LC.stat("stops");
    return ctx.law.stop({ reason: CHARGE.name, charges: [CHARGE.name], beat: [["cop", "License and registration."], ["lulu", "…Does a library card count?"], ["cop", "Your license is suspended. That's a court date."]] });
}
hook("update", dt => {
    // a booked road test: the first time she's at the wheel on the highway that day, the nearest course is marked
    if (live() && LC.testBooked() && ctx.state === "playing" && !inTown() && !(ctx.foot && ctx.foot.active) && DV.marked !== LC.S.susp.road) {
        DV.marked = LC.S.susp.road;
        try { if (ctx.parking && ctx.parking.mark) ctx.parking.mark(); } catch (e) { /* no parking */ }
        try { if (ctx.banter && ctx.banter.say && H.bubbleOk && H.bubbleOk(2.6)) ctx.banter.say(L.permit); } catch (e) { /* none */ }
    }
    const why = stopBlocked();
    if (why) { if (why !== "notDriving" && why !== "busy") DV.stopT = TUNE.stop.first; return; }
    // her one line when she pulls out suspended (once a real day)
    const d = String(LC.today());
    if (DV.said !== d) { DV.said = d; try { if (ctx.banter && ctx.banter.say && H.bubbleOk && H.bubbleOk(2.6)) ctx.banter.say(pick(L.drivingSuspended)); } catch (e) { /* none */ } }
    if ((DV.stopT -= dt) > 0) return;
    const [a, b] = TUNE.stop.every;
    DV.stopT = a + Math.random() * (b - a);
    if (DV.force.stop === false) return;
    if (DV.force.stop === true || Math.random() < TUNE.stop.chance) stopNow();
});

// ── court + buzz ──
on("law:verdict", e => { try { if (live()) LC.verdict(e); } catch (err) { console.error("[dmv] verdict", err); } });
on("boot", () => { try { if (ctx.law && ctx.law.addCharge) ctx.law.addCharge(CHARGE); } catch (e) { /* no law */ } });

// ── the road test (features/parking asks roadTest(); a pass on level 1 brings the licence back) ──
on("parking:run", e => { if (e && e.phase === "start") DV.testRun = live() && LC.testBooked() && !shared.get().parkingUnlocked; if (e && e.phase === "end") DV.testRun = false; });
on("parking:result", e => {
    if (!e || !e.ok || !live() || !LC.testBooked()) return;
    // (⚡ AUTO / self-parking: the car passed, not her — the test stays booked)
    if (e.auto) { LC.note("roadAuto", {}); try { H.toast(L.roadAuto, "pink"); } catch (err) { /* none */ } return; }
    LC.note("roadPass", { stars: e.stars });
    try { H.toast(L.roadPassed, "gold"); } catch (err) { /* none */ }
    LC.reinstate("test");
    // (a test run — she never unlocked the challenge — ends after its one bay)
    if (DV.testRun && ctx.parking && ctx.parking.debug && ctx.parking.debug.endRun) setTimeout(() => { try { if (ctx.parking.active) ctx.parking.debug.endRun("left"); } catch (err) { /* none */ } }, 2800);
});

// ── the door (Midwood, Avenue K) ──
function spot() { return inTown() && ctx.town.spot ? ctx.town.spot("dmv") : null; }
function canWalkIn() {
    if (!live() || !inTown() || party() || !ctx.interiors || !ctx.interiors.dmv) return false;
    if (DV.outAt) {
        const p = herPos();
        if (ctx.time < DV.doorsAt && p && Math.hypot(p.x - DV.outAt.x, p.z - DV.outAt.z) < 4) return false;
        DV.outAt = null;
    }
    if ((ctx.law && (ctx.law.chasing || ctx.law.fugitive)) || (ctx.foot && ctx.foot.chasing)) return false;
    if (ctx.heist && (ctx.heist.robbery || ctx.heist.snatcher || ctx.heist.thief)) return false;
    return true;
}
function doorPos() {
    if (!canWalkIn()) return null;
    const sp = spot(), p = herPos();
    if (!sp || !p) return null;
    if (Math.hypot(sp.x - p.x, sp.z - p.z) < 24) ctx.interiors.dmv.warm();
    return sp;
}
/** Walk in through the front door. → bool */
export function enter() {
    const sp = spot();
    if (!sp || !ctx.interiors || !ctx.interiors.dmv) return false;
    const n = ctx.world.road.nearest(sp.x, sp.z, ctx.car.s, {});
    const dr = { id: "dmv", s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    LC.stat("visits");
    emit("dmv:enter", {});
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: dr }); };
    return ctx.interiors.dmv.enter({ exit, door: "dmv", from: "foot" });
}
on("boot", () => {
    if (ctx.town && ctx.town.allowState) ctx.town.allowState("interior");
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ pos: doorPos, r: 2.6, door: true, walkIn: { id: "dmv" }, label: () => L.door, short: L.doorShort, act: () => enter() });
    // 📱 › 💬 her licence
    try {
        if (ctx.phone && ctx.phone.addPin) ctx.phone.addPin({ id: "dmv", order: 57, visible: () => live() && !party(), row: rowOf, render(el) { el.innerHTML = cardHtml(); } });
    } catch (e) { console.warn("[dmv] phone", e); }
});
on("interior:exit", e => { if (e && e.id === "dmv") { const p = herPos(); DV.doorsAt = ctx.time + 8; DV.outAt = p ? { x: p.x, z: p.z } : null; DV.passSaid = true; } });
on("town:enter", () => { DV.passSaid = false; });
// (features/together: friends in the same DMV see each other in the line)
SHARED.dmv = () => (inTown() ? ctx.town.id || "" : null);

// ── once a second: the licence clock; walking past the door: one line; the 📱 Map pin while suspended ──
hook("hud", dt => {
    try {
        if ((DV.t += dt) < 1) return;
        DV.t = 0;
        LC.licenceTick(live());
        pinTick();
        if (DV.passSaid || !live() || !inTown() || !(ctx.foot && ctx.foot.active) || ctx.state !== "footRun") return;
        const sp = spot(), p = herPos(), o = ctx.foot.obj;
        if (sp && p && Math.hypot(sp.x - p.x, sp.z - p.z) < 14) { DV.passSaid = true; if (o && ctx.foot.say && Math.random() < 0.6) ctx.foot.say(o, pick(L.pass), 2.8); }
    } catch (e) { console.error("[dmv] tick", e); }
});
function pinTick() {
    const P = ctx.pins, want = live() && LC.suspended();
    try {
        if (P && P.add && want && !DV.pinRm) DV.pinRm = P.add({ id: "dmv", icon: "🪪", label: "The DMV", cat: "mine", town: "midwood", spot: "dmv" });
        else if (DV.pinRm && !want) { if (typeof DV.pinRm === "function") DV.pinRm(); else if (P && P.remove) P.remove("dmv"); DV.pinRm = null; }
    } catch (e) { /* no pins */ }
}

ctx.dmv = {
    get on() { return SWITCH.on; },
    live, enter, spot,
    points: LC.points, records: LC.records, nextFade: LC.nextFade,
    suspended: LC.suspended, daysLeft: LC.daysLeft,
    /** Suspend her licence (why: "points" | "dui" — features/buzz's second DUI). */
    suspend: why => (live() ? LC.suspend(why) : false),
    reinstate: LC.reinstate,
    /** A road test is booked for today (features/parking: the START box starts a run for it without the unlock). */
    roadTest: () => live() && LC.testBooked(),
    stopBlocked,
    debug: { S: LC.S, LC, DV, OF, SWITCH, TUNE, stopNow, def: OFFICE_DEF, cardHtml, rowOf, get CERT() { return CERT; } },
};

// ⚖️ ci/freedom: a hearing reads her licence file — a bought "certificate" may be spotted (licence.js › forge): the points go
// back on and FORGERY waits on her file for another day (a warrant). One event a hearing (law's rule); odds: licence.js › certOdds.
export const CERT = { force: null };
EVENT_HOOKS.push(() => {
    if (!SWITCH.on || !LC.forgedNow()) return null;
    const hit = CERT.force != null ? !!CERT.force : Math.random() < LC.certOdds();
    if (!hit) return null;
    return { id: "dmvCert", nudge: "hurt", lines: L.cert.court, played() {
        LC.unforge();
        try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([L.charge]); } catch (e) { /* no law */ }
        emit("dmv:certCaught", {});
    } };
});
