// features/careers/vote.js — 🗳️ THE ELECTION'S RULES (roadmap 64 stage 4; plan 3d/docs/next/ci-careers.md §6.7, §11).
// PURE: no ctx, no three, no clock of its own (every function takes the date / `now` it needs). The game imports it
// (election.js, mayoroffice.js, civic.js) AND the relay does (server/civic.mjs), so the NPC half of a vote, the term's
// calendar and the 50/50 tally are the SAME code on both sides: one result for everyone. Node tests it:
// scripts/tests3d/careersmayorrules.js (+ server/test-civic.mjs).
//
//   THE TERM = 14 real days on the world date, starting on a Sunday (TERM.epoch): filing days 1–4 · the campaign 5–11 ·
//   the vote on day 12, 08:00–20:00 · the result at 20:00 · days 13–14 the winner waits · she serves the NEXT term.
//   A day that is Shabbos / Yom Tov never opens or closes anything: `holy(dayIndex)` (the caller's calendar) moves the
//   filing deadline to the next ordinary day and the vote EARLIER (day 12 is a Thursday: the next weekday is a Friday,
//   whose evening is already Shabbos).
//   THE NPC VOTERS = a pure, seeded formula: each candidate's APPEAL (the base · campaign effort · standing · what the
//   town's City Hall crowd knows about her · endorsements · scandals) → a share. Players' votes are the other half,
//   shrunk while fewer than TALLY.full players voted (1 voter = 1/40 of the result). Ties → the earlier filer.
//   Nothing here pays or charges: the fee is a number the caller spends (a sink, never refunded).
import { checkText } from "../accounts/rules.js";
import { cleanBudget, cleanLevers } from "./policy.js";

export const DAY = 86400000;
/** The term's calendar. epoch = a Sunday (2026-01-04): term 0 starts there; every term is `days` long. */
export const TERM = { days: 14, epoch: Date.UTC(2026, 0, 4), filing: [1, 4], campaign: [5, 11], vote: 12, open: 8, close: 20, limit: 2 };
/** Filing (plan §6.7): the fee (a sink) · signatures from the town's households · played days · power's rung · days since a
 *  conviction · the most candidates a town a term. (sigs: the plan's 50 is the WORLD's ballot — the relay's; her own town's
 *  ballot, without the server, asks SIGS_LOCAL: one player knocking on doors in four days, not a chore.) */
export const FILE = { fee: 1000, sigs: 50, sigsLocal: 16, days: 21, rung: 2, convicted: 7, max: 6, voterDays: 7, voterPlayed: 3 };
/** Campaign spending: sinks only, capped a term. */
export const SPEND = { poster: 50, rally: 200, cap: 1500 };
/** The NPC voters' formula (every weight here; the appeal is never below 1). */
export const APPEAL = {
    base: { incumbent: 34, npc: 26, player: 18 },
    effort: { sig: 0.25, canvass: 2.2, poster: 1.5, rally: 10, debate: 14, cap: 46 },
    rung: 3,                   // × power's rung (0–5)
    facts: { trusted: 3, generous: 2, crooked: -3, wild: -1.5, feared: -1, cap: 12 },
    endorse: 5, against: -3,
    scandal: -15,
    noise: 0.12,               // ± this share of a weight, seeded by the term (the same for everyone)
};
/** The tally (plan §6.7 3.): players' half is `half` of the result once `full` players voted; fewer → × n / full. */
export const TALLY = { half: 0.5, full: 20 };
/** Recall (plan §6.7): ≥ share of that term's player voters AND ≥ min signers → a snap election. */
export const RECALL = { share: 0.6, min: 10 };
/** The mayor's stipend (plan §6.7): `coins` a real week, paid once a week when she did ≥ `duties` (a decree + one more). */
export const STIPEND = { coins: 400, duties: 2 };

