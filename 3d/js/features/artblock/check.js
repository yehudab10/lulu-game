// features/artblock — THE SELF-CHECK. Nobody could time the new look on every phone, so each phone times it itself: its own frames on TODAY,
// then on NEW, on the same block. Clearly slower on NEW = this device keeps today's look. Nobody is told and nobody sees it: the look only ever
// changes while the block is out of the picture. This file knows nothing of the game (no imports): numbers in, decision out. Test: artblockcheck.
//
// WHAT IS COMPARED  windows of 30 frames, the two longest of each thrown away (a hitch), the rest averaged; then the MEDIAN of the windows. (The
//   median of single frames would hide the usual trouble on a screen capped at 60: every third frame missed is still "16.7 ms" in the middle.)
//   Only like with like: on foot / in the car, along / across the avenue, day / night, the same resolution (the key).
// SLOWER MEANS  ≥ 12 % AND ≥ 1.5 ms a frame longer AND above three quarters of today's own windows. 12 % is 60 → 53 fps, the first drop somebody
//   might feel, and about twice what the same street differs from itself; 1.5 ms so that 120 → 107 fps is no reason; the third so that a street
//   that jumps about by itself proves nothing.
// HEAT  a phone gets slower as it plays, and NEW always comes second: so NEW passes on one comparison, but fails only when TODAY, timed AGAIN
//   after it, is quick again. Today just as slow = the phone is hot, not the look.
export const LOOK = 1;          // ← the version of the look. Raise it when the look gets cheaper or changes a lot: every device then looks again.
export const RULE = { win: 30, drop: 2, a: 10, match: 8, again: 6, ratio: 1.12, ms: 1.5, badRatio: 1.6, badMs: 8, bad: 3, most: 48, lost: 40, rounds: 3, settle: 1000, stale: 600000, keep: 40, strikes: 2 };
const sorted = l => l.slice().sort((a, b) => a - b), at = (s, q) => s[Math.min(s.length - 1, Math.floor(s.length * q))];
export const median = l => { const s = sorted(l), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };

/** Frames → windows, by key. */
export class Times {
    constructor() { this.by = {}; this.open = []; this.key = null; this.n = 0; }
    /** a break (the view changed, a menu, a hitch of loading): the half-full window is no good */
    cut() { this.open.length = 0; }
    add(ms, key) {
        if (!(ms > 0) || ms > 1000) return this.cut(); if (key !== this.key) { this.cut(); this.key = key; }
        this.open.push(ms); if (this.open.length < RULE.win) return;
        const s = sorted(this.open), k = s.slice(0, s.length - RULE.drop), L = this.by[key] || (this.by[key] = []); L.push(k.reduce((a, b) => a + b, 0) / k.length); if (L.length > RULE.keep) L.shift(); else this.n++; this.cut();
    }
}
/** How NEW did against TODAY, only where both were seen → { n: matching windows, ratio, ms, over } */
export function compare(today, now) {
    let n = 0, r = 0, d = 0, over = 0, a = 0, b = 0;
    for (const k of Object.keys(now.by)) {
        const A = today.by[k], B = now.by[k]; if (!A || A.length < 2 || B.length < 2) continue; const w = Math.min(A.length, B.length), ma = median(A), mb = median(B);
        n += w; r += Math.log(mb / ma) * w; d += (mb - ma) * w; a += ma * w; b += mb * w; if (mb > at(sorted(A), 0.75)) over += w;
    }
    return n ? { n, ratio: Math.exp(r / n), ms: d / n, over: over / n, today: a / n, now: b / n } : { n: 0, ratio: 1, ms: 0, over: 0, today: 0, now: 0 };
}
/** THE DECISION on one comparison: "slow" | "fine" | null (not enough seen yet). */
export function judge(c, need = RULE.match) {
    if (c.n >= RULE.bad && c.ratio >= RULE.badRatio && c.ms >= RULE.badMs && c.over > 0.5) return "slow";          // (awful: no need to wait for the rest)
    if (c.n < need) return null; return c.ratio >= RULE.ratio && c.ms >= RULE.ms && c.over > 0.5 ? "slow" : "fine";
}

