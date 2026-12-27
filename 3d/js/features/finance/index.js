// features/finance/index.js — 💹 THE CAREERS AND THE CROOKED SIDE OF GELT STREET (roadmap 74 D, ci/finance; plan
// 3d/docs/next/ci-finance.md). → ctx.finance.
//   the switch:   data.js › SWITCH (`?finance=0|1`; a test page only with `&enable=…finance…`)
//   the roles:    roles.js (careers role rows registered from here, like features/corporate)
//   the desk:     ONE ✋ "📈 The investment desk" in the room the brokerage stands in — ci/wallst's brokerage when it exists
//                 (`ctx.wallst.room("brokerage")` → its spots), until then the bank lobby's front-right corner (STANDIN):
//                 a code-built desk + two chairs, Mr. Feivish behind it by the hour (shut Shabbos / Yom Tov / at night).
//                 The desk ASKS (golden rule 13): the job row (the licence exam / my job) · 💬 Something else · Not now.
//   the shift:    broker.js (careers' INDOOR.broker): three clients, the order ticket, paid by careers inside CAREER_DAY.
// Nothing here pays except careers' own shift pay. The licence fee is a sink (never refunded).
import { ctx, on, emit } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import { holyNow, worldNow } from "../storefronts/hours.js";
import { current } from "../interiors/engine.js";
import { S as CS, K as CK, hire, startShift, blocked, why, quit, left, rankName, INDOOR } from "../careers/engine.js";
import { RANKS, SWITCH as CSWITCH } from "../careers/data.js";
import { CROOK, SWITCH, ID, STANDIN, WROOMS, HOSTS, HOST, L, L2, L3, LICENCE, BADGE, FUND_IN, REG_EXAM, AGENCY, L4, L5, CLIENTS, NAMES, BOILER, AGAIN } from "./data.js";
import * as R from "./rules.js";
import BROKER, { TRADER, ANALYST, FUNDR, REG } from "./roles.js";
import { RG, runCase } from "./regulator.js";
import { CR, bindCrook, chatFin } from "./crook.js";
import { bindLinks, linksDebug } from "./links.js";
import { FD as FUNDD, bindFund, nav as fundNav } from "./fund.js";
import "./trader.js";
import { report, bindSave, covered, AN } from "./analyst.js";
import { TR } from "./trader.js";
import { BK, serve } from "./broker.js";
import { buildDesk, setAt, STG } from "./stage.js";
import { ensureModels } from "../../models.js";
import { BL, passOn } from "./boiler.js";
import { CM, CHARGES, file as cmFile, openCase, banned as cmBanned, hasFilings, window_ as filingWindow } from "./commission.js";

// ── the switch ──
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("finance");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bfinance\b/.test(Q);
CSWITCH.broker = !!(SWITCH.on && SWITCH.broker);
CSWITCH.trader = !!(SWITCH.on && SWITCH.trader);
CSWITCH.analyst = !!(SWITCH.on && SWITCH.analyst);
CSWITCH.fund = !!(SWITCH.on && SWITCH.fund);
CSWITCH.regulator = !!(SWITCH.on && SWITCH.regulator);

export const F = { force: {}, log: [], clock: null };
const now = () => (F.clock != null ? F.clock : Date.now());
const log = (ev, d = {}) => { F.log.push(Object.assign({ ev, at: now() }, d)); if (F.log.length > 80) F.log.shift(); };
const SAVE = store(ID, R.blank());
Object.assign(SAVE, R.clean(SAVE));
bindSave(SAVE); bindFund(SAVE); bindCrook(SAVE); bindLinks(SAVE);
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const abroad = () => !!(ctx.region && ctx.region.abroad);
/** On for her right now. */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !abroad();
const careersOn = () => !!(ctx.careers && ctx.careers.on);
const shut = () => (F.force.shut != null ? !!F.force.shut : (() => { try { return !!holyNow(); } catch (e) { return false; } })());
const hourNow = () => { if (F.force.hour != null) return F.force.hour; try { const d = worldNow(); return d && d.getHours ? d.getHours() : 12; } catch (e) { return 12; } };
const open = () => !shut() && hourNow() >= HOST.open[0] && hourNow() < HOST.open[1];

