// features/arcade/rules3.js — THE RULES of stage 3's games, pure code (node runs it). Still ALL SKILL.
//
//   stacker  TOWER OF BABKA — a row of lit blocks slides side to side; she stops it; what overhangs the row below falls
//            away. Twelve rows = the JACKPOT (the room's lights + the bell). stackX(row, t) · stackStop(below, x, w)
//   squirt   SELTZER SQUIRT — keep the seltzer stream on the target (it wobbles); the balloon over it fills; the first
//            balloon to pop wins. squirtTarget(seed, t) · squirtFill(err)
//   pinball  PINBALABUSTA — a real little table: gravity down the incline, walls, three bumpers, two flippers, a plunger.
//            pinNew() · pinStep(state, input, dt) — fixed sub-steps, the same on every screen
import { rng } from "./rules.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ── TOWER OF BABKA ──────────────────────────────────────────────────────────────────────────────────────────────
export const STACK = { cols: 7, rows: 12, minor: 8, start: 3 };
/** How long one sideways step takes on row r (faster as she climbs). */
export const stackStep = r => Math.max(0.055, 0.17 - r * 0.0105);
/** The widest a row may be (it narrows at rows 5 and 9 — the classic squeeze). */
export const stackMax = r => (r >= 8 ? 1 : r >= 4 ? 2 : 3);
/** The left column of row r's sliding block, t seconds after the row started (it bounces off both sides). */
export function stackX(r, w, t) {
    const span = STACK.cols - w;
    if (span <= 0) return 0;
    const n = Math.floor(t / stackStep(r)), per = span * 2, k = n % per;
    return k <= span ? k : per - k;
}
/** Stop row r at x (width w) over the row below ({ x, w } — none for row 0). → { x, w } (w 0 = the tower fell) */
export function stackStop(below, x, w, r) {
    if (!below) return { x, w: Math.min(w, stackMax(r)) };
    const a = Math.max(x, below.x), b = Math.min(x + w, below.x + below.w);
    const ow = Math.max(0, b - a);
    return { x: a, w: Math.min(ow, stackMax(r + 1)) };
}

// ── SELTZER SQUIRT ──────────────────────────────────────────────────────────────────────────────────────────────
// The target's middle wobbles round a small loop (a pattern dealt for the race, the same for every station); her aim is a
// point she steers. On target (within SQUIRT.hit) the balloon fills at full speed, near it slower, off it not at all.
export const SQUIRT = { hit: 0.05, near: 0.1, fillSecs: 7, steer: 0.45 };
export function squirtTarget(seed, t) {
    const R = rng(seed), a = 0.5 + R() * 0.7, b = 0.6 + R() * 0.8, p = R() * 6.28;
    return { x: Math.sin(t * a + p) * 0.09 + Math.sin(t * b * 1.9) * 0.03, y: Math.cos(t * b + p * 0.7) * 0.06 };
}
/** How fast the balloon fills (per second, of a whole balloon) for an aim this far off the target. */
export function squirtFill(err) {
    if (err <= SQUIRT.hit) return 1 / SQUIRT.fillSecs;
    if (err <= SQUIRT.near) return (1 - (err - SQUIRT.hit) / (SQUIRT.near - SQUIRT.hit)) * 0.6 / SQUIRT.fillSecs;
    return 0;
}

