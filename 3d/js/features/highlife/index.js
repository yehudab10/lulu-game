// features/highlife/index.js — 💸 THE HIGH LIFE (roadmap 77 C, ci/highlife; plan 3d/docs/next/ci-highlife.md).
//
// LANDING 1 — ✈️ ABOARD + 🧾 THE BILLS. Money from Gelt Street and crime gets somewhere to GO, and wealth pulls her into
// bigger deals and bigger trouble, built on power's jet (features/power › jet.js / jetstand.js / jetcabin.js):
//   • on most jet flights (her own N-LULU or a charter) somebody ASKED FOR A LIFT and sits across the aisle (aboard.js):
//     💼 Mrs. Rosenzweig's fund (a stake that settles a played week later — and the side pocket, INSIDER TRADING),
//     🏛️ Councilman Feffer's quiet word (an envelope → a city contract — BRIBING A PUBLIC SERVANT),
//     🧳 Benny Shpilkis's case of cheese (pays on landing — SMUGGLING). Each a gamble drawn when she hands it over;
//     the crooked ones get riskier with use and cool down over played days (no caps: golden rule 14).
//   • her own jet COSTS past the hangar: fuel a leg + the crew a played week → THE BILLS: 📞 Mr. Zeitlin, her accountant,
//     pays the week's statement from her coins when he can (a 📱 letter); when he can't, people act it out: one week behind
//     → his letter; two → the crew walks (her own jet can't fly: power's flyWhy asks `jetWhy`); three → the leasing company
//     takes N-LULU (power's `repossess`). Paying what's owed brings the crew back.
// Rules: coins only, every path proven in scripts/tests3d/highliferules.js; Dina's mode none; shut on Shabbos / Yom Tov
// (Zeitlin's card says so, nobody's aboard); no pop-ups — lines, letters, rows. Multiplayer: the cabin is her own room
// (power's `sharedLife: false`) and the deals are her own results (golden rule 11's exception).
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { SWITCH, UPKEEP, ACCOUNTANT as AC, LINES as L, CHARGES, FUND, WORD, CASE, WEEK, SUITE, EVE, TABLE, EVE_LINES, PENT } from "./data.js";
import * as R from "./rules.js";
import * as AB from "./aboard.js";
import * as SU from "./suite.js";
import * as EV from "./evening.js";
import * as TB from "./table.js";
import * as PT from "./party.js";
import * as AP from "./apron.js";
import * as ST from "./street.js";
import * as PH from "./penthouse.js";
import * as VI from "./visit.js";
import { JET } from "../power/data.js";

const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("highlife");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bhighlife\b/.test(Q);

export const S = store("highlife", { v: 1, day: null, played: 0, legs: 0, owing: 0, behind: 0, stmt: 0,
    heat: { side: 0, word: 0, case: 0 }, heatAt: { side: 0, word: 0, case: 0 }, stakes: [], words: [], cases: [], flight: null, walked: false, tab: [], repoDue: null, bonusTo: 0 });
for (const k of ["stakes", "words", "cases", "tab"]) if (!Array.isArray(S[k])) S[k] = [];
for (const k of ["heat", "heatAt"]) if (!S[k] || typeof S[k] !== "object") S[k] = { side: 0, word: 0, case: 0 };