// ── where the desks stand: ci/wallst's rooms on Gelt Street (when its street is on), else the stand-in in the bank ──
const ALL = ["broker", "trader", "analyst", "fund", "regulator"];
const wallstLive = () => { try { const W = ctx.wallst; return !!(W && W.on && W.room && ctx.enabled("wallst")); } catch (e) { return false; } };
/** Room id → { key, S (the spot map), jobs, host } | null. */
export function deskAt(id) {
    if (wallstLive()) {
        for (const [k, v] of Object.entries(WROOMS)) if (ctx.wallst.room(k) === id) return { key: k, S: v.S, jobs: v.jobs, host: HOSTS[v.host] };
        return null;
    }
    return id === STANDIN.room ? { key: "standin", S: STANDIN, jobs: ALL, host: HOSTS.feivish } : null;
}
/** The spot map of the desk in room `id` → { desk, her, client, host, door } | null. */
export const spots = id => { const d = deskAt(id); return d ? d.S : null; };
/** Where a job's desk is now → the room id. */
export function deskRoom(job = "broker") {
    if (wallstLive()) for (const [k, v] of Object.entries(WROOMS)) if (v.jobs.includes(job)) return ctx.wallst.room(k);
    return STANDIN.room;
}

// (careers' ONE hook for a workplace off the town grid — corporate set it first; chained, never replaced: she is at a finance
//  desk = at work, wherever that room's street is)
{ const prev = CK.placeOk; CK.placeOk = () => { try { if (prev && prev()) return true; } catch (e) { /* */ } try { const rt = current(); return !!(rt && !rt.disposed && ctx.state === "interior" && (deskAt(rt.def.id) || rt.def.id === boilerRoom())); } catch (e) { return false; } }; }

on("interior:enter", e => {
    if (!e || !live() || !ALL.some(k => SWITCH[k])) return;
    const rt = current();
    if (!rt || !rt.hot) return;
    const at = deskAt(e.id);
    if (!at || !at.jobs.some(k => SWITCH[k])) return;
    if (ctx.party && ctx.party.active && !(ctx.group && ctx.group.roaming)) return;            // (her own business: not in a party game; out with friends the desk is there, it was missing)
    const S = at.S;
    const SIGN = { regulator: { title: "INVESTIGATIONS", sub: "Inspector Gittel · the filing window", color: "#8E1B1B" }, fundFloor: { title: "THE FUND'S DESK", sub: "Chutzpah Capital · Mr. Kessler", color: "#3E2723" } }[at.key]
        || { title: "INVESTMENT DESK", sub: `${at.host.name} · jobs on Gelt Street`, color: "#1B5E20" };
    try { buildDesk(rt, S, { sign: SIGN }); } catch (err) { console.error("[finance] desk", err); }
    rt.data.finS = S; rt.data.finAt = at;
    if (open()) placeHost(rt, S, at.host);
    rt.hot({ id: "finDesk", x: S.her.x - 0.3, z: S.her.z - 0.5, r: 1.3, label: at.key === "regulator" ? "🕵️ Ask at the investigator's desk" : at.key === "fundFloor" ? "🏦 Ask at the fund's desk" : L.desk, action: r => desk(r) });
    log("room", { id: e.id, open: open(), key: at.key });
});
async function placeHost(rt, S, H0) {
    try { await ensureModels([H0.model || "npcMan"]); } catch (e) { /* */ }
    if (rt.disposed || rt.byId.finHost) return;
    // (he faces the room — the door she comes in by — not the wall)
    const fry = S.door ? Math.atan2(S.door.x - S.host.x, S.door.z - S.host.z) : S.host.ry;
    const rec = rt.person("finHost", H0.model || "npcMan", { x: S.host.x, z: S.host.z, ry: fry }, { name: H0.name, colors: H0.colors, collide: false, faceLulu: true });
    rec.pose = {};
}
const hostO = rt => { const H0 = (rt.data.finAt && rt.data.finAt.host) || HOSTS.feivish; return { person: rt.byId.finHost || null, emoji: "📈", color: "#1B5E20", name: H0.name }; };