// ── PINBALABUSTA ────────────────────────────────────────────────────────────────────────────────────────────────
// The table in its own metres: x across (−0.28 … 0.28), y up the incline (0 at the flippers' end … 1.1 at the top). Gravity
// pulls down the slope. The plunger's lane is on the right (x 0.24 … 0.28).
export const PIN = {
    W: 0.28, L: 1.1, r: 0.016, g: 1.25, e: 0.45, balls: 3,
    lane: { x0: 0.236, x1: 0.28, top: 0.82 },
    flip: [{ px: -0.112, py: 0.11, len: 0.088, rest: -0.52, up: 0.42, side: -1 }, { px: 0.084, py: 0.11, len: 0.088, rest: -0.52, up: 0.42, side: 1 }],
    bumpers: [{ x: -0.08, y: 0.74, r: 0.032 }, { x: 0.06, y: 0.74, r: 0.032 }, { x: -0.01, y: 0.86, r: 0.032 }],
    rollovers: [{ x: -0.12, y: 1.0 }, { x: -0.03, y: 1.0 }, { x: 0.06, y: 1.0 }],
};
/** The walls as segments [x0, y0, x1, y1] (the arc at the top is a few). */
export const WALLS = (() => {
    const W = PIN.W, s = [];
    s.push([-W, 0.25, -W, 0.95]);                            // left wall
    s.push([W, 0.0, W, 0.95]);                               // right wall (outside the plunger lane)
    s.push([PIN.lane.x0, 0.0, PIN.lane.x0, PIN.lane.top]);    // the plunger lane's inner wall
    // the top: a curve from the right wall over to the left
    const n = 8; for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI, a1 = (i + 1) / n * Math.PI; s.push([Math.cos(a0) * W, 0.95 + Math.sin(a0) * 0.14, Math.cos(a1) * W, 0.95 + Math.sin(a1) * 0.14]); }
    // the slopes down to the flippers (the in-lanes)
    s.push([-W, 0.25, PIN.flip[0].px, PIN.flip[0].py]);
    s.push([PIN.lane.x0, 0.25, PIN.flip[1].px, PIN.flip[1].py]);
    // two little slingshots above the flippers
    s.push([-0.2, 0.33, -0.16, 0.22]); s.push([0.18, 0.33, 0.14, 0.22]);
    return s;
})();
export function pinNew() { return { ball: null, balls: PIN.balls, score: 0, ang: PIN.flip.map(f => f.rest), om: [0, 0], lit: [0, 0, 0], plunge: 0, t: 0, over: false, hits: 0 }; }
/** A new ball in the plunger lane. */
export function pinServe(st) { st.ball = { x: (PIN.lane.x0 + PIN.lane.x1) / 2, y: 0.06, vx: 0, vy: 0, inLane: true }; }
/** Let the plunger go (power 0..1): the ball shoots up the lane. */
export function pinLaunch(st, p) { if (st.ball && st.ball.inLane && st.ball.y < 0.1) { st.ball.vy = 2.4 + clamp(p, 0, 1) * 1.4; st.ball.vx = 0; } }
/** A flipper's segment at angle a: from its pivot toward the middle. */
export function flipSeg(i, a) {
    const f = PIN.flip[i], dir = f.side < 0 ? 1 : -1;          // (the left flipper points right, the right one left)
    return [f.px, f.py, f.px + Math.cos(a) * f.len * dir, f.py + Math.sin(a) * f.len];
}
function hitSeg(b, s, e, vx0 = 0, vy0 = 0) {
    const [x0, y0, x1, y1] = s, ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey;
    const u = L2 > 0 ? clamp(((b.x - x0) * ex + (b.y - y0) * ey) / L2, 0, 1) : 0;
    const px = x0 + ex * u, py = y0 + ey * u, dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy);
    if (d >= PIN.r || d < 1e-9) return false;
    const nx = dx / d, ny = dy / d;
    b.x = px + nx * PIN.r; b.y = py + ny * PIN.r;
    const rvx = b.vx - vx0, rvy = b.vy - vy0, vn = rvx * nx + rvy * ny;
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
    return true;
}
/** One step (dt ≤ 1/240): input { left, right } (flippers held). → events [] ("bumper", "flip", "drain", "rollover", "wall") */
export function pinStep(st, input, dt) {
    const ev = [];
    st.t += dt;
    // the flippers swing (fast up, a bit slower down)
    PIN.flip.forEach((f, i) => {
        const want = (i === 0 ? input.left : input.right) ? f.up : f.rest, a = st.ang[i];
        const sp = want > a ? 22 : 14, na = want > a ? Math.min(want, a + sp * dt) : Math.max(want, a - sp * dt);
        st.om[i] = (na - a) / dt; st.ang[i] = na;
        if (want > a && na > a && a === f.rest) ev.push("flip");
    });
    const b = st.ball;
    if (!b) return ev;
    b.vy -= PIN.g * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    // the plunger lane: up the lane, then out over the top
    if (b.inLane && b.y > PIN.lane.top) b.inLane = false;
    if (b.inLane && b.y < 0.06 && b.vy < 0) { b.y = 0.06; b.vy = 0; }
    for (const w of WALLS) if (hitSeg(b, w, PIN.e)) ev.push("wall");
    if (b.inLane) b.x = clamp(b.x, PIN.lane.x0 + PIN.r, PIN.lane.x1 - PIN.r);
    // the bumpers kick
    for (let i = 0; i < PIN.bumpers.length; i++) {
        const q = PIN.bumpers[i], dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy), min = q.r + PIN.r;
        if (d < min && d > 1e-9) { const nx = dx / d, ny = dy / d; b.x = q.x + nx * min; b.y = q.y + ny * min; const vn = b.vx * nx + b.vy * ny; b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; b.vx += nx * 0.9; b.vy += ny * 0.9; st.score += 100; st.hits++; ev.push("bumper"); }
    }
    // the flippers: a moving segment — its surface speed goes into the ball
    for (let i = 0; i < 2; i++) {
        const s = flipSeg(i, st.ang[i]), f = PIN.flip[i], rx = b.x - f.px, ry = b.y - f.py;
        const W = i === 0 ? st.om[i] : -st.om[i];      // (the left one lifts counter-clockwise, the right one clockwise)
        if (hitSeg(b, s, 0.3, -W * ry, W * rx)) ev.push("flipper");
    }
    // the top rollovers: through all three = a bonus
    for (let i = 0; i < 3; i++) { const q = PIN.rollovers[i]; if (!st.lit[i] && Math.hypot(b.x - q.x, b.y - q.y) < 0.025) { st.lit[i] = 1; st.score += 50; ev.push("rollover"); if (st.lit.every(Boolean)) { st.score += 500; st.lit = [0, 0, 0]; ev.push("bonus"); } } }
    const sp = Math.hypot(b.vx, b.vy); if (sp > 5) { b.vx *= 5 / sp; b.vy *= 5 / sp; }
    // the drain
    if (b.y < -0.03) { st.ball = null; st.balls--; ev.push("drain"); if (st.balls <= 0) st.over = true; }
    return ev;
}
