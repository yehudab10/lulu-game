// features/fivemin/headway.js — HANDS THAT LEAD NOWHERE. Every scene helps whoever does nothing; whoever did something, only the wrong thing over and over (the same button, the stick against a wall, a foot on the brake), was never helped: any hand at all set the clock back to nothing.
//     on foot      const w = new Headway();   w.tick(dt, metres still to go) → seconds since she last got a step nearer than ever before;   w.gone: long enough
//     at the wheel const g = new Ground();    g.tick(dt, x, z, gas) → true: she has been in the same spot long enough, and the car goes on as it does for somebody whose hands are in her lap; until it's well away and her foot is on the gas again
/** patience: so many seconds of that · step: what counts as nearer (m) · spot: how large "the same spot" is, away: how far from it the wheel is hers again (m) */
export const HEAD = { patience: 26, step: 0.6, spot: 12, away: 30 };
export class Headway {
    constructor() { this.clear(); }
    clear() { this.best = Infinity; this.lost = 0; }
    tick(dt, left) { if (left < this.best - HEAD.step) { this.best = left; this.lost = 0; } else this.lost += dt; return this.lost; }
    get gone() { return this.lost > HEAD.patience; }
}
export class Ground {
    constructor() { this.t = 0; this.on = false; this.x = this.z = null; }
    tick(dt, x, z, gas) {
        const d = this.x == null ? Infinity : Math.hypot(x - this.x, z - this.z); if (this.on ? d > HEAD.away && gas : d > HEAD.spot) { this.x = x; this.z = z; this.t = 0; this.on = false; } else if ((this.t += dt) > HEAD.patience) this.on = true; return this.on;
    }
}
