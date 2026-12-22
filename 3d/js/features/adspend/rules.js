// features/adspend/rules.js — 💡 the screens' money, PURE (the Node test adspendrules + server/ads.mjs import it). Everything about the companies is
// a function of the world's clock and the shared tape (stocks/rules.js, without her own world's news), so every phone sees the same square
// and not one message is sent. Everything about her own ad takes its week, her record and a seed.
import { ADS } from "../timessq/data.js";
import { JOKES, FACE, COMPANIES, WEEK0, WEEK, DAY, PRICE, TURNS, AUCTION, HEALTH, RESULT, TIERS, LIFT, TASTE, CROOK, STYLES, FIRST, SECOND, PICS, KIND_IDS, LINES, PALS, ROOM, SHIFT, BOSS } from "./data.js";
import { h01, gauss, walk, rowOf, stateAt, eraAt, adResult } from "../stocks/rules.js";
import { ADNEWS, LIFE } from "../stocks/data.js";
import { SCREENS, on } from "../timessq/layout.js";

export const weekOf = T => Math.floor((T - WEEK0) / WEEK);
export const weekAt = w => WEEK0 + w * WEEK;
export const byId = id => COMPANIES.find(c => c.id === id) || null;
const memo = (n, f) => { const M = new Map(); return (...a) => { const k = a.map(x => (x && x.id) || x).join("|"); if (M.has(k)) return M.get(k); if (M.size > n) M.clear(); const v = f(...a); M.set(k, v); return v; }; };
const W1 = weekOf(ADNEWS.from + DAY);            // (the first week whose figures count)

// ── how big a company is, how it's doing ──
/** Coins a day it sells for at T (before what its ads did): follows its shared share price; a private one drifts by the week. */
export const sizeAt = memo(4000, (c, T) => {
    if (!c.t) return c.sales * Math.exp(0.03 * walk("adco:" + c.id, Math.max(0, weekOf(T))));
    const row = rowOf(c.t), s = stateAt(row, T, []); if (s.dead) return 0;
    return c.sales * Math.max(HEALTH.minPrice, Math.pow(s.price / row.p0, 0.7));
});
/** Its health at T → { k (0 dark … 1), why: "" | "tight" | "trouble" | "bust" | "fresh", drop } */
export const healthAt = memo(4000, (c, T) => {
    if (!c.t) { for (let w = weekOf(T) - 3; w <= weekOf(T); w++) if (h01(`adbad:${c.id}:${w}`) < HEALTH.badWeek) { const a = weekAt(w) + h01(`adbadT:${c.id}:${w}`) * WEEK, [d0, d1] = HEALTH.days, n = (d0 + (d1 - d0) * h01(`adbadN:${c.id}:${w}`)) * DAY; if (T >= a && T < a + n) return { k: 0, why: "trouble", drop: 0 }; } return { k: 1, why: "", drop: 0 }; }
    const row = rowOf(c.t), E = eraAt(row, T); if (E.dead) return { k: 0, why: "bust", drop: -1 };
    if (E.e && T - E.start < HEALTH.freshDays * DAY) return { k: HEALTH.fresh, why: "fresh", drop: 0 };
    const a = stateAt(row, Math.max(E.start, T - HEALTH.back * DAY), []), b = stateAt(row, T, []), drop = a.dead || !a.price ? 0 : b.price / a.price - 1;
    return drop <= HEALTH.dark ? { k: 0, why: "trouble", drop } : drop <= HEALTH.tight ? { k: HEALTH.half, why: "tight", drop } : { k: 1, why: "", drop };
});
/** What it puts on the table for week w. */
export const budgetOf = memo(400, (c, w) => { const T = weekAt(w); return sizeAt(c, T) * 7 * c.share * healthAt(c, T).k * AUCTION.scale * (AUCTION.lo + (AUCTION.hi - AUCTION.lo) * h01(`adbid:${c.id}:${w}`)); });