/** One device's check, frame by frame. `shown` = is NEW standing (the caller draws what this says); it changes only while the block isn't seen. */
export class Check {
    constructor(settle = RULE.settle) { this.settle = settle; this.shown = false; this.round = 0; this.result = null; this.fresh(0); }
    fresh(t) { this.phase = "today"; this.A = new Times(); this.B = new Times(); this.C = new Times(); this.t0 = t; }
    get want() { return this.result ? this.result.look === "new" : this.phase === "new"; }
    end(look, why, c) { this.result = { look, why, today: +c.today.toFixed(1), now: +c.now.toFixed(1), n: c.n, sure: why !== "unsure" }; }
    /** t: now (ms) · ms: this frame's length · key: what is being looked at, how · seen: is it in the picture (then nothing changes) · ok: a frame that counts (it is in the picture; no loading, menu, scene) */
    step(t, ms, { key, seen, ok }) {
        if (!seen && this.shown !== this.want) { this.shown = this.want; this.at = 0; }
        if (this.result) return; const L = this.phase === "today" ? this.A : this.phase === "new" ? this.B : this.C;
        if (!ok) { this.at = 0; L.cut(); return; } if (!this.at) this.at = t;
        if (this.shown !== this.want || t - this.at < this.settle) { L.cut(); return; }
        L.add(ms, key);
        if (this.phase === "today") { if (this.A.n >= RULE.a) { this.phase = "new"; this.t0 = t; } return; }
        if (t - this.t0 > RULE.stale) { if (++this.round >= RULE.rounds) this.end("new", "unsure", compare(this.A, this.B)); else this.fresh(t); return; }          // (minutes ago: another street, another heat)
        if (this.phase === "new") {
            const c = compare(this.A, this.B), j = judge(c); if (j === "fine") this.end("new", "fine", c); else if (j === "slow") { this.phase = "again"; this.t0 = t; }
            else if (this.B.n >= RULE.lost) { if (++this.round >= RULE.rounds) this.end("new", "unsure", c); else this.fresh(t); }
        } else {
            const c = compare(this.C, this.B), j = judge(c, RULE.again); if (j) this.end(j === "slow" ? "today" : "new", j === "slow" ? "slow" : "heat", c);
            else if (this.C.n >= RULE.lost) this.end("new", "unsure", c);
        }
    }
}

// ── what this device remembers (its own storage, never the save: a save travels to her other devices) ──
export const KEY = "luluLook";
/** The note a device keeps → { v, tiers: { medium: result }, no: "lost" | "memory" | "died", live, strikes }. Another version's note is thrown away. */
export function readNote(store) { try { const n = JSON.parse(store.getItem(KEY)); if (n && n.v === LOOK && n.tiers) return n; } catch (e) { /* no storage, or nonsense in it */ } return { v: LOOK, tiers: {} }; }
export function writeNote(store, n) { try { store.setItem(KEY, JSON.stringify(n)); } catch (e) { /* private mode: it looks again next time */ } return n; }
/** At the start: did the page die last time while NEW stood (a phone short of memory closes it without a word)? Twice = today's look. */
export function wake(n) { if (n.live) { n.live = 0; n.strikes = (n.strikes || 0) + 1; if (n.strikes >= RULE.strikes) n.no = "died"; } return n; }
/** What the note says for a graphics level: "today" | "new" | null (not looked yet). */
export function known(n, tier) { return n.no ? "today" : n.tiers[tier] ? n.tiers[tier].look : null; }
/** Too little memory to try at all? (Only some browsers say; an iPhone doesn't: there wake() has to do.) */
export const short = nav => !!(nav && nav.deviceMemory && nav.deviceMemory <= 2);
