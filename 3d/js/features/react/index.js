// ─────────────────────────────────────────────────────────────────────────
//  features/react — 🌍 THE WORLD REACTS (roadmap 61, ci/react; the owner 2026-12-06: "Shouldn't there be more open world
//  possibilities based on dialogue and based on drinks and drugs? Maybe with ethics also … We need more immersion").
//  Plan + decisions: 3d/docs/next/ci-react.md. Behind its own switch (data.js › SWITCH; ?react=1).
//
//  Built ON features/connect + memory (never a second copy): connect delivers the end states (a person's line, a waiting
//  offer) and owns 📱 › 🤝 Who knows you; this adds
//   • WHO SHE IS — five facts (generous · crooked · wild · feared · trusted), 0–3, per GROUP and per PERSON, derived from
//     what the game already counts + DEEDS (what she did, who saw it). Her state now: sober / tipsy / drunk / high
//     (ctx.buzz, feature-detected), her power rung, wanted.
//   • SITUATIONS (storylets) — data rows (situations/*.js) chosen by a small picker (rules.js › pick): ONE waiting at a
//     time, never while she's engaged / in a dialog / a screen, a gap between offers, "Not now" always. It arrives as a
//     PERSON (a passer-by on foot in town says one line + ✋ TALK; the person in a room + ✋) or a 📱 TEXT ("… wants a
//     word" in 💬 Messages, answered when she's stopped). No pop-up of its own.
//   • STANCES in a talk (stances.js; talks.js wires Sal's haggle, the traffic stop, Big Schlomo, City Hall's Permits
//     window) — decided by the person's nature + the facts, never a dice roll.
//  Never coins out (golden rule 5): a situation moves facts, doors, prices (one waiting offer), lines; she may PAY (a sink).
//
//  ctx.react { on, facts(scope?), is(fact, scope?), level, state(), stances(person, opts), resolve(stance, person, opts),
//              talk(person, opts), did(kind, marks, witnesses), seen(), add(row), addWorld(row), addLine(l), CAST, debug }
//  Events: react:offer {id, ch} · react:choice {id, key, out, end} · react:snooze {id, why} · react:stance {id, person, ok}
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, shared, wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { current } from "../interiors/engine.js";
import { LIFE } from "../town/life.js";
import { SWITCH, ID, FACTS, GROUPS, TUNE, SEEN, SEEN_NONE, NOT_NOW, NOT_NOW_REPLY, TELL, SAW, ALIAS, VOICE, PAPER, FAVOUR } from "./data.js";
import { CAST, OVER, person, addPerson, whereAt } from "./cast.js";
import * as R from "./rules.js";
import * as ST from "./stances.js";
import * as SO from "./social.js";
import * as FV from "./favours.js";
import { SECRETS, ORDER as SECRET_ORDER } from "./secrets.js";
import { ROWS, WORLD, LINES, CHAINS, ARGUE, RECURRING } from "./situations/index.js";
import * as TK from "./talks.js";
import * as WU from "./walkup.js";
import * as KN from "./known.js";
import { isNative } from "../native/cap.js";
KN.applyKnown(WU.LOOKS);      // the name audit: the game's own people under their own names, places and looks

// ── the switch (power's way) ─────────────────────────────────────────────
const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get(ID);
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\breact\b/.test(Q);

export const S = store("react", { v: 1, deeds: [], chose: {}, flags: {}, done: {}, seen: {}, ends: {}, cnt: {}, liar: {}, day: null, played: 0, wait: null,
    owe: {}, used: {}, cold: {}, rel: {}, secrets: {}, rival: {}, argued: {}, heard: 0, trip: "", mute: false, read: 0 });
for (const k of ["chose", "flags", "done", "seen", "ends", "cnt", "liar", "owe", "used", "cold", "rel", "secrets", "rival", "argued"]) if (!S[k] || typeof S[k] !== "object") S[k] = {};
if (!Array.isArray(S.deeds)) S.deeds = [];
if (typeof S.played !== "number") S.played = 0;

export const FORCE = { state: null, clock: null, counters: null, rung: null };
const now = () => (FORCE.clock ? FORCE.clock() : Date.now());
export const LOG = [];
const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: now() }, d)); if (LOG.length > 80) LOG.shift(); };
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const party = () => !!(ctx.party && ctx.party.active);
/** May an 18+ row (the drinks chains, a drink as a favour) be offered? THE 18+ SWITCH — and inside the iPhone app only once
 *  substances are on there too (buzz's own `app` gate — open since 2026-12-07, the owner's word; store/OWNER_TODO.md). */
export const adultOk = () => !!ctx.adult && (!isNative() || !!(ctx.buzz && ctx.buzz.live && ctx.buzz.live()));
const abroad = () => !!(ctx.region && ctx.region.abroad);
export const live = () => SWITCH.on && !dina() && !party();
/** What she can READ about herself in 📱 › 🤝 Who knows you: also while friends are in her group (only the happenings rest then). */
const readable = () => SWITCH.on && !dina();
const pickOf = a => a[Math.floor(Math.random() * a.length)];

// ── the played-day clock (only days she plays count — "two days later" means two days she PLAYED) ──
const dayNum = () => { const t = now(); return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000); };
function newDay() { const d = dayNum(); if (S.day === d) return false; S.day = d; S.played++; saveSoon(); return true; }

// ── what the game already counts (+ the few this listens for) ──
on("buzz:take", e => { if (e && e.ok !== false && (e.id === "drink" || !e.id)) { S.cnt.drinks = (S.cnt.drinks | 0) + 1; saveSoon(); } });
on("power:favour", () => { S.cnt.powerFavours = (S.cnt.powerFavours | 0) + 1; saveSoon(); });
on("power:deal", e => {
    if (e && e.phase === "made") { S.cnt.powerDeals = (S.cnt.powerDeals | 0) + 1; saveSoon(); }
    // (landing 2: a deal of hers in the paper — the Shmooze saw it, and it's LOUD: the whole street knows next day)
    if (e && e.phase === "exposed") { const d = did("powerExposed", { crooked: 2 }, ["kvetchman"], "street"); if (d) { d.loud = true; touched(); } }
});
let cCache = null, cAt = -1e9;
export function counters() {
    if (FORCE.counters) return FORCE.counters;
    const t = now();
    if (cCache && t - cAt < 1000) return cCache;
    const c = {};
    try { Object.assign(c, shared.get().stats || {}); } catch (e) { /* */ }
    try { const n = ctx.memory && ctx.memory.notoriety ? ctx.memory.notoriety() : null; if (n) { c.notoriety = n.level | 0; c.escapes = n.escapes | 0; c.carjacks = n.carjacks | 0; } } catch (e) { /* */ }
    for (const k of Object.keys(S.cnt)) c[k] = S.cnt[k];
    cCache = c; cAt = t;
    return c;
}
const scopeOf = s => (!s ? "*" : s === (ctx.town && ctx.town.id) || s === "midwood" || s === "lakewood" ? "street" : s);

