// features/town/towns — CONEY ISLAND, as data (roadmap 50, ci/coney). A US town that is NOT on the highway's ROUTE: a
// stand-alone town at its own far origin, reached by the Q's last stop (features/coney). One avenue (Surf Ave), Stillwell
// down to the boardwalk, the midway between them (EMPTY here: features/coney/layout.js › PLOTS are built by the attractions),
// the boardwalk along the sand. No cars: nobody has ever found parking.
// Local frame: +x east-ish, +z the sea; world = origin + local (no rotation).
import * as L from "./coney-lines.js";
import { ctx } from "../../../core/ctx.js";
import { ORIGIN, S0, STREETS, WALK } from "../../coney/layout.js";

const ns = (name, x, a0, a1, o = {}) => Object.assign({ name, axis: "ns", c: x, a0, a1, lanes: 1, park: false, lines: false, blade: L.BLADES[name] }, o);
const ew = (name, z, a0, a1, o = {}) => Object.assign({ name, axis: "ew", c: z, a0, a1, lanes: 1, park: false, lines: false, blade: L.BLADES[name] }, o);
const BRICK = ["#B5674A", "#C98B5E", "#D9B48A", "#9FB7B0", "#C46A5A", "#E3CDA2"], AWN = ["#D32F2F", "#F9A825", "#1565C0", "#00897B", "#E65100"];
const pick = (a, R) => a[Math.floor(R() * a.length)];
const cold = () => { const m = new Date().getMonth(); return m >= 10 || m <= 2; };

export default {
    id: "coney",
    name: "Coney Island",
    emoji: "🎡",
    region: "us",
    origin: Object.assign({}, ORIGIN),
    s0: S0,
    ground: "#C9C2B2", pave: 1,
    lampGap: 26,
    seed: 50,
    cell: 70,
    noStops: true,
    noFronts: true,                       // (its shops are scenery: nothing to rent, nothing to claim)
    paveToFronts: true,
    squares: [
        { name: "The Pier", x0: -68, x1: -52, z0: 100, z1: 216 },
        { name: "The Beach", x0: -400, x1: 400, z0: WALK.z1 + 0.5, z1: 400 },
        { name: "The Boardwalk", x0: -400, x1: 400, z0: WALK.z0 - 1, z1: WALK.z1 + 0.5 },
        { name: "The Midway", x0: -128, x1: 226, z0: 12, z1: WALK.z0 - 1 },
    ],
    blade: { bg: "#0D47A1", fg: ["#FFFFFF", "#FFFFFF"], border: "#FFFFFF" },
    streets: [
        ew("Surf Ave", STREETS.surf, STREETS.w15 - 8, STREETS.w8 + 8, { lanes: 1, sidewalk: 5, zebra: true, priority: true }),
        ew("Boardwalk", WALK.mid, WALK.x0, WALK.x1, { sidewalk: 6 }),
        ns("Stillwell Ave", STREETS.stillwell, 0, WALK.mid, { sidewalk: 3.5, zebra: true }),
        ns("W 15th St", STREETS.w15, 0, WALK.mid, { sidewalk: 2.5 }),
        ns("W 8th St", STREETS.w8, 0, WALK.mid, { sidewalk: 2.5 }),
    ],
    blockDefault: "open",
    // (both are open ground: she looks right across the midway to the boards. Only the row of shops on Surf Ave's sea side is in the way —
    //  as whole blocks they hid everybody on the boardwalk from Surf Ave)
    blocks: { "0,0": { faces: { s: "surf" }, solid: false }, "1,0": { faces: {}, solid: false } },
    occluders: [[-129, -11, 12, 25]],
    faceKinds: {
        open: { fill: [] },
        surf: { fill: ["town_mw_store"], gap: 0.3, list: "surf" },
        surf2: { fill: ["town_mw_store"], gap: 0.3, list: "surf2" },
    },
    storeStyle: { surf: { bg: "#FFF3D6", fg: ["#C62828", "#1565C0"] }, surf2: { bg: "#FFFFFF", fg: ["#0D47A1", "#C62828"] } },
    tintsFor(k, R) { return k === "town_mw_store" ? { Walls: pick(BRICK, R), Awning: pick(AWN, R), Trim: "#FFF8E7" } : null; },
    strips: [
        { street: "Surf Ave", side: -1, from: STREETS.w15 + 4, to: -50, use: "surf2", depth: 14 },
        { street: "Surf Ave", side: -1, from: 50, to: STREETS.w8 - 4, use: "surf", depth: 14 },
    ],
    spots: Object.fromEntries(Object.entries({
        fima: [-17, 91.6], murray: [-57.4, 184], raya: [40, 83], twins: [-24, 134], oblonsky: [-82, 92.2],
    }).map(([k, [x, z]]) => [k, { street: "Boardwalk", along: x, d: z - WALK.mid, bench: false }])),
    people: ["fima", "murray", "raya", "twins", "oblonsky"].map(id => ({ id, at: id })),
    crowd: { get walkers() { return ctx.gfx && ctx.gfx.tier === "low" ? 60 : 90; }, weights: { Boardwalk: 6, "Surf Ave": 2, "Stillwell Ave": 2, "W 15th St": 0, "W 8th St": 0 },
        walkAt: { Boardwalk: { d: 2.6, p: 0.6 } },
        get tops() { return cold() ? ["#263238", "#5D4037", "#1A237E", "#B71C1C", "#37474F", "#33691E", "#6A1B9A", "#8D6E63", "#ECEFF1", "#00695C"]
            : ["#FFFFFF", "#FFEB3B", "#4FC3F7", "#F48FB1", "#81C784", "#FF8A65", "#B39DDB", "#26C6DA", "#E57373", "#FFF59D"]; },
        bottoms: ["#263238", "#1A237E", "#3E2723", "#424242", "#455A64", "#5D4037"],
        porches: 0, bikes: 0, mix: { man: 5, woman: 5, pair: 5, stroller: 3, dog: 2 }, porchMix: { reader: 1 } },
    bikes: 0, geese: 0,
    notices: [],
    water: [], woods: [],
    // the city behind: tall brick apartment houses past Surf Ave, and along the shore both ways
    skyline: [[-240, -66, -60, -66], [60, -66, 250, -66], [-300, -40, -300, 70], [320, -40, 320, 70]],
    skylineH: { min: 16, max: 52 },
    skylineWalls: ["#B9795B", "#C48E6C", "#A96A50", "#CDB08E", "#BBAF9E"],
    signs: [], coins: [],
    entry: { street: "Surf Ave", along: 60, d: 0, dir: 1 },
    exits: [], traffic: {}, routes: {},
    speedLimitMph: 15, speedingMph: 30,
    parked: [], parkRate: 0,
    models: ["town_mw_store", "town_lamp", "town_mw_train", "town_brooklyn", "town_local", "town_mom", "town_agent", "npcMan", "npcWoman", "npcKid"],
    lines: L,
};
