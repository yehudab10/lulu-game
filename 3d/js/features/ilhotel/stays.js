// features/ilhotel/stays.js — 🛏️ HER STAY ABROAD (ci/ilhotel): the places a town's data declares, booking them through the
// ONE stays engine (features/hotel/stay.js › makeStays, Israel's clock, this feature's OWN save — never the TKA's or a
// home's), sleeping (😴 Rested, 🥱 jet lag gone), the reasons to stay, and the ways in and out of the rooms.
//
// A stay record (SAVE.stay) = the engine's { kind ("room" | "suite" | "bunk" | "couch"), until (noon tomorrow, Israel's),
// room, slept… } + { place ("jerusalem:kingdovid"), town, pkind ("hotel" | "hostel" | "couch") }. One bed a night.
import { hourNow } from "../../core/daytime.js";
import { ctx, emit, setState, registerState, on } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { makeStays, checkoutAt } from "../hotel/stay.js";
import { enterRoom, cardShow, cardHide } from "../abroad/kit.js";

// the lift: a short card between the lobby and her room, in its OWN state (abroad's "abroadTransit" isn't one the town
// keeps standing in — and the hotel is IN the town: out of the lift she's still on Yaffo St)
const LT = { next: null, t: 0, hold: 1 };
registerState("ilLift", {
    hud: false, touch: false, pausable: false, world: false, driving: false,
    update(dt) {
        LT.t += dt;
        if (LT.next && LT.t >= LT.hold) { const f = LT.next; LT.next = null; try { f(); } catch (e) { console.error("[ilhotel] lift", e); cardHide(); } }
    },
    exit() { if (LT.next) { LT.next = null; cardHide(); } },      // (taken out of it before the doors opened: abroad/kit.js)
});
on("boot", () => { if (ctx.town && ctx.town.allowState) ctx.town.allowState("ilLift"); });
function transit(next, line, sub = "", hold = 1.2) {
    cardShow(line, sub);
    LT.next = next; LT.t = 0; LT.hold = ctx.TEST ? Math.min(hold, 0.4) : hold;
    if (ctx.state !== "ilLift") setState("ilLift");
}
import { CFG, PLACES, STYLE, RESTED, LATE, LIFT, NIGHT, GOOD } from "./data.js";

export const SAVE = store("ilhotel", { stay: null, stays: 0, nights: 0, tka: 0, tips: {}, fed: "", log: [] });
export const stays = makeStays(SAVE, () => Date.now(), CFG);
export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 60) LOG.shift(); };
export const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || !!G.dina || /^dina/.test(ctx.state || ""); };

// ── the places (from the towns' data) ──
export const PL_ = { byId: {} };
/** A place record from a town's data: kind "hotel" (its `hotel`) or a bed's kind ("hostel" | "couch"). Names + lines from
 *  data.js › PLACES[id] when it has one, else its style's defaults (a town's data alone is enough). */
export function placeOf(townId, raw, kind) {
    const id = `${townId}:${raw.id}`;
    if (PL_.byId[id] && PL_.byId[id].data === raw) return PL_.byId[id];
    const info = PLACES[raw.id] || (raw.owner && OWNED[raw.owner] && OWNED[raw.owner].info) || {}, st = STYLE[raw.style] || STYLE.grand;
    const rooms = {};
    for (const r of raw.rooms || []) rooms[r.id] = { price: Math.max(0, r.price | 0), name: r.name || (r.id === "suite" ? info.suiteName || st.suiteName : info.roomName || st.roomName), perks: r.perks || null };
    const P = { id, town: townId, pid: raw.id, kind, data: raw, info, style: raw.style || (kind === "hotel" ? "grand" : kind),
        name: raw.name || info.name || (kind === "hotel" ? st.name : kind === "hostel" ? "The Hostel" : "Family"),
        he: raw.he || info.he || st.he || "", view: raw.view || (raw.style === "tower" ? "sea" : "walls"), shabbos: !!raw.shabbos,
        rooms, price: Math.max(0, raw.price | 0), world: null, out: null };
    PL_.byId[id] = P;
    return P;
}
/** Every place a town def declares. */
export function placesOf(def) {
    if (!def) return [];
    const out = [];
    for (const h of [].concat(def.hotel || [])) if (h && h.id && h.door) out.push(placeOf(def.id, h, "hotel"));
    for (const b of def.beds || []) if (b && b.id && b.door && (b.owner ? ownedOn(b.owner) : b.kind === "hostel" || b.kind === "couch")) out.push(placeOf(def.id, b, b.kind));
    return out;
}
export const goodLine = P => (P.info && P.info.good) || GOOD[P.kind] || GOOD.hotel;

