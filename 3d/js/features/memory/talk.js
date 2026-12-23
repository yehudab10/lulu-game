// features/memory — 🗣️ THE TALK OF THE BLOCK (ci/polish-home, roadmap 92). The street knew one thing about her (a burglary) and
// said it for ever; 💬 SAY HI was one small pool whether she was the mayor, on the run or on Broadway. Now what she DOES is
// what people talk about, for a few days, and then something else is:
//   • a deed is heard from the events the features already emit (TOLD below — a new feature adds a row to talk-data.js + a line here,
//     or calls ctx.blocktalk.about("id", "what it was")) and kept in her save (≤ 12, by real days)
//   • standing facts (she's the mayor, she's wanted, generous / feared by features/react) are asked for when a line is needed
//   • ctx.blocktalk.line(channel) → a line | null:  hi (to her face) · pass (muttered as she goes by) · chat (two people: [a, b]) · kid ·
//     ima / dina (home) · door (a neighbour opening up) · lulu (to herself). The loudest and freshest first, never the same line twice
//     running. Only words: nothing here pays, costs, or changes what anybody does.
// Its sister is ctx.talk (features/connect/talk.js: what a person says TO her, once: a shop's person, 💬 SAY HI, Ima as she walks in).
// Theirs goes first; what they know as a tale (TALE below → its id there) is never said to her face a second time from here.
// Her own story: the lines are said on HER screen (a friend beside her has her own).
import { ctx, on } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { TALK, STROLL, MINE, TALE } from "./talk-data.js";

const S = store("blocktalk", { v: 1, log: [] });
if (!Array.isArray(S.log)) S.log = [];
const DAY = 86400000, MAX = 12, said = Array.isArray(S.said) ? S.said : (S.said = []);      // (kept: every start of the game was a head with nothing in it, and the same three thoughts came first)
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const pick = l => l[Math.floor(Math.random() * l.length)];

/** She did something worth talking about. what: the {x} of its lines. */
export function about(id, what = "") {
    const T = TALK[id];
    if (!T || dina()) return false;
    S.log = S.log.filter(e => e && TALK[e.id] && e.id !== id && Date.now() - e.at < 7 * DAY);
    S.log.unshift({ id, at: Date.now(), x: String(what || "").slice(0, 40) });
    S.log.length = Math.min(S.log.length, MAX); saveSoon();
    return true;
}
const forget = id => { const n = S.log.length; S.log = S.log.filter(e => e.id !== id); if (S.log.length !== n) saveSoon(); };

