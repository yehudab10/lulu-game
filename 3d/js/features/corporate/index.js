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
import { SWITCH, ID, COMPANIES, L, INTERVIEW, CROOK, LADDER, STAFF, FOUND } from "./data.js";
import * as R from "./rules.js";
import CORP from "./roles.js";
import "./uniform.js";
import { DEF, ROOM_ID, AT, CUR, HOOKS } from "./room.js";
import { buildStaff, ST, slotOf, lineOf, inNow, borrow, release } from "./staff.js";
import { WK } from "./work.js";
import * as ABA from "./aba.js";
import { MORE, TOWER, VIEW } from "./companies.js";
import * as LINKS from "./links.js";
import * as SHARE from "./share.js";
import { current } from "../interiors/engine.js";
import { choose as dlgChoose } from "../../core/dialog.js";
import { S as CS, K as CK, hire, startShift, blocked, why, quit, left, rankName, INDOOR, payCareer, strike } from "../careers/engine.js";
import { SWITCH as CSWITCH, RANKS } from "../careers/data.js";

// ── the switch ──
const Q = typeof location !== "undefined" ? location.search : "";
const QS = new URLSearchParams(Q).get("corporate");
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (ctx.TEST && QS == null) SWITCH.on = /[?&]enable=[^&]*\bcorporate\b/.test(Q);
CSWITCH.corp = !!(SWITCH.on && SWITCH.ladder);

export const CF = { force: {}, log: [], clock: null, front: null, claimed: null, pinned: false, town: null, claimed2: null, front2: null, pinned2: false };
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
// (the rank-up line is said by the company she works for: the agency's own, else a line with its own rung names)
const PROMO_ABA = CORP.L.promoted;
CORP.L.promoted = r => { const co = jobCo(); if (!co || co === "aba") return PROMO_ABA(r); const row = COMPANIES[co], n = (row.ladder || LADDER)[r - 1] || ""; return r >= 5 ? `${n}. ${row.boss} moves to "the board". The big chair is yours. It spins. Don't.` : `${n}! A new title on your badge. The badge is the same. The title is bigger.`; };

export function addCompany(row) {
    if (!row || !row.id || !/^[a-z0-9_]{1,24}$/.test(row.id)) return null;
    const r = Object.assign({ ladder: LADDER.slice(), colors: { brand: "#F2B705", ink: "#1E3A5F", wall: "#EAF1F7", accent: "#3A86C8" }, books: { income: 5000, costs: 4800, rep: 50, staff: 10, owes: 0, wobble: 0.06 }, boss: "the boss", kind: "company", short: row.name || row.id, tagline: "", sign: [String(row.name || row.id).toUpperCase(), ""] }, row);
    COMPANIES[r.id] = r;
    if (!CALLS[r.id]) CALLS[r.id] = [];
    log("company", { id: r.id });
    return r;
}
export function addWork(co, rung, call) {
    if (!COMPANIES[co] || !call || !call.id) return false;
    // (a piece of work is done from its rung up, unless it says `max`: a rung with nothing of its own still has work)
    (CALLS[co] = CALLS[co] || []).push(Object.assign({ min: rung, max: 9, at: "deskHer", emoji: "💼", who: "someone", ask: "", opts: [] }, call));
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
    if (play === "coup") return coup(co);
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
        const F = FOUND[P.found] || FOUND.audit;
        res.who = F.who; res.found = P.found;
        line = `${F.line.replace(/\{co\}/g, COMPANIES[co] ? COMPANIES[co].short : "the company")} ${take} 💰 back, today.`;
        if (P.charge && ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant([P.charge]); } catch (e) { /* */ }
        SAVE.n.caughtAt = Math.floor(now() / 86400000); SAVE.tried.caughtco = co.replace(/[^a-z]/g, "").slice(0, 16);
        H.toast(`🔎 −${take} 💰`, "red", { key: "corp:take" });
        emit("corp:caught", { co, play, claw: take });
    }
    saveSoon(); log("crook", { co, play, caught: res.caught, paid: res.paid, claw: res.claw });
    return Object.assign(res, { line });
}
/** Climbing by getting the boss fired (rung 4: the boss's padded file to the board + the Shmooze). No coins: a seeded
 *  chance she's CEO tomorrow, else she's the one walked out. → { coup: true, won, line } */
