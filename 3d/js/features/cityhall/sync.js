// features/cityhall/sync.js — 🌍 CITY HALL BETWEEN FRIENDS (ci/protest-sync, the owner's rough-edges round 2026-12-16). The
// small helpers protest.js / inspect.js / story.js / show.js share so two players in the same town see the same street:
//
//   mode()   "party"  friends in a group out in the world (ctx.party in Free Roam / a trip): the group's clock
//            "world"  online, no group, the world clock measured (town/shared.js's rule)
//            ""       solo / offline / a party game: each screen's own clock, exactly as before
//   now()    seconds on that clock (null when "")
//   groupOk()  City Hall's street pieces may run: solo, or with friends out in the world (not in a party race / game)
//   friendsIn(town)  the friends in my group standing in `town` right now: [{ uid, x }] (their d.x extras)
//   setX(k, v)       my extra on the group's update (null clears) — only while in a group
// Nothing new on the wire: the group's extras ride the state each player already sends (party/net.js setX), the world
// clock is the relay's. Old copies ignore the extras and keep their own crowd.
import { ctx } from "../../core/ctx.js";
import { shared as worldShared, clock as worldClock } from "../town/shared.js";

const pt = () => (ctx.party && ctx.party.active ? ctx.party : null);
/** Friends out in the world together (Free Roam / a trip), not a party race or game. */
function inWorldGroup(P) {
    if (!P || !P.inWorld) return false;
    const k = P.activity && P.activity.k;
    return k === "roam" || k === "trip";
}
export function mode() {
    const P = pt();
    if (P) return inWorldGroup(P) && typeof P.clock === "function" ? "party" : "";
    try { return worldShared() ? "world" : ""; } catch (e) { return ""; }
}
export function now() {
    const m = mode();
    return m === "world" ? worldClock() : m === "party" ? ctx.party.clock() / 1000 : null;
}
export const groupOk = () => { const P = pt(); return !P || inWorldGroup(P); };
const zoneOf = p => (p && p.x && typeof p.x.z === "string" ? p.x.z : "");
export function friendsIn(town, ms = 6000) {
    const P = pt(), out = [];
    if (!P || !town || !P.members) return out;
    for (const u of P.members()) {
        if (u === P.uid) continue;
        const p = P.peer(u);
        if (!p || !P.fresh(p, ms) || zoneOf(p) !== town) continue;
        out.push({ uid: u, x: p.x });
    }
    return out;
}
const SENT = {};
export function setX(k, v) {
    const P = pt();
    const key = v == null ? "" : JSON.stringify(v);
    if (!P || !P.setX) { SENT[k] = ""; return; }
    if (SENT[k] === key) return;
    SENT[k] = key;
    try { P.setX(k, v == null ? null : v); } catch (e) { /* not connected */ }
}