// ── 🗣️ landing 4: who KNOWS what (social.js): the relations graph + the deeds as the world knows them today ──
let gCache = null, gKey = "", kCache = null, kKey = "";
const relKey = () => JSON.stringify(S.rel);
/** The relations both ways (+ what she changed: S.rel). */
export function rels() { const k = relKey(); if (!gCache || k !== gKey) { gCache = SO.graph(CAST, S.rel); gKey = k; } return gCache; }
/** The deeds with `w` = everyone who knows by today (cached per played day / deeds / relations / hushes). */
export function knownDeeds() {
    const k = S.played + "|" + S.deeds.length + "|" + (S.deeds.length ? S.deeds[S.deeds.length - 1].at : 0) + "|" + relKey() + "|" + S.deeds.reduce((a, d) => a + ((d.h && d.h.length) | 0) + (d.loud ? 1 : 0), 0);
    if (!kCache || k !== kKey) { kCache = SO.known(S.deeds, CAST, rels(), S.played); kKey = k; }
    return kCache;
}
const touched = () => { kCache = null; cCache = null; };
/** A fact's level 0–3 in a scope (a group id, a person id, a town id → its street; none = everyone). */
export function level(fact, scope) { return R.level(fact, scopeOf(scope), counters(), knownDeeds(), CAST); }
export function facts(scope) { return R.facts(scopeOf(scope), counters(), knownDeeds(), CAST); }
/** Who knows deed i (S.deeds index) today → [ids]. */
export const whoKnows = i => [...SO.knowers(S.deeds[i], CAST, rels(), S.played).keys()];

// ── 🤫 secrets she holds about others · 🤐 hers somebody wants hushed · 🤝 call-ins · 🗯️ arguments ──
/** The secret she learned and hasn't decided about yet → { id, about, wants, line } | null */
function heldSecret() {
    for (const id of SECRET_ORDER) { const s = S.secrets[id]; if (s && !s.did && SECRETS[id]) return Object.assign({ id }, SECRETS[id]); }
    return null;
}
function hushNow() { const h = SO.hushable(S.deeds, CAST, rels(), S.played); return h ? { who: h.who, k: h.d.k, d: h.d } : null; }
/** Someone she owes, who's waited long enough, calls it in → id | "" */
function callInNow() {
    for (const [w, n] of Object.entries(S.owe)) if (n < 0 && CAST[w] && S.played - ((S.used["in:" + w]) | 0) >= FAVOUR.callAfter) return w;
    return "";
}
/** A feud on the corner today (both of the pair still feuding; not argued in 3 played days) → ARGUE row | null */
function argueNow() {
    const G = rels();
    for (const A of ARGUE) {
        if ((G[A.a] || {})[A.b] !== "feud") continue;
        const k = A.a + "|" + A.b;
        if (S.argued[k] != null && S.played - S.argued[k] < 3) continue;
        return A;
    }
    return null;
}
export const is = (fact, scope) => level(fact, scope) >= TUNE.isAt;

/** Her state right now: sober · tipsy · drunk · high (features/buzz's boosts, feature-detected; none → sober). */
export function stateNow() {
    if (FORCE.state) return FORCE.state;
    const B = ctx.buzz;
    if (!B) return "sober";
    try { if (typeof B.state === "function") { const s = B.state(); if (s) return s; } } catch (e) { /* */ }
    try { if (typeof B.live === "function" ? !B.live() : !B.on) return "sober"; } catch (e) { return "sober"; }
    const has = id => { try { return !!(ctx.perks && ctx.perks.has && ctx.perks.has(id)); } catch (e) { return false; } };
    if (has("drunk")) return "drunk";
    if (has("mellow") || has("zoom") || has("shvitz")) return "high";
    if (has("tipsy")) return "tipsy";
    return "sober";
}
const rungNow = () => { if (FORCE.rung != null) return FORCE.rung; try { return ctx.power && ctx.power.on ? ctx.power.rung | 0 : 0; } catch (e) { return 0; } };
const plaquesNow = () => { try { const P = ctx.power && ctx.power.on && ctx.power.plaques; return P && P.mine ? P.mine().length : 0; } catch (e) { return 0; } };
/** The view a situation reads (rules.js › view). */
export function view() {
    return R.view({ lv: (f, s) => level(f, s), state: stateNow(), rung: rungNow(), wanted: (ctx.law && ctx.law.wanted) | 0, coins: wallet.coins | 0,
        town: (ctx.town && ctx.town.active && ctx.town.id) || "", day: S.played, adult: adultOk(), power: !!(ctx.power && ctx.power.on) || FORCE.rung != null,
        plaques: FORCE.plaques != null ? FORCE.plaques : plaquesNow(), S,
        /** a deed of kind `k` within `days` played days */
        didRecent: (k, days = 3) => S.deeds.some(d => d.k === k && S.played - (d.d | 0) <= days),
        // (landings 4–6: who the social rows are about — held for the length of a talk, see run)
        hush: () => (HOLD.hush !== undefined ? HOLD.hush : hushNow()),
        secret: () => (HOLD.secret !== undefined ? HOLD.secret : heldSecret()),
        callIn: () => (HOLD.callIn !== undefined ? HOLD.callIn : callInNow()),
        argue: () => (HOLD.argue !== undefined ? HOLD.argue : argueNow()),
        owes: w => S.owe[w] | 0 });
}
/** What the social rows point at, frozen while one is being offered / talked (so a talk never changes its subject). */
const HOLD = {};
const SUBJECT = { hushAsk: "hush", secretAsk: "secret", callIn: "callIn", argue: "argue" };
function holdFor(row) {
    for (const k of ["hush", "secret", "callIn", "argue"]) delete HOLD[k];
    if (!row) return;
    const fn = { hushAsk: hushNow, secretAsk: heldSecret, callIn: callInNow, argue: argueNow }[row.id];
    if (fn) HOLD[SUBJECT[row.id]] = fn();
}

