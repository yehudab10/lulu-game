// features/careers/engine.js — the ONE career engine (plan §4): the save (f.careers), joining / quitting / fired, the
// real day's ledger (in earn's save: pay lives there), a shift (clock in → 2–4 calls at real doors in town → back to
// the place to clock out), its pay under the career cap, SP + ranks + the rank-up scene, strikes + suspension, the
// uniform on and off. The engine never names a role: everything comes from roles/<id>.js.
import { ctx, on, emit, hook } from "../../core/ctx.js";
import { save3d, saveSoon, wallet } from "../../core/save.js";
import { addCoins } from "../../core/driving.js";
import { choose, say } from "../../core/dialog.js";
import * as H from "../../hud.js";
import { beacon, hideBeacon, beaconAt } from "../openworld/marks.js";
import { E as EARN, payJob, fams } from "../earn/common.js";
import { PIECES } from "../clothes/data.js";
import { chargeWeight } from "../law/rules.js";
import { ROLES } from "./roles/index.js";
import * as R from "./rules.js";
import { PROGRAMMES } from "./kollege/data.js";
import { SWITCH, DAY, CAREER_DAY, PER_ROLE_DAY, PAYROLL, REVIEW, STRIKES, ENVELOPE, CALL, RANKS, HEB_MONTH, OFFICE, PUBLIC, IA_ODDS, L } from "./data.js";

export const ID = "careers";
/** Test knobs: clock (ms) pins "now"; shabbos / abroad force the gates; sting: true/false decides I.A.'s envelope. */
export const K = { S: null, clock: null, force: {}, busy: false, away: false, out: 0, chip: null, chipText: "", log: [] };
export const now = () => (K.clock != null ? K.clock : Date.now());
/** THE STAGING (scene.js fills these: the engine never draws): who() → the person she's talking to (the dialogue's face +
 *  the two-shot) · picked(def, opt, leg) → her gesture + theirs · done(def, q) → the goodbye · wait() → true while
 *  the caller isn't out front yet (she got there first: the call holds a moment — ≤ 1.5 s — rather than talk to nobody). */
/** INDOOR shifts (a role with `indoor: true`: the clerk at her window): role id → async fn(rt, role, opts) that runs the
 *  whole shift inside the room (clerkshift.js). The street's clock, beacon and doors have no part in it. */
export const INDOOR = {};
/** A role's ENDING asked at its desk before anything else (the guru's State Attorney letter): role id → async fn(rt, role,
 *  rec, o) → true = handled (back to the desk's menu), false = carry on as usual. */
export const ENDINGS = {};
export const STAGE = { who: null, picked: null, done: null, wait: null, spot: null };
/** PLAYED things (stage 1b, ci/careers-world): EXAMS[role.examPlay] = { book(rt, r, o) } — an exam played out in the world
 *  instead of picked rounds (academy.js: the parking course); PLAYS[call.play] = async ({ sh, c, def, t, r }) → { q } (the
 *  call played out, done) | { restaged: true } (on to the talk: the call's stances, where the scene now stands) | null
 *  (she walked off: it asks again) — radar.js: the radar hour. */
export const EXAMS = {}, PLAYS = {};
/** 💼 a crooked pick on a call (`opt.bent`): bent.js sets BENT_HOOK.take(sh, r, c, o) → true if it cost her the job. */
export const BENT_HOOK = { take: null };
/** Where she goes for the call she's on: the door's spot, or where the scene put the meeting (the driver at his car's
 *  window, down at the kerb) + how close she has to come (a staged caller: close enough for a two-shot). */
export function aim() {
    const t = target();
    if (!t || t.home) return t;
    let s = null; try { s = STAGE.spot ? STAGE.spot() : null; } catch (e) { s = null; }
    return s ? Object.assign({}, t, { x: s.x, z: s.z, reach: s.reach }) : t;
}
const stageOpts = () => { let p = null; try { p = STAGE.who ? STAGE.who() : null; } catch (e) { p = null; } return p ? { person: p } : {}; };
const staged = (fn, ...a) => { try { if (STAGE[fn]) STAGE[fn](...a); } catch (e) { console.error("[careers] stage", e); } };
const dina = () => { const G = ctx.G || {}; return G.mode === "dina" || /^dina/.test(ctx.state || ""); };
/** Is stage `n` on for her right now? */
export const live = (n = 1) => !!SWITCH[typeof n === "number" ? "s" + n : n] && ctx.enabled(ID) && !dina();
/** Any stage on? (the save, 📱 Your work, what careers tells others) */
export const anyLive = () => Object.keys(SWITCH).some(k => SWITCH[k]) && ctx.enabled(ID) && !dina();
/** THE 18+ SWITCH as careers reads it (`K.force.adult` for tests: ctx.adult itself can't be turned off in a page). */
export const adultNow = () => (K.force.adult != null ? !!K.force.adult : !!ctx.adult);
const roleLive = id => { const r = ROLES[id]; return !!r && live(r.stage || 1) && (!r.adult || adultNow()); };      // (an 18+ role — the guru — only where THE 18+ SWITCH is on)
const log = (ev, d = {}) => { K.log.push(Object.assign({ ev, at: now() }, d)); if (K.log.length > 120) K.log.shift(); };

// ── the save ──
/** f.careers, cleaned once per object (a broken key = no roles). */
export function S() {
    const f = save3d.f;
    if (!K.S || f.careers !== K.S) { f.careers = R.clean(f.careers); K.S = f.careers; }
    return K.S;
}
const dirty = () => saveSoon();

