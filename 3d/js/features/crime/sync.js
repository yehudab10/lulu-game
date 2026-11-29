// features/crime — 🌍 THE STREET'S CRIME, THE SAME FOR EVERYONE THERE (ci/crimefix; the coordinator, 2026-11-29: "two
// players at the same table / door see the same thing at the same moment — 0 messages"). The parts of a crime scene that
// aren't anybody's doing run on a common CLOCK + SEED instead of each screen's own timers and dice:
//
//   monte.js    the cups' idle shuffle + Berel's "wins" (her own game at the table stays hers)
//   herring.js  Reb Getzel turning to argue about the kichel (+ the chatter) — the window to swipe is the same window
//   porch.js    the porch pirate: a slot per DOOR on the clock — he walks up to the same door at the same moment for
//               everyone near it, and runs off the same way (what she does about it — tackle, Shomrim — is hers)
//
//   mode()   "world"  online, no group, the world clock measured (town/shared.js's rule: the world seed + ctx.worldClock)
//            "party"  a 🎉 party's Road Trip / Free Roam in the world (the party's seed + clock)
//            ""       solo / offline: each piece keeps its own timers, exactly as before
//   now()    seconds on that clock (null when "")
//   h01(key, k)  one seeded number in [0, 1) for (the seed, key, k) — Math.random() when ""
// What's folded / reported stays local for now (a shared room-state for that is coming from the friends agent).
import { ctx } from "../../core/ctx.js";
import { shared as worldShared, clock as worldClock, h01 as worldH01 } from "../town/shared.js";
import { partyOk } from "./common.js";

export function mode() {
    if (ctx.party && ctx.party.active) return partyOk() && ctx.party.clock && ctx.party.h01 ? "party" : "";
    try { return worldShared() ? "world" : ""; } catch (e) { return ""; }
}
export function now() {
    const m = mode();
    return m === "world" ? worldClock() : m === "party" ? ctx.party.clock() / 1000 : null;
}
export function h01(key, k = 0) {
    const m = mode();
    if (m === "world") return worldH01("crime:" + key, k);
    if (m === "party") return ctx.party.h01("crime:" + key, k);
    return Math.random();
}
/** A seeded pick from a list. */
export const pickAt = (list, key, k = 0) => list[Math.min(list.length - 1, Math.floor(h01(key, k) * list.length))];
