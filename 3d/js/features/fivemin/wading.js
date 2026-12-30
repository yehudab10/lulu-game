// features/fivemin/wading.js — THROUGH THE WATER, WITH A HAND ON A ROPE (chapter 6, 6.6): how each of them walks when it's up to their ankles. Nobody totters and nobody slips: slow because it's water, upright because they've made up their minds.
//   p.pose("wade"); p.update(dt, { walk: 0.5 })    the step for water: a foot comes up out of it, goes over it, goes in flat. walk: 0 and they stand (pose "wade" does for that too; "hold" is the same with the free arm still)
//   p.lift = 0.16          how high the foot comes, in metres (null: their own, WALKS below). For water of 0.08 … 0.10 their own is right; deeper: the depth + 0.05
//   p.wetTo(0.12)          wet from below, up to that height (any number 0 … 0.5, any time)
//   p.splash = f(side, x, z, out)          called when a foot goes in (out: false) and when it comes out (true); x, z in the world. For rings and drops, and the sound
//   the rope: at their left, 0.28 from the middle, the hand closes round it 0.80 high (ROPE). Held there without your doing anything; p.hand = { x, y, z, w: 1, left: true } takes it to any point of the world instead
export const ROPE = { x: 0.28, y: 0.80, z: 0.07 };
/** stride: two steps, in metres (at 0.5 m/s one step is stride / 1.16 s). lift: as above. press: how much of the weight goes over the foot that stands. push: how far the body waits behind the step and then goes after it */
export const WALKS = {
    // he goes first. Long, even steps, each one finished before the next; the arm goes with it
    zaidy: { stride: 0.66, lift: 0.135, press: 0.030, push: 0.022, bob: 0.010, roll: 0.030, wide: 0.076, out: 0.12, water: 1 },
};
/** poses `wade` and `hold` for somebody whose standing pose is `B` (feet, back, head); at: where the wrist is so that the palm's on the rope; free: what the other arm does (a pose's R), `live` as in any pose */
export function inWater(who, B, at, free, live) {
    const L = { h: at, e: [1, -0.25, -0.75], f: [0.62, -0.74, 0.26], p: [-0.70, -0.70, 0.08], g: 0.80, ix: 0.78, th: 0.80, rope: true }, step = WALKS[who];
    return { wade: { ...B, L, R: free, step, live }, hold: { ...B, L, R: { ...free, free: false }, step, live } };
}
