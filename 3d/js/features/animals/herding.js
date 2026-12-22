// features/animals/herding.js — 🐑 HOW A LOOSE ONE MOVES (pure: no THREE, no ctx; test `animalsherd`). They go away from whoever comes at
// them, faster when she runs; sheep keep together; near the wagon's ramp they'd rather go up it than past her; nobody runs off for good.
export const H = {
    flee: 3.7, fleeRun: 5.6, fleeCar: 9,          // m: this near to a walker / a runner / a car it moves off
    speed: { chicken: 3.1, sheep: 2.5, cow: 1.45 }, runK: 1.5,
    funnel: 5.2, gate: 1.15,                      // m from the ramp's foot: it starts to like the idea · it's on
    roam: 24, herd: 5, lure: 17, bite: 1.5,       // m from where it got out: it turns back · sheep close up · a cow smells grass · …and has it
};
const len = (x, z) => Math.hypot(x, z) || 1e-6;
/** One animal's wish this frame. m: { x, z, sp } · players: [{ x, z, speed, car, grass }] · G: { gate, home } · mates: [{ x, z }] → { vx, vz, v, why, eats } */
export function wish(m, players, G, mates = [], K = H) {
    const v0 = K.speed[m.sp] || 2.4, gx = G.gate.x - m.x, gz = G.gate.z - m.z, gd = len(gx, gz);
    if (gd < K.gate) return { vx: gx, vz: gz, v: v0, why: "gate" };
    if (m.sp === "cow") {                          // (nobody pushes a cow. Grass, on the other hand.)
        let best = null, bd = K.lure; for (const p of players) if (p.grass) { const d = len(p.x - m.x, p.z - m.z); if (d < bd) { bd = d; best = p; } }
        if (!best) return { vx: 0, vz: 0, v: 0, why: "stand" };
        if (gd < K.funnel) return { vx: gx, vz: gz, v: v0, why: "gate" };
        if (bd < K.bite) return { vx: 0, vz: 0, v: 0, why: "bite", eats: best };
        return { vx: (best.x - m.x) / bd, vz: (best.z - m.z) / bd, v: v0 * (bd > 6 ? 1.25 : 1), why: "lure" };
    }
    let ax = 0, az = 0, near = 0;
    for (const p of players) {
        const dx = m.x - p.x, dz = m.z - p.z, d = len(dx, dz), R = p.car ? K.fleeCar : p.speed > 4 ? K.fleeRun : K.flee;
        if (d < R) { const w = 1 - d / R; ax += dx / d * w; az += dz / d * w; near = Math.max(near, w * (p.car || p.speed > 4 ? K.runK : 1)); }
    }
    if (near <= 0) {                              // nobody bothers it: sheep drift together, one that strayed too far wanders back
        const hx = G.home.x - m.x, hz = G.home.z - m.z, hd = len(hx, hz);
        if (hd > K.roam) return { vx: hx / hd, vz: hz / hd, v: v0 * 0.5, why: "home" };
        return { vx: 0, vz: 0, v: 0, why: "graze" };
    }
    const a = len(ax, az); ax /= a; az /= a;
    if (gd < K.funnel) { const k = 0.35 + 0.6 * (1 - gd / K.funnel); ax = ax * (1 - k) + gx / gd * k; az = az * (1 - k) + gz / gd * k; }      // (the ramp: the way out of this conversation)
    else { const k = Math.max(0, (gx * ax + gz * az) / gd); ax += gx / gd * 0.3 * k; az += gz / gd * 0.3 * k; }                          // (pushed roughly toward it: it straightens up)
    if (m.sp === "sheep" && mates.length) { let cx = 0, cz = 0; for (const q of mates) { cx += q.x; cz += q.z; } cx = cx / mates.length - m.x; cz = cz / mates.length - m.z; const cd = len(cx, cz); if (cd > 1.3 && cd < 14) { const k = Math.min(0.45, cd / K.herd * 0.3); ax += cx / cd * k; az += cz / cd * k; } }
    const hx = G.home.x - m.x, hz = G.home.z - m.z, hd = len(hx, hz); if (hd > K.roam * 0.75) { const k = Math.min(1, (hd - K.roam * 0.75) / (K.roam * 0.25)); ax += hx / hd * k; az += hz / hd * k; }
    const l = len(ax, az); return { vx: ax / l, vz: az / l, v: v0 * (0.55 + 0.75 * Math.min(1.4, near)), why: "flee" };
}
/** Whose screen moves animal m? The nearest player's. mine / theirs = distances; the one who has it keeps it unless somebody is clearly nearer. */
export const owns = (mine, theirs, have) => mine < 15 && (theirs == null || mine + (have ? 0 : 1.5) < theirs + (have ? 1.5 : 0));
export const bits = n => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
