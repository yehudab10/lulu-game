// features/town/towns — MANHATTAN, as data (roadmap 74 A, ci/tunnel; the plan: 3d/docs/next/ci-manhattan.md). A US town
// that is NOT on the highway's ROUTE (no interchange, the town order untouched): a stand-alone town at its own far origin,
// reached through the Dead Battery Tunnel (lap metre 4,850) and left through the Hollandaise Tunnel (11,050) — the swap
// happens inside the tubes (features/manhattan). Lower Manhattan, squeezed: four avenues × four streets, Gelt Street (Wall
// Street's parody) in the middle, Broke St (Broad St) across it, Dead Battery Park at the tip, Broadway running north to
// the fenced block where Times Square will go (not built). Tall cheap towers (features/manhattan/models.js) on every face;
// the LOTS are empty faces another feature builds on (ci/wallst through ctx.manhattan.plots()).
// Local frame: +x east, +z north; world = origin + local (no rotation).
import * as L from "./manhattan-lines.js";
import { DIMS as MH_DIMS } from "../../manhattan/models.js";
import { ORIGIN, S0, GRID } from "../../manhattan/data.js";
import { SWITCH as TSQ } from "../../timessq/data.js";              // (🌃 Times Square-ish, ci/timessq: two more streets north of Canal St; off = Broadway ends at the barricade)
import { STREETS as TS } from "../../timessq/layout.js";
import { nuClearing, nuUse } from "../../gallery/model.js";          // (🖼️ NU., the art gallery on Broadway, ci/gallery: off = the towers stay)

const X = GRID.ns, Z = GRID.ew;
const XW = X["West St"], XB = X["Broadway"], XK = X["Broke St"], XR = X["Water St"];
const ZB = Z["Dead Battery Pl"], ZG = Z["Gelt St"], ZP = Z["Pine St"], ZC = Z["Canal St"];
const ns = (name, x, a0, a1, o = {}) => Object.assign({ name, axis: "ns", c: x, a0, a1, blade: L.BLADES[name] }, o);
const ew = (name, z, a0, a1, o = {}) => Object.assign({ name, axis: "ew", c: z, a0, a1, blade: L.BLADES[name] }, o);
const TA = GRID.tunnels.a, TB = GRID.tunnels.b;
const STONE = ["#C9B99A", "#BFAE8E", "#D2C4A8", "#B5A389", "#CBBFA6"], BRICK = ["#9C5B45", "#8E4E3B", "#A8674F", "#7F4A3A"];
const GLASS = ["#7FA6C2", "#6F97B5", "#8DB3CC", "#5E87A6"];
const AWN = ["#2E7D32", "#C62828", "#1565C0", "#F9A825", "#6A1B9A", "#00838F", "#4E342E"], FASCIA = ["#263238", "#1B5E20", "#4A148C", "#B71C1C", "#0D47A1", "#3E2723"];
const pick = (a, R) => a[Math.floor(R() * a.length)];
const TOWERS = ["mh_tower_a", "mh_tower_b", "mh_tower_c", "mh_low", "mh_low", "mh_tower_a"];

