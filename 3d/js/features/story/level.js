// features/story/level.js — KEEP IT LEVEL (chapter 1, the lentils) and ROCK IT (the baby in the dough bowl): two quiet things for one thumb. Level: it wants to slop now and then: hold then, let go when it's calm; who grips all the time
// begins to shake. A little may go over the edge, and it goes on. Rock: hold, let go, hold. The sums know nothing of the page: test storyegypt.
export function makeLevel({ rnd = Math.random, easy = () => false } = {}) {
    const S = { a: 0, surge: 0, calm: 1.4, grip: 0, spilled: 0, touched: false, phase: 0 };
    return Object.assign(S, {
        /** → "spill" | null. a = how near the edge, 0…1 */
        step(dt, down) {
            if (down) S.touched = true; S.phase += dt * (5 + 6 * S.a); if (S.surge > 0) { S.surge -= dt; if (S.surge <= 0) S.calm = (1.5 + rnd() * 1.3) * (easy() ? 1.4 : 1); } else if ((S.calm -= dt) <= 0) S.surge = 1.1;
            S.grip = down ? S.grip + dt : Math.max(0, S.grip - dt * 2); const up = S.surge > 0 ? (down ? -1.5 : (S.touched ? 0.95 : 0.75) * (easy() ? 0.7 : 1)) : -0.45, shake = S.grip > 2 ? 1.1 : 0; S.a = Math.max(0, Math.min(1.05, S.a + (shake || up) * dt));
            if (S.a >= 1) { S.a = 0.35; S.surge = 0; S.calm = 2.4; S.grip = 0; if (S.spilled < 3) { S.spilled++; return "spill"; } } return null;
        },
    });
}
/** swings = how many good ones until he sleeps. Without a press her foot does it. */
export function makeRock({ swings = 6, idle = 4 } = {}) {
    const S = { x: 0, v: 0, n: 0, idle: 0, done: false }; let was = false, t = 0;
    return Object.assign(S, { step(dt, down) { t += dt; S.idle = down ? 0 : S.idle + dt; const own = S.idle > idle, d = own ? (S.idle - idle) % 1.8 < 0.9 : down; S.v += ((d ? 1 : -1) * 0.9 - S.x) * 9 * dt - S.v * 2.6 * dt; S.x += S.v * dt; if (d !== was) { if (t > 0.35 && t < 2.6) S.n++; t = 0; was = d; } S.n += dt * 0.3;      /* (whoever only taps: he gets there too, a little later) */ if (S.n >= swings) S.done = true; return S.done; } });
}
