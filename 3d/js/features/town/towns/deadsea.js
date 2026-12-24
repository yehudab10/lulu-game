// features/town/towns — EIN KVETCH on the Dead Sea, as data (roadmap 111, ci/il-sea). A `region: "il"` town that is hardly a
// town: one short promenade between the cliffs and the water. An invented place; no border and no map, the far shore is haze.
// Everything that makes it a place is features/deadsea (layout.js: what stands where).
import * as L from "./deadsea-lines.js";
import { ORIGIN, S0, HOSTEL } from "../../deadsea/layout.js";

export default {
    id: "deadsea",
    name: "Ein Kvetch",
    emoji: "🧂",
    region: "il",
    origin: Object.assign({}, ORIGIN),
    s0: S0,
    ground: "#D9C6A4", pave: 0,
    lampGap: 26,
    seed: 111,
    cell: 70,
    noStops: true, noFronts: true, solar: true,
    squares: [
        { name: "The Water", x0: -400, x1: 400, z0: -900, z1: -46 },
        { name: "Ein Kvetch Beach", x0: -400, x1: 400, z0: -46, z1: -6 },
    ],
    blade: { bg: "#FFFFFF", fg: ["#8D4B2B", "#8D4B2B"], border: "#C49A6C" },
    streets: [
        { name: "Sulfur Promenade", axis: "ew", c: 0, a0: -92, a1: 92, lanes: 1, park: false, lines: false, sidewalk: 3.5, blade: L.BLADES["Sulfur Promenade"] },
        { name: "The Road Up", axis: "ns", c: 70, a0: 0, a1: 60, lanes: 1, park: false, lines: false, sidewalk: 1.5, blade: L.BLADES["The Road Up"] },
    ],
    blockDefault: "open", blocks: {}, faceKinds: { open: { fill: [] } }, strips: [],
    // 🛏️ the bed for the night: ilhotel builds the hostel, its door and its room from this row alone
    beds: [{ id: "dsHostel", kind: "hostel", price: 35, shabbos: true, door: { x: HOSTEL.x, z: HOSTEL.z, ry: HOSTEL.ry }, block: { w: 18, d: 11, floors: 2 } }],
    spots: {}, people: [],
    crowd: { walkers: 26, weights: { "Sulfur Promenade": 1, "The Road Up": 0 },
        tops: ["#FFFFFF", "#FFF3E0", "#4FC3F7", "#F8BBD0", "#FFCC80", "#B2DFDB", "#CE93D8"],
        bottoms: ["#ECEFF1", "#5D4037", "#263238", "#90CAF9", "#D7CCC8"],
        porches: 0, bikes: 0, mix: { man: 5, woman: 5, pair: 4, stroller: 1 }, porchMix: { reader: 1 } },
    bikes: 0, geese: 0, notices: [], water: [], woods: [], skyline: [], signs: [], coins: [],
    entry: { street: "Sulfur Promenade", along: -26, d: 0, dir: 1 },
    exits: [], traffic: {}, routes: {},
    speedLimitMph: 15, speedingMph: 30,
    parked: [], parkRate: 0,
    models: ["town_lamp", "town_local", "town_mom", "town_brooklyn", "npcMan", "npcWoman", "npcKid"],
    lines: L,
};
