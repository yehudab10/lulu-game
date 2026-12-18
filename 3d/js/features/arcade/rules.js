// features/arcade/rules.js — THE RULES of the four stage-1 games, pure code (no three.js, no DOM: node runs it — the test
// checks them there and in the page). EVERYTHING IS SKILL: a game's result is a pure function of what she did (where she
// rolled, how hard, when she bopped, where she dropped the claw). The only "dice" are the bop game's pop-up order and the
// claw's pile, and those are a pattern dealt before she plays (seeded) — what she WINS still depends only on her hands.
//
//   roller   ROLL-A-LATKE — a ball rolled up a ramp, over the hump, onto the ring board. rollerShot(throw) → { ring, … }
//   hoops    NOTHING BUT NOSH — a shot at the hoop. hoopShot(throw, hoopX) → { made, rim, … }
//   claw     KVETCH-A-CLAW — a drop at (x, z) over the pile. clawGrab(pile, x, z) → { got, slip, i }
//   bop      BOP-A-BOBKA — the pop-up pattern for a game + scoring her bops. bopPattern(seed) · bopScore(pattern, bops)
import { TUNE, TICKETS } from "./data.js";

export const G = 9.81;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** A small seeded random (mulberry32) — the same numbers for the same seed, everywhere. */
export function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ── ROLL-A-LATKE ─────────────────────────────────────────────────────────────────────────────────────────────────
// The lane (cabinet-local metres, +z toward her, the floor at 0): she lets go at z = 0 (x0 across the lane), the ball
// rolls up the lane to the HUMP at z = −LANE.L (a little kicker), flies, and lands on the RING BOARD — an incline rising
// from the hump. Where it lands on the board decides the ring: the rings are holes round one centre; two 100 cups sit high
// in the corners; anything else on the board drops to the 10 slot; too short (it never clears the hump) = 0.
export const ROLL = {
    L: 2.1, half: 0.3, y0: 0.82, hump: 0.92, ballR: 0.055,
    board: { d0: 0.08, len: 0.95, rise: 0.5, half: 0.36 },        // (the board starts d0 past the hump; u = metres up it)
    centre: { u: 0.5, x: 0 }, cups: [{ u: 0.84, x: -0.26 }, { u: 0.84, x: 0.26 }], cupR: 0.055,
    ringR: [0.055, 0.11, 0.17, 0.24],      // 50 · 40 · 30 · 20 (outer edges); past the last ring = 10
    vMin: 1.55,                             // (slower than this and it rolls back down the lane)
};
/** A roll: x0 (−1..1 across the lane where she lets go) · aim (−1..1) · p (power 0..1). */
export function rollerShot(t) {
    const R = ROLL, B = R.board;
    const x0 = clamp(t.x0 || 0, -1, 1) * (R.half - 0.08), aim = clamp(t.aim || 0, -1, 1) * 0.09, p = clamp(t.p || 0, 0, 1);
    const v = 1.5 + p * 4.6;                          // (the speed off her hand)
    const v1 = Math.max(0, v - 0.18);                   // (a little lost rolling up the lane)
    const xh = x0 + Math.tan(aim) * R.L;                // (where it meets the hump, across)
    const out = { v, xh, path: [], ring: 0, score: 0, u: -1, x: xh, land: 0, kind: "short" };
    if (v1 < R.vMin || Math.abs(xh) > R.half) { out.kind = Math.abs(xh) > R.half ? "side" : "short"; return out; }
    // off the hump: a parabola until it meets the board (a straight incline rising `rise` over `len`)
    const vz = v1 * 0.86, vy = v1 * 0.5, slope = B.rise / B.len;
    let land = null;
    for (let tt = 0; tt < 1.5; tt += 0.002) {
        const d = vz * tt, y = R.hump + vy * tt - G * tt * tt / 2;
        const yb = d < B.d0 ? -1 : R.hump - 0.06 + (d - B.d0) * slope;
        if (d >= B.d0 && y <= yb) { land = { d, y: yb, tt }; break; }
        if (d > B.d0 + B.len + 0.2) { land = { d: B.d0 + B.len, y: R.hump - 0.06 + B.rise, tt, back: true }; break; }
        if (y < 0.2) break;
    }
    if (!land) { out.kind = "short"; return out; }
    const u = Math.min(B.len, (land.d - B.d0) * Math.sqrt(1 + slope * slope)), x = xh + Math.tan(aim) * land.d;
    out.u = u; out.x = x; out.land = land.tt; out.d = land.d;
    if (Math.abs(x) > B.half) { out.kind = "side"; out.ring = 10; out.score = 10; return out; }      // (off the side: the gutter feeds the 10)
    for (const c of R.cups) if (Math.hypot(u - c.u, x - c.x) < R.cupR) { out.kind = "cup"; out.ring = 100; out.score = 100; out.at = c; return out; }
    const r = Math.hypot(u - R.centre.u, x - R.centre.x);
    const vals = [50, 40, 30, 20];
    for (let i = 0; i < R.ringR.length; i++) if (r < R.ringR[i]) { out.kind = "ring"; out.ring = vals[i]; out.score = vals[i]; return out; }
    out.kind = land.back ? "back" : "board"; out.ring = 10; out.score = 10;
    return out;
}