export const LOG = [];
export const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 80) LOG.shift(); };
export const FORCE = { holy: null, rolls: null };                  // tests: rolls = [u, u, …] used before Math.random
export const roll = () => (FORCE.rolls && FORCE.rolls.length ? FORCE.rolls.shift() : Math.random());
export const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
export function holy() {
    if (FORCE.holy != null) return !!FORCE.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
const FADE = { board: PENT.gift.fade, side: FUND.side.fade, word: WORD.fade, case: CASE.fade, exp: EVE.cheque.expense.fade, tip: TABLE.tip.fade };
/** Heat now (cooled over the played days since it was last raised). */
export const heat = k => R.cool(S.heat[k] || 0, S.played - (S.heatAt[k] | 0), FADE[k] || 7);
export function warm(k) { S.heat[k] = heat(k) + 1; S.heatAt[k] = S.played; saveSoon(); }

export const jetOwned = () => { try { return !!(ctx.power && ctx.power.jet && ctx.power.jet.jet.owned); } catch (e) { return false; } };
/** Post a letter (a 📱 row — never a pop-up). about: one matter, one letter (the new one takes the old one's place). */
export function letter(from, msg, emoji = "✉️", color = "#37474F", thread = from, about = "") {
    try { if (ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post) ctx.phone.inbox.post(Object.assign({ from, emoji, color, msg, thread, need: true }, about ? { about } : {})); } catch (e) { /* no phone */ }
    note("letter", { from, msg });
}
/** Take a fine: what she has now; the REST goes on Mr. Zeitlin's statement as debt (no silent cap — the bills' people act on
 *  it like any unpaid week). → taken now */
export function fine(n) {
    n = Math.max(0, Math.round(n) || 0);
    const t = Math.min(wallet.coins, n);
    if (t > 0) wallet.spend(t);
    if (n > t) owe(n - t, "a fine");
    return t;
}
/** Money she owes NOW (a fine she couldn't cover, a cheque on the account): straight onto what's owed. */
export function owe(n, from = "") {
    n = Math.max(0, Math.round(n) || 0);
    if (!n) return 0;
    S.owing = (S.owing | 0) + n; saveSoon();
    note("owe", { n, from });
    return n;
}
/** A line on the NEXT statement (the party, the napkin deal): billed with the week. */
export function tab(label, n) { n = Math.max(0, Math.round(n) || 0); if (n) { S.tab.push([String(label).slice(0, 60), n]); saveSoon(); } return n; }
export function warrant(charge) { try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(charge); } catch (e) { console.warn("[highlife] warrant", e); } }

// ── the played day (the same clock as power / realestate: a real day she played) ──
const today = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
export function newDay(d = today()) {
    if (S.day === d) return false;
    S.day = d; S.played++; saveSoon();
    try { dayTick(); } catch (e) { console.warn("[highlife] day", e); }
    return true;
}
export function dayTick() {
    if (!live()) return;
    AB.settle();
    SU.night();
    PH.day();
    try { EV.day(); TB.day(); AP.day(); if (PT.api.state.morning && PT.api.state.at < S.played) PT.morning(); } catch (e) { console.warn("[highlife] evening day", e); }
    if (S.played - (S.stmt | 0) >= WEEK) bill();
}

/** Another feature's thing on THE BILLS (features/yacht): { id, owns() → bool, lines() → [[label, n]] owed since the last statement,
 *  rows?() → [[label, text]] for Mr. Zeitlin's card, billed(), behind?(weeks), paid?() }. Never charged twice: billed() starts the next week. */
export const KEEPS = [];
/** …the same list, newest wins: { id, lines(), billed(), rows?() } without `owns` counts as hers while it has a line or a row (features/bigshot: the people who follow her). */
export function addKeep(k) { const i = KEEPS.findIndex(q => q.id === k.id); if (i >= 0) KEEPS[i] = k; else KEEPS.push(k); }
const hers = k => { try { return k.owns ? !!k.owns() : (k.lines() || []).length > 0 || !!(k.rows && k.rows().length); } catch (e) { return false; } };
const each = (f, ...a) => { for (const k of KEEPS) try { if (k[f]) k[f](...a); } catch (e) { console.warn("[highlife] bill", k.id, e); } };
const keepLines = () => KEEPS.flatMap(k => { try { return k.lines() || []; } catch (e) { return []; } });
// ══ 🧾 THE BILLS ════════════════════════════════════════════════════════════════════════════════════════════════════
export function keeps() { const n = SU.pending(); return { jet: jetOwned(), legs: S.legs | 0, extra: (n > 0 ? [[`The TKA suite · ${n} night${n === 1 ? "" : "s"}`, n * SUITE.night]] : []).concat(PH.lines(), keepLines(), S.tab.map(x => [x[0], x[1]])) }; }
/** The week's statement: Zeitlin pays it from her coins if he can; if not, she falls behind and people act. */
export function bill() {
    S.stmt = S.played;
    const st = R.statement(keeps());
    S.legs = 0; SU.billLine(); PH.billed(); each("billed"); S.tab = [];
    if (st.sum <= 0 && !S.owing) { saveSoon(); return st; }
    S.owing += st.sum;
    const covered = wallet.coins >= S.owing && wallet.spend(S.owing);
    if (covered) S.owing = 0;
    const b = R.behindAfter(S.behind, covered);
    S.behind = b.behind;
    letter(AC.name, L.statement(st.sum, covered), AC.emoji, AC.color, AC.thread, "statement");
    if (!covered) {
        each("behind", b.behind);
        if (b.walk && SU.kept()) SU.drop();
        if (b.repo) PH.foreclose(); else if (b.walk) PH.behind();      // (landing 6: the co-op board — the lease ends / the arrears letter / a forced sale)                       // (the hotel drops the standing booking; the manager tells her)
        if (b.repo && jetOwned()) AP.send();                     // (landing 4: the leasing company's man waits at the gate — apron.js)
        else if (b.walk && jetOwned() && !S.walked) { S.walked = true; letter(AC.name, L.crewWalked, AC.emoji, AC.color, AC.thread); emit("highlife:crew", { walked: true }); }
        else if (S.behind === 1) letter(AC.name, L.behind1, AC.emoji, AC.color, AC.thread);
    }
    saveSoon();
    note("bill", { sum: st.sum, covered, behind: S.behind });
    emit("highlife:bill", { sum: st.sum, covered, behind: S.behind });
    return st;
}
/** Pay everything owed (📞 Zeitlin). → the line */
export function payUp() {
    if (!S.owing) return L.paid;
    if (!wallet.spend(S.owing)) return L.broke(S.owing);
    note("pay", { n: S.owing });
    S.owing = 0; S.behind = 0;
    const was = S.walked; S.walked = false; saveSoon(); each("paid");
    AP.call();
    if (was) emit("highlife:crew", { walked: false });
    return was ? L.crewBack : L.paid;
}
/** power's flyWhy asks: may her OWN jet fly? → "" | the line why not */
export function jetWhy() { return live() && S.walked && jetOwned() ? L.crewWhy : ""; }

