// features/hotel/wake.js — 🌅 HER DAY CAN START AT THE HOTEL (the owner: "live in luxury for a bit… a day that can START
// there"). After she has SLEPT in her room (room.js › sleep), the next run she starts from the title — while the stay is
// still on (until noon the next real day) — begins in her room at the TKA, in the morning: sunrise in the window, Manny
// with breakfast; out of the lobby doors she's on foot on the red carpet, her car at the kerb. Once a stay.
//
// How (no edit to features/world or features/airport): a runStart hook that runs BEFORE world's home start (priority −90 >
// −100) marks the start `quick` (world's depart steps aside for quick starts) and sets G.introStart. That start plans the
// airport through its own debug placement (the same fixed-data spot its search would find — the search is stopped so it
// doesn't plan twice), puts her car in the kerb lane by the hotel, builds the airport + the hotel, and walks her into the
// lobby with { wake: true }. If anything isn't there, it returns false: the normal 3-2-1 start on the highway.
import { ctx, hook, emit } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { AT, HEAD } from "./data.js";

const KERB_LANE = 193.5;
export const WAKE = { n: 0, last: "" };

export function installWake({ stays, build, enter, dina }) {
    hook("runStart", (G, opts) => {
        const s = stays.current();
        if (!s || !(s.slept > 0) || s.woke) return;
        if (!opts || opts.quick || (ctx.state !== "title" && !(opts.restart || opts.home))) return;
        if (G.mode !== "cruise" || G.tutorial || dina() || (ctx.party && ctx.party.active)) return;
        const A = ctx.airport;
        if (!A || !A.on || !A.debug || !A.debug.placeAt) return;
        opts.quick = true;                  // (world's home start: not today — she wakes up at the hotel)
        G.introStart = () => wakeStart(G, s);
    }, -90);

    function wakeStart(G, s) {
        const A = ctx.airport, car = ctx.car;
        try {
            const s0 = Math.max(A.debug.AIR.first, (G.startS || 0) + 2600);
            const E = A.debug.placeAt(s0, { rebuild: false });
            if (E == null) { WAKE.last = "no spot"; return false; }
            if (A.debug.S) A.debug.S.search = null;          // (its own search would plan the same spot again: stopped)
            const F = A.debug.frame(E), p = F.world(AT.f, KERB_LANE, {}), h = F.yaw(1, 0);
            const n = ctx.world.highway.nearest(p.x, p.z, E + 330 + AT.f, {});
            car.place(p.x, p.z, h); car.s = n.s; car.d = n.d;
            car.vx = car.vz = car.vF = 0;
            car.showDriver(false);
            G.lastS = G.startS = car.s;
            ctx.world.prebuild(car.s);
            A.debug.buildNow();
            if (!build()) { WAKE.last = "no hotel"; return false; }
            s.woke = true; saveSoon();
            // ⏰ the concierge's wake-up call (concierge.js): she wakes up Rested, with coffee (features/perks)
            if (s.wake && ctx.perks && ctx.perks.give) { try { ctx.perks.give("rested", { mins: 120, from: "hotel" }); ctx.perks.give("coffee", { from: "hotel", quiet: true }); } catch (e) { console.warn("[hotel] wake call", e); } emit("hotel:wakeCall", {}); }
            WAKE.n++; WAKE.last = "ok";
            emit("world:homeStart", { mode: G.mode, first: false, friday: false, via: "hotel", at: "hotel" });
            return enter({ wake: true }) !== false;
        } catch (e) { console.error("[hotel] wake", e); WAKE.last = String(e && e.message || e); return false; }
    }
    return { wakeStart };
}
/** Where she stands when she walks out of the lobby on a wake-up morning (hotel-local): the carpet by the doors. */
export const WAKE_DOOR = { x: HEAD.door.x, z: HEAD.door.z };
