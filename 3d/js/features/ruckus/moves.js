// features/ruckus — 🎬 THE MOTION: the same timeline for every hit (a cartoon's: anticipation, a stop, a silly arc, a landing, a beat).
//   swing(S, how, k, power, side)  — the hitter's pose: k 0…1 = winding up, 1…2 = letting go and following through
//   new Tumble(body, { dx, dz, power, W, solid }) .update(dt) → false when they're back on their feet (or .down for good? never)
// Pure poses + numbers: no scene, no sound of its own (`on(ev)` tells index.js when to make some).
import { TUNE } from "./data.js";

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const back = u => { u = clamp(u, 0, 1); const c = 2.2; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };      // (overshoots, then settles)

/** Set a pose at once (w = how much of it shows). */
export function pose(S, o, w = 1) {
    const P = S.pose;
    P.w = w; P.armL = o.armL || 0; P.armR = o.armR || 0; P.armLz = o.armLz != null ? o.armLz : 0.06; P.armRz = o.armRz != null ? o.armRz : -0.06;
    P.legL = o.legL || 0; P.legR = o.legR || 0; P.knee = o.knee || 0; P.elbow = o.elbow || 0; P.lean = o.lean || 0; P.sway = o.sway || 0; P.turn = o.turn || 0;
}
/** Fists up, bouncing on the toes. */
export function guard(S, t) {
    const b = Math.abs(Math.sin(t * 6.5));
    pose(S, { armR: -1.75 + Math.sin(t * 9) * 0.12, armL: -1.45 - Math.sin(t * 9) * 0.12, armRz: 0.34, armLz: -0.34, elbow: 1.5, lean: 0.1, knee: 0.15 + b * 0.1, legL: 0.12, legR: -0.12 });
    S.y = b * 0.06; S.sy = 1 - (1 - b) * 0.04; S.sx = S.sz = 1 + (1 - b) * 0.03;
}