// ── deeds: what she did + who saw it (landing 4's gossip grows `w`) ──
/** Record a deed: marks { fact: ± }, the people who saw it, the group it belongs to. */
export function did(kind, marks, witnesses = [], group = "") {
    if (!live() || !marks) return null;
    for (const k of Object.keys(marks)) if (ALIAS[k]) { marks = Object.assign({}, marks, { [ALIAS[k]]: (marks[ALIAS[k]] || 0) + marks[k] }); delete marks[k]; }
    if (!Object.keys(marks).some(k => marks[k])) return null;
    if (!witnesses.length) { const row = SAW.find(r => kind === r[0] || String(kind).startsWith(r[0] + ":")); if (row) witnesses = row[1]; }
    const d = { k: kind, m: Object.assign({}, marks), w: witnesses.filter(Boolean), g: group || (witnesses[0] && person(witnesses[0]).group) || "", d: S.played, at: now() };
    S.deeds.push(d);
    while (S.deeds.length > TUNE.deeds) S.deeds.shift();
    touched(); saveSoon();
    note("deed", { kind });
    return d;
}

// ── stances (stances.js) for any talk ──
const P4 = id => ({ lv: f => level(f, id), state: stateNow(), rung: rungNow(), coins: wallet.coins | 0, liar: !!S.liar[id] });
/** The stances open to her with `who` now → [{ id, icon, label }] ([] when off). */
export function stances(who, opts = {}) {
    if (!live()) return [];
    return ST.stances(person(who), P4(who), opts).map(id => ({ id, icon: ST.STANCES[id].icon, label: ST.STANCES[id].label }));
}
/** How a stance lands with `who` (same facts → same answer); records the deed unless opts.record === false; a bribe's
 *  envelope (opts.bribe coins) leaves her wallet first. → { id, ok, score, marks } */
export function resolve(id, who, opts = {}) {
    const r = ST.resolve(id, person(who), P4(who));
    if (!live()) return r;
    if (id === "bribe" && opts.bribe > 0) { if (!wallet.spend(opts.bribe)) return Object.assign(r, { ok: false, broke: true }); }
    if (id === "lie" && !r.ok) S.liar[who] = 1;
    // (an envelope that lands buys more than the moment: they owe her one — favours.js; capped)
    if (id === "bribe" && r.ok && opts.bribe > 0 && FV.FAVOURS[who]) FV.owe(S, who, 1, FAVOUR.owe);
    if (opts.record !== false) did("stance:" + id, r.marks, [who].concat(opts.witness || []));
    saveSoon();
    note("stance", { id, who, ok: r.ok });
    emit("react:stance", { id, person: who, ok: r.ok });
    return r;
}

// ── the dialog: one situation, asked, "Not now" always ──
const K = { wait: null, running: null, play: 0, lastOffer: -1e9, runPlay: 0, last: null, streetT: 0, streetNext: TUNE.streetLine[0], lineI: 0 };
const ioDefault = { say: (n, t, o) => say(n, t, o), choose: (n, t, l, o) => choose(n, t, l, o) };
function available(c, F, who) {
    if (c.careful && (F.state === "drunk" || F.state === "high")) return false;
    const cost = R.val(c.cost, F) | 0;
    if (cost && (F.coins | 0) < cost) return false;
    if (!R.meets(c.needs, F)) return false;
    if (c.stance && !ST.stances(person(who), P4(who), { only: [c.stance] }).length) return false;
    return true;
}
/** Run `row` now through `io` (a room's rt.say/choose, or the dialog box). → the choice key | "notnow" */
export async function run(row, io = ioDefault, extra = {}) {
    const hold = Object.assign({}, HOLD);
    const fig0 = K.wait && K.wait.fig;                 // (the person standing there: she stays for the talk, then walks off)
    if (fig0) WU.talking(true);
    const bye = () => { if (fig0 && WU.W.fig === fig0) { WU.talking(false); WU.leave(); } };
    clearWait();
    Object.assign(HOLD, hold);                     // (the subject stays put for the talk)
    const F = view();
    let ok0 = false;
    try { ok0 = !!row.when(F); } catch (e) { ok0 = false; }
    if (!ok0) { holdFor(null); snooze(row, "stale"); bye(); return "notnow"; }      // (the moment passed — e.g. a reload)
    const who = R.val(row.who, F), P = person(who);
    K.running = row.id;
    const o = { emoji: P.icon, color: P.color, person: extra.person };
    const opts = (row.choices || []).filter(c => available(c, F, who));
    const labels = opts.map(c => R.val(c.label, F)).concat(NOT_NOW);
    let i = -1;
    try { i = await io.choose(P.name, R.val(row.ask, F), labels, o); } catch (e) { console.warn("[react] choose", e); }
    if (i < 0 || i >= opts.length) {
        snooze(row, "notnow");
        if (i >= 0) { try { await io.say(P.name, pickOf(NOT_NOW_REPLY), o); } catch (e) { /* */ } }
        holdFor(null);
        K.running = null;
        bye();
        return "notnow";
    }
    const c = opts[i];
    let out = "", marks = {};
    if (c.stance) { const r = resolve(c.stance, who, { record: false }); out = r.ok ? "ok" : "no"; marks = r.marks; }
    const b = R.branchOf(c, out);
    const cost = (R.val(c.cost, F) | 0) + (b !== c ? R.val(b.cost, F) | 0 : 0);
    if (cost > 0 && !wallet.spend(Math.min(cost, wallet.coins | 0))) { /* (she had it a moment ago — whatever's in her pocket) */ }
    for (const m of [c.stance ? null : c.marks, b !== c ? b.marks : null]) if (m) for (const k of Object.keys(m)) marks[k] = (marks[k] || 0) + m[k];
    const end = R.apply(S, row, c, out, S.played, F);
    // ($about / $b: the person the social row is about — the secret's subject, the other side of the argument)
    const sec = F.secret && row.id === "secretAsk" ? F.secret() : null, arg = row.id === "argue" ? F.argue() : null;
    const sub = id => (id === "$about" ? (sec && sec.about) : id === "$from" ? (sec && sec.from) : id === "$b" ? (arg && arg.b) : id);
    const wit = [who].concat(row.witness || [], c.witness || [], b.witness || []).map(sub).filter(Boolean);
    const deed = did(row.id + ":" + c.key, marks, wit, P.group);
    social(row, b, F, who, sub, deed);
    if (b.boost) { try { ctx.perks && ctx.perks.give && ctx.perks.give(b.boost, { from: P.name }); } catch (e) { /* */ } }
    if (b.scandal) { try { ctx.power && ctx.power.scandal && ctx.power.scandal(); } catch (e) { /* */ } }
    holdFor(null);
    marksNow();
    S.seen[row.id] = now();
    saveSoon();
    K.last = { id: row.id, key: c.key, out, end };
    note("choice", { id: row.id, key: c.key, out, end });
    emit("react:choice", { id: row.id, key: c.key, out, end });
    try { await io.say(P.name, R.val(b.say, F) || "…", o); } catch (e) { /* */ }
    K.running = null;
    bye();
    return c.key;
}
/** A branch's social fields (situations/social.js): owe · hush · loud · secret · settle · cold · side · peace · rel. */
function social(row, b, F, who, sub, deed) {
    const oweN = (w, n) => { const v = FV.owe(S, w, n, FAVOUR.owe); if (v < 0 && n < 0) S.used["in:" + w] = S.played; };
    if (typeof b.owe === "number") oweN(who, b.owe);
    else if (b.owe) for (const [w, n] of Object.entries(b.owe)) oweN(sub(w), n);
    const H = row.id === "hushAsk" ? F.hush() : null;
    if (H && H.d) {
        if (b.hush) (H.d.h || (H.d.h = [])).push(H.who);
        if (b.loud) H.d.loud = true;
        if (!b.hush && !b.loud) (H.d.h || (H.d.h = [])).push(H.who);        // (answered: they don't come back about this one)
    }
    if (b.secret && row.id === "secretAsk") {
        const s = F.secret();
        if (s && S.secrets[s.id]) { S.secrets[s.id].did = b.secret; S.secrets[s.id].d2 = S.played; S.secrets[s.id].to = who; }
    }
    if (b.settle) { delete S.owe[who]; delete S.used["in:" + who]; }
    if (b.cold) S.cold[who] = S.played + FAVOUR.cold;
    if (row.id === "argue") {
        const A = F.argue();
        if (A) {
            S.argued[A.a + "|" + A.b] = S.played;
            if (b.side === 0 || b.side === 1) { const win = b.side ? A.b : A.a, lose = b.side ? A.a : A.b; FV.owe(S, win, 1, FAVOUR.owe); S.rival[lose] = S.played; }
            if (b.peace) { S.rel[A.a + "|" + A.b] = ""; delete S.rival[A.a]; delete S.rival[A.b]; }
        }
    }
    if (b.rel) Object.assign(S.rel, b.rel);
    // (a hush paid / a secret used on someone: the one person who knows has every reason to keep THAT quiet)
    if (deed && (row.id === "hushAsk" || b.secret === "used")) deed.h = deed.w.slice();
    if (b.cold && deed) deed.loud = true;                                   // (saying no to a call-in: the whole group hears)
    touched();
    saveSoon();
}
/** LANDING 6 — the world keeps the marks: people who moved up / out (laid over their records: cast.js › OVER). */
export const MARKED = [
    { id: "knish", when: () => S.ends.knish === "done", set: { name: "Mr. Knish", icon: "🧥", group: "street", at: "the unemployment office, telling everyone it was a misunderstanding" } },
    { id: "pomerantz", when: () => S.ends.knish === "done", set: { name: "Sergeant Pomerantz", at: "the precinct desk (a bigger desk)" } },
    { id: "sol", when: () => S.ends.sol === "seltzer", set: { at: "the Thirsty Scholar — he pours you seltzer before you sit" } },
    { id: "kvetchman", when: () => S.ends.mayor === "scandal", set: { name: "Yenta Kvetchman, Editor-in-Chief", at: "The Midwood Shmooze (a new office, same desk)" } },
    { id: "malka", when: () => S.ends.match === "pair", set: { at: "on the bench with Lipa" } },
    { id: "chaim", when: () => S.ends.match === "pair", set: { at: "on the bench with Blimi (not at the bar)" } },
];
export function marksNow() {
    for (const k of Object.keys(OVER)) delete OVER[k];
    for (const m of MARKED) { try { if (m.when()) OVER[m.id] = Object.assign({}, OVER[m.id] || {}, m.set); } catch (e) { /* */ } }
}
marksNow();
function snooze(row, why) { S.seen[row.id] = now(); saveSoon(); note("snooze", { id: row.id, why }); emit("react:snooze", { id: row.id, why }); }

