// features/fivemin/wading.js — THROUGH THE WATER, WITH A HAND ON A ROPE (chapter 6, 6.6): how each of them walks when it's up to their ankles, and how they get down into it. Nobody totters and nobody slips: slow because it's water, upright because they've made up their minds.
//   p.pose("wade"); p.update(dt, { walk: 0.5 })    the step for water: a foot comes up out of it, goes over it, goes in flat. walk: 0 and they stand (pose "wade" does for that too; "hold" is the same with the free arm still)
//   p.lift = 0.16          how high the foot comes, in metres (null: their own, WALKS below). For water of 0.08 … 0.10 their own is right; deeper: the depth + 0.05
//   p.wetTo(0.12)          wet from below, up to that height (any number 0 … 0.5, any time)
//   p.splash = f(side, x, z, out)          called when a foot goes in (out: false) and when it comes out (true); x, z in the world. For rings and drops, and the sound
//   the rope: at their left, the hand closes round it. Where, is ROPES[who] ({ x, y, z } in their own metres: x beside the middle of them, y the height). Held there without your doing anything; p.hand = { x, y, z, w: 1, left: true } takes it to any point of the world instead
//   stepDown(p, { steps, secs, pole })     down into the water, sideways, a hand on the pole. A promise. See there
export const ROPE = { x: 0.28, y: 0.80, z: 0.07 };
/** (whoever is taller has it higher; how far in front of them the hand is, is their own affair: the rope runs through there too) */
export const ROPES = { zaidy: ROPE, bubbe: { x: 0.34, y: 0.67, z: 0.13 }, leibish: { x: 0.29, y: 0.82, z: 0.13 }, bathrobe: { x: 0.37, y: 0.92, z: 0.13 }, fraidy: { x: 0.36, y: 0.80, z: 0.17 }, mirel: { x: 0.32, y: 0.80, z: 0.13 }, judge: { x: 0.35, y: 0.93, z: 0.13 }, feldstein: { x: 0.38, y: 0.77, z: 0.16 }, tuvia: { x: 0.37, y: 0.90, z: 0.14 } };
/** stride: two steps, in metres (at 0.5 m/s one step is stride / 1.16 s). lift: as above. press: how much of the weight goes over the foot that stands. hem: how far a hem goes along with the knee (1: it lies on it). push: how far the body waits behind the step and then goes after it */
export const WALKS = {
    // he goes first. Long, even steps, each one finished before the next; the arm goes with it
    zaidy: { stride: 0.66, lift: 0.135, press: 0.030, push: 0.022, bob: 0.010, roll: 0.030, wide: 0.076, out: 0.12, water: 1 },
    // short legs, and she isn't going to be last: one, two, one, two, the coat held up out of it
    bubbe: { stride: 0.54, lift: 0.128, press: 0.024, push: 0.012, bob: 0.012, roll: 0.052, wide: 0.084, out: 0.20, hem: 0.95, water: 1 },
    // a box on his head: everything above his hips stays where it is, his knees do the work
    leibish: { stride: 0.60, lift: 0.130, press: 0.020, push: 0.006, bob: 0.003, roll: 0.010, wide: 0.062, out: 0.20, hem: 0.42, water: 1 },
    // the stomach first, and no hurry. He pushes the water, it doesn't push him
    bathrobe: { stride: 0.84, lift: 0.138, press: 0.046, push: 0.030, bob: 0.014, roll: 0.040, wide: 0.098, out: 0.26, hem: 0.80, water: 1 },
    // she walks it as she walks everything: the lamp in the other hand, and nobody is asked
    mirel: { stride: 0.60, lift: 0.130, press: 0.020, push: 0.010, bob: 0.007, roll: 0.026, wide: 0.066, out: 0.16, hem: 0.90, water: 1 },
    // quick and neat, her knees high: these are her good slippers
    fraidy: { stride: 0.50, lift: 0.136, press: 0.018, push: 0.008, bob: 0.010, roll: 0.034, wide: 0.066, out: 0.12, hem: 0.80, water: 1 },
    // long legs, and he looks where he puts them
    judge: { stride: 0.74, lift: 0.136, press: 0.026, push: 0.016, bob: 0.008, roll: 0.018, wide: 0.072, out: 0.16, hem: 0.80, water: 1 },
    // flat and heavy: it's a road, whatever is on top of it
    feldstein: { stride: 0.56, lift: 0.130, press: 0.034, push: 0.016, bob: 0.010, roll: 0.046, wide: 0.096, out: 0.24, water: 1 },
    // rubber boots, and he's been in worse
    tuvia: { stride: 0.70, lift: 0.132, press: 0.032, push: 0.020, bob: 0.011, roll: 0.036, wide: 0.086, out: 0.22, water: 1 },
};
const sin = Math.sin, cos = Math.cos, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = clamp(k), k * k * (3 - 2 * k));