export default {
    id: "manhattan",
    name: "Manhattan",
    emoji: "🌆",
    region: "us",
    origin: Object.assign({}, ORIGIN),    // (south of the highway, clear of Lakewood, Midwood, Jerusalem + Tel Aviv)
    s0: S0,
    ground: "#BDB8AE", pave: 1,          // (paved from tower to tower: world.js › uPave)
    seed: 74,
    cell: 90,
    paveToFronts: true,                   // concrete right up to the towers (no lawn band)
    dims: MH_DIMS,
    blade: { bg: "#1B5E20", fg: ["#FFFFFF", "#FFFFFF"], border: "#FFFFFF" },

    streets: [
        ns("West St", XW, ZB - 8, ZC + 38, { lanes: 2, park: false, sidewalk: 4, zebra: true, priority: true }),
        ns("Broadway", XB, ZB - 8, TSQ.on ? TS.broadwayEnd : 430, { sidewalk: 5, zebra: true, priority: true }),
        ns("Broke St", XK, ZB - 8, ZC + 8, { sidewalk: 5, zebra: true }),
        ns("Water St", XR, ZB - 8, ZC + 8, { sidewalk: 4 }),
        ew("Dead Battery Pl", ZB, XW - 8, XR + 8, { sidewalk: 4, zebra: true }),
        ew("Gelt St", ZG, XW - 8, XR + 8, { sidewalk: 6, zebra: true, priority: true }),
        ew("Pine St", ZP, XW - 8, XR + 8, { sidewalk: 4 }),
        ew("Canal St", ZC, XW - 8, XR + 8, { sidewalk: 4, zebra: true }),
        // the tunnels: roofed streets (features/manhattan draws the tube), T-ing into the grid
        ns(TA.street, TA.c, TA.from, ZB + 8, { grid: false, lanes: 2, park: false, sidewalk: 1.2, priority: true }),
        ew(TB.street, TB.c, TB.from, XW + 8, { grid: false, lanes: 2, park: false, sidewalk: 1.2, priority: true }),
    ].concat(TSQ.on ? [Object.assign({ blade: L.BLADES[TS.avenue.name] }, TS.avenue), Object.assign({ blade: L.BLADES[TS.top.name] }, TS.top)] : []),
    blockDefault: "towers",
    // block keys: k = West→Broadway (0), Broadway→Broke (1), Broke→Water (2); l = Battery→Gelt (0), Gelt→Pine (1), Pine→Canal (2)
    blocks: {
        "1,0": { faces: { e: "lotExchange", n: "lotExchangeN" } },
        "1,1": { faces: { s: "lotBrokerage" } },
        "2,1": { faces: { s: "lotFund" } },
        "2,0": { faces: { n: "lotRegulator" } },
        "0,1": { faces: { e: "lotBank" } },
    },
    clearings: [          // (features/works/lots.js: two empty lots an idea can be built on; the towers in the gap are left out)
        { block: "1,2", face: "w", w: 22, d: 19, spot: "worksLot1" }, { block: "1,2", face: "s", u: -14, w: 22, d: 19, spot: "worksLot2" },
        ...nuClearing({ block: "0,2", face: "e", u: 29.5 }),       // (features/gallery: NU. stands in its gap)
    ],
    faceKinds: {
        towers: { fill: TOWERS, gap: 0.4 },
    },
    // THE LOTS — empty faces among the towers (ci/wallst builds on them; features/manhattan/data.js › LOTS is the contract)
    uses: {
        lotExchange: { lot: true, among: "towers", dims: { w: 50, d: 56, prot: 0 }, u: 44, spot: "mhExchange" },
        lotExchangeN: { lot: true, among: "towers", dims: { w: 56, d: 20, prot: 0 }, u: -29, spot: "mhExchangeN" },
        lotBrokerage: { lot: true, among: "towers", dims: { w: 46, d: 36, prot: 0 }, u: 0, spot: "mhBrokerage" },
        lotFund: { lot: true, among: "towers", dims: { w: 46, d: 44, prot: 0 }, u: 0, spot: "mhFund" },
        lotRegulator: { lot: true, among: "towers", dims: { w: 46, d: 44, prot: 0 }, u: 0, spot: "mhRegulator" },
        lotBank: { lot: true, among: "towers", dims: { w: 46, d: 46, prot: 0 }, u: 0, spot: "mhBank" },
        gallery: nuUse(),
    },
    tintsFor(k, R) {
        const shop = { Awning: pick(AWN, R), Fascia: pick(FASCIA, R) };
        if (k === "mh_tower_c") return Object.assign({ Walls: pick(GLASS, R) }, shop);
        if (k === "mh_low") return Object.assign({ Walls: pick(BRICK, R) }, shop);
        if (k.startsWith("mh_")) return Object.assign({ Walls: pick(STONE, R) }, shop);
        return null;
    },
    // rows of towers outside the blocks: east of Water St, north of Canal St (either side of the Times Square block)
    // (side: along z, −1 is east; along x, +1 is north. They stood the other way round, inside the blocks: two rows of towers in each other, one
    //  of them right across Broke St and one across Gelt St)
    strips: [
        { street: "Water St", side: -1, from: ZB + 12, to: ZC - 12, use: "towers", depth: 20 },
        { street: "Canal St", side: 1, from: XW + 12, to: -200, use: "towers", depth: 20 },
        { street: "Canal St", side: 1, from: 40, to: XR - 12, use: "towers", depth: 20 },
    ],
    spots: {},
    people: [],
    // (Gelt St + its kerbs, the five lots and Kugel Green are ci/wallst's crowd — ours walks the rest of Manhattan)
    crowd: { walkers: 140, weights: { "Gelt St": 0, Broadway: 4, "Broke St": 1, "West St": 1, "Water St": 1, "Pine St": 1, "Canal St": 1, "Dead Battery Pl": 2, [TS.avenue.name]: 0, [TS.top.name]: 0 },
        // (on the streets with ci/wallst's carts at the kerb, ours walk the building side of the pavement: past the cart + its vendor)
        walkAt: { Broadway: { d: 9.6, p: 1 }, "Broke St": { d: 9.6, p: 1 }, "Dead Battery Pl": { d: 9.0, p: 1 } },
        tops: ["#263238", "#37474F", "#1A237E", "#FFFFFF", "#455A64", "#212121", "#5D4037", "#B0BEC5", "#0D47A1", "#FAFAFA"],
        bottoms: ["#212121", "#263238", "#37474F", "#424242", "#1A237E", "#3E2723"],
        porches: 0, bikes: 0, mix: { man: 6, woman: 5, pair: 3, stroller: 1, scooter: 1, dog: 1 }, porchMix: { reader: 1 } },
    bikes: 0, geese: 0,
    notices: [],
    // the harbour south of Dead Battery Park + the river west of West St (the tubes run under them: a grassy berm each)
    water: [{ x0: TB.from - 80, x1: XR + 400, z0: TA.from - 80, z1: ZB - 150 }, { x0: TB.from - 80, x1: XW - 60, z0: ZB - 150, z1: ZC + 60 }],
    // (past the ends of the streets she stops; the park down to the harbour is open: ctx.town.edgeAt)
    edge: 62, open: [{ x0: -330, x1: 330, z0: -430, z1: -250 }],
    woods: [],
    // the city beyond: tall boxes past every edge (landmarks.js › skyline, `skylineH` = Manhattan heights)
    skyline: [
        [XR + 40, ZB - 20, XR + 40, ZC + 30], [XW - 30, ZC + 30, -200, ZC + 30], [40, ZC + 30, XR + 40, ZC + 30],
        ...(TSQ.on ? [[-215, 476, 45, 476]] : [[-200, 440, 40, 440]]), [XW - 720, ZB - 260, XW - 720, TB.c - 44], [XW - 720, TB.c + 16, XW - 720, ZC + 260],      // (the last two: the far bank, across the river,
        // with a gap where the Hollandaise Tunnel runs: one of its towers, hedge, trees and all, stood across the road INSIDE the tube. A row's last block ends up to 28 m past its line)
    ],
    skylineH: { min: 30, max: 110 },
    skylineWalls: STONE.concat(GLASS, BRICK, ["#9EA7AD", "#B0B6BA"]),
    /** The sign for where she comes up: the square, up north, has its own. */
    welcomeAt: (x, z) => (z > 205 ? ["TIMES SQUARE-ISH", "look up · keep walking"] : null),
    welcome: { street: "West St", along: ZB - 2, d: -12, rot: Math.PI / 2, lines: L.SIGNS.welcome },
    signs: [],
    coins: [],
    entry: { street: TA.street, along: TA.swap - TA.from, d: -1.75, dir: 1 },
    exits: [],
    traffic: { town_carsvc: 5, town_citybus: 1, cop: 1 },
    routes: { town_citybus: ["Broadway", "Gelt St", "West St", "Canal St"] },
    // 🌃 Times Square-ish runs its own traffic round the bow-tie, and has the light (features/timessq/flow.js)
    signals: TSQ.on ? [["Broadway", TS.avenue.name]] : [], keepOut: TSQ.on ? [{ street: "Broadway", from: ZC, to: 999 }, { street: TS.avenue.name, from: -999, to: 9999 }, { street: TS.top.name, from: -9999, to: 9999 }] : [],
    speedLimitMph: 25, speedingMph: 46,
    parkRate: 0.5,
    // (🪧 where she dances for the hat, left of the Schmaltz's doors — broadway/street.js: nobody parks between her and whoever looks)
    noPark: (TSQ.on ? [{ x: -75, z: 275, r: 11 }] : []).concat(nuClearing({}).length ? [{ x: -86, z: 161, r: 8 }] : []),      // (🖼️ …nor in front of the potato)
    parked: [{ key: "town_mw_sedan_lod", w: 1, paints: ["#F2C230", "#26282D", "#F2C230", "#B0BEC5", "#1E3A5F", "#F5F5F5"] }],
    models: [
        "town_mw_store", "town_mw_sedan_lod", "town_minivan", "town_minivan_lod", "town_lamp", "town_stop", "town_welcome",
        "treeRound", "foot_bus", "sedan", "cop", "town_brooklyn", "town_local", "town_agent", "npcMan", "npcWoman", "npcKid",
    ],
    lines: L,
};