// ── the calendar ──
/** A world date → its day number since 1970 (the date's own LOCAL fields: ctx.worldDate() reads New York's). */
export function dayIndex(d) {
    if (typeof d === "number") return Math.floor(d);
    const y = d.getFullYear(), m = d.getMonth(), dd = d.getDate();
    return Math.floor(Date.UTC(y, m, dd) / DAY);
}
const EPOCH_DAY = Math.floor(TERM.epoch / DAY);
/** The term that starts on or before day `di` → its number (term 0 = the epoch's). */
export const termNo = di => Math.floor((di - EPOCH_DAY) / TERM.days);
/** The first day (day index) of term `t`. */
export const termStart = t => EPOCH_DAY + t * TERM.days;
/** A date key for a day index ("2026-12-20"). */
export function keyOf(di) { const d = new Date(di * DAY); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`; }

/** Shabbos or Yom Tov on day index `di` (the Hebrew calendar through Intl, the same table as features/seasons/calendar.js'
 *  YOMTOV): the game AND the relay pass this as `holy`, so both move the same days. No Intl → Shabbos only. */
const YOMTOV = { Tishri: [1, 2, 10, 15, 16, 22, 23], Nisan: [15, 16, 21, 22], Sivan: [6, 7] };
let HF = null;
export function holyDay(di) {
    const d = new Date(di * DAY + 12 * 3600000);
    if (d.getUTCDay() === 6) return true;
    try {
        if (!HF) HF = new Intl.DateTimeFormat("en-u-ca-hebrew", { timeZone: "UTC", month: "long", day: "numeric" });
        let m = "", n = 0;
        for (const x of HF.formatToParts(d)) { if (x.type === "month") m = x.value; else if (x.type === "day") n = +x.value; }
        return !!(YOMTOV[m] && YOMTOV[m].includes(n));
    } catch (e) { return false; }
}
/** The days that move (holy = (dayIndex) → bool, the caller's Shabbos / Yom Tov). → { fileEnd, vote } as term days 1–14. */
export function moved(t, holy = null) {
    const h = d => (holy ? !!holy(termStart(t) + d - 1) : false);
    let fileEnd = TERM.filing[1];
    while (fileEnd < TERM.campaign[1] - 1 && h(fileEnd)) fileEnd++;
    let vote = TERM.vote;
    for (const d of [TERM.vote, TERM.vote - 1, TERM.vote - 2]) if (!h(d)) { vote = d; break; }
    return { fileEnd, vote };
}
/**
 * Where a world date stands in its term → { term, day (1–14), hour, stage, fileEnd, vote, start (day index), next (the
 * term she'd serve if she won this one) }. stage: "filing" (days 1–fileEnd) · "campaign" (to the vote's 08:00) · "vote"
 * (08:00–20:00 of the vote day) · "results" (from 20:00 to the term's end: the count is in, the winner waits).
 * `date`: a Date (its local fields) or { di, hour }.
 */
export function termOf(date, holy = null) {
    const di = date instanceof Date ? dayIndex(date) : date.di;
    const hour = date instanceof Date ? date.getHours() + date.getMinutes() / 60 : (date.hour || 0);
    const term = termNo(di), start = termStart(term), day = di - start + 1;
    const mv = moved(term, holy);
    let stage;
    if (day <= mv.fileEnd) stage = "filing";
    else if (day < mv.vote || (day === mv.vote && hour < TERM.open)) stage = "campaign";
    else if (day === mv.vote && hour < TERM.close) stage = "vote";
    else stage = "results";
    return { term, day, hour, stage, fileEnd: mv.fileEnd, vote: mv.vote, start, next: term + 1 };
}
/** Hours (≥ 0) from a term position to the vote opening / closing (for "the polls close in 3 h"). */
export function hoursTo(pos, what = "close") {
    const h = what === "open" ? TERM.open : TERM.close;
    return Math.max(0, (pos.vote - pos.day) * 24 + h - pos.hour);
}

// ── filing (plan §6.7 1.) ──
/**
 * Why she can't file now → a reason key, or "" (she may). f: { stage, already (filed this term), office (she holds it
 * now: { term, inRow }), term (this term), judge (holds the judge's role), rung, played (played days), convictedDays (days
 * since her last conviction; Infinity = never), warrant, coins, sigs, sigsNeed, count (candidates on the ballot), local }.
 * Checked in this order (the first that bites is the line the clerk says).
 */
export function canFile(f) {
    if (!f || f.stage !== "filing") return "closed";
    if (f.already) return "already";
    if (f.office && f.office.inRow >= TERM.limit && f.office.term === f.term) return "limit";      // (the town's own law, said in one line)
    if ((f.count | 0) >= FILE.max) return "full";
    // (golden rule 14 — the world says no, not the game: no standing, played days, warrant, conviction or other office
    //  stops her filing. A nobody just has a nobody's numbers at the doors; her record is used AGAINST her: `marks`.)
    if ((f.sigs | 0) < (f.sigsNeed != null ? f.sigsNeed : FILE.sigs)) return "sigs";
    if ((f.coins | 0) < FILE.fee) return "poor";
    return "";
}
/** What her record says, used against her in the campaign (the Shmooze's headline, the opponent's debate jab, a
 *  minus with the NPC voters): f as canFile's → [keys] of "warrant" · "convicted" · "judge" · "removed". */
export function marks(f) {
    const m = [];
    if (f.warrant) m.push("warrant");
    if ((f.convictedDays != null ? f.convictedDays : Infinity) < FILE.convicted) m.push("convicted");
    if (f.judge) m.push("judge");
    if (f.removed) m.push("removed");
    return m;
}
/** A household's yes at a petition door: a Somebody is easier to say yes to (power's rung 0–5). q: well | okay | bad. */
export const signs = (q, rung, roll) => (q === "well" ? roll < Math.min(1, 0.6 + 0.1 * (rung | 0)) : q === "okay" ? roll < 0.25 + 0.1 * (rung | 0) : false);
/** Term limits (plan §6.7): two in a row, then sit one out. inRow = the terms she served back to back ending at `lastTerm`. */
export function mayRun(office, term) {
    if (!office || !office.lastTerm) return true;
    return !(office.lastTerm === term && (office.inRow | 0) >= TERM.limit);
}
/** The terms in a row after serving `served` (the term she held, `prev` = the one before it, `inRow` then). */
export const nextInRow = (prev, served) => (prev && prev.lastTerm === served - 1 ? (prev.inRow | 0) + 1 : 1);

/** A slogan: a picked line's index into `list`, or typed text through the SAME filter as usernames (≤ 32). → "" | a reason. */
export function checkSlogan(s, list = []) {
    if (typeof s === "number") return s >= 0 && s < list.length && (s | 0) === s ? "" : "slogan";
    return checkText(s, 32) || "";
}

// ── the NPC voters (plan §6.7 3.) ──
/** A seeded dice (the same as careers/rules.js › rng: a term's seed gives everyone the same rolls). */
export function rng(seed) {
    let a = (seed >>> 0) || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** A string → a 32-bit seed (FNV-1a). */
export function seedOf(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193); } return h >>> 0; }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const num = x => (typeof x === "number" && isFinite(x) ? x : 0);
/** A candidate's campaign effort, made safe (the relay clamps what a client says): { sigs, canvass, posters, rally 0–1,
 *  debate 0–1 } → the same shape inside the bands. */
export function cleanEffort(e) {
    const o = e && typeof e === "object" ? e : {};
    return { sigs: clamp(num(o.sigs) | 0, 0, 200), canvass: clamp(num(o.canvass) | 0, 0, 40), posters: clamp(num(o.posters) | 0, 0, SPEND.cap / SPEND.poster),
        rally: clamp(num(o.rally), 0, 1), debate: clamp(num(o.debate), 0, 1) };
}
/**
 * A candidate's APPEAL to the town's NPC voters (≥ 1). c: { kind: "incumbent" | "npc" | "player", effort (cleanEffort's
 * shape), rung (0–5), facts { trusted, generous, crooked, wild, feared } (react's levels 0–3 for the town's City Hall
 * crowd), endorse (n for), against (n against), scandals (n found out) }.
 */
export function appeal(c) {
    const A = APPEAL, e = cleanEffort(c.effort);
    const base = A.base[c.kind] != null ? A.base[c.kind] : A.base.player;
    const effort = Math.min(A.effort.cap, e.sigs * A.effort.sig + e.canvass * A.effort.canvass + e.posters * A.effort.poster + e.rally * A.effort.rally + e.debate * A.effort.debate);
    const f = c.facts || {};
    let facts = 0;
    for (const k of ["trusted", "generous", "crooked", "wild", "feared"]) facts += clamp(num(f[k]), 0, 3) * A.facts[k];
    facts = clamp(facts, -A.facts.cap, A.facts.cap);
    const v = base + effort + clamp(num(c.rung) | 0, 0, 5) * A.rung + facts + clamp(num(c.endorse) | 0, 0, 8) * A.endorse + clamp(num(c.against) | 0, 0, 8) * A.against + clamp(num(c.scandals) | 0, 0, 5) * A.scandal;
    return Math.max(1, v);
}
/** The NPC half: each candidate's share (sum 1), seeded by `seed` (the town + the term). cands: [{ id, …appeal's c }]. */
export function npcShares(cands, seed) {
    if (!cands.length) return {};
    const d = rng(seed), w = {};
    let sum = 0;
    for (const c of cands) { const a = appeal(c); const x = a * a * (1 + (d() * 2 - 1) * APPEAL.noise); w[c.id] = x; sum += x; }
    for (const k of Object.keys(w)) w[k] = sum > 0 ? w[k] / sum : 1 / cands.length;
    return w;
}
/** Players' votes → each candidate's share of them (sum 1, or all 0 when nobody voted). votes: { candId: n } */
export function playerShares(cands, votes) {
    const v = {}; let n = 0;
    for (const c of cands) { v[c.id] = Math.max(0, num(votes && votes[c.id]) | 0); n += v[c.id]; }
    for (const k of Object.keys(v)) v[k] = n ? v[k] / n : 0;
    return { share: v, n };
}
/** How much of the result is the players' half (0 … TALLY.half): × n / TALLY.full under 20 voters. */
export const playerWeight = n => TALLY.half * Math.min(1, Math.max(0, n | 0) / TALLY.full);
/**
 * THE RESULT (plan §6.7 3.–4.). cands: [{ id, filedAt, …appeal's c }] · votes: { candId: n } · seed.
 * → { shares: { id: 0–1 }, pct: { id: whole % (sum 100) }, winner, order: [ids, best first], tie (the top two within a
 *    whisker: the recount comedy, then the earlier filer), voters, npc, players, w (the players' weight) }
 */
export function tally(cands, votes, seed) {
    const npc = npcShares(cands, seed), pl = playerShares(cands, votes), w = playerWeight(pl.n);
    const shares = {};
    for (const c of cands) shares[c.id] = w * pl.share[c.id] + (1 - w) * npc[c.id];
    const filed = id => num((cands.find(c => c.id === id) || {}).filedAt);
    const order = cands.map(c => c.id).sort((a, b) => (Math.abs(shares[b] - shares[a]) > 1e-9 ? shares[b] - shares[a] : filed(a) - filed(b)));
    const tie = order.length > 1 && Math.abs(shares[order[0]] - shares[order[1]]) < 0.005;
    return { shares, pct: wholePct(shares, order), winner: order[0] || null, order, tie, voters: pl.n, npc, players: pl.share, w };
}
/** Shares → whole percents that add up to 100 (largest remainder, ties by `order`). */
export function wholePct(shares, order = Object.keys(shares)) {
    const ids = order.slice(), out = {};
    let used = 0;
    const rem = ids.map(id => { const x = num(shares[id]) * 100; out[id] = Math.floor(x); used += out[id]; return [id, x - Math.floor(x)]; });
    rem.sort((a, b) => b[1] - a[1] || ids.indexOf(a[0]) - ids.indexOf(b[0]));
    for (let i = 0; i < 100 - used && rem.length; i++) out[rem[i % rem.length][0]]++;
    return out;
}

// ── who may vote, recall, the stipend ──
/** A player voter (plan §6.7 3.): an account ≥ 7 days old with a username and ≥ 3 played days; one vote a town a term. */
export function canVote(v) {
    if (!v || !v.name) return "name";
    if (num(v.ageDays) < FILE.voterDays) return "young";
    if ((v.played | 0) < FILE.voterPlayed) return "played";
    if (v.voted) return "voted";
    return "";
}
/** A recall passes: ≥ RECALL.share of that term's player voters AND ≥ RECALL.min signers. */
export const recallPasses = (signers, voters) => (signers | 0) >= RECALL.min && (voters | 0) > 0 && (signers | 0) / (voters | 0) >= RECALL.share;
/** The stipend for a real week: STIPEND.coins once she did ≥ STIPEND.duties duties that week and it isn't paid yet. */
export const stipendDue = (duties, paid) => (!paid && (duties | 0) >= STIPEND.duties ? STIPEND.coins : 0);
/** The real week a ms timestamp is in (weeks since the epoch, Sundays). */
export const weekOf = ms => Math.floor((Math.floor(ms / DAY) - EPOCH_DAY) / 7);

// ── the decree of the week (plan §6.7 "What a player mayor can change") ──
/** A decree id is one of `table`'s and the band is inside its row's (a decree with a `band` [lo, hi]). → "" | a reason. */
export function checkDecree(id, table, value = null) {
    const row = (table || []).find(d => d.id === id);
    if (!row) return "decree";
    if (row.band && value != null && !(typeof value === "number" && value >= row.band[0] && value <= row.band[1])) return "band";
    return "";
}
/** The NPC's decree for a week (the deputy, when the mayor is offline / the NPC mayor): seeded by town + week. */
export function npcDecree(table, town, week) {
    const list = (table || []).filter(d => !d.mayorOnly);
    return list.length ? list[Math.floor(rng(seedOf(`${town}:decree:${week}`))() * list.length)].id : null;
}

// ── the local term's save (f.careers.civic, cleaned like the rest of f.careers) ──
/** A fresh civic record. */
export function freshCivic() {
    return { v: 1, term: -1, town: "", sigs: [], filed: null, canvass: [], posters: 0, spent: 0, rally: null, debate: null, ballot: null,
        result: null, shown: -1, office: null, elect: null, past: null, decree: null, duties: {}, paid: {}, envelope: null, scandals: 0, ribbons: 0, news: [], policy: null, crook: null, graft: null };
}
const str = (x, n = 40) => (typeof x === "string" ? x.slice(0, n) : "");
/** f.careers.civic from disk, made safe (anything broken = a fresh record: nothing to repair). */
export function cleanCivic(raw) {
    const C = freshCivic();
    if (!raw || typeof raw !== "object" || raw.v !== 1) return C;
    C.term = typeof raw.term === "number" && isFinite(raw.term) ? raw.term | 0 : -1;
    C.town = str(raw.town, 16);
    C.sigs = Array.isArray(raw.sigs) ? raw.sigs.filter(s => typeof s === "string").slice(0, 200).map(s => s.slice(0, 40)) : [];
    C.canvass = Array.isArray(raw.canvass) ? raw.canvass.filter(s => typeof s === "string").slice(0, 60).map(s => s.slice(0, 40)) : [];
    if (raw.filed && typeof raw.filed === "object") C.filed = { term: num(raw.filed.term) | 0, town: str(raw.filed.town, 16), slogan: num(raw.filed.slogan) | 0, at: num(raw.filed.at), paid: !!raw.filed.paid, marks: Array.isArray(raw.filed.marks) ? raw.filed.marks.filter(x => ["warrant", "convicted", "judge", "removed", "fraud"].includes(x)) : [] };
    C.posters = clamp(num(raw.posters) | 0, 0, 30);
    C.spent = clamp(num(raw.spent) | 0, 0, SPEND.cap);
    if (raw.rally && typeof raw.rally === "object") C.rally = { term: num(raw.rally.term) | 0, q: clamp(num(raw.rally.q), 0, 1) };
    if (raw.debate && typeof raw.debate === "object") C.debate = { term: num(raw.debate.term) | 0, q: clamp(num(raw.debate.q), 0, 1), cut: !!raw.debate.cut };
    if (raw.ballot && typeof raw.ballot === "object" && /^[a-z0-9_]{1,24}$/.test(raw.ballot.cand || "")) C.ballot = { term: num(raw.ballot.term) | 0, cand: raw.ballot.cand, how: raw.ballot.how === "mail" ? "mail" : "booth" };
    if (raw.result && typeof raw.result === "object") {
        const r = raw.result, pct = {};
        for (const [k, v] of Object.entries(r.pct || {})) if (/^[a-z0-9_]{1,24}$/.test(k)) pct[k] = clamp(num(v) | 0, 0, 100);
        C.result = { term: num(r.term) | 0, town: str(r.town, 16), winner: str(r.winner, 24), pct, order: Array.isArray(r.order) ? r.order.filter(x => typeof x === "string").slice(0, 8) : [], tie: !!r.tie, ran: !!r.ran };
    }
    C.shown = typeof raw.shown === "number" && isFinite(raw.shown) ? raw.shown | 0 : -1;
    const off = o => (o && typeof o === "object" ? { town: str(o.town, 16), term: num(o.term) | 0, from: num(o.from), to: num(o.to), inRow: clamp(num(o.inRow) | 0, 1, 9), lastTerm: num(o.lastTerm) | 0, removed: !!o.removed } : null);
    C.office = off(raw.office);          // (the term she is serving now)
    C.elect = off(raw.elect);            // (the term she won and hasn't started yet)
    C.past = off(raw.past);
    if (raw.decree && typeof raw.decree === "object") C.decree = { id: str(raw.decree.id, 24), week: num(raw.decree.week) | 0, town: str(raw.decree.town, 16), at: num(raw.decree.at), undone: !!raw.decree.undone };
    for (const [k, v] of Object.entries(raw.duties || {})) if (/^-?\d{1,6}$/.test(k)) C.duties[k] = clamp(num(v) | 0, 0, 50);
    for (const [k, v] of Object.entries(raw.paid || {})) if (/^-?\d{1,6}$/.test(k) && v) C.paid[k] = 1;
    if (raw.envelope && typeof raw.envelope === "object") C.envelope = { at: num(raw.envelope.at), out: num(raw.envelope.out), found: !!raw.envelope.found, week: num(raw.envelope.week) | 0 };
    C.scandals = clamp(num(raw.scandals) | 0, 0, 5);
    C.ribbons = clamp(num(raw.ribbons) | 0, 0, 9999);
    if (raw.policy && typeof raw.policy === "object") C.policy = { budget: cleanBudget(raw.policy.budget), levers: cleanLevers(raw.policy.levers), at: num(raw.policy.at) };      // (her town's policy while she's mayor — policy.js)
    if (raw.crook && typeof raw.crook === "object") C.crook = { term: num(raw.crook.term) | 0, moves: Array.isArray(raw.crook.moves) ? raw.crook.moves.filter(m => ["buy", "sheet", "smear", "clerk"].includes(m)).slice(0, 4) : [], asked: !!raw.crook.asked, exposed: str(raw.crook.exposed, 24), found: str(raw.crook.found, 8) };
    if (raw.graft && typeof raw.graft === "object") { const g = raw.graft; C.graft = { heat: clamp(num(g.heat), 0, 0.9), pot: clamp(num(g.pot) | 0, 0, 100000), day: str(g.day, 12), pd: num(g.pd) | 0, lever: g.lever && typeof g.lever === "object" ? { roads: g.lever.roads ? clamp(num(g.lever.roads), 0.5, 1) : undefined, permits: g.lever.permits ? clamp(num(g.lever.permits), 0.5, 1) : undefined } : null, week: num(g.week) | 0 }; }
    C.news = Array.isArray(raw.news) ? raw.news.filter(s => typeof s === "string").slice(-6).map(s => s.slice(0, 140)) : [];
    return C;
}
