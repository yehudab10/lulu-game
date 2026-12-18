// features/arcade/rules2.js — THE RULES of stage 2's games, pure code (node runs it; the test checks it there and in the page).
// Still ALL SKILL: what a game pays is a pure function of how she played (her paddle, her steering, her steps on the pad).
//
//   hockey   SCHMEAR HOCKEY — the table, the puck, the paddles: hockeyStep(state, dt) (a fixed step: the same on every screen
//            that runs it) · hockeyAI(state, side, skill) for the house's player
//   race     CARPOOL KARTS — the track, a kart's handling in miniature: kartStep(kart, input, dt) · project(x, y) → where on
//            the lap · raceAI(kart, skill)
//   dance    SIMCHA STEPS — the steps of a song (its beat measured from the radio's own track: data.js › SONGS2):
//            danceChart(song, seed) · danceJudge(chart, presses) → { score, perfect, good, miss }
import { rng } from "./rules.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ── SCHMEAR HOCKEY ──────────────────────────────────────────────────────────────────────────────────────────────
// The table (cabinet-local, its middle at the origin, +z = side 0's end): x ±HOCKEY.w, z ±HOCKEY.l; a goal mouth ±HOCKEY.goal
// at each end. Side 0 defends +z, side 1 defends −z. A paddle stays in its own half.
export const HOCKEY = { w: 0.52, l: 0.98, goal: 0.17, puckR: 0.04, padR: 0.065, max: 4.2, drag: 0.22, to: 7, padSpeed: 2.6 };
export function hockeyNew() {
    return { puck: { x: 0, z: 0, vx: 0, vz: 0 }, pad: [{ x: 0, z: HOCKEY.l * 0.7, vx: 0, vz: 0 }, { x: 0, z: -HOCKEY.l * 0.7, vx: 0, vz: 0 }], score: [0, 0], serve: 0, t: 0, last: "" };
}
/** Move side's paddle toward (tx, tz) (her stick / finger / the AI), at most padSpeed — kept in its half. */
export function hockeyMove(st, side, tx, tz, dt) {
    const H = HOCKEY, p = st.pad[side];
    const zMin = side === 0 ? H.padR * 0.5 : -H.l + H.padR, zMax = side === 0 ? H.l - H.padR : -H.padR * 0.5;
    tx = clamp(tx, -H.w + H.padR, H.w - H.padR); tz = clamp(tz, zMin, zMax);
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz), step = Math.min(d, H.padSpeed * dt);
    const nx = d > 1e-6 ? p.x + dx / d * step : p.x, nz = d > 1e-6 ? p.z + dz / d * step : p.z;
    p.vx = dt > 0 ? (nx - p.x) / dt : 0; p.vz = dt > 0 ? (nz - p.z) / dt : 0;
    p.x = nx; p.z = nz;
}
/** One fixed step of the puck (dt ≤ 1/60). → "" | "wall" | "hit0" | "hit1" | "goal0" (side 0 scored) | "goal1" */
export function hockeyStep(st, dt) {
    const H = HOCKEY, P = st.puck;
    st.t += dt;
    let ev = "";
    const k = Math.exp(-H.drag * dt);
    P.vx *= k; P.vz *= k;
    P.x += P.vx * dt; P.z += P.vz * dt;
    // the side rails
    if (P.x > H.w - H.puckR) { P.x = H.w - H.puckR; P.vx = -Math.abs(P.vx) * 0.92; ev = "wall"; }
    if (P.x < -H.w + H.puckR) { P.x = -H.w + H.puckR; P.vx = Math.abs(P.vx) * 0.92; ev = "wall"; }
    // the ends: the goal mouth, or the rail
    for (const s of [1, -1]) {
        if (s * P.z > H.l - H.puckR) {
            if (Math.abs(P.x) < H.goal) { const scorer = s > 0 ? 1 : 0; st.score[scorer]++; ev = "goal" + scorer; hockeyServe(st, scorer === 0 ? 1 : 0); return ev; }
            P.z = s * (H.l - H.puckR); P.vz = -s * Math.abs(P.vz) * 0.92; ev = "wall";
        }
    }
    // the paddles
    for (let i = 0; i < 2; i++) {
        const p = st.pad[i], dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz), min = H.puckR + H.padR;
        if (d < min && d > 1e-6) {
            const nx = dx / d, nz = dz / d;
            P.x = p.x + nx * min; P.z = p.z + nz * min;
            const rv = (P.vx - p.vx) * nx + (P.vz - p.vz) * nz;
            if (rv < 0) { P.vx -= 1.9 * rv * nx; P.vz -= 1.9 * rv * nz; }
            P.vx += p.vx * 0.35; P.vz += p.vz * 0.35;
            ev = "hit" + i;
        }
    }
    const sp = Math.hypot(P.vx, P.vz);
    if (sp > H.max) { P.vx *= H.max / sp; P.vz *= H.max / sp; }
    st.last = ev || st.last;
    return ev;
}
/** After a goal: the puck on the side that let it in, still. */
export function hockeyServe(st, toSide) { st.puck = { x: 0, z: toSide === 0 ? HOCKEY.l * 0.35 : -HOCKEY.l * 0.35, vx: 0, vz: 0 }; st.serve = toSide; }
export const hockeyOver = st => st.score[0] >= HOCKEY.to || st.score[1] >= HOCKEY.to;
/** The house's player: guards its goal, strikes when the puck is in its half. skill 0..1. → { x, z } its paddle's target */
export function hockeyAI(st, side, skill = 0.5) {
    const H = HOCKEY, P = st.puck, s = side === 0 ? 1 : -1, home = s * H.l * 0.78;
    const inHalf = s * P.z > 0, coming = s * P.vz > 0;
    if (inHalf && (!coming || Math.hypot(P.vx, P.vz) < 0.6)) return { x: P.x + (P.x > 0 ? -0.02 : 0.02), z: P.z + s * 0.08 * (1 - skill) - s * 0.02 };     // (go for it)
    return { x: clamp(P.x * (0.45 + skill * 0.4), -H.goal - 0.05, H.goal + 0.05), z: home };
}

