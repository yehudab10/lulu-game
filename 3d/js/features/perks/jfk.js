// features/perks/jfk.js — ✈️ WHY GO TO JFK (features/airport is the other account's: everything here goes through its public
// hooks — the terminal's `addBuilder`, `ctx.airport.spans()` — and cars' `safeSpot`):
//   🎫 LAY LOW — the last-minute ticket stand by the departures board: a ticket out of town (JFK.layLow coins, once a real day): a comic "she was
//      away" beat, she walks back in through ARRIVALS, the heat is gone (law's clearHeat), rested, hearts full. Not with a
//      real cop already in the hall.
//   🛍️ DUTY-FREE — a cart in the hall: ☕ an espresso (Coffee) · 🕶️ aviators (Low profile); through garage/buy.js (Charm applies).
//   🅿️ LONG-TERM PARKING — a car she leaves in JFK's landside is never towed (cars' safeSpot).
import { ctx, on } from "../../core/ctx.js";
import { LAP } from "../../world.js";
import { buyExtra } from "../garage/buy.js";
import { wallet } from "../../core/save.js";
import { heal } from "../../core/driving.js";
import * as H from "../../hud.js";
import { give, once, log } from "./index.js";
import { L, JFK } from "./data.js";

const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (o[k] != null ? o[k] : m));
const note = (ev, d = {}) => { log.push(Object.assign({ ev, t: Date.now() }, d)); if (log.length > 60) log.shift(); };
const AGENT = { emoji: "🎫", color: "#1F3A5F" };

// ── 🅿️ long-term parking ──
/** A saved car spot (cars' record) in JFK's landside? (the airport's stretch of the lap, well off the highway) */
export function atJfk(r) {
    const A = ctx.airport;
    if (!r || !r.hw || !A || !A.spans) return false;
    const d = Math.abs(r.hw.d || 0);
    if (d < 30) return false;
    for (const sp of A.spans()) { const u = (((r.hw.ls - sp.a) % LAP) + LAP) % LAP; if (u <= sp.b - sp.a) return true; }
    return false;
}
on("boot", () => { try { if (ctx.cars && ctx.cars.safeSpot) ctx.cars.safeSpot(atJfk); } catch (e) { console.warn("[perks] parking", e); } });
// (the first time a day she steps out of a car inside the landside: one line saying so)
on("state", e => { if (e && e.to === "footRun" && e.from === "playing" && ctx.airport && ctx.airport.inside && once("jfkParking")) setTimeout(() => H.toast(L.parking, "", { key: "perks:parking" }), 900); });

