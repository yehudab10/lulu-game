// features/pets/clips.js — 🐾 the animal kit's CLIPS: small pose functions, one per thing an animal does. A clip writes a
// POSE (plain numbers: joint angles in radians, the body's lift in leg-lengths) for time t; rig.js cross-fades two poses and
// adds its layers (wag, ears in the wind, blink, mood, look-at) on top. Pure maths — no THREE, no ctx.
//   { fn(P, t, a), once?: true (plays `dur` seconds, then back to idle), dur?, noLook?: true (the head is busy) }
// `a` is the animal: a.dim (H spine height, L body length, leg, ry body half-height, …), a.def (its data: gait numbers).
// Signs: a leg's x < 0 swings it FORWARD; head / neck x > 0 nods DOWN; tail x > 0 lifts it; root rp < 0 lifts the chest.

export const KEYS = ["rx", "ry", "rz", "rp", "ryaw", "rr", "hipsX", "hipsY", "chestX", "chestY", "neckX", "neckY", "headX", "headY", "headZ", "jaw",
    "earX", "earLz", "earRz", "blink", "FLu", "FLl", "FRu", "FRl", "BLu", "BLl", "BRu", "BRl", "FLz", "FRz", "BLz", "BRz", "tailX", "tailY", "tailCurl", "wingL", "wingR", "wingX"];
/** A zeroed pose (or zero an existing one). */
export function blankPose(P) { P = P || {}; for (const k of KEYS) P[k] = 0; return P; }

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
const ease = t => { t = max(0, min(1, t)); return t * t * (3 - 2 * t); };
const pulse = (t, a, b, c, d) => ease((t - a) / (b - a || 1e-6)) * (1 - ease((t - c) / (d - c || 1e-6)));     // 0 → 1 (a..b) … 1 → 0 (c..d)
const noise = (t, s) => sin(t * 1.3 + s) * 0.5 + sin(t * 2.9 + s * 1.7) * 0.3 + sin(t * 0.43 + s * 2.3) * 0.2;

// ── four legs ──
/** One leg of a walk cycle at phase p (0..1): → [upper, lower]. Stance = the back-swing on the ground, swing = lifted. */
function step(p, amp, lift, duty = 0.6) {
    p = ((p % 1) + 1) % 1;
    if (p < duty) { const k = p / duty; return [-amp + 2 * amp * k, 0]; }                // on the ground: front → back
    const k = (p - duty) / (1 - duty);                                                   // in the air: back → front, knee up
    return [amp - 2 * amp * ease(k), sin(k * Math.PI) * lift];
}
function breathe(P, t, a, k = 1) {
    const b = sin(t * 2.1);
    P.ry += b * 0.012 * k; P.chestX += b * 0.02 * k; P.neckX += -b * 0.015 * k;
}
function idleBits(P, t, a) {
    const s = a.L.seed;
    P.headY += noise(t * 0.5, s) * 0.22; P.headX += noise(t * 0.4, s + 5) * 0.08; P.headZ += noise(t * 0.33, s + 9) * 0.07;
    P.tailY += sin(t * 1.4 + s) * 0.18; P.tailX += 0.05 + sin(t * 0.9 + s) * 0.05;
    const tw = pulse(((t * 0.37 + s) % 3.1), 0, 0.06, 0.1, 0.2);                           // an ear flicks now and then
    P.earLz += tw * 0.35; P.earX += tw * -0.15;
}
/** Sitting geometry for this animal (worked out once): the chest lifts by `th`, the rump rests on the ground. */
function sitOf(a) {
    if (a._sit) return a._sit;
    const d = a.dim, full = d.shY;
    let th = a.def.sitPitch || 0.68, Y = 0, sh = 0;
    for (let i = 0; i < 14; i++) {
        Y = d.ry * 0.9 + (d.L / 2 - d.ry * 0.1) * sin(th);
        sh = Y - 0.2 * d.ry * cos(th) + d.zf * sin(th);
        if (sh <= full * 1.01) break;
        th -= 0.045;
    }
    const lean = Math.acos(max(-1, min(1, sh / full)));
    return (a._sit = { th, ry: (Y - d.H) / d.leg, front: th - lean * 0.9, rz: 0 });
}
/** Nose to the ground, for THIS animal (worked out once): the neck swings down, the head stays a face (it counter-nods),
 *  and what the neck can't reach the chest makes up with a bow (front legs bent, the rump stays up). */