on("power:jet", e => {
    if (!e || !live()) return;
    if (e.phase === "fly" && e.how === "fly") { S.legs = (S.legs | 0) + 1; saveSoon(); }
    if (e.phase === "fly") AB.boarding(e);
    if (e.phase === "cabin") AB.seat();
});
on("abroad:landed", () => { if (live()) AB.landed(); });

// ── 📞 Mr. Zeitlin, her accountant ──
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmt = n => Math.round(n).toLocaleString("en-US");
function zeitRender(el) {
    if (holy()) { el.innerHTML = `<div class="lp-note">${AC.emoji} <b>${esc(AC.name)}</b> — ${esc(L.shabbos)}</div>`; return; }
    const st = R.statement(keeps()), k = keeps();
    let h = `<div class="lp-note">${AC.emoji} <b>${esc(AC.name)}</b> — ${esc(L.card)}</div>`;
    const rows = [];
    if (k.jet) {
        rows.push(["N-LULU · the hangar", `${fmt(JET.upkeep)} a day`], ["The crew", `${fmt(UPKEEP.crew)} a week`], ["Fuel", `${fmt(UPKEEP.fuel)} a leg`]);
    }
    for (const q of KEEPS) try { if (q.rows) rows.push(...q.rows()); } catch (e) { /* its own problem */ }
    for (const s of S.stakes) if (!s.done) rows.push([`In the fund${s.side ? " (side pocket)" : ""}`, `${fmt(s.n)}`]);
    for (const w of S.words) if (!w.done) rows.push(["A city contract", "pending"]);
    for (const d of EV.st().deals) if (!d.done) rows.push([d.kind === "cousin" ? "Cousin Shloimy's ice" : d.kind === "place" ? `A placement in ${d.co}` : "The pickle merger", `${fmt(d.n)}`]);
    for (const x of S.tab) rows.push([x[0], `${fmt(x[1])} on the next statement`]);
    if (AP.pending()) rows.push(["Shlep Leasing", "a man at the gate with a tug"]);
    if (rows.length) h += rows.map(r => `<div class="btn lp-row nonav" style="pointer-events:none"><span class="lp-tx"><b>${esc(r[0])}</b><small>${esc(r[1])}</small></span></div>`).join("");
    else h += `<p class="lp-empty">${esc(L.nothing)}</p>`;
    if (!holy() && ctx.hotel && ctx.hotel.open) h += SU.kept()
        ? `<button class="btn lp-row" data-hl="suite"><span class="lp-tx"><b>${esc(SUITE.rowDrop)}</b><small>the TKA's top suite · ${fmt(SUITE.night)} a night</small></span></button>`
        : `<button class="btn lp-row" data-hl="suite"><span class="lp-tx"><b>${esc(SUITE.rowKeep(SUITE.night))}</b><small>${esc(SUITE.sub)}</small></span></button>`;
    h += PH.zeitRows();
    if (!holy() && EV.invited()) h += `<button class="btn lp-row" data-hl="car"><span class="lp-tx"><b>${esc(EV.carLabel())}</b><small>the round table · tonight</small></span></button>`;
    if (S.owing > 0) h += `<button class="btn lp-row" data-hl="pay"><span class="lp-tx"><b>${esc(L.owe(S.owing))}</b><small>${S.behind ? `${S.behind} week${S.behind === 1 ? "" : "s"} behind` : "this week"}</small></span></button>`;
    h += `<p class="lp-fine" id="hlSaid"></p><p class="lp-fine">This week so far: ${fmt(st.sum)} coins.</p>`;
    el.innerHTML = h;
    const sb = el.querySelector("[data-hl=suite]");
    if (sb) sb.addEventListener("click", () => { const line = SU.kept() ? SU.letGo() : SU.keep(); zeitRender(el); const p = el.querySelector("#hlSaid"); if (p) p.textContent = line; });
    for (const pb of el.querySelectorAll("[data-hl=pent]")) pb.addEventListener("click", () => { const line = PH.letGo(pb.dataset.res || "penthouse"); zeitRender(el); const p = el.querySelector("#hlSaid"); if (p) p.textContent = line; });
    const cb = el.querySelector("[data-hl=car]");
    if (cb) cb.addEventListener("click", () => { const line = EV.car(); const p = el.querySelector("#hlSaid"); if (p) p.textContent = line; });
    const b = el.querySelector("[data-hl=pay]");
    if (b) b.addEventListener("click", () => { const line = payUp(); zeitRender(el); const p = el.querySelector("#hlSaid"); if (p) p.textContent = line; });
}