// ── CARPOOL KARTS ───────────────────────────────────────────────────────────────────────────────────────────────
// A loop on a 100 × 64 field (the cabinet's screen draws it); a kart has x, y, heading, speed. Gas is automatic; she steers
// (and holds the brake for the tight corner). Off the road it crawls. Three laps.
const TRACK_PTS = [[12, 32], [14, 14], [30, 7], [52, 12], [66, 6], [86, 10], [92, 26], [80, 36], [62, 34], [56, 46], [70, 56], [50, 60], [26, 56], [14, 48]];
function catmull(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return [0, 1].map(i => 0.5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); }
export const TRACK = (() => {
    const pts = [], n = TRACK_PTS.length;
    for (let i = 0; i < n; i++) for (let k = 0; k < 12; k++) pts.push(catmull(TRACK_PTS[(i - 1 + n) % n], TRACK_PTS[i], TRACK_PTS[(i + 1) % n], TRACK_PTS[(i + 2) % n], k / 12));
    const cum = [0];
    for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    return { pts, cum, len: cum[pts.length], half: 4.6, laps: 3, W: 100, H: 64 };
})();
/** Where (x, y) is on the lap: { s (0..len), d (distance from the middle of the road), i } */
export function project(x, y, hint = -1) {
    const P = TRACK.pts, n = P.length;
    let best = { d: 1e9, s: 0, i: 0 };
    const range = hint >= 0 ? [hint - 12, hint + 12] : [0, n - 1];
    for (let j = range[0]; j <= range[1]; j++) {
        const i = ((j % n) + n) % n, a = P[i], b = P[(i + 1) % n];
        const ex = b[0] - a[0], ey = b[1] - a[1], L2 = ex * ex + ey * ey;
        const u = L2 > 0 ? clamp(((x - a[0]) * ex + (y - a[1]) * ey) / L2, 0, 1) : 0;
        const px = a[0] + ex * u, py = a[1] + ey * u, d = Math.hypot(x - px, y - py);
        if (d < best.d) best = { d, s: TRACK.cum[i] + Math.sqrt(L2) * u, i };
    }
    return best;
}
export const KART = { top: 26, accel: 22, offTop: 9, turn: 2.6, brake: 40, grip: 0.9 };
export function kartNew(lane = 0) {
    const a = TRACK.pts[0], b = TRACK.pts[1], h = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(h), ny = Math.cos(h);
    const off = (lane - 1.5) * 2.0;
    const x = a[0] + nx * off - Math.cos(h) * (1 + (lane % 2) * 3), y = a[1] + ny * off - Math.sin(h) * (1 + (lane % 2) * 3), p = project(x, y);
    // (the grid is just BEHIND the line: crossing it at the start is lap 0 → the race is three whole laps)
    const lap = p.s > TRACK.len / 2 ? -1 : 0;
    return { x, y, h, v: 0, s: p.s, lap, prog: lap * TRACK.len + p.s, i: p.i, done: false, time: 0 };
}
/** One step: input { steer −1..1, brake bool } → the kart moves; its progress (laps × len + s) is kept. */
export function kartStep(k, input, dt) {
    if (k.done) { k.v *= Math.exp(-3 * dt); return; }
    k.time += dt;
    const on = project(k.x, k.y, k.i), off = on.d > TRACK.half;
    const top = off ? KART.offTop : KART.top;
    if (input.brake) k.v = Math.max(4, k.v - KART.brake * dt);
    else k.v = k.v < top ? Math.min(top, k.v + KART.accel * dt) : Math.max(top, k.v - KART.accel * 1.5 * dt);
    k.h += clamp(input.steer || 0, -1, 1) * KART.turn * dt * (0.4 + Math.min(1, k.v / KART.top) * 0.6);
    k.x += Math.cos(k.h) * k.v * dt; k.y += Math.sin(k.h) * k.v * dt;
    k.x = clamp(k.x, 1, TRACK.W - 1); k.y = clamp(k.y, 1, TRACK.H - 1);
    const p = project(k.x, k.y, on.i);
    // (the lap line is s = 0: crossing it forward counts — only when she's come most of the way round)
    if (p.s < TRACK.len * 0.2 && k.s > TRACK.len * 0.8) k.lap++;
    else if (p.s > TRACK.len * 0.8 && k.s < TRACK.len * 0.2) k.lap--;
    k.s = p.s; k.i = p.i; k.off = p.d > TRACK.half;
    k.prog = k.lap * TRACK.len + k.s;
    if (k.lap >= TRACK.laps) { k.done = true; k.lap = TRACK.laps; }
}
/** The house's kart: aims at the road a little ahead. skill 0..1 → { steer, brake } */
export function raceAI(k, skill = 0.5, R = null) {
    const P = TRACK.pts, n = P.length, j = (k.i + 4 + Math.round(skill * 2)) % n, t = P[j];
    let want = Math.atan2(t[1] - k.y, t[0] - k.x) - k.h;
    while (want > Math.PI) want -= Math.PI * 2; while (want < -Math.PI) want += Math.PI * 2;
    const wob = R ? (R() - 0.5) * (1 - skill) * 0.6 : 0;
    return { steer: clamp(want * 2.2 + wob, -1, 1), brake: Math.abs(want) > 0.9 && k.v > 14 };
}

