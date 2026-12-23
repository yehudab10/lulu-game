// features/yacht/rules.js — 🛥️ the ship's money, PURE (Node proves it: tests3d/yachtrules). It costs; it never pays (golden rule 5).
import { PRICE, KEEP, SELL, TRADE, FORCED, TOW_FEE } from "./data.js";
const whole = n => Math.max(0, Math.round(Number(n) || 0));
/** What Mr. Knotkin gives for ship `t` (paid: what she paid for it all in all), each dent off the price. */
export const sellFor = (t, dents = 0) => Math.round(PRICE[t] * SELL * Math.max(0.75, 1 - 0.01 * Math.max(0, dents)));
/** Ship `to` for somebody who hands ship `from` back (null: nothing to hand back). */
export const priceOf = (to, from = null) => (from == null ? PRICE[to] : PRICE[to] - Math.round(PRICE[from] * TRADE));
/** The lines of a week: nights at the dock, the crew by the night, the trips. st: { own, nights, trips, crewGone, towed, repairs } */
export function lines(st, L) {
    if (st.own == null) return st.repairs > 0 ? [[L.repairs || "The yacht · repairs", whole(st.repairs)]] : [];
    const out = [], nt = st.nights | 0;
    if (nt > 0) { out.push([L.dock(nt), whole(KEEP.dock[st.own] * nt / 7)]); if (!st.crewGone) out.push([L.crew, whole(KEEP.crew[st.own] * nt / 7)]); }
    if (st.trips > 0) out.push([L.fuel(st.trips), KEEP.fuel[st.own] * st.trips]);
    if (st.repairs > 0) out.push([L.repairs || "The yacht · repairs", whole(st.repairs)]);
    return out;
}
/** What people do when a statement couldn't be paid `behind` weeks in a row: "" | "letter" | "crew" | "tow" | "auction". */
export const act = behind => (behind <= 0 ? "" : behind === 1 ? "letter" : behind === 2 ? "crew" : behind === 3 ? "tow" : "auction");
/** The harbor's auction: what's left for her after what she owes. */
export function auction(t, owing) { const got = Math.round(PRICE[t] * FORCED), off = Math.min(got, whole(owing)); return { got, off, back: got - off }; }
export const towFee = () => TOW_FEE;
