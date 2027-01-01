// features/athome/edgerow.js — 7.3: EVERYTHING SLIDES, AND A FINGER STOPS IT. A row of houses, one behind the other, on their way down: only the numbers, for the small ones on the table and the large ones in the window (edge.js draws both). No three.js in here; node can play it.
//     const R = new Row({ n })      R.step(dt) · R.at[i]: how far down number i is (in houses; 0 is where the finger is) · R.holds(i, on): a finger in front of it, or it's taken away · R.pushes(i): somebody pushes it back up: it goes, and comes back, and three others with it, faster · R.near(x): which one is nearest to there
//     first: where number 0 begins, end: where whoever's gone out of the picture turns up again at the other end
//     R.bumps: how often two have come together since the last time one looked; R.stuck: how many are standing behind a finger
//     const L = new Late(R, secs): the same row, half a second later (the window) · L.step(dt) · L.at
// NOBODY GOES OVER THE EDGE, and nobody's lost: whoever has gone out of the picture comes again at the other end as somebody else.
/** v: how fast they slide, houses a second · gap: from one to the next when nothing's in the way · least: how close they get when they bump · up: how far a push goes, how fast · back: how much faster they come back, and for how long */
export const ROW = { v: 0.19, gap: 1.12, least: 0.86, up: 0.75, upv: 1.5, back: 3.4, rush: 1.3 };
export class Row {
    constructor({ n = 9, first = 3.4, end = 4.7 } = {}) { this.n = n; this.end = end; this.at = Array.from({ length: n }, (_, i) => first - i * ROW.gap); this.order = this.at.map((_, i) => i); this.held = new Set(); this.up = new Array(n).fill(0); this.fast = new Array(n).fill(0); this.touch = new Array(n).fill(false); this.bumps = 0; this.k = 1; this.turns = new Array(n).fill(0); }
    /** who's in front of whom: order[0] is farthest down */
    holds(i, on = true) { if (on) this.held.add(i); else this.held.delete(i); return this; }
    pushes(i) { this.held.delete(i); this.up[i] = ROW.up; const p = this.order.indexOf(i); for (let q = p; q < Math.min(this.n, p + 4); q++) this.fast[this.order[q]] = -1; return this; }
    near(x) { return this.order.reduce((b, i) => (Math.abs(this.at[i] - x) < Math.abs(this.at[b] - x) ? i : b), this.order[0]); }
    get stuck() { let k = 0; for (let q = 0; q < this.n; q++) { const i = this.order[q]; if (this.held.has(i)) { k = 0; for (let p = q + 1; p < this.n && this.touch[this.order[p]]; p++) k++; return k; } } return 0; }
    step(dt) {
        const A = this.at, O = this.order, rising = this.up.some(q => q > 0); for (let q = 0; q < this.n; q++) {
            const i = O[q]; let v = ROW.v * this.k; if (this.fast[i] < 0 && !rising) this.fast[i] = ROW.rush; if (this.fast[i] > 0) { this.fast[i] -= dt; v *= 1 + (ROW.back - 1) * Math.min(1, this.fast[i] / (ROW.rush * 0.4)); }
            if (this.held.has(i)) { v = 0; } else if (this.up[i] > 0) { const d = Math.min(this.up[i], ROW.upv * dt); this.up[i] -= d; A[i] -= d; continue; }
            let x = A[i] + v * dt; if (q > 0) { const most = A[O[q - 1]] - ROW.least; if (x >= most) { x = Math.max(Math.min(A[i], x), most); if (!this.touch[i]) { this.touch[i] = true; if (Math.abs(A[i]) < 6) this.bumps++; } } else if (x < most - 0.05) this.touch[i] = false; } A[i] = x;
        }
        // (pushed up, it pushes whoever's behind it)
        for (let q = 1; q < this.n; q++) { const i = O[q], most = A[O[q - 1]] - ROW.least; if (A[i] > most) A[i] += (most - A[i]) * Math.min(1, dt * 14); }
        const f = O[0]; if (A[f] > this.end && !this.held.has(f)) { O.push(O.shift()); A[f] = A[O[this.n - 2]] - ROW.gap; this.touch[f] = false; this.fast[f] = 0; this.turns[f]++; }
    }
}
export class Late {
    constructor(R, secs = 0.5) { this.R = R; this.secs = secs; this.t = 0; this.log = []; this.at = [...R.at]; this.turns = [...R.turns]; }
    step(dt) { this.t += dt; this.log.push([this.t, [...this.R.at], [...this.R.turns]]); while (this.log.length > 1 && this.log[1][0] <= this.t - this.secs) this.log.shift(); if (this.log[0][0] <= this.t - this.secs || this.log.length < 3) [, this.at, this.turns] = this.log[0]; }
}