// ── the weekly auction ──
/** Who bought which turn of which screen in week w: { turns: [[id | null × TURNS] a screen], spent: { id: coins }, budget: { id } }. The dearest first; the
 *  one with the most left over (and in the mood) takes it; nobody can pay = "YOUR AD HERE". */
export const auction = memo(60, w => {
    const left = {}, budget = {}, spent = {}; for (const c of COMPANIES) { budget[c.id] = left[c.id] = budgetOf(c, w); spent[c.id] = 0; }
    const lots = []; SCREENS.forEach((S, k) => { for (let t = 0; t < TURNS; t++) lots.push({ k, t, p: PRICE[S.size], o: h01(`adlot:${w}:${k}:${t}`) }); });
    lots.sort((a, b) => b.p - a.p || a.o - b.o);
    const turns = SCREENS.map(() => new Array(TURNS).fill(null));
    for (const l of lots) {
        let best = null, bv = 0;
        for (const c of COMPANIES) { if (left[c.id] < l.p) continue; const v = Math.min(left[c.id], l.p * AUCTION.eager) * (0.5 + h01(`adlike:${w}:${l.k}:${l.t}:${c.id}`)) * (turns[l.k].includes(c.id) ? AUCTION.again : 1); if (v > bv) { bv = v; best = c; } }
        if (best) { turns[l.k][l.t] = best.id; left[best.id] -= l.p; spent[best.id] += l.p; }
    }
    return { turns, spent, budget };
});
/** The same, now: whoever got into trouble since Sunday is off ("": its turn stays empty on the wall, so people SEE it; null = nobody bought that turn, the others fill it). */
export const liveTurns = memo(12, hour => { const T = hour * 3600000, A = auction(weekOf(T)), dark = new Set(COMPANIES.filter(c => healthAt(c, T).k === 0).map(c => c.id)); return A.turns.map(s => s.map(id => (dark.has(id) ? "" : id))); });
export const turnsAt = T => liveTurns(Math.floor(T / 3600000));

// ── how a week's advertising went ──
/** Week w's figures for a company: null (it wasn't up / nothing out yet by T) or { kind: "hit" | "meh" | "flop", z, at }. */
export function campaign(c, w, T = Infinity) {
    const at = weekAt(w) + ADNEWS.at; if (w < W1 || T < at || !auction(w).spent[c.id]) return null;
    const z = c.t ? adResult(c.t, w - W1 + 1) : gauss(`adz:${c.id}:${w}`);
    return { kind: z > RESULT.hit ? "hit" : z < -RESULT.hit ? "flop" : "meh", z, at };
}
/** How much more (a share) it sells at T for its last weeks on the screens. */
export function upliftAt(c, T) { let x = 0; const w = weekOf(T); for (let i = 0; i < 3; i++) { const r = campaign(c, w - i, T); if (r) x += RESULT.sales[r.kind] * Math.max(0, 1 - (T - r.at) / (RESULT.fade * DAY)); } return x; }
export const salesAt = (c, T) => sizeAt(c, T) * (1 + upliftAt(c, T));
/** What the ads do to a ctx.corp company's books on world day `di` (corporate/rules.js › booksOf): income moves by what they brought beyond a usual
 *  week; `ads` = what of its costs went to the screens that day. */
export function booksAds(co, di, income) { const c = COMPANIES.find(x => x.co === co); if (!c) return null; const T = di * DAY + DAY / 2; return { income: Math.round(income * 0.2 * upliftAt(c, T)), ads: Math.round((auction(weekOf(T)).spent[c.id] || 0) / 7) }; }
/** The board Mordy shows: the biggest spenders first, each with its coins, its screens, how it's doing. */
export function boardAt(T) { const w = weekOf(T), A = auction(w), t = turnsAt(T); return COMPANIES.map(c => ({ id: c.id, t: c.t || "", name: c.name, spent: A.spent[c.id], turns: t.flat().filter(x => x === c.id).length, health: healthAt(c, T).why, last: campaign(c, w, T) || campaign(c, w - 1, T) })).sort((a, b) => (b.turns > 0) - (a.turns > 0) || b.spent - a.spent); }

