// core/groups.js — which corners belong together, by a row of whole numbers each (ci/glowup6). The lighter copies of people and cars
// (homes/skinrig.js › thinSkin, core/thin.js) wrote those rows as text, thousands a figure, all in the frame she drove into a town.
//   const G = new Groups(8, n); G.k[0] = …; … const id = G.id();      ids come in the order the rows are first seen, as with a Map
export class Groups {
    constructor(width, most) { let c = 16; while (c < most * 2) c *= 2; this.w = width; this.k = new Int32Array(width); this.mask = c - 1; this.slot = new Int32Array(c).fill(-1); this.rows = new Int32Array(most * width); this.n = 0; }
    /** The group of the row in `k` (a new one when it hasn't been seen: then `n` grew). */
    id() {
        const { k, w, mask, slot, rows } = this; let h = 0x9E3779B9 | 0;
        for (let i = 0; i < w; i++) { h = Math.imul(h ^ k[i], 0x85EBCA6B); h ^= h >>> 13; }
        for (let s = h & mask; ; s = (s + 1) & mask) {
            const g = slot[s];
            if (g < 0) { slot[s] = this.n; rows.set(k, this.n * w); return this.n++; }
            let i = 0; const o = g * w; while (i < w && rows[o + i] === k[i]) i++;
            if (i === w) return g;
        }
    }
}
/** A little time a frame for shapes that can wait a moment (a lighter copy: until it is there the full one is drawn): `may()` before each,
 *  true for the first, then while less than `ms` went. */
export class FrameTime {
    constructor(ms) { this.ms = ms; this.used = 0; this.done = 0; }
    frame() { this.used = 0; this.done = 0; }
    may() { return !this.done || this.used < this.ms; }
    spend(fn) { const t = performance.now(); try { return fn(); } finally { this.used += performance.now() - t; this.done++; } }
}
