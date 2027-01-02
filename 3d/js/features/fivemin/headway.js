// features/fivemin/headway.js — HANDS THAT LEAD NOWHERE. Every scene helps whoever does nothing; whoever did something, only the wrong thing over and over (the same button, the stick against a wall, a foot on the brake), was never helped: any hand at all set the clock back to nothing.
//     on foot      const w = new Headway();   w.tick(dt, metres still to go) → seconds since she last got a step nearer than ever before;   w.gone: long enough
//     at the wheel lap.js and free.js
/** patience: so many seconds of that · step: what counts as nearer (m) */
export const HEAD = { patience: 26, step: 0.6 };
export class Headway {
    constructor() { this.clear(); }
    clear() { this.best = Infinity; this.lost = 0; }
    tick(dt, left) { if (left < this.best - HEAD.step) { this.best = left; this.lost = 0; } else this.lost += dt; return this.lost; }
    get gone() { return this.lost > HEAD.patience; }
}
