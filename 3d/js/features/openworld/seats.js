// features/openworld — 💺 HOW MANY FIT, AND WHERE EACH ONE SITS (ci/seats; the owner, 2026-12-27: "one of them stole a minivan but it was only able
// to fit one friend, even tho it's a big car"). One table by the vehicle's model key, for every car a friend can hop into: her own (they are all the
// same open two-seater underneath), and whatever she borrowed / jacked / took for a job (ctx.foot.vehicle.kind = a friend's d.x.v[0], so every screen
// knows it). A group is at most 8 people: seven passengers is "everybody", in a bus too.
//
// Place 0 is the wheel, 1 the seat beside it, then row by row. A rider says which place is hers (d.x.rs, beside d.x.rd = whose car): nobody ever moves
// up because somebody else got out. Two in one place at the same moment: whoever's id comes first keeps it, the other takes the next free one, worked
// out the same on every screen (sort()). Copies of the game from before this (g2 < 2) know one seat and send no place: with one of them in the car, or
// at the wheel, that car has one seat (they would throw their passenger out over the second, or draw two in each other).
//
//   at: [x (+ = the driver's side), z (+ = forward)] by place   y: where the shoes are   s: her size (looked at in a cut through every body: heads under the roof,
//   shoes on the floor, elbows inside the glass)   w: half the body's width, when it isn't a car's 0.95
const row = (z, ...xs) => xs.map(x => [x, z]);
const CAR = { y: 0.33, s: 0.79, at: [...row(-0.27, 0.32, -0.32), ...row(-0.93, 0.39, -0.39, 0)] };
const VAN = { y: 0.42, s: 0.92, at: [...row(0.45, 0.38, -0.38), ...row(-0.5, 0.47, -0.47, 0), ...row(-1.45, 0.47, -0.47, 0)] };
const bus = (z, back, y) => ({ y, s: 0.86, w: 1.28, at: [[0.72, z], ...row(back, -0.75, 0.75), ...row(back - 1.1, -0.75, 0.75), ...row(back - 2.2, -0.75, 0.75), [-0.75, back - 3.3]] });
const bench = (z, y, x) => ({ y, s: 0.8, w: 1.1, at: row(z, x, -x, 0) });
export const PLACES = {
    sedan: CAR, cop: CAR, rides_taxi: CAR, airport_taxi: CAR,
    streets_sports: { y: 0.27, s: 0.64, at: row(-0.34, 0.33, -0.33) },          // (two doors, two seats, a low roof)
    van: VAN, town_minivan: VAN,
    truck: bench(2.42, 0.9, 0.62), foot_ambulance: bench(1.35, 0.58, 0.54), journey_icecream: bench(1.75, 0.75, 0.56),
    town_mw_sweeper: { y: 1.0, s: 0.8, w: 1.12, at: row(1.4, 0.45, -0.45) },
    foot_bus: bus(4.1, 2.9, 1.35), airport_shuttle: bus(4.0, 2.4, 1.4), roadevents_school_bus: bus(2.75, 1.6, 1.42),
    foot_dozer: { y: 1, s: 0.8, at: [[0, 0]] }, farm_tractor: { y: 1, s: 0.8, at: [[0, 0]] },          // (one seat, and somebody's on it)
};
/** Her own car, whichever: two seats, drawn at the model's own anchor (ride.js). */
const OWN = { own: true, at: row(-0.4, 0.38, -0.38) };
/** A vehicle nobody listed: the one passenger every car had. */
const OTHER = { y: 0.25, s: 0.8, at: row(-0.1, 0.38, -0.38) };
/** The places of vehicle `kind` (its model key; null = her own car). */
export const placesOf = kind => (!kind ? OWN : (Object.prototype.hasOwnProperty.call(PLACES, kind) && PLACES[kind]) || OTHER);
/** How many passengers fit. */
export const roomIn = kind => placesOf(kind).at.length - 1;
/** Place i's door: the side of the car (+1 the driver's; code ±2 = its back door, Door_RL / Door_RR), her hips' place in the seat, half the body's width. */
export function doorOf(kind, i) {
    const L = placesOf(kind), a = L.at[i] || L.at[1] || L.at[0], side = a[0] > 0.05 ? 1 : -1;
    return { side, code: L.at[0][1] - a[1] > 0.5 ? side * 2 : side, x: a[0], y: L.own ? 0.62 : L.y + 0.45 * L.s, z: a[1], w: L.w || 0.95, own: !!L.own };
}

/** riders: [{ uid, rs (the place she says, or null), old, stale }] → Map uid → place (1…n), 0 = there's none left for her. Everybody keeps the place
 *  she says while it's hers alone; the same answer on every screen. A line that has gone quiet comes last: her place may be taken. */
export function sort(riders, n) {
    const out = new Map(), used = new Set(), L = riders.slice().sort((a, b) => (a.stale ? 1 : 0) - (b.stale ? 1 : 0) || (a.uid < b.uid ? -1 : 1));
    if (L.some(r => r.old)) n = Math.min(n, 1);
    for (const r of L) { const c = r.old ? 1 : r.rs; if (c >= 1 && c <= n && !used.has(c)) { used.add(c); out.set(r.uid, c); } }
    for (const r of L) { if (out.has(r.uid)) continue; let c = 1; while (used.has(c)) c++; if (c > n) c = 0; else used.add(c); out.set(r.uid, c); }
    return out;
}
