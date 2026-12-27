// features/pingpong/rules.js — 🏓 TABLE TENNIS (pure: no page, no picture; test `pingpongrules` plays thousands of games of it in node).
// The table's own metres: x across, z along it (side 0 stands at +z, side 1 at −z), y up from the table top; t in seconds.
//   shot      { by, t0, legs: [{ t, x, y, z, vx, vy, vz, g, d }], end: "in" | "net" | "out", tEnd, tc, hit: { x, y, z } } — a whole flight, worked out the moment the ball leaves
//             the bat (its bounces are legs), so every screen that knows the shot sees the same ball. tc = the best moment to hit it back, at `hit`
//   strike()  what a swing makes of it: aim (−1 … 1 across), power (0 a drop · 0.5 a drive · 1 a smash), err (s: early < 0 < late), stretch (0 … 1: how far
//             she had to reach). Nothing is rolled: a hard hit on a low ball goes into the net because it can't clear it, a late one goes wide
//   Match     serve, rally, points: first to TO, by two; the serve changes every two points
export const T = { L: 1.15, W: 0.65, net: 0.13, over: 0.1, floor: -0.74, plane: 0.24, r: 0.022 };
export const TO = 7, CAP = 11, WIN = 0.24, GOOD = [0.055, 0.12];
const G = 7, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;

/** Where leg k is at its own time u. */
export function legAt(L, u, o = {}) { o.x = L.x + L.vx * u; o.y = L.y + L.vy * u - 0.5 * L.g * u * u; o.z = L.z + L.vz * u; return o; }
/** The ball of a shot at time t. */
export function ballAt(S, t, o = {}) { let u = Math.max(0, t - S.t0), L = S.legs[0]; for (const q of S.legs) { L = q; if (u <= q.d) break; u -= q.d; } return legAt(L, Math.min(u, L.d + 0.6), o); }
const fall = (y, vy, g, y1) => { const q = vy * vy + 2 * g * (y - y1); return q < 0 ? 0 : (vy + Math.sqrt(q)) / g; };

