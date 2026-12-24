// features/roadster/air.js — how the Luftmensch goes up and comes down: pure numbers in, numbers out (no game state: tested in node). One car, one tank.
//   tap LIFT = a hop (over the car in front) · hold = up, and the higher the thinner the air under it: it hangs a little under `top` · let go = it falls
//   the tank: a hop, then so much a second; dry = a cough of half thrust, then nothing. On the ground it fills: slowly rolling, fast on the brakes.
export const AIR = {
    g: 16,                       // play/ramps.js GRAV: the same fall as off a ramp
    hop: 7.8, hopCost: 0.15,     // m/s up at the press; what it takes out of the tank
    push: 27, damp: 1.7,         // m/s² at the ground; how much it steadies itself while it blows
    burn: 0.165,                 // of the tank a second
    top: { road: 6.2, town: 4.8, low: 1.15 },
    cough: 0.75, coughPush: 0.62,
    fill: { still: 0.03, roll: 0.045, brake: 0.2 },
    turn: 1.5, carry: 0.8,       // rad/s at full stick; how much of her way turns with the nose
    gas: 7, brake: 11,           // m/s² with nothing under the wheels
    soft: 4.6, ok: 9.4, hard: 12.4,       // m/s at the ground: butter · fine · hard (speed) · past it: a dent
};
export const newTank = () => ({ air: 1, cough: 0, burning: false });
/** One frame in the air. S = { y, vy }, T = the tank; hold = LIFT held; top = how high it may hang here (m over the road). → is it blowing? */
export function step(S, T, hold, dt, top = AIR.top.road) {
    let a = -AIR.g, on = false;
    if (hold && T.air > 0) { T.air = Math.max(0, T.air - AIR.burn * dt); if (T.air <= 0) T.cough = AIR.cough; on = true; }
    else if (hold && T.cough > 0) { T.cough -= dt; on = true; }
    if (on) { const k = T.air > 0 ? 1 : AIR.coughPush, thin = (AIR.push - AIR.g) / top; a += k * Math.max(0, AIR.push - thin * Math.max(0, S.y)) - AIR.damp * S.vy; }
    if (S.y > top + 0.5 && S.vy > 0) a -= 30 * (S.y - top);
    S.vy += a * dt; S.y += S.vy * dt; T.burning = on; return on;
}
/** The press that leaves the ground. → did it? (a hop costs a hop) */
export function hop(S, T, top = AIR.top.road) { if (T.air < AIR.hopCost) return false; T.air -= AIR.hopCost; T.cough = 0; S.vy = Math.max(S.vy, Math.min(AIR.hop, Math.sqrt(2 * AIR.g * top))); return true; }
/** On its wheels: the tank fills. */
export function fill(T, dt, { speed = 0, brake = 0, k = 1 } = {}) { const F = AIR.fill, r = brake > 0.3 && speed > 4 ? F.brake : speed > 3 ? F.roll : F.still; T.air = Math.min(1, T.air + r * k * dt); T.cough = 0; T.burning = false; return T.air; }
/** v = how fast the ground came up (m/s). */
export const grade = v => (v < AIR.soft ? "soft" : v < AIR.ok ? "ok" : v < AIR.hard ? "hard" : "bad");
/** A flight by a rule, for the tests and the tuning: lift(t, S, T) → hold. */
export function fly(lift, { top = AIR.top.road, dt = 1 / 60, air = 1 } = {}) { const S = { y: 0, vy: 0 }, T = { air, cough: 0 }; let t = 0, max = 0; if (!hop(S, T, top)) return null; do { step(S, T, lift(t, S, T), dt, top); t += dt; max = Math.max(max, S.y); } while (S.y > 0 && t < 60); return { t: +t.toFixed(2), max: +max.toFixed(2), v: +(-S.vy).toFixed(1), grade: grade(-S.vy), left: +T.air.toFixed(2) }; }