function eatOf(a) {
    if (a._eat) return a._eat;
    const d = a.dim, np = a.def.neck && a.def.neck.pitch != null ? a.def.neck.pitch : 0.9;
    const neckX = a.def.eatReach != null ? a.def.eatReach : min(1.4, np + 0.5);
    const nbY = d.hc[1] - sin(np) * d.neck, hy = nbY + (d.neck + d.ry * 0.3) * sin(np - neckX);
    const deficit = max(0, hy - d.ry * 1.05);
    const rp = min(0.5, Math.asin(min(1, deficit / max(0.01, d.L + d.ry))));
    const drop = d.L * sin(rp), bend = Math.acos(max(0.35, 1 - drop / d.shY));
    return (a._eat = { neckX, rp, ry: -(d.L / 2) * sin(rp) / d.leg, bend, head: 0.6 - neckX - rp });      // (the face stays a face: the nose tips ~35° down, the eyes stay in front)
}
function sitBase(P, a, k = 1) {
    const S = sitOf(a);
    P.rp = -S.th * k; P.ry = S.ry * k;
    P.FLu = S.front * k; P.FRu = S.front * k;
    P.BLu = (-1.95 + S.th) * k; P.BRu = (-1.95 + S.th) * k; P.BLl = 1.7 * k; P.BRl = 1.7 * k; P.BLz = 0.22 * k; P.BRz = 0.22 * k;
    P.neckX = S.th * 0.55 * k; P.headX = S.th * 0.3 * k; P.tailX = (0.2 - (a.dim.tailPitch || 0.7) + S.th) * 0.55 * k;
    return S;
}
function lieBase(P, a, k = 1) {
    const d = a.dim;
    P.ry = -((d.H - d.ry * 0.95) / d.leg) * k;
    const fr = -(Math.PI / 2 - Math.asin(min(1, d.ry * 0.7 / max(0.01, d.shY - d.paw * 0.6))));      // (the front legs stretch out ALONG the ground)
    P.FLu = fr * k; P.FRu = fr * k; P.FLl = 0.05 * k; P.FRl = 0.05 * k; P.FLz = 0.1 * k; P.FRz = 0.1 * k;
    P.BLu = -1.5 * k; P.BRu = -1.5 * k; P.BLl = 2.6 * k; P.BRl = 2.6 * k; P.BLz = 0.35 * k; P.BRz = 0.35 * k;
    P.tailX = -0.6 * k;
}
const QUAD = {
    idle: { fn(P, t, a) { breathe(P, t, a); idleBits(P, t, a); } },
    walk: { fn(P, t, a) {
        const g = a.def.gait || {}, amp = g.swing || 0.42, lift = g.lift || 0.75, p = t;
        [P.BLu, P.BLl] = step(p, amp, lift); [P.FLu, P.FLl] = step(p + 0.75, amp, lift * 0.85);
        [P.BRu, P.BRl] = step(p + 0.5, amp, lift); [P.FRu, P.FRl] = step(p + 0.25, amp, lift * 0.85);
        P.ry = -0.02 + abs(sin(p * TAU)) * 0.03; P.rr = sin(p * TAU) * 0.035; P.hipsY = sin(p * TAU) * 0.09; P.chestY = -sin(p * TAU) * 0.06;
        P.neckX = 0.06 + sin(p * TAU * 2) * 0.035; P.headX = -sin(p * TAU * 2) * 0.03; P.tailY = sin(p * TAU) * 0.22; P.tailX = 0.1;
    } },
    trot: { fn(P, t, a) {
        const g = a.def.gait || {}, amp = (g.swing || 0.42) * 1.25, lift = (g.lift || 0.75) * 1.3, p = t;
        [P.FLu, P.FLl] = step(p, amp, lift, 0.5); [P.BRu, P.BRl] = step(p, amp, lift, 0.5);
        [P.FRu, P.FRl] = step(p + 0.5, amp, lift, 0.5); [P.BLu, P.BLl] = step(p + 0.5, amp, lift, 0.5);
        P.ry = abs(sin(p * TAU)) * 0.09 - 0.02; P.rp = sin(p * TAU * 2) * 0.025; P.rr = sin(p * TAU) * 0.03;
        P.neckX = -0.05 + sin(p * TAU * 2) * 0.05; P.headX = -sin(p * TAU * 2 + 0.6) * 0.05; P.tailX = 0.35; P.tailY = sin(p * TAU) * 0.3;
        P.earX = abs(sin(p * TAU)) * 0.2; P.earLz = abs(sin(p * TAU)) * 0.15; P.earRz = P.earLz; P.jaw = 0.12;
    } },
    run: { fn(P, t, a) {
        const g = a.def.gait || {}, amp = (g.swing || 0.42) * 1.9, p = ((t % 1) + 1) % 1, w = p * TAU;
        const f = sin(w), b = sin(w - 1.5);
        P.FLu = -f * amp; P.FRu = -sin(w - 0.35) * amp; P.FLl = max(0, cos(w)) * 1.1; P.FRl = max(0, cos(w - 0.35)) * 1.1;
        P.BLu = -b * amp; P.BRu = -sin(w - 1.85) * amp; P.BLl = max(0, cos(w - 1.5)) * 1.3; P.BRl = max(0, cos(w - 1.85)) * 1.3;
        P.ry = sin(w - 0.7) * 0.16 + 0.03; P.rp = sin(w + 0.4) * 0.12; P.hipsX = sin(w - 1.2) * 0.2; P.chestX = -sin(w - 0.2) * 0.14;
        P.neckX = -0.12 + sin(w + 1) * 0.08; P.headX = -sin(w + 1) * 0.09; P.tailX = 0.55 + sin(w) * 0.2;
        P.earX = 0.45; P.earLz = 0.35 + sin(w) * 0.2; P.earRz = P.earLz; P.jaw = 0.22;
    } },
    hop: { fn(P, t, a) {                                                                   // (a rabbit: both back legs push, a little flight, the front lands)
        const p = ((t % 1) + 1) % 1, air = pulse(p, 0.12, 0.38, 0.5, 0.82), push = pulse(p, 0, 0.12, 0.14, 0.3), land = pulse(p, 0.62, 0.8, 0.84, 1);
        P.ry = air * 0.55 - push * 0.08 - land * 0.05; P.rp = -push * 0.3 + air * 0.08 + land * 0.22;
        P.BLu = P.BRu = -0.5 + push * 1.3 - air * 0.3 - land * 0.5; P.BLl = P.BRl = 1.2 - push * 1.1 + air * 0.5;
        P.FLu = P.FRu = -air * 0.8 + land * 0.2; P.FLl = P.FRl = air * 0.5;
        P.earX = air * 0.5 - land * 0.15; P.neckX = -push * 0.15 + land * 0.15; P.tailX = 0.2;
    } },
    sit: { fn(P, t, a) { sitBase(P, a); breathe(P, t, a, 0.7); idleBits(P, t, a); } },
    lie: { fn(P, t, a) { lieBase(P, a); breathe(P, t, a, 1.2); P.neckX += 0.15; P.headX += -0.1 + noise(t * 0.3, a.L.seed) * 0.06; P.headY += noise(t * 0.35, a.L.seed + 3) * 0.2; P.tailY += sin(t * 0.8) * 0.12; } },
    sleep: { noLook: true, pant: false, fn(P, t, a) { lieBase(P, a); const b = sin(t * 1.2); P.ry += b * 0.02; P.chestX += b * 0.04; P.neckX += 0.55; P.headX += 0.5; P.headZ = 0.25; P.blink = 1; P.tailX -= 0.2; P.earX = 0.15; } },
    eat: { noLook: true, pant: false, fn(P, t, a) {
        const E = eatOf(a), n = sin(t * 9) * 0.5 + 0.5;
        P.neckX = E.neckX + n * 0.05; P.headX = E.head + n * 0.08; P.jaw = n * 0.35; P.rp = E.rp; P.ry = E.ry;
        P.FLu = P.FRu = -E.bend - E.rp; P.FLl = P.FRl = E.bend * 2; P.BLu = P.BRu = -E.rp;
        P.tailY = sin(t * 5) * 0.25; P.tailX = 0.15 + E.rp; P.earX = -(E.neckX + E.head) * 0.5;
    } },
    sniff: { noLook: true, pant: false, fn(P, t, a) {
        const E = eatOf(a), s = a.L.seed;
        P.neckX = E.neckX * 0.95; P.headX = E.head + sin(t * 14) * 0.035; P.headY = sin(t * 1.7 + s) * 0.35; P.neckY = sin(t * 1.7 + s) * 0.2; P.rp = E.rp; P.ry = E.ry;
        P.FLu = -E.bend - E.rp + sin(t * 1.7 + s) * 0.06; P.FRu = -E.bend - E.rp - sin(t * 1.7 + s) * 0.06; P.FLl = P.FRl = E.bend * 2; P.BLu = P.BRu = -E.rp;
        P.tailX = 0.1 + E.rp; P.tailY = sin(t * 3) * 0.15; P.earX = -(E.neckX + E.head) * 0.45;
    } },
    paw: { once: true, dur: 2.2, fn(P, t, a) {
        const k = ease(t / 0.3), S = sitBase(P, a, k), up = pulse(t, 0.35, 0.7, 1.7, 2.05);
        P.FRu = S.front * k - up * 1.0; P.FRl = -up * 0.55 + up * sin(t * 9) * 0.12; P.FRz = up * 0.12; P.rr = up * 0.05; P.headZ = up * 0.18;
        P.tailY = sin(t * 12) * 0.3 * up;
    } },
    beg: { once: true, dur: 2.6, noLook: true, fn(P, t, a) {
        const S = sitOf(a), k = pulse(t, 0, 0.4, 2.2, 2.6), th = S.th + 0.55 * k;
        sitBase(P, a); P.rp = -th; P.ry += 0.25 * k * (a.dim.L / a.dim.leg) * 0.5;
        P.FLu = P.FRu = S.front * (1 - k) + (-1.5 + th) * k; P.FLl = P.FRl = 1.4 * k + sin(t * 8) * 0.1 * k;
        P.neckX = th * 0.6; P.headX = th * 0.25; P.BLu = P.BRu = -1.95 + th;
    } },
    roll: { once: true, dur: 1.7, noLook: true, pant: false, fn(P, t, a) {
        const d = a.dim, down = pulse(t, 0, 0.3, 1.4, 1.7), spin = ease((t - 0.3) / 1.0);
        lieBase(P, a, down); P.rr = spin * TAU; P.ry -= 0; const side = sin(spin * Math.PI);
        P.rx = (spin - 0.5) * 1.6 * (d.ry * 2 / d.leg) * down; P.ry += side * (d.rx / d.leg) * 0.5;
        P.FLu = P.FRu = -1.45 * down + side * 0.9; P.FLl = P.FRl = side * 1.2; P.BLl = P.BRl = 2.6 * down - side * 1.2; P.tailY = sin(t * 14) * 0.4 * side;
    } },
    speak: { once: true, dur: 1.5, fn(P, t, a) {
        const b1 = pulse(t, 0.15, 0.25, 0.32, 0.5), b2 = pulse(t, 0.65, 0.75, 0.82, 1.0), b = max(b1, b2);
        P.neckX = -0.3 * b; P.headX = -0.25 * b; P.jaw = 0.75 * b; P.rp = -0.08 * b; P.ry = 0.06 * b; P.FLu = P.FRu = -0.1 * b; P.earX = 0.3 * b; P.tailX = 0.4;
    } },
    happy: { once: true, dur: 1.4, fn(P, t, a) {                                           // (petted: a wiggle + a little bounce)
        const k = pulse(t, 0, 0.2, 1.1, 1.4), w = sin(t * 16);
        P.hipsY = w * 0.22 * k; P.chestY = -w * 0.1 * k; P.ry = abs(sin(t * 8)) * 0.1 * k; P.tailY = w * 0.6 * k; P.tailX = 0.5 * k; P.headZ = w * 0.1 * k; P.neckX = -0.15 * k; P.jaw = 0.3 * k; P.blink = k * 0.6;
    } },
    chew: { fn(P, t, a) {                                                                  // (something is in its mouth: the jaw goes round, it looks at nobody)
        breathe(P, t, a); const m = t * 9; P.neckX = -0.12; P.headX = 0.04 + sin(m) * 0.03; P.headY = sin(m * 0.5) * 0.05; P.headZ = cos(m) * 0.07; P.jaw = 0.12 + max(0, sin(m)) * 0.4;
        P.tailX = 0.5; P.tailY = sin(t * 13) * 0.35; P.earLz = sin(t * 2.1) * 0.18; P.earRz = -P.earLz;
    } },
    yank: { once: true, dur: 0.55, noLook: true, fn(P, t, a) {                              // (teeth in it: down, and it comes OFF)
        const b = pulse(t, 0, 0.14, 0.18, 0.3), k = pulse(t, 0.2, 0.32, 0.4, 0.55);
        P.neckX = 0.35 * b - 0.5 * k; P.headX = 0.1 * b - 0.35 * k; P.headZ = 0.35 * k; P.jaw = 0.5 * b; P.rp = -0.12 * k; P.FLu = P.FRu = -0.25 * k; P.BLu = P.BRu = 0.12 * k; P.ry = -0.05 * k;
    } },
    leap: { noLook: true, fn(P, t, a) { P.rp = -0.3 + min(1, t * 2.2) * 0.5; P.FLu = P.FRu = -0.9; P.FLl = P.FRl = 1.1; P.BLu = P.BRu = 0.8; P.BLl = P.BRl = 0.2; P.neckX = -0.2; P.tailX = 0.8; P.earLz = P.earRz = 0.6; } },
    lord: { fn(P, t, a) { breathe(P, t, a); idleBits(P, t, a); P.neckX -= 0.22; P.headX -= 0.06; P.rp -= 0.03; P.tailX += 0.7; P.FRu = -0.12; P.FRl = 0.12; } },      // (up on something: chest out, king of it)
    fetch: { noLook: true, fn(P, t, a) { QUAD.run.fn(P, t, a); P.jaw = 0.5; } },
    wheel: { noLook: true, fn(P, t, a) { QUAD.run.fn(P, t, a); P.ry *= 0.4; } },            // (a hamster in its wheel: the run, in place)
    hide: { noLook: true, pant: false, fn(P, t, a) { const d = a.dim; P.ry = -((d.H - d.ry * 1.0) / d.leg); P.rz = 0; P.neckX = 0.2; P.blink = 1; for (const l of ["FL", "FR", "BL", "BR"]) { P[l + "u"] = l[0] === "F" ? 1.2 : -1.2; P[l + "z"] = -0.5; } P.tailX = -0.8; } },
    ride: { fn(P, t, a) { sitBase(P, a); breathe(P, t, a, 0.6); P.headY += noise(t * 0.6, a.L.seed) * 0.3; P.neckX -= 0.12; P.ry += abs(sin(t * 3.1)) * 0.01; } },      // (in the car: sitting up, looking about)
};