// ── who a screen shows at a moment ──
const MID = SCREENS.map(S => { const p = S.parts[Math.floor(S.parts.length / 2)]; return on(p[0], (p[1] + p[2]) / 2, 1); });
const NEAR = SCREENS.map((_, k) => SCREENS.map((__, q) => q).filter(q => q < k && Math.hypot(MID[q].x - MID[k].x, MID[q].z - MID[k].z) < 45));
/** Round n of the square's rota over `turns` (after the players' ads are in): a third of the screens change a round; never the same picture twice in a
 *  glance when the screen has another turn to show. → [id | null a screen] */
export function rotaNow(turns, n) {
    const out = [];
    turns.forEach((s, k) => { const t0 = Math.floor((n + (k % 3)) / 3) % TURNS; let got = s[t0]; if (got === "") { out.push(null); return; } for (let j = 0; j < TURNS; j++) { const id = s[(t0 + j) % TURNS]; if (id && !NEAR[k].some(q => out[q] === id)) { got = id; break; } } out.push(got); });
    return out;
}

// ── her own ad: the design is a few picks, written as a short code; nothing typed anywhere ──
/** "kugel-1-3-0-7-2" = kind, picture, first word, second word, line, colours. A company's own: "co-nebech". → the ad, or null when it isn't one. */
export function decode(code) {
    const p = String(code || "").split("-");
    if (p[0] === "co") {
        const c = byId(p[1]), f = p.length === 3 && /^f[0-2]$/.test(p[2]) ? +p[2][1] : -1; if (!c || (p.length !== 2 && f < 0)) return null; if (f < 0) return { co: c.id };
        const A = ADS.find(a => a.id === c.id); return { id: "ad:" + p.join("-"), art: "lulu" + f, name: A.name, line: c.lines[0], c1: A.c1, c2: A.c2, ink: A.ink, pat: A.pat, face: c.id };      // ("co-kumquat-f1": her face in Kumquat's ad)
    }
    if (p.length !== 6 || !KIND_IDS.includes(p[0]) || !p.slice(1).every(x => /^\d{1,2}$/.test(x))) return null;
    const [pic, a, b, l, c] = p.slice(1).map(Number), kind = p[0];
    if (p.slice(1).join("-") !== [pic, a, b, l, c].join("-") || !PICS[kind][pic] || !FIRST[a] || !SECOND[kind][b] || !LINES[l] || !PALS[c]) return null;
    const P = PALS[c]; return { id: "ad:" + code, art: PICS[kind][pic], name: `${FIRST[a]} ${SECOND[kind][b]}`, line: LINES[l].t, c1: P[0], c2: P[1], ink: P[2], pat: P[3], kind, style: LINES[l].s, crook: LINES[l].crook || "" };
}
/** What the box takes for a night: a shop's own ad, or one of the box's three pictures ("pic-0"). */
export function decodeNight(code) { const m = /^pic-(\d)$/.exec(String(code || "")); if (m) return JOKES[+m[1]] ? Object.assign({ id: "ad:" + code }, JOKES[+m[1]]) : null; const d = decode(code); return d && d.kind ? d : null; }
/** The week's company that would like a known face (one that is up and well), the look it hopes for, the pay. gigs = weeks she did one. */
export function faceOffer(w, fame, gigs = []) { if (fame < FACE.ask) return null; const L = COMPANIES.filter(c => auction(w).spent[c.id] > 0), c = L[Math.floor(h01(`adface:${w}`) * L.length)], n = gigs.filter(g => w - g < FACE.weeks).length; return c && !gigs.includes(w) ? { co: c.id, name: c.name, want: Math.floor(h01(`adlook:${w}`) * 3), pay: Math.round((FACE.base + FACE.per * Math.min(100, fame)) * Math.pow(FACE.thin, n)) } : null; }
export const encode = d => [d.kind, d.pic, d.a, d.b, d.l, d.c].join("-");
/** What a week on a tier costs when `sold` of that size are already out (it climbs with every one: only so many walls). */
export const priceOf = (tier, sold = 0, listed = false) => { const t = TIERS[tier]; return Math.round(t.price * (listed ? t.listed : 1) * Math.pow(1 + t.up, sold) / 5) * 5; };

