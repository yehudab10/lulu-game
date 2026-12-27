// features/careers/rules.js — the PURE rules of 💼 CAREERS (plan §4, §8.1): ranks + SP, a shift's plan from its seed,
// its quality + pay, the real day's career cap, strikes, quitting / coming back, holding more than one, and the five
// fairness rules as canAct(). No ctx, no three, no clock of its own (every function takes `now`): Node tests it
// (scripts/tests3d/careersrules.js) with 20,000 random actions.
import { cleanFarm } from "./farming.js";
import { cleanSchool } from "./kollege/rules.js";
import { cleanCivic } from "./vote.js";
import { cleanTurf } from "./turf.js";
import { slope, thin } from "../earn/data.js";
import { DAY, CAREER_DAY, PER_ROLE_DAY, PAYROLL, SP, RANKS, STRIKES, SUSPEND_DAYS, COMEBACK_DAYS, MAX_ROLES, OFFICES, CONFLICTS, FAIR } from "./data.js";

export const dayKeyOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const days = ms => Math.floor(ms / DAY);

/** A fresh save (f.careers). */
export function fresh() { return { v: 1, roles: {}, exams: {}, tries: {}, shift: null, pl: "off", showTitle: false, past: {}, conv: 0, n: {}, farm: cleanFarm(null), school: cleanSchool(null), civic: cleanCivic(null) }; }
/** A save from disk, made safe: a missing or broken key = no roles (plan §4.7). */
export function clean(raw) {
    const S = fresh();
    if (!raw || typeof raw !== "object" || raw.v !== 1) return S;
    const num = (x, d = 0) => (typeof x === "number" && isFinite(x) ? x : d);
    for (const [id, r] of Object.entries(raw.roles || {})) {
        if (!r || typeof r !== "object") continue;
        S.roles[id] = { rank: Math.max(1, Math.min(5, num(r.rank, 1) | 0)), sp: Math.max(0, num(r.sp)), since: num(r.since), rankAt: num(r.rankAt),
            strikes: Array.isArray(r.strikes) ? r.strikes.filter(s => Array.isArray(s) && s.length === 2).map(s => [num(s[0]), num(s[1])]) : [],
            susp: num(r.susp), branch: typeof r.branch === "string" ? r.branch : "" };
        if (num(r.branchAt)) S.roles[id].branchAt = num(r.branchAt);      // (when she last picked a side: the lawyer's DA branch, a week between switches)
    }
    for (const [id, p] of Object.entries(raw.past || {})) if (p && typeof p === "object") S.past[id] = { rank: Math.max(1, Math.min(5, num(p.rank, 1) | 0)), quitAt: num(p.quitAt), firedAt: num(p.firedAt) };
    for (const [id, t] of Object.entries(raw.exams || {})) if (t && typeof t === "object") S.exams[id] = { at: num(t.at), ready: num(t.ready) };
    for (const [id, t] of Object.entries(raw.tries || {})) if (typeof t === "string") S.tries[id] = t;
    if (raw.shift && typeof raw.shift === "object" && typeof raw.shift.role === "string" && S.roles[raw.shift.role]) S.shift = raw.shift;
    S.pl = ["off", "friends", "all"].includes(raw.pl) ? raw.pl : "off";
    // (⚖️ stage 5 — plaw.js: a change waiting its 10 minutes, her ledger of who acted on her today, the official's SP day,
    //  the 🚩 rows of the last day: { aid, name, kind, at })
    if (["off", "friends", "all"].includes(raw.plNext) && num(raw.plAt)) { S.plNext = raw.plNext; S.plAt = num(raw.plAt); }
    if (raw.plLed && typeof raw.plLed === "object" && typeof raw.plLed.day === "string") S.plLed = { day: raw.plLed.day.slice(0, 12), by: Array.isArray(raw.plLed.by) ? raw.plLed.by.filter(x => typeof x === "string").map(x => x.slice(0, 40)).slice(-20) : [] };
    if (typeof raw.plSp === "string") S.plSp = raw.plSp.slice(0, 12);
    if (Array.isArray(raw.plRep)) S.plRep = raw.plRep.filter(r => r && /^[A-Z2-7]{12}$/.test(r.aid) && typeof r.name === "string").map(r => ({ aid: r.aid, name: r.name.slice(0, 40), kind: ["arrest", "prosecute", "judge"].includes(r.kind) ? r.kind : "arrest", at: num(r.at), done: !!r.done })).slice(-6);
    S.showTitle = !!raw.showTitle;
    S.conv = num(raw.conv);
    // (small counters a later role asks about: n.lawWins = her cases dismissed, for the bench)
    for (const [k, v] of Object.entries(raw.n || {})) if (/^[a-zA-Z]{1,16}$/.test(k)) S.n[k] = Math.max(0, Math.min(1e6, num(v) | 0));
    S.farm = cleanFarm(raw.farm);
    S.school = cleanSchool(raw.school);
    // (the advisor's picks: the ribbon — advisor.js — and what exists in her towns since — advtown.js)
    if (raw.adv && typeof raw.adv === "object" && typeof raw.adv.town === "string" && typeof raw.adv.what === "string") S.adv = { town: raw.adv.town.slice(0, 16), what: raw.adv.what.slice(0, 80), at: num(raw.adv.at), used: !!raw.adv.used };
    if (raw.advx && typeof raw.advx === "object") {
        const x = { holes: {}, signs: {} };
        for (const [t, h] of Object.entries(raw.advx.holes || {})) if (/^[a-z]{1,16}$/.test(t) && h && typeof h === "object") x.holes[t] = { id: typeof h.id === "string" ? h.id.slice(0, 16) : "", at: num(h.at), fix: num(h.fix), done: typeof h.done === "string" ? h.done.slice(0, 80) : "" };
        for (const [t, l] of Object.entries(raw.advx.signs || {})) if (/^[a-z]{1,16}$/.test(t) && typeof l === "string") x.signs[t] = l.slice(0, 48);
        S.advx = x;
    }
    S.civic = cleanCivic(raw.civic);
    if (raw.turf) S.turf = cleanTurf(raw.turf);          // (🕴️ stage 6: her blocks — turf.js)          // (🗳️ stage 4: her town's election + her term as mayor — vote.js)
    grandfather(S);
    return S;
}