// ── a bird ──
const BIRD = {
    idle: { fn(P, t, a) {
        const s = a.L.seed, tilt = pulse(((t * 0.31 + s) % 2.7), 0, 0.12, 0.9, 1.05);
        P.ry = sin(t * 2.4) * 0.03; P.headZ = tilt * 0.35 * (sin(s * 7 + Math.floor(t * 0.31 + s)) > 0 ? 1 : -1); P.headY = noise(t * 0.6, s) * 0.35; P.tailX = sin(t * 1.3) * 0.06;
        P.wingL = P.wingR = 0.03 + sin(t * 2.4) * 0.015;
    } },
    walk: { fn(P, t, a) { const p = t * TAU; P.FLu = sin(p) * 0.6; P.FRu = -sin(p) * 0.6; P.rr = sin(p) * 0.09; P.ry = abs(sin(p)) * 0.12; P.neckX = sin(p * 2) * 0.12; P.headX = -sin(p * 2) * 0.1; P.rz = sin(p * 2) * 0.03; P.tailX = sin(p) * 0.1; } },
    hop: { fn(P, t, a) { const p = ((t % 1) + 1) % 1, air = pulse(p, 0.1, 0.35, 0.5, 0.8); P.ry = air * 0.9; P.FLu = P.FRu = -air * 0.5; P.rp = -air * 0.12 + pulse(p, 0.75, 0.85, 0.9, 1) * 0.15; P.wingL = P.wingR = air * 0.5; P.tailX = -air * 0.2; } },
    peck: { noLook: true, fn(P, t, a) { const p = ((t * 1.3) % 1), d = pulse(p, 0.05, 0.22, 0.3, 0.5); P.rp = d * (a.def.peck || 0.9); P.neckX = d * 0.5; P.headX = d * 0.35; P.jaw = pulse(p, 0.2, 0.26, 0.3, 0.36) * 0.4; P.tailX = d * 0.3; P.ry = -d * 0.1; } },
    flap: { once: true, dur: 1.3, fn(P, t, a) { const k = pulse(t, 0, 0.15, 1.05, 1.3), w = sin(t * 26); P.wingL = P.wingR = (1.1 + w * 0.75) * k; P.wingX = -0.2 * k; P.ry = (0.15 + w * 0.08) * k; P.rp = -0.15 * k; P.tailX = 0.3 * k; P.jaw = 0.2 * k; } },
    perch: { fn(P, t, a) { BIRD.idle.fn(P, t, a); P.ry -= 0.25; P.FLu = P.FRu = -0.5; } },   // (on her shoulder: hunkered on its feet)
    ride: { fn(P, t, a) { BIRD.perch.fn(P, t, a); } },
    speak: { once: true, dur: 1.6, fn(P, t, a) { const k = pulse(t, 0, 0.15, 1.4, 1.6), y = sin(t * 13) * 0.5 + 0.5; P.jaw = y * 0.55 * k; P.headX = -0.15 * k + y * 0.1 * k; P.ry = y * 0.08 * k; P.headZ = sin(t * 4) * 0.2 * k; P.wingL = P.wingR = 0.12 * k; } },
    happy: { once: true, dur: 1.4, fn(P, t, a) { const k = pulse(t, 0, 0.2, 1.1, 1.4), w = sin(t * 15); P.ry = abs(w) * 0.25 * k; P.rr = w * 0.12 * k; P.wingL = P.wingR = 0.35 * k + w * 0.1 * k; P.headZ = w * 0.2 * k; P.blink = 0.6 * k; } },
    eat: { noLook: true, fn(P, t, a) { BIRD.peck.fn(P, t, a); } },
    sit: { fn(P, t, a) { BIRD.idle.fn(P, t, a); P.ry -= 0.45; P.FLu = P.FRu = -0.9; } },      // (settled down on its feet)
    charge: { noLook: true, fn(P, t, a) { const p = t * 2.6 * TAU, w = sin(t * 22); P.FLu = sin(p) * 0.85; P.FRu = -sin(p) * 0.85; P.rr = sin(p) * 0.12; P.ry = abs(sin(p)) * 0.22; P.rp = 0.3; P.wingL = P.wingR = 1.15 + w * 0.3; P.wingX = -0.25; P.neckX = 0.55; P.headX = -0.6; P.jaw = 0.5; P.tailX = 0.3; } },      // (neck out, wings out, coming)
    hiss: { noLook: true, fn(P, t, a) { const w = sin(t * 9); P.rp = 0.12; P.wingL = P.wingR = 0.75 + w * 0.08; P.neckX = 0.5 + w * 0.06; P.headX = -0.5; P.headY = sin(t * 3.2) * 0.25; P.jaw = 0.4 + w * 0.05; P.tailX = 0.25; P.FLu = 0.1; P.FRu = -0.1; } },
    sleep: { noLook: true, fn(P, t, a) { P.ry = -0.25 + sin(t * 1.2) * 0.02; P.headY = 1.2; P.headX = 0.4; P.blink = 1; P.FLu = P.FRu = -0.5; } },
};

