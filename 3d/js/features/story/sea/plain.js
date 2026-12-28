// features/story/sea/plain.js — THE PLAIN WATER, for a phone that can't keep up. What costs here is each point of the picture, not the triangles: the walls fill all of it and read some twenty places of their tiles for every one. So when pictures come late for a while, the water does with about half of that (uPlain, flow.js): the form, the light, the lip and the foam stay, the smallest layers go. The tiles that move are drawn every third time, the neighbors behind the glass and the people in the puddles in turns.
// The page itself makes the picture coarser when it's slow (stage.js › bad: 90 late ones in a row, more or less). This comes before that, after 45. It glides over in a second and a half, and it stays: water that changes back and forth would be worse than either.
import { F } from "./flow.js";
const LATE = 24, MANY = 45, GLIDE = 1.5;
let was = 0, late = 0, on = false, k = 0;
export const plain = {
    get on() { return on; }, /** for tests, and for trying: &plain=1 */ set(v, now = false) { on = !!v; late = 0; if (now) F.uPlain.value = k = on ? 1 : 0; },
    /** before each picture. dt = seconds on the story's clock; live = is it a real clock? → is it time for what is only drawn every nth time? */
    step(dt, live) {
        const t = performance.now(), ms = t - was; was = t; if (live && !on && ms < 400) { late = ms > LATE ? late + 1 : Math.max(0, late - 1); if (late > MANY) on = true; }
        k = Math.max(0, Math.min(1, k + (on ? dt : -dt) / GLIDE)); F.uPlain.value = k * k * (3 - 2 * k); plain.n = (plain.n || 0) + 1; return (n, turn = 0) => k < 1 || plain.n % n === turn;
    },
};
if (/[?&]plain=1/.test(location.search)) plain.set(true, true);
