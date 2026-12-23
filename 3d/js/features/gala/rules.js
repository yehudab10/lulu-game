// features/gala/rules.js — 🥂 the gala, pure (Node imports it: scripts/tests3d/galarules.js): who is asked, who can't sit with whom
// tonight, whether a quiet evening exists (it always does), what a seating comes to, what it costs, how it ends, what's remembered.
import { CAST, FEUDS, LIKES, TABLES, T, EXTRAS, DAMAGE, HALLS, FOODS, BANDS, ICES, LOTS, MIMI } from "./data.js";

export const SEATS = 3, N = TABLES.length * SEATS;
/** A small seeded dice (the same night after a reload). */
export function dice(seed) { let a = (seed >>> 0) || 1; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const pair = (a, b) => (a < b ? a + "|" + b : b + "|" + a);

/** Twelve people. known: { id: weight } (the ones she really has to do with come first) → { ids, regrets: [ids] } */
export function invite(rnd, known = {}, nRegrets = 2) {
    const all = Object.keys(CAST).concat(["@1", "@2"]), must = all.filter(k => CAST[k] && CAST[k].must).concat(["@1"]);
    const rest = all.filter(k => !must.includes(k)).map(k => ({ k, r: rnd() + (known[k] || 0) })).sort((a, b) => b.r - a.r).map(o => o.k);
    const ids = must.concat(rest.slice(0, N - must.length)), out = rest.slice(N - must.length).filter(k => k === "@2" || CAST[k].no);
    return { ids, regrets: out.slice(0, nRegrets) };
}
/** What's true between them tonight. mem: { "a|b": 1 (made at an earlier party) | -1 (made up) }; news: [[a, b, why, sa, sb]] of this week.
 *  → { feuds: [{ a, b, why, say: [a, b] }], likes: [{ a, b, why }] } */
export function relations(ids, mem = {}, news = []) {
    const has = k => ids.includes(k), feuds = [], likes = [], seen = new Set();
    for (const f of news.concat(FEUDS)) { const [a, b, why, sa, sb] = f, k = pair(a, b); if (!has(a) || !has(b) || seen.has(k) || mem[k] < 0) continue; seen.add(k); feuds.push({ a, b, why, say: [sa, sb] }); }
    for (const k in mem) { const [a, b] = k.split("|"); if (!has(a) || !has(b)) continue; if (mem[k] > 0 && !seen.has(k)) { seen.add(k); feuds.push({ a, b, why: "Since your last party. There was a chair in it.", say: ["You still have my cake on you.", "I'm keeping it. It's EVIDENCE."], made: true }); } if (mem[k] < 0) likes.push({ a, b, why: "Since your last party they have coffee. It's unnatural.", made: true }); }
    for (const [a, b, why] of LIKES) if (has(a) && has(b) && !seen.has(pair(a, b)) && !likes.some(l => pair(l.a, l.b) === pair(a, b))) likes.push({ a, b, why });
    return { feuds, likes };
}
export const minds = id => (CAST[id] && CAST[id].not) || null;
/** A quiet seating (table number per guest) or null. Plain backtracking, the hardest people first. */
export function solve(ids, feuds) {
    const bad = ids.map(a => ids.map(b => feuds.some(f => (f.a === a && f.b === b) || (f.a === b && f.b === a)))), no = ids.map(a => { const m = minds(a); return m ? TABLES.findIndex(t => t.id === m[0]) : -1; });
    const order = ids.map((_, i) => i).sort((x, y) => bad[y].filter(Boolean).length + (no[y] >= 0) - bad[x].filter(Boolean).length - (no[x] >= 0)), at = new Array(ids.length).fill(-1), n = TABLES.map(() => 0);
    const go = k => { if (k === order.length) return true; const i = order[k]; for (let t = 0; t < TABLES.length; t++) { if (n[t] >= SEATS || no[i] === t || order.slice(0, k).some(j => at[j] === t && bad[i][j])) continue; at[i] = t; n[t]++; if (go(k + 1)) return true; at[i] = -1; n[t]--; } return false; };
    return go(0) ? at : null;
}
/** Tonight's twelve and what's between them; a quiet evening always exists (the newest quarrel gives way until it does). */
export function evening(seed, { known = {}, mem = {}, news = [], regrets = 2 } = {}) {
    const g = invite(dice(seed), known, regrets), R = relations(g.ids, mem, news);
    while (R.feuds.length && !solve(g.ids, R.feuds)) R.feuds.pop();
    return Object.assign(g, R);
}
/** What a seating (table per guest, −1 = still standing) comes to. → { bad: [feud + t], grumps: [{ id, t, why }], good: [like + t], faces: [-1|0|1] } */
export function judge(ids, seat, feuds, likes) {
    const t = id => seat[ids.indexOf(id)], together = o => t(o.a) >= 0 && t(o.a) === t(o.b), bad = feuds.filter(together).map(f => Object.assign({ t: t(f.a) }, f)), good = likes.filter(together).map(f => Object.assign({ t: t(f.a) }, f));
    const grumps = ids.map((id, i) => { const m = minds(id); return m && seat[i] >= 0 && TABLES[seat[i]].id === m[0] ? { id, t: seat[i], why: m[1] } : null; }).filter(Boolean);
    const faces = ids.map((id, i) => (seat[i] < 0 ? 0 : bad.some(f => f.a === id || f.b === id) || grumps.some(g => g.id === id) ? -1 : good.some(f => f.a === id || f.b === id) ? 1 : 0));
    return { bad, grumps, good, faces };
}
const fam = f => !!((CAST[f.a] && CAST[f.a].fam) || (CAST[f.b] && CAST[f.b].fam));
/** How the night goes. speech: { me, them, cause } picks. A family quarrel is a scene with food, never a fight.
 *  → { kind: "boring" | "fine" | "brink" | "spat" | "brawl", spark: feud | null, scene: feud | null } */
export function verdict(J, speech = {}) {
    const fights = J.bad.filter(f => !fam(f)), scene = J.bad.find(fam) || null;
    if (fights.length >= 2) return { kind: "brawl", spark: fights[0], scene };
    if (fights.length === 1) return (speech.them | 0) >= 2 ? { kind: "brink", spark: fights[0], scene } : { kind: "spat", spark: fights[0], scene };
    return { kind: scene || J.grumps.length ? "fine" : "boring", spark: null, scene };
}
/** Who's pulled into it, in order: the two, their table, then everybody else's enemy, then whoever's near. Never family. */
export function brawlers(ids, seat, J, V, max = V.kind === "brawl" ? 8 : 3) {
    if (!V.spark) return []; const L = [V.spark.a, V.spark.b], add = id => { if (!L.includes(id) && !(CAST[id] && CAST[id].fam)) L.push(id); };
    ids.forEach((id, i) => { if (seat[i] === V.spark.t) add(id); }); for (const f of J.bad) { add(f.a); add(f.b); } for (const id of ids) add(id); return L.slice(0, max);
}
/** What stays. pulled: how many she got out · in: the brawlers → { "a|b": ±1 } */
export function remember(V, inIt, pulled, rnd) {
    const m = {}; if (V.kind === "brink") m[pair(V.spark.a, V.spark.b)] = -1; if (V.kind !== "spat" && V.kind !== "brawl") return m;
    if (pulled >= 2) m[pair(V.spark.a, V.spark.b)] = -1;
    const others = inIt.filter(k => k !== V.spark.a && k !== V.spark.b); if (V.kind === "brawl" && others.length >= 2) { const i = Math.floor(rnd() * others.length), j = (i + 1 + Math.floor(rnd() * (others.length - 1))) % others.length; if (i !== j) m[pair(others[i], others[j])] = 1; }
    return m;
}

// ── money: a sink, whatever she does ──
const by = (L, id) => L.find(o => o.id === id) || L[0];
export const parts = p => [by(HALLS, p.hall), by(FOODS, p.food), by(BANDS, p.band), by(ICES, p.ice)];
export const quote = p => parts(p).reduce((n, o) => n + o.n, 0);
export const deposit = p => Math.round(quote(p) * T.deposit);
/** The bill at the end. → { rows: [[words, n]], due (after the deposit), total } */
export function bill(p, kind, seed, blooms = 0) {
    const rnd = dice(seed ^ 0x5bd1), q = quote(p), over = T.over[0] + rnd() * (T.over[1] - T.over[0]), rows = [["What we said", q - deposit(p)]], pool = EXTRAS.slice(); let left = Math.round(q * over); const n = 4;
    for (let i = 0; i < n; i++) { const w = pool.splice(Math.floor(rnd() * pool.length), 1)[0], c = i === n - 1 ? left : Math.round(left * (0.25 + rnd() * 0.3)); left -= c; rows.push([w, c]); }
    if (T.dmg[kind]) { const D = DAMAGE[kind], tot = Math.max(T.dmgMin[kind], Math.round(q * T.dmg[kind])); D.forEach((w, i) => rows.push([w, i === D.length - 1 ? tot - Math.floor(tot / D.length) * (D.length - 1) : Math.floor(tot / D.length)])); }
    if (blooms > 0) rows.push([MIMI.bill(blooms), Math.max(T.bloomsMin, Math.round(q * T.blooms)) * blooms]);
    const due = rows.reduce((s, r) => s + r[1], 0); return { rows, due, total: due + deposit(p) };
}
/** What comes in. About forty. */
export const raised = (seed, speech = {}, more = 0) => Math.round(T.raise[0] + dice(seed ^ 0x77)() * (T.raise[1] - T.raise[0])) + (speech.cause | 0) * T.pledge + (more | 0);
/** How many wrote to say no: people get tired of her, and of what the paper says about her. */
export const regretsFor = (since, heat = 0) => Math.min(5, 1 + (since < T.soon ? 3 - Math.max(0, since - 1) : 0) + Math.round(Math.min(1, heat) * 2));

// ── 🔨 the auction ──
/** Tonight's three. */
export const lots = seed => { const r = dice(seed ^ 0x1a7), L = LOTS.slice(), o = []; while (o.length < 3) o.push(L.splice(Math.floor(r() * L.length), 1)[0]); return o; };
/** One lot, beat by beat (a beat ≈ a second): somebody bids a little more, less and less likely; two quiet beats and he remembers who he is.
 *  st: { bid, mine, n, quiet, stares } · → "up" | "quiet" | "off" */
export const newLot = () => ({ bid: 0, mine: false, n: 0, quiet: 0, stares: 0, top: 0 });
export function beat(st, r) {
    if (r() < Math.max(0.12, 0.85 - 0.13 * st.n)) { st.bid += 1 + Math.floor(r() * 3); st.n++; st.quiet = 0; st.mine = false; st.top = Math.max(st.top, st.bid); return "up"; }
    st.quiet++; if (st.quiet >= 3 && !st.mine && st.bid > 0) { st.bid = Math.floor(st.bid / 2); st.quiet = 0; st.n++; return "off"; } return "quiet";
}
/** She looks at somebody till he bids. The third one is under the table. */
export function stare(st, r) { st.stares++; if (st.stares > 2) return false; st.bid += 2 + Math.floor(r() * 3); st.mine = false; st.quiet = 0; st.top = Math.max(st.top, st.bid); return true; }
/** …or she bids herself, and pays it if nobody goes over. */
export function herBid(st) { st.bid += 5; st.mine = true; st.quiet = 0; st.top = Math.max(st.top, st.bid); return st.bid; }
