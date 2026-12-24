// features/hungry/state.js — 🍽️ what is saved of it, the played day, and what an evening leaves behind (people, paper, phone, ctx.gone).
//   S.cur = the evening she is in the middle of { step, seed, gone: [{ id, how, at }], trust, soup, sp, vote } | null · S.ch = evenings finished (1 = the first)
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, NEWS, HOUSE, N, byId } from "./data.js";
import * as R from "./rules.js";

const OFF = /[?&]hungry=0/.test(location.search);
export const S = store("hungry", { v: 1, cur: null, ch: 0, paid: 0, n: 0, day: null, played: 0, last: null, wait: [], back: 0 });
if (!Array.isArray(S.wait)) S.wait = [];
if (S.cur && (!Array.isArray(S.cur.gone) || !S.cur.step)) S.cur = null;
export const LOG = [], F = { holy: null };
export const note = (k, d) => { LOG.push(Object.assign({ k }, d)); if (LOG.length > 80) LOG.shift(); };
export const live = () => SWITCH.on && !OFF && ctx.enabled("hungry") && !(ctx.G && ctx.G.mode === "dina") && !/^dina/.test(ctx.state || "");
export const holy = () => (F.holy != null ? F.holy : holyNow());
/** What she owes anybody (bank, cards): the kind of person Mr. Swain can see from across the street. */
const debt = () => { try { return (ctx.bank && ctx.bank.debt) | 0; } catch (e) { return 0; } };
export const isHungry = () => R.hungry({ coins: wallet.coins, debt: debt() });
export const isRich = () => { try { return !!(ctx.power && ctx.power.on && ctx.power.rung >= N.rich); } catch (e) { return false; } };
export function begin() { S.cur = { step: "arrive", seed: (Math.random() * 1e9) | 0, gone: [], trust: {}, soup: null, sp: null, vote: null }; S.n++; saveSoon(); note("begin", {}); emit("hungry:begin", {}); return S.cur; }

const text = (from, emoji, msg, color) => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${emoji} ${from}`, emoji, color, msg, thread: "hungry:" + from, title: from, need: true, dur: 4.6 }); } catch (e) { /* no phone */ } note("text", { from, msg }); };
/** how: "interval" (she sat through the evening) · "excused" (the chute) · "left" (the coat). */
export function settle(how) {
    const c = S.cur; if (!c) return; S.cur = null; S.last = { how, day: S.played, gone: c.gone, trust: c.trust, soup: c.soup, vote: c.vote, seed: c.seed }; if (how === "interval") S.ch = Math.max(S.ch, 1); if (how === "excused") S.back = S.played + 1;
    S.wait.push({ at: S.played + 1, how, zelnik: c.gone.some(g => g.id === "zelnik") && !S.told }); if (c.gone.length) S.told = 1; saveSoon();
    for (const g of c.gone) { const p = byId(g.id); if (p.host) continue; try { if (ctx.gone && ctx.gone.add) ctx.gone.add({ id: "hungry:" + p.id, name: p.name, look: { key: p.key, colors: p.colors, wear: p.wear }, why: "excused from a dinner", by: "hungry", where: "dinner" }); } catch (e) { /* no list yet */ } }
    const kind = c.soup && c.soup.gave && c.soup.gave.length ? 1 : 0, saw = c.sp && c.sp.seen && c.sp.seen.length; try { if (ctx.react && ctx.react.did) ctx.react.did("hungry:" + how, { trusted: kind ? 1 : saw ? -1 : 0, wild: 1 }, ["gold"], "hungry"); } catch (e) { /* no react */ }
    const last = c.gone[c.gone.length - 1]; emit("stat", { id: "hungryEvenings", n: 1 }); emit("hungry:done", { how, n: c.gone.length, a: c.gone[0] ? byId(c.gone[0].id).short : "", b: last ? byId(last.id).short : "", gave: !!kind, own: !!(c.sp && c.sp.owned), planted: !!(c.sp && c.sp.where && !["lulu", "tray"].includes(c.sp.where)) }); note("done", { how });
}
function morning(w) { if (w.zelnik) text("The Midwood Shmooze", "🗞️", `${NEWS.zelnik.head}. ${NEWS.zelnik.say}`, "#37474F"); text(HOUSE.name, HOUSE.emoji, NEWS.house[w.how], HOUSE.color); text("Ima", "🥘", NEWS.ima[w.how], "#AD1457"); }
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) { if (S.day === d) return; if (S.day != null) S.played++; S.day = d; if (!holy()) { const due = S.wait.filter(w => w.at <= S.played); S.wait = S.wait.filter(w => w.at > S.played); for (const w of due.slice(-1)) morning(w); } saveSoon(); }
