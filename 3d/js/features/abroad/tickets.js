// features/abroad/tickets.js — ✈️ THE TIMETABLE, TICKETS AND THE PASSPORT (pure rules + the save; no UI here).
//
// The timetable runs on the SHARED clock (the world clock online, a 🎉 party's clock, the device's clock offline): flight k
// departs at k·period + offset (s) — the same "2:25" on every screen, so friends who buy it sit on the same plane.
// A ticket is a ROUND TRIP: `out` = one flight at a real time; `back` = picked at Ben Gurion's desk (already paid).
//   leg.step: "booked" → "checkin" (a boarding pass) → "security" → "passport" → "boarded" → (landed: the next leg)
//   missed: the leg's flight left without her → rebook (a fee; business free) or standby (free: a seat if she waits it out)
// Nothing here ever pays out a coin; every price leaves the wallet through garage/buy.js (never below 0).
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { SKED, FLIGHTS, FARE, PASSPORT, CLASSES } from "./data.js";
import { S } from "./region.js";

// ── the clock ──
const T = { skip: 0 };
/** Seconds on the relay's clock (this device's own before it's measured; tests: `skip(sec)` moves it on). Never a group's clock: that one starts
 *  at the host's page, so joining a friend moved every departure — two friends had two timetables, and a ticket was for a flight years away. */
export function nowS() { const w = ctx.worldClock; return (w ? w.now() : Date.now()) / 1000 + T.skip; }
export function skip(sec) { T.skip += +sec || 0; return T.skip; }
export const depOf = k => k * SKED.period + SKED.offset;
/** The flight k on route `dir` ("out" | "back"): { k, dep, no, redeye, gate, from, to } */
export function flight(k, dir = "out") {
    const row = FLIGHTS[dir][((k % 3) + 3) % 3];
    return { k, dir, dep: depOf(k), no: row.no, redeye: !!row.redeye, note: row.note, gate: FLIGHTS.gate[dir], from: FLIGHTS.from[dir], to: FLIGHTS.to[dir] };
}
/** The flights on sale now: the next `SKED.show` that depart ≥ buyMin from now. */
export function onSale(dir = "out", t = nowS()) {
    let k = Math.ceil((t + SKED.buyMin - SKED.offset) / SKED.period);
    const out = [];
    for (let i = 0; i < SKED.show; i++, k++) out.push(flight(k, dir));
    return out;
}
/** The fare (coins, a round trip) for flight f in class cls, bought at time t. */
export function fare(f, cls = "economy", t = nowS()) {
    let p = FARE[cls] || FARE.economy;
    if (f.dep - t < SKED.lastMinute) p *= FARE.lastMinute;
    if (f.redeye) p *= FARE.redeye;
    return Math.round(p / FARE.round) * FARE.round;
}
export const mmss = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}` : `${m}:${String(x).padStart(2, "0")}`; };
/** "2:25 PM" for a departure (the device's clock face — New York time). */
export function clockOf(dep) {
    const w = ctx.worldClock, d = new Date((dep - T.skip) * 1000 - (w ? w.now() - Date.now() : 0));
    let h = d.getHours(); const m = d.getMinutes(), ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, "0")} ${ap}`;
}

// ── the passport ──
/** "none" | "applied" (being made: readyAt) | "ready" */
export function passport() {
    const P = S.passport;
    if (!P) return { state: "none" };
    if (P.readyAt && Date.now() >= P.readyAt) return { state: "ready", photo: P.photo, expedited: !!P.exp };
    return { state: "applied", left: Math.max(0, (P.readyAt - Date.now()) / 1000), photo: P.photo, expedited: !!P.exp };
}
/** Apply at City Hall: fee (+ expedite). Two presses happened in the window. → { ok, why } */
export function applyPassport({ expedite = false, photo = 0 } = {}) {
    if (passport().state !== "none") return { ok: false, why: "already" };
    const price = PASSPORT.fee + (expedite ? PASSPORT.expedite : 0);
    const r = buyExtra("passport", expedite ? "expedite" : "standard", price);
    if (!r.ok) return { ok: false, why: "broke" };
    S.passport = { at: Date.now(), readyAt: Date.now() + (expedite ? PASSPORT.expediteMins * 60000 : PASSPORT.days * 86400000), exp: !!expedite, photo, paid: price };
    saveSoon();
    emit("abroad:passport", { phase: "applied", expedite });
    return { ok: true, price };
}

