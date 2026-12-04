// features/hotel/stay.js — 🛏️ STAYS: checking in at the front desk (a paid night through the shared wallet — garage/buy.js'
// buyExtra, never below 0 — or a COMP from the casino, ctx.hotel.comp), the key, and how long a stay lasts.
//
// A stay is booked on a REAL day (the device's date) and lasts until noon the next real day: that evening and the next
// morning the tube takes her to her room (room.js). Paying again while a stay is on isn't offered. A comp is used up when
// she checks in with it. Everything here is the hotel's own save ("hotel"): no relay, nothing shared.
import { ctx, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { STAY, DESK, LINES } from "./data.js";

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
        /** Book a stay → { ok, stay?, why? }. kind "room" | "suite"; comp: use the oldest comp (free). */
        checkIn({ suite = false, comp = false } = {}) {
            if (api.current()) return { ok: false, why: "booked" };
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
            SAVE.stay = { day: dayKey(d), until, suite: !!suite, from, room: suite ? STAY.suiteNo : STAY.rooms[Math.floor(Math.random() * STAY.rooms.length)], robe: false, rs: 0, slept: 0 };
            SAVE.stays = (SAVE.stays | 0) + 1;
            saveSoon();
            emit("hotel:checkin", { suite: !!suite, from, room: SAVE.stay.room, nights });
            emit("stat", { id: "hotelStays", n: 1 });
            return { ok: true, stay: SAVE.stay };
        },
        /** Leave early (the desk's "check out"). */
        checkOut() { if (!SAVE.stay) return false; SAVE.stay = null; saveSoon(); emit("hotel:checkout", {}); return true; },
    };
    return api;
}

/** The front desk with stays (lounge.js' desk ✋ calls ctx.hotel.desk(rt) after Doris's hello). */
export async function deskTalk(rt, stays, SAVE) {
    const who = DESK.name, opt = { emoji: "🛎️", person: rt.byId.doris };
    const s = stays.current();
    if (s) {
        const i = await rt.choose(who, s.suite ? LINES.deskSuite(s.room) : LINES.deskBack(s.room), ["🚇 Take me up", "🧳 Check out", "👋 Just saying hi"], opt);
        if (i === 0) return rt.data.goRoom && rt.data.goRoom(rt);
        if (i === 1) { stays.checkOut(); return rt.say(who, LINES.checkedOut, opt); }
        return;
    }
    const opts = [`🛏️ A room tonight · ${STAY.room} 💰`, `👑 The Saarinen Suite · ${STAY.suite} 💰`];
    const comp = SAVE.comps[0];
    if (comp) opts.unshift(`🎁 Use my comp (${comp.suite ? "a suite" : "a room"}, ${comp.nights} night${comp.nights > 1 ? "s" : ""})`);
    opts.push("👋 Maybe later");
    const i = await rt.choose(who, comp ? LINES.deskComp : LINES.deskOffer, opts, opt);
    const k = comp ? i - 1 : i;
    if (i < 0 || k >= 2) return;
    const r = stays.checkIn(comp && i === 0 ? { comp: true } : { suite: k === 1 });
    if (!r.ok) return rt.say(who, r.why === "poor" ? LINES.poor : LINES.deskSoon, opt);
    rt.burst({ x: rt.lulu.obj.position.x, y: 1.4, z: rt.lulu.obj.position.z }, ["#C62828", "#FFF8E1", "#FFD54F"], 14, 2.0, 0.05);
    const j = await rt.choose(who, LINES.key(r.stay.room, r.stay.suite), ["🚇 Take me up", "🛋️ In a bit"], opt);
    if (j === 0 && rt.data.goRoom) rt.data.goRoom(rt);
}