// ── NOTHING BUT NOSH ────────────────────────────────────────────────────────────────────────────────────────────
// She shoots from z = 0 at hand height; the hoop's rim is HOOP.d ahead, HOOP.y up; from TUNE.hoops.moveAt seconds in the
// hoop slides side to side (hoopX(t) — the same for everyone, a pure function of the game clock).
export const HOOP = { d: 2.15, y: 2.3, hand: 1.45, rimR: 0.21, ballR: 0.1, angle: 56 * Math.PI / 180 };
export const hoopX = (t, moveAt = TUNE.hoops.moveAt) => (t < moveAt ? 0 : 0.32 * Math.sin((t - moveAt) * 1.7));
/** A shot: aim (−1..1 left/right) · p (power 0..1) · hx (the hoop's x when it reaches the rim). */
export function hoopShot(t, hx = 0) {
    const H = HOOP, p = clamp(t.p || 0, 0, 1), aim = clamp(t.aim || 0, -1, 1) * 0.16;
    const v = 4.7 + p * 1.75, vh = v * Math.cos(H.angle), vv = v * Math.sin(H.angle), dy = H.y - H.hand;
    const disc = vv * vv - 2 * G * dy;
    const out = { v, made: false, rim: false, air: true, t: 0, dz: 0, dx: 0, miss: 0 };
    if (disc < 0) { out.t = 2 * vv / G; out.dz = vh * out.t; return out; }        // (it never gets up there: an airball)
    const tt = (vv + Math.sqrt(disc)) / G;                                          // (coming DOWN through the rim's height)
    const dz = vh * tt, dx = Math.tan(aim) * dz;
    const ex = dx - hx, ez = dz - H.d, rho = Math.hypot(ex, ez);
    out.t = tt; out.dz = dz; out.dx = dx; out.miss = rho; out.air = false;
    if (rho < H.rimR - H.ballR * 0.6) out.made = true;                              // (clean: nothing but nosh)
    else if (rho < H.rimR + H.ballR) { out.rim = true; out.made = rho < H.rimR - 0.03; }   // (off the rim: in if it's on the inside half)
    return out;
}

