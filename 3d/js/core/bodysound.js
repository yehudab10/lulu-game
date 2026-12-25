// core/bodysound.js — 👂 WHAT A BODY DOES THAT CAN BE HEARD (ci/soundsync). The animation says it in the very frame it happens, so a sound
// can't drift from the picture again (footsteps had a clock of their own; the walk was re-timed twice and they no longer met).
//   BODY.foot(person, speed, how)    a foot came down: how 1 = a step, < 1 = a small one (shifting her weight, standing)
//   BODY.hand(person, what)          her hands did something: HANDS below, and the clap / the applause pose
//   BODY.saidAt                      when a room's or an item's own synth last sounded (interiors/fx.js): what the hands do is already covered
// Who listens: features/life/steps.js (what it sounds like, how near). Nobody listening = one look at a null.
export const BODY = { foot: null, hand: null, saidAt: -1e9 };
/** A gesture (core/people.js › GESTURES) → the moments in it (its own k, 0…1) that can be heard. Read off each gesture's curve: the palms are
 *  together at the top of `c`, the broom is mid-stroke where `w` crosses 0, a thing is down where the back is bent most. */
export const HANDS = {
    clap: ["clap", 0.05, 0.25, 0.45, 0.65, 0.85],
    sweep: ["swish", 0.2, 0.45, 0.7],
    place: ["tap", 0.45],
    pat: ["pat", 0.125, 0.375, 0.625, 0.875],
    facepalm: ["pat", 0.2],
    dig: ["rustle", 0.07, 0.214, 0.357, 0.5, 0.643, 0.786],
    rummage: ["rustle", 0.3],
    write: ["scratch", 0.15, 0.42, 0.7],
    eat: ["bite", 0.115, 0.448, 0.78],
    drink: ["gulp", 0.4, 0.56],
    toss: ["whoof", 0.42], swat: ["whoof", 0.42], swing: ["whoof", 0.45],
};
/** The gesture `name` went from k0 to k1 in this frame. */
export function handsOf(person, name, k0, k1) {
    const H = HANDS[name]; if (H === undefined) return;
    for (let i = 1; i < H.length; i++) if (k0 < H[i] && k1 >= H[i]) { BODY.hand(person, H[0]); return; }
}
/** The clapping pose: palms together at every top of sin(15 t). */
export const CLAP_W = 15;
export const clapped = (t0, t1) => Math.floor(t0 * CLAP_W / (2 * Math.PI) - 0.25) !== Math.floor(t1 * CLAP_W / (2 * Math.PI) - 0.25);
