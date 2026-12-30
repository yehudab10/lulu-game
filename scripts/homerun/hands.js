// scripts/homerun/hands.js — ONE THUMB, FOUR WAYS OF READING IT. No three.js, no page: gets down / move / up in pixels and seconds, says { nudge (m), steer (-1 … 1), jump, lane (-1 | 1), held }. thumbs.mjs plays them with bad thumbs.
//   drag   she goes as far as the finger went, and stays there · a tap or a flick up: jump
//   flick  one short push to a side: over to the other row, in one leap · a tap or a flick up: jump
//   stick  a stick under the thumb, wherever it lands: she goes sideways as long as it's held · a tap or a flick up: jump
//   spring the finger down: she tenses. She goes where it goes, and letting go is the jump
//   now    touching is the jump, at once; and where the finger goes from there, she goes: a push to a side turns the jump into a leap to the other row. Without lifting it one can push again
// The first four, as one builds them the first time: tap[0] px, tap[1] s decide whether it was a tap at all. (thumbs.mjs: that's what a clumsy thumb trips over.)
export const H = { drag: 12, flick: 26, up: 30, tap: [16, 0.3], stick: 46 };
export class Hand {
    constructor(way = "now", width = 390, rules = {}) { this.way = way; this.w = width; this.K = { ...H, ...rules }; this.D = null; this.out = this.none(); }
    none() { return { nudge: 0, steer: 0, jump: false, lane: 0, held: false }; }
    down(x, y, t) { this.D = { x, y, x0: x, y0: y, t, far: 0, done: false, ax: x }; if (this.way === "now") this.out.jump = true; }
    move(x, y, t) {
        const D = this.D, K = this.K, o = this.out; if (!D) return; const m = (x - D.x) * K.drag / this.w; D.x = x; D.y = y; const dx = x - D.x0, dy = y - D.y0; D.far = Math.max(D.far, Math.hypot(dx, dy));
        if (this.way === "now") { const q = x - D.ax; if (Math.abs(q) > K.flick) { o.lane = Math.sign(q); D.ax = x; } else if (D.last && Math.sign(x - D.ax) !== D.last && Math.abs(q) < 4) D.ax = x; D.last = Math.sign(m) || D.last; return; }
        if (this.way !== "spring" && !D.up && dy < -K.up && -dy > Math.abs(dx) * 1.1) { D.up = D.done = true; o.jump = true; return; }
        if (this.way === "drag" || this.way === "spring") o.nudge += m;
        if (this.way === "flick" && !D.done && Math.abs(dx) > K.flick && Math.abs(dx) > Math.abs(dy)) { D.done = true; o.lane = Math.sign(dx); }
    }
    up(x, y, t) { const D = this.D, K = this.K; if (!D) return; this.D = null; if (this.way === "now") return; if (this.way === "spring") { this.out.jump = true; return; } if (!D.done && D.far < K.tap[0] && t - D.t < K.tap[1]) this.out.jump = true; }
    lost() { this.D = null; }
    /** what it was, since the last time one asked */
    take() { const o = this.out; this.out = this.none(); if (this.D) { o.held = true; if (this.way === "stick") o.steer = Math.max(-1, Math.min(1, (this.D.x - this.D.x0) / this.K.stick)); if (Math.abs(o.steer) < 0.15) o.steer = 0; } return o; }
}
