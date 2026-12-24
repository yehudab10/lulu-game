// features/hungry/rules.js — pure (no ctx, no DOM, no THREE): the pot, the emptiest bowl, who points at whom, how somebody vanishes. Test: hungryrules.
import { CAST, N } from "./data.js";

export function dice(seed) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const LULU = "lulu", CAP = 2.0, POT = 12, EMPTY = 0.05;
const T = Object.fromEntries(CAST.map(c => [c.id, c]));
/** The way the pot goes: six, Lulu, the rest who are still there. */
export const order = gone => { const ids = CAST.map(c => c.id); return ids.slice(0, 6).concat([LULU], ids.slice(6)).filter(i => !gone.includes(i)); };

// ── 🥣 the soup ──
/** What everybody before her pours. → { bowls, pot } */
export function before(gone) { const b = {}; let pot = POT; for (const id of order(gone)) { if (id === LULU) break; const n = Math.min(pot, T[id].take); b[id] = n; pot -= n; } return { bowls: b, pot }; }
/** …and everybody after her, from what she left in it. */
export function after(gone, bowls, pot) { const b = Object.assign({}, bowls), O = order(gone); for (const id of O.slice(O.indexOf(LULU) + 1)) { const n = Math.max(0, Math.min(pot, T[id].take)); b[id] = n; pot -= n; } return { bowls: b, pot }; }
/** She pours n of hers into somebody's. Never spills, never below nothing. → how much went */
export function give(b, to, n) { const k = Math.max(0, Math.min(n, b[LULU], CAP - b[to])); b[LULU] -= k; b[to] += k; if (b[LULU] < 0.02) { b[LULU] = 0; } return k; }
/** When she has given to somebody, who else does (once). → [[from, to, n]] */
export function followers(b, to) { const out = []; for (const [id, n] of [["rivka", 0.2], ["lazer", 0.4], ["malka", 0.15]]) if (id !== to && b[id] != null && b[id] - n > b[to] * 0.5 && b[to] < 0.8) out.push([id, to, n]); return out; }
/** She asks somebody for some. → how much they give (0 = no). gave: has she given to anybody? */
export function beg(id, b, gave) { const c = T[id]; if (c.asleep || c.host) return 0; if (c.kind >= 0.9) return Math.min(b[id] / 2, 0.3); if (id === "lazer" && gave) return 0.4; return 0; }
/** The plates are cleared. → { out, why: "low" | "full", abish: his was the emptiest and they looked again } */
export function emptiest(b) {
    const ids = Object.keys(b), E = ids.filter(i => i !== "abish"), none = E.filter(i => b[i] <= EMPTY);
    if (none.length >= 2) { const F = E.slice().sort((x, y) => b[y] - b[x]); return { out: F[0], why: "full", none, abish: false }; }
    const S = E.slice().sort((x, y) => b[x] - b[y] || (x === LULU ? 1 : y === LULU ? -1 : 0));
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
 * → { by: { voter: target }, n: { target: count }, out }
 */
export function votes(st) {
    const r = dice(st.seed || 1), A = st.alive, by = {}, n = {}, trust = st.trust || {}, all = A.concat([LULU]);
    const feel = (v, t) => {
        const c = T[v], q = trust[v] || 0; let s = r() * 0.6;
        const i = (SORE[v] || []).indexOf(t); if (i >= 0) s += 1.5 - i * 0.5;
        if (t === LULU) { s += 0.7 - q * 0.9; if ((st.seen || []).includes(v)) s += 2.6; if (st.owned) s += c.kind > 0 ? -1.4 : 0.9; else if (st.spoon === LULU) s += c.how === "nice" ? 2.4 : 3; if ((st.told || []).includes(v) && !st.owned) s -= c.kind > 0 ? 0.8 : 0; }
        else { if (st.spoon === t && !st.owned) s += c.how === "nice" ? 1.8 : 3; if (st.blamed && st.blamed[t] && q >= 0) s += 0.8 * Math.min(3, st.blamed[t]); if (T[t].host) s -= 9; }
        if (t === st.hers && q >= 2) s += 2.2; else if (t === st.hers && q === 1) s += 0.9;
        return s;
    };
    const cast = (v, t) => { by[v] = t; n[t] = (n[t] || 0) + 1; };
    if (st.hers) cast(LULU, st.hers);
    for (const v of A.filter(v => T[v].how !== "sheep").concat(A.filter(v => T[v].how === "sheep"))) {
        let best = null, bs = -1e9; for (const t of all) { if (t === v) continue; const s = feel(v, t) + (T[v].how === "sheep" ? (n[t] || 0) * 0.55 : 0); if (s > bs) { bs = s; best = t; } }
        cast(v, best);
    }
    // (a tie: whoever has the spoon; else whoever isn't Lulu)
    const S = Object.keys(n).sort((a, b) => n[b] - n[a] || (b === st.spoon ? 1 : 0) - (a === st.spoon ? 1 : 0) || (a === LULU ? 1 : 0) - (b === LULU ? 1 : 0));
    return { by, n, out: S[0] };
}
/** Does somebody see her hand? They see 100° in front of them, 5 m. who: [{ id, x, z, ry }] · not: the one whose pocket it is */
export function lookers(who, x, z, not = null) { return who.filter(w => { if (w.id === not || w.asleep) return false; const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz); if (d > 5 || d < 0.01) return false; return (dx * Math.sin(w.ry) + dz * Math.cos(w.ry)) / d > 0.64; }).map(w => w.id); }
/** Is she behind them? (their pocket's there) */
export const behind = (w, x, z) => { const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(w.ry) + dz * Math.cos(w.ry)) / d < -0.25; };

// ── 🕳️ how somebody vanishes: their own way if it's still free, never one twice ──
export const WAYS = ["dome", "tongs", "carpet", "trap", "lights", "chairOff", "mail", "clock", "door", "dumb", "paint", "cholent"];
export function wayOf(id, used) { const w = T[id] && T[id].vanish; if (WAYS.includes(w) && !used.includes(w)) return w; return WAYS.slice(1).find(x => !used.includes(x)) || WAYS[1 + used.length % (WAYS.length - 1)]; }

/** The one envelope a save has. */
export const envelope = paid => (paid ? 0 : N.envelope);
/** Is she somebody Mr. Swain sees as hungry? */
export const hungry = f => f.coins < N.broke || f.debt > f.coins;
export { T as BY };
