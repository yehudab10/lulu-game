// features/manhattan/data.js — 🌆 MANHATTAN: every number, name and line of the way there, the ground and the lots
// (ci/tunnel, roadmap 74 A; the plan: 3d/docs/next/ci-manhattan.md). Parody names only — no real company, exchange, index,
// logo, sign or person.
//
// THE SWITCH: OFF until the drive in, the ground and the drive out are green. `?manhattan=1` turns it on for a page,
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
    a: { id: "a", lap: 4850, addr: ADDR, name: "the Dead Battery Tunnel", short: "Dead Battery Tunnel", booth: "Marv",
        reserve: [4722, 4975, 1, 7.5, 260] },
    b: { id: "b", lap: 11050, addr: ADDR_B, name: "the Hollandaise Tunnel", short: "Hollandaise Tunnel", booth: "Dolores",
        reserve: [10912, 11205, 1, 7.5, 260] },
};

/** The toll: inbound only (leaving Manhattan is free, as in real life). A sink — the coach is 12 a ride. */
export const TOLL = { price: 8, mailFine: 5 /* × the toll, by mail */ };

/** The street grid (town-local). x of the ns streets, z of the ew streets. */
export const GRID = {
    ns: { "West St": -240, "Broadway": -80, "Broke St": 60, "Water St": 200 },
    ew: { "Dead Battery Pl": -260, "Gelt St": -100, "Pine St": 60, "Canal St": 200 },
    /** the tunnels inside the town: a roofed street each; `swap` = where the lap and the town trade places (deep inside) */
    tunnels: {
        a: { street: "Dead Battery Tunnel", axis: "ns", c: -240, from: -800, to: -330, swap: -760, dir: 1 },
        b: { street: "Hollandaise Tunnel", axis: "ew", c: 200, from: -240, to: -760, swap: -720, dir: -1 },
    },
    footprint: { x0: -800, x1: 260, z0: -820, z1: 440 },
};

/** THE LOTS (the contract for ci/wallst / ci/stocks / ci/finance). Town-local metres; facing = the side the door faces. */
export const LOTS = [
    { id: "exchange", kind: "corner", name: "the exchange's lot", street: "Broke St", x0: -8, x1: 48, z0: -162, z1: -112, door: { x: 48, z: -137 }, facing: "e" },
    { id: "brokerage", kind: "mid", name: "the brokerage's lot", street: "Gelt St", x0: -62, x1: -16, z0: -88, z1: -52, door: { x: -39, z: -88 }, facing: "s" },
    { id: "fund", kind: "mid", name: "the fund's tower lot", street: "Gelt St", x0: 80, x1: 126, z0: -88, z1: -44, door: { x: 103, z: -88 }, facing: "s" },
    { id: "regulator", kind: "mid", name: "the regulator's lot", street: "Gelt St", x0: 80, x1: 126, z0: -156, z1: -112, door: { x: 103, z: -112 }, facing: "n" },
    { id: "bank", kind: "mid", name: "the bank tower's lot", street: "Broadway", x0: -138, x1: -92, z0: -86, z1: -40, door: { x: -92, z: -63 }, facing: "e" },
    { id: "plaza", kind: "plaza", name: "Kugel Green", street: "Broadway", x0: -100, x1: -60, z0: -298, z1: -270, door: { x: -80, z: -284 }, facing: "n" },
    { id: "timessq", kind: "reserved", name: "Future Home of Times Square-ish", street: "Broadway", x0: -190, x1: 30, z0: 222, z1: 420, door: null, facing: "s", reserved: true },
];
/** Kerb spots for carts: the kerb + the sidewalk behind it; facing = toward the sidewalk. */
export const KERBS = [
    { id: "gelt1", x: -40, z: -108, facing: "s", street: "Gelt St" },
    { id: "gelt2", x: 30, z: -92, facing: "n", street: "Gelt St" },
    { id: "gelt3", x: 100, z: -108, facing: "s", street: "Gelt St" },
    { id: "broke1", x: 52, z: -60, facing: "w", street: "Broke St" },
    { id: "broke2", x: 68, z: -180, facing: "e", street: "Broke St" },
    { id: "bway1", x: -72, z: -20, facing: "e", street: "Broadway" },
    { id: "plaza1", x: -60, z: -262, facing: "s", street: "Dead Battery Pl" },
];

/** Lines (the game's voice). */
export const L = {
    coachLine: "On the right: the Dead Battery Tunnel to Manhattan. Eight coins to go in, free to come out. We don't go. We have a schedule.",
};