/** The jobs at this desk, in order: role row + how she gets in + the switch. */
const JOBS = [
    { r: BROKER, sw: "broker", join: (rt, who, o) => licence(rt, who, o) },
    { r: TRADER, sw: "trader", join: (rt, who, o) => badge(rt, who, o) },
    { r: ANALYST, sw: "analyst", join: (rt, who, o) => audition(rt, who, o) },
    { r: FUNDR, sw: "fund", join: (rt, who, o) => fundJoin(rt, who, o) },
    { r: REG, sw: "regulator", join: (rt, who, o) => regExam(rt, who, o) },
];
/** THE DESK (golden rule 13): it asks. */
async function desk(rt) {
    const o = hostO(rt), who = o.name, here = (rt.data.finAt && rt.data.finAt.jobs) || ALL;
    if (!open()) { await rt.say("📈 The desk", shut() ? L.deskShut : L.deskNight, { emoji: "📈", color: "#1B5E20" }); return; }
    for (let n = 0; n < 8; n++) {
        const rows = [];
        if (careersOn()) for (const j of JOBS) if (SWITCH[j.sw] && CSWITCH[j.sw] && here.includes(j.r.id)) rows.push(jobRow(j));
        // 📜 THE FILING WINDOW (ctx.finance.commission.file — ci/ipo's listings): at Gittel's desk (or the bank stand-in)
        const atReg = !wallstLive() || (rt.data.finAt && rt.data.finAt.key === "regulator");
        if (atReg && hasFilings()) rows.push({ label: "📜 Ask at the filing window", run: r2 => filingWindow(r2) });
        rows.push({ label: "💬 Something else", run: async () => { await rt.say(who, L.chat[(SAVE.n.chat = ((SAVE.n.chat | 0) + 1)) % L.chat.length], o); saveSoon(); return true; } });
        const held = JOBS.find(j => CS().roles[j.r.id]);
        const greet = held ? L.greetBroker(rankName(held.r.id, CS().roles[held.r.id])) : L.greet;
        const i = F.force.desk != null ? (typeof F.force.desk === "string" ? rows.findIndex(r => r.label.includes(F.force.desk)) : F.force.desk) : await rt.choose(who, greet, rows.map(r => r.label).concat(["Not now"]), o);
        if (F.force.desk != null) F.force.desk = null;
        if (i == null || i < 0 || i >= rows.length) return;
        if (!await rows[i].run(rt, who, o)) return;
    }
}
function jobRow(j) {
    const rec = CS().roles[j.r.id];
    if (!rec) return { label: j.r.L.row, run: j.join };
    return { label: j.r.L.rowHeld(rankName(j.r.id, rec)), run: (rt, who, o) => myJob(rt, who, o, j.r) };
}
/** careers' own refusal, said in one line. */
function rCanJoin(id) {
    const s = CS(), held = Object.keys(s.roles), p = s.past[id];
    if (p && p.firedAt && Math.abs(now() - p.firedAt) < 7 * 86400000) return "You were let go. Gelt Street remembers. For a week. Then it forgets. Try then.";
    if (held.length >= 3) return "Three jobs already? When do you sleep? Drop one and come back.";
    return "";
}
// (no hard limits — golden rule 14: each try costs its fee; only after two flops inside the same hour does the person say
//  "sleep on it" — his patience, not a counter of days)
const flopped = key => ((SAVE.fl || (SAVE.fl = {}))[key] || []).filter(t => now() - t < 3600000).length >= 2 && !F.force.again;
/** Two flops this hour → the person says so AND names the way round (a sitting now, after hours, for a price). → { go, paid } */
async function patience(rt, who, o, key, line, price) {
    if (!flopped(key)) return { go: true, paid: false };
    const i = F.force.late != null ? F.force.late : await rt.choose(who, `${line} ${AGAIN.ask(price)}`, [AGAIN.row(price), AGAIN.sleep], o);
    if (i !== 0) return { go: false };
    if (!rt.pay(price)) { await rt.say(who, AGAIN.broke(price), o); return { go: false }; }
    log("late", { key, price });
    return { go: true, paid: true };
}
const flop = key => { const f = (SAVE.fl || (SAVE.fl = {})); f[key] = (f[key] || []).filter(t => now() - t < 3600000).concat([now()]); saveSoon(); };
/** 📜 THE LICENCE — played: Mr. Feivish plays a mock client across the desk; a well-suited ticket = licensed. */
async function licence(rt, who, o) {
    const fee = LICENCE.fee, dk = R.dayKeyOf(now());
    const i = F.force.exam != null ? 0 : await rt.choose(who, L.needLicence, [L.examRow(fee), "Not now"], o);
    if (i !== 0) return true;
    const j = rCanJoin("broker");
    if (j) { await rt.say(who, j, o); return true; }
    const pg = await patience(rt, who, o, "licence", L.examTomorrow, fee * AGAIN.mul);
    if (!pg.go) return true;
    if (!pg.paid && !rt.pay(fee)) { await rt.say(who, L.examBroke(fee), o); return true; }
    SAVE.n.licenceTries = (SAVE.n.licenceTries | 0) + 1; saveSoon();
    if (!F.force.exam) await rt.say(who, L.examHi, o);
    if (rt.disposed) return false;
    // (the mock client: one of the first-rank clients, seeded by the day — Mr. Feivish's "pretend I'm…")
    const pool = CLIENTS.filter(c => c.min <= 1), c = pool[Math.floor(R.h01(`lic:${dk}`) * pool.length)];
    const S = rt.data.finS || spots(rt.def.id);
    BK.force.pick = F.force.exam || BK.force.pick;
    let q = null;
    try { q = await serve(rt, Object.assign({}, c, { name: `${c.name} (Mr. Feivish's cousin)` }), S, o); } finally { if (F.force.exam) BK.force.pick = null; }
    SAVE.n.exams = (SAVE.n.exams | 0) + 1; saveSoon();
    log("licence", { q });
    if (q !== "well") { flop("licence"); if (q) await rt.say(who, L.examFail, o); return false; }
    return hired(rt, who, o, "broker", "exam", L.examPass);
}
/** 🪪 THE FLOOR BADGE — a price (rule 14: the world's no is a price). */
async function badge(rt, who, o) {
    const fee = BADGE.fee;
    const i = F.force.badge != null ? 0 : await rt.choose(who, L2.badgeNeed(fee), [L2.badgeRow(fee), "Not now"], o);
    if (i !== 0) return true;
    const j = rCanJoin("trader");
    if (j) { await rt.say(who, j, o); return true; }
    if (!rt.pay(fee)) { await rt.say(who, L2.badgeBroke(fee), o); return true; }
    SAVE.n.badges = (SAVE.n.badges | 0) + 1; saveSoon();
    return hired(rt, who, o, "trader", "buy", L2.badgeGot);
}
/** 🔍 THE AUDITION — one played report on a real company: a well-read report = hired. One a real day. */
async function audition(rt, who, o) {
    const dk = R.dayKeyOf(now());
    if (!covered().length) { await rt.say(who, "No binders today. The companies are shy. Come back when there's a company to read.", o); return true; }
    const j = rCanJoin("analyst");
    if (j) { await rt.say(who, j, o); return true; }
    if (!(await patience(rt, who, o, "audition", L2.analystTomorrow, AGAIN.audition)).go) return true;
    if (!F.force.audition) { const k = await rt.choose(who, L2.analystNeed, ["🔍 Read the binder", "Not now"], o); if (k !== 0) return true; }
    SAVE.n.auditionTries = (SAVE.n.auditionTries | 0) + 1; saveSoon();
    const cov = covered(), co = cov[Math.floor(R.h01(`aud:${dk}`) * cov.length)].co;
    AN.force.rate = F.force.audition || AN.force.rate;
    let q = null;
    try { q = await report(rt, co, rt.data.finS || spots(rt.def.id), o); } finally { if (F.force.audition) AN.force.rate = null; }
    log("audition", { q });
    if (q !== "well") { flop("audition"); if (q) await rt.say(who, L2.analystNot, o); return false; }
    return hired(rt, who, o, "analyst", "exam", L2.analystHired);
}
/** 🏦 THE FUND: Mr. Kessler takes someone who has done the work (rank ≥ FUND_IN.rank at the broker's desk, the floor or
 *  research — "rising by deeds") — or she buys a seat at the table (a price, a sink). */