// ── the real day's ledger (earn's save; key "career"): coins paid + shifts per role ──
export function ledger() {
    const k = R.dayKeyOf(now());
    if (!EARN.career || EARN.career.d !== k) EARN.career = { d: k, n: 0, coins: 0, by: {} };
    if (!EARN.career.by) EARN.career.by = {};
    return EARN.career;
}
/** Career coins (envelopes too) on the overtime curve → what was paid. `job`: a finished shift (earn's 🌅 first-job bonus
 *  may add). The ledger counts the WORK (`w`, what full pay would have been) and the coins paid. */
export function payCareer(want, why, job = false, mult = 1) {
    const Lg = ledger(), w = Math.max(Lg.w | 0, Lg.coins | 0), n = R.capPay(want, w, CAREER_DAY, mult);
    Lg.w = w + Math.max(0, want | 0); Lg.coins += n;
    dirty();
    let extra = "";
    if (n > 0) { if (job) extra = payJob(n, why); else addCoins(n, why); }
    return { n, capped: n < want, extra };
}

// ── the uniforms: real clothes pieces, earned never sold (style "uniform" + its role: purpose reads them, plan §5.1) ──
for (const r of Object.values(ROLES)) for (const u of r.uniform || []) {
    if (!PIECES.some(p => p.id === u.id)) PIECES.push({ id: u.id, slot: u.slot, shop: "work", prize: true, price: 0, color: u.color, brand: r.name,
        name: u.name, icon: u.icon, line: u.line, style: "uniform", role: r.id, shape: u.shape });
}
const giveUniform = r => { if (ctx.clothes && ctx.clothes.give) for (const u of r.uniform || []) ctx.clothes.give(u.id); };
export function dressFor(r, sh) {
    const C = ctx.clothes;
    if (!C || !C.wear || !C.current) return;
    giveUniform(r);
    const was = C.current();
    sh.wear = Object.assign({}, was);
    const o = Object.assign({}, was);
    for (const u of r.uniform || []) o[u.slot] = u.id;
    C.wear(o, "careers");
}
/** Her own clothes back (later if the cops are after her: a change mid-chase would be a disguise — plan §5.1). */
export function undress(sh) {
    if (!sh || !sh.wear) return;
    S().restore = sh.wear;
    dirty();
    restoreSoon();
}
function restoreSoon() {
    const s = S(), C = ctx.clothes;
    if (!s.restore || !C || !C.wear) return;
    if (ctx.law && (ctx.law.chasing || ctx.law.fugitive)) return;
    // (only the uniform pieces she still has on go back: whatever she changed on her own stays)
    const cur = C.current(), o = Object.assign({}, cur), uni = new Set(Object.values(ROLES).flatMap(r => (r.uniform || []).map(u => u.id)));
    for (const k of Object.keys(cur)) if (uni.has(cur[k])) { if (s.restore[k]) o[k] = s.restore[k]; else delete o[k]; }
    s.restore = null; dirty();
    C.wear(o, "careers");
}

// ── where she is ──
const inTown = () => !!(ctx.town && ctx.town.active);
const townId = () => (inTown() && ctx.town.id) || null;
const onFoot = () => ctx.state === "footRun" && !!(ctx.foot && ctx.foot.active && ctx.foot.pos);
const herPos = () => (onFoot() ? ctx.foot.pos : ctx.car && ctx.car.pos);
const partyActivity = () => !!(ctx.party && ctx.party.active) && !(ctx.openworld && ctx.openworld.partyTowns && ctx.openworld.partyTowns());
const shabbosNow = () => {
    if (K.force.shabbos != null) return !!K.force.shabbos;
    const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null;
    return !!(d && (d.shabbos || d.yomtov));
};
const abroad = () => (K.force.abroad != null ? !!K.force.abroad : !!(ctx.region && ctx.region.abroad));
const chasing = () => (K.force.chase != null ? !!K.force.chase : !!(ctx.law && (ctx.law.chasing || ctx.law.fugitive)));
export function env() {
    return { dina: dina(), abroad: abroad(), shabbos: shabbosNow(), party: partyActivity(), chase: chasing(), town: inTown() || !!(K.placeOk && K.placeOk()),      // (K.placeOk: a workplace off the town grid counts — features/corporate's companies on the highway, Kumquat Park)
       
        busy: !!(ctx.hustle && ctx.hustle.job) || !!(ctx.earnShifts && ctx.earnShifts.cur) };
}
/** The one plain line for a reason key. */
export function why(key, id) {
    const rec = S().roles[id];
    switch (key) {
        case "suspended": return L.suspended(R.suspendedDays(rec, now()));
        case "twoShifts": return L.twoShifts;
        case "already": return L.already;
        case "shabbos": return L.shabbos;
        case "abroad": return L.abroad;
        case "chase": return L.chase;
        case "town": return L.town;
        case "party": return L.party;
        case "busy": return L.busy;
        default: return "";
    }
}