// ── SIMCHA STEPS ────────────────────────────────────────────────────────────────────────────────────────────────
// Arrows on the song's beats (its tempo + first beat measured from the radio's own track), from a seed: left · down · up ·
// right. Busier as the song goes on. A step counts when its arrow is within the window: PERFECT 3, GOOD 1, else a miss.
export const STEP = { perfect: 0.09, good: 0.19, secs: 45, lead: 2.0 };
/** song: { bpm, offset } → [{ t, dir }] for the first STEP.secs seconds after the lead-in. */
export function danceChart(song, seed, secs = STEP.secs) {
    const R = rng(seed), beat = 60 / song.bpm, out = [];
    let last = -1, t = song.offset;
    while (t < STEP.lead) t += beat;
    for (let b = 0; t < STEP.lead + secs; b++, t += beat) {
        const u = (t - STEP.lead) / secs;
        const every = u < 0.3 ? 2 : u < 0.7 ? 1 : 1;
        if (b % every) continue;
        let dir = Math.floor(R() * 4); if (dir === last && R() < 0.7) dir = (dir + 1 + Math.floor(R() * 3)) % 4;
        out.push({ t: +t.toFixed(3), dir }); last = dir;
        if (u > 0.7 && R() < 0.35) { const t2 = t + beat / 2; let d2 = Math.floor(R() * 4); if (d2 === dir) d2 = (d2 + 2) % 4; out.push({ t: +t2.toFixed(3), dir: d2 }); }
    }
    return out;
}
/** Judge her presses [{ t, dir }] → { score, perfect, good, miss, hits: [i…] } (each arrow counts once). */
export function danceJudge(chart, presses) {
    const used = new Set(); let score = 0, perfect = 0, good = 0;
    for (const p of presses) {
        let best = -1, bd = 1e9;
        for (let i = 0; i < chart.length; i++) { if (used.has(i) || chart[i].dir !== p.dir) continue; const d = Math.abs(chart[i].t - p.t); if (d < bd) { bd = d; best = i; } }
        if (best < 0 || bd > STEP.good) continue;
        used.add(best);
        if (bd <= STEP.perfect) { perfect++; score += 3; } else { good++; score += 1; }
    }
    return { score, perfect, good, miss: chart.length - used.size, hits: [...used] };
}