// ───────────── down a step ─────────────
/** p stands up there; its .obj goes to where they'll stand down here, looking the way they'll walk on, BEFORE you call this (they don't jump: this takes care of it).
 *  steps: where they go down from, the highest first: [how high above the water's ground, how far behind .obj]. The bus: [[0.40, 0.70], [0.19, 0.34]]; one step at a door: [[0.35, 0.36]]
 *  secs: for one step. pole: { x, z } of what they hold on to, in .obj's own metres (x < 0: at their right). They turn to it, the foot that's outside goes first, the other comes after, then the hand lets go.
 *  (their right hand's on it, whatever it does in the water; the left one does that so long)
 *  Afterwards: pose "hold" or "wade" (they turn forward by themselves). */
export function stepDown(p, { steps = [[0.35, 0.36]], secs = 1.5, pole = { x: -0.30, z: -0.26 } } = {}) {
    p.pose("down", 0.5); const at = steps.map(([h, b]) => [h, -b]), [h, z] = at[0]; p.hip0.y += h; p.hip0.z += z; if (p.feet0) for (const s of "LR") if (p.feet0[s].length) { p.feet0[s][1] += h; p.feet0[s][2] += z; } at.push([0, 0]); return new Promise(done => { p.steps = { at, secs, pole, done, in: {} }; });
}
const ASIDE = -1.25, START = 0.42;
/** how a body goes from one step to the next: u 0 … 1 -> the foot that goes first, the other, the hips: [height, forward] */
function between(A, B, u) {
    const foot = k => [lerp(A[0], B[0], ease((k - 0.36) / 0.64)) + 0.045 * sin(Math.PI * clamp(k / 0.62)), lerp(A[1], B[1], ease(k / 0.72))];
    return [foot(clamp((u - 0.10) / 0.42)), foot(clamp((u - 0.54) / 0.42)), [lerp(A[0], B[0], ease((u - 0.18) / 0.38)) - 0.020 * sin(Math.PI * clamp(u)), lerp(A[1], B[1], ease((u - 0.16) / 0.46)) - 0.018 * sin(Math.PI * clamp(u / 0.26))]];
}
const spun = ([x, y, z], a) => [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)];
const descends = (S, t, p) => {
    const D = p.steps || { at: [[0, 0], [0, 0]], secs: 1, pole: null, in: {} }, n = D.at.length - 1, T = Math.max(0, t - START) / D.secs, i = Math.min(n - 1, Math.floor(T)), u = clamp(T - i), [a, b, m] = between(D.at[i], D.at[i + 1], u), y = ASIDE;
    S.turn = [S.turn[0], S.turn[1] + y, S.turn[2]]; S.hips[1] += m[0]; S.hips[2] += m[1]; S.fL = [0, a[0], a[1] + 0.066, y + 0.16, 0]; S.fR = [0.010, b[0], b[1] - 0.066, y - 0.16, 0];
    for (const s of "LR") { const q = S[s]; if (q.in) continue; q.h = spun(q.h, y); q.h[1] += m[0]; q.h[2] += m[1]; q.e = spun(q.e, y); if (q.f) { q.f = spun(q.f, y); q.p = spun(q.p, y); } }
    if (D.pole) {          // (as long as it's within reach)
        const g = -1, q = S.R, hs = p.info.hs, sh = p.at0.armR, c = spun([sh.x, 0, 0.02], y), dx = D.pole.x - c[0], dz = D.pole.z - (c[2] + m[1]), d = Math.hypot(dx, dz) || 1, R = p.len.up + p.len.fo + 0.05 * hs, k = 1 - ease((d / R - 0.86) / 0.14), fx = dx / d, fz = dz / d;
        const f = [fx * 0.96, 0.22, fz * 0.96], pn = [-g * fz, 0, g * fx], h = [D.pole.x - f[0] * 0.066 * hs - pn[0] * 0.024, sh.y * 0.90 + m[0] - 0.02, D.pole.z - f[2] * 0.066 * hs - pn[2] * 0.024]; for (let j = 0; j < 3; j++) { q.h[j] = lerp(q.h[j], h[j], k); q.e[j] = lerp(q.e[j], [g * 0.5 * cos(y) + 0, -1, g * 0.5 * -sin(y)][j], k); if (q.f) { q.f[j] = lerp(q.f[j], f[j], k); q.p[j] = lerp(q.p[j], pn[j], k); } } q.g = lerp(q.g, 0.84, k); q.ix = lerp(q.ix ?? q.g, 0.82, k); q.th = lerp(q.th ?? 0.4, 0.85, k);
    }
    if (p.splash && i === n - 1) for (const [s, f] of [["L", a], ["R", b]]) if (!D.in[s] && f[0] < 0.05 && T > 0) { D.in[s] = true; const e = p.obj.localToWorld(p.at0.root.clone().set(0, 0, S["f" + s][2])); p.splash(s, e.x, e.z, false); }
    if (T >= n + 0.04 && D.done) { const f = D.done; D.done = null; f(p); }
};