// ── KVETCH-A-CLAW ───────────────────────────────────────────────────────────────────────────────────────────────
// The glass box (cabinet-local, its middle at x = z = 0): the pile of plushies on the floor of the box, the claw over it
// on a gantry; the chute's hole in the front-left corner. An honest claw: the prongs close round whatever is under them —
// a plush whose middle is within GRIP.firm of the claw's middle is held all the way to the chute; within GRIP.edge it
// lifts and slips off at the top (it falls back right under the claw); further, the prongs close on nothing.
export const BOX = { half: 0.42, floor: 0.95, top: 1.92, chute: { x: -0.33, z: 0.33, r: 0.1 }, speed: 0.34 };
export const GRIP = { firm: 0.055, edge: 0.095, r: 0.085 };
/** The day's pile: n plushies at seeded spots (never in the chute, not on top of each other). → [{ i, kind, x, z, ry }] */
export function clawPile(seed, kinds = 5, n = 9) {
    const R = rng(seed), out = [];
    for (let k = 0; k < 400 && out.length < n; k++) {
        const x = (R() * 2 - 1) * (BOX.half - 0.1), z = (R() * 2 - 1) * (BOX.half - 0.1);
        if (Math.hypot(x - BOX.chute.x, z - BOX.chute.z) < BOX.chute.r + 0.12) continue;
        if (out.some(o => Math.hypot(o.x - x, o.z - z) < GRIP.r * 1.9)) continue;
        out.push({ i: out.length, kind: Math.floor(R() * kinds), x, z, ry: R() * Math.PI * 2 });
    }
    return out;
}
/** The claw drops at (x, z): → { got: true, i } (held to the chute) · { slip: true, i } · { got: false } */
export function clawGrab(pile, x, z) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < pile.length; i++) { const o = pile[i]; if (o.gone) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = i; } }
    if (best < 0) return { got: false, d: 1e9 };
    if (bd < GRIP.firm) return { got: true, i: best, d: bd };
    if (bd < GRIP.edge) return { got: false, slip: true, i: best, d: bd };
    return { got: false, d: bd, i: -1 };
}
export const clampClaw = v => clamp(v, -BOX.half + 0.06, BOX.half - 0.06);

// ── BOP-A-BOBKA ─────────────────────────────────────────────────────────────────────────────────────────────────
// Six holes (two rows of three). Things pop up in a pattern dealt for the game (seeded): mostly bobkas (+1), now and then a
// golden rugelach (+3), and Bubbe's challah (−2 — never bop the challah). Faster and faster. A bop counts if it lands on a
// hole while its thing is up and not bopped yet.
export const BOP = { kinds: { bobka: 1, gold: 3, challah: -2 } };
/** → [{ at, up, hole, kind }] for a game of `secs`. */
export function bopPattern(seed, secs = TUNE.bop.secs) {
    const R = rng(seed), out = [];
    let t = 1.0, last = -1;
    while (t < secs - 0.6) {
        const u = t / secs, gap = 0.95 - u * 0.5, up = 1.15 - u * 0.5;
        let hole = Math.floor(R() * 6); if (hole === last) hole = (hole + 1 + Math.floor(R() * 5)) % 6;
        const k = R(), kind = k < 0.08 ? "gold" : k < 0.17 ? "challah" : "bobka";
        out.push({ at: +t.toFixed(3), up: +up.toFixed(3), hole, kind });
        last = hole;
        // (later on, two at once now and then)
        if (u > 0.4 && R() < 0.3) { let h2 = (hole + 1 + Math.floor(R() * 5)) % 6; out.push({ at: +(t + 0.12).toFixed(3), up: +up.toFixed(3), hole: h2, kind: R() < 0.12 ? "challah" : "bobka" }); }
        t += gap;
    }
    return out;
}
/** Is something up in `hole` at time t (and which one)? → index or −1 */
export function bopUpAt(pattern, hole, t, hit) {
    for (let i = 0; i < pattern.length; i++) { const p = pattern[i]; if (p.hole === hole && t >= p.at && t < p.at + p.up && !(hit && hit.has(i))) return i; }
    return -1;
}
/** Score a list of bops [{ t, hole }] against the pattern → { score, hits: [i…], challah } */
export function bopScore(pattern, bops) {
    const hit = new Set(); let score = 0, challah = 0;
    for (const b of bops) {
        const i = bopUpAt(pattern, b.hole, b.t, hit);
        if (i < 0) continue;
        hit.add(i);
        const k = pattern[i].kind;
        score += BOP.kinds[k];
        if (k === "challah") challah++;
    }
    return { score, hits: [...hit], challah };
}

/** Tickets for a finished game (data.js › TICKETS). */
export const ticketsFor = (game, score) => (TICKETS[game] ? TICKETS[game](score) : 0);
