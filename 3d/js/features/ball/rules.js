// features/ball — 🏀 THE RULES, pure (no three.js, no ctx: tests and every screen run the same numbers).
// Everything is in a HOOP'S OWN FRAME: the rim's middle stands over (0, 0), +z goes out from the board to the court, x is to the side, y up.
// A shot is six numbers (where the ball leaves her hands + how fast): whoever has them flies the same ball. Nothing is decided beforehand:
// the ball goes in because it went in.
export const BALL = { r: 0.12, g: 9.81, rim: 0.23, wire: 0.02, step: 1 / 240, floor: 0.72, ring: 0.52, board: 0.62, roll: 0.86 };
const { sqrt, abs, min, max, hypot, sin, cos, tan, atan2, PI } = Math;
export const clamp = (v, a, b) => max(a, min(b, v));

/** The meter: hold, let go in the green. t (s) held → e: 0 = the middle of the green, ±1 = its edges (− = early). */
export const METER = { mid: 0.62, full: 1.0, near: 0.115, far: 0.05, at: 7.5 };
/** Half the green's width (s): d = how far the shot is, speed = how fast she was moving, guard 0…1 = somebody in her face, wet. */
export function green(d, speed = 0, guard = 0, wet = false) {
    const w = METER.near + (METER.far - METER.near) * clamp((d - 1.2) / (METER.at - 1.2), 0, 1.25);
    return max(0.028, w * (1 - 0.35 * clamp(speed / 5, 0, 1)) * (1 - 0.45 * clamp(guard, 0, 1)) * (wet ? 0.85 : 1));
}
export const timing = (t, w) => (t - METER.mid) / w;
/** How wrong the shot leaves her hands: d = how far, e = timing, turn = how far off the hoop she still faced (rad), side = her sideways speed; r1, r2 = 0…1. */
export function errors(d, e, { turn = 0, side = 0, guard = 0 } = {}, r1 = 0.5, r2 = 0.5) {
    const a = abs(e), off = a <= 1 ? 0 : a - 1, out = off ? min(0.15, 0.01 + off * 0.016) : 0, w = 0.003 * d + 0.025 * guard + min(0.07, off * 0.03);
    return { pow: (e < 0 ? -1 : 1) * out + (r1 - 0.5) * w, aim: clamp(turn, -0.6, 0.6) * 0.25 + side * 0.006 + (r2 - 0.5) * w };
}
/** The six numbers of a shot from (x, y, z) at a rim h high. */
export function launch(x, y, z, h, err = { pow: 0, aim: 0 }) {
    const d = max(0.25, hypot(x, z)), up = h + 0.03 - y, th = clamp(PI / 4 + atan2(up, d) / 2 + 0.1, 0.85, 1.4);
    const v = sqrt(BALL.g * d * d / (2 * cos(th) ** 2 * max(0.05, d * tan(th) - up))) * (1 + err.pow), a = atan2(-x, -z) + err.aim;
    return [x, y, z, sin(a) * cos(th) * v, sin(th) * v, cos(a) * cos(th) * v].map(n => Math.round(n * 1000) / 1000);
}
/** A ball on the move. S = the hoop: { h, off (the board's face behind the rim's middle), bw, bh, by (the board's middle), ax (half the
 *  court's width), z0, z1, car? ({ x, z, c, s (cos, sin of its turn), w, l (half its width, length), h }) }. ev: what happened since it was last asked ("rim" · "board" · "in" · "bounce" · "wall" · "roof"). */
