// features/computer/state.js — 💻 which computers are hers: the save, and the two things that change it (Getzel sells one, Getzel takes one back).
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { buyExtra } from "../garage/buy.js";
import { ID } from "./data.js";
import * as R from "./rules.js";

export const SV = store(ID, R.blank());
{ const o = R.sane(SV); for (const k of Object.keys(SV)) if (!(k in o)) delete SV[k]; Object.assign(SV, o); }
/** Buy `id`: the pocket, the debit card, a credit card (garage/buy.js; never below 0). → { ok, why?, paid? } */
export function buy(id) {
    const why = R.whyNot(SV, id); if (why) return { ok: false, why };
    const price = R.BY_ID[id].price, r = buyExtra("computer", id, price); if (!r.ok) return r;
    R.take(SV, id); saveSoon(); emit("computer:buy", { id, price }); emit("stat", { id: "computersBought", n: 1 }); return { ok: true, paid: price };
}
/** Sell `id` back to Getzel. → coins (0: he doesn't want it) */
export function sell(id) { if (GONE.is(id)) return 0; const n = R.sell(SV, id); if (!n) return 0; wallet.add(n); saveSoon(); emit("computer:sell", { id, n }); return n; }
export function putOnDesk(id) { const m = R.BY_ID[id]; if (!SV.own.includes(id) || GONE.is(id) || R.gone(SV, id) || !(m.where === "desk" || m.goes)) return false; if (m.goes) R.put(SV, id, "home"); SV.desk = id; saveSoon(); return true; }
/** Which of hers are not here now, and is Getzel's floor model standing in for them (raid.js answers; without it nothing is ever gone). */
export const GONE = { is: () => false, floor: () => false };
export const here = () => SV.own.filter(id => !GONE.is(id));
/** The laptops in her bag right now (the one she used last first). */
export const bag = () => R.inBag(SV).filter(id => !GONE.is(id));
export const carries = () => bag().length > 0;
/** Somewhere else now: k as in rules.js › put. */
export function put(id, k, o) { const ok = R.put(SV, id, k, o); if (ok) saveSoon(); return ok; }
/** One of Kumquat's extras. → { ok, why? } */
export function buyExtraThing(id) { const x = R.XBY[id]; if (!x || SV.extra.includes(id)) return { ok: false, why: "owned" }; const r = buyExtra("computer", id, x.price); if (!r.ok) return r; SV.extra.push(id); saveSoon(); emit("stat", { id: "computersBought", n: 1 }); return { ok: true, paid: x.price }; }
/** What stands on her own desk: the one she put there, another of hers when that one is away, the floor model, or nothing (null). */
export function onDesk() { if (!GONE.is(SV.desk)) return R.BY_ID[SV.desk]; const o = here().filter(id => R.where(SV, id) === "home"); return o.length ? R.BY_ID[R.best(o)] : GONE.floor() ? R.BY_ID.l14 : null; }
/** The machine a place's computer is: hers on her own desk, else one for everybody. */
export const modelAt = place => (place === "bag" ? R.BY_ID[bag()[0]] || null : place === "home" || place === "mine" ? onDesk() : null);
export { R, ctx };
