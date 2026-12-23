// features/computer/state.js — 💻 which computers are hers: the save, and the two things that change it (Getzel sells one, Getzel takes one back).
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { ID } from "./data.js";
import * as R from "./rules.js";

export const SV = store(ID, R.blank());
Object.assign(SV, R.sane(SV));
/** Buy `id`: the pocket, the debit card, a credit card (garage/buy.js; never below 0). → { ok, why?, paid? } */
export function buy(id) {
    const why = R.whyNot(SV, id); if (why) return { ok: false, why };
    const price = R.BY_ID[id].price, r = buyExtra("computer", id, price); if (!r.ok) return r;
    R.take(SV, id); saveSoon(); emit("computer:buy", { id, price }); emit("stat", { id: "computersBought", n: 1 }); return { ok: true, paid: price };
}
/** Sell `id` back to Getzel. → coins (0: he doesn't want it) */
export function sell(id) { if (GONE.is(id)) return 0; const n = R.sell(SV, id); if (!n) return 0; wallet.add(n); saveSoon(); emit("computer:sell", { id, n }); return n; }
export function putOnDesk(id) { if (!SV.own.includes(id) || R.BY_ID[id].where !== "desk" || GONE.is(id)) return false; SV.desk = id; saveSoon(); return true; }
/** Which of hers are not here now, and is Getzel's floor model standing in for them (raid.js answers; without it nothing is ever gone). */
export const GONE = { is: () => false, floor: () => false };
export const here = () => SV.own.filter(id => !GONE.is(id));
export const carries = () => R.carries(here());
/** What stands on her own desk: the one she put there, another of hers when that one is away, the floor model, or nothing (null). */
export function onDesk() { if (!GONE.is(SV.desk)) return R.BY_ID[SV.desk]; const o = here().filter(id => R.BY_ID[id].where === "desk"); return o.length ? R.BY_ID[R.best(o)] : GONE.floor() ? R.BY_ID.l14 : null; }
/** The machine a place's computer is: hers on her own desk, else one for everybody. */
export const modelAt = place => (place === "bag" ? R.BY_ID.togo : place === "home" || place === "mine" ? onDesk() : null);
export { R, ctx };