/** What's being said about her right now: [{ id, x, k (how loud) }], loudest first. */
export function topics() {
    const L = [], now = Date.now(), live = (id, x = "") => L.push({ id, x, k: TALK[id].w });
    if (ctx.law && (ctx.law.wanted || ctx.law.chasing)) live("wanted");
    try { const t = ctx.town && ctx.town.active ? ctx.town.id : "midwood"; if (ctx.careers && ctx.careers.civic && ctx.careers.civic.mayorOf(t) === "lulu") live("mayor"); } catch (e) { /* no election */ }
    for (const e of S.log) { const T = TALK[e.id]; if (!T || !T.days) continue; const age = (now - e.at) / DAY; if (age >= 0 && age < T.days) L.push({ id: e.id, x: e.x, k: T.w * (1 - 0.6 * age / T.days) }); }
    try { if (ctx.react && ctx.react.is) { if (ctx.react.is("feared")) live("feared"); else if (ctx.react.is("generous")) live("generous"); } } catch (e) { /* no react */ }
    return L.sort((a, b) => b.k - a.k);
}
const fill = (l, x) => Array.isArray(l) ? l.map(s => fill(s, x))
    : l.replace(/\{x1\}/g, x || "Goldberg").replace(/\{x\}('?)/g, (m, q) => (x ? plural(x, q, l) : "it") + q);
// (a family's name is plural in "the {x}": "the Katzes", "the Katzes' kitchen" — everything else as it is)
let fam = false;
const plural = (x) => (fam ? x + (/(s|z|x|sh|ch)$/i.test(x) ? "es" : "s") : x);
/** The town (connect/talk.js) already tells this one to her face. */
const theirs = id => !!(ctx.talk && ctx.talk.on && TALE[id] && TALE[id].some(t => ctx.talk.has(t, TALK[id].days || 5)));
/** Ima (…) has something to tell her that she hasn't said yet. */
export const hasNews = kind => !!(ctx.talk && ctx.talk.waiting && ctx.talk.waiting(kind));
/** A line for `channel`, or null when nobody has anything to say (fresh: nor when it has all been said just now). */
export function line(channel, { fresh: only = false } = {}) {
    if (dina()) return null;
    if (channel === "ima" && ctx.talk) { const l = ctx.talk.line("ima", { where: "home" }); if (l) return l; }
    const face = channel === "hi" || channel === "ima";
    // (what she overhears isn't said twice: once a story's been told on the street, they talk about something else for a while)
    const once = only || channel === "chat" || channel === "pass" || channel === "lulu";
    const T = topics().filter(t => TALK[t.id][channel] && !(face && theirs(t.id)) && (!once || TALK[t.id][channel].some(l => !said.includes(l))));
    if (!T.length) return null;
    // (the loudest gets the most words, not all of them)
    let r = Math.random() * T.reduce((s, t) => s + t.k * t.k, 0), t = T[0];
    for (const c of T) if ((r -= c.k * c.k) <= 0) { t = c; break; }
    const all = TALK[t.id][channel], fresh = all.filter(l => !said.includes(l)), l = pick(fresh.length ? fresh : all);
    said.push(l); if (said.length > 24) said.shift();
    fam = t.id === "burglar" || t.id === "package";
    return fill(l, t.x);
}
/** Her own life, as she'd think about it on the way somewhere. → [lines that are true now] */
export function mine() {
    const q = (f, or = 0) => { try { return f() || or; } catch (e) { return or; } }, G = q(() => ctx.guests.debug.S, {});
    const c = { homes: q(() => ctx.realestate.count()), tenants: q(() => ctx.realestate.owned().filter(h => ctx.realestate.tenant(h.id)).length), shop: q(() => ctx.playershops.mine().length), arrests: q(() => G.law.n), nurse: q(() => ctx.careers.has("nurse")),
        cop: q(() => ctx.careers.has("cop")), pet: q(() => (ctx.pets.mine().find(x => x && x.name) || {}).name, ""), coins: q(() => wallet.coins), party: q(() => Object.keys(G.plate).length) };
    return MINE.flatMap(m => { const v = m.has(c); return v ? m.say.map(l => l.replace(/\{(\w+)\}/g, (a, k) => (v[k] != null ? v[k] : ""))) : []; });
}
/** What she says to herself, walking in town: about what she did, or about the hour. */
export function musing() {
    const own = Math.random() < 0.5 ? line("lulu") : null;
    if (own) return own;
    const h = ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : 12;
    const city = ctx.town && ctx.town.active && ctx.town.id === "manhattan", late = h >= 21.5 || h < 5, home = !(ctx.region && ctx.region.abroad);
    const L = city ? STROLL.any.concat(STROLL.city, late ? STROLL.cityNight : []).filter(l => !said.includes(l)) : !home && late ? STROLL.any.filter(l => !said.includes(l)) : STROLL.any.concat(h >= 5 && h < 9 ? STROLL.morning : h >= 18 && h < 21.5 ? STROLL.evening : h >= 21.5 || h < 5 ? STROLL.night : []).filter(l => !said.includes(l));
    const my = home && !city && Math.random() < 0.4 ? mine().filter(l => !said.includes(l)) : [];
    const l = pick(my.length ? my : L.length ? L : STROLL.any); said.push(l); if (said.length > 24) said.shift();
    saveSoon();
    return l;
}

// ── who tells: the features' own events ──────────────────────────────────
const nice = s => String(s || "").trim();
const TOLD = {
    "law:booked": () => about("booked"),
    "law:release": e => { if (e && e.how === "escape") { forget("booked"); about("escaped"); } },
    "cop:chase": e => { if (e && e.active === false && e.result && e.result !== "busted" && (S.stars | 0) >= 3) about("chase"); if (e && e.active) S.stars = Math.max(1, e.heat | 0); },
    "homes:report": e => about("burglar", e && e.name),
    "crime:porch": e => { if (e && e.phase === "back") about("package", (e.id && ctx.homes && ctx.homes.debug && ctx.homes.debug.byId ? (ctx.homes.debug.byId(e.id) || {}).name : "") || ""); },
    "heist:robbery": e => { if (e && e.phase === "foiled") about("foiled"); },
    "heist:theft": e => { if (e && e.phase === "stopped") about("foiled"); },
    "heist:job": e => { if (e && e.phase === "escaped") about("heist"); },
    "broadway:onstage": () => { const n = ctx.broadway && ctx.broadway.now ? ctx.broadway.now() : null; about("stage", (n && n.title) || "the show"); },
    "comedy:played": () => about("comedy"),
    "cinema:premiere": () => about("premiere"),
    "ipo:bell": () => about("ipo"), "ipo:caught": () => about("fraud"), "finance:caught": () => about("fraud"),
    "careers:graduated": () => about("graduated"),
    "careers:role": e => { if (e && e.how === "promoted") about("promoted"); },
    "animals:home": e => about("animal", nice(e && e.name)),
    "pets:adopt": () => about("pet"),
    "realestate:owner": e => { if (e && e.to === "lulu") about("house", nice(e.address).replace(/^\d+\w?\s+/, "")); },
    "highlife:penthouse": e => { if (e && e.on) about("penthouse"); else forget("penthouse"); },
    "power:jet": e => { if (e && e.phase === "bought") about("jet"); else if (e && e.phase === "lapsed") forget("jet"); },
    "casino:jackpot": () => about("bigwin"), "lottery:settle": e => { if (e && (e.win | 0) >= 400) about("bigwin"); },
    "bigidea:start": e => about("idea", e && e.word || ""),
    "ruckus:brawl": e => { if (e && e.what === "over" && e.hers) about("fight"); },
};
for (const [ev, fn] of Object.entries(TOLD)) on(ev, e => { try { fn(e); } catch (x) { console.error("[talk]", ev, x); } });

ctx.blocktalk = { about, line, topics, musing, mine, hasNews, debug: { S, TOLD, TALK, clear() { S.log = []; said.length = 0; saveSoon(); } } };
