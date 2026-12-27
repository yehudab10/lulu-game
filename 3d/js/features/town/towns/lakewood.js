// features/town/towns — LAKEWOOD as data. The engine (plan.js, build.js, cars.js, life.js)
// knows nothing about Lakewood: everything here — street names and where they run, what
// stands on each block face, the landmarks, the signs, the people and their lines, the
// traffic mix, the ramps — is read from this object. A second town is another file like
// this one, added to towns/index.js.
//
// Local frame: metres, x → "east", z → "north" (the highway ramp comes in from the south).
// Streets: axis "ns" (constant x = c, runs along z from a0 to a1) or "ew" (constant z = c).
import * as L from "./lakewood-lines.js";
import { dealerUse } from "../../shops/lot.js";
import { clothesUse } from "../../clothes/data.js";
import { cityhallUse } from "../../cityhall/place.js";
import { marketUse, marketFace } from "../../market/place.js";
import "../../yeshiva/models.js";       // (the campus's code-built pieces register into models[] before the town builds)

const P = 76, SPAN = 304;
const ns = (name, i, a0 = -14, a1 = SPAN + 14) => ({ name, axis: "ns", c: i * P, a0, a1 });
const ew = (name, j, a0 = -14, a1 = SPAN + 14) => ({ name, axis: "ew", c: j * P, a0, a1 });

