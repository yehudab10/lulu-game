// features/realestate/gone.js — 🏛️ A HOUSE OF HERS THAT ISN'T THERE ANY MORE. When a town changes (a landmark, an empty lot to build
// on: town/towns/<id>.js › clearings) the houses in the way go, and somebody may own one. She gets back EVERY coin she put into it, the
// bank is squared by the town, the rent in the mailbox comes along, and her realtor writes. Never a house that isn't there, never a
// loan for it, never a morning that starts on its doorstep.
//   • the doors we know went (GONE): settled wherever she is, before her day starts (boot), and again if a save or the relay brings
//     one back. Test `realestategone` builds both towns with and without their clearings and holds this list to the difference.
//   • any other door the town no longer has: when she's in that town (index.js › compensate).
import { ctx, on, emit } from "../../core/ctx.js";
import { wallet, saveSoon, saveNow } from "../../core/save.js";
import { registry, S } from "./registry.js";
import { tenantOf } from "./rent.js";
import { realtorOf } from "./office.js";
import { log } from "./deal.js";
import { release, SV } from "./server.js";

/** Door id → [its address, its price]. Append only: a save from long ago may still hold one. */
export const GONE = {
    // 2026-12-22: the four empty lots (features/works): nine houses, sixteen front doors
    "midwood:-178:191": ["227 E 8th St", 16000], "midwood:-178:204": ["231 E 8th St", 16000], "midwood:-40:58": ["171 Avenue L", 16000], "midwood:-27:58": ["175 Avenue L", 14700],
    "lakewood:109:215": ["142 Minivan Way", 11000], "lakewood:115:215": ["144 Minivan Way", 10450], "lakewood:127:215": ["148 Minivan Way", 10100], "lakewood:133:215": ["148 Minivan Way", 9900],
    "lakewood:166:88": ["161 Carpool Ln", 9000], "lakewood:171:88": ["163 Carpool Ln", 9000], "lakewood:177:88": ["165 Carpool Ln", 10100], "lakewood:187:89": ["169 Carpool Ln", 11000],
    "lakewood:193:89": ["171 Carpool Ln", 11000], "lakewood:201:88": ["173 Carpool Ln", 9000], "lakewood:206:88": ["175 Carpool Ln", 9000], "lakewood:212:88": ["177 Carpool Ln", 9000],
    // 2026-12-22: the old movie theater on Avenue L (features/cinema): two houses, four front doors
    "midwood:-17:32": ["178 Avenue L", 14700], "midwood:-33:32": ["172 Avenue L", 7000], "midwood:-28:32": ["174 Avenue L", 7000], "midwood:-23:32": ["176 Avenue L", 7000],
    // 2026-12-23: Hoch Air on E 34th St (features/chopper): two houses
    "midwood:98:-9": ["140 E 34th St", 14400], "midwood:98:-22": ["136 E 34th St", 15050],
};
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k), fmt = n => Math.round(n).toLocaleString("en-US");
const loanOf = id => { try { return (ctx.bank && ctx.bank.loanOn && ctx.bank.loanOn(id)) || null; } catch (e) { return null; } };

/** Everything she has put into home h so far: the price in cash, or the down payment + what the mortgage has had of her. */
export function putIn(h) {
    const m = S.mortgage[h.id], L = m ? null : loanOf(h.id), n = v => Math.max(0, Math.round(+v || 0));
    if (m) return n(m.paidIn); if (L) return n(h.paid) + n(L.paid);
    if (h.via === "mortgage") return Math.max(n(h.price), n(h.paid));          // (paid off since)
    return n(h.paid) || n(h.price) || (own(GONE, h.id) ? GONE[h.id][1] : 0);          // (a new phone: only the relay remembers it was hers)
}
/** Home h is gone: the coins, the bank, the tenant, the papers, and her realtor's message. → coins (−1: settled before) */
export function buyBack(h) {
    const id = h.id, done = (S.gone = S.gone && typeof S.gone === "object" ? S.gone : {}), again = !!done[id] && !!h.restored, tn = tenantOf(id), L = loanOf(id), owed = !!(S.mortgage[id] || L);
    const pile = Math.max(0, Math.round((S.rent[id] && S.rent[id].pile) || 0)), back = again ? 0 : putIn(h);
    if (L) { try { ctx.bank.settleSale(id, ctx.bank.payoffFor(id)); } catch (e) { console.error("[realestate] the bank", e); } }          // (the town pays the rest of it)
    delete S.mortgage[id]; delete S.rent[id]; delete S.decor[id]; delete S.bills[id]; done[id] = Date.now();          // (what stood in it is hers everywhere: decor › owns)
    registry.release(id, "demolished"); if (!SV.on) release(id);          // (offline: the relay hears it when it's back)
    if (again) { saveSoon(); return -1; }
    if (back + pile > 0) wallet.add(back + pile); log({ ev: "compensated", id, n: back });
    const address = own(GONE, id) ? GONE[id][0] : h.address; if (tn) emit("realestate:tenant", { id, phase: "out" });
    emit("realestate:owner", { id, from: "lulu", to: null, price: back, why: "demolished", address, town: h.town });
    (S.tell = Array.isArray(S.tell) ? S.tell : []).push({ town: h.town, msg: `Sit down, sweetheart. The town cleared the lot at ${address}, and your house was on it. I stood in that office till they paid back every coin you put in: ${fmt(back)}.${owed ? " They paid off the bank too. You owe nothing." : ""}${tn ? ` ${tn.name} moved in with a cousin${pile ? `, and I took the ${fmt(pile)} out of the mailbox for you` : ""}.` : ""} Come and see me. I'll find you a better one.` });
    saveNow(); return back + pile;
}
/** The doors we know went: is one of them hers? */
export function sweep() { for (const id of Object.keys(S.owned)) if (own(GONE, id)) buyBack(Object.assign({ id }, S.owned[id])); }
/** Her realtor's messages, once she's out and about to read them. */
export function tell() {
    if (!Array.isArray(S.tell) || !S.tell.length || !ctx.phone || !ctx.phone.text) return; const m = S.tell.shift(), R = realtorOf(m.town); saveSoon();
    ctx.phone.text({ from: `${R.emoji} ${R.name}`, need: true, emoji: "🏘️", color: "#8D6E63", msg: String(m.msg), thread: "realtor", dur: 6 });
}
on("boot", () => setTimeout(() => { try { sweep(); } catch (e) { console.error("[realestate] gone", e); } }, 0));
