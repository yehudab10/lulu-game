// features/law/held.js — ⚖️ WHAT THE COURT HOLDS UNTIL THE VERDICT (ci/paywell). A big crooked job on the sheet: its feature's
// clawback takes coins at the booking (robbery's, heist's — law:booked), and the court HOLDS them. The verdict decides:
// dismissed → all of it comes back · a fine with a lawyer beside her → half · guilty, or a fine with nobody beside her → gone.
// So a lawyer is worth paying for. Never more than was taken (no coins from nowhere); the hot money itself is evidence.
// Out on bail / broken out: the case is still open, the court still holds it, and the same charge isn't taken for twice.
// ctx.law.escrow(n, charges) · ctx.law.holds(charge) → already taken for? · ctx.law.held → coins.
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { COURT_BACK } from "./data.js";

export const HELD = store("lawHeld", { n: 0, keys: [] });
if (!Array.isArray(HELD.keys)) HELD.keys = [];
const clear = () => { HELD.n = 0; HELD.keys = []; saveSoon(); };
/** The share of what's held that comes back. */
export const backShare = (verdict, lawyer) => (verdict === "dismissed" ? COURT_BACK.dismissed : verdict === "fine" && lawyer ? COURT_BACK.fine : 0);

on("law:verdict", e => {
    const n = HELD.n | 0;
    if (!e || (!n && !HELD.keys.length)) return;
    const back = Math.round(n * backShare(e.verdict, e.lawyer));
    clear();
    if (back <= 0) return;
    wallet.add(back);
    emit("law:heldBack", { n: back, of: n, verdict: e.verdict });
    try { H.toast((e.verdict === "dismissed" ? COURT_BACK.all : COURT_BACK.half).replace("{n}", back), "gold", { prio: 3, key: "lawHeld" }); } catch (er) { /* no hud */ }
});
on("law:release", e => { if (e && (e.how === "served" || e.how === "fed")) clear(); });
on("boot", () => {
    if (!ctx.law) return;
    ctx.law.escrow = (n, charges = []) => { HELD.n = (HELD.n | 0) + Math.max(0, Math.round(n || 0)); for (const c of charges || []) if (c && !HELD.keys.includes(c)) HELD.keys.push(c); saveSoon(); };
    ctx.law.holds = c => HELD.keys.includes(c);
    Object.defineProperty(ctx.law, "held", { configurable: true, get: () => HELD.n | 0 });
});