// ── a fish ──
const FISH = {
    swim: { fn(P, t, a) { const w = t * 5; P.chestY = sin(w) * 0.12; P.tailY = sin(w - 0.9) * 0.4; P.tailCurl = sin(w - 1.6) * 0.3; P.wingL = 0.2 + sin(w * 1.3) * 0.25; P.wingR = 0.2 + sin(w * 1.3 + 1) * 0.25; P.ry = sin(t * 0.9) * 0.15; P.rr = sin(w) * 0.03; } },
    idle: { fn(P, t, a) { const w = t * 2.2; P.chestY = sin(w) * 0.06; P.tailY = sin(w - 0.9) * 0.22; P.tailCurl = sin(w - 1.6) * 0.15; P.wingL = 0.3 + sin(w * 1.7) * 0.3; P.wingR = 0.3 + sin(w * 1.7 + 1.3) * 0.3; P.ry = sin(t * 0.7) * 0.2; } },
    eat: { once: true, dur: 1.2, fn(P, t, a) { FISH.swim.fn(P, t * 1.6, a); const k = pulse(t, 0, 0.3, 0.6, 1.2); P.rp = -0.7 * k; P.ry += k * 1.2; } },
    happy: { once: true, dur: 1.2, fn(P, t, a) { FISH.swim.fn(P, t * 2, a); P.ryaw = ease(t / 1.2) * TAU; } },
};

export const CLIPS = { quad: QUAD, bird: BIRD, fish: FISH };
