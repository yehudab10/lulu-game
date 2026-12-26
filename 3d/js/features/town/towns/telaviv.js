// features/town/towns — TEL AVIV, as data (roadmap 49 · Israel stage 3, ci/telaviv; brief 3d/docs/next/ISRAEL.md). A
// `region: "il"` town — not on the highway's ROUTE; reached from Ben Gurion's kerb, the Jerusalem sherut, or
// `?abroad=il&town=telaviv`.
//
// The OPPOSITE of Jerusalem's stone and quiet: white, sea, sun, noise. ONE spine, east → west, city to sea (local +z = WEST:
// the game's sun sets toward +z, so the sunset happens over the water where she looks):
//   Rothschild Blvd (x 0: a wide street whose middle is the tree walk — features/telaviv/streets.js) · Dizengoff Square
//   (where it meets Dizengoff St: the round plaza + the turning fountain) · Gordon St · the Tayelet (the promenade along the
//   beach, an ew street) · the sand · the sea (features/telaviv/beach.js).
// Frishman + Bograshov either side; Allenby · Sheinkin · Dizengoff · HaYarkon across. Real street names, squeezed spacing.
// NO CARS: no traffic, no parking lanes, no stop signs — she walks, swims and scooters. White Bauhaus blocks
// (features/telaviv/apts.js), two floors of flats over Dizengoff's shops, tall white blocks on the seafront, and ONE
// seafront lot left empty for the beach hotel (`hotel` below — ci/ilhotel builds it).
import * as L from "./telaviv-lines.js";

const GOR = 0, FRI = -110, BOG = 110;
const ALL = -345, SHE = -225, DIZ = -110, YAR = -30, TAY = 50;
const ns = (name, x, a0, a1, o = {}) => Object.assign({ name, axis: "ns", c: x, a0, a1, lanes: 1, park: false, lines: false, blade: L.BLADES[name] }, o);
const ew = (name, z, a0, a1, o = {}) => Object.assign({ name, axis: "ew", c: z, a0, a1, lanes: 1, park: false, lines: false, blade: L.BLADES[name] }, o);
// white city: whites, creams and the odd pastel; shutters + awnings in sea colours
const WHITE = ["#F6F4EE", "#F2EFE6", "#FAF8F2", "#EEEAE0", "#F4EFE3", "#EDEBE5", "#F7F1E6"];
const PASTEL = ["#F3E3D3", "#E6EEF0", "#F1E6D8", "#EDE3EA"];
const SHUT = ["#4FA3B8", "#7FB7C9", "#E8C27A", "#9CC5A1", "#F2F2F2", "#5D9CB5"];
const AWN = ["#0288D1", "#F4511E", "#00897B", "#FBC02D", "#FFFFFF", "#26A69A", "#E91E63"];
const pick = (a, R) => a[Math.floor(R() * a.length)];

