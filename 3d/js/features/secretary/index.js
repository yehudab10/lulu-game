// ─────────────────────────────────────────────────────────────────────────
//  features/secretary — 🗂️ A SECRETARY (roadmap 66, ci/scandal; the owner 2026-12-08 + 2026-12-21: "Incooperated with
//  existing game features"). Plan: 3d/docs/next/ci-scandal.md. Switch: data.js › SWITCH (?secretary=0).
//
//  AT OFFICIALS' DOORS: City Hall's own secretary (features/cityhall's Mrs. Fein / Mrs. Gold — wrapped, never replaced:
//  the lobby's LOBBY_BUILDERS) is the PERSON IN THE WAY (golden rule 14): she ASKS what Lulu wants (rule 13) — 📅 the
//  mayor's calendar (a slot in a day or two, or the "scheduling fund" today — a gamble that can come out through power's
//  scandal door; the meeting is one of power's favours, whoever she is), 🗞️ how his week's going (a leaky one gives away
//  dirt → features/scandal › learn), 👀 the desk while she's on the phone (a sharp one notices) — "Something else" goes to
//  what the desk did before (the mayor's office, the advisor's rows).
//  HER OWN: when Lulu is a boss (a shop, a route, the mayor's office, a CEO, a listed shop) — 📱 › My stuff (kind "owned"):
//  three from the temp agency, each a seeded character (loyal ↔ leaky, sharp ↔ sloppy) and a wage a played day (a sink).
//  She keeps the calendar (what's due, read from the features that own it), keeps the books (the route helper's skim),
//  and can be got at: a leaky one sells the calendar to the paper (a story about Lulu, through power's door).
//
//  ctx.secretary { on, mine(), hire(id), raise(), fire(), calendar(), atDoor(town), meetDay(), debug }
//  Events: secretary:meet {town, how} · secretary:spill {town, key} · secretary:hire {id} · secretary:leak {id}
// ─────────────────────────────────────────────────────────────────────────
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { LOBBY_BUILDERS } from "../cityhall/lobby.js";
import { EXTRA as DESK_EXTRA } from "../careers/desks.js";
import { TOWNS } from "../cityhall/data.js";
import { SWITCH, AT_DOORS, MEET, TALK, CANDIDATES, HIRE, LINES } from "./data.js";
import * as WK from "./work.js";
import * as CK from "./clerk.js";
import * as DRS from "./doors.js";
import { frumieDebug } from "./frumie.js";

const Q = typeof location !== "undefined" ? location.search : "";
const QP = new URLSearchParams(Q).get("secretary");
if (QP === "1" || QP === "on") SWITCH.on = true;
if (QP === "0" || QP === "off") SWITCH.on = false;
if (ctx.TEST && QP == null) SWITCH.on = /[?&]enable=[^&]*\bsecretary\b/.test(Q);

export const S = store("secretary", { v: 1, played: 0, day: null, meet: null, fund: 0, spilled: {}, cold: {}, mine: null, owed: 0 });
export const LOG = [];
const note = (ev, d = {}) => { LOG.push(Object.assign({ ev, t: Date.now() }, d)); if (LOG.length > 60) LOG.shift(); };
export const FORCE = { holy: null, roll: null, boss: null };
const dina = () => !!(ctx.G && ctx.G.mode === "dina") || /^dina/.test(ctx.state || "");
export const live = () => SWITCH.on && !dina();
const abroad = () => !!(ctx.region && ctx.region.abroad);
const roll = () => (FORCE.roll != null ? FORCE.roll : Math.random());
const pick = a => a[Math.floor(Math.random() * a.length)];
function holy() {
    if (FORCE.holy != null) return !!FORCE.holy;
    try { const d = ctx.seasons && ctx.seasons.day && ctx.seasons.day(); return !!(d && (d.shabbos || d.yomtov)); } catch (e) { return false; }
}
const herName = () => { try { return (ctx.player && ctx.player.name && ctx.player.name()) || "Lulu"; } catch (e) { return "Lulu"; } };
const h01 = k => { let h = 2166136261; for (const c of String(k)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; return (h >>> 0) / 4294967296; };

// ── her played days (only days she plays count; power's way) ──
const realDay = () => (ctx.realestate && ctx.realestate.today ? ctx.realestate.today() : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000));
function newDay(d = realDay()) {
    if (S.day === d) return false;
    S.day = d; S.played++; S.spilled = {}; S.cold = {};
    try { dayMine(); } catch (e) { console.warn("[secretary] day", e); }
    saveSoon();
    return true;
}
let dT = 0;
hook("hud", dt => {
    if (!live() || (dT += dt) < 2) return;
    dT = 0;
    if ((ctx.state === "playing" || ctx.state === "footRun") && !ctx.paused) newDay();
});

