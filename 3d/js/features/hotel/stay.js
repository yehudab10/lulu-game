// features/hotel/stay.js — 🛏️ STAYS: THE ONE STAYS ENGINE (every hotel's — the TKA by JFK and the hotels abroad, ci/ilhotel)
// + the TKA's own front desk on top of it.
//
// makeStays(SAVE, now, cfg) → the engine: book a stay through the shared wallet (garage/buy.js' buyExtra, never below 0),
// the key, how long it lasts (until noon the next day on cfg's clock: `cfg.offsetH` hours from the device's — Israel's is
// +7), check out, `guest()`. cfg = { shop (buyExtra's shop id), ev (the event prefix: `<ev>:checkin` / `<ev>:checkout`),
// stat (the stays stat), checkoutHour, offsetH, rooms (room numbers to draw from) }. With no cfg it is the TKA's (below):
// the same numbers, events and save as before — features/hotel's tests pin that. Each caller keeps its OWN save, so a stay
// abroad never touches the TKA's (ISRAEL.md › overseas logic).
//
// What is TKA-only stays here as a thin layer: checkIn({ suite, comp, day }) — the casino's comps (SAVE.comps) and the
// day room (STAY2) — and deskTalk, Doris's desk. Everything is the caller's own save: no relay, nothing shared.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { STAY, STAY2, DESK, LINES } from "./data.js";

const pad = n => String(n).padStart(2, "0");
const dayKeyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** The TKA's settings (the engine's defaults). */
export const TKA_CFG = { shop: "hotel", ev: "hotel", stat: "hotelStays", checkoutHour: STAY.checkoutHour, offsetH: 0, rooms: STAY.rooms };
/** Noon (`hour`) on the day `nights` after the day of `ms`, on a clock `offsetH` hours from the device's → ms. */
export function checkoutAt(ms, nights = 1, hour = 12, offsetH = 0) {
    const sh = offsetH * 3600000, d = new Date(ms + sh);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + Math.max(1, nights | 0), hour, 0, 0, 0).getTime() - sh;
}

export function makeStays(SAVE, now = () => Date.now(), cfg = TKA_CFG) {
    cfg = Object.assign({}, TKA_CFG, cfg);
    const dayKey = ms => dayKeyOf(new Date(ms + cfg.offsetH * 3600000));
    const pickRoom = () => cfg.rooms[Math.floor(Math.random() * cfg.rooms.length)];
    const api = {
        cfg,
        /** The stay she's in right now (booked, not checked out) or null. */
        current() {
            const s = SAVE.stay;
            if (!s || !(s.until > now())) return null;
            return s;
        },
        /** THE BOOKING (every hotel's): pay `price` (0 = free) for `item` at cfg.shop → { ok, stay } or { ok: false, why }.
         *  o = { kind, price, item, nights, hours (a stay of hours instead of nights), room, suite, from ("paid" | a comp's),
         *  extra (more fields on the record: where it is, its tier…) }. Booking again while a stay is on isn't offered. */
        book({ kind = "room", price = 0, item = kind, nights = 1, hours = 0, room = null, suite = false, from = "paid", extra = null } = {}) {
            if (api.current()) return { ok: false, why: "booked" };
            if (price > 0) {
                const r = buyExtra(cfg.shop, item, price);
                if (!r.ok) return { ok: false, why: r.why || "poor" };
            }
            const t = now(), until = hours > 0 ? t + hours * 3600000 : checkoutAt(t, nights, cfg.checkoutHour, cfg.offsetH);
            SAVE.stay = Object.assign({ day: dayKey(t), kind, until, suite: !!suite, from, room: room != null ? room : pickRoom(), robe: false, rs: 0, slept: 0 }, extra || {});
            SAVE.stays = (SAVE.stays | 0) + 1;
            saveSoon();
            emit(cfg.ev + ":checkin", Object.assign({ suite: !!suite, from, room: SAVE.stay.room, nights: hours > 0 ? 0 : nights, kind, until }, extra || {}));
            return { ok: true, stay: SAVE.stay };
        },
        /** A day room today already? (the TKA's: once a real day) */
        dayUsed() { return SAVE.dayRoom === dayKey(now()); },
        /** The TKA's desk: kind "room" | "suite"; comp: use the oldest comp (free); day: a DAY ROOM (STAY2: a few hours, a nap +
         *  a shower, her day goes on; once a real day). */
        checkIn({ suite = false, comp = false, day = false } = {}) {
            if (api.current()) return { ok: false, why: "booked" };
            if (day) {
                if (api.dayUsed()) return { ok: false, why: "dayUsed" };
                const r = api.book({ kind: "day", price: STAY2.day, item: "dayroom", hours: STAY2.dayHours, extra: { napped: 0 } });
                if (r.ok) { SAVE.dayRoom = dayKey(now()); saveSoon(); }
                return r;
            }
            let from = "paid", c = null;
            if (comp) {
                c = SAVE.comps.shift();
                if (!c) return { ok: false, why: "nocomp" };
                suite = !!c.suite; from = c.from || "casino";
            }
            const nights = c ? Math.max(1, c.nights | 0) : 1;
            const r = api.book({ kind: suite ? "suite" : "room", price: c ? 0 : suite ? STAY.suite : STAY.room, item: suite ? "suite" : "room", nights, suite, from, room: suite ? STAY.suiteNo : null });
            if (r.ok) emit("stat", { id: cfg.stat, n: 1 });
            return r;
        },
        /** Leave early (the desk's "check out"); `why` rides on the event (a flight home, a deport…). */
        checkOut(why = "desk") { if (!SAVE.stay) return false; const was = SAVE.stay; SAVE.stay = null; saveSoon(); emit(cfg.ev + ":checkout", { room: was.room, kind: was.kind || "room", early: was.until > now(), why }); return true; },
        /** For other features (ci/connected): { in, tier (0 none · 1 a paid room / a day room · 2 a comp · 3 the suite), kind, until, room, suite, from }. */
        guest() {
            const s = api.current();
            if (!s) return { in: false, tier: 0, kind: null, until: 0, room: null, suite: false, from: null };
            return { in: true, tier: s.suite ? 3 : s.from !== "paid" ? 2 : 1, kind: s.kind || (s.suite ? "suite" : "room"), until: s.until, room: s.room, suite: !!s.suite, from: s.from };
        },
    };
    return api;
}