/** Roadmap 69: the nurse's job asks for the Kollege's nursing programme, the lawyer's for Night Law (2026-12-18). Anyone who was ALREADY a nurse, had been one, or
 *  had already passed the hospital's test (her licence on its way) is a graduate: no fee, no ceremony owed, nothing lost. */
export function grandfather(S) {
    if ((S.roles.nurse || S.past.nurse || S.exams.triage) && S.school && !S.school.certs.nursing) S.school.certs.nursing = (S.roles.nurse && S.roles.nurse.since) || (S.exams.triage && S.exams.triage.at) || 1;
    // a lawyer from before Night Law was required: the desk keeps her (school.grand), but the degree itself — the +30, the
    // bench's Partner road — is still hers to earn at the Kollege, as it was
    if ((S.roles.lawyer || S.past.lawyer || S.exams.bar) && S.school && !S.school.certs.nightLaw && !S.school.grand.nightLaw) S.school.grand.nightLaw = (S.roles.lawyer && S.roles.lawyer.since) || (S.exams.bar && S.exams.bar.at) || 1;
    return S;
}

// ── a seeded dice (a reload never re-rolls a shift) ──
export function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** A shift's plan from its seed: { secs, calls: [{ id, stance?, pick }] } — the same seed, the same shift. */
export function planShift(role, rank, seed) {
    const R = rng(seed), [m0, m1] = role.shift.mins, [c0, c1] = role.shift.calls;
    const secs = Math.round((m0 + R() * (m1 - m0)) * 60);
    const n = c0 + Math.floor(R() * (c1 - c0 + 1));
    const pool = role.calls.filter(c => (c.min || 1) <= rank && (c.max || 9) >= rank);      // (`max`: a call only up to a rank — the petition before she's on the ballot)
    const calls = [];
    let last = null;
    for (let i = 0; i < n; i++) {
        const cand = pool.filter(c => c.id !== last);
        const c = (cand.length ? cand : pool)[Math.floor(R() * (cand.length ? cand : pool).length)];
        const call = { id: c.id, pick: Math.floor(R() * 1e6) };
        if (c.stances) { const ks = Object.keys(c.stances); call.stance = ks[Math.floor(R() * ks.length)]; }
        calls.push(call); last = c.id;
    }
    return { secs, calls };
}

// ── a shift's result ──
/** The shift's quality from its calls' results ("well" | "okay" | "bad"), all of them done or not. */
export function quality(results, total) {
    if (!results.length || results.length < total) return "off";
    const well = results.filter(q => q === "well").length;
    return well * 3 >= total * 2 ? "well" : "okay";
}
/** Coins the shift earned BEFORE the cap: the rank's band — well = the top, okay = the middle, walked off = the bottom ×
 *  the share of calls done (never a penalty; nothing done = 0). */