export default {
    id: "lakewood",
    name: "Lakewood",
    emoji: "🏙️",
    origin: { x: -152, z: -3200 },        // far south of the highway (which only ever heads north from (0, 0))
    s0: 500000,
    ground: "#ffffff",
    soil: 0.6,       // 🌲 the pine barrens: its lawns thin over sandy soil, pine-needle drifts (features/journey's ground, ci/lookpass2-lkwground)

    streets: [
        ns("Route 9", 0, -96), ns("Clifton Ave", 1), ns("Madison Ave", 2), ns("Forest Ave", 3), ns("Lake Dr", 4),
        ew("14th St", 0), ew("Carpool Ln", 1), ew("Main St", 2), ew("Minivan Way", 3), ew("County Line Rd", 4, -96),
    ],
    // what stands on each block face: s / n / w / e (z−, z+, x−, x+). Keys "k,l" = block column, row.
    noTrees: [{ x0: 124, x1: 141, z0: 311, z1: 328 }],          // (features/useit/play.js: the half-court past the bus depot)
    clearings: [          // (features/works/lots.js: empty lots an idea can be built on)
        { block: "2,1", face: "s", w: 22, d: 19, spot: "worksLot1" }, { block: "1,2", face: "n", w: 22, d: 19, spot: "worksLot2" },
    ],
    // (features/bunker: Lower Lakewood, a glade in the pines on Route 9's right side, driving in. x z = its middle, nx nz = toward the street)
    glades: [{ x0: 7, x1: 32, z0: -71.5, z1: -44.5, x: 19.6, z: -58, nx: -1, nz: 0, spot: "bunkerLot" }],
    blockDefault: "homes",
    blocks: {
        "1,0": { faces: { s: "townhouses", w: "townhouses" } },
        "2,0": { faces: { s: "construction" } },
        "1,1": { faces: { n: "pizza" } }, "2,1": { faces: { n: "clothes" } }, "3,1": { faces: { n: "realty" } },    // (features/realestate: Gold Standard Realty on Main St, across from the bank)
        "0,2": { faces: { s: "shops", w: marketFace("homes") } }, "1,2": { faces: { s: "makolet" } }, "3,2": { faces: { s: "bank", n: "cityhall" } },     // (features/shops: Zissy's makolet on Main St, block 1,2; features/cityhall: City Hall on Minivan Way, block 3,2 n — next door to the precinct + court)
        "0,3": { faces: { n: "construction2" } },
        "1,3": { faces: { n: "yeshiva", e: "buses" } },
        "2,3": { faces: { s: "campus", n: "townhouses", w: "townhouses", e: "townhouses" } },    // (features/yeshiva: the big yeshiva on Minivan Way, across from the precinct)
        "3,0": { faces: { n: "baisyaakov" } },
        "2,2": { faces: { s: "hall", n: "civic" } },          // (features/places: the precinct, the court + the impound lot on Minivan Way)
        "0,1": { faces: { n: "shops", w: "hospital" } },      // (features/places: St. Shloimy's on Route 9, the first big thing in town)
        "0,0": { faces: { w: "dealer" } },                     // (features/shops: Uncle Refael's Pre-Loved Cars, the first thing on Route 9)
    },
    // landmark uses modelled by other features (build.js › layoutFace): the Bais Yaakov on Carpool Ln (features/community),
    // the bank on Main St beside the Simcha Palace (features/heist: a bank you can walk into, case, rob — or save)
    uses: {
        bank: { key: "heist_bank", fallback: "town_shop", dims: { w: 20, d: 14, prot: 4.0 }, sign: L.SIGNS.bank, spot: "bank",
            signSize: [11.4, 0.96, 92], signBg: "#F5F1E6", signFg: ["#1F3A5F", "#8D6E63"], with: [{ key: "town_shop", u: -17.5 }, { key: "town_shop", u: 17.5 }] },
        baisyaakov: { key: "community_baisyaakov", fallback: "town_yeshiva", dims: { w: 30, d: 16, prot: 3.1 }, u: -6, sign: L.SIGNS.baisYaakov,
            signSize: [11.6, 1.2, 104], signFg: ["#1F2D63", "#7B1F4B"], with: [{ key: "town_duplex", u: 19 }] },
        // features/places (roadmap 4): the police precinct with its impound lot + the courthouse next door (one block face —
        // the town is tight, so they share it), and the hospital. Doors are ✋ spots; arrests / the ER happen IN them.
        civic: { key: "places_precinct", fallback: "town_shop", dims: { w: 15, d: 12, prot: 2.6 }, u: -4.2, sign: L.SIGNS.precinct, spot: "precinct",
            tints: { Walls: "#A8654A", Trim: "#D9D4C7", Roof: "#3A3D42", Globe: "#4FA3FF", Door: "#1A237E" }, signSize: [9.0, 0.9, 92], signBg: "#1A237E", signFg: ["#FFFFFF", "#BBDEFB"],
            with: [
                { key: "places_court", dims: { w: 18, d: 14, prot: 3.8 }, u: 13.6, sign: L.SIGNS.court, spot: "court",
                    tints: { Walls: "#EDE3CC", Roof: "#6B7F8E", Trim: "#F7F3EA", Door: "#6D4C2E" }, signSize: [13.2, 1.1, 104], signBg: "#F7F3EA", signFg: ["#1F2D63", "#6D4C41"] },
                { key: "places_impound", dims: { w: 12, d: 12, prot: 0.4 }, u: -18.4, sign: L.SIGNS.impound, spot: "impound",
                    tints: { Accent: "#2E5E4E", Trim: "#F5F1E6" }, signSize: [4.8, 0.9, 92], signBg: "#FFC107", signFg: ["#1B1B1B", "#3E2723"] },
            ] },
        hospital: { key: "places_hospital", fallback: "town_shop", dims: { w: 22, d: 14, prot: 3.2 }, sign: L.SIGNS.hospital, spot: "hospital",
            tints: { Walls: "#EEF2F1", Trim: "#00897B", Roof: "#3A3A3A" }, signSize: [11.6, 1.1, 104], signBg: "#FFFFFF", signFg: ["#00695C", "#C62828"] },
        // features/shops: Uncle Refael's Pre-Loved Cars — a showroom + the cars on the lot with their price boards (shops/lot.js)
        // features/shops: Zissy's Makolet & Pharmacy — a Main St shopfront between two others (pepper spray, the bubble wrap, the phone plan)
        makolet: { key: "town_shop", fallback: "town_shop", dims: { w: 12, d: 13, prot: 1.5 }, sign: L.SIGNS.makolet, spot: "makolet",
            tints: { Walls: "#F3E6C4", Awning: "#2E7D32" }, signSize: [10.0, 0.98, 64], signW: 640, signBg: "#FFFDE7", signFg: ["#2E7D32", "#5D4037"],
            with: [{ key: "town_shop", u: -13 }, { key: "town_shop", u: 13 }] },
        dealer: dealerUse({ sign: L.SIGNS.dealer, tints: { Walls: "#F3EFE6", Trim: "#C62828", Roof: "#5B5F66" } }),
        // features/yeshiva (roadmap 45): Beis Medrash Gadol HaMinivan — a parody campus (hall + dorm wing + the car park), code-built pieces
        campus: { key: "yeshiva_hall", fallback: "town_yeshiva", dims: { w: 28, d: 18, prot: 1.2 }, u: -2, sign: L.SIGNS.campus, spot: "campus", walls: [28, 18],
            signSize: [9.8, 0.8, 52], signW: 1024, signBg: "#F3E9D2", signFg: ["#7B1E1E", "#4E342E"],
            with: [
                { key: "yeshiva_wing", dims: { w: 12, d: 14, prot: 1.5 }, u: 21, sign: L.SIGNS.campusDorm, spot: "campusDorm", signSize: [3.6, 0.7, 52], signW: 256, signBg: "#FFFDE7", signFg: ["#37474F", "#7B1E1E"] },
                { key: "yeshiva_lot", dims: { w: 12, d: 34, prot: 0.4 }, u: -21, sign: L.SIGNS.campusLot, spot: "campusLot", signSize: [2.3, 0.7, 56], signW: 192, signBg: "#1B5E20", signFg: ["#FFFFFF", "#FFEB3B"] },
            ] },
        // features/clothes (roadmap 24): Simcha's Classic Clothing on Main St, between Pizza Shmizza and the realtor
        clothes: clothesUse("lakewood"),
        // features/realestate (roadmap 16): the realtor's shopfront between two ordinary shops (a shop row stays a shop row)
        realty: { key: "town_shop", fallback: "town_shop", dims: { w: 12, d: 13, prot: 1.5 }, sign: L.SIGNS.realty, spot: "realty",
            tints: { Walls: "#F3E5D8", Awning: "#C2185B" }, signSize: [11.0, 1.0, 100], signBg: "#3E2723", signFg: ["#FFD54F", "#FFF3E0"],
            with: [{ key: "town_shop", u: -13 }, { key: "town_shop", u: 13 }] },
        // features/cityhall (roadmap 17): Lakewood City Hall on Minivan Way (the civic block: the precinct + court next door), a duplex either side
        cityhall: cityhallUse("lakewood", { with: [{ key: "town_duplex", u: -21.5 }, { key: "town_duplex", u: 21.5 }] }),
        // features/market (roadmap 52): 🛒 Glatt Mahal on Route 9, block 0,2 w (between Main St and Minivan Way) — only while its switch is on
        market: marketUse("lakewood"),
    },

    // landmarks
    circle: { ns: "Madison Ave", ew: "Main St", r: 6.0, ring: 9.6, statue: "town_minivan", statueTint: "#D4AF37" },
    blocked: [                                            // directed stretches the town's drivers avoid (from/to = along at the nodes)
        { street: "Route 9", dir: 1, from: 0, to: 2 * P },     // the jam
        { street: "Main St", dir: 1, from: 2 * P, to: 3 * P }, // the wedding
    ],
    jams: [{ street: "Route 9", d: 1.75, from: 9, to: 2 * P - 12, gap: 6.2 }],       // a lane of stopped minivans, forever
    hazards: [                                            // double / triple-parked with the hazards on (jackable)
        { street: "Main St", along: 2 * P + 22, d: 1.75 }, { street: "Main St", along: 2 * P + 30, d: 4.6 }, { street: "Main St", along: 2 * P + 36, d: 1.9 },
    ],
    bandBus: { street: "Main St", along: 2 * P + 50, d: 2.4, model: "foot_bus", colors: { BusBlue: "#6A1B9A", BusWhite: "#F3E5F5" }, lines: L.SIGNS.bandBus },
    clearParking: [{ street: "Main St", from: 2 * P, to: 3 * P, side: 1 },
        // (features/places: POLICE ONLY in front of the precinct + court, AMBULANCE ONLY at St. Shloimy's — her car is
        //  parked there when she walks out, the cruiser pulls up there)
        { street: "Minivan Way", from: 2 * P + 8, to: 3 * P - 8 }, { street: "Route 9", from: P + 14, to: 2 * P - 14 },
        // (features/shops: the kerb in front of Uncle Refael's lot — a test drive starts and ends there)
        { street: "Route 9", from: 10, to: P - 10 },
        // (features/shops: Shmerel's van stands at the kerb by the construction site on 14th St)
        { street: "14th St", from: 2 * P + 6, to: 3 * P - 6 }],
    bumps: [{ street: "Carpool Ln", every: 10.5 }],
    chair: { street: "Forest Ave", along: P + 38, side: -1 },
    water: [{ x0: SPAN + 16, x1: SPAN + 170, z0: -40, z1: SPAN + 50, geese: true }],
    woods: [
        [-26, -14, -26, SPAN - 12, 4.2], [-26, SPAN + 22, SPAN + 14, SPAN + 22, 4.4], [-26, -14, -16, -26, 3.6], [16, -26, SPAN + 12, -26, 4.4],
        [-16, -26, -16, -104, 4.0], [16, -26, 16, -104, 4.0], [-26, SPAN - 12, -104, SPAN - 12, 4.0], [-26, SPAN + 22, -104, SPAN + 22, 4.0],
        [-16, -104, 16, -104, 3.0], [-104, SPAN - 12, -104, SPAN + 22, 3.0],
    ],
    billboards: L.SIGNS.billboards.map((lines, k) => ({ x: -17, z: 40 + k * 95, rot: Math.PI / 2, lines })),
    welcome: { street: "Route 9", along: -40, d: 10.5, rot: Math.PI, lines: L.SIGNS.welcome },
    signs: [
        { kind: "green", street: "Route 9", along: -8, d: -7.4, rot: 0, lines: L.SIGNS.exitSouth },
        { kind: "green", street: "County Line Rd", along: 8, d: -7.4, rot: Math.PI / 2, lines: L.SIGNS.exitWest },
        { kind: "green", street: "Main St", along: 10, d: 7.4, rot: -Math.PI / 2, lines: L.SIGNS.toHighway },
        { kind: "post", street: "Carpool Ln", along: 10, d: 7.6, rot: -Math.PI / 2, lines: L.SIGNS.bumps, bg: "#F9C623", fg: "#1B1B1B", w: 1.6, h: 1.1 },
        { kind: "post", street: "Route 9", along: 14, d: 7.6, rot: Math.PI, lines: L.SIGNS.limit, bg: "#FFFFFF", fg: "#111111", border: "#111111", w: 0.9, h: 1.15 },
        { kind: "post", street: "Main St", along: 2 * P + 30, d: 7.6, rot: -Math.PI / 2, lines: L.SIGNS.noParking, bg: "#FFFFFF", fg: ["#C62828", "#C62828", "#111111"], border: "#C62828", w: 0.9, h: 1.05 },
    ],
    coins: [
        { street: "Main St", from: 18, n: 8, d: -1.75 }, { street: "Main St", from: 2 * P + 58, n: 3, d: -1.75 }, { street: "Lake Dr", from: 30, n: 8, d: -1.75 },
        { street: "Carpool Ln", from: P + 16, n: 7, d: 1.75 }, { street: "County Line Rd", from: 2 * P + 14, n: 8, d: 1.75 },
    ],

    // the ramps: where the highway's off-ramp drops her, and the ways back out
    entry: { street: "Route 9", along: -58, d: 1.75, dir: 1 },
    coach: { street: "Route 9", along: -52, name: "Route 9 by the Welcome sign" },   // features/coach: 🚌 Mazel Trails' stop
    exits: [
        { street: "Route 9", dir: -1, at: -66, name: "Route 9 South" },
        { street: "County Line Rd", dir: -1, at: -66, name: "County Line Rd West" },
    ],
    highway: { first: 2000, every: 3600, no: "91", label: "LAKEWOOD", short: "Lakewood" },   // where the exits are (metres into a Cruise run), exit number + sign name
    // ATTACHED to the highway (towns/index.js attachedDef): at an interchange the town stands turned so that the inner
    // branch's cross road runs straight on into Route 9 — no cut. `join` is the local point that meets the cross road's far
    // end, `dir` the local heading of "away from the highway" there. What changes from the stand-alone layout: no County
    // Line Rd West stub (the way out is back down Route 9 to the on-ramp), no trees across Route 9's south end.
    attach: {
        join: [0, -96], dir: 0,
        streets: { "County Line Rd": { a0: -14 } },
        woods: [
            [-26, -14, -26, SPAN - 12, 4.2], [-26, SPAN + 22, SPAN + 14, SPAN + 22, 4.4], [-26, -14, -16, -26, 3.6], [16, -26, SPAN + 12, -26, 4.4],
            [-16, -26, -16, -86, 4.0], [16, -26, 16, -86, 4.0], [-26, SPAN - 12, -26, SPAN + 22, 4.0],
        ],
        exits: [{ street: "Route 9", dir: -1, at: -66, name: "Route 9 South" }],
        dropSigns: [L.SIGNS.exitWest],
    },

    traffic: { town_van: 6, town_bus: 1, cop: 1 },        // moving drivers (the parked, jammed and hazard ones are extra)
    parkRate: 0.74,                                       // minivans along every kerb (features/homes: a living town)
    // (ci/worldlook: still minivan country — but not ONE silver minivan cloned down every kerb: the family colours. One
    //  kind only — a sedan in the mix changed other things on the street, so Lakewood stays all minivans)
    parked: [{ key: "town_minivan_lod", w: 1, paints: ["#C3C8CE", "#BEC3C9", "#F5F5F5", "#E8E2D4", "#5D6D7E", "#2E3D52", "#6E2A2A", "#3A3D44"] }],
    speedLimitMph: 25, speedingMph: 48,

    // who you can meet, where (spots come from the build: pizza / hall / chair / lake / welcome / yeshiva)
    people: [
        { id: "brooklyn", at: "pizza", off: [5, 0.6] }, { id: "pizza", at: "pizza", off: [-4, 0.2], line: 3 },
        { id: "monsey", at: "hall", off: [6, 0.4] }, { id: "local", at: "hall", off: [-9, 0.8] },
        { id: "chair", at: "chair" }, { id: "agent", at: "welcome", off: [4, -3] }, { id: "local", at: "yeshiva", off: [7, 0.4], alt: true },
    ],
    bikes: 3, geese: 5,
    lines: L,
};