// ── the waiting one (≤ 1) ──
function clearWait() {
    const w = K.wait;
    K.wait = null;
    if (S.wait) { S.wait = null; saveSoon(); }
    if (!w) return;
    try { if (w.rm) w.rm(); } catch (e) { /* */ }
}
function expire(why) {
    const w = K.wait || (S.wait ? { id: S.wait.id } : null);
    if (!w) return;
    const row = ROWS.find(r => r.id === w.id);
    if (w.fig && WU.W.fig === w.fig) WU.leave();      // (not now / walked away: she walks off)
    clearWait();
    holdFor(null);
    if (row) snooze(row, why);
}
const roomId = () => { const rt = current(); return ctx.state === "interior" && rt && rt.def && !rt.disposed ? rt.def.id : null; };
const free = () => !(ctx.engaged && ctx.engaged()) && !ctx.dialogOpen && !ctx.paused && !H.screenOpen() && !K.running;
const textOk = () => (ctx.state === "playing" || ctx.state === "footRun") && !!(ctx.phone && ctx.phone.text);
/** The channels open now. */
function chan() {
    return { street: ctx.state === "footRun" && !!(ctx.town && ctx.town.active), room: roomId(), text: textOk() };
}
function env(F, ch) { return { F, now: now(), S, chan: ch, adult: adultOk(), town: F.town, notWho: S.lastWho || "" }; }
/** How many were offered today (played day) — TUNE.perDay caps it. */
const today = () => (S.today && S.today.d === S.played ? S.today.n | 0 : 0);

/** The nearest townsperson she could be approached by (her own town's crowd: town/life.js). → Object3D | null */
function passerBy(max = TUNE.streetNear) {
    const me = ctx.foot && ctx.foot.pos;
    if (!me) return null;
    let best = null, bd = max;
    for (const r of LIFE.people || []) {
        const o = r && r.p && r.p.obj;
        if (!o || !o.visible) continue;
        const d = Math.hypot(o.position.x - me.x, o.position.z - me.z);
        if (d < bd) { bd = d; best = o; }
    }
    return best;
}

