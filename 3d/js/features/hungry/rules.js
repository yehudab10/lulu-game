// features/hungry/rules.js — pure (no ctx, no DOM, no THREE): the pot, the emptiest bowl, who points at whom, how somebody vanishes. Test: hungryrules.
import { CAST, N } from "./data.js";

export function dice(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const LULU = "lulu", CAP = 2.0, POT = 12, EMPTY = 0.05;
const T = Object.fromEntries(CAST.map(c => [c.id, c]));
/** The way the pot goes: six, whoever plays (Lulu; at a table of friends: [their ids]), the rest who are still there. */
export const order = (gone, players = [LULU]) => { const ids = CAST.map(c => c.id); return ids.slice(0, 6).concat(players, ids.slice(6)).filter(i => !gone.includes(i)); };

// ── 🥣 the soup ──
/** The pot goes round as far as it can. poured: { player: ladles } of whoever has had their turn. → { bowls, pot, turn: the player it stands at now | null (it has been round) } */
export function round(gone, poured = {}, players = [LULU]) {
    const b = {}; let pot = POT;
    for (const id of order(gone, players)) { const pl = players.includes(id); if (pl && poured[id] == null) return { bowls: b, pot, turn: id }; const n = Math.max(0, Math.min(pot, pl ? Math.min(CAP, poured[id]) : T[id].take)); b[id] = n; pot -= n; }
    return { bowls: b, pot, turn: null };
}
/** What everybody before her pours. → { bowls, pot } */
export const before = gone => round(gone);
/** …and everybody after her, from what she left in it. */
export function after(gone, bowls, pot) { const b = Object.assign({}, bowls), O = order(gone); for (const id of O.slice(O.indexOf(LULU) + 1)) { const n = Math.max(0, Math.min(pot, T[id].take)); b[id] = n; pot -= n; } return { bowls: b, pot }; }
/** She pours n of hers into somebody's. Never spills, never below nothing. → how much went */
export function give(b, to, n, from = LULU) { const k = Math.max(0, Math.min(n, b[from], CAP - b[to])); b[from] -= k; b[to] += k; if (b[from] < 0.02) { b[from] = 0; } return k; }
/** When she has given to somebody, who else does (once). → [[from, to, n]] */
export function followers(b, to) { const out = []; for (const [id, n] of [["rivka", 0.2], ["lazer", 0.4], ["malka", 0.15]]) if (id !== to && b[id] != null && b[id] - n > b[to] * 0.5 && b[to] < 0.8) out.push([id, to, n]); return out; }
/** She asks somebody for some. → how much they give (0 = no). gave: has she given to anybody? */
export function beg(id, b, gave) { const c = T[id]; if (c.asleep || c.host) return 0; if (c.kind >= 0.9) return Math.min(b[id] / 2, 0.3); if (id === "lazer" && gave) return 0.4; return 0; }
/** The plates are cleared. → { out, why: "low" | "full", abish: his was the emptiest and they looked again } */
export function emptiest(b) {
    const ids = Object.keys(b), E = ids.filter(i => i !== "abish"), none = E.filter(i => b[i] <= EMPTY);
    if (none.length >= 2) { const F = E.slice().sort((x, y) => b[y] - b[x]); return { out: F[0], why: "full", none, abish: false }; }
    const S = E.slice().sort((x, y) => b[x] - b[y] || (T[x] ? 0 : 1) - (T[y] ? 0 : 1));
    return { out: S[0], why: "low", none, abish: b.abish != null && b.abish < b[S[0]] - 1e-6 };
}
/** What they remember of it: { id: ±n }. gave: { id: ladles } · took: what she poured herself · out: who had to go. */
export function soupTrust(gone, { took = 1, gave = {}, out = null, why = "low" }) {
    const m = {}, up = (id, n) => { if (T[id] && !gone.includes(id) && id !== out) m[id] = (m[id] || 0) + n; };
    const total = Object.values(gave).reduce((a, b) => a + b, 0);
    for (const c of CAST) {
        if (gave[c.id] > 0.12) up(c.id, c.kind < -0.5 ? 1 : 2);
        if (total > 0.12 && c.kind >= 0.5) up(c.id, 1);
        if (took < 0.1) up(c.id, c.kind > 0 ? 2 : 1);
        if (took > 1.35 && c.kind > -0.5) up(c.id, c.take < 1.2 ? -2 : -1);
        if (why === "full" && out !== LULU) up(c.id, 1);
    }
    return m;
}

// ── 🥄 the spoon, and everybody points ──
/** Who somebody can't stand anyway (nothing to do with her). */
const SORE = { edna: ["perel", "tannen"], tannen: ["shmelke", "krantz"], shmelke: ["edna", "tamar"], lazer: ["edna", "perel"], tamar: ["perel", "krantz"], malka: ["edna", "tamar"], rivka: ["perel", "edna"], krantz: ["tannen", "tamar"], perel: ["edna", "malka"], nochum: ["krantz", "perel"], abish: ["tamar", "edna"] };
/**
 * Everybody points. st: { alive: [ids], trust: { id: n }, spoon: id | "lulu" | "tray", owned: she said so herself, told: [ids she told], blamed: { id: n }, seen: [ids who saw her hand], hers: id she points at, seed }
 * For several players: players: [ids], picks: { player: target } (instead of hers), trusts: { player: { id: n } } (instead of trust), actor: whose spoon story it is.
 * → { by: { voter: target }, n: { target: count }, out }
 */
export function votes(st) {
    const r = dice(st.seed || 1), A = st.alive, by = {}, n = {}, players = st.players || [LULU], actor = st.actor || players[0], picks = st.picks || (st.hers ? { [players[0]]: st.hers } : {}), trustOf = p => (st.trusts ? st.trusts[p] || {} : st.trust || {}), all = A.concat(players), isP = t => players.includes(t);
    const feel = (v, t) => {
        const c = T[v]; let s = r() * 0.6;
        const i = (SORE[v] || []).indexOf(t); if (i >= 0) s += 1.5 - i * 0.5;
        if (isP(t)) { const q = trustOf(t)[v] || 0, hers = t === actor; s += 0.7 - q * 0.9; if ((st.seenBy ? st.seenBy[t] || [] : hers ? st.seen || [] : []).includes(v)) s += 2.6; if (st.seenBy && st.blamed && st.blamed[t]) s += 0.8 * Math.min(3, st.blamed[t]); if (hers && st.owned) s += c.kind > 0 ? -1.4 : 0.9; else if (st.spoon === t) s += c.how === "nice" ? 2.4 : 3; if (hers && (st.told || []).includes(v) && !st.owned) s -= c.kind > 0 ? 0.8 : 0; }
        else { if (st.spoon === t && !st.owned) s += c.how === "nice" ? 1.8 : 3; if (st.blamed && st.blamed[t] && (trustOf(actor)[v] || 0) >= 0) s += 0.8 * Math.min(3, st.blamed[t]); if (T[t].host) s -= 9; if (st.envy && st.envy[t]) s += st.envy[t]; }
        for (const p of players) if (picks[p] === t && t !== v) { const q = trustOf(p)[v] || 0; if (q >= 2) s += 2.2; else if (q === 1) s += 0.9; }
        return s;
    };
    const cast = (v, t) => { by[v] = t; n[t] = (n[t] || 0) + 1; };
    for (const p of players) if (picks[p] && picks[p] !== p) cast(p, picks[p]);
    for (const p of st.aprons || []) if (all.includes(picks[p])) cast(p, picks[p]);          // (excused friends still have a finger)
    for (const v of A.filter(v => T[v].how !== "sheep").concat(A.filter(v => T[v].how === "sheep"))) {
        let best = null, bs = -1e9; for (const t of all) { if (t === v) continue; const s = feel(v, t) + (T[v].how === "sheep" ? (n[t] || 0) * 0.55 : 0); if (s > bs) { bs = s; best = t; } }
        cast(v, best);
    }
    // (a tie: whoever has the spoon; else whoever isn't Lulu)
    const S = Object.keys(n).sort((a, b) => n[b] - n[a] || (b === st.spoon ? 1 : 0) - (a === st.spoon ? 1 : 0) || (isP(a) ? 1 : 0) - (isP(b) ? 1 : 0));
    return { by, n, out: S[0] };
}
/** Does somebody see her hand? They see 100° in front of them, 5 m. who: [{ id, x, z, ry }] · not: the one whose pocket it is */
export function lookers(who, x, z, not = null) { return who.filter(w => { if (w.id === not || w.asleep) return false; const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz); if (d > 5 || d < 0.01) return false; return (dx * Math.sin(w.ry) + dz * Math.cos(w.ry)) / d > 0.64; }).map(w => w.id); }
/** Is she behind them? (their pocket's there) */
export const behind = (w, x, z) => { const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(w.ry) + dz * Math.cos(w.ry)) / d < -0.25; };