// ── the ticket ──
export const ticket = () => S.ticket;
export const leg = () => (S.ticket ? S.ticket[S.ticket.leg] : null);
/** Buy a round trip on flight k (out). → { ok, why, price } (why: "passport" | "have" | "broke" | "gone") */
export function buy(k, cls = "economy", t = nowS()) {
    if (S.ticket) return { ok: false, why: "have" };
    if (passport().state !== "ready") return { ok: false, why: "passport" };
    const f = flight(k, "out");
    if (f.dep - t < SKED.buyMin - 1) return { ok: false, why: "gone" };
    const price = fare(f, cls, t);
    const r = buyExtra("ticket", f.no, price);
    if (!r.ok) return { ok: false, why: "broke", price };
    S.ticket = { id: `${f.no}-${k}`, cls: CLASSES[cls] ? cls : "economy", price, bought: Date.now(), leg: "out",
        out: { k, step: "booked", standby: false, missed: 0 }, back: { k: null, step: "open", standby: false, missed: 0 } };
    saveSoon();
    emit("abroad:ticket", { phase: "bought", k, cls, price });
    return { ok: true, price, f };
}
/** The agent is scanning her: nobody shuts the door on a girl at the podium. (The clock ran on while she read "Welcome aboard": she
 *  walked onto the plane with "the doors are closed" over her head and a text that she'd missed it.) k = that flight, till she's on. */
export const HOLD = { k: null };
/** The status of her current leg at time t: { phase, f, left (s to departure), closesIn, line } — phase one of
 *  none · open (back leg not picked) · booked · checkin · security · passport · boarded · standby · missed */
export function status(t = nowS()) {
    const tk = S.ticket;
    if (!tk) return { phase: "none" };
    const L = tk[tk.leg];
    if (L.k == null) return { phase: "open", dir: tk.leg };
    const f = flight(L.k, tk.leg), left = f.dep - t;
    let phase = L.step;
    if (L.missedK === L.k) phase = "missed";
    else if (L.step !== "boarded" && HOLD.k !== L.k && (left < SKED.gateClose - (L.standby && L.step === "passport" ? SKED.standbyGrace : 0) || (L.step === "booked" && !L.standby && left < SKED.checkinClose))) phase = "missed";
    return { phase, f, left, dir: tk.leg, standby: L.standby, cls: tk.cls, group: L.group, seat: L.seat, place: L.place };
}
/** On standby and her seat is there: she can walk on (the last `standbyOpen` seconds before the gate closes, and the grace after). */
export const standbyReady = (st = status()) => !!st.standby && st.phase === "passport" && st.left <= SKED.gateClose + SKED.standbyOpen;
/** …how long the door is still open for her (s). */
export const standbyLeft = (st = status()) => Math.max(0, st.left - (SKED.gateClose - SKED.standbyGrace));
/** Mark the current leg's flight as missed (once — tick() does it when the clock passes the closing time). */
export function markMissed(t = nowS()) {
    const tk = S.ticket, L = tk && tk[tk.leg];
    if (!L || L.k == null || L.missedK === L.k) return false;
    L.missedK = L.k; L.missed = (L.missed || 0) + 1; L.standby = false;
    saveSoon();
    emit("abroad:missed", { k: L.k, dir: tk.leg });
    return true;
}
/** Is she scanned and not landed yet (the jet bridge, the cabin)? */
export const inAir = () => { const L = leg(); return !!(L && L.k != null && L.step === "boarded"); };
/** She stands at a TKA desk with a ticket that says she's on the plane (a friend's room took her out of her seat…): she isn't. That
 *  flight went without her; the desk goes on from there. */