export function flight(l) { return { x: l[0], y: l[1], z: l[2], vx: l[3], vy: l[4], vz: l[5], t: 0, left: 0, made: false, touched: false, landed: false, still: false, ev: [] }; }
function hit(b, nx, ny, nz, k) { const v = b.vx * nx + b.vy * ny + b.vz * nz; if (v >= 0) return 0; b.vx -= (1 + k) * v * nx; b.vy -= (1 + k) * v * ny; b.vz -= (1 + k) * v * nz; return -v; }
export function step(b, S) {
    const h = BALL.step, R = BALL.r, y0 = b.y;
    b.t += h; if (b.still) return;
    b.vy -= BALL.g * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
    // through the ring, downwards
    if (!b.made && b.vy < 0 && y0 >= S.h && b.y < S.h && hypot(b.x, b.z) < BALL.rim) { b.made = true; b.ev.push("in"); }
    if (b.made && !b.landed && b.y > S.h - 0.45) { const q = 1 - 9 * h; b.vx *= q; b.vz *= q; if (b.vy < -2.6) b.vy = -2.6; }          // (the net takes hold of it)
    else {
        // the ring: the nearest point of its wire
        const d = hypot(b.x, b.z);
        if (abs(b.y - S.h) < R + 0.05 && d > 0.01) {
            const px = b.x / d * BALL.rim, pz = b.z / d * BALL.rim, nx = b.x - px, ny = b.y - S.h, nz = b.z - pz, n = hypot(nx, ny, nz), w = R + BALL.wire;
            if (n < w && n > 0.001) { b.x = px + nx / n * w; b.y = S.h + ny / n * w; b.z = pz + nz / n * w; if (hit(b, nx / n, ny / n, nz / n, BALL.ring) > 0.25) { b.touched = true; b.ev.push("rim"); } }
        }
        // the board (both faces, thin)
        if (abs(b.x) < S.bw / 2 + R * 0.6 && abs(b.y - S.by) < S.bh / 2 + R * 0.6) {
            const q = b.z + S.off;
            if (q < R && q > -0.06 && b.vz < 0) { b.z = R - S.off; if (hit(b, 0, 0, 1, BALL.board) > 0.2) { b.touched = true; b.ev.push("board"); } }
            else if (q <= -0.06 && q > -R - 0.12 && b.vz > 0) { b.z = -S.off - R - 0.12; hit(b, 0, 0, -1, BALL.board); }
        }
    }
    // a car left in the driveway: off its roof, off its side
    if (S.car) {
        const c = S.car, dx = b.x - c.x, dz = b.z - c.z, u = dx * c.c - dz * c.s, w = dx * c.s + dz * c.c, X = c.w + R, Z = c.l + R, top = (abs(w) < c.l * 0.55 ? c.h : c.h * 0.62) + R;
        if (abs(u) < X && abs(w) < Z && b.y < top) {
            const up = top - b.y, su = X - abs(u), sw = Z - abs(w), k = u < 0 ? -1 : 1, q = w < 0 ? -1 : 1;
            if (up <= su && up <= sw) { b.y = top; if (hit(b, 0, 1, 0, 0.5) > 0.6) b.ev.push("roof"); if (abs(b.vy) < 0.6) b.vx += (k * c.c) * 1.2; b.landed = b.landed || b.touched; }
            else if (su < sw) { b.x += k * su * c.c; b.z -= k * su * c.s; if (hit(b, k * c.c, 0, -k * c.s, 0.5) > 0.6) b.ev.push("roof"); } else { b.x += q * sw * c.s; b.z += q * sw * c.c; if (hit(b, q * c.s, 0, q * c.c, 0.5) > 0.6) b.ev.push("roof"); }
        }
    }
    if (b.y < R) {
        b.y = R; const v = hit(b, 0, 1, 0, BALL.floor); if (!b.landed) b.landed = true;
        if (v > 0.9) { b.ev.push("bounce"); b.vx *= BALL.roll; b.vz *= BALL.roll; } else { b.vy = 0; const q = 1 - 0.9 * h; b.vx *= q; b.vz *= q; if (hypot(b.vx, b.vz) < 0.12) { b.still = true; b.vx = b.vz = 0; } }
    }
    // the court's edges give it back (a fence, a curb, a hedge)
    if (b.landed || b.touched) {
        if (b.x > S.ax) { b.x = S.ax; b.vx = -abs(b.vx) * 0.45; b.ev.push("wall"); } else if (b.x < -S.ax) { b.x = -S.ax; b.vx = abs(b.vx) * 0.45; b.ev.push("wall"); }
        if (b.z > S.z1) { b.z = S.z1; b.vz = -abs(b.vz) * 0.45; b.ev.push("wall"); } else if (b.z < S.z0) { b.z = S.z0; b.vz = abs(b.vz) * 0.45; b.ev.push("wall"); }
    }
}
/** Fly it dt seconds on (whole small steps: the same ball on a fast and on a slow phone). */
export function fly(b, dt, S) { b.left = min(0.5, b.left + dt); while (b.left >= BALL.step) { b.left -= BALL.step; step(b, S); } return b; }
/** Would it go in? (the locals' own judgement, the tests) */
export function goesIn(l, S) { const b = flight(l); while (b.t < 4 && !b.made && !b.landed) { step(b, S); b.ev.length = 0; } return b.made; }

// ── 21: from the line = 2, your own rebound put back from wherever you caught it = 1; both in = you shoot again; exactly 21 (over = back to 13) ──
export const TO21 = 21, BACK = 13;
export const new21 = (ids, names) => ({ k: 21, p: ids.slice(0, 4), n: names.slice(0, 4), s: ids.slice(0, 4).map(() => 0), a: ids.slice(0, 4).map(() => 0), i: 0, ph: 0, w: -1 });
export function join21(g, id, name) { if (!g || g.k !== 21 || g.w >= 0 || g.p.includes(id) || g.p.length >= 4) return false; g.p.push(id); g.n.push(name); g.s.push(0); g.a.push(0); return true; }
/** The shot of the one whose turn it is → "won" | "bust" | "in" | "back" (go and get it: put it back) | "next" (the other one's turn). */
export function shot21(g, made) {
    const i = g.i; g.a[i]++;
    if (made) { g.s[i] += g.ph ? 1 : 2; if (g.s[i] === TO21) { g.w = i; return "won"; } const over = g.s[i] > TO21; if (over) g.s[i] = BACK; g.ph = g.ph ? 0 : 1; return over ? "bust" : "in"; }
    if (!g.ph) { g.ph = 1; return "back"; }
    g.ph = 0; g.i = (i + 1) % g.p.length; return "next";
}
export function leave21(g, id) { const i = g.p.indexOf(id); if (i < 0) return false; for (const k of ["p", "n", "s", "a"]) g[k].splice(i, 1); if (!g.p.length) return true; if (g.i > i) g.i--; else if (g.i === i) g.ph = 0; g.i %= g.p.length; return true; }

// ── one-on-one, half a court: a basket is 1, from behind the arc 2, first to 7. The ball goes to whoever was scored on; a ball won under the hoop has to go out past the arc first ──
export const TO1 = 7;
export const new1 = who => ({ k: 1, who, s: [0, 0], b: 0, c: 1, w: -1 });          // (s: [her side, the local] · b: whose ball · c: it has been out past the arc)
/** Side `by` shot from behind the arc or not → "won" | "in" | "nothing" (it wasn't cleared). */
export function basket1(g, by, far) { if (!g.c || g.b !== by) return "nothing"; g.s[by] += far ? 2 : 1; g.b = 1 - by; g.c = 0; if (g.s[by] >= TO1) { g.w = by; return "won"; } return "in"; }
export function got1(g, by) { if (g.b !== by) { g.b = by; g.c = 0; } }