/** The bookings [{ id, tier, code, at, until }] that are up at T, oldest first, ROOM different ones at once (more: they take turns, SHIFT long). */
export function upNow(list, T) {
    const L = (list || []).filter(b => TIERS[b.tier] && b.at <= T && b.until > T && decode(b.code)).sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : 1));
    const codes = [...new Set(L.map(b => b.code))]; if (codes.length <= ROOM) return L;
    const s = Math.floor(T / SHIFT) % codes.length, now = new Set(Array.from({ length: ROOM }, (_, i) => codes[(s + i) % codes.length])); return L.filter(b => now.has(b.code));
}
/** The players' ads into the companies' turns: a booking gets the first turn of the next screen of its size, and a second one while there's room. → a new
 *  table whose entries may be codes ("ad:…") */
export function place(turns, up) {
    const out = turns.map(s => s.slice()), n = {}; if (!up.length) return out;
    const per = {}; for (const b of up) per[b.tier] = (per[b.tier] || 0) + 1;
    for (const b of up) { const on = TIERS[b.tier].on, i = n[b.tier] = (n[b.tier] || 0) + 1, k = SCREENS.findIndex(s => s.id === on[(i - 1) % on.length]), d = decode(b.code), what = d.co || d.id, t = Math.floor((i - 1) / on.length) % TURNS; out[k][t] = what; if (per[b.tier] <= on.length) out[k][2] = what; }
    return out;
}

// ── what her ad brings ──
/** The styles, best first, with this week's crowd (the same for everybody). */
export const tasteOf = w => STYLES.slice().sort((a, b) => h01(`adtaste:${w}:${b}`) - h01(`adtaste:${w}:${a}`));
/** An ad's quality: the week's taste × luck × her good name (0 … 1.25, playershops' rep multiplier) × how often this very ad ran before. */
export function qualityOf({ code, w, seed, rep = 1, ran = 0 }) {
    const d = decode(code); if (!d) return 0; if (d.co || d.face) return 1;
    const q = TASTE.rank[tasteOf(w).indexOf(d.style)] * (1 + TASTE.luck * (h01(`adluck:${seed}`) * 2 - 1)) * TASTE.rep * rep * (d.crook ? TASTE[d.crook] : 1);
    return Math.max(TASTE.floor, q * Math.max(0.5, Math.pow(TASTE.wear, ran)));
}
/** What her orders' margin is multiplied by with these ads up [{ tier, q }]: every one adds, each a little less. */
export const liftOf = ads => 1 + LIFT.top * (1 - Math.exp(-(ads || []).reduce((s, a) => s + TIERS[a.tier].reach * a.q, 0)));
export const verdict = q => (q >= 1.1 ? "hit" : q >= 0.72 ? "meh" : "flop");
/** Crooked: the chance this one is found (what kinds, the heat so far), the fine. */
export const oddsOf = (kinds, heat) => (kinds.length ? Math.min(CROOK.max, kinds.reduce((s, k) => s + CROOK[k], 0) + CROOK.step * heat) : 0);
export const fineOf = paid => Math.max(CROOK.min, Math.round(paid * CROOK.fine));
export const heatAt = (h, w) => (h ? Math.max(0, h.n - CROOK.fade * (w - h.w)) : 0);
/** The boss's decision for her company: how it comes out (seeded). */
export function bossResult(kind, seed) { const B = BOSS[kind]; return h01(`adboss:${seed}`) < B.win ? { kind: "hit", income: B.hit, rep: B.rep } : { kind: "flop", income: B.flop, rep: kind === "splash" ? -2 : 0 }; }
export { h01, LIFE };