export function offPlane() {
    if (!inAir()) return false;
    const L = leg();
    Object.assign(L, { step: "booked", standby: false, missedK: L.k });
    saveSoon();
    return true;
}
/** After a miss: the next flight she could still make. */
export function nextAfterMiss(t = nowS()) { return onSale(S.ticket ? S.ticket.leg : "out", t)[0]; }
/** The change fee for her ticket now (business + the way home: free). */
export const rebookFee = () => (!S.ticket || S.ticket.leg === "back" ? 0 : FARE.rebook[S.ticket.cls] || 0);
/** Rebook onto the next flight: "fee" (business free) or "standby" (free; a seat only if she waits it out). → { ok, why, fee, f } */
export function rebook(how = "fee", t = nowS()) {
    const tk = S.ticket, L = tk && tk[tk.leg];
    if (!L) return { ok: false, why: "none" };
    const f = how === "standby" ? flight(Math.ceil((t + SKED.gateClose + 30 - SKED.offset) / SKED.period), tk.leg) : nextAfterMiss(t);
    let fee = 0;
    if (how !== "standby") {
        fee = rebookFee();
        if (fee) { const r = buyExtra("rebook", f.no, fee); if (!r.ok) return { ok: false, why: "broke", fee, f }; }
    }
    L.k = f.k; L.missedK = null; L.standby = how === "standby"; delete L.place;
    if (L.step === "boarded") L.step = "passport";
    if (how === "standby" && L.step === "booked") L.step = "checkin";
    if (how === "standby") { L.group = SKED.groups; L.seat = "SBY"; }
    saveSoon();
    emit("abroad:rebook", { how, k: f.k, fee });
    return { ok: true, fee, f };
}
export const rowOf = seat => Math.max(4, Math.min(9, parseInt(seat, 10) || 6));
/** Her seat on her pass once it's scanned (fly.js › claim: next to her friends): n = row·10 + place. */
export function sitAt(n) {
    const L = leg(), tk = S.ticket; if (!L || !(n >= 0) || L.place === n) return L ? L.seat : "";
    const row = Math.floor(n / 10), i = n % 10;
    L.seat = tk.cls === "business" ? ["1A", "1F", "2A", "2F"][i % 4] : `${row + Math.floor(i / 3)}${"ABC"[i % 3]}`;
    L.place = n; saveSoon(); return L.seat;
}
/** Pick the flight home (Ben Gurion's desk; already paid) — the soonest on sale unless k given. */
export function pickBack(k = null, t = nowS()) {
    const tk = S.ticket;
    if (!tk || tk.leg !== "back") return null;
    const f = k != null ? flight(k, "back") : onSale("back", t)[0];
    Object.assign(tk.back, { k: f.k, step: "booked", standby: false, missedK: null });
    saveSoon();
    return f;
}
/** Move the current leg on to `step` (checkin · security · passport · boarded). */
export function advance(step, extra = {}) {
    const tk = S.ticket, L = tk && tk[tk.leg];
    if (!L) return false;
    Object.assign(L, extra, { step }); if (step === "boarded") { HOLD.k = null; delete L.missedK; }
    saveSoon();
    emit("abroad:step", { step, dir: tk.leg });
    return true;
}
const hashOf = (k, s) => { let h = k * 2654435761 >>> 0; s = String(s || ""); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; };
/** Her group + seat, the same every time she asks. Friends in a 🎉 group on the same flight sit TOGETHER: the row (and
 *  group) is seeded by the group's code, the letter by her own id. */
export function seatFor(k, cls) {
    const id = (ctx.player && ctx.player.id && ctx.player.id()) || "lulu";
    const P = ctx.party && ctx.party.active && ctx.party.code ? ctx.party.code : null;
    const me = hashOf(k, id), row = hashOf(k, P || id);
    if (cls === "business") return { group: 1, seat: `${1 + (row % 2)}${"ACDF"[me % 4]}` };
    return { group: 2 + (row % 3), seat: `${4 + (row % 6)}${(P ? "ABC" : "A")[me % (P ? 3 : 1)]}` };
}
/** The group being called at the gate right now (0 = not boarding yet; > groups = all called). */
export function groupNow(f, t = nowS()) {
    const into = t - (f.dep - SKED.boardOpen);
    return into < 0 ? 0 : 1 + Math.floor(into / SKED.groupEvery);
}
/** ci/freedom (golden rule 14): she tries to board before her group. Decided ONCE a leg (stored: no re-rolling) — a hash of the
 *  flight + the leg, SKED.earlyOk of the time the agent lets her; no → she's moved to the LAST group, in front of everyone.
 *  → { ok, group } */
export function tryEarly(now) {
    const tk = S.ticket, L = tk && tk[tk.leg];
    if (!L) return { ok: false, group: 0 };
    if (L.early == null) {
        const r = EARLY.force != null ? EARLY.force : (hashOf(L.k | 0, tk.leg === "out" ? 7 : 13) % 100) / 100 < SKED.earlyOk;
        L.early = r ? 1 : 0;
        if (r) L.group = Math.max(1, now | 0); else L.group = Math.max(L.group | 0, SKED.lastGroup);
        saveSoon();
        emit("abroad:early", { ok: !!r, dir: tk.leg });
    }
    return { ok: !!L.early, group: L.group };
}
export const EARLY = { force: null };
/** The leg is done (she landed): out → back (open) · back → the ticket is used up. */
export function landed() {
    const tk = S.ticket;
    if (!tk) return null;
    if (tk.leg === "out") { tk.leg = "back"; tk.back = { k: null, step: "open", standby: false, missed: 0 }; }
    else { S.ticket = null; S.trips = (S.trips || 0) + 1; }
    saveSoon();
    return tk.leg;
}
/** Forfeit the return (deported): she's put on the next flight home as a standby-with-a-seat. */
export function deport(t = nowS()) {
    const f = onSale("back", t)[0];
    S.ticket = { id: "DEPORT", cls: "economy", price: 0, leg: "back", forfeit: true, out: { k: null, step: "boarded" }, back: { k: f.k, step: "passport", standby: false, group: 4, seat: "38E" } };
    saveSoon();
    return f;
}
export const debug = { T };