/** A flight from p to the spot (tx, tz) on the table in `dur` seconds, `top` spin pulling it down; then its bounce. */
const k3 = v => Math.round(v * 1000);
export function fromWire(by, t0, w) { const q = w.map(v => v / 1000); return build(by, t0, w, q[8] ? serveLeg(by, q[7]) : null); }
function fly(by, t0, p, tx, tz, dur, top, first = null, x0 = 0) { return build(by, t0, [k3(p.x), k3(p.y), k3(p.z), k3(tx), k3(tz), k3(dur), k3(top), k3(x0), first ? 1000 : 0], first); }
function build(by, t0, w, first) {
    const [x, y, z, tx, tz, dur, top] = w.map(v => v / 1000), p = { x, y, z }, S = plan(by, t0, p, tx, tz, dur, top, first); S.w = w; return S;
}
function plan(by, t0, p, tx, tz, dur, top, first) {
    const g = G * (1 + Math.max(0, top)), legs = first ? [first] : [], a = { x: p.x, y: p.y, z: p.z, vx: (tx - p.x) / dur, vz: (tz - p.z) / dur, vy: (0.5 * g * dur * dur - p.y) / dur, g, d: dur }, S = { by, t0, legs, end: "in", tEnd: 0, tc: 0, hit: null };
    const lead = first ? first.d : 0, tn = Math.abs(a.vz) > 1e-6 ? -a.z / a.vz : -1; legs.push(a);
    if (tn > 0 && tn < dur) { const q = legAt(a, tn); if (Math.abs(q.x) < T.W + 0.12 && q.y < T.net + T.r) {
        // into the net: it drops down in front of it
        a.d = tn; const d = fall(Math.max(0.01, q.y), 0, G, 0); legs.push({ x: q.x, y: q.y, z: Math.sign(a.z) * 0.02, vx: a.vx * 0.1, vy: 0, vz: Math.sign(a.z) * 0.12, g: G, d: d + 0.35 }); S.end = "net"; S.tEnd = t0 + lead + tn + 0.45; S.tc = S.tEnd; S.hit = { x: q.x, y: 0.1, z: 0 }; return S; } }
    const on = Math.abs(tx) <= T.W + 0.015 && Math.abs(tz) <= T.L + 0.015;
    if (!on) { a.d = fall(p.y, a.vy, g, T.floor); S.end = "out"; S.tEnd = t0 + lead + dur + 0.25; S.tc = S.tEnd; S.hit = legAt(a, dur); return S; }
    // the bounce, and when to hit it: at her end of the table, or before it comes down again if it's a short one
    const side = Math.sign(a.vz), vy = Math.min(2.6, (g * dur - a.vy) * (top < 0 ? 0.6 : 0.8)), b = { x: tx, y: 0, z: tz, vx: a.vx * (top < 0 ? 0.5 : 0.86), vz: a.vz * (top < 0 ? 0.34 : 0.8 + top * 0.12), vy, g: G, d: 0 }, up = 2 * vy / G, reach = (side * (T.L + T.plane) - tz) / (b.vz || 1e-6);
    const zUp = tz + b.vz * up, xUp = tx + b.vx * up, second = Math.abs(zUp) <= T.L && Math.abs(xUp) <= T.W, dead = second ? up : fall(0, vy, G, T.floor), hitAt = second ? Math.min(reach, up * 0.72) : Math.min(reach, up * 0.94);
    b.d = second ? up : dead; legs.push(b); if (second) legs.push({ x: xUp, y: 0, z: zUp, vx: b.vx * 0.7, vz: b.vz * 0.7, vy: vy * 0.6, g: G, d: fall(0, vy * 0.6, G, T.floor) });
    S.tc = t0 + lead + dur + hitAt; S.tEnd = S.tc + WIN; S.hit = legAt(b, hitAt); S.short = second && hitAt < reach; return S;
}
/** The serve: up from her hand, once on her own half, over, and down at (tx, tz) of the other. */
export function serve(side, t0, { aim = 0, power = 0.4 } = {}, x0 = 0) {
    const s = side ? -1 : 1; x0 = k3(x0) / 1000;
    return fly(side, t0, { x: x0 * 0.8, y: 0, z: s * T.L * 0.42 }, clamp(aim, -1, 1) * T.W * 0.8, -s * T.L * lerp(0.4, 0.8, power), lerp(0.62, 0.46, power), 0, serveLeg(side, x0), x0);
}
function serveLeg(side, x0) {
    const s = side ? -1 : 1, d1 = 0.26, bx = x0 * 0.8, bz = s * T.L * 0.42, y = 0.24, z = s * (T.L + 0.16);
    return { x: x0, y, z, vx: (bx - x0) / d1, vz: (bz - z) / d1, vy: (0.5 * G * d1 * d1 - y) / d1, g: G, d: d1 };
}
/** She hits it: from where shot S is at its best moment. */
export function strike(S, side, t0, { aim = 0, power = 0.5, err = 0, stretch = 0, heat = 0 } = {}) {
    const s = side ? -1 : 1, p = Object.assign({}, S.hit); p.y = Math.max(0.03, p.y); aim = clamp(aim, -1, 1); power = clamp(power, 0, 1);
    const off = Math.max(0, Math.abs(err) - GOOD[0]) * Math.sign(err), eff = power * (1 - stretch * 0.45);
    // (early pulls it across, late pushes it wide the other way; both a bit long. s: the same hand on both sides of the table)
    const tx = (aim * 0.82 + stretch * aim * 0.12) * T.W + off * s * (2.4 + eff * 1.6) * (aim * s >= 0 ? 1 : 0.8), depth = lerp(0.3, 0.84, Math.pow(eff, 0.55)) + Math.abs(off) * (1.1 + power * 1.4) + stretch * power * 0.12;
    return fly(side, t0, p, tx, -s * T.L * depth, (lerp(0.74, 0.3, eff) + (power < 0.12 ? 0.04 : 0)) * (1 - Math.min(0.24, Math.max(0, heat - 3) * 0.016)), power < 0.12 ? -0.5 : eff * 0.32);          // (−0.5: cut under it, a drop: it stops where it lands. heat: a long rally gets quicker)
}

/** How the reach works: she runs to the ball; what is left over is a stretch (0 … 1), past 1 she doesn't get there. */
export const RUN = 2.1, ARM = 0.28, SEE = 0.28;          // (SEE: before anybody's feet move)
export function stretchTo(x, hitX, secs, run = RUN) { return Math.max(0, (Math.abs(hitX - x) - ARM - run * Math.max(0, secs - SEE)) / 0.45); }

