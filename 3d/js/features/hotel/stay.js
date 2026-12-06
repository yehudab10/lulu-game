// features/hotel/stay.js — 🛏️ STAYS: checking in at the front desk (a paid night through the shared wallet — garage/buy.js'
// buyExtra, never below 0 — or a COMP from the casino, ctx.hotel.comp), the key, and how long a stay lasts.
//
// A stay is booked on a REAL day (the device's date) and lasts until noon the next real day: that evening and the next
// morning the tube takes her to her room (room.js). Paying again while a stay is on isn't offered. A comp is used up when
// she checks in with it. Everything here is the hotel's own save ("hotel"): no relay, nothing shared.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { STAY, STAY2, DESK, LINES } from "./data.js";

const pad = n => String(n).padStart(2, "0");
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Noon on the real day after `d` (ms). */
function checkout(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, STAY.checkoutHour, 0, 0, 0); return x.getTime(); }

export function makeStays(SAVE, now = () => Date.now()) {
    const api = {
        /** The stay she's in right now (booked, not checked out) or null. */
        current() {
            const s = SAVE.stay;
            if (!s || !(s.until > now())) return null;
            return s;
        },
        /** A day room today already? (once a real day) */
        dayUsed() { return SAVE.dayRoom === dayKey(new Date(now())); },
        /** Book a stay → { ok, stay?, why? }. kind "room" | "suite"; comp: use the oldest comp (free); day: a DAY ROOM (STAY2:
         *  a few hours, a nap + a shower, her day goes on; once a real day). */
        checkIn({ suite = false, comp = false, day = false } = {}) {
            if (api.current()) return { ok: false, why: "booked" };
            if (day) {
                if (api.dayUsed()) return { ok: false, why: "dayUsed" };
                const r = buyExtra("hotel", "dayroom", STAY2.day);
                if (!r.ok) return { ok: false, why: r.why || "poor" };
                const d = new Date(now());
                SAVE.dayRoom = dayKey(d);
                SAVE.stay = { day: dayKey(d), kind: "day", until: now() + STAY2.dayHours * 3600000, suite: false, from: "paid", room: STAY.rooms[Math.floor(Math.random() * STAY.rooms.length)], robe: false, rs: 0, slept: 0, napped: 0 };
                SAVE.stays = (SAVE.stays | 0) + 1;
                saveSoon();
                emit("hotel:checkin", { suite: false, from: "paid", room: SAVE.stay.room, nights: 0, kind: "day", until: SAVE.stay.until });
                return { ok: true, stay: SAVE.stay };
            }
            let from = "paid", c = null;
            if (comp) {
                c = SAVE.comps.shift();
                if (!c) return { ok: false, why: "nocomp" };
                suite = !!c.suite; from = c.from || "casino";
            } else {
                const r = buyExtra("hotel", suite ? "suite" : "room", suite ? STAY.suite : STAY.room);
                if (!r.ok) return { ok: false, why: r.why || "poor" };
            }
            const d = new Date(now());
            const nights = c ? Math.max(1, c.nights | 0) : 1;
            const until = checkout(new Date(d.getFullYear(), d.getMonth(), d.getDate() + nights - 1));
            SAVE.stay = { day: dayKey(d), kind: suite ? "suite" : "room", until, suite: !!suite, from, room: suite ? STAY.suiteNo : STAY.rooms[Math.floor(Math.random() * STAY.rooms.length)], robe: false, rs: 0, slept: 0 };
            SAVE.stays = (SAVE.stays | 0) + 1;
            saveSoon();
            emit("hotel:checkin", { suite: !!suite, from, room: SAVE.stay.room, nights, kind: SAVE.stay.kind, until });
            emit("stat", { id: "hotelStays", n: 1 });
            return { ok: true, stay: SAVE.stay };
        },
        /** Leave early (the desk's "check out"). */
        checkOut() { if (!SAVE.stay) return false; const was = SAVE.stay; SAVE.stay = null; saveSoon(); emit("hotel:checkout", { room: was.room, kind: was.kind || "room", early: was.until > now() }); return true; },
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
    const j = await rt.choose(who, LINES.key(r.stay.room, r.stay.suite), ["Go up" + small("up the stairs, through the tube"), "Later"], opt);
    if (j === 0) up(rt);
}