/** Deliver `row` through its channel. opts.force: ignore the gap (tests / debug). → true when it's waiting for her. */
export function offer(row, opts = {}) {
    if (!row || K.wait || S.wait || K.running || !live() || (row.adult && !adultOk())) return false;
    holdFor(row);
    const F = view();
    if (RECURRING.includes(row.id) && !HOLD[SUBJECT[row.id]]) { holdFor(null); return false; }     // (nobody to be about)
    const who = R.val(row.who, F), P = person(who);
    const ch = R.channelOf(row), hook0 = R.val(row.hook, F) || "";
    if (ch === "street") {
        if (ctx.state !== "footRun" || !ctx.foot) return false;
        // (the person HERSELF walks up — walkup.js; nowhere clear to put her = not now, the picker tries again later)
        const fig = WU.bring(who, { say: hook0 });
        if (!fig) { holdFor(null); return false; }
        const at = () => fig.obj.position;
        const spot = { first: true, pos: () => (WU.W.fig === fig && fig.state !== "out" ? at() : null), r: 2.8, label: `💬 TALK TO ${P.name.toUpperCase()}`, short: "TALK",
            act: () => { if (!K.wait || K.wait.id !== row.id) return; run(row); } };
        const rm = ctx.foot.addSpot(spot);
        K.wait = { id: row.id, ch, t: 0, rm, at, spot, line: hook0, fig };
    } else if (ch.startsWith("room:")) {
        const rt = current();
        if (!rt || rt.disposed || !rt.def || "room:" + rt.def.id !== ch) return false;
        let who0 = null;
        for (const pid of row.person || []) { const p = rt.byId && rt.byId[pid]; if (p && p.p && p.p.obj) { who0 = p; break; } }
        if (!who0) return false;
        // (she must SEE them: only once she's come within a few steps — at the bar, not from the door; they turn to her)
        const lo = rt.lulu && rt.lulu.obj, po = who0.p.obj;
        if (!lo || Math.hypot(lo.position.x - po.position.x, lo.position.z - po.position.z) > TUNE.roomNear) { holdFor(null); return false; }
        try { po.rotation.y = Math.atan2(lo.position.x - po.position.x, lo.position.z - po.position.z); } catch (e) { /* */ }
        try { rt.bubble(hook0, who0.p.obj, TUNE.sayFor); } catch (e) { /* */ }
        const h = { id: "react", who: who0.id, track: true, x: who0.p.obj.position.x, z: who0.p.obj.position.z, r: 2.2,
            label: `💬 ${P.name}`, enabled: () => !!(K.wait && K.wait.id === row.id),
            action: rt2 => run(row, { say: (n, t, o) => rt2.say(n, t, o), choose: (n, t, l, o) => rt2.choose(n, t, l, o) }, { person: who0 }) };
        rt.hots.unshift(h);
        const rm = () => { const i = rt.hots.indexOf(h); if (i >= 0) rt.hots.splice(i, 1); };
        K.wait = { id: row.id, ch, t: 0, rm, rt, line: hook0 };
    } else {
        if (!textOk()) return false;
        try { ctx.phone.text({ from: `${P.icon} ${P.name}`, emoji: P.icon, color: P.color, msg: hook0, thread: "react:" + who, need: true, dur: 4 }); } catch (e) { console.warn("[react] text", e); }
        S.wait = { id: row.id, ch: "text", at: now(), who, line: hook0 };
        K.wait = { id: row.id, ch: "text", t: 0, rm: null, line: hook0 };
        saveSoon();
    }
    K.lastOffer = K.play;
    S.today = { d: S.played, n: today() + 1 };
    S.lastWho = who;
    S.seen[row.id] = now();           // (offered = its cooldown starts: ignoring it never makes it nag)
    saveSoon();
    note("offer", { id: row.id, ch });
    emit("react:offer", { id: row.id, ch });
    return true;
}

/** THE PICKER — once every TUNE.tick s of play while she's free. → the row offered | null */
export function check(force = false) {
    if (!live() || abroad()) return null;
    if (K.wait || S.wait || K.running) return null;
    if (!force && (!free() || K.play - K.lastOffer < TUNE.gap || K.runPlay < TUNE.firstGap || today() >= TUNE.perDay)) return null;
    const ch = chan();
    const F = view();
    const row = R.pick(ROWS, env(F, ch));
    if (!row) return null;
    return offer(row, { force }) ? row : null;
}

// ── the ticker: waits expire, the picker, the block's lines ──
on("run:start", () => { K.runPlay = 0; });
on("state", ({ to }) => { if (K.wait && K.wait.ch === "street" && to !== "footRun" && to !== "interior") expire("left"); });
on("boot", () => {
    setInterval(() => {
        const st = ctx.state;
        if (ctx.paused || !(st === "playing" || st === "footRun" || st === "interior")) return;
        K.play += 1; K.runPlay += 1;
        if (!live()) { if (K.wait) clearWait(); return; }
        newDay();
        const w = K.wait;
        if (w) {
            w.t += 1;
            if (w.ch === "street") {
                const me = ctx.foot && ctx.foot.pos, at = w.at && w.at();
                if (w.t > TUNE.waitStreet || st !== "footRun" || (me && at && Math.hypot(me.x - at.x, me.z - at.z) > TUNE.walkAway)) expire("walked");
            } else if (w.ch !== "text") {
                if (w.t > TUNE.waitRoom || !w.rt || w.rt.disposed || current() !== w.rt) expire("left");
            }
        }
        if (S.wait && S.wait.ch === "text" && now() - S.wait.at > TUNE.waitText * 1000) expire("lapsed");
        if (K.play % TUNE.tick === 0) { try { check(); } catch (e) { console.warn("[react] check", e); } }
        try { streetLine(); } catch (e) { /* */ }
        if (K.play % 10 === 0) { try { ruchie(); } catch (e) { /* */ } }
    }, 1000);
});
// (a room she walks into: the picker looks a beat after connect's own line — never two people at once)
on("interior:enter", e => {
    const rt = current();
    if (!rt || !live() || !rt.def || !e || rt.def.id !== e.id) return;
    // (a door that stays shut: after the seltzer ending, Sol pours her seltzer — the bar's drink spot, wrapped, no charge)
    if (e.id === "bar" && S.ends.sol === "seltzer") {
        const h = (rt.hots || []).find(x => x.id === "courage");
        if (h && !h.__react) {
            const was = h.action, wasLabel = h.label;
            h.__react = true;
            h.label = () => (live() && S.ends.sol === "seltzer" ? "🥤 Sol's already pouring you a seltzer" : typeof wasLabel === "function" ? wasLabel() : wasLabel);
            h.action = r => (live() && S.ends.sol === "seltzer" ? r.say("Sol", "Seltzer. On the house. Don't look at me like that — we agreed.", { person: r.byId.bartender, emoji: "🍸", color: "#8E1E3C" }) : was(r));
        }
    }
    if (!ROWS.some(r => r.where === "room:" + e.id)) return;
    try { rt.wait(6.5).then(() => { if (!rt.disposed && current() === rt) check(); }); } catch (e2) { /* */ }
});

