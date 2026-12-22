// features/subway/fare.js — 🪙 THE FARE, and what it means not to pay it: the rules, no three.js. Golden rule 14: nothing here says no. What
// stands in her way is people — an agent who shouts, an officer who may be there today, a camera, regulars — and what comes after.
// Golden rule 5: hopping saves two coins and never pays any (test subwayrules plays 3,000 rides both ways).
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { FARE as F } from "./data.js";

export const S = store("subway", { outside: false });
/** heat: { line → [how well the line knows her, when (ms)] } · owes: rides the agents let her have · hops · warned · card */
for (const [k, v] of Object.entries({ heat: {}, owes: 0, hops: 0, caught: 0, warned: false, card: false, tickets: 0 })) if (S[k] == null) S[k] = v;

export const holy = () => { try { const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null; return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; } };
const nowMs = () => Date.now();
/** How well this line's people know her for it: it fades by half every F.fade real days. */
export function heat(line, at = nowMs()) { const h = S.heat[line]; return h ? h[0] * Math.pow(0.5, Math.max(0, at - h[1]) / 864e5 / F.fade) : 0; }
export function warm(line, n = 1, at = nowMs()) { S.heat[line] = [Math.min(F.heatMax, heat(line, at) + n), at]; saveSoon(); }
/** Is an officer at this station now, and where? Seeded by the station + a 10-minute slot (the same for friends), likelier the better the
 *  line knows her. r1, r2: two numbers 0…1 for the slot. → null | "post" | "pillar" | "plain" */
export function officer(line, r1, r2, at) {
    if (r1 > Math.min(F.cop.max, F.cop.base + F.cop.perHeat * heat(line, at))) return null;
    return heat(line, at) < 1 ? (r2 < 0.6 ? "post" : "pillar") : r2 < 0.3 ? "post" : r2 < 0.65 ? "pillar" : "plain";
}
export const coins = () => { try { return wallet.coins; } catch (e) { return 0; } };

/** What being caught costs → the ticket on the town's ledger (City Hall's window, the phone), unpaid → a summons like any other. */
export function ticket(where, paid) {
    S.caught++; S.tickets++; saveSoon();
    if (paid) return null;
    const T = ctx.cityhall && ctx.cityhall.tax;
    let b = null;
    try { if (T && T.addLine) b = T.addLine("fine", F.bill.replace("{at}", where), F.ticket, { subway: 1 }); } catch (e) { console.error("[subway] ticket", e); }
    if (!b) { try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([F.charge]); } catch (e) { /* no law */ } }
    emit("subway:ticket", { where, amount: F.ticket });
    return b;
}
/** A new played day: a fare ticket unpaid for F.due days goes to court. */
on("cityhall:day", () => {
    const T = ctx.cityhall && ctx.cityhall.tax, L = T && T.ledger;
    if (!L || !L.bills) return;
    for (const b of L.bills) if (b.subway && !b.paid && !b.summoned && L.played - b.at >= F.due) {
        b.summoned = true;
        try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant([F.charge]); } catch (e) { /* no law */ }
        try { if (ctx.phone && ctx.phone.inbox) ctx.phone.inbox.post({ from: "Transit Court", emoji: "🚇", color: "#0D47A1", msg: F.summons, thread: "City Hall" }); } catch (e) { /* no phone */ }
    }
    saveSoon();
});
