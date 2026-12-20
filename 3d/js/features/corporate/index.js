// features/corporate/index.js — 🏢 THE CORPORATE WORLD (roadmap 72 A, ci/corporate; plan 3d/docs/next/ci-corporate.md):
// companies as data, an office you walk into, the ladder on the careers engine, the ABA agency the technician and the BCBA
// work for. → ctx.corp (the API ci/kumquat builds on: plan §2).
//   the switch:   data.js › SWITCH (`?corporate=0|1`; a test page only with `&enable=…corporate…`)
//   the door:     Midwood's first "offices upstairs" front (storefronts/data.js › CORP keeps it) — its ✋ goes up the
//                 stairs into Gold Star (shut on Shabbos / Yom Tov); one 📍 Map entry (midwood:corp_aba)
//   the room:     room.js (the lobby, the floor, the meeting room, the corner office), staff.js (people by the hour)
//   the desk:     the reception counter ASKS (golden rule 13): a job / my job · hand in notes · the pay stub · the board ·
//                 something else · Not now — one menu
//   the job:      roles.js (the careers row `corp`) + work.js (the shift, INDOOR.corp)
//   the agency:   aba.js (the technician's notes, the case board, supervision, the stub)
//   rule 14:      she may walk into the corner office, read the file on the desk, sit in the big chair — people react
// Nothing here pays except careers' own shift pay (inside CAREER_DAY) and, with SWITCH.crook, the risk ledger's takes.
import { ctx, on, emit, hook, setState } from "../../core/ctx.js";
import { store, saveSoon, wallet } from "../../core/save.js";
import * as H from "../../hud.js";
import { holyNow } from "../storefronts/hours.js";
import { SWITCH, ID, COMPANIES, L, INTERVIEW, CROOK, LADDER } from "./data.js";
import * as R from "./rules.js";
import CORP from "./roles.js";
import "./uniform.js";
import { DEF, ROOM_ID, AT, CUR, HOOKS } from "./room.js";
import { buildStaff, ST, slotOf, lineOf, inNow, borrow, release } from "./staff.js";
import { WK } from "./work.js";
import * as ABA from "./aba.js";
import { S as CS, K as CK, hire, startShift, blocked, why, quit, left, rankName, INDOOR, payCareer, strike } from "../careers/engine.js";
import { SWITCH as CSWITCH, RANKS } from "../careers/data.js";

// ── the switch ──
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("corporate");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bcorporate\b/.test(Q);
CSWITCH.corp = !!(SWITCH.on && SWITCH.ladder);

export const CF = { force: {}, log: [], clock: null, front: null, claimed: null, pinned: false, town: null };
const now = () => (CF.clock != null ? CF.clock : Date.now());
const log = (ev, d = {}) => { CF.log.push(Object.assign({ ev, at: now() }, d)); if (CF.log.length > 80) CF.log.shift(); };
const SAVE = store(ID, R.blank());
Object.assign(SAVE, R.clean(SAVE));
ABA.bind(SAVE);
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
const abroad = () => !!(ctx.region && ctx.region.abroad);
/** On for her right now. */
export const live = () => SWITCH.on && ctx.enabled(ID) && !dina() && !abroad();
const shut = () => (CF.force.shut != null ? !!CF.force.shut : (() => { try { return !!holyNow(); } catch (e) { return false; } })());
const dayNow = () => R.dayIndex(ctx.worldDate && !CF.clock ? ctx.worldDate().getTime() : now());
const careersOn = () => !!(ctx.careers && ctx.careers.on);

// ── the companies ──
/** The played work by company (careers reads ONE row's `calls`: they follow the company she is in — CUR.co). */
const CALLS = { aba: CORP.calls.slice() };
Object.defineProperty(CORP, "calls", { get: () => CALLS[CUR.co] || CALLS.aba, configurable: true });
Object.defineProperty(CORP, "ranks", { get: () => ((COMPANIES[jobCo()] || COMPANIES[CUR.co] || {}).ladder || LADDER).map(name => ({ name, title: "" })), configurable: true });
Object.defineProperty(CORP.home, "name", { get: () => (COMPANIES[jobCo()] || COMPANIES.aba).short, configurable: true });
Object.defineProperty(CORP.home, "who", { get: () => ((ST.people.recep && ST.people.recep.def.name) || "the front desk"), configurable: true });
CORP.home.at = () => (CF.front && ctx.town && ctx.town.active && ctx.town.id === "midwood" ? { x: CF.front.x, z: CF.front.z } : null);
CORP.home.when = () => ctx.state === "interior" && CUR.co === jobCo();
function jobCo() { return SAVE.job && COMPANIES[SAVE.job] ? SAVE.job : ""; }