// (a 2-second timer, not a per-frame hook: nothing here needs a frame)
if (typeof setInterval === "function") setInterval(() => {
    try { if (live() && (ctx.state === "playing" || ctx.state === "footRun") && !ctx.paused) newDay(); } catch (e) { /* */ }
}, 2000);

on("boot", () => {
    try {
        if (ctx.community && ctx.community.addContact) ctx.community.addContact({ id: "zeitlin", icon: AC.emoji, name: AC.name, tag: AC.tag, color: AC.color, render: zeitRender,
            when: () => live() && (jetOwned() || SU.kept() || PH.kept() || wallet.coins >= AC.finds || S.owing > 0 || S.stakes.some(s => !s.done) || S.words.some(w => !w.done) || EV.invited() || S.tab.length > 0 || KEEPS.some(hers)) });
    } catch (e) { console.warn("[highlife] contact", e); }
    try { if (ctx.law && ctx.law.addCharge) for (const c of CHARGES) ctx.law.addCharge(c); } catch (e) { console.warn("[highlife] charges", e); }
});

ctx.highlife = {
    get on() { return live(); },
    jetWhy, payUp, keeps, heat,
    get owing() { return S.owing; }, get behind() { return S.behind; }, get walked() { return !!S.walked; },
    aboard: AB.api,
    suite: SU.api,
    penthouse: PH.api,
    visit: VI.api,
    evening: EV.api, table: TB.api, party: PT.api, lease: AP.api, street: ST.api,
    /** power's private gate asks first (the leasing company's man) → true when he took over */
    apron: () => AP.gate(),
    /** Something of hers was sold to cover what she owes: n comes off it (never below 0). */
    settle(n) { const k = Math.min(S.owing | 0, Math.max(0, Math.round(n) || 0)); S.owing = (S.owing | 0) - k; if (!S.owing) S.behind = 0; saveSoon(); return k; },
    owe, tab, addKeep, addBill: addKeep,
    debug: { S, LOG, R, FORCE, SWITCH, AB, newDay, bill, dayTick, fine, zeit: zeitRender,
        on(v = true) { SWITCH.on = !!v; },
        /** (tests) her coins now */
        purse: () => wallet.coins,
        /** (tests) set her coins to n */
        coins(n) { const c = wallet.coins; if (n < c) wallet.spend(c - n); else if (n > c) wallet.add(n - c); return n; },
        days(n = 1) { for (let i = 0; i < n; i++) { S.day = null; S.played++; dayTick(); } saveSoon(); return S.played; },
        reset() { Object.assign(S, { day: null, played: 0, legs: 0, owing: 0, behind: 0, stmt: 0, heat: { side: 0, word: 0, case: 0 }, heatAt: { side: 0, word: 0, case: 0 }, stakes: [], words: [], cases: [], flight: null, walked: false, tab: [], repoDue: null, bonusTo: 0, eve: {}, party: { at: -99, napkin: null, morning: false }, tips: [], rumour: null, suite: { on: false, nights: 0, dropped: false, told: true }, pent: null, res: {} }); saveSoon(); },
    },
};
