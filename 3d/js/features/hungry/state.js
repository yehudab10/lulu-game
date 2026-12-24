// features/hungry/state.js — 🍽️ what is saved of it, the played day, and what an evening leaves behind (people, paper, phone, ctx.gone).
//   S.cur = the evening she is in the middle of { step, seed, gone: [{ id, how, at }], trust, soup, sp, vote } | null · S.ch = evenings finished (1 = the first)
import { ctx, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, NEWS, HOUSE, N, OUT, CAST2, byId } from "./data.js";
import * as R from "./rules.js";

const OFF = /[?&]hungry=0/.test(location.search);
export const S = store("hungry", { v: 1, cur: null, ch: 0, paid: 0, n: 0, day: null, played: 0, last: null, wait: [], back: 0, keep: null, won: 0, end: "", host: null });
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

/** Evening two: whoever is left, what they remember, where it broke off. */
export function beginTwo() { const k = S.keep; if (!k) return begin(); S.cur = Object.assign({ step: "second", seed: k.seed, gone: k.gone, trust: k.trust, soup: null, sp: null, vote: null, two: 1 }, k.at ? { step: k.at } : {}); S.keep = null; S.n++; saveSoon(); note("begin", { two: 1 }); emit("hungry:begin", { evening: 2 }); return S.cur; }

/** 🥂 Upstairs: side "guest" (she pays for a place) | "host" (it's her evening). */
export function beginUp(side) { S.cur = { step: side, side, seed: (Math.random() * 1e9) | 0, gone: [], trust: {}, soup: null, sp: null, vote: null }; S.n++; saveSoon(); note("begin", { side }); emit("hungry:begin", { side }); return S.cur; }
/** Her evenings' heat now (it cools with the days she plays). */
export const heat = () => (S.host ? R.cooled(S.host.heat, S.played - S.host.day) : 0);
/** How it ended upstairs: guest · told · hosted · raided. Whoever was excused is somewhere by the next day, like everybody. */
export function settleUp(how, d = {}) {
    const c = S.cur; if (!c) return; S.cur = null; S.last = { how, day: S.played, gone: c.gone, seed: c.seed }; if (how === "hosted") S.host = { heat: d.heat, day: S.played, n: ((S.host && S.host.n) | 0) + 1 }; if (how === "raided" || how === "told") { S.host = null; S.shut = S.played + 3; }
    for (const g of c.gone) { const p = CAST2.find(x => x.id === g.id); try { if (p && ctx.gone && ctx.gone.add) ctx.gone.add({ id: `hungry:${p.name.toLowerCase().replace(/[^a-z]+/g, "-")}`, name: p.name, key: p.key, colors: p.colors, by: "hungry", why: "Was excused from a dinner.", first: [`${p.hi} That was before. Now I have a cart.`], again: ["Don't send me anything from upstairs."] }); } catch (e) { /* no list */ } }
    S.wait.push({ at: S.played + 1, how }); saveSoon();
    if (how === "told" || how === "raided") { letOutAll(); try { if (ctx.feds && ctx.feds.fact) ctx.feds.fact("house", how === "raided" ? "A lever, eleven fingers and a duck" : "What she told them about the house", how === "raided" ? 2 : 0); } catch (e) { /* none */ } }
    if (how === "raided") { try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(["RUNNING A HOUSE NOBODY LEAVES HUNGRY"]); } catch (e) { /* no law */ } try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ head: NEWS.raided.head, size: 2, src: "hungry" }); } catch (e) { /* no paper */ } }
    try { if (ctx.react && ctx.react.did) ctx.react.did("hungry:" + how, { guest: { trusted: -1 }, told: { trusted: 2, kind: 1 }, hosted: { feared: 2, trusted: -1 }, raided: { feared: 1, trusted: -2, wild: 1 } }[how] || {}, ["gold"], "hungry"); } catch (e) { /* no react */ }
    emit("hungry:done", { how, side: c.side, n: c.gone.length, a: "", b: "", take: d.take | 0 }); note("done", { how }); if (how === "told") emit("hungry:told", {});
}
/** The law orders dessert: whoever is still at that table is out as well. */
const letOutAll = () => { if (S.keep) return; try { if (ctx.gone && ctx.gone.all("hungry").some(e => e.place === "seconds")) letOut(); } catch (e) { /* no list */ } };