export function addCompany(row) {
    if (!row || !row.id || !/^[a-z0-9_]{1,24}$/.test(row.id)) return null;
    const r = Object.assign({ ladder: LADDER.slice(), colors: { brand: "#F2B705", ink: "#1E3A5F", wall: "#EAF1F7", accent: "#3A86C8" }, books: { income: 5000, costs: 4800, rep: 50, staff: 10, owes: 0, wobble: 0.06 }, boss: "the boss", kind: "company", short: row.name || row.id }, row);
    COMPANIES[r.id] = r;
    if (!CALLS[r.id]) CALLS[r.id] = [];
    log("company", { id: r.id });
    return r;
}
export function addWork(co, rung, call) {
    if (!COMPANIES[co] || !call || !call.id) return false;
    (CALLS[co] = CALLS[co] || []).push(Object.assign({ min: rung, max: rung, at: "deskHer", emoji: "💼", who: "someone", ask: "", opts: [] }, call));
    return true;
}
export function books(co, day = dayNow()) { const row = COMPANIES[co]; return row ? R.booksOf(row, day, SAVE.fx[co], { caught: (SAVE.caught[co] || []).length }) : null; }
export function history(co, n) { const row = COMPANIES[co]; return row ? R.history(row, dayNow(), SAVE.fx[co], n) : []; }
export function effect(co, fx, why = "") {
    if (!COMPANIES[co] || !fx) return null;
    const e = R.addEffect(SAVE, co, dayNow(), fx, why);
    saveSoon(); emit("corp:books", { co, why });
    return e;
}
/** Her job (one company at a time): { co, rung, title, onShift } | null. */
export function job() {
    if (!live() || !careersOn()) return null;
    const rec = CS().roles.corp;
    if (!rec || !jobCo()) return null;
    const sh = CS().shift;
    return { co: jobCo(), rung: rec.rank, title: rankName("corp", rec), onShift: !!(sh && sh.role === "corp") };
}
/** A crooked pick through the ONE risk ledger (plan §5). → { paid, caught, claw, line } */
export function crooked(co, play, o = {}) {
    if (!SWITCH.crook || !CROOK.plays[play]) return { paid: 0, caught: false, claw: 0, line: "" };
    const n = SAVE.n.takes = (SAVE.n.takes | 0) + 1;
    const roll = CF.force.roll != null ? CF.force.roll : R.h01(`${co}:${play}:${n}:${dayNow()}`);
    const res = R.take(SAVE, co, play, now(), roll);
    const P = CROOK.plays[play];
    let line = "";
    if (!res.caught) {
        const p = payCareer(res.paid, "corp:" + play);
        res.paid = p.n;
        if (p.n) H.toast(`🤫 +${p.n} 💰`, "", { key: "corp:take" });
    } else {
        // found out: the clawback (never below 0), a strike, the company's name in the mud
        const have = wallet.coins | 0, take = Math.max(0, Math.min(res.claw, have | 0));
        if (take > 0 && wallet.spend) wallet.spend(take);
        res.claw = take;
        effect(co, { rep: P.rep }, "caught:" + play);
        try { strike("corp", play === "pad" ? 2 : 3, "crook"); } catch (e) { /* */ }
        if (ctx.react && ctx.react.did) try { ctx.react.did("corp:" + play, { crooked: 2 }, [], "shops"); } catch (e) { /* */ }
        line = `${P.label.charAt(0).toUpperCase() + P.label.slice(1)}. The auditor found it. ${take} 💰 back, today. And we'll talk about your badge.`;
        H.toast(`🔎 −${take} 💰`, "red", { key: "corp:take" });
        emit("corp:caught", { co, play, claw: take });
    }
    saveSoon(); log("crook", { co, play, caught: res.caught, paid: res.paid, claw: res.claw });
    return Object.assign(res, { line });
}
export function workDone(co, id, q) { SAVE.n.work = (SAVE.n.work | 0) + 1; saveSoon(); emit("corp:work", { co, id, q }); }