// ── a role with two sides (plan §6.2: the lawyer — legal aid or the DA's office; `r.sides`, behind its own switch) ──
/** The role's sides when their switch is on, else null. */
export function sides(id) { const r = ROLES[id]; return r && r.sides && SWITCH[r.sides.sw] ? r.sides : null; }
/** Her side in role `id` ("def" | "da" | "" = none picked yet / not offered). */
export function sideOf(id, rec = S().roles[id]) { const sd = sides(id); return sd && rec && rec.rank >= sd.from && rec.branch && sd[rec.branch] ? rec.branch : ""; }
/** She may (must) pick a side now: the rank is there and she hasn't. */
export const sideDue = (id, rec = S().roles[id]) => { const sd = sides(id); return !!sd && !!rec && rec.rank >= sd.from && !sideOf(id, rec); };
const sideDef = (id, rec) => { const b = sideOf(id, rec); return b ? sides(id)[b] : null; };
/** A rank's name on her side (the DA's own titles; legal aid keeps the role's). */
export function rankName(id, rec, rank = rec.rank) { const d = sideDef(id, rec), r = ROLES[id]; return (d && d.ranks && d.ranks[rank - 1]) || (r.ranks[rank - 1] || r.ranks[0]).name; }
/** One of the role's lines (`L.<key>`), her side's own when it has one. */
export function sideLine(id, key, rec = S().roles[id]) { const d = sideDef(id, rec); return d && d.L && d.L[key] != null ? d.L[key] : ROLES[id].L[key]; }
/** Real days before she may switch sides again (0 = now). The first pick never waits. */
export function sideWait(id, rec = S().roles[id]) { const sd = sides(id); if (!sd || !rec || !rec.branch || !rec.branchAt) return 0; const w = Math.ceil((rec.branchAt + sd.every * DAY - now()) / DAY); return w > sd.every + 1 ? 0 : Math.max(0, w); }
/** Pick (or switch) her side. → true when it changed. */
export function pickSide(id, b) {
    const rec = S().roles[id], sd = sides(id);
    if (!rec || !sd || !sd[b] || rec.rank < sd.from || rec.branch === b || sideWait(id, rec) > 0 || (S().shift && S().shift.role === id)) return false;
    const first = !rec.branch;
    rec.branch = b; rec.branchAt = now();
    dirty();
    log("side", { role: id, side: b, first });
    emit("careers:role", { role: id, rank: rec.rank, how: "side", side: b });
    return true;
}
/** A case by id among the role's calls and its sides' cases (the 📱 rows read names through it). */
export function callById(r, id) { if (!r) return null; const c = (r.calls || []).find(x => x.id === id); if (c) return c; for (const k of ["def", "da"]) { const d = r.sides && r.sides[k]; const x = d && d.cases && d.cases.find(y => y.id === id); if (x) return x; } return null; }

// ── joining, quitting, fired ──
/** Hire her into role `id` now (the desk asked, the exam passed). → the record | null */
export function hire(id, how = "hired") {
    const s = S(), r = ROLES[id];
    if (!r || R.canJoin(s, id, now())) return null;
    const rec = R.join(s, id, now());
    rec.town = townId() || "midwood";
    giveUniform(r);
    dirty();
    log("role", { role: id, how, rank: rec.rank });
    emit("careers:role", { role: id, rank: rec.rank, how });
    emit("stat", { id: "careersHired", n: 1 });
    return rec;
}
export function quit(id, fired = false) {
    const s = S();
    if (!s.roles[id]) return false;
    if (s.shift && s.shift.role === id) endShift(fired ? "fired" : "quit");
    R.quit(s, id, now(), fired);
    dirty();
    log("role", { role: id, how: fired ? "fired" : "quit" });
    emit("careers:role", { role: id, rank: 0, how: fired ? "fired" : "quit" });
    return true;
}
/** A strike in role `id` (n = 1 seen · 2 convicted · 3 the envelope) → true when it got her fired. */
export function strike(id, n, why = "") {
    const rec = S().roles[id];
    if (!rec) return false;
    const out = R.addStrike(rec, n, now());
    dirty();
    log("strike", { role: id, n, why });
    if (out) { quit(id, true); H.toast(`${ROLES[id].icon} ${ROLES[id].L.fired}`, "", { key: "careers", prio: 3 }); }
    return out;
}

// ── a shift ──
const isCur = () => !!S().shift;
/** Why she can't start a shift in `id` now ("" = she can). */
export function blocked(id) {
    if (!roleLive(id) || !ROLES[id].shift) return "off";
    return R.canShift(S(), id, now(), env(), ledger()) || "";
}
/** Clock in (at the role's desk). → true when it started. */
export function startShift(id, seed = null) {
    if (blocked(id)) return false;
    const r = ROLES[id], rec = S().roles[id];
    const sd = seed != null ? seed >>> 0 : (Math.random() * 2 ** 31) >>> 0;
    const K = ctx.keepsakes, dealt = K && K.gone && (r.calls || []).some(c => K.gone(c.id)) ? Object.assign({}, r, { calls: r.calls.filter(c => !K.gone(c.id)) }) : r;      // (who isn't there any more doesn't come to her window: features/keepsakes)
    const plan = R.planShift(dealt, rec.rank, sd);
    const sh = { role: id, seed: sd, calls: plan.calls, i: 0, leg: 0, res: [], t: plan.secs, secs: plan.secs, town: townId(), at: now(), wear: null, back: false };
    S().shift = sh;
    dressFor(r, sh);
    dirty();
    K.tgt = null; K.away = false;
    log("shift", { role: id, on: true, n: sh.calls.length });
    emit("careers:shift", { role: id, on: true });
    const first = sh.calls[0] && (r.calls || []).find(c => c.id === sh.calls[0].id);
    if (!r.quietIn) H.toast(`${r.icon} ${(ledger().by[id] | 0) >= PER_ROLE_DAY ? L.slow : (first && first.at === "home" && r.L.clockInHome) || sideLine(id, "clockIn", rec)}`, "gold", { key: "careers", prio: 3 });      // (a third shift: the boss says it pays half — ci/limits)      // (quietIn: the day opens on a drawn sheet — its person says it)
    internalAffairs(id, sd);
    return true;
}
/** THE CORRUPT COP (plan §4.6): a public role's shift while she's also in an outlaw role (the family) — Internal Affairs
 *  looks, 1 in IA_ODDS a shift (seeded by the shift: a reload never re-rolls). Caught = fired from the public job + law's
 *  RACKETEERING on file. The family doesn't mind. */
