// features/handball — 🧱 THE RULES, pure. The court's own frame: the wall is z = 0, +z comes out to the players, x is to the side, y up.
// A hit is six numbers; every screen flies the same ball. One wall, one bounce: hit it against the wall before it bounces twice, then it's the other one's turn.
export const C = { hw: 3.6, hh: 4.9, z1: 10.4, line: 4.9, r: 0.1, g: 9.81, step: 1 / 240, wall: 0.84, floor: 0.76, drag: 0.9, reach: 1.55, high: 2.45, swing: 0.34, to: 7 };
const { abs, min, max, hypot, sqrt, round } = Math;
export const clamp = (v, a, b) => max(a, min(b, v));
/** How fast the n-th hit of a rally goes (m/s). */
export const pace = n => min(17, 10 + n * 0.5);
/** From (x, y, z) at the wall's point (tx, ty), v m/s towards it → six numbers. */
export function hitAt(x, y, z, tx, ty, v) { const t = max(0.12, z / v); return [x, y, z, (tx - x) / t, (ty - y + C.g * t * t / 2) / t, -z / t].map(n => round(n * 1000) / 1000); }
export const flight = l => ({ x: l[0], y: l[1], z: l[2], vx: l[3], vy: l[4], vz: l[5], t: 0, left: 0, wall: false, b: 0, dead: "", ev: [] });
/** dead: "" · "down" (on the ground before the wall) · "past" (over or beside it) · "out" (came back outside the lines) · "twice" (nobody got it). */
export function step(b) {
    const h = C.step; b.t += h; b.vy -= C.g * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
    if (b.z < C.r && b.vz < 0) { if (!b.wall && abs(b.x) <= C.hw && b.y <= C.hh) { b.z = C.r; b.vz *= -C.wall; b.vx *= C.wall; b.wall = true; b.ev.push("wall"); } else if (!b.wall && !b.dead) b.dead = "past"; }
    if (b.y < C.r && b.vy < 0) {
        b.y = C.r; b.vy *= -C.floor; b.vx *= C.drag; b.vz *= C.drag; b.ev.push("bounce");
        if (!b.dead) { if (!b.wall) b.dead = "down"; else { b.b++; if (b.b === 1 && (abs(b.x) > C.hw + 0.05 || b.z > C.z1 + 0.05)) b.dead = "out"; else if (b.b > 1) b.dead = "twice"; } }
    }
}
export function fly(b, dt) { b.left = min(0.4, b.left + dt); while (b.left >= C.step) { b.left -= C.step; step(b); } return b; }
/** Where + when a ball can best be met (after the wall, about hip high, coming down) → { x, z, t } | null (it's no good: leave it). */
export function meet(l, from = 0) { const b = flight(l); let best = null; while (b.t < 5 && !b.dead) { step(b); b.ev.length = 0; if (b.t < from || !b.wall) continue; if (b.y < 1.5 && b.y > 0.5 && b.vy < 0) { best = { x: b.x, z: b.z, t: b.t }; if (b.b) break; } } return b.dead && b.dead !== "twice" ? null : best; }
/** Can she reach it from here? */
export const near = (b, x, z, up = 0) => b.wall && !b.dead && hypot(b.x - x, b.z - z) < C.reach && b.y < C.high + up;
/** A hit's aim: side −1…1 where she pushes, how well she met it 0…1 (well met = low and hard to get), n = the rally's hits so far. */
export function aimed(b, side, well, n, r1 = 0.5, r2 = 0.5) {
    const sloppy = 1 - well, y = max(0.35, b.y), z = max(0.9, b.z); let k = 1, v = pace(n);
    // (she knows the lines: a hit that would come back outside them is taken off a little, up to four times. Then her own mistake comes on top)
    for (let i = 0; i < 4 && lands(hitAt(b.x, y, z, clamp((side * 3 + b.x * 0.15) * k, -3.2, 3.2), 1.35 + sloppy * 1.2, v)) !== "twice"; i++) { k *= 0.72; v *= 0.93; }
    return hitAt(b.x, y, z, clamp((side * 3 + b.x * 0.15) * k + (r1 - 0.5) * (0.25 + 1.5 * sloppy), -3.4, 3.4), 1.35 + sloppy * 1.2 + (r2 - 0.5) * (0.3 + 1.4 * sloppy), v);
}
export function lands(l) { const b = flight(l); while (!b.dead && b.t < 6) { step(b); b.ev.length = 0; } return b.dead; }
/** How well: 1 with the ball at arm's length and hip height, less when it's in her face or over her head. */
export const met = (b, x, z) => clamp(1 - abs(hypot(b.x - x, b.z - z) - 0.7) * 0.7 - max(0, abs(b.y - 1.05) - 0.35) * 0.7, 0, 1);

// ── the game: p whose turn goes round, s points, i whose turn it is, n hits this rally, sv who serves. Alone = how long she keeps it up ──
export const game = (p, n) => ({ p: p.slice(0, 2), m: n.slice(0, 2), s: p.slice(0, 2).map(() => 0), i: 0, n: 0, sv: 0, w: -1 });
export function struck(g) { g.n++; g.i = (g.i + 1) % g.p.length; }
/** The rally ended: who failed? (the one whose turn it was, or, a ball that never came back right, the one who hit it) → "won" | "point" | "over" (alone). */
export function point(g, dead) {
    if (g.p.length < 2) { g.i = g.sv = 0; return "over"; }
    const f = dead === "twice" ? g.i : 1 - g.i, w = 1 - f; g.s[w]++; g.sv = g.i = w; if (g.s[w] >= C.to) { g.w = w; return "won"; } return "point";
}
/** The local: spd m/s, skill 0…1 (how clean she meets it), miss (chance to miss one she reached), react (s before she runs). */
export const LOCAL = { spd: 3.7, skill: 0.7, miss: 0.08, react: 0.22 };