const text = (from, emoji, msg, color) => { try { if (ctx.phone && ctx.phone.text) ctx.phone.text({ from: `${emoji} ${from}`, emoji, color, msg, thread: "hungry:" + from, title: from, need: true, dur: 4.6 }); } catch (e) { /* no phone */ } note("text", { from, msg }); };
/** Our place in that list (at boot too: before features/gone looks whether everybody's place still exists). */
export function ourPlace() { try { const G = ctx.gone; if (G && G.addPlace && !G.place("seconds")) G.addPlace("seconds", { name: "a dinner that isn't over", region: "us", room: true }); } catch (e) { /* no list */ } }
/** Into the list of everybody who has vanished (features/gone): at the house (its own room, nobody stands there yet), or somewhere she can meet them. */
function hide(c, place) {
    if (!c || c.host) return; try { const G = ctx.gone; if (!G || !G.add) return; ourPlace();
        G.add(Object.assign({ id: "hungry:" + c.id, name: c.name, key: c.key, colors: c.colors, by: "hungry", why: "Was excused from a dinner.", place }, place === "seconds" ? {} : NEWS.zelnikOut)); } catch (e) { console.warn("[hungry] gone", e); }
}
const inList = id => { try { return !!ctx.gone.get("hungry:" + id); } catch (e) { return false; } };
/** Dessert was served: everybody is out, and somewhere, and glad (data.js › OUT). */
function letOut() { for (const id in OUT) { const c = byId(id), [place, line] = OUT[id]; try { const G = ctx.gone; if (!G || !G.add) return; if (!place) { if (G.back) G.back("hungry:" + id, "home"); continue; } const was = G.get("hungry:" + id); if (!was || was.place === "seconds") { G.add({ id: "hungry:" + id, name: c.name, key: c.key, colors: c.colors, by: "hungry", why: "Stayed for dinner. Until dessert.", place, first: [line], again: [line] }); G.move("hungry:" + id, place); } } catch (e) { console.warn("[hungry] out", e); } } emit("hungry:out", { how: S.end }); note("out", {}); }
/** how: "won" | "dessert" (the story's two ends) · "interval" (she sat through the evening) · "excused" (the chute) · "left" (the coat). */
export function settle(how) {
    const c = S.cur; if (!c) return; if (c.side) return settleUp("guest"); S.cur = null; S.last = { how, day: S.played, gone: c.gone, trust: c.trust, soup: c.soup, vote: c.vote, seed: c.seed }; if (how === "interval") { S.ch = Math.max(S.ch, 1); S.keep = { seed: c.seed, gone: c.gone, trust: c.trust }; } if (c.two && how === "left") S.keep = { seed: c.seed, gone: c.gone, trust: c.trust, at: c.step }; if (how === "won" || how === "dessert") { S.ch = 2; S.end = how; S.keep = null; } if (how === "excused") S.back = S.played + 1;
    S.wait.push({ at: S.played + 1, how, zelnik: c.gone.some(g => g.id === "zelnik") && !S.told }); if (c.gone.length) S.told = 1; saveSoon();
    if (how === "dessert") letOut(); else for (const g of c.gone) if (!inList(g.id)) hide(byId(g.id), "seconds"); if (how === "won") S.wait.push({ at: S.played + 2, out: 1 }); saveSoon();
    const kind = c.soup && c.soup.gave && c.soup.gave.length ? 1 : 0, saw = c.sp && c.sp.seen && c.sp.seen.length; try { if (ctx.react && ctx.react.did) ctx.react.did("hungry:" + how, how === "dessert" ? { kind: 2, trusted: 2, wild: 1 } : { trusted: kind ? 1 : saw ? -1 : 0, wild: 1 }, ["gold"], "hungry"); } catch (e) { /* no react */ }
    const last = c.gone[c.gone.length - 1]; emit("stat", { id: "hungryEvenings", n: 1 }); emit("hungry:done", { how, n: c.gone.length, a: c.gone[0] ? byId(c.gone[0].id).short : "", b: last ? byId(last.id).short : "", gave: !!kind, evening: c.two ? 2 : 1, carried: !!(c.carry && c.carry.carried), shared: !!(c.forks && c.forks.she), own: !!(c.sp && c.sp.owned), planted: !!(c.sp && c.sp.where && !["lulu", "tray"].includes(c.sp.where)) }); note("done", { how });
}
function morning(w) { if (w.out) { letOut(); text(HOUSE.name, HOUSE.emoji, NEWS.out, HOUSE.color); return; } if (NEWS[w.how] && NEWS[w.how].head) text("The Midwood Shmooze", "🗞️", `${NEWS[w.how].head}. ${NEWS[w.how].say}`, "#37474F"); if (w.zelnik) hide(byId("zelnik"), "tlv-corn"); if (w.zelnik) text("The Midwood Shmooze", "🗞️", `${NEWS.zelnik.head}. ${NEWS.zelnik.say}`, "#37474F"); const U = NEWS[w.how] || {}; text(HOUSE.name, HOUSE.emoji, U.house || NEWS.house[w.how], HOUSE.color); text("Ima", "🥘", U.ima || NEWS.ima[w.how], "#AD1457"); }
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) { if (S.day === d) return; if (S.day != null) S.played++; S.day = d; if (!holy()) { const due = S.wait.filter(w => w.at <= S.played); S.wait = S.wait.filter(w => w.at > S.played); for (const w of due) morning(w); } saveSoon(); }