// ── the street door (storefronts keeps one "offices upstairs" front; we claim it while she's in Midwood) ──
function frontHere() {
    const SF = ctx.storefronts;
    if (!SF || !SF.debug || !SF.debug.F || !ctx.town || !ctx.town.active) return null;
    return SF.debug.F.list.find(f => f.st && f.st.reserved === "corporate" && f.door) || null;
}
function claimTick() {
    const SF = ctx.storefronts, id = ctx.town && ctx.town.active ? ctx.town.id : null;
    if (CF.claimed && (!live() || CF.town !== id)) { try { SF && SF.release && SF.release(CF.claimed); } catch (e) { /* */ } CF.claimed = null; CF.front = null; }
    CF.town = id;
    if (!live() || !SWITCH.aba || id !== "midwood" || CF.claimed || !SF || !SF.claim) return;
    const f = frontHere();
    if (!f) return;
    SF.claim(f.id, {
        get label() { return shut() ? `⭐ ${L.door.replace(/^⭐ /, "")} (closed)` : L.door; },
        get walkIn() { return shut() ? null : { id: ROOM_ID }; },
        enter: () => enterOffice("aba", f),
    });
    CF.claimed = f.id; CF.front = { x: f.door.x, z: f.door.z };
    if (!CF.pinned && f.dlx != null && ctx.pins && ctx.pins.add) {
        CF.pinned = true;
        try { ctx.pins.add({ id: "midwood:corp_aba", name: COMPANIES.aba.short + " ABA", icon: "⭐", cat: "town", town: "midwood", local: [+f.dlx.toFixed(1), +f.dlz.toFixed(1)], sub: L.pin }); } catch (e) { /* the registry's rules */ }
    }
    log("claim", { front: f.id });
}
let tickT = 0;
hook("hud", dt => { if ((tickT += dt || 0.016) < 1) return; tickT = 0; try { claimTick(); } catch (e) { console.error("[corporate] claim", e); } });
for (const ev of ["town:enter", "town:built", "town:leave", "boot"]) on(ev, () => setTimeout(() => { try { claimTick(); } catch (e) { /* */ } }, 0));

const sayOut = t => { try { const o = ctx.foot && ctx.foot.obj; if (o && ctx.foot.say) ctx.foot.say(o, t, 3.2); } catch (e) { /* */ } };
/** Up the stairs into company `co`'s office (from its street door `f`). */
export function enterOffice(co = "aba", f = null) {
    if (!live()) return false;
    if (shut()) { sayOut(L.shut); if (ctx.doors && f && f.door) try { ctx.doors.rattle(f.door.x, f.door.z); } catch (e) { /* */ } return true; }
    const reg = ctx.interiors && ctx.interiors[ROOM_ID];
    if (!reg) return false;
    CUR.co = COMPANIES[co] ? co : "aba";
    const dr = f && f.door ? f.door : CF.front;
    let ref = null;
    if (dr && ctx.world && ctx.world.road) { const n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {}); ref = { id: "corp:" + co, s: n.s, d: n.d, side: Math.sign(n.d) || 1 }; }
    emit("stat", { id: "footInteriors", n: 1 });
    if (ctx.pins && ctx.pins.discover) try { ctx.pins.discover("midwood:corp_aba"); } catch (e) { /* */ }
    const exit = () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", ref ? { resume: "interior", door: ref } : { resume: "interior" }); };
    log("enter", { co });
    return reg.enter({ exit, door: ROOM_ID, from: "foot" });
}