// ════ AT THE DOOR: City Hall's secretary ════
export const atDoor = town => { const D = AT_DOORS[town]; if (!D) return null; const T = TOWNS[town]; return Object.assign({ town }, D, { name: (T && T.secretary && T.secretary.name) || D.name }); };
const meetOdds = () => Math.min(MEET.cap, MEET.risk + MEET.grow * Math.max(0, S.fund | 0));
const oddsWords = p => (p >= 0.75 ? "3 in 4 you get caught" : p >= 0.5 ? "1 in 2 you get caught" : p >= 0.33 ? "1 in 3 you get caught" : p >= 0.2 ? "1 in 4 you get caught" : "1 in 5 you get caught");
const waitDays = town => MEET.wait[0] + Math.floor(h01(`meet:${town}:${Math.floor(S.played / 7)}`) * (MEET.wait[1] - MEET.wait[0] + 1));
export const meetDay = () => S.meet;
const mayorShort = town => { try { return ctx.cityhall.mayor(town).short; } catch (e) { return "the mayor"; } };
const isHerOffice = town => { try { return !!(ctx.careers && ctx.careers.civic && ctx.careers.civic.mayorOf && ctx.careers.civic.mayorOf(town) === "lulu"); } catch (e) { return false; } };

/** The meeting: one of power's favours, whoever she is (the price was the wait or the fund). */
async function meeting(rt, D, o) {
    const P = ctx.power;
    if (!P || !P.on) { await rt.say(D.name, LINES.meetDone, o); return; }
    const u = ctx.scandal && ctx.scandal.under ? ctx.scandal.under("mayor:" + D.town) : "";
    if (u) { await rt.say(D.name, u, o); return; }
    await rt.say(D.name, LINES.nowIn, o);
    const fav = P.favours();
    const labels = fav.map(f => f.ok ? f.label : `${f.label} · ${f.why}`).concat(["Not now"]);
    const i = await rt.choose(mayorShort(D.town), "\"So. You got in. What can the office do for you?\"", labels, { emoji: "🎩", color: "#4E342E", person: rt.byId.mayor || null });
    if (i < 0 || i >= fav.length) { await rt.say(D.name, LINES.meetDone, o); return; }
    if (!fav[i].ok) { await rt.say(mayorShort(D.town), fav[i].why, { emoji: "🎩", color: "#4E342E" }); return; }
    const line = P.mayor(fav[i].kind, { meeting: true });
    S.meet = null; saveSoon();
    note("meeting", { town: D.town, kind: fav[i].kind });
    emit("secretary:meet", { town: D.town, how: "met", kind: fav[i].kind });
    if (line) await rt.say(mayorShort(D.town), line, { emoji: "🎩", color: "#4E342E" });
}
async function calendarDesk(rt, D, o) {
    if (S.meet && S.meet.town === D.town) {
        const left = S.meet.day - S.played;
        if (left > 0) { await rt.say(D.name, LINES.notYet(left), o); return; }
        await meeting(rt, D, o);
        return;
    }
    const days = waitDays(D.town), p = meetOdds();
    await rt.say(D.name, LINES.meetAsk(days, MEET.fund), o);
    const i = await rt.choose(D.name, "Well?", LINES.meetOpts(days, MEET.fund, oddsWords(p)), o);
    if (i === 0) { S.meet = { town: D.town, day: S.played + days }; saveSoon(); note("book", { town: D.town, days }); emit("secretary:meet", { town: D.town, how: "booked" }); await rt.say(D.name, LINES.booked(days), o); return; }
    if (i !== 1) return;
    if ((wallet.coins | 0) < MEET.fund || !wallet.spend(MEET.fund)) { await rt.say(D.name, "\"The fund takes coins. Real ones.\"", o); return; }
    const out = roll() < p;
    S.fund = (S.fund | 0) + 1;
    saveSoon();
    note("fund", { town: D.town, out });
    emit("secretary:meet", { town: D.town, how: "fund", out });
    await rt.say(D.name, LINES.bought, o);
    // (decided now, stored in the story's day: it runs tomorrow if it came out — through power's door, a story about HER)
    if (out) S.fundOut = { day: S.played + 1, town: D.town };
    await meeting(rt, D, o);
}
async function talkDesk(rt, D, o) {
    if (S.cold[D.town]) { await rt.say(D.name, LINES.cold(D.name), o); return; }
    if (S.spilled[D.town]) { await rt.say(D.name, LINES.said, o); return; }
    if (!(roll() < D.leak * TALK.spill)) { await rt.say(D.name, pick(LINES.loyal), o); return; }
    const h = ctx.scandal && ctx.scandal.learn ? ctx.scandal.learn(D.of, "secretary") : null;
    if (!h) { await rt.say(D.name, LINES.dry, o); return; }
    S.spilled[D.town] = 1; saveSoon();
    note("spill", { town: D.town, key: h.key });
    emit("secretary:spill", { town: D.town, key: h.key });
    await rt.say(D.name, LINES.spill(D.name, h.what), o);
}
async function peekDesk(rt, D, o) {
    if (S.cold[D.town]) { await rt.say(D.name, LINES.cold(D.name), o); return; }
    if (roll() < D.sharp * TALK.peekCaught) {
        S.cold[D.town] = 1; saveSoon();
        try { ctx.react && ctx.react.did && ctx.react.did("secretary:peek", { crooked: 1 }, [], "hall"); } catch (e) { /* */ }
        note("peek", { town: D.town, caught: true });
        await rt.say(D.name, LINES.peekCaught(D.name), o);
        return;
    }
    await rt.say("Lulu", LINES.peekOk, { emoji: "👀" });
    const h = ctx.scandal && ctx.scandal.learn ? ctx.scandal.learn(D.of, "desk") : null;
    note("peek", { town: D.town, caught: false, key: h && h.key });
    if (h) { h.solid = true; saveSoon(); await rt.say("Lulu", `"${h.what}." …Huh.`, { emoji: "🗂️" }); }
    else await rt.say("Lulu", "Lunch orders. A crossword. Nothing.", { emoji: "🗂️" });
}
/** Her own business → [{ label, run(rt) }] (the calendar, his week, the desk). */
function rowsAt(rt, D) {
    if (!live() || abroad() || isHerOffice(D.town)) return [];
    const o = { emoji: "🗂️", person: rt.byId.secretary || null, color: "#6A1B9A" };
    const sh = fn => async r => { if (holy()) { await r.say(D.name, LINES.shabbos, o); return; } return fn(r, D, o); };
    const due = S.meet && S.meet.town === D.town && S.meet.day <= S.played;
    return [
        { label: due ? LINES.rows.meetNow : LINES.rows.meet, run: sh(calendarDesk) },
        { label: LINES.rows.talk, run: sh(talkDesk) },
        { label: LINES.rows.peek, run: sh(peekDesk) },
    ];
}
/** The desk's menu (rule 13: she asks; "Something else" → what the desk did before) — when no careers role wraps it. */
async function door(rt, D, prev) {
    const o = { emoji: "🗂️", person: rt.byId.secretary || null, color: "#6A1B9A" };
    const rows = rowsAt(rt, D);
    const labels = rows.map(x => x.label).concat(prev ? [LINES.rows.other] : [], [LINES.rows.nah]);
    const i = await rt.choose(D.name, LINES.ask(D.name, mayorShort(D.town)).replace(/^[^:]*: /, ""), labels, o);
    if (i >= 0 && i < rows.length) return rows[i].run(rt);
    if (prev && i === rows.length) return prev(rt);
}
const dOf = rt => atDoor((rt && rt.data && rt.data.V && rt.data.V.town) || (ctx.town && ctx.town.id) || "midwood");
// (careers wraps this desk for the advisor: its menu shows these rows itself — desks.js › EXTRA — so it's ONE menu)
DESK_EXTRA.push({ hot: "secretary", room: "cityhall", rows: rt => { const D = dOf(rt); return D ? rowsAt(rt, D) : []; } });
LOBBY_BUILDERS.push((rt, B, I) => {
    if (!live() || abroad()) return;
    const D = atDoor(I.town);
    const sec = rt.hots.find(h => h.id === "secretary");
    if (!D || !sec) return;
    const prev = sec.action;
    // (careers' desk wraps it after the build — then this is its "Something else" and goes straight to what was there)
    sec.action = r => (live() && !isHerOffice(I.town) && !sec._careers ? door(r, D, prev) : prev(r));
    sec._secretary = true;
});