// ── the hitter ───────────────────────────────────────────────────────────
// k 0…1 the wind-up (P = how big it has got), 1…1.25 the blow itself, …2 the follow-through
export const SWINGS = {
    // the old theatrical punch: the arm winds round and round behind her, faster and faster — then she's an arrow
    punch(S, k, P, t) {
        if (k <= 1) {
            const u = ease(k), w = P > 0.18 ? t * (9 + P * 22) : 0;
            pose(S, { armR: P > 0.18 ? 0.5 - w % 6.283 : 0.9 * u, armRz: -0.35 * u, armL: -1.35 * u, armLz: -0.1, elbow: 0.25, lean: -0.3 * u - 0.12 * P, turn: -0.55 * u, legL: -0.35 * u, legR: 0.3 * u, knee: 0.3 * u });
            S.sy = 1 - 0.12 * u * (0.5 + P); S.sx = S.sz = 1 + 0.07 * u * (0.5 + P); S.roll = Math.sin(t * 34) * 0.03 * P;
        } else strikeOut(S, k, P, { armR: -1.62, armRz: 0.06, armL: 0.7, armLz: 0.3, lean: 0.42, turn: 0.5, legL: -0.7, legR: 0.6 });
    },
    // overhead with both hands, up on her toes — and DOWN
    swing(S, k, P, t) {
        if (k <= 1) {
            const u = ease(k), j = Math.sin(t * 30) * 0.05 * P;
            pose(S, { armR: lerp(-0.4, -3.35, u) - 0.25 * P + j, armL: lerp(-0.2, -3.2, u) - 0.25 * P + j, armRz: 0.2 * u, armLz: -0.2 * u, elbow: 0.3 + 0.5 * u, lean: -0.24 * u - 0.2 * P, legL: -0.2 * u, legR: 0.25 * u, knee: 0.1 });
            S.sy = 1 + 0.07 * u + 0.05 * P; S.sx = S.sz = 1 - 0.04 * u; S.y = 0.05 * u; S.roll = Math.sin(t * 5) * 0.06 * P;
        } else strikeOut(S, k, P, { armR: -0.75, armRz: 0.12, armL: -0.65, armLz: -0.12, lean: 0.7, turn: 0, legL: -0.55, legR: 0.45 });
    },
    // from way out at her side, all the way round
    swat(S, k, P, t) {
        if (k <= 1) {
            const u = ease(k);
            pose(S, { armR: -1.45, armRz: lerp(-0.1, -1.5, u) - 0.2 * P, armL: -1.1 * u, armLz: 0.5 * u, elbow: 0.15, lean: -0.05, turn: -0.75 * u - 0.35 * P, legL: -0.2 * u, legR: 0.2 * u, knee: 0.25 * u });
            S.sy = 1 - 0.07 * u; S.sx = S.sz = 1 + 0.04 * u; S.roll = Math.sin(t * 28) * 0.025 * P;
        } else strikeOut(S, k, P, { armR: -1.45, armRz: 0.85, armL: 0.2, armLz: 0.7, lean: 0.2, turn: 0.95, legL: -0.4, legR: 0.35 });
    },
    // over the shoulder like a waiter with a grudge: the pie goes back, a leg goes up, and away it goes
    toss(S, k, P, t) {
        if (k <= 1) { const u = ease(k); pose(S, { armR: lerp(-0.4, -2.75, u), armRz: -0.55 * u, elbow: 1.5 * u, armL: -1.5 * u, armLz: -0.1, lean: -0.26 * u - 0.1 * P, turn: -0.5 * u, legL: -0.55 * u, legR: 0.2 * u, knee: 0.35 * u }); S.sy = 1 + 0.04 * u; S.roll = Math.sin(t * 22) * 0.02 * P; }
        else strikeOut(S, k, P, { armR: -1.35, armRz: 0.12, armL: 0.55, armLz: 0.3, lean: 0.45, turn: 0.45, legL: -0.35, legR: 0.55 });
    },
    // both palms: get OUT of it
    shove(S, k, P) {
        if (k <= 1) { const u = ease(k); pose(S, { armR: -1.1 * u, armL: -1.1 * u, armRz: 0.15, armLz: -0.15, elbow: 1.7 * u, lean: -0.22 * u, legR: 0.3 * u, legL: -0.2 * u }); }
        else strikeOut(S, k, P, { armR: -1.55, armL: -1.55, armRz: 0.1, armLz: -0.1, lean: 0.4, legL: -0.5, legR: 0.45 });
    },
    // hugged against her hip like a tuba: she leans back from it, it shakes, it goes — and takes her along a little
    hip(S, k, P, t) {
        if (k <= 1) { const u = ease(k), j = Math.sin(t * 46) * 0.05 * P; pose(S, { armR: -1.38 * u + j, armRz: 0.12, armL: -1.2 * u - j, armLz: -0.42, elbow: 0.35 * u, lean: -0.2 * u - 0.12 * P, legL: -0.3 * u, legR: 0.35 * u, knee: 0.25 * u }); S.sy = 1 - 0.05 * u * (0.5 + P); S.sx = S.sz = 1 + 0.04 * u; S.roll = Math.sin(t * 38) * 0.03 * P; }
        else { strikeOut(S, k, P, { armR: -1.55, armRz: 0.12, armL: -1.3, armLz: -0.42, lean: -0.38, legL: -0.6, legR: 0.35 }); S.sz = 1 - 0.1 * Math.max(0, 1 - (k - 1) / 0.35); }
    },
    // one arm out straight, the other pulls the pickle back past her ear
    pull(S, k, P, t) {
        if (k <= 1) { const u = ease(k), j = Math.sin(t * 40) * 0.03 * P; pose(S, { armR: -1.55 * u + j, armRz: 0.1, armL: -1.5 * u - j, armLz: 0.15 + 0.5 * u * P, elbow: 1.3 * u, lean: -0.1 * u - 0.12 * P, turn: -0.45 * u, legL: -0.25 * u, legR: 0.25 * u }); S.sy = 1 + 0.03 * u; }
        else strikeOut(S, k, P, { armR: -1.55, armRz: 0.1, armL: 0.9, armLz: 0.5, lean: 0.2, turn: 0.15, legL: -0.3, legR: 0.3 });
    },
    // a jab with the end of it
    poke(S, k, P) {
        if (k <= 1) { const u = ease(k); pose(S, { armR: 0.35 * u, armRz: -0.2, armL: -0.9 * u, armLz: 0, elbow: 1.2 * u, lean: -0.12 * u, turn: -0.4 * u }); }
        else strikeOut(S, k, P, { armR: -1.5, armRz: 0.02, armL: 0.4, armLz: 0.3, lean: 0.38, turn: 0.4, legL: -0.45, legR: 0.4 });
    },
};
function strikeOut(S, k, P, T) {
    const u = k < 1.25 ? 1 : 1 - ease((k - 1.45) / 0.55);
    const o = {}; for (const q in T) o[q] = T[q] * u;
    o.elbow = 0.05; pose(S, o, k < 1.7 ? 1 : 1 - ease((k - 1.7) / 0.3) * 0.6);
    S.roll = 0; S.y = 0;
    const st = k < 1.25 ? 1 : Math.max(0, 1 - (k - 1.25) / 0.2);      // (stretched like an arrow while it lands)
    S.sz = 1 + 0.16 * st * (0.5 + P); S.sy = 1 - 0.06 * st; S.sx = 1 - 0.05 * st;
}