// ── the room: people, the desk, the board, the corner office ──
const personOpts = rec => (rec ? { person: rec } : {});
HOOKS.build.push(rt => {
    if (!live()) return;
    const co = CUR.co, row = COMPANIES[co];
    buildStaff(rt, co, talk);
    rt.data.board = ABA.boardRows(R.weekKey(now()));
    if (rt.data.boardScreen) rt.data.boardScreen.redraw();
    if (jobCo() === co && CS().roles.corp && CS().roles.corp.rank >= 5) { rt.data.plate = "LULU · CEO"; if (rt.data.plateSign) rt.data.plateSign.redraw(); }
    rt.hot({ id: "front", x: AT.front.x, z: AT.front.z, r: 1.3, who: "recep", label: () => `⭐ ${row.short} front desk`, action: r => frontDesk(r) });
    rt.hot({ id: "caseboard", x: AT.board.x - 0.55, z: AT.board.z, r: 1.2, label: "🧩 Look at the case board", action: r => lookBoard(r) });
    rt.hot({ id: "file", x: AT.file.x, z: AT.file.z - 0.25, r: 0.9, label: "📁 Read the file on the desk", action: r => readFile(r) });
    rt.hot({ id: "bigchair", x: AT.corner.x + 0.75, z: AT.corner.z - 0.1, r: 0.8, enabled: () => !inNow(co, "boss") || !!CF.force.chair, label: "🪑 Sit in the big chair", action: r => bigChair(r) });
    log("room", { co, staff: Object.keys(ST.people).length });
});
const staffRec = id => (ST.people[id] ? ST.people[id].rec : null);
const isStaff = () => !!job() && job().co === CUR.co;
async function talk(rt, st, slot) {
    const p = st.def, o = personOpts(st.rec);
    if (p.id === "bcba" && ABA.abaRole()) {
        const i = await rt.choose(p.name, lineOf(p, slot), ["🪑 Supervision", "Not now"], o);
        if (i === 0) {
            const stage = on2 => { if (on2) { borrow("bcba"); st.rec.p.obj.visible = true; const sp = AT.meet; st.rec.p.obj.position.set(sp.x, 0.02, sp.z); st.rec.p.obj.rotation.y = sp.ry; st.rec.pose = { sit: true }; } else release("bcba"); };
            return ABA.supervision(rt, p.name, Object.assign({ stage }, o), now);
        }
        return;
    }
    if (p.id === "boss" && isStaff()) return rt.say(p.name, job().rung >= 4 ? "Partner! Sit. Not in MY chair. Next to my chair." : "Ah, the new face. Shaindy speaks highly. Shaindy speaks a lot.", o);
    return rt.say(p.name, lineOf(p, slot), o);
}
async function frontDesk(rt) {
    const co = CUR.co, row = COMPANIES[co], recIn = inNow(co, "recep"), rec = recIn ? staffRec("recep") : null;
    const who = recIn ? (ST.people.recep ? ST.people.recep.def.name : "Shaindy") : "🛎️ The bell";
    const o = Object.assign(personOpts(rec), { emoji: "⭐", color: row.colors.ink });
    if (!recIn) { await rt.say(who, "A sticky note on the bell: BACK AT 8. (The bell rings anyway. Nobody comes. The printer answers.)", o); return; }
    for (let n = 0; n < 8; n++) {
        const rows = [];
        if (careersOn() && CSWITCH.corp) rows.push(jobRow(co));
        for (const x of ABA.deskRows(now)) rows.push(x);
        rows.push({ label: "💬 Something else", run: async () => { await rt.say(who, lineOf(ST.people.recep.def, slotOf(ST.people.recep.def)), o); return true; } });
        const greet = isStaff() ? L.greetStaff(job().title) : L.greet;
        const i = CF.force.desk != null ? CF.force.desk : await rt.choose(who, greet, rows.map(r => r.label).concat(["Not now"]), o);
        if (CF.force.desk != null) CF.force.desk = null;
        if (i == null || i < 0 || i >= rows.length) return;
        if (!await rows[i].run(rt, who, o)) return;
    }
}
function jobRow(co) {
    const rec = CS().roles.corp, mine = rec && jobCo() === co;
    if (rec && !mine) return { label: CORP.L.row, run: async (rt, who, o) => { await rt.say(who, `You work at ${COMPANIES[jobCo()] ? COMPANIES[jobCo()].short : "another office"}. One office at a time — quit there first. We'll be here. With the lollipops.`, o); return true; } };
    if (!mine) return { label: CORP.L.row, run: (rt, who, o) => interview(rt, who, o, co) };
    return { label: CORP.L.rowHeld(rankName("corp", rec)), run: (rt, who, o) => myJob(rt, who, o, co) };
}
const ASK = [
    { q: "Why Gold Star?", a: [["⭐ 'I like that you count the small wins.'", 1], ["💰 'The lollipops.'", 0], ["📞 'I'm good on the phone. I'm VERY good on hold.'", 1]] },
    { q: "Two parents walk in at once and the phone's ringing. You:", a: [["🙂 Smile at both, answer the phone, 'one moment' to the room", 1], ["🏃 Hide under the counter", 0], ["📞 Let it ring, it'll stop", 0]] },
    { q: "Mr. Gelt asks you to book three things at 11. You:", a: [["📅 Book one, move two, tell him", 1], ["🤷 Book all three at 11", 0], ["📅 Ask which one matters most", 1]] },
    { q: "Someone asks for a family's address. Who are you?", a: [["🔒 'I can't give that out. Who's asking?'", 1], ["📇 Read it off the screen", 0], ["😅 Change the subject", 0]] },
];
async function interview(rt, who, o, co) {
    const dk = R.dayKeyOf(now());
    if (SAVE.tried.interview === dk && !CF.force.again) { await rt.say(who, L.interviewTomorrow, o); return true; }
    await rt.say(who, L.interviewHi, o);
    if (rt.disposed) return false;
    const di = dayNow(), qs = [0, 1, 2, 3].sort((a, b) => R.h01(`iv:${di}:${a}`) - R.h01(`iv:${di}:${b}`)).slice(0, 3);
    let good = 0;
    for (const k of qs) {
        const Qn = ASK[k];
        const i = CF.force.iv != null ? Qn.a.findIndex(x => x[1] === CF.force.iv) : await rt.choose(who, Qn.q, Qn.a.map(x => x[0]), o);
        if (rt.disposed || i == null || i < 0) return false;
        good += Qn.a[i][1];
    }
    SAVE.tried.interview = dk; saveSoon();
    if (good < INTERVIEW.pass) { log("interview", { good, hired: false }); await rt.say(who, L.interviewNo, o); return true; }
    const j = rCanJoin();
    if (j) { await rt.say(who, j, o); return true; }
    const rec = hire("corp", "interview");
    if (!rec) { await rt.say(who, "The computer says no. The computer says that a lot. Come back tomorrow?", o); return true; }
    SAVE.job = co; saveSoon();
    log("interview", { good, hired: true });
    emit("corp:job", { co, rung: rec.rank, how: "hired" });
    await rt.say(who, L.hired, o);
    return true;
}
/** careers' own refusal, said in one line (three jobs already, a conflict, fired last week). */
function rCanJoin() {
    const s = CS(), held = Object.keys(s.roles);
    const p = s.past.corp;
    if (p && p.firedAt && now() - p.firedAt < 7 * 86400000) return "You were let go. Mr. Gelt remembers. Mr. Gelt forgets in a week. Try then.";
    if (held.length >= 3) return "Three jobs already? When do you sleep? Drop one and come back.";
    return "";
}
async function myJob(rt, who, o, co) {
    const rec = CS().roles.corp, sh = CS().shift, nx = RANKS[rec.rank];
    if (sh && sh.role === "corp") return true;
    const status = `${rankName("corp", rec)}. ${nx ? `${Math.max(0, nx.sp - rec.sp)} more points to ${rankName("corp", rec, rec.rank + 1)}.` : "Top of the ladder. The chair spins."} Shifts left today: ${left("corp")}.`;
    const i = CF.force.my != null ? CF.force.my : await rt.choose(who, status, ["▶️ Start my shift", "🎒 Quit the job", "Not now"], o);
    if (CF.force.my != null) CF.force.my = null;
    if (i === 0) {
        const b = blocked("corp");
        if (b) { await rt.say(who, why(b, "corp") || "Not right now.", o); return true; }
        if (!startShift("corp")) return true;
        emit("corp:shift", { co, on: true });
        await INDOOR.corp(rt, CORP, Object.assign({ name: who }, o));
        emit("corp:shift", { co, on: false });
        return false;
    }
    if (i === 1) {
        const j = await rt.choose(who, CORP.L.quitAsk, [CORP.L.quitYes, "Not now"], o);
        if (j === 0) { quit("corp"); SAVE.job = ""; saveSoon(); emit("corp:job", { co, rung: 0, how: "quit" }); await rt.say(who, CORP.L.quitSaid, o); return false; }
    }
    return true;
}
async function lookBoard(rt) {
    rt.data.board = Object.assign(ABA.boardRows(R.weekKey(now())), { mark: (rt.data.board && rt.data.board.mark) || "" });
    if (rt.data.boardScreen) rt.data.boardScreen.redraw();
    const m = inNow(CUR.co, "sched") ? staffRec("sched") : null;
    return rt.say(m ? "Mordy" : "🧩 The case board", ABA.boardLine(), personOpts(m));
}
// rule 14: the file on the boss's desk is hers to read — and the boss, if he's in, has a view on that
async function readFile(rt) {
    const co = CUR.co, row = COMPANIES[co], b = books(co), bossIn = !!inNow(co, "boss");
    const lines = [`📁 "${row.short.toUpperCase()} — PRIVATE." Income ${b.income.toLocaleString()} a day, costs ${b.costs.toLocaleString()}. Reputation ${b.rep}. A sticky note: "Ask about the printer. AGAIN."`];
    if (!isStaff()) lines.push(`Another sticky note: "Front desk — hire someone who can find 22-B."`);
    await rt.say("📁 The file", lines.join(" "), {});
    emit("corp:file", { co, seen: bossIn });
    log("file", { co, bossIn });
    if (bossIn && !rt.disposed) {
        const m = staffRec("boss");
        await rt.say(row.boss, isStaff() ? "That's PRIVATE. Private means me. Put it down, and we'll forget this. Once." : "Can I help you? That's my file. On my desk. In my office. Shaindy!", personOpts(m));
        if (isStaff()) { SAVE.n.files = (SAVE.n.files | 0) + 1; if (SAVE.n.files >= 2) try { strike("corp", 1, "file"); } catch (e) { /* */ } saveSoon(); }
    }
    return true;
}
async function bigChair(rt) {
    const me = rt.lulu.obj, was = { x: me.position.x, z: me.position.z, ry: me.rotation.y };
    rt.lock = true;
    me.position.set(AT.corner.x, 0.12, AT.corner.z); me.rotation.y = AT.corner.ry; rt.luluPose = { sit: true };
    emit("corp:chair", { co: CUR.co });
    const ceo = isStaff() && job().rung >= 5;
    try {
        const r = inNow(CUR.co, "recep") ? staffRec("recep") : null;
        await rt.say(r ? "Shaindy (through the glass)" : "Lulu", ceo ? "It's YOUR chair! It spins. Don't spin. …Okay, one spin." : r ? "Is that Mr. Gelt's chair? That's Mr. Gelt's chair. I'm not looking. I'm looking a little." : "Leather. Tall. It smells like brisket and power.", personOpts(r));
    } finally {
        if (!rt.disposed) { rt.luluPose = null; me.position.set(was.x, 0, was.z); me.rotation.y = was.ry; rt.lock = false; }
    }
    return true;
}

// ── ctx.corp (the contract ci/kumquat builds on: plan §2) ──
ctx.corp = {
    get on() { return live(); },
    addCompany, company: id => COMPANIES[id] || null, companies: () => Object.values(COMPANIES),
    books, history, job, effect, crooked, addWork, workDone,
    /** Open a company's front desk (hiring / my job / the agency's rows) from ANY room's ✋ — a campus lobby too. */
    desk: (rt, co) => { CUR.co = COMPANIES[co] ? co : CUR.co; return frontDesk(rt); },
    enter: enterOffice,
    debug: { CF, SAVE, ST, WK, AB: ABA.AB, R, CALLS, CUR, AT, ROOM_ID, frontHere, claimTick, aba: ABA },
};
export { DEF };