// ── 🍮 evening two ──
/** Who can't walk across by himself: whoever sleeps, else the kindest who is left (his foot's asleep, that's all). */
export const sleeper = alive => { const A = alive.filter(i => !T[i].host); return A.find(i => T[i].asleep) || A.slice().sort((a, b) => T[b].kind - T[a].kind)[0]; };
/** The soufflé hall. carried: she took him along · fell: soufflés she woke (3 = the House has seen enough) · trust. → { out, helped: a friend carried him the last bit } */
export function crossed(alive, { carried, fell, trust = {} }) {
    const S = sleeper(alive), pal = alive.find(i => i !== S && !T[i].host && (trust[i] || 0) >= 3); if (fell >= 3) return pal && carried ? { out: worst(alive, trust, [S, pal]), helped: pal } : { out: LULU, helped: null };
    return { out: carried ? worst(alive, trust, [S]) : S, helped: null };
}
/** The one who pushed past everybody (the greediest who is left). */
const worst = (alive, trust, not) => alive.filter(i => !T[i].host && !not.includes(i)).sort((a, b) => T[a].kind - T[b].kind || (trust[a] || 0) - (trust[b] || 0))[0];
/** Who sits down with her at the dessert: whoever she matters to most, for better or worse. */
export const partner = (alive, trust = {}) => alive.filter(i => !T[i].host && !T[i].asleep).sort((a, b) => Math.abs(trust[b] || 0) - Math.abs(trust[a] || 0) || T[b].kind - T[a].kind)[0];
/** Does the partner leave the plate in the middle? What they remember decides; not knowing, their character and a coin of the seed. */
export function shares(id, trust = {}, seed = 1) { const q = trust[id] || 0; if (q >= 2) return true; if (q <= -1) return false; return dice(seed * 31 + 7)() < 0.5 + T[id].kind * 0.4 + q * 0.2; }
/** One dessert, two forks. → who goes: [ids] (nobody shared = both; both shared = somebody from the other pair, who took it all). */
export function forks(alive, who, she, they, trust = {}) { if (she && they) return [worst(alive, trust, [who])].filter(Boolean); if (she) return [LULU]; if (they) return [who]; return [who, LULU]; }
/** Whom she has to say something true about: three of them, by the evening's seed. */
export const toasted = (alive, seed = 1) => { const r = dice(seed * 17 + 3); return alive.filter(i => !T[i].host).map(i => [i, r()]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(a => a[0]); };
/** right of n: she knew who they were. */
export const knew = (right, n) => right * 2 > n;

// ── 🥂 the other side of the glass ──
/** What a guest may send down, and what it does to whoever gets it (nobody likes the one who's liked upstairs; soup is shared round). */
export const GIFTS = { umbrella: 1.6, sock: 1.1, salt: 0.7, soup: -1.4 };
/** Six strangers: who can't stand whom tonight, before anything comes down. */
export const moods = (ids, seed) => { const r = dice(seed * 7 + 5); return Object.fromEntries(ids.map(i => [i, r() * 2.4])); };
/** 🎩 She runs the evening: HOST.cut a person excused, the potatoes first; every one more is remembered by more people, and it cools slowly. */
export const HOST = { cut: 450, potatoes: 300, heat: [0.04, 0.07, 0.12, 0.2], cool: 0.12, fine: 1500, max: 4 };
export const heatOf = n => HOST.heat.slice(0, n).reduce((a, b) => a + b, 0);
/** The evening's sum: n excused, heat before, u = the dice (0…1). → { take, heat, raid, pay (what the law takes) } */
export function hosted(n, heat, u) { const take = n * HOST.cut, h = Math.min(0.95, heat + heatOf(n)), raid = n > 0 && u < h; return { take, heat: raid ? 0 : h, raid, pay: raid ? take + HOST.fine : 0 }; }
export const cooled = (heat, days) => Math.max(0, heat - HOST.cool * Math.max(0, days));
/** A long run of evenings: n a time, one every `every` played days (0 = again the same day). → coins an evening */
export function hostSim({ n, every, runs = 4000, evenings = 12, seed = 5 }) { const r = dice(seed); let sum = 0; for (let k = 0; k < runs; k++) { let h = 0; for (let e = 0; e < evenings; e++) { h = cooled(h, every); const o = hosted(n, h, r()); sum += o.take - HOST.potatoes - o.pay; h = o.heat; } } return sum / runs / evenings; }

// ── 🕳️ how somebody vanishes: their own way if it's still free, never one twice ──
export const WAYS = ["dome", "tongs", "carpet", "trap", "lights", "chairOff", "mail", "clock", "door", "dumb", "paint", "cholent"];
export function wayOf(id, used) { const w = T[id] && T[id].vanish; if (WAYS.includes(w) && !used.includes(w)) return w; return WAYS.slice(1).find(x => !used.includes(x)) || WAYS[1 + used.length % (WAYS.length - 1)]; }

// ── 👯 friends at one table: every screen has the same inputs, so every screen has the same evening (friends.js) ──
/** Who isn't there tonight, so that they are twelve with the friends. */
export const absent = n => ["zelnik", "krantz", "tamar", "shmelke"].slice(0, Math.max(1, Math.min(4, n)));
/** The minute before the plates go, everybody at once. bowls after the pot · gaves: { player: { to: ladles } }. A friend's gift can be passed on. → { b, gave: { player: { to: what really went } } } */
export function shared(bowls, gaves, players) {
    const b = Object.assign({}, bowls), left = {}, gave = {}; for (const p of players) { gave[p] = {}; left[p] = Object.entries(gaves[p] || {}).filter(([to, n]) => to !== p && b[to] != null && n > 0).sort((x, y) => (x[0] < y[0] ? -1 : 1)); }
    for (let k = 0, on = true; on && k < 6; k++) { on = false; for (const p of players) for (const r of left[p]) { const m = Math.min(r[1], b[p] || 0, CAP - b[r[0]]); if (m > 1e-6) { give(b, r[0], m, p); r[1] -= m; gave[p][r[0]] = (gave[p][r[0]] || 0) + m; on = true; } } }
    return { b, gave };
}
/** …and the kind ones after them. → [[from, to, n]], done to b */
export function moved(b, gave) { const out = [], did = new Set(); for (const p of Object.keys(gave).sort()) for (const to of Object.keys(gave[p]).sort()) if (gave[p][to] > 0.12) for (const [f, t, n] of followers(b, to)) if (!did.has(f)) { did.add(f); const m = give(b, t, n, f); if (m > 0) out.push([f, t, m]); } return out; }
/** Whose pocket it's in. rows: { player: { n: how often it has been moved, w, owned, seen, blame } }: the last move counts; nobody has moved it = `first`. */
export function pocket(rows, first) { let best = { n: 0, w: first, owned: false }; for (const p of Object.keys(rows).sort()) { const r = rows[p]; if (r && r.w && (r.n > best.n || (r.n === best.n && r.owned))) best = { n: r.n, w: r.w, owned: !!r.owned }; } return best; }
/** One dessert, as many forks as there are friends. picks: { player: "share" | "take" }. → { out: [ids], how: "all" | "one" | "forks", taker } */
export function dessertOf(left, picks, alive, trust = {}) {
    const T_ = left.filter(p => picks[p] === "take"); if (!T_.length) return { out: [worst(alive, trust, [])].filter(Boolean), how: "all", taker: null };
    if (T_.length === 1 && left.length > 1) return { out: left.filter(p => p !== T_[0]), how: "one", taker: T_[0] }; return { out: T_, how: "forks", taker: null };
}

/** The one envelope a save has. */
export const envelope = paid => (paid ? 0 : N.envelope);
/** …and the one purse (she's the last at the table), or what's collected in a bib (she served dessert). One of them, once a save. */
export const purse = (how, had) => (had ? 0 : how === "won" ? N.purse : how === "dessert" ? N.bib : 0);
/** Is she somebody Mr. Swain sees as hungry? */
export const hungry = f => f.coins < N.broke || f.debt > f.coins;
export { T as BY };
