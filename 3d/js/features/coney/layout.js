// features/coney/layout.js — 🎡 CONEY ISLAND, the ground plan (roadmap 50, ci/coney). PURE DATA: no imports, no THREE.
// THE CONTRACT between the place (ci/coney) and the rides + games (ci/coneypark): the plots below don't move.
//
// THE FRAME. Town-local metres, world = ORIGIN + local (no rotation). +z = the SEA (the game's sun sets toward +z, so the
// sunset happens over the water), −z = the city and the Q's last stop. Looking out to sea, +x is on her LEFT.
// A heading h looks toward (sin h, cos h): h 0 faces the sea, h π faces the city.
//
//      city   z −62 … −14   the Q's terminal (x −45 … 45)
//             z  0          Surf Ave (an avenue: shops on its city side, + on its sea side west of Stillwell)
//             z  14 … 74    THE MIDWAY: every plot stands here
//             z  78 … 96    the boardwalk (she arrives down Stillwell Ave, x 0, and walks out onto it)
//             z  96 … 150   the sand (four lots on it, z 105 … 141)     · z 150 → the sea · the pier: x −66 … −54, out to z 214
//
// A PLOT = { id, name, x, z (its centre), h (the way its FRONT faces), w (across the front), d (front to back), high (the
// most it may stand up, m) }. An attraction builds in the plot's OWN frame: origin = the plot's centre on the ground,
// +z = out of the front, +x = along the front; it stays inside w × d (a sign or an awning may lean out 1.5 m over the front).
// Everything between the front of a plot and the boardwalk's edge (z 78) is kept clear for people to stand and queue.

/** Its own far origin: west of Manhattan's (5200, −9800), clear of the highway and of every other town. */
export const ORIGIN = { x: -2600, z: -11800 };
export const S0 = 660000;

export const STREETS = { surf: 0, stillwell: 0, w15: -132, w8: 232 };
/** The boardwalk (z0 … z1, x0 … x1), its middle line, the rail on the sea side and the steps down to the sand (x from, to). */
export const WALK = { x0: -236, x1: 256, z0: 78, z1: 96, mid: 87, rail: 95.4, steps: [[-126, -116], [-68, -52], [-6, 6], [64, 74], [150, 160], [222, 232]] };
export const SAND = { z0: 96, z1: 150 };
export const SEA = { z0: 150 };
export const PIER = { x0: -66, x1: -54, z0: 96, z1: 214 };
/** The Q's terminal: its front doors open on Surf Ave at `door`. */
export const STATION = { x0: -45, x1: 45, z0: -62, z1: -14, door: { x: 0, z: -11.5, h: 0 } };

export const PLOTS = [
    // ── ci/coneypark's ──
    { id: "coaster", name: "the coaster", x: 150, z: 44, h: 0, w: 130, d: 56, high: 26 },
    { id: "slow", name: "the slower ride", x: 54, z: 50, h: 0, w: 36, d: 40, high: 30 },
    { id: "skee", name: "skee-ball", x: -20, z: 67, h: 0, w: 14, d: 14, high: 7 },
    { id: "prizes", name: "the prize booth", x: -35, z: 67, h: 0, w: 10, d: 14, high: 7 },
    { id: "rings", name: "ring toss", x: -48, z: 67, h: 0, w: 10, d: 14, high: 7 },
    { id: "extra", name: "what she builds (features/works)", x: -96, z: 54, h: 0, w: 32, d: 36, high: 30 },
    { id: "extra2", name: "Mr. Fink's other lot (features/works; nothing there until it opens)", x: -166, z: 54, h: 0, w: 32, d: 36, high: 30 },
    { id: "extra3", name: "Mr. Fink's third lot (features/works)", x: -204, z: 54, h: 0, w: 32, d: 36, high: 30 },
    // (on the sand, between the steps: their fronts face the boardwalk. The beach's own things keep out of them: onSandLot)
    { id: "sand1", name: "the sand by the pier (features/works)", x: -92, z: 123, h: Math.PI, w: 32, d: 36, high: 30, sand: true },
    { id: "sand2", name: "the sand across from the wheel (features/works)", x: 37, z: 123, h: Math.PI, w: 32, d: 36, high: 30, sand: true },
    { id: "sand3", name: "the sand across from the coaster (features/works)", x: 110, z: 123, h: Math.PI, w: 32, d: 36, high: 30, sand: true },
    { id: "sand4", name: "the far end of the sand (features/works)", x: 190, z: 123, h: Math.PI, w: 32, d: 36, high: 30, sand: true },
    // ── ci/coney's own ──
    { id: "hotdogs", name: "the hot dog stand", x: 21, z: 67, h: 0, w: 16, d: 14, high: 9, own: true },
];
/** Is (x, z) on one of the lots on the sand (pad: metres round it)? */
export const onSandLot = (x, z, pad = 1) => PLOTS.some(p => p.sand && Math.abs(x - p.x) < p.w / 2 + pad && Math.abs(z - p.z) < p.d / 2 + pad);
export const plotOf = id => PLOTS.find(p => p.id === id) || null;

/** Places by name (local): where she meets a friend, where the pins point, where `ctx.coney.go(name)` puts her down. */
export const SPOTS = {
    station: { x: 0, z: -4.5, h: 0 },
    boardwalk: { x: 0, z: 84, h: 0 },
    meet: { x: 4, z: 90, h: 0 },          // under the big clock at the end of Stillwell: "meet me at the clock"
    pier: { x: -60, z: 205, h: 0 },
    sand: { x: 0, z: 120, h: 0 },
    coaster: { x: 150, z: 80, h: Math.PI }, slow: { x: 54, z: 80, h: Math.PI }, skee: { x: -20, z: 80, h: Math.PI },
    rings: { x: -48, z: 80, h: Math.PI }, prizes: { x: -35, z: 80, h: Math.PI }, hotdogs: { x: 21, z: 80, h: Math.PI },
};

const S = (p, x, z) => ({ x: p.x + x * Math.cos(p.h) + z * Math.sin(p.h), z: p.z - x * Math.sin(p.h) + z * Math.cos(p.h) });
/** A point of plot p's own frame → town-local → world. */
export const plotToTown = S;
export const toWorld = (x, z) => ({ x: ORIGIN.x + x, z: ORIGIN.z + z });
export const toLocal = (x, z) => ({ x: x - ORIGIN.x, z: z - ORIGIN.z });
export const plotToWorld = (p, x, z) => { const q = S(p, x, z); return toWorld(q.x, q.z); };