// ════ HER OWN ════
/** Is she a boss (someone who'd need a secretary)? → what of | "" */
export function boss() {
    if (FORCE.boss != null) return FORCE.boss;
    try { if (ctx.playershops && ctx.playershops.mine && ctx.playershops.mine().length) return "shop"; } catch (e) { /* */ }
    try { if (ctx.route && ctx.route.S && (ctx.route.S.machines || []).some(m => m.spot)) return "route"; } catch (e) { /* */ }
    try { for (const t of ["midwood", "lakewood"]) if (isHerOffice(t)) return "mayor"; } catch (e) { /* */ }
    try { const j = ctx.corp && ctx.corp.job && ctx.corp.job(); if (j && j.rung >= 4) return "ceo"; } catch (e) { /* */ }
    try { if (ctx.ipo && ctx.ipo.listing && ctx.ipo.listing()) return "listed"; } catch (e) { /* */ }
    return "";
}
export const mine = () => (S.mine ? Object.assign({}, CANDIDATES.find(c => c.id === S.mine.id) || {}, S.mine) : null);
/** The agency's three this played week (seeded). */
export function candidates() {
    const wk = Math.floor(S.played / 7), L = CANDIDATES.slice();
    L.sort((a, b) => h01(`cand:${wk}:${a.id}`) - h01(`cand:${wk}:${b.id}`));
    return L.slice(0, HIRE.show);
}
export function hire(id) {
    if (!live() || S.mine) return "";
    const c = CANDIDATES.find(x => x.id === id);
    if (!c) return "";
    S.mine = { id, leak: c.leak, sharp: c.sharp, wage: c.wage, since: S.played, owed: 0 };
    saveSoon(); note("hire", { id }); emit("secretary:hire", { id });
    return LINES.hired(c);
}
export function raise() {
    const m = S.mine;
    if (!m) return "";
    m.wage += HIRE.raise; m.leak = Math.max(HIRE.floor, m.leak - HIRE.raiseLeak);
    saveSoon(); note("raise", { wage: m.wage });
    return LINES.raised(mine().name);
}
export function fire() {
    const m = mine();
    if (!m) return "";
    S.mine = null; saveSoon();
    note("fire", { id: m.id });
    // a leaky one may talk on the way out (when there's something to tell)
    if (crookedNow() > 0 && roll() < m.leak * HIRE.quitLeak) leak(m, true);
    return LINES.gone(m.name);
}
const crookedNow = () => { try { return ctx.react && ctx.react.on ? Math.max(ctx.react.level("crooked", "hall") | 0, ctx.react.level("crooked", "trade") | 0, ctx.react.level("crooked", "street") | 0) : 0; } catch (e) { return 0; } };
function leak(m, out) {
    const n = herName();
    try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ size: 1, src: "secretary", head: out ? LINES.leakedOut(n) : LINES.leaked(n) }); } catch (e) { /* */ }
    note("leak", { id: m.id, out: !!out });
    emit("secretary:leak", { id: m.id, out: !!out });
}
/** A played day with her own secretary: the wage; a leaky one may sell the calendar (only if there's something crooked to tell). */
function dayMine() {
    // the scheduling fund came out (decided when she paid)
    if (S.fundOut && S.fundOut.day <= S.played) {
        const t = S.fundOut.town; S.fundOut = null;
        try { if (ctx.power && ctx.power.scandal) ctx.power.scandal({ size: 1, src: "secretary", head: `${herName().toUpperCase()} PAID THE MAYOR'S "SCHEDULING FUND" — ${mayorShort(t).toUpperCase()}'S CALENDAR SUDDENLY VERY FREE` }); } catch (e) { /* */ }
    }
    const m = S.mine;
    if (!m) return;
    if (!wallet.spend(m.wage)) { m.owed = (m.owed | 0) + 1; if (m.owed >= 2) { const nm = mine().name; S.mine = null; note("walked", {}); try { ctx.phone && ctx.phone.inbox && ctx.phone.inbox.post({ from: nm, emoji: "🗂️", color: "#6A1B9A", msg: LINES.walked(nm), need: true }); } catch (e) { /* */ } return; } }
    else m.owed = 0;
    const c = crookedNow();
    if (c > 0 && roll() < m.leak * HIRE.leakDay * c) leak(mine(), false);
}