// ── Israel's clock (ctx.il — features/jerusalem/clock.js; ctx.region's as a fallback) ──
//  The hour in the hotel = the hour of the sky over the street outside (ctx.il.ilHour says it for all of Israel: jerusalem/clock.js), so the
//  window, the clocks, the breakfast and the door agree. (Shabbos + the checkout stay on the real calendar.)
export function ilHour() { if (ctx.il && ctx.il.ilHour) return ctx.il.ilHour(); const s = hourNow(); if (s != null) return s; const d = new Date(Date.now() + CFG.offsetH * 3600000); return d.getHours() + d.getMinutes() / 60; }
export const isNight = () => { const h = ilHour(); return h >= NIGHT.from || h < NIGHT.to; };
/** The hour before night (Israel's): the sunset — a view that has one (the sea) shows it. */
export const isDusk = () => { const h = ilHour(); return h >= NIGHT.dusk && h < NIGHT.from; };
/** Shabbos at this place now (a place that keeps it: its data's `shabbos`). */
export function shabbosAt(P) { return !!(P && P.shabbos) && !!(ctx.il && ctx.il.shabbosIL ? ctx.il.shabbosIL() : ctx.region && ctx.region.ilTime && ctx.region.ilTime().shabbos); }

// ── stays ──
/** Her stay at P now (or null). */
export function stayAt(P) { const s = stays.current(); return s && P && s.place === P.id ? s : null; }
/** The place she's booked at (or null). */
export function stayPlace() { const s = stays.current(); return s ? PL_.byId[s.place] || null : null; }
/** Book `kind` at P → { ok, stay } | { ok: false, why: "booked" | "poor" | "shabbos" | "dina" | "none" }. price null = the data's. */
export function book(P, kind, { price = null, why = "desk" } = {}) {
    if (dina()) return { ok: false, why: "dina" };
    const cost = price != null ? Math.max(0, price | 0) : P.kind === "hotel" ? (P.rooms[kind] ? P.rooms[kind].price : NaN) : P.price;
    if (!(cost >= 0)) return { ok: false, why: "none" };
    if (cost > 0 && shabbosAt(P)) return { ok: false, why: "shabbos" };
    const bunk = 1 + Math.floor(Math.random() * 12);
    const r = stays.book({ kind, price: cost, item: P.pid + ":" + kind, suite: kind === "suite", room: P.kind === "hotel" ? (kind === "suite" ? 600 : null) : P.kind === "hostel" ? bunk : 0,
        extra: { place: P.id, town: P.town, pkind: P.kind, paid: cost, late: 0, breakfast: 0, woke: 0, why } });
    if (r.ok) { emit("stat", { id: "ilhotelStays", n: 1 }); note("book", { place: P.id, kind, cost }); }
    return r;
}
/** Late checkout (asked nicely, once a stay): until LATE.hour on the checkout day. → true | false (already) */
export function lateCheckout() {
    const s = stays.current();
    if (!s || s.late) return false;
    s.late = 1;
    s.until = checkoutAt(s.until - 13 * 3600000, 1, LATE.hour, CFG.offsetH);
    saveSoon(); note("late", {});
    return true;
}
/** The stay ends (a flight home, a deport, the desk). */
export function endStay(why) { if (!SAVE.stay) return false; note("end", { why }); return stays.checkOut(why); }

