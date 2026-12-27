// features/purpose/look.js — 👗 HER LOOK (stage 1a). An outfit (features/clothes) is read as dressy points + a style
// (data.js › DRESS / STYLE_OF_SHOP / LEVELS); what that changes:
//   • 🥸 the cops: a change of clothes in a closet / a fitting room she walked into with nobody right behind her, while the
//     cops still know her face → law's changeLook("outfit") (a fugitive out of the jumpsuit: clearHeat). One per visit.
//   • 💬 people: now and then a passer-by's line reads it (dressed for the town, dressed up, dressed like money) — words only.
//   • 🚪 a few fancy doors open for a look (doors in index.js; stage 2's simcha has a door code).
// Reads ctx.clothes (current / pieces / encode); never edits features/clothes.
import { ctx, on, emit } from "../../core/ctx.js";
import * as H from "../../hud.js";
import { DRESS, STYLE_OF_SHOP, STYLE_NAME, LEVELS, LOCAL_LOOK, DISGUISE, L } from "./data.js";

const pieceOf = id => { const P = ctx.clothes && ctx.clothes.pieces; return P ? P.find(p => p.id === id) || null : null; };
/** One piece → { p (dressy points), kill, style } */
export function pieceLook(id) {
    const pc = pieceOf(id);
    if (!pc) return { p: 0, kill: false, style: "plain" };
    const d = DRESS[id];
    const p = typeof d === "number" ? d : d && typeof d.p === "number" ? d.p : pc.shop === "own" ? 0 : 1;
    return { p, kill: !!(d && d.kill), style: (d && d.s) || STYLE_OF_SHOP[pc.shop] || "plain" };
}
/**
 * The look of an outfit ({ slot: pieceId }; default: what she has on) →
 * { pts, kill, lux, level: { id, name, stars }, style, styleName, counts: { style: n } }
 */
export function look(outfit) {
    const o = outfit || (ctx.clothes && ctx.clothes.current ? ctx.clothes.current() : {});
    let pts = 0, kill = false, lux = 0;
    const counts = {};
    for (const k of Object.keys(o || {})) {
        if (k === "jw") continue;          // (her jewelry: features/jewels)
        const whole = !!(pieceOf(o.top) || {}).whole; if (k === "skirt" && whole) continue;          // (under a dress: nobody sees it)
        const pl = pieceLook(o[k]); if (k === "top" && whole) { if (pl.style === "luxury") lux++; counts[pl.style] = (counts[pl.style] | 0) + 1; }          // (one piece, two places)
        pts += pl.p * (k === "top" && whole ? 2 : 1); kill = kill || pl.kill;
        if (pl.style === "luxury") lux++;
        counts[pl.style] = (counts[pl.style] | 0) + 1;
    }
    let level = LEVELS[0];
    for (const lv of LEVELS) if (lv.at > 0 && pts >= lv.at && !kill && (!lv.lux || lux >= lv.lux)) level = lv;
    let style = "plain", best = 1;
    for (const s of Object.keys(counts)) if (s !== "plain" && counts[s] > best) { style = s; best = counts[s]; }
    return { pts, kill, lux, level: { id: level.id, name: level.name, stars: level.stars }, style, styleName: STYLE_NAME[style] || "", counts };
}
/** Is she dressed for `code` ("simcha" | "luxury")? A higher level counts for a lower code. */
export function dressed(code, outfit) {
    const want = LEVELS.findIndex(l => l.id === code);
    if (want <= 0) return true;
    const have = LEVELS.findIndex(l => l.id === look(outfit).level.id);
    return have >= want;
}
/** Her look is "of the town" she's in (≥ LOCAL_LOOK.n pieces of its own shop) → "local" | "other" (the other town's) | "". */
export function townLook(townId, outfit) {
    const want = LOCAL_LOOK.town[townId];
    if (!want) return "";
    const c = look(outfit).counts;
    if ((c[want] | 0) >= LOCAL_LOOK.n) return "local";
    for (const t of Object.keys(LOCAL_LOOK.town)) if (t !== townId && (c[LOCAL_LOOK.town[t]] | 0) >= LOCAL_LOOK.n) return "other";
    return "";
}
/** The one line under a piece / the closet: "Your look: Dressed up · Lakewood classic". */
export const lookLine = (outfit) => { const lk = look(outfit); return L.look(lk.level.name, lk.style !== "plain" ? lk.styleName : ""); };