function coup(co) {
    if (!SWITCH.crook) return { paid: 0, caught: false, claw: 0, line: "" };
    const rec = CS().roles.corp, row = COMPANIES[co];
    if (!rec || jobCo() !== co) return { paid: 0, caught: false, claw: 0, line: "" };
    const n = SAVE.n.coups = (SAVE.n.coups | 0) + 1;
    const won = CF.force.coup != null ? !!CF.force.coup : R.h01(`${co}:coup:${n}:${dayNow()}`) < CROOK.coup.odds;
    let line;
    if (won) {
        rec.rank = 5; rec.rankAt = now(); rec.sp = Math.max(rec.sp, RANKS[4].sp);
        line = `The board read the file. ${row.boss} is "spending more time with his family". The big chair is yours. Don't spin.`;
        emit("careers:role", { role: "corp", rank: 5, how: "promoted" });
    } else {
        try { strike("corp", 3, "coup"); } catch (e) { /* */ }
        effect(co, { rep: CROOK.coup.rep }, "coup");
        SAVE.job = "";
        line = `${row.boss} read the Shmooze before the board did. "Your badge, please. And the good stapler."`;
    }
    SAVE.n.coupWon = (SAVE.n.coupWon | 0) + (won ? 1 : 0);
    saveSoon(); log("coup", { co, won });
    emit("corp:coup", { co, won });
    return { paid: 0, caught: !won, claw: 0, line, coup: true, won };
}
// the charge her crooked paper can bring (law: its own court lines)
on("boot", () => {
    if (ctx.law && ctx.law.addCharge) ctx.law.addCharge({ key: "BILLING FRAUD", name: "BILLING FRAUD (PAPER)", weight: 2,
        cop: ["Forty-five sessions? The notes say forty-one. You're coming with me.", "The auditor sends her regards. And a highlighter."],
        lulu: ["It was a ROUNDING error!", "The tablet said forty-five! …The tablet said forty."],
        defense: "Your Honor, my client was confused by form 22-B. Everyone is confused by form 22-B." });
});
export function workDone(co, id, q) {
    SAVE.n.work = (SAVE.n.work | 0) + 1;
    const def = (CALLS[co] || []).find(c => c.id === id);
    if (def && (def.kind === "meeting" || def.kind === "hire")) moveMorale(q === "well" ? 1 : q === "bad" ? -2 : 0);
    saveSoon(); emit("corp:work", { co, id, q });
}

