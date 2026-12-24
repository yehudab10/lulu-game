// features/hands/rules.js — 🙌 the arithmetic of many hands. PURE (no three.js, no ctx): the Node test `handsrules` plays it.
//
// HOW SCREENS AGREE, WITHOUT A REFEREE: every player says only how much SHE has done (her own number, which only grows). Everybody adds
// the numbers up. Told twice, told late, told in another order: the same sum. Somebody who left isn't there to say hers any more, so
// whoever is still there says it for her (`rest`). Nothing can be taken away, so nobody can undo anybody's work.
export const TUNE = {
    share: 0.4,            // n pairs of hands are n^(1 − share) times as quick: 1, 1.5, 1.9, 2.3, 2.6, 2.9
    idle: 0.25,            // somebody who only stands there counts for this much of a hand (so she slows it a little, no more)
    lean: 0.16,            // …and leaning on it does this much a second: nobody is ever stuck
    fresh: 3500,           // ms: not heard from for this long = her hands are off it (her work stays)
    rest: 10,              // how many who left one message carries
    helped: 0.09, helpedMax: 3,      // she helped = she did this share of it, or this many seconds' worth
};
/** One pair of hands alone, per kind: the thing is awkward for one (she drags one end, then the other). */
export const SOLO = { push: 1, count: 1, carry: 0.75, hold: 0.6, chain: 0.7 };
/** period: seconds from beat to beat · good / ok: how close to the beat (s) a pull has to be · step: a chain hands on after this long. */
export const KINDS = {
    push: { period: 1.4, good: 0.2, ok: 0.36 },
    count: { period: 4.2, good: 0.3, ok: 0.55 },
    hold: { period: 1.7, good: 0.24, ok: 0.42 },
    chain: { period: 0.8, good: 0.2, ok: 0.34, min: 3 },
    carry: { sink: 0.15, lift: 0.3, level: 0.72 },
};
export const GOOD = { 3: 1, 2: 0.65, 1: 0.25 };        // what a pull is worth: on the beat · nearly · whenever

/** How much each hand's own work counts when `on` are at it (others: [quality 0…]). One = 1. */
export const gain = others => Math.pow(1 + others.reduce((a, q) => a + (q > 0 ? 1 : TUNE.idle), 0), -TUNE.share);

/** The beat this hand pulls on: { n: which one, off: seconds from it (− early, + late), period }. T: the shared clock in seconds;
 *  i of n: where she stands in the line (only a chain cares: it reaches each in turn). */
export function beat(kind, T, i = 0, n = 1) {
    const K = KINDS[kind] || KINDS.push, line = Math.max(K.min || 1, n), period = kind === "chain" ? K.period * line : K.period, t = T - (kind === "chain" ? (i % line) * K.period : 0), k = Math.round(t / period);
    return { n: k, off: t - k * period, period };
}
/** A press, `off` seconds from the beat → 3 on it · 2 nearly · 1 whenever. */
export const judge = (kind, off) => { const K = KINDS[kind] || KINDS.push, d = Math.abs(off); return d <= K.good ? 3 : d <= K.ok ? 2 : 1; };
/** What one pull is worth, in seconds of one good pair of hands. */
export const pull = (kind, q, period, alone) => period * GOOD[q] * (alone ? SOLO[kind] || 1 : 1);

/** Carry: her corner sinks by itself, ✋ lifts it. lvl 0 on the ground … 1 over her head. */
export const sink = (lvl, dt, T = 0, i = 0) => Math.max(0, lvl - KINDS.carry.sink * (0.75 + 0.5 * Math.sin(T * 0.9 + i * 2.1)) * dt);
export const lift = lvl => Math.min(1.08, lvl + KINDS.carry.lift);
/** …how well it goes at that height, 0.15 … 1 (the wide middle is all good). */
export const level = lvl => { const d = Math.max(0, Math.abs(lvl - KINDS.carry.level) - 0.16); return Math.max(0.15, 1 - d * 2.2); };

/** The sum. need: seconds of one good pair of hands. */
export class Tally {
    constructor(need) { this.need = need; this.w = new Map(); }
    /** Somebody's number (it only ever grows; never more than the whole thing). → did it change? */
    say(uid, w) { if (!uid || !Number.isFinite(w) || w <= 0) return false; w = Math.min(this.need, w); const was = this.w.get(uid) || 0; if (w <= was) return false; if (!this.w.has(uid) && this.w.size >= 60) return false; this.w.set(uid, w); return true; }
    of(uid) { return this.w.get(uid) || 0; }
    get sum() { let s = 0; for (const v of this.w.values()) s += v; return s; }
    get p() { return Math.max(0, Math.min(1, this.sum / this.need)); }
    get done() { return this.sum >= this.need - 1e-6; }
    helped(uid) { return this.of(uid) >= Math.min(TUNE.helpedMax, this.need * TUNE.helped); }
    helpers() { return [...this.w.keys()].filter(u => this.helped(u)); }
}

