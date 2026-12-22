// features/corporate/rules.js — the PURE rules of 🏢 THE CORPORATE WORLD (plan §1, §5): a company's books (a seeded base
// by the world's day + her effects that fade), their history (what roadmap 68's stock market will price), corruption's
// ONE risk ledger per company (heat that grows with use and fades; found out = a clawback bigger than what was taken), the
// agency's notes / supervision / pay-stub bookkeeping, and her save, made safe. No ctx, no three, no clock of its own:
// every function takes the day / `now`. Node tests it (scripts/tests3d/corporaterules.js).
import { COMPANIES, FADE, HISTORY, CROOK, ABA, DAY } from "./data.js";

/** A seeded number 0…1 from a string (the same on every screen). */
export function h01(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
}
/** The world's day as a whole number (UTC days since 1970) — the books' clock. */
export const dayIndex = ms => Math.floor(ms / DAY);
export const dayKeyOf = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

// ── the save (lulu3dSave › corporate) ──
export function blank() {
    return { v: 1, fx: {}, heat: {}, takes: {}, caught: {}, notes: 0, notesIn: 0, sup: 0, stub: "", tried: {}, seen: {}, n: {}, job: "" };
}
const num = (x, d = 0) => (typeof x === "number" && isFinite(x) ? x : d);
/** A save from disk, made safe (a broken key = a blank save). */
export function clean(raw) {
    const S = blank();
    if (!raw || typeof raw !== "object" || raw.v !== 1) return S;
    for (const [co, list] of Object.entries(raw.fx || {})) {
        if (!/^[a-z0-9_]{1,24}$/.test(co) || !Array.isArray(list)) continue;
        S.fx[co] = list.filter(e => Array.isArray(e) && e.length >= 5).slice(-40).map(e => [num(e[0]) | 0, num(e[1]), num(e[2]), num(e[3]), num(e[4]), typeof e[5] === "string" ? e[5].slice(0, 24) : ""]);
    }
    for (const [co, h] of Object.entries(raw.heat || {})) if (h && typeof h === "object") S.heat[co] = { h: Math.max(0, Math.min(100, num(h.h))), d: num(h.d) | 0 };
    for (const [co, list] of Object.entries(raw.takes || {})) if (Array.isArray(list)) S.takes[co] = list.filter(t => Array.isArray(t) && t.length === 2).slice(-60).map(t => [num(t[0]), Math.max(0, num(t[1]))]);
    for (const [co, list] of Object.entries(raw.caught || {})) if (Array.isArray(list)) S.caught[co] = list.filter(t => Array.isArray(t)).slice(-20).map(t => [num(t[0]), typeof t[1] === "string" ? t[1].slice(0, 12) : "", Math.max(0, num(t[2]))]);
    S.notes = Math.max(0, Math.min(ABA.notesMax, num(raw.notes) | 0));
    S.notesIn = Math.max(0, num(raw.notesIn) | 0);
    S.sup = num(raw.sup);
    S.job = typeof raw.job === "string" && /^[a-z0-9_]{0,24}$/.test(raw.job) ? raw.job : "";
    S.stub = typeof raw.stub === "string" ? raw.stub.slice(0, 16) : "";
    for (const [k, v] of Object.entries(raw.tried || {})) if (/^[a-z]{1,16}$/.test(k) && typeof v === "string") S.tried[k] = v.slice(0, 16);
    for (const [k, v] of Object.entries(raw.seen || {})) if (/^[a-z0-9_]{1,24}$/.test(k)) S.seen[k] = num(v);
    for (const [k, v] of Object.entries(raw.n || {})) if (/^[a-zA-Z]{1,16}$/.test(k)) S.n[k] = Math.max(0, Math.min(1e6, num(v) | 0));
    return S;
}