export default {
    id: "telaviv",
    name: "Tel Aviv",
    emoji: "🏖️",
    region: "il",
    origin: { x: -13500, z: -16500 },     // (far from the highway, both home towns and Jerusalem — its sea runs 1.2 km out west)
    s0: 620000,
    ground: "#DDD5C3", pave: 1,          // (pale slabs between the blocks: world.js › uPave)
    lampGap: 25,                          // (a street lamp every 25 m, sides in turn)
    seed: 3,
    cell: 70,
    noStops: true,                        // nobody drives: no stop signs, no stop bars
    solar: true,                          // the skyline's roofs: solar water heaters, never water towers
    paveToFronts: true,                   // paving right up to the fronts (no lawn band)
    squares: [{ name: "Dizengoff Square", x: 0, z: -110, r: 22 }],    // (the street-name blade reads the square in it)
    dims: {
        tlv_b3: { w: 18, d: 14, prot: 1.6 }, tlv_b4: { w: 20, d: 14, prot: 1.6 }, tlv_b4a: { w: 15, d: 14, prot: 1.6 },
        tlv_sea8: { w: 24, d: 16, prot: 1.8 }, tlv_sea6: { w: 20, d: 15, prot: 1.8 },
        tlv_upper: { w: 10, d: 13, prot: 1.5 },
    },
    // two storeys of flats over every shop on Dizengoff
    upper: { town_mw_store: { key: "tlv_upper", y: 7.4 } },
    blade: { bg: "#FFFFFF", fg: ["#0D47A1", "#0D47A1"], border: "#90A4AE" },

    streets: [
        ns("Rothschild Blvd", GOR, ALL, DIZ, { lanes: 3, sidewalk: 4, zebra: true, priority: true }),
        ns("Gordon St", GOR, DIZ, TAY, { sidewalk: 4.5, zebra: true }),
        ns("Frishman St", FRI, ALL, TAY),
        ns("Bograshov St", BOG, ALL, TAY),
        ew("Allenby St", ALL, FRI, BOG),
        ew("Sheinkin St", SHE, FRI, BOG),
        ew("Dizengoff St", DIZ, -190, 190, { sidewalk: 5.5, zebra: true }),
        ew("HaYarkon St", YAR, FRI, BOG),
        ew("Tayelet", TAY, -250, 250, { sidewalk: 8 }),
    ],
    // block faces: white Bauhaus everywhere; Dizengoff's shops; the seafront's tall white blocks; the hotel's lot (empty)
    blockDefault: "bauhaus",
    blocks: {
        "0,1": { faces: { n: "dizengoff" } }, "1,1": { faces: { n: "dizengoff" } },
        "0,2": { faces: { s: "dizengoff" } }, "1,2": { faces: { s: "dizengoff2" } },
        "0,3": { faces: { n: "seafront" } },
        "1,3": { faces: { n: "lot", e: "lot", w: "lot", s: "bauhaus" } },
    },
    // 🕳️ (ci/il-sea) the empty lot on Bograshov where the Almost Tower is a poster, then a hole, then a building (features/onpaper)
    clearings: [{ block: "1,2", face: "e", w: 26, d: 16, spot: "almostTower" }],
    faceKinds: {
        bauhaus: { fill: ["tlv_b3", "tlv_b4", "tlv_b4a"], gap: 1.2 },
        seafront: { fill: ["tlv_sea8", "tlv_sea6"], gap: 3 },
        dizengoff: { fill: ["town_mw_store"], gap: 0.3, list: "dizengoff" },
        dizengoff2: { fill: ["town_mw_store"], gap: 0.3, list: "dizengoff2" },
        lot: { fill: [] },
    },
    storeStyle: {
        dizengoff: { bg: "#FFFFFF", fg: ["#0D47A1", "#E65100"] },
        dizengoff2: { bg: "#FFFFFF", fg: ["#00695C", "#0D47A1"] },
    },
    /** Every building white or nearly (build.js asks before its own colours). */
    tintsFor(k, R) {
        if (k === "town_mw_store") return { Walls: pick(WHITE, R), Awning: pick(AWN, R), Trim: "#FFFFFF" };
        if (k.startsWith("tlv_")) return { Walls: R() < 0.8 ? pick(WHITE, R) : pick(PASTEL, R), Shutter: pick(SHUT, R) };
        return null;
    },
    // 🛎️ the beach hotel's lot — features/ilhotel builds a seafront tower on it from this data alone (its name + lines are
    // ilhotel's data.js › PLACES); without that feature a site hoarding stands there (features/telaviv/streets.js)
    hotel: { id: "tlvSeaHotel", style: "tower", view: "sea", lot: { x0: 14, x1: 98, z0: -5, z1: 34 }, door: { x: 56, z: 34.5, ry: 0 },
        rooms: [{ id: "room", price: 360 }, { id: "suite", price: 1000 }] },
    // 🛏️ the cheap bed (ci/ilhotel): a beach hostel on the same empty lot, east of the tower — `block` = ilhotel builds its
    // little white building too (no Dodah here: broke, its desk offers the sherut to Ruchie's couch in Jerusalem)
    beds: [{ id: "tlvHostel", kind: "hostel", price: 30, door: { x: 86, z: 34.5, ry: 0 }, block: { w: 16, d: 13, floors: 3 } },
        // 🗝️ (ci/il-sea) her own flat in the Almost Tower, once it's hers (features/onpaper builds the house, the door and the room)
        { id: "onpaper", kind: "flat", owner: "onpaper", price: 0, door: { x: 95.6, z: -71.15, ry: Math.PI / 2 } }],
    // rows of buildings outside the blocks (the town's edges)
    strips: [
        { street: "Dizengoff St", side: -1, from: FRI - 75, to: FRI - 9, use: "dizengoff2", depth: 14 },
        { street: "Dizengoff St", side: 1, from: FRI - 75, to: FRI - 9, use: "bauhaus", depth: 14 },
        { street: "Dizengoff St", side: -1, from: BOG + 9, to: BOG + 75, use: "bauhaus", depth: 14 },
        { street: "Dizengoff St", side: 1, from: BOG + 9, to: BOG + 75, use: "dizengoff2", depth: 14 },
        { street: "Tayelet", side: -1, from: -245, to: FRI - 9, use: "seafront", depth: 18 },
        { street: "Tayelet", side: -1, from: BOG + 9, to: 245, use: "seafront", depth: 18 },
        { street: "Frishman St", side: 1, from: ALL + 6, to: DIZ - 16, use: "bauhaus", depth: 15 },
        { street: "Frishman St", side: 1, from: DIZ + 16, to: TAY - 20, use: "bauhaus", depth: 15 },
        { street: "Bograshov St", side: -1, from: ALL + 6, to: DIZ - 16, use: "bauhaus", depth: 15 },
        { street: "Bograshov St", side: -1, from: DIZ + 16, to: TAY - 20, use: "bauhaus", depth: 15 },
        { street: "Allenby St", side: -1, from: FRI + 6, to: GOR - 24, use: "bauhaus", depth: 15 },
        { street: "Allenby St", side: -1, from: GOR + 24, to: BOG - 6, use: "bauhaus", depth: 15 },
    ],
    // (named sidewalk spots: the people stand there — build.js › def.spots)
    spots: {
        appguy: { street: "Rothschild Blvd", along: -262, d: 3.6, bench: false },
        dogmom: { street: "Dizengoff St", along: 15, d: 6.5, bench: false },
        lifeguard: { street: "Tayelet", along: 8, d: 34, bench: false },
        surfer: { street: "Tayelet", along: 70, d: 52, bench: false },
        tourist: { street: "Tayelet", along: -36, d: 10.5, bench: false },
        sherutTlv: { street: "Rothschild Blvd", along: -330, d: 13.2, bench: false },
    },
    people: [
        { id: "appguy", at: "appguy" }, { id: "dogmom", at: "dogmom" }, { id: "lifeguard", at: "lifeguard" },
        { id: "surfer", at: "surfer" }, { id: "tourist", at: "tourist" }, { id: "sherutTlv", at: "sherutTlv" },
    ],
    // the crowd: busiest on the Tayelet, then Rothschild + Dizengoff; walkers also stroll the middle of Rothschild's walk and
    // the Tayelet (`walkAt`: homes/crowd.js — d from the centre line, p the share that walks there); summer clothes
    crowd: { walkers: 180, weights: { Tayelet: 4, "Rothschild Blvd": 3, "Dizengoff St": 3, "Gordon St": 2 },
        walkAt: { "Rothschild Blvd": { d: 2.6, p: 0.6 }, Tayelet: { d: 2.4, p: 0.4 } },
        tops: ["#FFFFFF", "#FFEB3B", "#4FC3F7", "#F48FB1", "#81C784", "#FF8A65", "#FFFFFF", "#B39DDB", "#26C6DA", "#212121", "#FFF59D", "#E57373"],
        bottoms: ["#ECEFF1", "#90CAF9", "#1565C0", "#F5F5F5", "#FFE0B2", "#8D6E63", "#263238", "#A5D6A7"],
        porches: 0, bikes: 0, mix: { man: 4, woman: 5, pair: 5, stroller: 2, scooter: 3, dog: 3 }, porchMix: { reader: 1 } },
    bikes: 0, geese: 0,
    notices: [
        { spot: "appguy", r: 28, cat: "rothschild", big: true }, { spot: "dogmom", r: 24, cat: "dizengoff", big: true },
        { spot: "lifeguard", r: 40, cat: "beach", big: true },
    ],
    water: [],
    woods: [],
    // the city beyond: white blocks with solar heaters (the glass towers + Jaffa are features/telaviv/sky.js)
    // (a row's last block can end 28 m past its line: they stop that far short of Dizengoff's and the Tayelet's own houses —
    //  a tower stood in the shops at either end of Dizengoff, across the sidewalk, and she walked right through it)
    edge: 60,          // (past the ends of the streets she stops; the beach is open: ctx.town.edgeAt)
    skyline: [
        [-160, -392, 160, -392], [-152, -385, -152, -165], [152, -385, 152, -165], [-152, -82, -152, -12], [152, -82, 152, -12],
        [-205, -140, -205, -80], [205, -140, 205, -80],
    ],
    skylineWalls: WHITE.concat(PASTEL, ["#DCD8CE", "#E3E7EA"]),
    welcome: { street: "Rothschild Blvd", along: -318, d: -15.6, rot: -Math.PI / 2, lines: L.SIGNS.welcome },
    signs: [],
    coins: [],
    entry: { street: "Rothschild Blvd", along: -322, d: 0, dir: 1 },
    exits: [],
    traffic: {},
    routes: {},
    speedLimitMph: 15, speedingMph: 30,
    parked: [], parkRate: 0,
    models: [
        "town_mw_apts", "town_mw_store", "town_lamp", "town_welcome", "treeRound", "treePine",
        "town_brooklyn", "town_local", "town_mom", "town_agent", "town_bochur", "npcMan", "npcWoman", "npcKid", "cop",
    ],
    lines: L,
};