// ── on the wire: d.mh = [key, uid, grip, work × 10, how well 0…9, "who left"] ──
const UID = /^[a-z0-9]{5}$/, KEY = /^[a-z0-9]{1,8}$/, REST = /^([a-z0-9]{5}[a-z0-9]{3})*$/;
/** The thing's id, short: the same on every screen. */
export function keyOf(id) { let h = 2166136261; const s = String(id); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
const n3 = w => Math.min(46655, Math.max(0, Math.round(w * 10))).toString(36).padStart(3, "0");
/** rest: [[uid, w]…] who isn't there to say it herself, the ones who did most first. */
export function encode({ key, uid, grip, w, q, rest = [] }) {
    const a = [key, uid, grip, Math.round(w * 10), Math.max(0, Math.min(9, Math.round(q)))], r = rest.slice().sort((x, y) => y[1] - x[1]).slice(0, TUNE.rest).map(([u, v]) => u + n3(v)).join("");
    if (r) a.push(r); return a;
}
/** Never trusted: anything odd = null. */
export function decode(a) {
    if (!Array.isArray(a) || a.length < 5 || a.length > 6 || !KEY.test(a[0]) || !UID.test(a[1])) return null;
    for (let i = 2; i < 5; i++) if (!Number.isInteger(a[i]) || a[i] < 0) return null;
    if (a[2] > 11 || a[3] > 46655 || a[4] > 9) return null; const s = a.length > 5 ? a[5] : ""; if (typeof s !== "string" || s.length > TUNE.rest * 8 || !REST.test(s)) return null;
    const rest = []; for (let i = 0; i < s.length; i += 8) rest.push([s.slice(i, i + 5), parseInt(s.slice(i + 5, i + 8), 36) / 10]);
    return { key: a[0], uid: a[1], grip: a[2], w: a[3] / 10, q: a[4], rest };
}
/** Which grip is hers: the one she asked for, unless somebody has it: then whoever's id comes first keeps it, and the other takes the nearest free one.
 *  others: [{ uid, grip }] → the grip, or −1 (no room). */
export function gripFor(uid, want, others, max) {
    const taken = new Set(others.filter(o => o.grip !== want || o.uid < uid).map(o => o.grip)); if (want >= 0 && want < max && !taken.has(want)) return want;
    const all = new Set(others.map(o => o.grip)); let best = -1; for (let g = 0; g < max; g++) if (!all.has(g) && (best < 0 || Math.abs(g - want) < Math.abs(best - want))) best = g; return best;
}
/** Which way it leans: → { x, z } −1…1 (down toward the corners that lag). grips: [{ x, z }] · hands: [{ grip, q 0…9 }] (carry: q = 9 × her height). */
export function tip(grips, hands) {
    if (!hands.length) return { x: 0, z: 0 }; const avg = hands.reduce((a, h) => a + h.q, 0) / hands.length / 9; let x = 0, z = 0;
    for (const h of hands) { const g = grips[h.grip]; if (!g) continue; const l = Math.hypot(g.x, g.z) || 1, d = avg - h.q / 9 + (hands.length === 1 ? -0.35 : 0); x += g.x / l * d; z += g.z / l * d; }
    const c = v => Math.max(-1, Math.min(1, v)); return { x: c(x), z: c(z) };
}

// ── what it's worth ──
/** coins: each helper's own, the same whether she was alone or one of six · free: how many a real day at the full share, then a gentle slope (earn's), never nothing. */
export const PAY = { coins: 30, free: 4, keep: 0.8, floor: 0.1 };
/** Her share of the n-th (0-based) of the day. How many hands there were isn't asked: nobody gains by bringing a second phone. */
export const share = n => Math.max(1, Math.round(PAY.coins * (n < PAY.free ? 1 : Math.max(PAY.floor, Math.pow(PAY.keep, n - PAY.free + 1)))));
const COUNT = ["", "ONE WOMAN", "TWO WOMEN", "THREE WOMEN", "FOUR WOMEN", "FIVE WOMEN", "SIX WOMEN"];
export const HEAD = { pothole: "{N} AND A MINIVAN. CITY SAYS: WHAT POTHOLE?", couch: "{N} AND A COUCH", flipped: "{N} TURN CAR AROUND. OVER, ACTUALLY.", kugel: "{N} CATCH A KUGEL", floor: "{N} CARRY A DANCE FLOOR. THEN DANCE ON IT.", pickle: "{N} HOLD ON TO A PICKLE" };
export const headline = (m, n) => (HEAD[m] || "").replace("{N}", COUNT[Math.max(1, Math.min(6, n | 0))]);

// ── a car across the street (getaway.js) ──
/** How long (s) a cruiser stands at the k-th car (0-based) that blocks its way: each adds, a little less. */
export const holdFor = k => 5 * Math.pow(0.8, k);
/** How likely the one who blocked is noticed herself, the n-th time in a day. */
export const riskOf = n => Math.min(0.75, 0.2 + 0.12 * n);
