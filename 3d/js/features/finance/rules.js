// features/finance/rules.js — the PURE rules of 💹 finance (Node: scripts/tests3d/financerules.js). No ctx, no three.
import { CLIENTS, WHAT, SIZE, RATE, TAPE, FUND, PATTERNS, SUSPECTS, CROOK, BOILER } from "./data.js";

/** A seeded 0–1 hash of a string (the same on every screen). */
export function h01(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
/** A seeded RNG (mulberry32). */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const dayKeyOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const dayIndex = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

const Q = { well: 2, okay: 1, bad: 0 }, QN = ["bad", "okay", "well"];
/** THE ORDER TICKET: how well WHAT × HOW MUCH suits this client → "well" | "okay" | "bad" (the worse of the two; asking the
 *  question that tells her what they NEED lifts an "okay" ticket to well only if both halves are at least okay — no: it
 *  never changes the fit, it just tells her). */
export function ticketQ(client, what, size) {
    const c = typeof client === "string" ? CLIENTS.find(x => x.id === client) : client;
    if (!c || !WHAT[what] || !SIZE[size]) return "bad";
    const a = Q[c.fit.what[what]] | 0, b = Q[c.fit.size[size]] | 0;
    return QN[Math.min(a, b)];
}
/** The best ticket for a client (tests + the examiner's own line). */
export function bestTicket(client) {
    const c = typeof client === "string" ? CLIENTS.find(x => x.id === client) : client;
    for (const w of Object.keys(WHAT)) for (const s of Object.keys(SIZE)) if (ticketQ(c, w, s) === "well") return { what: w, size: s };
    return null;
}
/** A ticket for a forced pick ("well" | "okay" | "bad") — tests. */
export function ticketFor(client, q) {
    const c = typeof client === "string" ? CLIENTS.find(x => x.id === client) : client;
    for (const w of Object.keys(WHAT)) for (const s of Object.keys(SIZE)) if (ticketQ(c, w, s) === q) return { what: w, size: s };
    return null;
}
/** Which client sits down for a call (the broker's calls are the clients: `call.id` = the client's id). */
export const clientOf = id => CLIENTS.find(c => c.id === id) || null;

/** The save (lulu3dSave.finance), cleaned: a broken key = blank. */
export function blank() { return { v: 1, tries: {}, n: {}, tickets: [], calls: [], fund: blankFund(), heat: {}, takes: {}, caught: [], ban: 0, ponzi: null }; }
export function blankFund() { return { aum: FUND.aum, nav0: FUND.nav, hi: FUND.nav, w: {}, base: {}, q: "", inv: 0, out: 0 }; }
export function clean(s) {
    const b = blank();
    if (!s || typeof s !== "object") return b;
    const out = b;
    if (s.tries && typeof s.tries === "object") for (const [k, v] of Object.entries(s.tries)) if (typeof v === "string" && v.length < 20) out.tries[k] = v;
    if (s.n && typeof s.n === "object") for (const [k, v] of Object.entries(s.n)) if (Number.isFinite(v)) out.n[k] = Math.max(0, Math.min(1e9, Math.floor(v)));
    if (Array.isArray(s.tickets)) out.tickets = s.tickets.filter(t => t && typeof t === "object" && typeof t.c === "string").slice(-20)
        .map(t => ({ c: t.c.slice(0, 20), w: String(t.w || "").slice(0, 10), s: String(t.s || "").slice(0, 10), q: QN.includes(t.q) ? t.q : "bad", at: Number(t.at) || 0 }));
    if (Array.isArray(s.calls)) out.calls = s.calls.filter(c => c && typeof c === "object" && typeof c.co === "string" && typeof c.t === "string").slice(-12)
        .map(c => ({ co: c.co.slice(0, 20), t: c.t.slice(0, 8), r: ["buy", "hold", "sell"].includes(c.r) ? c.r : "hold", p: Number(c.p) || 0, d: Number(c.d) | 0, at: Number(c.at) || 0, done: !!c.done, right: !!c.right }));
    if (s.heat && typeof s.heat === "object") for (const [k, v] of Object.entries(s.heat)) if (CROOK.plays[k] && v && Number.isFinite(v.h) && Number.isFinite(v.d)) out.heat[k] = { h: Math.max(0, Math.min(100, v.h)), d: v.d | 0 };
    if (s.takes && typeof s.takes === "object") for (const [k, v] of Object.entries(s.takes)) if (CROOK.plays[k] && Array.isArray(v)) out.takes[k] = v.filter(x => Array.isArray(x) && Number.isFinite(x[0]) && Number.isFinite(x[1])).slice(-60).map(x => [x[0], Math.max(0, Math.min(1e5, x[1]))]);
    if (Array.isArray(s.caught)) out.caught = s.caught.filter(x => Array.isArray(x) && Number.isFinite(x[0]) && CROOK.plays[x[1]]).slice(-20).map(x => [x[0], x[1], Math.max(0, Number(x[2]) || 0)]);
    if (Number.isFinite(s.ban)) out.ban = s.ban | 0;
    if (s.fl && typeof s.fl === "object") { out.fl = {}; for (const k of ["licence", "audition", "reg"]) if (Array.isArray(s.fl[k])) out.fl[k] = s.fl[k].filter(Number.isFinite).slice(-4); }
    if (s.pend && typeof s.pend === "object" && typeof s.pend.t === "string" && Number.isFinite(s.pend.pct)) out.pend = { t: s.pend.t.slice(0, 8), pct: Math.max(-0.08, Math.min(0.08, s.pend.pct)), why: String(s.pend.why || "").slice(0, 60), d: s.pend.d | 0 };
    if (s.cm && typeof s.cm === "object") {   // (the Commission's cases for ci/ipo: page one + listing bans)
        out.cm = { bans: {}, page: null };
        if (s.cm.page && Number.isFinite(s.cm.page.at)) out.cm.page = { at: s.cm.page.at | 0, text: String(s.cm.page.text || "").slice(0, 160) };
        for (const [k, v] of Object.entries(s.cm.bans || {}).slice(0, 12)) if (v && Number.isFinite(v.until)) out.cm.bans[k.slice(0, 8)] = { until: v.until | 0, line: String(v.line || "").slice(0, 120) };
    }
    if (s.ponzi && typeof s.ponzi === "object" && Number.isFinite(s.ponzi.n)) out.ponzi = { n: Math.max(0, Math.min(99, s.ponzi.n | 0)), took: Math.max(0, Number(s.ponzi.took) || 0), at: Number(s.ponzi.at) || 0 };
    if (s.fund && typeof s.fund === "object") {
        const f = s.fund, num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
        out.fund = { aum: num(f.aum, 0, 1e9, FUND.aum), nav0: num(f.nav0, 1, 1e6, FUND.nav), hi: num(f.hi, 1, 1e6, FUND.nav), w: {}, base: {}, q: typeof f.q === "string" ? f.q.slice(0, 20) : "", inv: num(f.inv, 0, 1e6, 0) | 0, out: num(f.out, 0, 1e6, 0) | 0, qn: num(f.qn, 0, 1e6, 0) };
        for (const k of Object.keys(f.w || {}).slice(0, 12)) if (Number.isFinite(f.w[k]) && Number.isFinite((f.base || {})[k]) && f.base[k] > 0) { out.fund.w[k.slice(0, 8)] = Math.max(0, Math.min(1, f.w[k])); out.fund.base[k.slice(0, 8)] = f.base[k]; }
    }
    return out;
}

// ── THE TRADER: a shift's own wiggle around the real quote (seeded: a reload never re-rolls; never the future tape) ──
/** The price at tick k of an order's little tape: base × (1 + swing × a smooth seeded wander). */
export function wiggle(base, seed, k) {
    const R = rng(seed >>> 0);
    let x = 0, v = 0;
    for (let i = 0; i <= k; i++) { v = v * 0.78 + (R() - 0.5) * 0.9; x = Math.max(-1, Math.min(1, x + v * 0.28)); }
    return Math.round(base * (1 + TAPE.swing * x) * 100) / 100;
}
/** How a shout at `price` did for an order { side, limit }: inside the limit by ≥ `best` of the swing = well, inside = okay,
 *  the wrong side of the limit = bad. */
export function shoutQ(side, limit, price, base) {
    const room = base * TAPE.swing * TAPE.best;
    if (side === "buy") return price > limit ? "bad" : limit - price >= room ? "well" : "okay";
    return price < limit ? "bad" : price - limit >= room ? "well" : "okay";
}
/** Does the order's little tape reach a well price at all (tests / the desk never calls an order that can't fill)? */
export function fillable(side, limit, base, seed, ticks) {
    for (let k = 0; k < ticks; k++) if (shoutQ(side, limit, wiggle(base, seed, k), base) === "well") return k;
    return -1;
}

// ── THE ANALYST: what the books honestly say → BUY / HOLD / SELL; the tape judges the call later ──
/** The books' score: the margin, the trend over the history, the reputation. */
export function bookScore(b, hist) {
    if (!b) return 0;
    const inc = Math.max(1, b.income || 0), margin = ((b.income || 0) - (b.costs || 0)) / inc;
    let trend = 0;
    if (Array.isArray(hist) && hist.length >= 2) { const a = hist[0], z = hist[hist.length - 1]; const ai = Math.max(1, a.income || 0); trend = ((z.income || 0) - (a.income || 0)) / ai; }
    const rep = ((b.rep == null ? 50 : b.rep) - 50) / 50;
    return margin * 4 + trend * 3 + rep * 0.5;
}
export function fairRating(b, hist) { const sc = bookScore(b, hist); return sc >= RATE.buy ? "buy" : sc <= RATE.sell ? "sell" : "hold"; }
const ORD = { sell: 0, hold: 1, buy: 2 };
/** Her rating vs the books' → well (the same) / okay (one step off) / bad (opposite). */
export function rateQ(mine, fair) { const d = Math.abs((ORD[mine] | 0) - (ORD[fair] | 0)); return d === 0 ? "well" : d === 1 ? "okay" : "bad"; }
/** The tape's verdict on a call made at price p0, now p1. */
export function judge(r, p0, p1) {
    if (!(p0 > 0) || !(p1 > 0)) return false;
    const ch = p1 / p0 - 1;
    return r === "buy" ? ch >= RATE.move : r === "sell" ? ch <= -RATE.move : Math.abs(ch) <= RATE.hold;
}

// ── THE FUND: its NAV follows the real tape of what it holds (weights × price / the price when she set them) ──
export function navOf(f, quote) {
    const ks = Object.keys(f.w || {});
    if (!ks.length) return Math.round(f.nav0 * 100) / 100;
    let sum = 0, wt = 0;
    for (const k of ks) { const p = quote(k), b = f.base[k]; if (!(p > 0) || !(b > 0)) continue; sum += f.w[k] * p / b; wt += f.w[k]; }
    return Math.round(f.nav0 * (wt > 0 ? sum / wt : 1) * 100) / 100;
}
/** Set new weights: the NAV so far becomes the new base (nothing is lost or made by re-weighting). */
export function setWeights(f, w, quote) {
    f.nav0 = navOf(f, quote); f.w = {}; f.base = {};
    for (const [k, v] of Object.entries(w)) { const p = quote(k); if (p > 0 && v > 0) { f.w[k] = v; f.base[k] = p; } }
    f.hi = Math.max(f.hi || f.nav0, f.nav0);
    return f;
}
/** Is an investor asking for their money back (the NAV well under its high mark)? */
export const wantsOut = (f, nav) => nav < (f.hi || nav) * FUND.redeem;
/** The quarter's key (one letter a quarter): `quarter` real days from the epoch. */
export const quarterOf = ms => `q${Math.floor(dayIndex(ms) / FUND.quarter)}`;

// ── THE REGULATOR: a case = an NPC's pattern hidden in a tape of four lines (seeded by the call) ──
const PAT_KEYS = ["insider", "pump", "churn", "front", "clean"];
const NAMES_ON_TAPE = ["M. Levy", "R. Adler", "S. Mandel", "D. Klein", "B. Weiss", "T. Gross", "E. Feld"];
/** → { pattern, t, short, suspect, rows: [{ who, time, side, n, price, note }], k (the funny line's index, -1 for clean) } */
export function buildCase(seed, list) {
    const R = rng(seed >>> 0), L = list && list.length ? list : [{ t: "ASFALT", short: "Feldstein Paving", price: 17 }];
    const x = L[Math.floor(R() * L.length)], pattern = PAT_KEYS[Math.floor(R() * PAT_KEYS.length)];
    const sus = SUSPECTS[Math.floor(R() * SUSPECTS.length)];
    const times = ["9:41", "10:05", "11:12", "13:30", "14:48", "15:55"];
    const rows = [];
    for (let i = 0; i < 4; i++) {
        const who = NAMES_ON_TAPE[Math.floor(R() * NAMES_ON_TAPE.length)];
        rows.push({ who, time: times[Math.floor(R() * times.length)], side: R() < 0.5 ? "BUY" : "SELL", n: 10 * (1 + Math.floor(R() * 20)), price: Math.round(x.price * (0.99 + R() * 0.02) * 100) / 100, note: "" });
    }
    let k = -1;
    if (pattern !== "clean") {
        k = Math.floor(R() * 4);
        const r = rows[k];
        r.who = sus.name.split(",")[0].replace(/'.*?'\s*/, "");
        if (pattern === "insider") { r.side = "BUY"; r.n = 2000; r.time = "the day before"; r.note = "big"; }
        if (pattern === "pump") { r.side = "SELL"; r.n = 1500; r.time = "9:40"; r.note = "after the post"; }
        if (pattern === "churn") { r.side = "BUY/SELL ×9"; r.n = 50; r.time = "all week"; r.note = "one client"; }
        if (pattern === "front") { r.side = "BUY"; r.n = 800; r.time = "11:12"; r.note = "3 min before"; }
    }
    return { pattern, t: x.t, short: x.short || x.t, suspect: sus.id, rows, k };
}
/** Her pick on the tape (a line's index, or -1 = "nothing here") → q. */
export function findQ(c, pick) { if (c.k < 0) return pick < 0 ? "well" : "bad"; return pick === c.k ? "well" : pick < 0 ? "bad" : "bad"; }
/** The knock (0 subpoena · 1 warning · 2 wrong door): a real case → 0 well / 1 okay / 2 bad; a clean one → 0 well (just checking) / 1 bad / 2 okay. */
export function knockQ(c, i) { if (c.k < 0) return ["well", "bad", "okay"][i] || "bad"; return ["well", "okay", "bad"][i] || "bad"; }
/** The worse of two. */
export function worse(a, b) { const o = { bad: 0, okay: 1, well: 2 }; return (o[a] | 0) <= (o[b] | 0) ? a : b; }

// ── THE CROOKED SIDE: ONE risk ledger (golden rule 5 › Corruption may pay) ──
/** Heat on a play today (it fades a point a played day). */
export function heatOn(S, play, di) { const h = S.heat[play]; return h ? Math.max(0, h.h - CROOK.fade * Math.max(0, di - h.d)) : 0; }
/** The chance THIS take is found out. */
export function oddsOf(S, play, di) { const P = CROOK.plays[play]; return P ? Math.min(CROOK.max, P.base + heatOn(S, play, di) * CROOK.step) : 1; }
/** What she took through a play in the window (ms clock). */
export function takenSince(S, play, now) { return (S.takes[play] || []).filter(([at]) => now - at < CROOK.window * 86400000).reduce((s, [, n]) => s + n, 0); }
/** A take (roll in [0,1), seeded by the caller): → { paid, caught, claw, odds }. `pay` overrides the play's pay (the wash's cut).
 *  Found: the clawback = max(min, claw × (taken in the window + this take)); the heat + the takes are wiped. */
export function take(S, play, now, roll, pay = null) {
    const P = CROOK.plays[play];
    if (!P) return { paid: 0, caught: false, claw: 0, odds: 1 };
    const di = dayIndex(now), odds = oddsOf(S, play, di), n = pay != null ? Math.max(0, Math.round(pay)) : P.pay;
    S.heat[play] = { h: Math.min(100, heatOn(S, play, di) + P.heat), d: di };
    if (roll >= odds) {
        (S.takes[play] = S.takes[play] || []).push([now, n]);
        if (S.takes[play].length > 60) S.takes[play].shift();
        return { paid: n, caught: false, claw: 0, odds };
    }
    const claw = Math.max(CROOK.min, Math.round(CROOK.claw * (takenSince(S, play, now) + n)));
    S.heat[play] = { h: 0, d: di }; S.takes[play] = [];
    S.caught.push([now, play, claw]); if (S.caught.length > 20) S.caught.shift();
    return { paid: 0, caught: true, claw, odds };
}
/** THE PONZI: does it end THIS shift (after n skims)? It always ends: the chance grows every week. */
export const ponziEnds = (n, roll) => roll < Math.min(1, CROOK.ponzi.end0 + CROOK.ponzi.endStep * n);
/** Mr. Shmeer's odds of losing the file (heat makes it harder). */
export const shmeerOdds = h => Math.max(0.05, CROOK.shmeer.odds - CROOK.shmeer.perHeat * h);
/** Banned from the floor today? */
export const banned = (S, di) => (S.ban | 0) > di;

// ── LANDING 7: THE BOILER ROOM — pure ──
/** How a mark takes her line → "well" | "okay" | "bad" | "lie" (the lie always "sells": it's the crooked play's take). */
export function pitchQ(mark, pitch, fast = false) {
    if (pitch === "lie") return "lie";
    const w = mark && mark.want;
    if (pitch === "honest") return w === "safe" ? "well" : w === "lonely" ? "well" : "okay";
    // the push: a rich-want hears it; a lonely one half does (with ⚡ in her, she talks fast enough); a safe one hangs up
    if (pitch === "push") return w === "rich" ? "well" : w === "lonely" ? (fast ? "okay" : "bad") : "bad";
    return "bad";
}
/** The right honest line for a mark (tests, the test driver). */
export const pitchFor = mark => (mark && mark.want === "rich" ? "push" : "honest");
/** The day's marks for a shift seed: n distinct NPCs. */
export function marksFor(seed, n = 3) {
    const pool = BOILER.marks.slice(), out = [];
    for (let i = 0; i < n && pool.length; i++) out.push(pool.splice(Math.floor(h01(`boiler:${seed}:${i}`) * pool.length), 1)[0]);
    return out;
}
/** The board: the rivals' seeded sales (0–3 each) + hers → { rows: [{ who, n }], top, hers } (ties go to the rival). */
export function board(seed, hers) {
    const rows = BOILER.rivals.map((who, i) => ({ who, n: Math.floor(h01(`board:${seed}:${i}`) * 4) }));
    rows.push({ who: "You", n: hers | 0 });
    const best = Math.max(...rows.map(r => r.n));
    const top = rows.find(r => r.n === best && r.who !== "You") || rows[rows.length - 1];
    return { rows: rows.sort((a, b) => b.n - a.n), top: top.who, hers: top.who === "You" };
}