// ── the block remembers: now and then, a passer-by says how they see her (inside the shared speech turn) ──
const endIs = e => !!e && S.ends[e[0]] != null && e.slice(1).includes(S.ends[e[0]]);
function streetLine() {
    if (ctx.state !== "footRun" || !ctx.town || !ctx.town.active || abroad() || ctx.dialogOpen || K.wait || WU.W.fig) return;
    if ((K.streetT += 1) < K.streetNext) return;
    K.streetT = 0; K.streetNext = TUNE.streetLine[0] + ((K.lineI * 37) % (TUNE.streetLine[1] - TUNE.streetLine[0]));
    const L = linesNow();
    if (!L.length) return;
    const l = L[K.lineI % L.length];
    if (l.who) {
        // (a named line is said by THAT person's own figure, passing by — never a stranger wearing her name)
        if (!WU.bring(l.who, { say: l.say || l.line, pass: true })) return;
    } else {
        const o = passerBy(14);
        if (!o || !ctx.foot.say) return;
        ctx.foot.say(o, l.line, 3);
    }
    K.lineI++;
    if (l.secret) { S.secrets[l.secret] = { d: S.played }; S.heard = (S.heard | 0) + 1; saveSoon(); }
    note("line", { line: l.line, secret: l.secret || "" });
}
/** What the street can say right now: the ends' lines · a RIVAL who shows up where she goes · a secret she OVERHEARS
 *  (someone telling someone else as she walks past: one at a time, every other line, the first time she hears it). */
export function linesNow() {
    // (a line another feature added with `when` — careers' "the town knows her job" — is said while when() is true)
    const L = LINES.filter(l => (typeof l.when === "function" ? (() => { try { return !!l.when(); } catch (e) { return false; } })() : endIs(l.end)));
    for (const [id, d] of Object.entries(S.rival)) if (S.played - d <= 7 && CAST[id]) L.push({ line: `${person(id).name}: "Oh. YOU. Of course you're here. Everywhere I go — you."`, say: "Oh. YOU. Of course you're here. Everywhere I go — you.", who: id, rival: id });
    const next = SECRET_ORDER.find(id => !S.secrets[id]);
    if (next && (K.lineI % 2 === 0 || !L.length)) { const s = SECRETS[next]; L.unshift({ line: `${person(s.from).name}, to someone else: "${s.line}"`, say: `(to someone else) ${s.line}`, who: s.from, secret: next }); }
    return L;
}
/** Learn a secret now (a situation, a test). */
export function learn(id) { if (SECRETS[id] && !S.secrets[id]) { S.secrets[id] = { d: S.played }; saveSoon(); return true; } return false; }

// ── ✈️ her standing follows her abroad: Dodah Ruchie has heard (one text a trip) ──
function ruchie() {
    if (!abroad() || !textOk()) return;
    const trip = String((ctx.abroad && ctx.abroad.ticket && (ctx.abroad.ticket.id || ctx.abroad.ticket.at)) || S.played);
    if (S.trip === trip) return;
    const b = SO.biggest(S.deeds, CAST, rels(), S.played, 14);
    if (!b) return;
    S.trip = trip; saveSoon();
    const P = person("ruchie");
    try { ctx.phone.text({ from: `${P.icon} ${P.name}`, emoji: P.icon, color: P.color, msg: `Lulu! Your mother tells me you ${SO.what(b, TELL).replace(/^Lulu /, "")}. In JERUSALEM we heard. Call me.`, thread: "ruchie", dur: 4 }); } catch (e) { /* */ }
    note("ruchie", { k: b.k });
}

// ── 🗞️ the group chat (read-only; one message each time the story reached a chatty person) + the paper's weekly line ──
/** Lines another feature puts in the group chat (careers' reporter: her stories in the Shmooze): fn(played day) → [{ day, who (a cast id), text, paper? }]. */
export const CHAT_EXTRA = [];
export function chatNow() {
    if (!live()) return [];
    const extra = [];
    const b = SO.biggest(S.deeds, CAST, rels(), S.played, 7);
    if (b) extra.push({ day: S.played, who: PAPER.who, text: PAPER.line.replace("{what}", SO.what(b, TELL).replace(/^Lulu /, "")), paper: true });
    for (const [id, s] of Object.entries(S.secrets)) if (s.did === "told" && SECRETS[id]) extra.push({ day: s.d2 | 0, who: SECRETS[id].wants, text: `EVERYONE. ${SECRETS[id].line} (You didn't hear it from me. You heard it from me.)` });
    for (const [k, v] of Object.entries(S.rel)) if (v === "" ) { const [a, c] = k.split("|"); if (CAST[a] && CAST[c]) extra.push({ day: S.played, who: "grossman", text: `${person(a).name} and ${person(c).name} SHOOK HANDS. On the corner. I have a picture. It's blurry. It happened.` }); }
    if (S.ends.match === "pair") extra.push({ day: (S.chose.introduceNext && S.chose.introduceNext.d) | 0, who: "gold", text: "My niece Blimi and Lipa — the soup one — are on the bench. TOGETHER. Lulu's doing. I'm not crying, you're crying." });
    for (const fn of CHAT_EXTRA) { try { const x = fn(S.played); if (x && x.length) extra.push(...x); } catch (e) { /* */ } }
    return SO.chat(S.deeds, CAST, rels(), S.played, TELL, VOICE, extra);
}

// ── end states the world shows: connect rows (a person's line, an offer that's a thing) ──
function addWorld(w) {
    const C = ctx.connect;
    if (!C || !C.add) return;
    C.add({ id: w.id, who: w.who, where: w.where, place: w.place, person: w.person, cap: w.cap || { days: 1 }, offer: !!w.offer, adult: !!w.adult,
        when: () => live() && (w.end ? endIs(w.end) : w.when ? w.when(view()) : false),
        line: () => (typeof w.line === "function" ? w.line(view()) : w.line),
        effect: w.effect || (() => { }),
        knows: () => w.knows || "" });
}
on("boot", () => { for (const w of WORLD) addWorld(w); });

// ── 📱 a text that wants a word: one pinned row in 💬 Messages, answered when she's stopped ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const moving = () => ctx.state === "playing" && !!(ctx.car && Math.abs(ctx.car.speed || 0) > 2);
function waitingText() { return live() && S.wait && S.wait.ch === "text" ? S.wait : null; }
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "react", order: 56, visible: () => !!waitingText(), thread: () => { const w = waitingText(); return w ? "react:" + w.who : ""; },
            row: () => { const w = waitingText(), P = person(w ? w.who : ""); return { icon: P.icon, color: P.color, title: `${P.name} wants a word`, sub: w ? w.line : "", badge: 1 }; },
            render(el) {
                const w = waitingText();
                if (!w) { el.innerHTML = `<p class="lp-empty">Nobody's waiting on you.</p>`; return; }
                const P = person(w.who), mv = moving();
                el.innerHTML = `<div class="lp-note">${P.icon} <b>${esc(P.name)}</b> — “${esc(w.line)}”</div>`
                    + `<button class="btn lp-row" id="rxAnswer"${mv ? " disabled" : ""}><span class="lp-tx"><b>${mv ? "Pull over first" : "Talk to " + esc(P.name.replace(/^The /, "the "))}</b><small>${mv ? "they'll wait" : "it'll only take a minute"}</small></span></button>`
                    + `<button class="btn lp-row" id="rxLater"><span class="lp-tx"><b>Not now</b><small>they'll ask another time</small></span></button>`;
                const a = el.querySelector("#rxAnswer"), b = el.querySelector("#rxLater");
                if (a && !mv) a.addEventListener("click", () => answerText());
                if (b) b.addEventListener("click", () => { expire("notnow"); try { ctx.phone.closePhone && ctx.phone.closePhone(); } catch (e) { /* */ } });
            } });
    } catch (e) { console.warn("[react] phone", e); }
});
/** Answer the waiting text (closes the phone; the dialog box). */
export function answerText() {
    const w = waitingText();
    if (!w || moving()) return false;
    const row = ROWS.find(r => r.id === w.id);
    if (!row) { clearWait(); return false; }
    try { if (ctx.phone.closePhone) ctx.phone.closePhone(); } catch (e) { /* */ }
    setTimeout(() => run(row), 250);
    return true;
}