function internalAffairs(id, seed) {
    const r = ROLES[id], s = S();
    if (!r.public || !Object.keys(s.roles).some(k => ROLES[k] && ROLES[k].outlaw && roleLive(k))) return false;
    const hit = K.force.ia != null ? !!K.force.ia : R.rng((seed ^ 0x1b873593) >>> 0)() < 1 / IA_ODDS;
    log("ia", { role: id, hit });
    if (!hit) return false;
    if (!K.quiet) say("🕵️ Internal Affairs", "We've seen the tracksuit. We've seen the herring shop. Badge on the desk.").catch(() => {});
    if (ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant(["RACKETEERING (CARTOON)"]); } catch (e) { /* */ }
    strike(id, STRIKES.ia, "ia");
    return true;
}
/** Where the current call (or the clock-out) is: { x, z, label, door } | null. Doors are seeded by the shift + call. */
export function target() {
    const sh = S().shift;
    if (!sh) return null;
    if (K.tgt && K.tgt.i === sh.i && K.tgt.leg === sh.leg && K.tgt.back === sh.back) return K.tgt;
    const r = ROLES[sh.role], home = homeSpot(r);
    let t = null;
    if (sh.back || sh.i >= sh.calls.length) t = home ? { x: home.x, z: home.z, label: `back to the ${r.home.place}`, home: true } : null;
    else {
        const doors = (r.doors === "shops" ? shopDoors() : ctx.homes && ctx.homes.doors ? ctx.homes.doors().slice() : []).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
        const from = home || herPos() || { x: 0, z: 0 };
        let c = doors.filter(d => { const m = Math.hypot(d.ap.x - from.x, d.ap.z - from.z); return m >= CALL.far[0] && m <= CALL.far[1]; });
        if (!c.length) c = doors;
        if (r.skipDoor) { const k = c.filter(d => !r.skipDoor(d.id)); if (k.length) c = k; }      // (a door that's done for this role: the household already signed)
        const pickAt = (list, leg) => (list.length ? list[Math.floor(R.rng((sh.seed ^ ((sh.i + 1) * 7919) ^ (leg * 104729)) >>> 0)() * list.length)] : null);
        // (a second leg — the boy's own house — is never the door she found him at, nor its neighbour)
        if (sh.leg > 0) { const d0 = pickAt(c, 0); if (d0) { const far = c.filter(x => Math.hypot(x.ap.x - d0.ap.x, x.ap.z - d0.ap.z) > 28); if (far.length) c = far; } }
        const call = callDef(sh);
        // (a call INSIDE her role's own building — the nurse's ER bedside, `at: "home"`: the beacon is the front door, and the
        //  room's runner plays it once she walks in: bedside.js. Arriving at the door doesn't run it.)
        if (call && call.at === "home" && home) {
            K.tgt = Object.assign({ i: sh.i, leg: sh.leg, back: sh.back }, { x: home.x, z: home.z, label: call.place || `inside the ${r.home.place}`, inside: r.home.room });
            return K.tgt;
        }
        const d = pickAt(c, sh.leg);
        if (d && d.shop) t = { x: d.ap.x, z: d.ap.z, label: d.shop, fam: d.shop, name: d.who || "the owner", shop: d.id, doorPt: d.at };
        else if (d) t = { x: d.ap.x, z: d.ap.z, label: d.name ? `the ${fams(d.name)}'` : "the house", fam: d.name ? `the ${fams(d.name)}` : "the neighbors", name: d.name || "Katz", door: d.id };
        else if (home) t = { x: home.x + (home.ux || 1) * 12, z: home.z + (home.uz || 0) * 12, label: "down the street", fam: "the neighbors" };
        if (t && call && call.at === "corner") t.label = `near ${t.label}`;
    }
    K.tgt = t ? Object.assign({ i: sh.i, leg: sh.leg, back: sh.back }, t) : null;
    return K.tgt;
}
const atHome = r => { const R0 = typeof window !== "undefined" && window.__interiors && window.__interiors.room; return !!(R0 && r.home && r.home.room === (R0.id || (R0.def && R0.def.id))); };
const homeSpot = r => { if (!inTown()) return null; if (r.home.at) { try { return r.home.at(); } catch (e) { return null; } } return ctx.town.spot ? ctx.town.spot(r.home.spot) : null; };
/** The town's shop doors as call targets (a role with `doors: "shops"`): open or closed one-joke shops — never a claimed,
 *  leased or kept front — the spot to stand 1.6 m out on the pavement, the shopkeeper's first name for the lines. */