async function fundJoin(rt, who, o) {
    const j = rCanJoin("fund");
    if (j) { await rt.say(who, j, o); return true; }
    const s = CS(), done = ["broker", "trader", "analyst"].some(id => s.roles[id] && s.roles[id].rank >= FUND_IN.rank);
    if (done) return hired(rt, who, o, "fund", "deeds", L3.fundHired);
    const i = F.force.seat != null ? 0 : await rt.choose(who, L3.fundNeed(FUND_IN.rank, FUND_IN.seat), [L3.fundSeat(FUND_IN.seat), "Not now"], o);
    if (i !== 0) return true;
    if (!rt.pay(FUND_IN.seat)) { await rt.say(who, L3.fundBroke(FUND_IN.seat), o); return true; }
    return hired(rt, who, o, "fund", "buy", L3.fundHired);
}
/** 🔎 THE OFFICE'S EXAM — one played case (find the funny line, then the knock). A fee (a sink), one sitting a real day. */
async function regExam(rt, who, o) {
    const fee = REG_EXAM.fee, dk = R.dayKeyOf(now()), G = AGENCY.boss, og = Object.assign({}, o, { emoji: "🕵️", color: "#B71C1C", person: null });
    const i = F.force.reg != null ? 0 : await rt.choose(G, L4.regNeed(fee), [L4.regExamRow(fee), "Not now"], og);
    if (i !== 0) return true;
    const j = rCanJoin("regulator");
    if (j) { await rt.say(G, j, og); return true; }
    const pg = await patience(rt, G, og, "reg", L4.regTomorrow, fee * AGAIN.mul);
    if (!pg.go) return true;
    if (!pg.paid && !rt.pay(fee)) { await rt.say(G, L4.regBroke(fee), og); return true; }
    SAVE.n.regTries = (SAVE.n.regTries | 0) + 1; saveSoon();
    RG.force.pick = F.force.reg || RG.force.pick;
    let q = null;
    try { q = await runCase(rt, (R.h01(`reg:${dk}`) * 1e9) >>> 0, rt.data.finS || spots(rt.def.id), og); } finally { if (F.force.reg) RG.force.pick = null; }
    log("regExam", { q });
    if (q !== "well") { flop("reg"); if (q) await rt.say(G, L4.regFail, og); return false; }
    return hired(rt, G, og, "regulator", "exam", L4.regPass);
}
/** 💼 THE CROOKED WAY BACK past the floor ban: Reb Feivel Lichtig, Esq. — a sink with a gamble (never a pay). */
async function lawyer(rt, o) {
    const C = CROOK.lawyer, tries = SAVE.n.lawyer | 0, price = C.price + C.climb * tries, W = "Reb Feivel Lichtig, Esq.";
    const lo = Object.assign({}, o, { person: null, emoji: "💼", color: "#455A64", name: W });
    const i = F.force.lawyer != null ? (F.force.lawyer ? 0 : 1) : await rt.choose(W, L5.lawyerAsk(price), L5.lawyerOpts(price), lo);
    if (i !== 0 || rt.disposed) return;
    if (!wallet.spend(price)) { await rt.say(W, "No money, no word. Words are expensive. Mine especially.", lo); return; }
    SAVE.n.lawyer = tries + 1;
    const ok = (F.force.lawyerRoll != null ? F.force.lawyerRoll : R.h01(`lawyer:${R.dayIndex(now())}:${tries}`)) < Math.max(0.05, C.odds - C.perTry * tries);
    if (ok) SAVE.ban = 0;
    else { SAVE.ban = Math.max(SAVE.ban | 0, R.dayIndex(now())) + C.more; try { if (ctx.law && ctx.law.addWarrant) ctx.law.addWarrant(["BRIBERY"]); } catch (e) { /* */ } }
    saveSoon();
    emit("finance:lawyer", { ok, price });
    if (!F.force.quiet) await rt.say(W, ok ? L5.lawyerOk : L5.lawyerBad, lo);
}
// ── 📞 ci/wallst's OWN boiler room on Gelt Street (Shtick & Sons Securities, key "boiler"): a ✋ at a free desk runs the same
//    shift as the desk row (the bank-desk version stays). Mr. Shtick (the room's) says no to someone without a broker licence.
const boilerRoom = () => { try { const W = ctx.wallst; return wallstLive() && W.room("boiler") ? W.room("boiler") : null; } catch (e) { return null; } };
export async function boilerDesk(rt) {
    const B = BOILER, o = { person: rt.byId.shtick || null, emoji: "📞", color: "#4A148C", name: B.boss.name };
    if (!live() || !SWITCH.boiler || !careersOn()) return;
    if (!open()) { await rt.say(B.boss.name, shut() ? L.deskShut : L.deskNight, o); return; }
    const rec = CS().roles.broker;
    if (!rec) { await rt.say(B.boss.name, B.noLicence, o); return; }
    if (R.banned(SAVE, R.dayIndex(now()))) { await rt.say(B.boss.name, L5.bannedDesk, o); return; }
    const b = blocked("broker");
    if (b) { await rt.say(B.boss.name, why(b, "broker") || "Not right now.", o); return; }
    if (F.force.boilerAsk == null) { const k = await rt.choose(B.boss.name, B.roomAsk, ["📞 Grab a phone", "Not now"], o); if (k !== 0) return; }
    if (!startShift("broker")) return;
    const sp = (ctx.wallst.spots("boiler") || {}), d = sp.desk || { x: 0, z: 0, ry: 0 };
    rt.data.finInBoiler = true;
    emit("finance:shift", { role: "broker", on: true, boiler: true, room: "boiler" });
    try { await INDOOR.broker(rt, BROKER, Object.assign({ name: B.boss.name, S: { her: { x: d.x, z: d.z, ry: d.ry || 0 } }, boiler: true, inBoiler: true }, o)); }
    finally { rt.data.finInBoiler = false; emit("finance:shift", { role: "broker", on: false, boiler: true, room: "boiler" }); }
}
on("boot", () => {
    try {
        const W = ctx.wallst;
        if (!W || !W.addDesk || !SWITCH.boiler) return;
        W.addDesk("boiler", { id: "finBoilerPhone", label: "📞 Grab a phone (Shtick & Sons)", spot: "desk", enabled: () => live() && careersOn(), action: rt => boilerDesk(rt) });
    } catch (e) { console.error("[finance] boiler room", e); }
});
async function hired(rt, who, o, id, how, line) {
    const rec = hire(id, how);
    if (!rec) { await rt.say(who, "The firm's computer says no. It says that a lot. Tomorrow?", o); return true; }
    emit("finance:job", { role: id, rank: rec.rank, how });
    await rt.say(who, line, o);
    return true;
}
async function myJob(rt, who, o, r) {
    const id = r.id, rec = CS().roles[id], sh = CS().shift, nx = RANKS[rec.rank];
    if (sh && sh.role === id) return true;
    const status = `${rankName(id, rec)}. ${nx ? `${Math.max(0, nx.sp - rec.sp)} more ${+(Math.max(0, nx.sp - rec.sp)) === 1 ? "point" : "points"} to ${rankName(id, rec, rec.rank + 1)}.` : "Top of the ladder. Your name's on the door."} Shifts left today: ${left(id)}.`;
    // 🛣️ the firm's own Easy-Peasy pass (ci/tunnel): Mr. Feivish gives it to a broker of rank 3 — once; it still bills her by mail
    if (id === "broker" && rec.rank >= 3 && !SAVE.n.firmPass && passOn() && !ctx.manhattan.pass.has) {
        if (ctx.manhattan.pass.give("own")) { SAVE.n.firmPass = 1; saveSoon(); emit("finance:pass", { kind: "own", from: "broker" }); if (!F.force.quiet) await rt.say(who, BOILER.firmPass, o); }
    }
    const phones = id === "broker" && SWITCH.boiler;           // 📞 landing 7: Mr. Shtick's phones in the back (a broker's shift)
    const i = F.force.my != null ? F.force.my : await rt.choose(who, status, ["▶️ Start my shift", "🎒 Quit the job"].concat(phones ? [`📞 The phones in the back (${BOILER.firm})`] : []).concat(["Not now"]), o);
    if (F.force.my != null) F.force.my = null;
    const boiler = phones && i === 2;
    if (i === 0 || boiler) {
        if ((id === "broker" || id === "trader") && R.banned(SAVE, R.dayIndex(now()))) { await rt.say(who, L5.bannedDesk, o); await lawyer(rt, o); return false; }
        const b = blocked(id);
        if (b) { await rt.say(who, why(b, id) || "Not right now.", o); return true; }
        if (!startShift(id)) return true;
        emit("finance:shift", { role: id, on: true, boiler });
        // (Mr. Feivish steps aside: she has the chair)
        const host = rt.byId.finHost;
        if (host) setAt(host, { x: rt.data.finS.host.x, z: rt.data.finS.host.z - 0.9, ry: -Math.PI / 2 }, false);
        await INDOOR[id](rt, r, Object.assign({ name: who, S: rt.data.finS, boiler }, o));
        if (host && !rt.disposed) setAt(host, rt.data.finS.host, false);
        emit("finance:shift", { role: id, on: false });
        return false;
    }
    if (i === 1) {
        const j = await rt.choose(who, r.L.quitAsk, [r.L.quitYes, "Not now"], o);
        if (j === 0) { quit(id); emit("finance:job", { role: id, rank: 0, how: "quit" }); await rt.say(who, r.L.quitSaid, o); return false; }
    }
    return true;
}

// ── the API ──
ctx.finance = {
    get on() { return live(); },
    names: NAMES,
    spots, deskRoom, deskAt,
    /** her finance jobs: { role: rank } */
    jobs() { const out = {}; const s = CS(); for (const id of ["broker", "trader", "analyst", "fund", "regulator"]) if (s.roles[id]) out[id] = s.roles[id].rank; return out; },
    /** 📜 the Fairness Commission as a service (ci/ipo): the filing window + a case on her listed shop. */
    commission: {
        name: AGENCY.name, boss: AGENCY.boss, charges: CHARGES.slice(),
        room: () => deskRoom("regulator"),
        open: () => open(),
        file: cmFile, case: openCase, banned: cmBanned,
    },
    debug: { boilerRoom, boilerDesk: () => { const rt = current(); return rt ? boilerDesk(rt) : null; }, BL, CM, F, SAVE, BK, TR, AN, RG, CR, chat: chatFin, links: linksDebug, FUND: FUNDD, nav: fundNav, R, STG, covered, desk: () => { const rt = current(); return rt ? desk(rt) : null; } },
};
export default ctx.finance;