// ── 📱 › 🤝 Who knows you: one line per group (connect's page asks seenHtml) ──
/** How each group sees her → [{ group, icon, name, fact, line }] (only groups with a fact at level ≥ 2). */
export function seen() {
    if (!readable()) return [];
    const out = [];
    for (const g of Object.keys(GROUPS)) {
        const f = R.strongest(facts(g));
        if (f) out.push({ group: g, icon: GROUPS[g].icon, name: GROUPS[g].name, fact: f, line: SEEN[g][f] });
    }
    return out;
}
function seenHtml() {
    const L = seen();
    const led = ledgerHtml();
    const mute = readable() && S.mute ? `<button class="btn lp-row rx-unmute"><span class="lp-av">🥯</span><span class="lp-tx"><b>Show the group chat again</b><small>${esc(SO.CHAT.name)} — muted</small></span></button>` : "";
    if (!L.length && !led && !mute) return "";
    return `<div class="rx-seen">` + L.map(s => `<div class="btn lp-row nonav rx-row" style="pointer-events:none"><span class="lp-av">${s.icon}</span><span class="lp-tx"><b>${esc(s.name)}</b><small>${esc(s.line)}</small></span></div>`).join("") + led + mute + `</div>`;
}

// ── 🤝 LANDING 5: favours (favours.js) — what they owe her, asked in a talk or from the ledger ──
const day = () => S.played;
/** What `who` can do for her right now → [{ id, label, … }] */
export function favours(who) { return live() ? FV.askable(who, S, day(), adultOk()) : []; }
/** Ask `who` for favour `id`: spends what they owe, runs it through the hook it's wired to. → { id, said } | null.
 *  No kind pays coins (favours.js › KINDS). */
export function ask(who, id) {
    if (!live()) return null;
    const f0 = favours(who).find(x => x.id === id);
    if (!f0 || !DO[f0.do]) return null;
    let ok = false;
    try { ok = DO[f0.do](f0, who) !== false; } catch (e) { console.warn("[react] favour", e); ok = false; }
    if (!ok) return null;                                         // (it didn't apply here — they still owe her)
    const f = FV.spend(who, id, S, day(), adultOk());
    saveSoon();
    note("favour", { who, id });
    emit("react:favour", { who, id, kind: f0.do });
    return Object.assign({ said: FAVOUR_SAID[f0.do] || "Done. We're square." }, f);
}
const FAVOUR_SAID = { waive: "Next one's on me. ONE.", open: "Come by the lot. I'll start low. Lower than low.", heat: "She was with me. All night. Ask anyone. (Don't ask anyone.)",
    ticket: "What ticket? I don't see a ticket.", boost: "Here. Don't tell the others.", flag: "Done. Go. Before I change my mind." };
/** The hooks a favour runs through (favours.js › KINDS). Returning false = it doesn't apply now (nothing spent). */
const DO = {
    waive: (f, who) => { const C = ctx.connect; if (!C || !C.give) return false; return C.give({ kind: "waive", where: f.where, max: f.max, say: `🤝 ${f.label}`, wait: f.label, days: 3, who, from: person(who).name, icon: person(who).icon, place: person(who).at }); },
    open: (f, who) => { const C = ctx.connect; if (!C || !C.give) return false; return C.give({ kind: "open", where: f.where, pct: f.pct, say: "🤝 like I said — under the sticker", wait: f.label, days: 7, who, from: person(who).name, icon: person(who).icon }); },
    heat: () => { const L = ctx.law; if (!L || !L.clearHeat) return false; L.clearHeat("🤝 An alibi — nobody's looking for you now", { lowKey: true }); return true; },
    ticket: f => { const C = ctx.cameras; if (!C || !C.lose || !C.tickets) return false; const t = C.tickets().find(x => ["new", "mailed", "late"].includes(x.stage) && x.owed > 0 && x.owed <= f.max); return t ? C.lose(t.id, f.max) > 0 : false; },
    boost: (f, who) => { const P = ctx.perks; if (!P || !P.give) return false; P.give(f.boost, { from: person(who).name }); return true; },
    flag: f => { S.flags["fav:" + f.flag] = 1; return true; },
};
/** A one-shot flag a favour left (the bouncer's door, the Permits stamp): true once, then gone. */
export function useFlag(k) { if (!live() || !S.flags["fav:" + k]) return false; delete S.flags["fav:" + k]; saveSoon(); return true; }
/** Did she refuse `who` a call-in lately (their favours are closed)? */
export const cold = who => live() && (S.cold[who] | 0) > S.played;
function ledgerHtml() {
    if (!readable()) return "";
    const L = FV.ledger(S);
    if (!L.theyOwe.length && !L.sheOwes.length) return "";
    let h = `<div class="lp-note rx-ledger">🤝 <b>Favors</b> · who owes you, whom you owe</div>`;
    if (K.asked) { h += `<div class="lp-note rx-said">${esc(K.asked)}</div>`; K.asked = ""; }
    for (const [w, n] of L.theyOwe) {
        const P = person(w), fs = favours(w);
        h += `<div class="btn lp-row nonav rx-row" style="pointer-events:none"><span class="lp-av">${P.icon}</span><span class="lp-tx"><b>${esc(P.name)} owes you${n > 1 ? " two" : " one"}</b><small>${fs.length ? esc(fs.map(f => f.label).join(" · ")) : cold(w) ? "not after you said no" : "nothing they can do right now"} · now: ${esc(whereAt(w, new Date(now()).getHours()))}</small></span></div>`;
        for (const f of fs) h += `<button class="btn lp-row rx-ask" data-who="${esc(w)}" data-id="${esc(f.id)}"><span class="lp-av">🤝</span><span class="lp-tx"><b>Ask: ${esc(f.label)}</b><small>a text to ${esc(P.name.replace(/^The /, "the "))} — one favor</small></span></button>`;
    }
    for (const [w, n] of L.sheOwes) { const P = person(w); h += `<div class="btn lp-row nonav rx-row" style="pointer-events:none"><span class="lp-av">${P.icon}</span><span class="lp-tx"><b>You owe ${esc(P.name.replace(/^The /, "the "))}${n > 1 ? " two" : " one"}</b><small>they'll call it in — saying no costs</small></span></div>`; }
    return h;
}
// (the ledger's Ask buttons: connect's page renders our html — one delegated listener on the phone)
if (typeof document !== "undefined") document.addEventListener("click", e => {
    const u = e.target && e.target.closest && e.target.closest(".rx-unmute");
    if (u) { S.mute = false; saveSoon(); try { u.remove(); } catch (e2) { /* */ } return; }
    const b = e.target && e.target.closest && e.target.closest(".rx-ask");
    if (!b) return;
    const r = ask(b.dataset.who, b.dataset.id);
    K.asked = r ? `${person(b.dataset.who).name}: “${r.said}”` : "Not right now — they'll still owe you.";
    try { b.closest(".rx-seen").outerHTML = seenHtml(); } catch (e2) { /* */ }
});

