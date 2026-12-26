// features/space/ways/crook.js: 🕶️ the light half of going up without being asked: what lies about (a laundry bag, a soup crate), what Getsh has under his blanket, the odds that somebody looks twice (rules.js), and what the court calls it. What is played: crookplay.js.
// Nobody is hurt and nobody is shut in: whoever she fools has a nice afternoon, whoever sees through her is a person first and the law after.
import { ctx, on } from "../../../core/ctx.js";
import { saveSoon, wallet } from "../../../core/save.js";
import { CROOK, PAPERS, CAKE } from "./ways-data.js";
import { SHADY as C, COURT } from "./crook-lines.js";
import * as R from "./rules.js";
import { tell, ask, snd } from "./talk.js";
import { soon } from "./load.js";

export const CK = { S: null, note: () => {}, board: null, on: false, rnd: Math.random, now: () => Date.now() / 1000 };
/** How many faces remember hers, now. */
export const heat = () => R.cooled(CK.S.heat, CK.now() - CK.S.heatAt);
export const warm = k => { const S = CK.S; S.heat = Math.min(12, heat() + k); S.heatAt = CK.now(); saveSoon(); };
/** What the odds come to for a trick done this well, with what is sewn into the suit. */
export const odds = (way, q) => 1 - (1 - R.seen(way, q, heat())) * (1 - R.rattles(CK.S.sewn, q));

export function offers(at, who) {
    const S = CK.S, L = [], add = (id, w, label, act) => L.push({ id, who: w, label, act }), play = (w, fn) => async () => { const m = await soon(w); if (!m) return null; CK.on = true; try { return await fn(m.Crook); } finally { CK.on = false; } };
    if (at === "laundry") add("suit", null, C.spot.suit, play("besen", m => m.suitDay()));
    if (at === "crate") add("soup", null, C.spot.soup, play("faivish", m => m.soupDay()));
    if (at === "gate" && S.papers > 0) add("papers", "zanvil", C.show, play("zanvil", m => m.papersDay()));
    if (at === "fence") {
        if (S.been > 0) add("back", "getsh", C.back(R.parcels(S.been, shelf())), sell); else if (!S.sewn && !S.tk) add("parcels", "getsh", C.take, play("getsh", m => m.stuffDay()));
        if (!S.papers) add("buy", "getsh", C.buy(PAPERS), buy); if (!S.tk && !S.bill) add("call", "getsh", C.voice, play("getsh", m => m.callDay()));
    }
    if (at === "yitta" && S.bill) add("cake", "yitta", C.cake(CAKE), cake);
    return L;
}
/** She went up past somebody, and they've counted since: a line instead of hello, till they forget her face. */
export const knows = id => (CK.S && CK.S.last === "crooked" && heat() > 0.25 && C.counted[id]) || null;
/** What still lies on his blanket from her last trips. */
export const shelf = () => R.cleared(CK.S.shelf, CK.now() - CK.S.shelfAt);
async function sell() { const S = CK.S, s = shelf(), n = S.been, p = R.parcels(n, s); S.been = 0; S.shelf = s + n; S.shelfAt = CK.now(); wallet.add(p, "space:parcels"); saveSoon(); snd.done(); CK.note("parcels", "sold", { n, pay: p }); await tell("getsh", s > 6 ? C.sold.full : C.sold.good, "nod"); return p; }
async function buy() { const S = CK.S; const i = await ask("getsh", C.presser, [C.buyYes(PAPERS), "‹ Not now"]); if (i !== 0) return null; if (wallet.coins < PAPERS || !wallet.spend(PAPERS)) { await tell("getsh", C.poor, "shrug"); return null; } S.papers = 1; saveSoon(); snd.good(); await tell("getsh", C.bought, "give"); return true; }
/** The prank comes back: the cake was real, and so is the bill. */
async function cake() { const S = CK.S; if (wallet.coins < CAKE || !wallet.spend(CAKE)) { await tell("yitta", C.cakePoor, "shrug"); return null; } S.bill = 0; S.minds.yitta = 0; saveSoon(); snd.good(); CK.note("call", "even", { who: "yitta" }); await tell("yitta", C.cakePaid, "nod"); return true; }

on("boot", () => { import("../../law/data.js").then(L => {
    const add = (list, rec) => { if (Array.isArray(list) && !list.some(d => d.key === rec.key)) list.splice(list.findIndex(d => d.key === "BANK HEIST") + 1, 0, rec); };
    for (const k in COURT) { const c = COURT[k], key = CROOK.charge[k]; add(L.CHARGE_DIALOGUE, { key, cop: c.cop, lulu: c.lulu }); add(L.CHARGE_DEFENSE, { key, arg: c.arg }); add(L.CHARGE_COURT, { key, prosecutor: [c.prosecutor], judge: [c.judge] }); if (L.CHARGE_WEIGHT && L.CHARGE_WEIGHT[key] == null) L.CHARGE_WEIGHT[key] = 2; }
}).catch(() => { /* no law */ }); });
export const law = () => ctx.law;