function shopDoors() {
    const SF = ctx.storefronts;
    if (!SF || !SF.fronts) return [];
    const tc = s => String(s || "").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    return SF.fronts().filter(f => f.door && f.list !== "landmark" && (f.state === "open" || f.state === "closed")).map(f => {
        const row = (SF.debug && SF.debug.row && SF.debug.row(f)) || {}, nx = f.nx || 0, nz = f.nz || 0, n = Math.hypot(nx, nz) || 0;
        const ap = n ? { x: f.door.x + (nx / n) * 1.6, z: f.door.z + (nz / n) * 1.6 } : { x: f.door.x, z: f.door.z };
        const who = row.who && row.who.name ? String(row.who.name).replace(/^the /, "The ") : "the owner";
        return { id: "shop:" + f.id, shop: tc(f.name), who, ap, at: { x: f.door.x, z: f.door.z } };
    });
}
const callDef = sh => { const r = ROLES[sh.role], c = sh.calls[sh.i]; return c ? r.calls.find(x => x.id === c.id) || null : null; };
/** Clock out / walk off / the shift ends → what was paid. why: "done" | "late" | "walked" | "town" | "chase" | "arrested" | "quit" | "fired" | "abroad" | "shabbos" */
export function endShift(why = "walked") {
    const s = S(), sh = s.shift;
    if (!sh) return 0;
    const r = ROLES[sh.role], rec = s.roles[sh.role];
    s.shift = null;
    K.tgt = null;
    hideBeacon("careers:call");
    clearChip();
    undress(sh);
    const total = sh.calls.length, done = sh.res.length;
    let paid = 0, extra = "", up = null, capped = false;
    if (rec && done > 0 && why !== "fired" && why !== "quit") {
        const q = why === "done" ? R.quality(sh.res, total) : done >= total ? R.quality(sh.res, total) : "off";
        const Lg = ledger(), before = Lg.by[sh.role] | 0;
        Lg.n++; Lg.by[sh.role] = before + 1;
        const p = payCareer(R.payFor(r, rec.rank, q, done, total), "careers:shift", true, R.roleMult(before));      // (the slow calls OR overtime — the thinner)
        paid = p.n; extra = p.extra; capped = p.capped;
        rec.sp += R.spFor(q);
        const nr = r.noRank ? null : R.nextRank(rec, now(), conn(sh.role));      // (noRank: the election moves the candidate, not points)
        if (nr) { rec.rank = nr; rec.rankAt = now(); up = nr; }
        log("paid", { role: sh.role, q, paid, sp: R.spFor(q), done, total });
        emit("stat", { id: "careersShifts", n: 1 });
        emit("earn:job", { kind: "career", id: sh.role, phase: "done", pay: paid });
    }
    dirty();
    log("shift", { role: sh.role, on: false, why });
    emit("careers:shift", { role: sh.role, on: false, why });
    if (why === "done" || (done > 0 && why !== "fired" && why !== "quit")) {
        const head = why === "done" ? `${r.icon} ${r.L.clockOut}` : `${r.icon} ${why === "late" ? "Time's up." : L.walked}`;
        H.toast(r.noPay ? `${head}${total > 1 ? ` ${done}/${total} ${r.L.unit || "calls"}` : ""}` : `${head}${total > 1 ? ` ${done}/${total} ${r.L.unit || "calls"} ·` : ""} +${paid} 💰 ${extra}${capped ? L.thin : ""}`, "gold", { key: "careers", prio: 3 });
    } else if (why && why !== "quit" && why !== "fired") H.toast(`${r.icon} Shift's off.`, "", { key: "careers", prio: 3 });
    if (up) promoted(sh.role, up);
    return paid;
}
/** A connection for rank 5 (plan §4.3): power rung ≥ 3 or a react favour. */
function conn(id) {
    try {
        // (a Kollege degree that stands in for it: kollege/data.js › PROGRAMMES.<p>.grant { role, conn })
        const sc = S().school;
        for (const P of Object.values(PROGRAMMES)) if (P.grant && P.grant.conn && P.grant.role === id && sc && sc.certs && sc.certs[P.id]) return true;
        if (ctx.power && ctx.power.standing) { const st = ctx.power.standing(); if (st && st.rung >= 3) return true; }
        if (ctx.react && ctx.react.favours && ctx.react.favours().length) return true;
    } catch (e) { /* */ }
    return !!K.force.conn;
}
/** Service points outside a shift (the farmer's harvest): the rank moves when its thresholds are met. → the new rank | null */
export function addSp(id, sp) {
    const rec = S().roles[id];
    if (!rec || !(sp > 0)) return null;
    rec.sp += sp;
    const nr = R.nextRank(rec, now(), conn(id));
    if (nr) { rec.rank = nr; rec.rankAt = now(); }
    dirty();
    if (nr) promoted(id, nr);
    return nr;
}
/** 📅 An envelope to hurry the review board (REVIEW; the bent risk): → "ok" | "caught" | "poor" | "none". `pay(n)` takes
 *  the fee from her wallet (the desk's rt.pay). Found out = no promotion, the fine, REVIEW.strikes. */
export function hurryReview(id, pay, roll = Math.random()) {
    const rec = S().roles[id];
    if (!rec || !R.reviewWait(rec, now())) return "none";
    if (!pay(REVIEW.fee)) return "poor";
    const s = S(), day = Math.floor(now() / DAY), { count, risk } = R.bentRisk(REVIEW, s.n.bentReview | 0, s.n.bentReviewD | 0, day);
    s.n.bentReview = count; s.n.bentReviewD = day;
    const caught = K.force.review != null ? !!K.force.review : roll < risk;
    log("review", { role: id, risk, caught });
    if (caught) {
        const lost = Math.min(wallet.coins, REVIEW.fine);
        if (lost > 0) wallet.spend(lost);
        s.n.bentReview = 0;
        strike(id, REVIEW.strikes, "review");
        dirty();
        return "caught";
    }
    rec.rankAt = now() - RANKS[rec.rank].days * DAY;
    const nr = R.nextRank(rec, now(), conn(id));
    if (nr) { rec.rank = nr; rec.rankAt = now(); }
    dirty();
    if (nr) promoted(id, nr);
    return "ok";
}
/** The rank-up scene: the role's person says it (a moment in the place, not a toast) + a sticker stat. */
function promoted(id, rank) {
    const r = ROLES[id];
    emit("careers:role", { role: id, rank, how: "promoted" });
    emit("stat", { id: "careersRank" + rank, n: 1 });
    log("promoted", { role: id, rank });
    const line = sideLine(id, "promoted")(rank);
    if (line && !K.quiet) setTimeout(() => { say(`${r.icon} ${r.home.who}`, line, { noPerson: true }).catch(() => {}); }, 0);
}