export class Match {
    constructor(first = 0) { this.score = [0, 0]; this.first = first; this.shot = null; this.phase = "serve"; this.at = [0, 0]; this.n = 0; this.rally = 0; this.best = 0; this.last = null; this.over = false; this.wait = 0; this.to = first; }
    get server() { const k = this.score[0] + this.score[1]; return ((k >> 1) + this.first) % 2; }
    static won(s) { const [a, b] = s, m = Math.max(a, b); return (m >= TO && Math.abs(a - b) >= 2) || m >= CAP; }
    /** `side` serves (its turn, nothing in the air) → the shot | null */
    serve(side, t, o) { if (this.over || this.phase !== "serve" || side !== this.server) return null; this.rally = 1; return this.fire(serve(side, t, o, this.at[side])); }
    fire(S) { this.shot = S; this.n++; S.n = this.n; this.phase = "rally"; this.to = 1 - S.by; return S; }
    /** `side` swings at time t → { hit, shot, err, stretch } · { early: true } · null (nothing to swing at) */
    swing(side, t, o = {}) {
        const S = this.shot; if (this.phase !== "rally" || !S || S.by === side || S.end !== "in") return null;
        const err = t - S.tc; if (err < -WIN) return { early: true, err }; if (err > WIN) return null;
        const st = o.stretch != null ? o.stretch : stretchTo(this.at[side], S.hit.x, S.tc - S.t0); if (st > 1) return { far: true };
        this.rally++; this.best = Math.max(this.best, this.rally); this.at[side] = S.hit.x; return { hit: true, err, stretch: st, shot: this.fire(strike(S, side, t, Object.assign({}, o, { err, stretch: st, heat: this.rally }))) };
    }
    /** Time goes on → { point: side, why: "net" | "out" | "miss" } | null */
    step(t, remote = -1) {          // (remote: a side played on another screen; whether SHE missed is hers to say)
        const S = this.shot; if (this.phase !== "rally" || !S || t < S.tEnd || (S.end === "in" && 1 - S.by === remote)) return null;
        return this.point(S.end === "in" ? S.by : 1 - S.by, S.end === "in" ? "miss" : S.end);
    }
    point(side, why) { this.score[side]++; this.phase = "serve"; this.shot = null; this.last = { side, why, rally: this.rally }; this.over = Match.won(this.score); this.at = [0, 0]; return { point: side, why, rally: this.rally, over: this.over }; }
}

/** Somebody to play against: what she does with a ball. L (people.js): err the spread of her timing (s) · run m/s · nerve how hard she hits · eye how well she sends it where you
 *  aren't · hates "short" | "fast" | "wide": what throws her. rnd() 0 … 1. → { t (when she swings), aim, power, stretch } | null: she doesn't reach it */
export function think(M, side, L, rnd) {
    const S = M.shot, secs = S.tc - S.t0, st = stretchTo(M.at[side], S.hit.x, secs, L.run); if (st > 1) return null;
    const speed = Math.abs(S.legs[S.legs.length - 1].vz), gauss = (rnd() + rnd() + rnd() - 1.5) / 1.5;
    let e = L.err * (1 + st * 0.9 + clamp((speed - 1.9) * 0.55, 0, 1.6)); if (S.short) e *= L.hates === "short" ? 2.6 : 1.25; if (L.hates === "fast" && speed > 2.9) e *= 1.7; if (L.hates === "wide" && Math.abs(S.hit.x) > 0.42) e *= 1.8;
    e *= 1 + Math.max(0, M.rally - 4) * 0.08;          // (a long rally tires anybody)
    const you = M.at[1 - side], away = you > 0 ? -1 : 1, aim = rnd() < L.eye ? away * (0.55 + rnd() * 0.45) : rnd() * 1.6 - 0.8, high = S.hit.y > 0.24, power = clamp((high ? L.nerve + 0.25 : Math.min(0.55, L.nerve)) + (rnd() - 0.5) * 0.3, 0.1, 1), drop = rnd() < (L.drop || 0);
    return { t: S.tc + gauss * e * 1.9, aim, power: drop ? 0.04 : power, stretch: st };
}