/** Her calendar: what's due, read from the features that own it (never a copy). → [{ icon, text }] */
export function calendar() {
    const out = [];
    if (S.meet) { const d = S.meet.day - S.played; out.push({ icon: "📅", text: d > 0 ? `${mayorShort(S.meet.town)} sees you ${d === 1 ? "tomorrow" : "in " + d + " days"} — City Hall` : `${mayorShort(S.meet.town)} sees you today — City Hall` }); }
    try { const w = (ctx.law && ctx.law.warrants) || []; if (w.length) out.push({ icon: "⚖️", text: `${w.length} charge${w.length > 1 ? "s" : ""} on file — the court wants a word` }); } catch (e) { /* */ }
    try { const H = ctx.highlife; const n = H && (typeof H.owing === "function" ? H.owing() : H.owing); if (n > 0) out.push({ icon: "🧾", text: `Mr. Zeitlin's statement: ${n} owed` }); } catch (e) { /* */ }
    try { const f = ctx.scandal && ctx.scandal.front && ctx.scandal.front(); if (f && f.s.who === "lulu") out.push({ icon: "📰", text: "You're on page one. She's taking messages." }); } catch (e) { /* */ }
    // the books: the route's helper (a sharp one notices the skim)
    try {
        const m = S.mine, Hh = ctx.route && ctx.route.S && ctx.route.S.helper;
        if (m && Hh && (Hh.skimSince | 0) > 0 && h01(`books:${S.played}:${m.id}`) < m.sharp * HIRE.books) out.push({ icon: "📒", text: LINES.books(Hh.name, Math.round(Hh.skimSince)) });
    } catch (e) { /* */ }
    return out;
}

