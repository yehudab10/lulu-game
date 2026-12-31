// features/fivemin/headway.js — HANDS THAT LEAD NOWHERE. Every scene helps whoever does nothing; whoever did something, only the wrong thing over and over (the same button, the stick against a wall, a foot on the brake), was never helped: any hand at all set the clock back to nothing.
//     on foot      const w = new Headway();   w.tick(dt, metres still to go) → seconds since she last got a step nearer than ever before;   w.gone: long enough
//     at the wheel lap.js; and Jam, below
/** patience: so many seconds of that · step: what counts as nearer (m) · jam: so long the car wants to go on and stands, lets: so long it waits after backing up (s) · push: so long her own gas leads nowhere until the brake backs up again, free: for so long (s) */
export const HEAD = { patience: 26, step: 0.6, jam: 3, lets: 2, push: 1, free: 3 };
export class Headway {
    constructor() { this.clear(); }
    clear() { this.best = Infinity; this.lost = 0; }
    tick(dt, left) { if (left < this.best - HEAD.step) { this.best = left; this.lost = 0; } else this.lost += dt; return this.lost; }
    get gone() { return this.lost > HEAD.patience; }
}
/** THE CAR DRIVES BY ITSELF, AND SOMEBODY STANDS ACROSS ITS WAY (4.7: it had run into a driver who was turning; from then on he stood there, and it pushed against him for good). It backs up a little, and he drives on: nobody's car breaks down in this story.
 *  Whoever still stands there the third time is taken away. Only while nobody's hands are on anything. (homeward.js backs up by itself on its own lines) */
export class Jam {
    constructor() { this.t = 0; this.back = 0; this.n = 0; this.free = 0; this.push = 0; this.out = 0; }
    tick(ctl, dt, car, hands, traffic, own = ctl) {
        const v = car.speed;
        // (her own hands, and the car stands against something: between the rows the brake only stops, so there was no way back out of it. own: HER pedals, not what the scene makes of them: a scene that has parked the car keeps it)
        if (hands) { this.t = this.back = 0; if (own.throttle > 0.2 && ctl.throttle > 0.2) { this.push = v < 0.5 ? this.push + dt : 0; if (this.push > HEAD.push) this.out = HEAD.free; } if (this.out > 0) { this.out -= dt; if (own.brake > 0.05 && !(own.throttle > 0.05) && ctl.brake > 0.05) ctl.hold = false; } return; } this.push = 0;
        if (this.back > 0) { this.back -= dt; Object.assign(ctl, this.back > HEAD.lets ? { throttle: 0, brake: 0.7, hold: false, steer: 0 } : { throttle: 0, brake: 1, hold: true }); return; }
        if (v > 2 && (this.free += dt) > 4) this.n = 0; if (ctl.throttle > 0.2 && v < 0.5) { this.free = 0; if ((this.t += dt) > HEAD.jam) { this.t = 0; this.n++; this.back = HEAD.lets + 1.5; const near = traffic ? traffic.cars.filter(o => Math.hypot(o.x - car.pos.x, o.z - car.pos.z) < 8) : []; for (const o of near) { if (this.n > 2) traffic.remove(o); else if (o.hit) { o.hit = false; o.speed = 0; o.spinV = 0; } } } } else this.t = 0;
    }
}
