// features/bunker/state.js — her bunker, kept.
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH } from "./data.js";
import * as R from "./rules.js";

export { R, wallet };
export const SV = store("bunker", R.blank());
R.clean(SV);
/** The guest list (step 2). */
export const LS = store("bunkerList", R.blankList());
Object.assign(LS, R.cleanList(LS));
export const live = () => SWITCH.on && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "");
export const F = { holy: null };
/** Shabbos / Yom Tov: nobody sells. */
export const rest = () => (F.holy != null ? F.holy : holyNow());
export const fmt = n => Math.round(n).toLocaleString("en-US");
export const fill = (t, v = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
export const pick = a => a[Math.floor(Math.random() * a.length)];
/** Pay for something the rules allowed: do(purse) → coins or −1. → was it done */
export function pay(act, why) {
    const n = act(wallet.coins); if (n < 0) return false;
    if (n > 0) { wallet.spend(n); H.toast(`−${fmt(n)} 💰`, "red"); }
    saveSoon(); emit("bunker:" + why, { n }); return true;
}
export { saveSoon };