// ── 📱 › My stuff (one "owned" row) ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function render(el) {
    const m = mine();
    let h = "";
    if (!m) {
        h += `<div class="lp-note">🗂️ ${esc(LINES.agency)}</div>`;
        for (const c of candidates()) h += `<button class="btn lp-row" data-hire="${c.id}"><span class="lp-tx"><b>${esc(LINES.hire(c))}</b><small>"${esc(c.line)}"</small></span></button>`;
    } else {
        h += `<div class="lp-note">🗂️ <b>${esc(m.name)}</b> · ${m.wage} a day <small>${esc(LINES.trait(m))}</small></div>`;
        const cal = calendar();
        h += `<p class="lp-fine"><b>${esc(LINES.calendar)}</b></p>`;
        h += cal.length ? cal.map(x => `<div class="lp-note">${x.icon} ${esc(x.text)}</div>`).join("") : `<p class="lp-fine">${esc(LINES.nothing)}</p>`;
        h += `<button class="btn lp-row" data-sec="raise"><span class="lp-tx"><b>${esc(LINES.raise(HIRE.raise))}</b></span></button>`;
        h += `<button class="btn lp-row" data-sec="fire"><span class="lp-tx"><b>${esc(LINES.let(m.name))}</b></span></button>`;
    }
    h += `<p class="lp-fine" id="secSaid"></p>`;
    el.innerHTML = h;
    const said = t => { const p = el.querySelector("#secSaid"); if (p && t) p.textContent = t; };
    el.querySelectorAll("[data-hire]").forEach(b => b.addEventListener("click", () => { const t = hire(b.dataset.hire); render(el); said(t); }));
    el.querySelectorAll("[data-sec]").forEach(b => b.addEventListener("click", () => { const t = b.dataset.sec === "raise" ? raise() : fire(); render(el); said(t); }));
}
on("boot", () => {
    try {
        if (!ctx.phone || !ctx.phone.add) return;
        ctx.phone.add({ kind: "owned", id: "secretary", order: 58,
            visible: () => live() && !abroad() && (!!S.mine || !!boss()),
            row: () => { const m = mine(); const c = m ? calendar() : []; return { icon: "🗂️", color: "#6A1B9A", title: m ? LINES.row : LINES.rowNew, sub: m ? (c[0] ? c[0].text : m.name) : LINES.rowNone, none: !m }; },
            render });
    } catch (e) { console.warn("[secretary] phone", e); }
});

// ════ WORKING AS ONE: two pieces of played work on every company's front desk (corporate's addWork — work.js) ════
on("boot", () => { if (SWITCH.on) { try { WK.plug(); } catch (e) { console.warn("[secretary] work", e); } } });
// ════ THE JUDGE'S SECRETARY: the courthouse clerk (clerk.js — law's own court hook) ════
CK.plug({ live, holy, roll });

ctx.secretary = {
    get on() { return live(); },
    mine, hire, raise, fire, calendar, candidates, atDoor, meetDay, boss,
    debug: {
        S, LOG, FORCE, SWITCH, newDay, dayMine, door, WK, CK, doors: DRS.doorsDebug, frumie: frumieDebug,
        on(v = true) { SWITCH.on = !!v; },
        days(n = 1) { for (let i = 0; i < n; i++) { S.played++; S.spilled = {}; S.cold = {}; dayMine(); } saveSoon(); return S.played; },
        reset() { S.played = 0; S.day = null; S.meet = null; S.fund = 0; S.spilled = {}; S.cold = {}; S.mine = null; S.fundOut = null; S.page = null; S.pages = 0; S.clerkSaid = null; S.doors = null; LOG.length = 0; FORCE.holy = null; FORCE.roll = null; FORCE.boss = null; saveSoon(); },
    },
};
