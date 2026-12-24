// features/latelulu/counter.js — 🪟 AT WINDOW 2 (features/insure/window2.js › EXTRA): the policy on her, sold once; the envelope for cousin Lou; and the day she walks in without a mustache.
import { ctx } from "../../core/ctx.js";
import { wallet, saveSoon } from "../../core/save.js";
import * as H from "../../hud.js";
import { sfx, tone, noise } from "../interiors/fx.js";
import { EXTRA, paper } from "../insure/window2.js";
import { FEIN } from "../insure/data.js";
import { wear } from "../broadway/onstage.js";
import { L, ZW, CHARGE } from "./data.js";
import * as R from "./rules.js";
import { S, live, holy, step, back, pick, roll, note, gone, hush } from "./index.js";
import { emit } from "../../core/ctx.js";

const O = rt => ({ emoji: FEIN.emoji, color: FEIN.color, person: rt.byId[FEIN.id] }), fein = (rt, t) => rt.say(FEIN.name, t, O(rt)), fmt = n => `${Math.round(n).toLocaleString("en-US")} 💰`;
/** Mr. Zweifel comes out of the back. */
function zweifel(rt) { if (rt.byId[ZW.id]) return rt.byId[ZW.id]; const z = rt.person(ZW.id, ZW.model, { x: -5.35, z: -1.55, ry: Math.PI * 0.85 }, { name: ZW.short, colors: ZW.colors, collide: false }); try { rt.own({ dispose: wear(z.p, ZW.wear) }); } catch (e) { /* no hat */ } return z; }
const zsay = (rt, t) => rt.say(ZW.name, t, { emoji: ZW.emoji, color: ZW.color, person: zweifel(rt) });

EXTRA.push((rt, F, two) => {
    if (!live() || holy()) return []; const rows = [];
    if (S.step === "cheque") rows.push([L.rowCheque, () => cheque(rt)]); if (S.step === "rich") rows.push([L.rowBack, () => comeBack(rt)]);
    if (!S.step) rows.push([L.row, () => sellLife(rt, F, two)]);
    return rows;
});
async function sellLife(rt, F, two) {
    if (S.end) return fein(rt, pick(L.never)); if (S.tries) await fein(rt, L.again); else for (const t of L.pitch) { await fein(rt, t); if (rt.disposed) return; }
    if (await rt.choose(FEIN.name, L.who, L.whoRows, O(rt)) !== 0) return; await fein(rt, L.whoSay); const i = await rt.choose(FEIN.name, L.tiers, R.TIERS.map(L.tier).concat(L.tierNo), O(rt)), T = R.TIERS[i]; if (!T || rt.disposed) return; if (i === 2) zweifel(rt);
    await fein(rt, L.warn[i]); if (wallet.coins < T.price) { sfx.deny(); return fein(rt, L.poor); }
    const yes = await paper(rt, F, { head: "NEBECH MUTUAL", title: "POLICY: HER, LOST", big: L.small, price: `${T.pays.toLocaleString("en-US")} coins, to cousin Lou` }); F.to(two, { k: 5 }); if (!yes || rt.disposed || !wallet.spend(T.price)) return; H.setCoins(wallet.coins);
    Object.assign(S, { tier: i, sus: T.sus, night: 0, slept: false, pays: 0, tash: 0.5, witness: "" }); step("policy"); saveSoon(); note("policy", { tier: i }); await fein(rt, L.signed); if (!rt.disposed) await rt.say("Lulu", L.hint, { emoji: "💁‍♀️" });
}
async function cheque(rt) {
    const T = R.TIERS[S.tier] || R.TIERS[0]; for (const t of L.cheque) { await fein(rt, t); if (rt.disposed) return; } noise(0.5, 0.3, 200); tone(70, 0.3, "sine", 0.2, 40); await fein(rt, L.chequeNo); if (rt.disposed || S.step !== "cheque") return;
    // (the record first, then the coins: a page closed in between can never be paid twice)
    S.pays = T.pays; step("rich"); saveSoon(); wallet.add(T.pays); H.setCoins(wallet.coins); sfx.fanfare ? sfx.fanfare() : sfx.coin(); H.toast(`+${fmt(T.pays)}`, "gold"); emit("late:paid", { n: T.pays }); note("paid", { n: T.pays });
}
async function comeBack(rt) {
    if (!gone()) return; hush(true); try { await inPerson(rt); } finally { hush(false); }
}
async function inPerson(rt) {
    const o = O(rt); if (rt.byId[FEIN.id]) rt.byId[FEIN.id].p.act("panic"); for (const t of L.backHello) { await fein(rt, t); if (rt.disposed) return; } zweifel(rt); await fein(rt, L.story); if (rt.disposed) return; const pays = S.pays;
    const i = await rt.choose(ZW.name, "Well?", L.stories.map(s => s[0]).concat(L.caseRows.give.replace("Go to window 2 and g", "G"), "‹ Lou again. Wrong window"), { emoji: ZW.emoji, color: ZW.color, person: zweifel(rt) }); if (rt.disposed || i < 0 || i > 3) return;
    if (i === 3) { await fein(rt, L.give[0]); const n = back("give", R.costs.give(pays)); await fein(rt, L.give[1](pays - n)); try { if (ctx.react && ctx.react.did) ctx.react.did("late:give", { trusted: 2 }, ["gold"], "trade"); } catch (e) { /* no react */ } return; }
    await zsay(rt, L.stories[i][1]); if (rt.disposed) return; const p = R.provesBack(S.sus);
    if (roll("back") < p) { await zsay(rt, pick(L.storyNo)); back("caught", R.costs.caught(pays)); arrest(rt); return; }
    const n = back("story", R.costs.story(pays)); H.toast(`−${fmt(n)}`, "red"); void o; return fein(rt, L.storyOk(n));
}
/** Proven: the same federal words as any insurance fraud. She walks out of the room into it. */
export function arrest(rt) { note("arrest", {}); try { if (ctx.law) { ctx.law.addWarrant([CHARGE.name]); if (rt && !rt.disposed) Promise.resolve(rt.leave()).then(() => setTimeout(() => { try { if (ctx.state === "footRun") ctx.law.arrest([CHARGE.name], { onFoot: true }); } catch (e) { console.warn("[late] arrest", e); } }, 900)); } } catch (e) { console.warn("[late] arrest", e); } }