// ── the one who gets it ──────────────────────────────────────────────────
const LIE = -0.63;                                  // (S.y of somebody flat on the ground: their middle 0.22 up)
export class Tumble {
    /** dx, dz: which way they go (unit) · solid(x, z) → is that spot inside a building · on(ev, p): "fly" "land" "splat" "peel" "down" "up" */
    constructor(b, { dx, dz, power, W, solid = null, mind = null, on = null, spin = null, calm = false, slip = false, press = false, up = 0 }) {
        const S = b.S, p = clamp(power, 0, 1);
        Object.assign(this, { b, S, dx, dz, p, solid, mind, on: on || (() => { }), t: 0, ph: "squash", n: 0, calm });
        this.t0 = 0; this.soft = p < 0.3;                        // (a shove: back-pedalling, arms like a windmill — no flight)
        this.stop = 0.055 + 0.085 * p;              // 2–4 frames of nothing at all
        const far = (0.55 + (W ? W.weight : 0.4)) * (0.35 + p);
        this.v = this.soft ? 2.6 : 1.7 + 3.1 * far;          // (≤ ~5 m: the landing and what they make of it stay in her picture)
        this.vy = this.soft ? 0 : 3.2 + 4.6 * p * (0.6 + (W ? W.weight : 0.4) * 0.6);
        this.turns = this.soft ? 0 : spin != null ? spin : p > 0.55 ? (W ? W.spin : 1) : 0;
        if (calm) this.turns = Math.min(this.turns, 0);
        // hit from the front they go over backwards, from behind on their nose
        const face = Math.sin(S.h) * dx + Math.cos(S.h) * dz;
        this.back = face <= 0 ? 1 : -1;
        S.h = this.back > 0 ? Math.atan2(-dx, -dz) : Math.atan2(dx, dz);
        // (a peel: the feet go on ahead, the rest of them doesn't · a piano: flat as a coin, then an accordion · up: straight up, mostly)
        if (slip) { this.back = 1; S.h = Math.atan2(dx, dz); this.v = 1.5 + p; this.vy = 4.4; this.soft = false; this.stop = 0.03; }
        if (press) { this.soft = false; this.stop = 0; this.ph = "press"; }
        if (up) { this.vy = up; this.v = 0.5; this.soft = false; }
        this.x0 = S.x; this.z0 = S.z;
        S.walk = 0; S.y = Math.max(0, S.y);
    }
    go(ph) { this.ph = ph; this.t = 0; }
    /** Are they on their feet and past it? */
    get standing() { return this.ph === "done"; }
    update(dt) {
        const S = this.S; this.t += dt; const t = this.t, p = this.p, bk = this.back;
        if (this.ph === "squash") {
            // the stop: squashed flat against the thing, shaking
            const j = Math.sin(t * 190) * 0.035 * (0.4 + p);
            S.sy = 1 - (0.2 + 0.28 * p); S.sx = S.sz = 1 + 0.12 + 0.24 * p; S.roll = j; S.x = this.x0 + j * 0.6;
            pose(S, { armL: -1.0, armR: -1.0, armLz: 0.9, armRz: -0.9, lean: -0.3 * bk, knee: 0.5, legL: -0.2, legR: -0.2 });
            if (t >= this.stop) { S.x = this.x0; S.roll = 0; this.go(this.soft ? "stagger" : "fly"); this.T = Math.max(0.3, 2 * this.vy / TUNE.g); if (!this.soft) this.on("fly", this.T); }
            return true;
        }
        if (this.ph === "press") {
            // a beat as a pancake; one corner lifts; then they come up in folds like a squeeze-box, too tall, too short, right
            const hold = 1.0; S.pitch = S.roll = 0; S.y = 0;
            pose(S, { armL: -1.5, armR: -1.5, armLz: 1.35, armRz: -1.35, legL: 0, legR: 0 });
            if (t < hold) { S.sy = 0.07 + (t > 0.6 ? Math.abs(Math.sin((t - 0.6) * 16)) * 0.05 : 0); S.sx = S.sz = 1.65; return true; }
            const u = clamp((t - hold) / 1.1, 0, 1); if (!this.pl) { this.pl = true; this.on("peel", p); }
            const w = 1 - Math.cos(u * 15.7) * Math.exp(-u * 3.4) * 0.93; S.sy = Math.max(0.07, w); S.sx = S.sz = 1 + (1 - S.sy) * 0.45;
            if (u >= 1) { S.sx = S.sy = S.sz = 1; this.on("down", 0.5); this.go("dizzy"); }
            return true;
        }
        if (this.ph === "stagger") {
            const D = 0.75, u = clamp(t / D, 0, 1), v = this.v * (1 - u) * (1 - u) * 1.4;
            if (!this.step(v * dt)) this.v = 0;
            const w = t * 21 * (1 - u * 0.5);
            pose(S, { armL: -1.6 + Math.sin(w) * 1.5, armR: -1.6 - Math.sin(w) * 1.5, armLz: 0.5, armRz: -0.5, legL: Math.sin(w) * 0.6 * (1 - u), legR: -Math.sin(w) * 0.6 * (1 - u), knee: 0.3, lean: -0.34 * bk * (1 - u) });
            S.pitch = -0.22 * bk * Math.sin(u * Math.PI); S.sy = 1; S.sx = S.sz = 1; S.y = Math.abs(Math.sin(w)) * 0.05 * (1 - u);
            if (u >= 1) { this.clean(); this.go("done"); }
            return true;
        }
        if (this.ph === "fly") {
            const T = this.T, u = clamp(t / T, 0, 1);
            if (!this.step(this.v * dt)) { this.wall(); return true; }
            const cy = Math.max(0, this.vy * t - 0.5 * TUNE.g * t * t);
            const up = ease(Math.min(1, t / 0.12));
            S.pitch = -bk * (u * (this.turns * 6.283) + ease(u) * 1.5);
            S.y = cy + LIE * ease(u) * (this.turns ? u : 1);
            const st = Math.max(0, 1 - u * 1.6) * (0.12 + 0.18 * p) * up;
            S.sy = 1 + st; S.sx = S.sz = 1 - st * 0.5;
            const w = t * 26;
            pose(S, { armL: -2.3 + Math.sin(w) * 0.8, armR: -2.3 - Math.sin(w) * 0.8, armLz: 0.8, armRz: -0.8, legL: -0.7 + Math.sin(w * 0.8) * 0.7, legR: -0.7 - Math.sin(w * 0.8) * 0.7, knee: 0.7, lean: 0 });
            if (t >= T) { this.on("land", p); this.n = p > 0.45 ? 2 : 1; this.vb = this.vy * 0.36; this.go("bounce"); this.Tb = Math.max(0.16, 2 * this.vb / TUNE.g); }
            return true;
        }
        if (this.ph === "bounce") {
            const u = clamp(t / this.Tb, 0, 1), sq = Math.max(0, 1 - t / 0.09);
            this.v *= Math.exp(-3.2 * dt);
            if (!this.step(this.v * dt)) this.v = 0;
            if (this.on2 && this.t0 < 1.5) { this.v = Math.max(this.v, 3); this.n = Math.max(this.n, 2); this.t0 += dt; }
            S.pitch = -bk * 1.5; S.y = LIE + Math.max(0, this.vb * t - 0.5 * TUNE.g * t * t);
            S.sz = 1 - 0.38 * sq; S.sx = 1 + 0.22 * sq; S.sy = 1 + 0.12 * sq;           // (lying down: "flat" is front to back)
            pose(S, { armL: -2.6, armR: -2.6, armLz: 1.0 + u * 0.3, armRz: -1.0 - u * 0.3, legL: -0.5 * (1 - u), legR: -0.8 * (1 - u), knee: 0.4 });
            if (u >= 1) { if (--this.n > 0) { this.on("bounce", 0.4); this.vb *= 0.45; this.Tb = Math.max(0.12, 2 * this.vb / TUNE.g); this.t = 0; } else { this.on("down", p); this.go("down"); this.D = 0.75 + 0.75 * p; } }
            return true;
        }
        if (this.ph === "splat") {
            // flat on the wall like a poster: a beat, then down it, slowly
            const hold = 0.5, sl = 0.75;
            S.pitch = 0; S.sz = 0.1; S.sx = 1.3; S.sy = 1.04;
            pose(S, { armL: -2.75, armR: -2.75, armLz: 0.95, armRz: -0.95, legL: 0, legR: 0, lean: 0 });
            if (t > hold) { const u = clamp((t - hold) / sl, 0, 1); if (!this.pl) { this.pl = true; this.on("peel", p); } S.y = lerp(this.yw, 0, u * u); S.sy = 1.04 + 0.16 * Math.sin(u * Math.PI); }
            if (t > hold + sl) { this.on("land", 0.3); this.go("pop"); }
            return true;
        }
        if (this.ph === "pop") {          // (off the wall: they fill out again like a balloon, then sit down)
            const u = clamp(t / 0.35, 0, 1), k = back(u);
            S.sz = lerp(0.1, 1, k); S.sx = lerp(1.3, 1, k); S.y = 0; S.pitch = 0; S.roll = Math.sin(t * 18) * 0.12;
            pose(S, { armL: -0.6, armR: -0.6, armLz: 0.7, armRz: -0.7 });
            if (u >= 1) { S.roll = 0; this.on("down", p); this.go("topple"); }
            return true;
        }
        if (this.ph === "topple") {
            const u = clamp(t / 0.4, 0, 1); S.pitch = 1.5 * u * u * -this.back; S.y = LIE * u * u;
            if (u >= 1) { this.on("bounce", 0.3); this.go("down"); this.D = 0.7; }
            return true;
        }
        if (this.ph === "down") {
            // a beat of nothing at all; one foot twitches
            S.sx = S.sy = S.sz = 1; S.y = LIE;
            const tw = t > this.D * 0.45 && t < this.D * 0.7 ? Math.abs(Math.sin((t - this.D * 0.45) * 26)) * 0.35 : 0;
            pose(S, { armL: -2.5, armR: -2.5, armLz: 1.2, armRz: -1.2, legL: -tw, legR: 0, knee: 0.05 });
            if (t >= this.D) { this.on("up", p); this.go("up"); this.pit = S.pitch; }
            return true;
        }
        if (this.ph === "up") {
            // up like a rake somebody stepped on, too far, and back
            const u = clamp(t / 0.42, 0, 1), k = back(u);
            S.pitch = lerp(this.pit, 0, k); S.y = lerp(LIE, 0, ease(u)); S.sy = 1 + Math.sin(u * Math.PI) * 0.14; S.sx = S.sz = 1 - Math.sin(u * Math.PI) * 0.06;
            pose(S, { armL: lerp(-2.5, 0.2, u), armR: lerp(-2.5, 0.2, u), armLz: lerp(1.2, 0.5, u), armRz: lerp(-1.2, -0.5, u), knee: 0.4 * (1 - u) });
            if (u >= 1) { S.pitch = 0; S.y = 0; this.go("dizzy"); }
            return true;
        }
        if (this.ph === "dizzy") {
            const D = 0.35 + 0.65 * p, u = clamp(t / D, 0, 1), a = 0.2 * (1 - u) + 0.03;
            S.roll = Math.sin(t * 7.5) * a; S.pitch = Math.cos(t * 6) * a * 0.6; S.sx = S.sy = S.sz = 1;
            pose(S, { armL: -0.3 + Math.sin(t * 8) * 0.3, armR: -0.3 - Math.sin(t * 8) * 0.3, armLz: 0.55, armRz: -0.55, legL: Math.sin(t * 7.5) * 0.15, legR: -Math.sin(t * 7.5) * 0.15, knee: 0.15 });
            if (u >= 1) { this.clean(); this.go("done"); }
            return true;
        }
        return false;
    }
    /** One step along their way → false when a building stands there. */
    step(d) {
        const S = this.S;
        // (already over / on it — a car's roof they came down on: on they slide, off the other side)
        this.on2 = !!(this.solid && this.solid(S.x, S.z, 0));
        if (this.solid && !this.on2 && this.solid(S.x + this.dx * (d + 0.35), S.z + this.dz * (d + 0.35), Math.max(0, S.y + 0.3))) return false;
        if (this.mind && this.mind(S.x, S.z, S.x + this.dx * d, S.z + this.dz * d)) return true;          // (a goat there: they come straight down, short of it)
        S.x += this.dx * d; S.z += this.dz * d; return true;
    }
    wall() {
        const S = this.S;
        S.h = Math.atan2(-this.dx, -this.dz); this.back = -1; S.roll = 0; const tall = this.solid(S.x + this.dx * 0.5, S.z + this.dz * 0.5, 2.2);          // (a car's side: low on it, never over its roof)
        this.yw = tall ? Math.max(0.25, Math.min(2.2, S.y + 0.35)) : 0.12; S.y = this.yw;
        this.on("splat", this.p); this.go("splat");
    }
    clean() { const S = this.S; S.sx = S.sy = S.sz = 1; S.pitch = S.roll = S.y = 0; S.pose.w = 0; }
}