// ── the books (plan §1) ──
/** A company's base books on world day `di` (seeded: the same everywhere). */
export function baseBooks(row, di) {
    const b = row.books, w = b.wobble || 0.06;
    const r1 = h01(`${row.id}:in:${di}`) * 2 - 1, r2 = h01(`${row.id}:out:${di}`) * 2 - 1, r3 = h01(`${row.id}:rep:${Math.floor(di / 7)}`) * 2 - 1;
    const income = Math.round(b.income * (1 + r1 * w)), costs = Math.round(b.costs * (1 + r2 * w * 0.6));
    return { income, costs, rep: Math.max(0, Math.min(100, Math.round(b.rep + r3 * 4))), staff: b.staff, owes: b.owes };
}
/** Her effects on that day: Σ weight × FADE^(days since), only effects at or before `di`. */
export function effectsOn(fx, di) {
    const o = { income: 0, costs: 0, rep: 0, owes: 0 };
    for (const [d, inc, cost, rep, owes] of fx || []) {
        if (d > di) continue;
        const k = Math.pow(FADE, di - d);
        if (k < 0.02) continue;
        o.income += inc * k; o.costs += cost * k; o.rep += rep * k; o.owes += owes * (d === di ? 1 : 0);
    }
    return o;
}
/** The books on world day `di`: { day, income, costs, profit, rep, staff, owes, flags }. */
export const ADSPEND = { by: null };       // features/adspend: (co, day, income) → { income, ads } | null (what its screens brought that day; `ads` = what of its costs they were)
export function booksOf(row, di, fx, flags = {}) {
    const b = baseBooks(row, di), e = effectsOn(fx, di), ad = ADSPEND.by ? ADSPEND.by(row.id, di, b.income) : null;
    if (ad) { b.income += ad.income; flags = Object.assign({ ads: ad.ads }, flags); }
    const income = Math.max(0, Math.round(b.income + e.income)), costs = Math.max(0, Math.round(b.costs + e.costs));
    return { day: di, income, costs, profit: income - costs, rep: Math.max(0, Math.min(100, Math.round(b.rep + e.rep))), staff: b.staff, owes: Math.max(0, Math.round(b.owes + e.owes)), flags };
}
/** The last n days (oldest first) — the series a market reads. */
export function history(row, di, fx, n = HISTORY) {
    const out = [];
    for (let k = n - 1; k >= 0; k--) out.push(booksOf(row, di - k, fx));
    return out;
}
/** A deed on the books: one effect row (kept ≤ 40 a company). */
export function addEffect(S, co, di, fx, why = "") {
    const list = S.fx[co] || (S.fx[co] = []);
    list.push([di | 0, +(fx.income || 0), +(fx.costs || 0), +(fx.rep || 0), +(fx.owes || 0), String(why).slice(0, 24)]);
    if (list.length > 40) list.splice(0, list.length - 40);
    return list[list.length - 1];
}
export const companyOf = id => COMPANIES[id] || null;

// ── corruption: ONE risk ledger per company (plan §5; golden rule 5 › Corruption may pay) ──
/** Heat at a company on world day `di` (it fades CROOK.fade a day). */
export function heatOn(S, co, di) {
    const h = S.heat[co];
    if (!h) return 0;
    return Math.max(0, h.h - CROOK.fade * Math.max(0, di - h.d));
}
/** The chance this take is found out. */
export function oddsOf(S, co, play, di) {
    const P = CROOK.plays[play];
    if (!P) return 1;
    return Math.min(CROOK.max, P.base + heatOn(S, co, di) * CROOK.step);
}
/** What she took at a company in the last CROOK.window days (ms clock). */
export function takenSince(S, co, now) { return (S.takes[co] || []).filter(([at]) => now - at < CROOK.window * DAY).reduce((s, [, n]) => s + n, 0); }
/** A take: roll in [0,1) (seeded by the caller) → { paid, caught, claw, odds }. Mutates S (heat, takes, caught). The
 *  clawback is the bigger of CROOK.min and claw × everything taken there in the window (this take included). */
export function take(S, co, play, now, roll) {
    const P = CROOK.plays[play];
    if (!P) return { paid: 0, caught: false, claw: 0, odds: 1 };
    const di = dayIndex(now), odds = oddsOf(S, co, play, di);
    const h = heatOn(S, co, di) + P.heat;
    S.heat[co] = { h: Math.min(100, h), d: di };
    const caught = roll < odds;
    if (!caught) {
        (S.takes[co] = S.takes[co] || []).push([now, P.pay]);
        if (S.takes[co].length > 60) S.takes[co].shift();
        return { paid: P.pay, caught: false, claw: 0, odds };
    }
    const claw = Math.max(CROOK.min, Math.round(CROOK.claw * (takenSince(S, co, now) + P.pay)));
    (S.caught[co] = S.caught[co] || []).push([now, play, claw]);
    S.takes[co] = [];
    S.heat[co] = { h: 0, d: di };
    return { paid: 0, caught: true, claw, odds };
}

// ── the agency's paper (plan §4) ──
/** A finished technician / BCBA session → one more note to hand in (≤ notesMax: a stack that waits, never a penalty). */
export function noteOwed(S) { S.notes = Math.min(ABA.notesMax, (S.notes | 0) + 1); return S.notes; }
/** Hand them in → how many. */
export function handIn(S) { const n = S.notes | 0; S.notes = 0; S.notesIn = (S.notesIn | 0) + n; return n; }
/** Real days until supervision may run again (0 = now). */
export function supWait(S, now) { if (!S.sup) return 0; return Math.max(0, ABA.supEvery - Math.floor((now - S.sup) / DAY)); }
/** The pay stub's week key (Sunday's date) — one stub a week. */
export function weekKey(ms) { const d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return dayKeyOf(d.getTime()); }