const small = t => `<small>${t}</small>`;
/** The front desk with stays (lounge.js' desk ✋ calls ctx.hotel.desk(rt) after Doris's hello). Every option's second line
 *  is what it really DOES (STAY2) — shown before she pays. */
export async function deskTalk(rt, stays, SAVE) {
    const who = DESK.name, opt = { emoji: "🛎️", person: rt.byId.doris };
    const s = stays.current();
    const up = r => (r.data.goUp ? r.data.goUp(r) : r.data.goRoom && r.data.goRoom(r));
    if (s) {
        const left = Math.max(0, s.until - Date.now()), hrs = Math.floor(left / 3600000), mins = Math.round(left % 3600000 / 60000);
        const opts = ["Go up" + small(s.kind === "day" ? `the tube to room ${s.room} · ${hrs}h ${mins}m left` : `the tube to room ${s.room}`)];
        const conc = rt.data.concierge;
        if (conc) opts.push("The concierge" + small("one favour a real day: specials · a cab · a wake-up call"));
        opts.push("Check out" + small("the room's gone; nothing back"), "Just say hi");
        const i = await rt.choose(who, s.suite ? LINES.deskSuite(s.room) : LINES.deskBack(s.room), opts, opt);
        if (i === 0) return up(rt);
        if (conc && i === 1) return conc(rt);
        if (i === (conc ? 2 : 1)) { stays.checkOut(); return rt.say(who, LINES.checkedOut, opt); }
        return;
    }
    const comp = SAVE.comps[0], dayUsed = stays.dayUsed();
    const opts = [`Book a room · ${STAY.room}` + small(STAY2.perks), `Book the suite · ${STAY.suite}` + small("all of that, in the suite: the longest Rested"),
        dayUsed ? "A day room · tomorrow again" + small("one a day") : `A day room · ${STAY2.day}` + small(STAY2.dayPerks)];
    if (comp) opts.unshift(`Use my comp · ${comp.nights} night${comp.nights > 1 ? "s" : ""}` + small("free: " + (comp.suite ? "the suite" : "a room") + " · everything a guest gets"));
    opts.push("Maybe later");
    const i = await rt.choose(who, comp ? LINES.deskComp : LINES.deskOffer, opts, opt);
    const k = comp ? i - 1 : i;
    if (i < 0 || k >= 3) return;
    const r = stays.checkIn(comp && i === 0 ? { comp: true } : k === 2 ? { day: true } : { suite: k === 1 });
    if (!r.ok) return rt.say(who, r.why === "poor" ? LINES.poor : r.why === "dayUsed" ? "One day room a day, hon. Tomorrow I'll have another." : LINES.deskSoon, opt);
    rt.burst({ x: rt.lulu.obj.position.x, y: 1.4, z: rt.lulu.obj.position.z }, ["#C62828", "#FFF8E1", "#FFD54F"], 14, 2.0, 0.05);
    // (features/bank: the TKA card — Doris's pitch AFTER the check-in, once a real day, only when she'd qualify; off = nothing)
    if (ctx.bank && ctx.bank.offerAt) { await ctx.bank.offerAt("hotel", { say: l => rt.say(who, l, opt), choose: (q, o2) => rt.choose(who, q, o2, opt) }); if (rt.disposed) return; }
    const j = await rt.choose(who, LINES.key(r.stay.room, r.stay.suite), ["Go up" + small("up the stairs, through the tube"), "Later"], opt);
    if (j === 0) up(rt);
}
