// features/manhattan/data.js — 🌆 MANHATTAN: every number, name and line of the way there, the ground and the lots
// (ci/tunnel, roadmap 74 A; the plan: 3d/docs/next/ci-manhattan.md). Parody names only — no real company, exchange, index,
// logo, sign or person.
//
// THE SWITCH: OFF again (2026-12-21, the coordinator: the tube / plaza / Gelt St pictures must pass first). `?manhattan=1` forces it. `?manhattan=1` turns it on for a page,
// `?manhattan=0` off; a test page (?test) follows `&enable=…manhattan…`. The contract (ctx.manhattan.plots() / kerbs() …)
// answers while it's OFF, so ci/wallst, ci/stocks and ci/finance can build against it.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]manhattan=([^&]*)/) || [])[1];
/** `on`: the web. `app`: the iPhone-app brake (false = Manhattan doesn't exist inside the iPhone app). */
export const SWITCH = { on: false, app: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
if (/[?&]test\b/.test(Q) && QS == null) SWITCH.on = /[?&]enable=[^&]*\bmanhattan\b/.test(Q);

export const NAME = "Manhattan";
export const TOWN = "manhattan";
export const ADDR = "hw:manhattan", ADDR_B = "hw:manhattan:b";

/** Where it stands: a stand-alone town at its own far origin (south of the highway, clear of every other town).
 *  Town-local metres: +x east, +z north; world = ORIGIN + local (no rotation). */
export const ORIGIN = { x: 5200, z: -9800 };
export const S0 = 640000;

/** The two mouths on the 16 km lap (right side, once a lap — the same metres on every lap and every screen). */
export const MOUTHS = {
    // dir: the way IN along the lap (+1: she drives in heading +s, toward Lakewood; −1: heading −s, toward Midwood)
    a: { id: "a", lap: 4850, dir: 1, addr: ADDR, name: "the Dead Battery Tunnel", short: "Dead Battery Tunnel", booth: "Marv" },
    b: { id: "b", lap: 11100, dir: -1, addr: ADDR_B, name: "the Hollandaise Tunnel", short: "Hollandaise Tunnel", booth: "Dolores" },
};

/** A mouth's shape, in its own lap frame: u = (lap s − mouth.lap) × dir (metres along the way in), d = the lap's d.
 *  The slip road leaves the right shoulder and swings out to the approach road at d = ROAD.d; the toll plaza stands across
 *  the approach; the portal opens into a berm, the tube runs on alongside the highway (the swap is `swapT` m inside). */
export const MOUTH = {
    slip: { u0: -100, u1: 20, d0: 9, half: 5.5 },      // (120 m: at most ~29° off the highway's line — a car follows it without cutting the corner)
    road: { u0: 20, u1: 140, d: 50, half: 4.5 },
    plaza: { u0: 30, u1: 85, wide: 11.5, canopy: [46, 66], booths: 58, arms: 61, lanes: [1.75, 5.25, 8.75], islands: [3.5, 7, 10.5] },
    tube: { u0: 140, len: 205, swapT: 40 },
    reserve: { u0: -165, u1: 350, dMin: 7.5, dMax: 80 },
    // the highway's boards (lap metres, each lap): [s, d, kind]
    boards: { a: [[4200, 10.6, "half"], [4560, 10.4, "next"], [5240, -10.6, "other"]], b: [[11400, -10.6, "other"]] },
};

/** The toll: inbound only (leaving Manhattan is free, as in real life). A sink — the coach is 12 a ride. */
export const TOLL = { price: 8, mailFine: 5 /* × the toll, by mail */ };

/** The street grid (town-local). x of the ns streets, z of the ew streets. */
export const GRID = {
    ns: { "West St": -240, "Broadway": -80, "Broke St": 60, "Water St": 200 },
    ew: { "Dead Battery Pl": -260, "Gelt St": -100, "Pine St": 60, "Canal St": 200 },
    /** the tunnels inside the town: a roofed street each; `swap` = where the lap and the town trade places (deep inside) */
    tunnels: {
        // (the tube runs on far past the swap point, so nobody sees its end: `from` … `to` = the street, `portal` = the mouth
        //  in town; she arrives at `swap` heading INTO town and leaves when she crosses it heading out)
        // (1,030 m from each town portal to its swap point: with the lap's stubs, the legal way through Manhattan takes
        //  at least as long as the highway between the mouths — "almost like not a shortcut", test manhattantoll)
        a: { street: "Dead Battery Tunnel", axis: "ns", c: -160, from: -1700, portal: -340, swap: -1370 },
        b: { street: "Hollandaise Tunnel", axis: "ew", c: 130, from: -1660, portal: -290, swap: -1320 },
    },
    footprint: { x0: -1680, x1: 260, z0: -1720, z1: 440 },
    /** her legal speeds (mph) for the not-a-shortcut sum: the approach, the tubes, the town (the highway is 70) */
    legal: { approach: 35, tube: 40, town: 25, highway: 70, tollStop: 6 },
};

/** THE LOTS (the contract for ci/wallst / ci/stocks / ci/finance). Town-local metres; facing = the side the door faces. */
export const LOTS = [
    // (the five building lots are the town engine's own empty lots — towns/manhattan.js › uses lot*; test manhattanground
    //  checks they agree to the metre)
    { id: "exchange", kind: "corner", name: "the exchange's lot", street: "Broke St", spot: "mhExchange", x0: -9, x1: 47, z0: -162, z1: -112, door: { x: 47, z: -137 }, facing: "e" },
    { id: "brokerage", kind: "mid", name: "the brokerage's lot", street: "Gelt St", spot: "mhBrokerage", x0: -33, x1: 13, z0: -86, z1: -50, door: { x: -10, z: -86 }, facing: "s" },
    { id: "fund", kind: "mid", name: "the fund's tower lot", street: "Gelt St", spot: "mhFund", x0: 108, x1: 154, z0: -86, z1: -42, door: { x: 131, z: -86 }, facing: "s" },
    { id: "regulator", kind: "mid", name: "the regulator's lot", street: "Gelt St", spot: "mhRegulator", x0: 108, x1: 154, z0: -158, z1: -114, door: { x: 131, z: -114 }, facing: "n" },
    { id: "bank", kind: "mid", name: "the bank tower's lot", street: "Broadway", spot: "mhBank", x0: -139, x1: -93, z0: -42, z1: 4, door: { x: -93, z: -19 }, facing: "e" },
    { id: "plaza", kind: "plaza", name: "Kugel Green", street: "Broadway", x0: -100, x1: -60, z0: -298, z1: -272, door: { x: -80, z: -285 }, facing: "n" },
    { id: "timessq", kind: "reserved", name: "Future Home of Times Square-ish", street: "Broadway", x0: -190, x1: 30, z0: 222, z1: 420, door: null, facing: "s", reserved: true },
];
/** Kerb spots for carts: ON the kerb (0.3 m inside it: every street here has its kerb 5.6 m from its centre line), so a
 *  cart (its body stands 0.8 m sidewalk-side of the spot) leaves the walk free; facing = toward the sidewalk. */
export const KERBS = [
    { id: "gelt1", x: -40, z: -105.9, facing: "s", street: "Gelt St" },
    { id: "gelt2", x: 30, z: -94.1, facing: "n", street: "Gelt St" },
    { id: "gelt3", x: 100, z: -105.9, facing: "s", street: "Gelt St" },
    { id: "broke1", x: 54.1, z: -60, facing: "w", street: "Broke St" },
    { id: "broke2", x: 65.9, z: -180, facing: "e", street: "Broke St" },
    { id: "bway1", x: -74.1, z: -20, facing: "e", street: "Broadway" },
    { id: "plaza1", x: -60, z: -265.9, facing: "s", street: "Dead Battery Pl" },
];

/** Lines (the game's voice). */
export const L = {
    coachLine: "On the right: the Dead Battery Tunnel to Manhattan. Eight coins to go in, free to come out. We don't go. We have a schedule.",
};
