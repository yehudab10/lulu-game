// features/onpaper/rules.js — 📄 AN APARTMENT ON PAPER, the arithmetic, PURE (test onpaperrules, scripts/money-benchmark.mjs).
// She pays for a flat that is a poster, a floor at a time. What it gains is what she DOES: which deal she walks into, whether she
// answers Kobi, whether she knocks on the columns, when she sells. Nothing rises while she's away: a floor goes up on a day she comes,
// pays and wins the argument, at most one a day (concrete has its own opinions). The deals differ, and every difference can be SEEN.
import { TUNE as T, KINDS, EXCUSES } from "./data.js";

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function h01(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
export const to10 = n => Math.round(n / 10) * 10;

/** A new hole. kind: what sort of deal it is ("solid" | "thin" | "gone"); goneAt: the floor at which Kobi is "in a meeting" for good. */
export function blank(seed, first = false) {
    const u = h01(seed + "|kind"), kind = first ? "thin" : u < KINDS.solid.p ? "solid" : u < KINDS.solid.p + KINDS.thin.p ? "thin" : "gone";
    return { seed, kind, price: to10(T.price[0] + (T.price[1] - T.price[0]) * h01(seed + "|price")), goneAt: kind === "gone" ? 3 + Math.floor(h01(seed + "|when") * 3) : 99,
        f: 0, paid: 0, late: 0, flaws: [], fixed: 0, hush: 0, bank: false, extra: "", day: "", won: 0, asked: [], looked: false, mine: false, fault: null, gone: false };
}
/** What the next step costs: the deposit, a floor, the keys. */
export const due = p => to10(p.price * (!p.mine ? T.deposit : p.f < T.floors ? T.floor : T.keys + p.late * T.late));
export const bankFee = p => to10(p.price * T.bank);
export const extraFee = p => to10(p.price * T.extra.cost);
/** What anybody who looks can see of it. crew: men on the site · car: his car · bags: a suitcase in the booth · phone: who keeps calling */
export function signs(p) {
    const near = p.kind === "gone" && p.f >= p.goneAt - 1, soon = p.kind === "gone" && p.f >= p.goneAt - 2;
    return { crew: p.gone ? 0 : near ? 1 : p.kind === "solid" ? 4 : soon ? 2 : 3, crane: !p.gone && !near, car: p.kind === "gone" ? "new" : p.kind === "thin" ? "clean" : "old", bags: near && !p.gone, tan: p.kind === "gone", cheap: p.price < T.price[0] + (T.price[1] - T.price[0]) * 0.25 };
}
/** Has the new floor a fault in it? (seeded: the same for a reload) */
export const faulty = p => h01(`${p.seed}|fault|${p.f}`) < KINDS[p.kind].fault;
export const hollow = p => Math.floor(h01(`${p.seed}|col|${p.f}`) * 3);
/** An excuse of his she hasn't heard on this building (index). */
export function excuse(p) { const L = EXCUSES.map((_, i) => i).filter(i => !p.asked.includes(i)); const A = L.length ? L : EXCUSES.map((_, i) => i); return A[Math.floor(h01(`${p.seed}|ex|${p.f}|${p.late}|${p.asked.length}`) * A.length)]; }
export const hushPay = p => to10(p.price * T.hush);

// ── the steps (each returns coins: − she pays, + she gets) ──
export function buy(p, bank) { const c = due(p) + (bank ? bankFee(p) : 0); p.paid += due(p); p.mine = true; p.bank = !!bank; return -c; }
/** Today's floor, paid. won: she won the argument → it goes up. Lost = "after the holidays": nothing paid, a day gone. */
export function floor(p, won) {
    if (p.f + 1 > p.goneAt) { p.gone = true; return 0; }
    if (!won) { p.late++; return 0; }
    const c = due(p); p.paid += c; p.f++; p.fault = faulty(p) ? "in" : ""; return -c;
}
/** What she does about a fault: "fix" (found, he does it again) · "hush" (found, and she takes the envelope) · "miss" (never knocked). */
export function settle(p, how) { const was = p.fault; p.fault = null; if (was !== "in") return 0; if (how === "fix") { p.fixed++; return 0; } p.flaws.push(p.f); if (how === "hush") { const h = hushPay(p); p.hush += h; return h; } return 0; }
/** The extra floor: paper "real" | "homemade" | "" (nobody asked). u: the inspector's dice. */
export function extra(p, paper, u) { const c = extraFee(p); p.extra = paper === "real" || u >= T.extra.down[paper || "none"] ? "up" : "down"; return -c - (p.extra === "down" ? to10(p.price * T.extra.fine) : 0); }

/** What the paper (or, finished, the flat) is worth to somebody who looks at it for a minute. found: flaws his nephew's hammer finds. haggle: "good" | "plain" | "bad" */
export function worth(p, { found = 0, haggle = "plain", tired = 0 } = {}) {
    if (p.gone) return to10(p.paid * (p.bank ? T.gone.bank : T.gone.none));
    const gain = (p.f >= T.floors && p.done ? T.gain[T.floors + 1] : T.gain[p.f]) + (p.extra === "up" ? T.extra.worth : 0) + T.haggle[haggle];
    return Math.max(10, to10(p.paid + p.price * (gain - found * T.flaw - Math.min(T.tired.max, tired * T.tired.k)) + (p.extra ? extraFee(p) * (p.extra === "up" ? 1 : 0) : 0)));
}
export const finds = (p, u) => p.flaws.filter(() => u() < T.find).length;
export const finish = p => { const c = due(p); p.paid += c; p.done = true; return -c; };

// ── THE LONG RUN: one building after another ──
/** careful: looks at who's on the site before she signs, takes the bank's paper, answers him well, knocks on every column, has it fixed, a permit for
 *  the extra floor or none at all, sells in somebody's own words; gets out when the suitcase stands in the booth.
 *  careless: signs whatever poster is up, argues so-so, knocks when she thinks of it, never asks for the bank's paper.
 *  greedy: an envelope for every hollow column, the extra floor on nobody's paper, always to the end. */
export const PLAYERS = {
    careful: { reads: 0.92, bank: 0.85, wins: 0.86, knocks: 0.95, hush: 0, extra: "real", extraP: 0.45, haggle: ["good", "good", "good", "plain"], mins: 3.4 },
    careless: { reads: 0.3, bank: 0.1, wins: 0.55, knocks: 0.35, hush: 0.3, extra: "", extraP: 0.15, haggle: ["plain", "bad", "good"], mins: 2.6 },
    greedy: { reads: 0.1, bank: 0, wins: 0.6, knocks: 1, hush: 1, extra: "", extraP: 1, haggle: ["plain", "bad"], mins: 2.4 },
};
/** One building by a policy → { net, days, mins, how } */
export function play(P, seed, u, tired = 0) {
    const p = blank(seed), any = L => L[Math.floor(u() * L.length)]; let net = 0, days = 1, mins = P.mins;
    net += buy(p, u() < P.bank);
    while (true) {
        const s = signs(p);
        if (p.f > 0 && s.bags && u() < P.reads) { const v = worth(p, { found: finds(p, u), haggle: any(P.haggle), tired }); return { net: net + v, days, mins: mins + 1.5, how: "out in time" }; }
        if (p.f >= T.floors) break;
        days++; mins += P.mins; const c = floor(p, u() < P.wins); net += c;
        if (p.gone) return { net: net + worth(p), days, mins, how: "gone" };
        if (p.fault != null && c) { const knows = u() < P.knocks; net += settle(p, !knows ? "miss" : u() < P.hush ? "hush" : "fix"); }
        if (p.f === T.floors - 1 && !p.extra && c && u() < P.extraP) { if (P.extra === "real") { net -= T.permit; mins += 6; } net += extra(p, P.extra, u()); }
        if (days > 40) break;
    }
    net += finish(p); days++; mins += P.mins; return { net: net + worth(p, { found: finds(p, u), haggle: any(P.haggle), tired }), days, mins, how: "keys" };
}
/** n buildings in a row, `runs` times → { per, mins, perHour, lost (share of buildings that lost coins), days } */
export function simulate(P, { n = 20, runs = 200, seed = 7 } = {}) {
    let s = seed; const u = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647; let net = 0, mins = 0, days = 0, bad = 0, k = 0, first = 0;
    for (let r = 0; r < runs; r++) for (let i = 0; i < n; i++) { const q = play(P, `${r}:${i}:${seed}`, u, i ? T.tired.keep : 0); net += q.net; mins += q.mins; days += q.days; if (q.net < 0) bad++; if (!i) first += q.net; k++; }
    return { per: net / k, once: first / runs, mins: mins / k, perHour: net / mins * 60, days: days / k, lost: bad / k };
}
void cl;