// ── a call (picked lines through core/dialog.js; the one at the door decides "well" / "okay" / "bad") ──
const shuffled = (n, seed) => { const a = [...Array(n).keys()], d = R.rng(seed); for (let i = n - 1; i > 0; i--) { const j = Math.floor(d() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Run the call she just reached. → the result ("well" | "okay" | "bad") | null (she said "Not now"). */
export async function runCall() {
    const sh = S().shift;
    const c = sh && sh.calls[sh.i], def = sh && callDef(sh);
    if (!c || !def || K.busy) return null;
    K.busy = true;
    const r = ROLES[sh.role], t = target() || {};
    const fill = s => String(s).replace(/\{fam\}/g, t.fam || "the neighbors").replace(/\{name\}/g, t.name || "Katz");
    try {
        if (sh.leg === 1 && def.then) {
            staged("picked", def, { q: "well", then: true }, 1);
            if (!K.quiet) await say(`${def.emoji} ${fill(def.then.who)}`, fill(def.then.ask), stageOpts());
            react(def.then.fact, def.id);
            staged("done", def, "well");
            return finishCall(sh, sh.q0 || "okay");
        }
        if (def.play && PLAYS[def.play] && !c.played) {
            const res = await PLAYS[def.play]({ sh, c, def, t, r });
            if (!res) { K.away = true; return null; }
            if (res.q) { react(res.fact, def.id); staged("done", def, res.q); return finishCall(sh, res.q); }
            c.played = 1; K.tgt = null; dirty();       // (restaged: she walks up to the scene where it now stands, and talks)
            return null;
        }
        const node = def.stances ? def.stances[c.stance] || Object.values(def.stances)[0] : def;
        const order = shuffled(node.opts.length, c.pick);
        const opts = order.map(k => node.opts[k].t).concat(["Not now"]);
        // (tests: a forced quality takes the honest pick of that quality first — a crooked one only when it's the only one)
        const forced = f => { const hit = k => node.opts[k].q === f || (f === "envelope" && node.opts[k].envelope) || (f === "bent" && node.opts[k].bent); const j = order.findIndex(k => hit(k) && (f === "bent" || f === "envelope" || !node.opts[k].bent)); return j >= 0 ? j : order.findIndex(hit); };
        const i = K.force.pick != null ? forced(K.force.pick)
            : await choose(`${def.emoji} ${fill(def.who)}`, fill(node.ask), opts, stageOpts());
        if (i == null || i < 0 || i >= order.length) { K.away = true; return null; }      // ("Not now": it asks again when she comes back)
        const o = node.opts[order[i]];
        K.lastDoor = t.door || t.shop || null;      // (careers:call names the door it was at — the election counts a household once)
        staged("picked", def, o, 0);
        if (!K.quiet) await say(`${def.emoji} ${fill(def.who)}`, fill(o.say), stageOpts());
        react(o.fact, def.id);
        street(o, c);
        if (o.story) emit("careers:story", { role: sh.role, story: o.story, q: o.q, call: def.id });
        if (!(def.then && sh.leg === 0)) staged("done", def, o.q);
        if (o.bent && BENT_HOOK.take) { if (await BENT_HOOK.take(sh, r, c, o)) return "fired"; }
        else if (o.envelope && envelope(sh, r, c)) return "fired";
        if (def.then && sh.leg === 0) { sh.leg = 1; sh.q0 = o.q; K.tgt = null; dirty(); return o.q; }
        return finishCall(sh, o.q);
    } finally { K.busy = false; }
}
/** An indoor shift's call is done (no radio, no beacon: the runner says what's next). */
const whose = (role, c, tgt) => { const d = callById(ROLES[role], c && c.id); return { id: c ? c.id : "", name: d ? d.name : "", place: (tgt && tgt.label) || "" }; };      // (what it was and at whose door: they may come and say how it went, connect/door.js)
export function pushResult(q) {
    const sh = S().shift;
    if (!sh) return;
    const w = whose(sh.role, sh.calls[sh.i], null);
    sh.res.push(q); sh.i++; sh.leg = 0;
    if (sh.i >= sh.calls.length) sh.back = true;
    dirty();
    log("call", { role: sh.role, q });
    emit("careers:call", { role: sh.role, q, n: sh.res.length, what: w });
}
function finishCall(sh, q) {
    const c = sh.calls[sh.i], w = whose(sh.role, c, K.tgt);
    sh.res.push(q); sh.i++; sh.leg = 0; sh.q0 = null; K.tgt = null;
    if (sh.i >= sh.calls.length) sh.back = true;
    dirty();
    log("call", { role: sh.role, q });
    emit("careers:call", { role: sh.role, q, n: sh.res.length, door: K.lastDoor || null, pick: c ? c.pick : 0, what: w });
    K.lastDoor = null;
    const r = ROLES[sh.role];
    if (!sh.back && r.radio && !K.quiet) H.toast(r.radio[sh.i % r.radio.length], "", { key: "careers:radio" });
    if (sh.back) H.toast(`${r.icon} That's all the calls. Back to the ${r.home.place} to clock out.`, "", { key: "careers:radio" });
    return q;
}
/** An outlaw's pick on the street (the family's round): the HEAT it adds (underworld's) and, for a heavy hand, the
 *  shopkeeper calling the cops (`risk`, seeded per call: a reload never re-rolls) → law's own warrant + chase. */
function street(o, c) {
    if (o.heat && ctx.underworld && ctx.underworld.addHeat) try { ctx.underworld.addHeat(o.heat, "careers"); } catch (e) { /* */ }
    if (!o.risk || !o.charge) return;
    const call = K.force.risk != null ? !!K.force.risk : R.rng((c.pick ^ 0x2545f491) >>> 0)() < o.risk;
    log("risk", { call, charge: o.charge });
    if (call && ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant([o.charge]); } catch (e) { /* */ }
}
const react = (f, id) => { if (f && ctx.react && ctx.react.did) try { ctx.react.did("careers:" + id, { [f[1]]: 1 }, [], f[0]); } catch (e) { /* */ } };
/** The envelope (plan §6.1): coins inside the cap; I.A.'s sting (1 in ENVELOPE.sting) = fired + BRIBERY on file. → fired? */
function envelope(sh, r, c) {
    const sting = K.force.sting != null ? !!K.force.sting : R.rng((c.pick ^ 0x5bd1e995) >>> 0)() < 1 / ENVELOPE.sting;
    if (sting) {
        log("sting", { role: sh.role });
        if (!K.quiet) say("🕵️ Internal Affairs", r.envelope.caught).catch(() => {});
        if (ctx.law && ctx.law.addWarrant) try { ctx.law.addWarrant([r.envelope.charge]); } catch (e) { /* */ }
        strike(sh.role, STRIKES.envelope, "envelope");
        return true;
    }
    const p = payCareer(ENVELOPE.coins, "careers:envelope");
    log("envelope", { role: sh.role, paid: p.n });
    if (p.n) H.toast(`✉️ +${p.n} 💰`, "", { key: "careers:env" });
    return false;
}

// ── the chip (one objective line) + the beacon + arriving ──
const fmtT = s => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
/** (`inside`: she's in a room, where the clock waits and nothing outdoors can be pointed at) */
function chipTick(sh, inside = false) {
    const def = ctx.states[ctx.state];
    if (!def || !def.hud) { clearChip(); return; }
    const r = ROLES[sh.role], t = aim(), p = inside ? null : herPos(), cd = callDef(sh);
    const here = inside && atHome(r) && (sh.back || (cd && cd.at === "home"));
    const far = t && p ? Math.hypot(t.x - p.x, t.z - p.z) : null;
    const what = sh.back ? "Clock out" : cd ? `${cd.emoji} ${sh.leg === 1 && cd.then ? "Walk him home" : cd.name}` : "";
    const txt = `${r.icon} ${what} <span class="ok">${sh.res.length}/${sh.calls.length}</span> ·&nbsp;${fmtT(sh.t)}<small>${here ? (sh.back ? "at the desk" : "right here") : inside ? "outside" : t ? `${t.label}${far != null ? ` · ${far > 25 ? Math.round(far) + " m" : "here!"}` : ""}` : ""}</small>`;
    if (!K.chip) { K.chip = document.createElement("div"); K.chip.className = "earn-chip day-chip careers-chip"; H.hudSlot("left").appendChild(K.chip); K.chipText = "";
        H.objective(K.chip, { prio: H.OBJ.timed, id: "careers", icon: r.icon, badge: ".ok", at: () => (ctx.state === "interior" ? null : beaconAt("careers:call")) }); }
    if (txt !== K.chipText) { K.chipText = txt; K.chip.innerHTML = txt; }
}
// (cut short in the middle of an indoor shift, she stayed "on shift" for good: the rule below ends one that's found outside its room. "court": the hearing is its own state, the room is left for it)
on("interior:leave", () => { if (K.indoor === true) K.indoor = false; });
on("run:start", () => { K.indoor = false; });
function clearChip() { if (K.chip) { K.chip.remove(); K.chip = null; K.chipText = ""; } }

hook("hud", dt => {
    const s = S();
    if (s.restore) restoreSoon();
    const sh = s.shift;
    if (!sh) return;
    if (!roleLive(sh.role) || !s.roles[sh.role]) { endShift(null); return; }
    // (an indoor shift lives inside its room's runner: one found outside it — a reload — ends, paid for what was done)
    if (ROLES[sh.role].indoor) { if (!K.indoor) endShift(sh.back ? "done" : "walked"); return; }
    if (now() - (sh.at || 0) > 12 * 3600000 && !K.busy) return void endShift(sh.back ? "done" : "walked");      // (she left the game in the middle of it: yesterday's shift isn't waiting for her tonight)
    const st = ctx.state, playing = st === "footRun" || st === "playing";
    if (st === "title") { clearChip(); return; }                 // (between runs: the shift waits in the save)
    if (abroad()) return void endShift("abroad");
    if (shabbosNow()) return void endShift("shabbos");
    if (st === "interior") { chipTick(sh, true); return; }          // (a room: the clock waits, but what she's on stays on the screen)
    if (!playing) { clearChip(); return; }                        // (a cutscene: the clock waits)
    if (chasing()) {
        if (ROLES[sh.role].outlaw) { if (!K.quiet && ROLES[sh.role].L.caught) H.toast(`${ROLES[sh.role].icon} ${ROLES[sh.role].L.caught}`, "", { key: "careers", prio: 3 }); endShift("chase"); return; }
        strike(sh.role, STRIKES.seen, "seen"); if (S().shift) endShift("chase"); return;
    }
    if (!inTown() || (sh.town && townId() !== sh.town)) { K.out += dt; if (K.out > 2) { K.out = 0; endShift("town"); } return; }
    K.out = 0;
    const def = ctx.states[st];
    if (def && def.hud && !ctx.dialogOpen && !K.busy) { sh.t -= dt; if (Math.floor(sh.t) % 5 === 0) dirty(); }
    if (sh.t <= 0) return void endShift(sh.back ? "done" : "late");
    const t = aim();
    chipTick(sh);
    const p = herPos();
    // (the beacon brings her to the block; once the caller is in sight it gets out of the picture)
    if (t && (t.home || !p || !STAGE.who || !STAGE.who() || Math.hypot(t.x - p.x, t.z - p.z) > 9)) beacon("careers:call", t.x, t.z, ROLES[sh.role].color || "#FFA000", 1.2, 18);
    else hideBeacon("careers:call");
    if (!t || !p || !onFoot() || K.busy || ctx.dialogOpen) return;
    const reach = t.home ? 6 : t.reach || CALL.reach, d = Math.hypot(t.x - p.x, t.z - p.z);
    if (K.away) { if (d > reach + 1.5) K.away = false; return; }
    if (d > reach) return;
    if (t.home) return void endShift("done");
    if (t.inside) return;                                         // (played inside the building: its room runs it)
    let hold = false;
    try { hold = !!(STAGE.wait && STAGE.wait()); } catch (e) { hold = false; }
    if (hold && (K.hold = (K.hold || 0) + dt) < 1.5) return;
    K.hold = 0;
    runCall().catch(e => console.error("[careers] call", e));
});
// walking into her role's own building with every call done = clocking out there
on("interior:enter", e => {
    const sh = S().shift;
    const hm = sh && ROLES[sh.role].home;
    if (sh && sh.back && e && e.id === hm.room && (!hm.when || hm.when())) endShift("done");
});

// ── the law (plan §4.5): arrested in a public role = suspended; a conviction for a heavy charge = a strike ──
on("law:arrest", () => {
    if (!live()) return;
    const s = S();
    if (s.shift) endShift("arrested");
    for (const [id, rec] of Object.entries(s.roles)) if (ROLES[id] && ROLES[id].public) {
        R.suspend(rec, now()); log("suspended", { role: id }); emit("careers:role", { role: id, rank: rec.rank, how: "suspended" });
    }
    dirty();
});
on("law:verdict", e => {
    if (!live() || !e || e.verdict === "dismissed") return;
    const s = S();
    s.conv = now(); dirty();
    let w = 0;
    for (const c of e.charges || []) { try { w = Math.max(w, chargeWeight(c) || 0); } catch (err) { /* */ } }
    // (an outlaw role — the family — keeps her: she "didn't talk"; every other role takes the strike)
    if (w >= STRIKES.heavy) for (const id of Object.keys(s.roles)) if (!(ROLES[id] && ROLES[id].outlaw)) strike(id, STRIKES.convicted, "convicted");
});

// ── what careers tells others (plan §5) ──
const townName = id => (id ? id.charAt(0).toUpperCase() + id.slice(1) : "");
export function roles() {
    const s = S();
    if (!anyLive()) return [];
    return Object.entries(s.roles).filter(([id]) => roleLive(id)).map(([id, rec]) => {
        const r = ROLES[id], nm = rankName(id, rec);
        return { id, role: r.name, rank: rec.rank, rankName: nm, title: nm, side: sideOf(id, rec) || undefined, where: r.home.name || `${townName(rec.town)} ${r.home.place}`.trim(), since: rec.since, onShift: !!(s.shift && s.shift.role === id) };
    });
}
export function line(id) {
    const x = roles().find(r => r.id === id);
    if (!x) return "";
    return `${x.rankName} at ${ROLES[id].home.name ? "" : "the "}${x.where} since ${HEB_MONTH[new Date(x.since).getMonth()]}`;
}
export const has = id => roleLive(id) && !!S().roles[id];
export const rank = id => (roleLive(id) && S().roles[id] ? S().roles[id].rank : 0);
export const onShift = () => (live() && S().shift ? S().shift.role : null);
export function title() {
    if (!anyLive()) return null;
    let best = null;
    for (const [id, rec] of Object.entries(S().roles)) { const r = ROLES[id]; if (!r || !roleLive(id)) continue; if (!best || rec.rank > best.rank) best = { rank: rec.rank, t: r.ranks[rec.rank - 1].title }; }
    return best ? `${best.t ? best.t + " " : ""}Lulu` : null;
}
export const office = () => (live() ? R.office(S(), PUBLIC, OFFICE) : 0);
export function nextShift() {
    if (!live() || S().shift) return null;
    for (const id of Object.keys(S().roles)) {
        if (!roleLive(id) || !ROLES[id].shift) continue;
        const b = R.canShift(S(), id, now(), Object.assign(env(), { town: true, chase: false, busy: false }), ledger());
        if (!b) { const r = ROLES[id]; return { role: id, place: r.home.spot, at: "now", icon: r.icon }; }
    }
    return null;
}
/** Full-pay shifts left today in `id` (past them a shift pays less — never a stop, except PAYROLL.twice roles). */
export const left = id => Math.max(0, PER_ROLE_DAY - ((ledger().by[id]) | 0));
export const paidToday = () => ledger().coins | 0;
export { DAY, RANKS, isCur };

// ── what an app on her Kumquat may read (apps.js: the "Your work" rows). Plain copies; empty when off. Never a player. ──
const placeId = (town, r) => (town ? `${town}:${r.home.spot}` : null);
export function appShift() {
    if (!live()) return null;
    const sh = S().shift;
    if (!sh || !ROLES[sh.role]) return null;
    const r = ROLES[sh.role];
    return { role: sh.role, place: placeId(sh.town || townId(), r), calls: sh.calls.length, done: sh.res.length, endsIn: Math.max(0, Math.round(sh.t)) };
}
export function appCalls() {
    if (!live()) return [];
    const sh = S().shift;
    if (!sh || !ROLES[sh.role]) return [];
    const r = ROLES[sh.role], t = sh.back ? null : target(), me = herPos();
    return sh.calls.map((c, i) => {
        const d = callById(r, c.id) || {};
        const here = i === sh.i && !sh.back;
        const far = here && t && me ? Math.round(Math.hypot(t.x - me.x, t.z - me.z)) : null;
        return { id: `${sh.role}:${i + 1}`, kind: c.id, name: String(d.name || c.id), done: i < sh.res.length, now: here, far, place: null };
    });
}
export function appLedger() {
    if (!anyLive()) return { shifts: 0, paid: 0, cap: CAREER_DAY, capLeft: CAREER_DAY };
    const L = ledger(), paid = L.coins | 0, w = Math.max(L.w | 0, paid);
    return { shifts: L.n | 0, paid, cap: CAREER_DAY, capLeft: Math.max(0, CAREER_DAY - w) };      // (capLeft: full pay left today; overtime pays thin past it)
}
export function appRoles() {
    const s = S(), t = now();
    return roles().map(x => ({ role: x.id, name: x.role, rank: x.rank, rankName: x.rankName, place: placeId(s.roles[x.id].town, ROLES[x.id]), days: Math.max(0, Math.floor((t - (x.since || t)) / 864e5)), onShift: x.onShift }));
}