// ── 🥸 the disguise ──────────────────────────────────────────────────────
const D = { pend: null, log: [] };
const now = () => Date.now();
function wantedNow() {
    const law = ctx.law;
    if (!law) return { any: false };
    return { any: (law.wanted | 0) > 0 || !!law.fugitive, fug: !!law.fugitive, chase: !!law.chasing, bureau: bureauOut() };
}
/** The phone store's Bureau of Beeps has its van down her block (step 2 — roadmap 59 (c)): a change of clothes unseen is a
 *  new look to the van too (it compares ctx.purpose.lookKey() + carKey() itself; purpose only says purpose:disguise). */
function bureauOut() { try { const b = ctx.phonestore && ctx.phonestore.bureau ? ctx.phonestore.bureau() : null; return !!(b && b.step >= 2); } catch (e) { return false; } }
/** An outfit as the cops compare it: her clothes alone. A ring on or off is no new look (features/jewels rides along as `jw`). */
export const clothesKey = o => { try { return ctx.clothes && ctx.clothes.encode ? String(ctx.clothes.encode(Object.assign({}, o || ctx.clothes.current(), { jw: "" }))) : ""; } catch (e) { return ""; } };
/** She walked into a room: was she wanted, and was a cop right behind her (foot's chase within DISGUISE.close m)? */
export function onEnter(live) {
    D.pend = null;
    if (!live) return;
    const w = wantedNow();
    const F = ctx.foot && ctx.foot.debug && ctx.foot.debug.F, ch = F && F.chase && !F.chase.giveUp ? F.chase : null;
    if (!w.any && !ch && !w.bureau) return;
    D.pend = { t: now(), close: !!(ch && ch.dist < DISGUISE.close), was: clothesKey(), said: false };
}
/** clothes:changed → the disguise (once a visit). → "outfit" | "jumpsuit" | "close" | "jewels" | "" */
export function onChange(live, e, sayFn) {
    const P = D.pend;
    if (!live || !P || !e || (e.why !== "closet" && e.why !== "fitting")) return "";
    if (now() - P.t > DISGUISE.window * 1000) { D.pend = null; return ""; }
    const nowCode = clothesKey(e.outfit || {});
    if (nowCode === P.was) return "";                       // (the same clothes back on: nothing changed)
    const w = wantedNow();
    if (!w.any && !w.bureau) { D.pend = null; return ""; }
    if (w.any && P.close) { if (!P.said) { P.said = true; if (sayFn) sayFn(L.outfitClose); } return "close"; }
    // 💎 …and what shines from across the street gives her away, whatever she has on under it (off with it, change again: then it works)
    const jw = w.any && ctx.jewels && ctx.jewels.giveaway ? ctx.jewels.giveaway() : "";
    if (jw) { if (sayFn) sayFn(jw); return "jewels"; }
    D.pend = null;
    let how = "";
    try {
        if (!w.any) how = "bureau";                          // (only the van: the law has nothing to forget)
        else if (w.fug && ctx.law.clearHeat) { ctx.law.clearHeat(L.jumpsuit); how = "jumpsuit"; }
        else if (!w.chase && ctx.law.changeLook) { ctx.law.changeLook("outfit"); how = "outfit"; }
    } catch (err) { console.error("[purpose] disguise", err); }
    if (how) { D.log.push({ how, t: now() }); if (D.log.length > 20) D.log.shift(); emit("purpose:disguise", { how }); }
    return how;
}

// ── 💬 people read it ────────────────────────────────────────────────────
const pick = a => a[Math.floor(Math.random() * a.length)];
/** A passer-by's line about her look right now, or null (most of the time: null — then their own line plays). */
export function lineFor(townId) {
    const lk = look();
    if (lk.level.id === "luxury") return pick(L.money);
    const tl = townLook(townId);
    if (tl === "local") return pick(townId === "lakewood" ? L.localYesh : L.localJapy);
    if (tl === "other") return pick(townId === "lakewood" ? L.offYesh : L.offJapy);
    if (lk.level.id === "simcha") return pick(L.dressed);
    return null;
}
/** The look toast after a change (quiet: one keyed toast, no pop-up). */
export function toastLook() { try { H.toast(lookLine(), "pink", { key: "purpose:look" }); } catch (e) { /* */ } }

export const LOOK = { D, look, dressed, townLook, lineFor, pieceLook, lookLine };