// ── 🎫 lay low ──
/** ci/freedom: a second lay-low the same day — the odds a cop at arrivals knows her face (heat stays; the fare is gone). */
export const LAYLOW2 = { spot: 0.5, force: null };
export async function layLow(rt, api) {
    const d = rt.data || {}, Lw = d.law;
    if (Lw && (Lw.cops || Lw.caught)) { await rt.say("Lulu", L.layLowCops, { emoji: "😬" }); return false; }
    // (ci/freedom, golden rule 14: a second trip in a day is the agent's warning, not a wall — same price, no second rest,
    //  and a cop at arrivals may know the face: LAYLOW2.spot)
    const again = !once("layLow", true);
    if (again) {
        const k2 = await rt.choose("Tickets", L.layLowAgain, [`🎫 Fly out again · ${JFK.layLow} 💰`, "‹ Not today"], AGENT);
        if (k2 !== 0 || rt.disposed) return false;
    } else {
        const k = await rt.choose("Tickets", fill(L.layLowAsk, { n: JFK.layLow }), [`🎫 Fly out · ${JFK.layLow} 💰`, "‹ Not today"], AGENT);
        if (k !== 0 || rt.disposed) return false;
    }
    if (!wallet.spend(JFK.layLow)) { await rt.say("Tickets", "Your card says no. Your card says it LOUDLY.", AGENT); return false; }
    once("layLow");
    // the beat: off she goes … and back through arrivals, three days of Boca later
    if (Lw) { d.law = null; try { rt.def.walkSpeed = api && api.tune ? api.tune.WALK : rt.def.walkSpeed; } catch (e) { /* */ } }
    H.banner(L.layLowCard, 3200, { prio: 2 });
    await rt.wait(0.4);
    const a = rt.spot("arrivalsTalk") || rt.spot("lulu");
    if (a && rt.lulu && !rt.disposed) { rt.lulu.obj.position.x = a.x; rt.lulu.obj.position.z = a.z; }
    let was = false;
    const spotted = again && (LAYLOW2.force != null ? !!LAYLOW2.force : Math.random() < LAYLOW2.spot);
    if (spotted) {
        note("layLow", { was: false, again: true, spotted: true });
        await rt.wait(2.6);
        if (!rt.disposed) await rt.say("Officer Segal", L.layLowSpotted, { emoji: "🛴", color: "#1F3A5F" });
        return true;
    }
    try { if (ctx.law) { was = (ctx.law.wanted | 0) > 0; ctx.law.clearHeat(""); } } catch (e) { console.error("[perks] lay low", e); }
    if (!again) {           // (the rest is once a day — the reward stays capped)
        try { const G = ctx.G; if (G && G.hearts < G.maxHearts) heal(G.maxHearts - G.hearts); } catch (e) { /* */ }
        give("rested", { from: "Boca", quiet: true });
    }
    note("layLow", { was, again });
    await rt.wait(2.6);
    if (!rt.disposed) await rt.say("Lulu", was ? "Back! Tanned, rested, and the cops forgot my face. Bubbe says hi. 🌴" : "Back! Tanned and rested. Nobody was even looking for me. Bubbe says hi anyway. 🌴", { emoji: "✈️" });
    return true;
}
// ── 🛍️ duty-free ──
async function dutyFree(rt) {
    const k = await rt.choose("Duty-free", "🛍️ Tax-free! (Everything costs the same. But TAX-FREE.)", [`☕ Jet-lag espresso · ${JFK.espresso} 💰`, `🕶️ Aviators · ${JFK.aviators} 💰`, "‹ Just looking"], { emoji: "🛍️", color: "#6A1B9A" });
    const pick = k === 0 ? ["espresso", JFK.espresso, "coffee"] : k === 1 ? ["aviators", JFK.aviators, "lowkey"] : null;
    if (!pick || rt.disposed) return false;
    const r = buyExtra("perk", pick[0], pick[1]);
    if (!r.ok) { await rt.say("Duty-free", "Tax-free isn't FREE-free, sweetheart.", { emoji: "🛍️" }); return false; }
    give(pick[2], { from: "duty-free" });
    note("dutyFree", { item: pick[0] });
    return pick[2];
}

/** Where the duty-free cart stands (the terminal's hall: between the food court and the gate, clear of the seats). */
export const CART = { dx: 0, dz: 3.4, from: "foodTalk", r: 1.3 };
/** …and the last-minute ticket stand (landside: before security — a wanted Lulu can reach it). */
export const TICKETS = { dx: 2.4, dz: 0.6, from: "board", r: 1.2 };
function builder(rt, api) {
    // 🎫 last-minute tickets, beside the departures board (its own ✋: the desks + the board keep theirs)
    const bd = rt.spot(TICKETS.from);
    if (bd) rt.hot({ id: "perks:tickets", x: bd.x + TICKETS.dx, z: bd.z + TICKETS.dz, r: TICKETS.r, label: `🎫 Lay low by the last-minute tickets`, action: r => layLow(r, api) });
    const s = rt.spot(CART.from);
    if (s) rt.hot({ id: "perks:dutyfree", x: s.x + CART.dx, z: s.z + CART.dz, r: CART.r, label: "🛍️ Browse the duty-free cart", action: r => dutyFree(r) });
}
on("boot", () => { try { const T = ctx.airport && ctx.airport.terminal; if (T && T.addBuilder) T.addBuilder(builder); } catch (e) { console.warn("[perks] terminal", e); } });

export const JFKX = { atJfk, layLow, dutyFree, CART, TICKETS };