export function payFor(role, rank, q, done = 0, total = 1) {
    const [lo, hi] = role.pay[Math.max(0, Math.min(role.pay.length - 1, rank - 1))];
    if (q === "well") return hi;
    if (q === "okay") return Math.round((lo + hi) / 2);
    return total > 0 ? Math.round(lo * Math.max(0, Math.min(1, done / total))) : 0;
}
/** What x coins of a day's work pay in total: in full up to `full`, then earn's gentle slope (PAYROLL) — never decreasing. */
export const payroll = (x, full = CAREER_DAY) => slope(x, full, PAYROLL.unit, PAYROLL.keep, PAYROLL.floor);
/** What `want` coins of work pay now, after `workToday` coins of work today, at most × `mult` (the slow calls): the thinner of
 *  the two, never both (golden rule 5 by economics; golden rule 14 › More never makes less — work past `full` always adds). */
export function capPay(want, workToday, full = CAREER_DAY, mult = 1) {
    const done = Math.max(0, workToday | 0), w = Math.max(0, want | 0);
    if (!w) return 0;
    const r = (payroll(done + w, full) - payroll(done, full)) / w;
    return Math.max(1, Math.round(w * Math.min(r, mult)));
}
/** The pay multiplier of a role's next shift when `n` of them are already done today: 1 up to PER_ROLE_DAY, then the slow
 *  calls (earn's thin: × PAYROLL.role a shift past it, down to PAYROLL.roleFloor). */
export const roleMult = n => thin(n, PER_ROLE_DAY, PAYROLL.roleFloor, PAYROLL.role);
/** SP for a shift's quality. */
export const spFor = q => SP[q === "well" ? "well" : q === "okay" ? "okay" : "off"];

// ── ranks ──
/** The rank she may move up to now (or null): its SP, the real days in the rank below, a connection when the rank needs one. */
export function nextRank(rec, now, conn = false) {
    if (!rec || rec.rank >= RANKS.length) return null;
    const T = RANKS[rec.rank];
    if (rec.sp < T.sp) return null;
    if (T.days && Math.abs(now - (rec.rankAt || 0)) < T.days * DAY) return null;      // (abs, here and below: a moment that lies ahead — the phone's clock was put back — is over, not a wait of months)
    if (T.conn && !conn) return null;
    return rec.rank + 1;
}

/** Real days she still waits for the review board (her points are there; only RANKS.days stands between) — 0 = none. */
export function reviewWait(rec, now) {
    if (!rec || rec.rank >= RANKS.length) return 0;
    const T = RANKS[rec.rank];
    if (rec.sp < T.sp || !T.days) return 0;
    const left = T.days * DAY - Math.abs(now - (rec.rankAt || 0));
    return left > 0 ? Math.ceil(left / DAY) : 0;
}

// ── strikes, suspension, fired ──
export const strikesNow = (rec, now) => (rec && rec.strikes || []).filter(([at]) => Math.abs(now - at) < STRIKES.fade * DAY).reduce((s, [, n]) => s + n, 0);
/** A strike of `n` → true when that makes 3 (fired). */
export function addStrike(rec, n, now) { rec.strikes = (rec.strikes || []).filter(([at]) => Math.abs(now - at) < STRIKES.fade * DAY); rec.strikes.push([now, n]); return strikesNow(rec, now) >= STRIKES.fired; }
export const suspendedDays = (rec, now) => (rec && rec.susp > now && rec.susp <= now + (SUSPEND_DAYS + 1) * DAY ? Math.ceil((rec.susp - now) / DAY) : 0);
export const suspend = (rec, now) => { rec.susp = now + SUSPEND_DAYS * DAY; };

// ── joining, quitting ──
/** Why she can't take role `id` now (a key + a number), or null. */
export function canJoin(S, id, now) {
    if (S.roles[id]) return { why: "held" };
    const p = S.past[id];
    if (p && p.firedAt && Math.abs(now - p.firedAt) < STRIKES.wait * DAY) return { why: "fired", n: Math.ceil((p.firedAt + STRIKES.wait * DAY - now) / DAY) };
    const held = Object.keys(S.roles);
    if (held.length >= MAX_ROLES) return { why: "max" };
    if (OFFICES.includes(id) && held.some(h => OFFICES.includes(h))) return { why: "office" };
    for (const [a, b] of CONFLICTS) if ((a === id && held.includes(b)) || (b === id && held.includes(a))) return { why: "conflict", a: id, b: a === id ? b : a };
    return null;
}
/** The rank she starts at: back within COMEBACK_DAYS of quitting = one lower than she left at; else 1; fired = 1. */
export function joinRank(S, id, now) {
    const p = S.past[id];
    if (!p || p.firedAt || !p.quitAt || now - p.quitAt > COMEBACK_DAYS * DAY) return 1;
    return Math.max(1, (p.rank | 0) - 1);
}
export function join(S, id, now) {
    const r = joinRank(S, id, now);
    S.roles[id] = { rank: r, sp: RANKS[r - 1].sp, since: now, rankAt: now, strikes: [], susp: 0, branch: "" };
    delete S.past[id];
    return S.roles[id];
}
export function quit(S, id, now, fired = false) {
    const rec = S.roles[id];
    if (!rec) return false;
    S.past[id] = fired ? { rank: 1, quitAt: now, firedAt: now } : { rank: rec.rank, quitAt: now, firedAt: 0 };
    delete S.roles[id];
    if (S.shift && S.shift.role === id) S.shift = null;
    return true;
}