/** 😴 A night in her bed at P: Rested (by what she slept in), jet lag gone; the couch feeds her. → true | false */
export function slept(P) {
    const s = stayAt(P);
    if (!s || dina()) return false;
    s.slept = (s.slept | 0) + 1; SAVE.nights = (SAVE.nights | 0) + 1; saveSoon();
    const mins = RESTED[s.kind] || RESTED.room;
    try { if (ctx.perks) { if (ctx.perks.give) ctx.perks.give("rested", { mins, from: P.name }); if (ctx.perks.clear) ctx.perks.clear("jetlag"); } } catch (e) { console.warn("[ilhotel] perks", e); }
    emit("ilhotel:sleep", { place: P.id, kind: s.kind, mins });
    emit("stat", { id: "ilhotelNights", n: 1 });
    note("sleep", { place: P.id, kind: s.kind });
    return true;
}
/** 🍽️ Fed (the buffet / Ruchie's table): once a stay (key) → true the first time. */
export function feed(P, key = "breakfast") {
    const s = stayAt(P);
    if (!s || s[key] || dina()) return false;
    s[key] = 1; saveSoon();
    try { if (ctx.perks && ctx.perks.give) ctx.perks.give("fed", { from: P.name }); } catch (e) { /* */ }
    emit("ilhotel:fed", { place: P.id, key });
    note("fed", { place: P.id, key });
    return true;
}

// ── in + out of the rooms (abroad's travel card between them: never a frame of somewhere else) ──
export const ROOM_OF = { hotel: "ilLobby", hostel: "ilHostel", couch: "ilCouch" };
/** Beds ANOTHER feature owns (a town's `beds` row with `owner`, e.g. features/sem's dorm): owner → { room (its interior id),
 *  on() (off → the bed isn't there at all), info? (names) }. The owner builds its own front + door + room; this engine books
 *  it, sleeps it and starts the next run in it like any other bed (ctx.ilhotel.own). */
export const OWNED = {};
const ownedOn = o => { try { return !!(OWNED[o] && OWNED[o].on()); } catch (e) { return false; } };
/** The room a place's door leads into. */
export const roomOf = P => (P && P.data && P.data.owner ? (OWNED[P.data.owner] || {}).room : ROOM_OF[P.kind]);
const OUT = { at: null, t: 0 };
export const outCool = () => OUT;
/** Back out of the door onto the street, facing out (the room's exit callback). */
export function toStreet(P) {
    return () => {
        setState("footRun", { resume: "interior" });
        const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, o = P.out;
        if (F && o) {
            F.pos.set(o.x, 0, o.z); if (F.vel) F.vel.set(0, 0, 0);
            if (F.lulu) { F.lulu.obj.position.set(o.x, 0, o.z); F.lulu.obj.rotation.y = o.h; }
            // (the lens looks along the front, not out from the wall behind her: that was the back of her head and nothing else)
            const look = o.h + (P.data && P.data.outLook != null ? P.data.outLook : 1.25);
            F.h = o.h; F.camYaw = look; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = look; if (ctx.cam.snap) ctx.cam.snap(); ctx.cam.free.yaw = look; }
        }
        OUT.at = o; OUT.t = (ctx.time || 0) + 6;
        emit("ilhotel:out", { place: P.id });
    };
}
const liftCard = (P, up) => { const sh = shabbosAt(P); const c = sh ? (up ? LIFT.shabbosUp : LIFT.shabbosDown) : up ? LIFT.up : LIFT.down; return { line: c.line, sub: c.sub, hold: sh ? LIFT.shabbosHold : LIFT.hold }; };
/** From the lobby up to her room (the lift; on Shabbos the Shabbos lift — every floor). Call from inside the lobby. */
export function goUp(rt, P, opts = {}) {
    const c = liftCard(P, true);
    emit("ilhotel:lift", { place: P.id, up: true, shabbos: shabbosAt(P) });
    rt.opts.exit = () => transit(() => enterRoom("ilRoom", Object.assign({ place: P, exit: roomExit(P) }, opts)), c.line, c.sub, c.hold);
    rt.leave();
}
/** Her room's way out: the lift down to the lobby (whose way out is the street). */
export function roomExit(P) {
    return () => { const c = liftCard(P, false); emit("ilhotel:lift", { place: P.id, up: false, shabbos: shabbosAt(P) }); transit(() => enterRoom("ilLobby", { place: P, via: "lift", exit: toStreet(P) }), c.line, c.sub, c.hold); };
}