// ── 📱 the group chat pin (read-only, mutable — "put it away": never a pop-up, no badge buzz) ──
function chatHtml() {
    const M = chatNow();
    const head = `<div class="lp-note">🥯 <b>${esc(SO.CHAT.name)}</b> · the neighborhood group chat (read-only — you were added by your mother)</div>`;
    const body = M.length ? M.map(m => { const P = person(m.who); return `<button class="btn lp-row rx-chat"><span class="lp-av">${P.icon}</span><span class="lp-tx"><b>${esc(P.name)}</b><small>${esc(m.text)}</small></span></button>`; }).join("")
        : `<p class="lp-empty">Nobody's talking about you. Yet.</p>`;
    return head + body + `<button class="btn lp-row" id="rxMute"><span class="lp-tx"><b>${S.mute ? "Unmute the group" : "🔕 Mute the group"}</b><small>${S.mute ? "it'll show in Messages again" : "it goes away from Messages; Who knows you keeps a way back"}</small></span></button>`;
}
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.addPin) return;
        ctx.phone.addPin({ id: "reactChat", order: 57.2, visible: () => live() && !S.mute && chatNow().length > 0,
            row: () => { const M = chatNow(), last = M[M.length - 1]; const n = Math.max(0, M.length - (S.read | 0)); return { icon: "🥯", color: "#6D4C41", title: SO.CHAT.name, sub: last ? `${person(last.who).name}: ${last.text}` : "", badge: n || null }; },
            render(el) {
                S.read = chatNow().length; saveSoon();
                el.innerHTML = chatHtml();
                const m = el.querySelector("#rxMute");
                if (m) m.addEventListener("click", () => { S.mute = !S.mute; saveSoon(); el.innerHTML = chatHtml(); });
            } });
    } catch (e) { console.warn("[react] chat pin", e); }
});

// ── the service ──────────────────────────────────────────────────────────
ctx.react = {
    get on() { return live(); },
    facts: scope => facts(scope), is, level, state: stateNow, stances, resolve, did, seen, seenHtml, view,
    /** A stance menu with `who` (talks.js): opts { ask, only, bribe, io, lines } → { id, ok } | null (not now). */
    talk: TK.talk,
    /** The wired talks (talks.js): Sal's haggle round · the traffic stop · Big Schlomo. */
    haggle: TK.haggle, stop: TK.stop, bouncer: TK.bouncer,
    /** How a thread ended ("" = not yet): ctx.react.end("sol") → "seltzer". */
    end: thread => S.ends[thread] || "",
    flag: k => S.flags[k],
    /** A refusal another feature can ask (buzz: "barDrink" → Sol pours seltzer only). */
    refused: what => (live() && what === "barDrink" && S.ends.sol === "seltzer"),
    get waiting() { return K.wait ? { id: K.wait.id, ch: K.wait.ch } : S.wait ? { id: S.wait.id, ch: "text" } : null; },
    add(row) { if (row && row.id && !ROWS.some(r => r.id === row.id)) ROWS.push(row); },
    /** A street line: { line, end: [thread, …ends] } — or { line, when: () => bool } (said while when() is true). */
    addWorld, addLine: l => LINES.push(l), addPerson,
    // 🗣️ landings 4–6: who knows what · the group chat · secrets · favours + debts · the marks the world keeps
    whoKnows, chat: chatNow, lines: linesNow, learn, favours, ask, useFlag, cold, whereAt,
    /** The ledger → { theyOwe: [[who, n]], sheOwes: [[who, n]] } */
    ledger: () => FV.ledger(S),
    get readable() { return readable(); },
    ledgerShown: () => readable() && (Object.keys(S.owe).length > 0 || !!S.mute),
    person, rels,
    CAST, ROWS, CHAINS, FACTS, GROUPS,
    debug: {
        S, K, LOG, FORCE, R, ST, SWITCH, TUNE, adultOk, ROWS, WORLD, LINES, counters, check, offer: (id, o) => offer(ROWS.find(r => r.id === id), Object.assign({ force: true }, o)),
        run: id => run(ROWS.find(r => r.id === id)), expire, answerText, newDay, view, HOLD, FV, SO, DO, MARKED, marksNow, knownDeeds, ruchie, WU, KN, fig: () => WU.probe(),
        owe(who, n) { const v = FV.owe(S, who, n, FAVOUR.owe); if (n < 0) S.used["in:" + who] = S.played; saveSoon(); return v; },
        on(v = true) { SWITCH.on = !!v; },
        days(n = 1) { S.played += n; saveSoon(); return S.played; },
        reset() { S.deeds = []; S.chose = {}; S.flags = {}; S.done = {}; S.seen = {}; S.ends = {}; S.cnt = {}; S.liar = {}; S.played = 0; S.wait = null; clearWait(); holdFor(null);
            S.owe = {}; S.used = {}; S.cold = {}; S.rel = {}; S.secrets = {}; S.rival = {}; S.argued = {}; S.heard = 0; S.trip = ""; S.mute = false; S.read = 0; S.today = null; S.lastWho = ""; K.asked = ""; WU.drop(); touched(); marksNow(); K.running = null; K.lastOffer = -1e9; K.last = null; LOG.length = 0; FORCE.state = null; FORCE.counters = null; FORCE.rung = null; FORCE.plaques = null; cCache = null; saveSoon(); },
    },
};
FORCE.plaques = null;