// ── a shift may start? ──
/** env: { shabbos, abroad, chase, town, party, busy, dina } · L: the real day's ledger { by: { role: n } }. → a reason key | null */
export function canShift(S, id, now, env, L) {
    const rec = S.roles[id];
    if (!rec) return "none";
    if (env.dina) return "off";
    if (S.shift) return "already";
    if (suspendedDays(rec, now)) return "suspended";
    if (env.abroad) return "abroad";
    if (env.shabbos) return "shabbos";
    if (env.party) return "party";
    if (env.chase) return "chase";
    if (env.busy) return "busy";
    if (!env.town) return "town";
    if (PAYROLL.twice.includes(id) && ((L && L.by && L.by[id]) | 0) >= PER_ROLE_DAY) return "twoShifts";      // (other roles: a third shift pays less — roleMult)
    return null;
}

/** Exams: one try a real day. */
export const triedToday = (S, id, now) => S.tries[id] === dayKeyOf(now);

/** office() weight 0–15 (plan §5): mayor 15 · judge 12 · a rank-5 role 8 · a rank-3+ public role 5. */
export function office(S, PUBLIC, W) {
    let w = 0;
    for (const [id, r] of Object.entries(S.roles)) {
        if (id === "mayor") w = Math.max(w, W.mayor);
        else if (id === "judge") w = Math.max(w, W.judge);
        if (r.rank >= 5) w = Math.max(w, W.top);
        else if (r.rank >= 3 && PUBLIC.includes(id)) w = Math.max(w, W.publicHigh);
    }
    return Math.min(15, w);
}

// ── ⚖️ the five fairness rules (plan §8.1) — what one player may do to another ──
export const CLASS = { look: "look", call: "help", defend: "help", discharge: "help", express: "help", arrest: "heavy", prosecute: "heavy", judge: "heavy" };
/**
 * canAct(actor, target, action) → null (allowed) | a reason.
 *  actor:  { onShift, role, heavyToday (n), didToday: [target ids], reported: [ids], arrested: [ids], paused }
 *  target: { id, online, pl: "off"|"friends"|"all", friend, blocked, stars (★ the game gave), accepts, picked,
 *            region, shabbos, partyActivity, home, abroad }
 */
export function canAct(actor, target, action) {
    const cls = CLASS[action];
    if (!cls) return "unknown";
    if (!actor || !target) return "nobody";
    if (target.blocked) return "blocked";                          // (blocks stop everything, both ways)
    if (cls === "look") return null;
    if (!target.online) return "offline";                          // rule 3
    if (actor.paused) return "paused";                             // rule 5 (reports pause powers over players)
    if (cls === "help") return target.accepts ? null : "ask";      // help: the player asks or accepts; no setting
    if (!actor.onShift) return "offShift";
    if (target.region && target.region !== "us") return "abroad";
    if (target.abroad || target.shabbos || target.partyActivity || target.home) return "place";
    if (target.pl === "off" || !target.pl) return "setting";       // rule 1
    if (target.pl === "friends" && !target.friend) return "setting";
    if (!(target.stars >= 1)) return "noStar";                     // only for something the GAME saw
    if ((actor.didToday || []).includes(target.id)) return "again"; // rule 4
    if ((actor.heavyToday | 0) >= FAIR.heavyPerDay) return "limit";
    if ((actor.reported || []).includes(target.id) || (actor.arrested || []).includes(target.id) && action !== "arrest") return "recuse";
    if (action === "judge" && target.friend && !target.picked) return "recuse";
    return null;
}
/** Rule 5: nothing done to another player pays coins. */
export const paysCoins = target => !(target && target.player);

// ── 💼 corruption per role (bent.js; numbers in data.js › BENT) ──
/** A take now, given what's still counted: → { count (with this take), risk (that THIS take is found out) }. */
export function bentRisk(B, count, lastDay, day) {
    const kept = Math.max(0, (count | 0) - Math.floor(Math.max(0, day - (lastDay | 0)) / B.decay));
    return { count: kept + 1, risk: Math.min(B.cap, B.risk + B.grow * kept) };
}
/** What being found out costs on top of the take (before the wallet's floor): every counted take back + the fine. */
export const bentCost = (B, count) => B.fine + B.coins * count;