// ── the street door (storefronts keeps one "offices upstairs" front; we claim it while she's in Midwood) ──
function frontHere() {
    const SF = ctx.storefronts;
    if (!SF || !SF.debug || !SF.debug.F || !ctx.town || !ctx.town.active) return null;
    return SF.debug.F.list.find(f => f.st && f.st.reserved === "corporate" && f.door) || null;
}
/** A street door with the way it faces (n toward the street, u along it): landlady stands somebody in front of it. */
const doorOf = f => ({ x: f.door.x, z: f.door.z, nx: f.nx, nz: f.nz, ux: f.ux, uz: f.uz });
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
    CF.claimed = f.id; CF.front = doorOf(f);
    if (!CF.pinned && f.dlx != null && ctx.pins && ctx.pins.add) {
        CF.pinned = true;
        try { ctx.pins.add({ id: "midwood:corp_aba", name: COMPANIES.aba.short + " ABA", icon: "⭐", cat: "town", town: "midwood", local: [+f.dlx.toFixed(1), +f.dlz.toFixed(1)], sub: L.pin }); } catch (e) { /* the registry's rules */ }
    }
    log("claim", { front: f.id });
}
// the Kugelman Building: the SECOND "offices upstairs" front — one door, three companies; its ✋ asks which floor (rule 13)
function towerHere() {
    const SF = ctx.storefronts;
    if (!SF || !SF.debug || !SF.debug.F || !ctx.town || !ctx.town.active) return null;
    return SF.debug.F.list.find(f => f.st && f.st.reserved === "corporate2" && f.door) || null;
}
function claimTower() {
    const SF = ctx.storefronts, id = ctx.town && ctx.town.active ? ctx.town.id : null;
    if (CF.claimed2 && (!live() || id !== "midwood")) { try { SF && SF.release && SF.release(CF.claimed2); } catch (e) { /* */ } CF.claimed2 = null; CF.front2 = null; }
    if (!live() || !SWITCH.more || id !== "midwood" || CF.claimed2 || !SF || !SF.claim) return;
    const f = towerHere();
    if (!f) return;
    SF.claim(f.id, {
        get label() { return shut() ? "🏢 THE KUGELMAN BUILDING (closed)" : "🏢 GO UP TO THE KUGELMAN BUILDING"; },
        get walkIn() { return null; },                       // (the floor is asked first: no walking straight in)
        enter: () => { pickFloor(f); return true; },
    });
    CF.claimed2 = f.id; CF.front2 = doorOf(f);
    if (!CF.pinned2 && f.dlx != null && ctx.pins && ctx.pins.add) {
        CF.pinned2 = true;
        try { ctx.pins.add({ id: "midwood:corp_tower", name: "The Kugelman Building", icon: "🏢", cat: "town", town: "midwood", local: [+f.dlx.toFixed(1), +f.dlz.toFixed(1)], sub: "insurance · holdings · paving" }); } catch (e) { /* */ }
    }
    log("claim2", { front: f.id });
}
/** At the Kugelman Building's door: which floor? (golden rule 13 — it asks) */
export async function pickFloor(f) {
    if (shut()) { sayOut(L.shut); return false; }
    if (CF.force.floor != null) { const co = TOWER.floors[CF.force.floor][0]; CF.force.floor = null; return enterOffice(co, f); }
    let i = -1;
    try { i = await dlgChoose("🏢 The Kugelman Building", TOWER.ask, TOWER.floors.map(x => x[1]).concat(["Not now"]), {}); } catch (e) { i = -1; }
    if (i == null || i < 0 || i >= TOWER.floors.length) return false;
    return enterOffice(TOWER.floors[i][0], f);
}
let tickT = 0;
hook("hud", dt => { if ((tickT += dt || 0.016) < 1) return; tickT = 0; try { claimTick(); claimTower(); } catch (e) { console.error("[corporate] claim", e); } });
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
    ST.alt = jobCo() === co && !!CS().roles.corp && CS().roles.corp.rank >= 5;
    buildStaff(rt, co, talk);
    rt.data.cornerSaid = false;
    rt.data.board = boardOf(co);
    if (rt.data.boardScreen) rt.data.boardScreen.redraw();
    if (jobCo() === co && CS().roles.corp && CS().roles.corp.rank >= 5) { rt.data.plate = "LULU · CEO"; if (rt.data.plateSign) rt.data.plateSign.redraw(); }
    rt.hot({ id: "front", x: AT.front.x, z: AT.front.z, r: 1.3, who: "recep", label: () => `⭐ Ask at the ${row.short} front desk`, action: r => frontDesk(r) });
    rt.hot({ id: "caseboard", x: AT.board.x - 0.55, z: AT.board.z, r: 1.2, label: () => `📋 Look at the ${co === "aba" ? "case board" : String(rt.data.board && rt.data.board.title || "board").toLowerCase()}`, action: r => lookBoard(r) });
    rt.hot({ id: "file", x: AT.file.x, z: AT.file.z - 0.25, r: 0.9, label: "📁 Read the file on the desk", action: r => readFile(r) });
    rt.hot({ id: "bigchair", x: AT.corner.x + 0.75, z: AT.corner.z - 0.1, r: 0.8, enabled: () => !inNow(co, "boss") || !!CF.force.chair, label: "🪑 Sit in the big chair", action: r => bigChair(r) });
    log("room", { co, staff: Object.keys(ST.people).length });
});
const staffRec = id => (ST.people[id] ? ST.people[id].rec : null);
const isStaff = () => !!job() && job().co === CUR.co;
/** The office's mood today (her meetings + hires move it): −3 … +3. */
function morale() { const k = R.dayKeyOf(now()); if (SAVE.tried.mood !== k) return 0; return Math.max(-3, Math.min(3, (SAVE.n.mood | 0) - 3)); }
function moveMorale(d) { const k = R.dayKeyOf(now()); if (SAVE.tried.mood !== k) { SAVE.tried.mood = k; SAVE.n.mood = 3; } SAVE.n.mood = Math.max(0, Math.min(6, (SAVE.n.mood | 0) + d)); saveSoon(); }
// rule 14: she may walk into the corner office — the boss, if he's in, has something to say (once a visit)
HOOKS.tick.push(rt => {
    if (!live() || rt.data.cornerSaid || !rt.lulu) return;
    const p = rt.lulu.obj.position;
    if (p.x < 1.0 || p.z < 2.5) return;
    const st = ST.people.boss;
    if (!st || st.busy || !inNow(CUR.co, "boss") || slotOf(st.def).at !== "corner" || rt.active || ctx.dialogOpen) return;
    rt.data.cornerSaid = true;
    const pool = isStaff() ? L.bossInStaff : L.bossIn;
    try { rt.bubble(pool[Math.floor(Math.random() * pool.length)], st.rec.p.obj, 3.2); st.rec.p.act("look"); } catch (e) { /* */ }
    emit("corp:corner", { co: CUR.co, staff: isStaff() });
});
async function talk(rt, st, slot) {
    const p = st.def, o = personOpts(st.rec), m = morale();
    if (m !== 0 && p.id !== "boss" && p.id !== "clean" && isStaff()) { const pool = m > 0 ? L.moodUp : L.moodDown; await rt.say(p.name, pool[(p.id.length + Math.abs(m)) % pool.length], o); if (rt.disposed) return; }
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
/** More business at a company's front desk while the receptionist is in (features/secretary/doors.js — she is the boss's
 *  secretary): fns(co, rt, who, o) → [{ label, run(rt, who, o) → true = stay }] — joins her one menu (golden rule 13). */
export const DESK_EXTRA = [];
async function frontDesk(rt) {
    // (a company with a receptionist: she's the desk, and when she's out the bell has a note; a company without one — a
    //  campus lobby's kiosk, ci/kumquat — is its own desk: row.deskWho)
    const co = CUR.co, row = COMPANIES[co], hasRecep = (STAFF[co] || []).some(p => p.id === "recep"), recIn = hasRecep && inNow(co, "recep"), rec = recIn ? staffRec("recep") : null;
    const who = recIn ? (ST.people.recep ? ST.people.recep.def.name : "Shaindy") : hasRecep ? "🛎️ The bell" : (row.deskWho || `${row.short} front desk`);
    const o = Object.assign(personOpts(rec), { emoji: row.icon || "⭐", color: row.colors.ink });
    if (hasRecep && !recIn) { await rt.say(who, "A sticky note on the bell: BACK AT 8. (The bell rings anyway. Nobody comes. The printer answers.)", o); return; }
    for (let n = 0; n < 8; n++) {
        const rows = [];
        if (careersOn() && CSWITCH.corp) rows.push(jobRow(co));
        if (co === "aba") for (const x of ABA.deskRows(now)) rows.push(x);
        if (recIn) for (const f of DESK_EXTRA) { try { for (const x of f(co, rt, who, o) || []) rows.push(x); } catch (e) { console.error("[corporate] desk row", e); } }
        if (recIn) rows.push({ label: "💬 Something else", run: async () => { await rt.say(who, lineOf(ST.people.recep.def, slotOf(ST.people.recep.def)), o); return true; } });
        const greet = isStaff() ? L.greetStaff(job().title) : co === "aba" ? L.greet : `${row.short}, welcome! Sign in, please. The pen's on a chain. Everything here is on a chain.`;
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
    { q: "Why us?", a: [["🙂 'I like how you treat the people who walk in.'", 1], ["💰 'The free pens.'", 0], ["📞 'I'm good on the phone. I'm VERY good on hold.'", 1]] },
    { q: "Two parents walk in at once and the phone's ringing. You:", a: [["🙂 Smile at both, answer the phone, 'one moment' to the room", 1], ["🏃 Hide under the counter", 0], ["📞 Let it ring, it'll stop", 0]] },
    { q: "Mr. Gelt asks you to book three things at 11. You:", a: [["📅 Book one, move two, tell him", 1], ["🤷 Book all three at 11", 0], ["📅 Ask which one matters most", 1]] },
    { q: "Someone asks for a family's address. Who are you?", a: [["🔒 'I can't give that out. Who's asking?'", 1], ["📇 Read it off the screen", 0], ["😅 Change the subject", 0]] },
];
async function interview(rt, who, o, co) {
    const dk = R.dayKeyOf(now()), row = COMPANIES[co];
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
    if (good < INTERVIEW.pass) { log("interview", { good, hired: false }); await rt.say(who, L.interviewNo, o); return false; }
    const j = rCanJoin();
    if (j) { await rt.say(who, j, o); return true; }
    const rec = hire("corp", "interview");
    if (!rec) { await rt.say(who, "The computer says no. The computer says that a lot. Come back tomorrow?", o); return true; }
    SAVE.job = co; saveSoon();
    log("interview", { good, hired: true });
    emit("corp:job", { co, rung: rec.rank, how: "hired" });
    await rt.say(who, co === "aba" ? L.hired : `You're hired! ${(row.ladder || LADDER)[0]}. Welcome to ${row.short}. Your desk is the one with the wobble.`, o);
    return false;
}
/** careers' own refusal, said in one line (three jobs already, a conflict, fired last week). */
function rCanJoin() {
    const s = CS(), held = Object.keys(s.roles);
    const p = s.past.corp;
    if (p && p.firedAt && Math.abs(now() - p.firedAt) < 7 * 86400000) return "You were let go. Mr. Gelt remembers. Mr. Gelt forgets in a week. Try then.";
    if (held.length >= 3) return "Three jobs already? When do you sleep? Drop one and come back.";
    return "";
}
async function myJob(rt, who, o, co) {
    const rec = CS().roles.corp, sh = CS().shift, nx = RANKS[rec.rank];
    if (sh && sh.role === "corp") return true;
    const status = `${rankName("corp", rec)}. ${nx ? `${Math.max(0, nx.sp - rec.sp)} more ${+(Math.max(0, nx.sp - rec.sp)) === 1 ? "point" : "points"} to ${rankName("corp", rec, rec.rank + 1)}.` : "Top of the ladder. The chair spins."} Shifts left today: ${left("corp")}.`;
    const i = CF.force.my != null ? CF.force.my : await rt.choose(who, status, ["▶️ Start my shift", "🎒 Quit the job", "Not now"], o);
    if (CF.force.my != null) CF.force.my = null;
    if (i === 0) {
        const b = blocked("corp"), rk = rec.rank;
        if (!CORP.calls.some(c => (c.min || 1) <= rk && (c.max || 9) >= rk)) { await rt.say(who, "Nothing on your desk today. Enjoy it. It never lasts.", o); return true; }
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
    rt.data.board = Object.assign(boardOf(CUR.co), { mark: (rt.data.board && rt.data.board.mark) || "" });
    if (rt.data.boardScreen) rt.data.boardScreen.redraw();
    const b = boardSay(CUR.co);
    return rt.say(b.who, b.line, personOpts(b.rec));
}
// rule 14: the file on the boss's desk is hers to read — and the boss, if he's in, has a view on that
async function readFile(rt) {
    const co = CUR.co, row = COMPANIES[co], b = books(co), bossIn = !!inNow(co, "boss");
    const lines = [`📁 "${row.short.toUpperCase()} — PRIVATE." Income ${b.income.toLocaleString("en-US")} a day, costs ${b.costs.toLocaleString("en-US")}. Reputation ${b.rep}. A sticky note: "Ask about the printer. AGAIN."`];
    if (!isStaff()) lines.push(`Another sticky note: "Front desk — hire someone who can find 22-B."`);
    await rt.say("📁 The file", lines.join(" "), { emoji: "📁" });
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

// ── the Kugelman Building's three companies (companies.js; landing 3) ──
for (const [id, M] of Object.entries(MORE)) { addCompany(M.row); STAFF[id] = M.staff; CALLS[id] = M.calls.slice(); }
/** A company's wall board this week (the agency's case board / the claims queue / the rent roll / the potholes). */
const boardOf = co => {
    if (co === "aba") return SHARE.mergeBoard(ABA.boardRows(R.weekKey(now())));
    const b = MORE[co] ? MORE[co].board(R.weekKey(now())) : { rows: [] };
    // (the rent roll's last rows are REAL tenants when there are any: her own shops first, then the neighbours' — read only)
    if (co === "shtark") { const t = shopsNow().slice(0, 2); t.forEach((x, k) => { const i = b.rows.length - 1 - k; if (i >= 0) b.rows[i] = { fam: x.label, slots: ["PAID", "", "", "", ""], hers: x.mine }; }); }
    return b;
};
/** Player shops in Midwood as the companies' CLIENTS (ctx.playershops, read only — nothing here touches anyone's wallet). */
function shopsNow() {
    const P = ctx.playershops;
    if (!P || !P.mine) return [];
    const name = x => String(x.shopName || x.name || "").replace(/[^\w '&.-]/g, "").slice(0, 22);
    let out = [];
    try { out = P.mine().filter(x => x.town === "midwood").map(x => ({ label: name(x) || "Your shop", mine: true })); } catch (e) { out = []; }
    try { if (P.others) out = out.concat(P.others().filter(x => x.town === "midwood").map(x => ({ label: name(x) || "A neighbor's shop", mine: false }))); } catch (e) { /* */ }
    return out.filter(x => x.label);
}
// (ci/careers-world's family: ctx.careers.family.partner() → { member, talked, … } — read only; "talked" = she talked in court)
const famInfo = () => { try { const F = ctx.careers && ctx.careers.family && ctx.careers.family.partner && ctx.careers.family.partner(); if (F) return F; } catch (e) { /* */ } return { member: !!(ctx.careers && ctx.careers.has && ctx.careers.has("mafia")), talked: false }; };
VIEW.family = () => { const F = famInfo(); return F.talked ? "talked" : F.member ? "member" : ""; };
VIEW.shop = () => { const s = shopsNow()[0]; return s ? (s.mine ? `${s.label} — yes, YOUR shop` : s.label) : ""; };

// ── ci/secrets' trails may END at an office (a find she has to come and look for — at night, past the cleaner) ──
/** spec: { id, co, spot: "file" | "shelf" | "desk3" | "printer" | "board", label, when?({ co, hour, night }) → bool,
 *  run(rt, { co, night, seen }) } — a ✋ in that company's office while when() says so. `seen`: the cleaner (night) or the
 *  staff (day) noticed her at it — the trail decides what that costs. */
const FINDS = [];
export function addFind(spec) { if (!spec || !spec.id || !spec.co || typeof spec.run !== "function") return false; const i = FINDS.findIndex(f => f.id === spec.id); if (i >= 0) FINDS.splice(i, 1); FINDS.push(spec); return true; }
const SPOT = { file: () => ({ x: AT.file.x, z: AT.file.z - 0.25 }), shelf: () => ({ x: 6.1, z: 3.6 }), desk3: () => ({ x: AT.desk3.x, z: AT.desk3.z - 1.2 }), printer: () => ({ x: AT.printer.x - 0.7, z: AT.printer.z }), board: () => ({ x: AT.board.x - 0.55, z: AT.board.z + 0.9 }) };
const hourNowC = () => { const h = ST.force.hour != null ? ST.force.hour : (ctx.daytime && ctx.daytime.hourNow ? ctx.daytime.hourNow() : null); return h == null ? 11 : h; };
HOOKS.build.push(rt => {
    if (!live()) return;
    for (const f of FINDS) {
        if (f.co !== CUR.co) continue;
        const p = (SPOT[f.spot] || SPOT.file)();
        rt.hot({ id: "find_" + f.id, x: p.x, z: p.z, r: 0.9, label: f.label || "✋ Look",
            enabled: () => { const h = hourNowC(); try { return !f.when || !!f.when({ co: CUR.co, hour: h, night: h < 7 || h >= 19 }); } catch (e) { return false; } },
            action: r => { const h = hourNowC(), night = h < 7 || h >= 19; const seen = night ? !!inNow(CUR.co, "clean") : Object.keys(ST.people).some(id => id !== "clean" && inNow(CUR.co, id)); emit("corp:find", { id: f.id, co: CUR.co, night, seen }); return f.run(r, { co: CUR.co, night, seen }); } });
    }
});
/** Who reads the board aloud: the agency's scheduler, a floor's "a" person, else the board itself. */
function boardSay(co) {
    const id = co === "aba" ? "sched" : "a", st = ST.people[id];
    return { who: inNow(co, id) && st ? st.def.name : "📋 The board", rec: inNow(co, id) && st ? st.rec : null, line: co === "aba" ? ABA.boardLine() : MORE[co] ? MORE[co].boardLine : "" };
}

LINKS.bind({ live, job, effect, books, save: () => SAVE, now });
SHARE.bind({
    live, abaRole: ABA.abaRole,
    myFamilies: () => ABA.boardRows(R.weekKey(now())).rows.reduce((m, r, i) => (r.hers ? m | (1 << i) : m), 0),
    mark: () => { const rt = current(); return (rt && rt.data && rt.data.board && rt.data.board.mineMark) || ""; },
    redraw: rt => {
        const keep = rt.data.board || {}, b = boardOf(CUR.co);
        // (her own Tuesday stays hers: laid back over the fresh board)
        if (keep.mineMark) { const P = { fit: ["CHANI", "ROCHEL", "DOVI K."], ok: ["NEW", "NEW", "NEW"], push: ["", "", ""] }[keep.mineMark] || []; b.rows = b.rows.map((r, i) => (i < 3 ? Object.assign({}, r, { slots: r.slots.map((x, k) => (k === 1 && x !== "LULU" ? P[i] : x)) }) : r)); b.mark = keep.mineMark; b.mineMark = keep.mineMark; }
        rt.data.board = b; if (rt.data.boardScreen) rt.data.boardScreen.redraw();
    },
});
// a company's own place off the town grid (row.at() → she's there: Kumquat Park on the highway) counts as "in town" for a shift
CK.placeOk = () => { const co = jobCo(), row = co && COMPANIES[co]; try { return !!(row && typeof row.at === "function" && row.at()); } catch (e) { return false; } };
// the mayor's road contracts (ci/careers-mayor's event: careers:contract { town, by, kind, kick, crooked }) → Feldstein's books
on("careers:contract", e => { try { if (live() && e) LINKS.contract(e); } catch (er) { console.error("[corporate] contract", er); } });
// a rung up in the office job → corp:promote { co, rung } (ci/kumquat moves her desk)
on("careers:role", e => { if (e && e.role === "corp" && e.how === "promoted" && jobCo()) emit("corp:promote", { co: jobCo(), rung: e.rank }); });

// ── ctx.corp (the contract ci/kumquat builds on: plan §2) ──
ctx.corp = {
    get on() { return live(); },
    addCompany, company: id => COMPANIES[id] || null, companies: () => Object.values(COMPANIES),
    books, history, job, effect, crooked, addWork, workDone, morale,
    /** 🏛️ the mayor's road contracts → Feldstein Paving (ci/careers-mayor's one call; links.js). */
    contract: LINKS.contract,
    /** ci/secrets: a trail's find inside a company's office (see addFind above) + where the office's street door is. */
    addFind, officeDoor: co => (co === "aba" ? (CF.front ? Object.assign({ town: "midwood" }, CF.front) : null) : MORE[co] ? (CF.front2 ? Object.assign({ town: "midwood" }, CF.front2) : null) : null), hour: hourNowC,
    /** Who gets a town's road contracts (read by ci/careers-mayor's lines, guarded). */
    contractor: town => (COMPANIES.paving ? { co: "paving", name: COMPANIES.paving.name } : null),
    /** Open a company's front desk (hiring / my job / the agency's rows) from ANY room's ✋ — a campus lobby too. */
    desk: (rt, co) => { CUR.co = COMPANIES[co] ? co : CUR.co; return frontDesk(rt); },
    enter: enterOffice,
    debug: { CF, SAVE, ST, WK, AB: ABA.AB, R, CALLS, CUR, AT, ROOM_ID, frontHere, claimTick, towerHere, claimTower, pickFloor, aba: ABA, MORE, LK: LINKS.LK, links: LINKS, share: SHARE },
};
export { DEF };
