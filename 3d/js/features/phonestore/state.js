// features/phonestore/state.js — her phone: the save + the two things that change it (a new phone, a case). Every coin
// goes through features/garage/buy.js (buyExtra: the pocket, the debit card, a credit card — never below 0).
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { ID, BY_ID, CASE_BY_ID } from "./data.js";
import * as R from "./rules.js";

export const SV = store(ID, R.blank());
Object.assign(SV, R.sane(SV));

/** Buy phone `id` at today's price (its price less the trade-in). → { ok, why?, paid? } */
export function buyPhone(id) {
    const why = R.whyNot(SV, id);
    if (why) return { ok: false, why };
    const price = R.priceFor(SV, id), off = R.tradeIn(SV, id), from = SV.model;
    const r = buyExtra("phone", id, price);
    if (!r.ok) return r;
    R.take(SV, id, price);
    saveSoon();
    emit("phonestore:buy", { id, price, off, from });
    emit("phonestore:model", { id });
    emit("stat", { id: "phonesBought", n: 1 });
    return { ok: true, paid: price, off };
}
/** Buy (or put on, if she has it) case `id`. → { ok, why?, paid? } */
export function getCase(id) {
    const c = CASE_BY_ID[id];
    if (!c) return { ok: false, why: "unknown" };
    const price = R.casePrice(SV, id);
    if (price > 0) { const r = buyExtra("phonecase", id, price); if (!r.ok) return r; }
    R.takeCase(SV, id, price);
    saveSoon();
    emit("phonestore:case", { id, price });
    return { ok: true, paid: price };
}
/** Is her phone in a box somewhere (features/computer/raid.js)? Then the one in her hand is an old Mini from the drawer; hers stays hers in the save. */
export const HELD = { fn: () => false };
export const model = () => (HELD.fn() ? BY_ID.mini : BY_ID[SV.model] || BY_ID.mini);
export const can = k => !HELD.fn() && !!R.abilities(SV)[k];
export const caseHex = () => R.caseHex(SV);
/** (tests) put the save back to a fresh one. */
export function reset() { Object.assign(SV, R.blank()); saveSoon(); emit("phonestore:model", { id: SV.model }); }
/** Is it on for her right now? (index.js sets the rule: the switch, not Dina's mode) */
export const LIVE = { fn: () => false };
export const live = () => { try { return !!LIVE.fn(); } catch (e) { return false; } };
export const hasCtx = () => !!ctx.phone;