/** poses `wade`, `hold` and `down` for somebody whose standing pose is `B` (feet, back, head); L: the hand on the rope, { f, p, e } (which way the fingers go, the palm, the elbow; hs: how big it is) or { h }: where the wrist is; free: what the other arm does (a pose's R); live as in any pose; more: what else belongs to the three (a box on his head)
 *  busy: what the left hand does on the way down, while the right one holds on to a pole (null: nothing much) */
export function inWater(who, B, L, free, { live, more = {}, busy = null } = {}) {
    const R = ROPES[who], { hs = 1, ...arm } = L, l = { e: [1, -0.25, -0.75], f: [0.64, -0.76, 0.12], p: [-0.76, -0.64, 0], g: 0.76, ix: 0.74, th: 0.62, rope: [0.063, 0.028], ...arm }, n = Math.hypot(...l.f); if (!l.h) l.h = [R.x, R.y, R.z].map((x, i) => x - l.f[i] / n * l.rope[0] * hs - l.p[i] * l.rope[1]);
    const step = WALKS[who], still = { ...free, free: false }, idle = { h: [0.30, l.h[1], 0.10], e: [0.7, -0.3, -1], f: [0.30, -0.80, 0.52], p: [-0.94, 0, 0.2], g: 0.35 };
    return { wade: { ...B, ...more, L: l, R: free, step, live }, hold: { ...B, ...more, L: l, R: still, step, live }, down: { ...B, ...more, L: busy || idle, R: { ...idle, h: idle.h.map((x, i) => i ? x : -x), e: idle.e.map((x, i) => i ? x : -x), f: idle.f.map((x, i) => i ? x : -x), p: idle.p.map((x, i) => i ? x : -x) }, tuck: null, aside: true, stiff: true, live: descends } };
}
