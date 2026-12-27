// features/town/towns — JERUSALEM, as data (roadmap 49 · Israel stage 2; brief 3d/docs/next/ISRAEL.md). The first town
// abroad: `region: "il"` — not on the highway's ROUTE; reached by `?abroad=il&town=jerusalem` until stage 1's flight
// (features/abroad, `ctx.region`) brings her here.
//
// A compact slice, west → east along ONE spine as in the real city (local +z = east):
//   the shuk (Machane Yehuda — its covered lane off Yaffo, features/jerusalem/shuk.js) · Yaffo St with the light rail down
//   its middle (stops Machane Yehuda · HaDavidka · Zion Square · City Hall · Jaffa Gate) · Ben Yehuda off Zion Square as a
//   walking street · Jaffa Gate + the Old City walls at the east end (features/jerusalem/oldcity.js), David St inside.
// Agrippas runs beside the shuk, HaNevi'im parallel to Yaffo on the other side; Kiach · Machane Yehuda · Strauss · Ben
// Yehuda · Shivtei Israel cross it. Real names, squeezed spacing. NO CARS: no traffic, no parking lanes, no stop signs —
// she walks and rides. The look is data the engine reads: stone paving, Jerusalem-stone walls (facade.js' limestone
// courses), flat roofs, Hebrew + English plaques.
import * as L from "./jerusalem-lines.js";

const YAF = 0, AGR = -112, NEV = 120;
const KIACH = -240, MY = -170, STR = -100, BY = 0, SHIV = 110;
const ns = (name, x, a0, a1, o = {}) => Object.assign({ name, axis: "ns", c: x, a0, a1, lanes: 1, park: false, lines: false, blade: L.BLADES[name] }, o);
const ew = (name, z, a0, a1, o = {}) => Object.assign({ name, axis: "ew", c: z, a0, a1, lanes: 1, park: false, lines: false, blade: L.BLADES[name] }, o);
// Jerusalem stone: warm creams and honeys (every building), shutters + awnings in the city's own colours
const STONE = ["#E9DCC0", "#E2D2B2", "#EADFC8", "#DCCBA8", "#E6D6B8", "#D8C6A2", "#EFE4CF"];
const SHUT = ["#5E7F7A", "#3F6E8C", "#7A8B6F", "#EDE6D6", "#4F6D5B"];        // (window shutters: sea-green, blue, white)
const AWN = ["#1F5E8C", "#2E7D32", "#8D3B2E", "#6D4C41", "#455A64", "#B8860B", "#1A5E63"];
const pick = (a, R) => a[Math.floor(R() * a.length)];

export default {
    id: "jerusalem",
    name: "Jerusalem",
    emoji: "🇮🇱",
    region: "il",
    origin: { x: -9000, z: -15000 },     // (far from the highway and both home towns: nothing of theirs is near)
    s0: 600000,
    ground: "#E3D6BC", pave: 1,          // (worn stone slabs between the buildings: world.js › uPave)
    lampGap: 25,                          // (a street lamp every 25 m, sides in turn)
    seed: 972,
    cell: 70,
    stone: true,                          // walls: limestone courses (facade.js)
    paving: "stone",                      // streets in stone pavers, sidewalks in pale slabs (build.js)
    noStops: true,                        // nobody drives: no stop signs, no stop bars
    solar: true,                          // the skyline's roofs: solar water heaters, not water towers
    paveToFronts: true,                   // the pale slabs run right up to the fronts (no lawn band) — ci/jerusalem2
    // 🏢 ci/jerusalem2 ("Brooklyn is leaking"): no Brooklyn apartment house here — Jerusalem's own, code-built (features/
    // jerusalem/apts.js: 3–4 floors, flat roofs behind a parapet with solar tanks, stone balconies, arched windows)
    dims: {
        jlm_apts3: { w: 20, d: 14, prot: 1.2 }, jlm_apts4: { w: 22, d: 14, prot: 1.2 }, jlm_apts4a: { w: 16, d: 14, prot: 1.2 },
        jlm_upper: { w: 10, d: 13, prot: 1.5 },
    },
    // two storeys of flats over every shop (Yaffo + Ben Yehuda: 4 floors in all)
    upper: { town_mw_store: { key: "jlm_upper", y: 7.4 } },
    blade: { bg: "#F4EDE0", fg: ["#1F2D63", "#1F2D63"], border: "#B59F78" },

    streets: [
        ns("Yaffo St", YAF, -262, 262, { lanes: 2, sidewalk: 4, zebra: true, priority: true }),
        ns("Agrippas St", AGR, KIACH, STR),
        ns("HaNevi'im St", NEV, STR, SHIV),
        ew("Kiach St", KIACH, AGR, YAF),
        ew("Machane Yehuda St", MY, AGR, YAF, { covered: true }),
        ew("Strauss St", STR, AGR, NEV),
        ew("Ben Yehuda St", BY, YAF, NEV, { sidewalk: 4 }),
        ew("Shivtei Israel St", SHIV, YAF, NEV),
    ],
    // block faces: the shuk's two blocks either side of its lane (features/jerusalem builds the stalls: "shuk" stands empty
    // here), Ben Yehuda's cafés + souvenir shops, Yaffo's shops, stone apartment blocks everywhere else
    blockDefault: "jstone",
    blocks: {
        "0,0": { faces: { n: "shuk", e: "yaffo", s: "jstone", w: "jstone" } },
        "0,1": { faces: { s: "shuk", e: "yaffo", n: "jstone", w: "jstone" } },
        "1,2": { faces: { w: "yaffo", n: "benyehuda", s: "jstone", e: "jstone" } },
        "1,3": { faces: { w: "yaffo", s: "benyehuda", n: "jstone", e: "jstone" } },
    },
    faceKinds: {
        jstone: { fill: ["jlm_apts3", "jlm_apts4", "jlm_apts4a"], gap: 0.3 },
        yaffo: { fill: ["town_mw_store"], gap: 0.2, list: "yaffo" },
        yaffo2: { fill: ["town_mw_store"], gap: 0.2, list: "yaffo2" },
        benyehuda: { fill: ["town_mw_store"], gap: 0.2, list: "benyehuda" },
        shuk: { fill: [] },
    },
    storeStyle: {
        yaffo: { bg: "#F7F1E3", fg: ["#1F2D63", "#6D4C41"] },
        yaffo2: { bg: "#F7F1E3", fg: ["#1F2D63", "#6D4C41"] },
        benyehuda: { bg: "#FFFDF5", fg: ["#8D3B2E", "#1F2D63"] },
    },
    /** Every building in Jerusalem stone (build.js asks before its own colours). */
    tintsFor(k, R) {
        if (k === "town_mw_store") return { Walls: pick(STONE, R), Awning: pick(AWN, R) };
        if (k.startsWith("jlm_")) return { Walls: pick(STONE, R), Shutter: pick(SHUT, R) };
        if (k === "town_mw_apts") return { Walls: pick(STONE, R), Roof: "#CDBFA4", Trim: "#F3EBDD", Door: "#5B3A29" };
        return null;
    },
    uses: {
        // City Hall (Safra Square) on Yaffo's south side: the borough-hall model in stone (spot "iriya" — no walk-in: just a place)
        iriya: { key: "cityhall_hall", fallback: "jlm_apts4", dims: { w: 28, d: 14, prot: 2.6 }, sign: L.SIGNS.iriya, spot: "iriya",
            tints: { Walls: "#E6D6B8", Trim: "#F3EBDD", Roof: "#BFAE8E", Accent: "#1F2D63" }, signSize: [10.4, 1.05, 48], signW: 512, signBg: "#F4EDE0", signFg: ["#1F2D63", "#1F2D63"],
            with: [{ key: "jlm_apts4", u: -27 }, { key: "jlm_apts4", u: 27 }] },
    },
    // rows of buildings outside the blocks (the town's edges + Yaffo's far sides)
    strips: [
        { street: "Yaffo St", side: -1, from: -262, to: MY - 8, use: "yaffo", depth: 14 },
        // (z −170: the lane up to Midreshet Tequila's gate, across from the shuk — features/sem; its lot x 31…118, z −228…−133)
        { street: "Yaffo St", side: -1, from: MY + 8, to: STR - 9, use: "yaffo", depth: 14 },
        { street: "Yaffo St", side: -1, from: SHIV + 10, to: 250, use: "yaffo2", depth: 14 },
        { street: "Yaffo St", side: 1, from: STR + 9, to: 40, use: "yaffo", depth: 14 },
        { street: "Yaffo St", side: 1, from: 48, to: 150, use: "iriya", depth: 16 },
        { street: "Yaffo St", side: 1, from: 158, to: 184, use: "jstone", depth: 16 },
        // (z 190 … 250 on this side: the King Dovid's lot — `hotel` below; features/ilhotel builds it)
        { street: "Agrippas St", side: 1, from: KIACH - 6, to: STR + 4, use: "jstone", depth: 16 },
        { street: "HaNevi'im St", side: -1, from: STR - 6, to: SHIV + 6, use: "jstone", depth: 16 },
        { street: "Kiach St", side: -1, from: AGR + 10, to: YAF - 16, use: "jstone", depth: 16 },
        { street: "Strauss St", side: -1, from: YAF + 32, to: NEV + 6, use: "jstone", depth: 16 },
        { street: "Shivtei Israel St", side: 1, from: YAF + 16, to: NEV + 6, use: "jstone", depth: 16 },
    ],
    // 🚋 the light rail: two tracks set in Yaffo's paving, an island platform per stop; the west end runs on past the town
    // (behind the skyline), Jaffa Gate is the terminus (rail.js › buildTramway)
    rail: {
        level: "street", x: YAF, z0: -262, zWest: -330, z1: 220, tracks: [-2.7, 2.7], platform: 2.4, wait: 26,
        // (ci/jlm3: it stands 14 s at every stop with its doors open — the owner couldn't get on before it left; the trackway
        //  is a basalt band between white lines + low bollards, open at the stops and where streets / Zion Square cross)
        dwell: 14, trackway: { half: 4.4, every: 7, color: "#8C857A", cross: [[KIACH, 11], [MY, 11], [STR, 11], [BY, 13], [SHIV, 11]] },
        signBg: "#F4EDE0", signFg: ["#1F2D63", "#1F2D63"], signBorder: "#B59F78",
        stations: [
            { z: -205, name: "MACHANE YEHUDA", he: "מחנה יהודה" },
            { z: -135, name: "HADAVIDKA", he: "הדוידקה" },
            { z: -45, name: "ZION SQUARE", he: "כיכר ציון" },
            { z: 60, name: "CITY HALL", he: "העירייה" },
            { z: 220, name: "JAFFA GATE", he: "שער יפו" },
        ],
        // (dir +1 = east, on the right-hand track; right of +z is −x in the town's frame)
        trains: [
            { line: "L1", dest: "JAFFA GATE", color: "#B71C1C", track: -2.7, dir: 1, local: true, cars: 2, bell: true, rests: true },
            { line: "L1", dest: "MACHANE YEHUDA", color: "#B71C1C", track: 2.7, dir: -1, local: true, cars: 2, bell: true, rests: true },
        ],
        ride: { icon: "🚋", seat: "🪑 SIT AND WAIT FOR THE TRAM", first: ["jlmTram", "Your first ride on the Jerusalem light rail"],
            ride: ["Ding-ding! I'm on a TRAM. In JERUSALEM.", "Everyone's on their phone. Same as the Q. But in Hebrew.", "A tram with a view. Of more stone. Beautiful stone."],
            off: ["My stop! Slicha! Excuse me! Both!", "Off the tram, onto the stone. Love it here.", "That was smooth. The Q could never."] },
    },
    // 🪧 where she is, for the street blade at the top (town/index.js › here(): the first that holds her wins, else the street
    //  she's on) — ci/jlm3: in the Kotel plaza it read "Yaffo St", the nearest street. jlmdo.js walks every one.
    squares: [
        { name: "The Kotel plaza", x0: -52, x1: 52, z0: 344, z1: 405 },
        { name: "The Jewish Quarter", x0: -40, x1: 40, z0: 328, z1: 344 },
        { name: "David St · Old City", x0: -16, x1: 16, z0: 288, z1: 328 },
        { name: "Jaffa Gate", x0: -60, x1: 60, z0: 240, z1: 288 },
        { name: "The Old City", x0: -112, x1: 112, z0: 262, z1: 420 },
        { name: "Machane Yehuda Market", x0: -112, x1: -5, z0: -177, z1: -163 },
        { name: "Zion Square", x: 0, z: 0, r: 11 },
    ],
    // (named sidewalk spots: the people stand there — build.js › def.spots)
    spots: {
        zion: { street: "Yaffo St", along: 14, d: -9.4 },
        busker: { street: "Ben Yehuda St", along: 46, d: 5.6 },
        seminary: { street: "Ben Yehuda St", along: 84, d: -5.6 },
        sherut: { street: "Yaffo St", along: -250, d: 9.4 },
        bochur: { street: "Yaffo St", along: -70, d: 9.4 },
        savta: { street: "Yaffo St", along: 160, d: -9.4, bench: false },
        board: { street: "Yaffo St", along: -30, d: 9.4 },          // (the party-games notice board — openworld/spots.js; ci/jlm3: on the sidewalk, not the tracks)
    },
    people: [
        { id: "guide", at: "zion", off: [0, 0.4] }, { id: "busker", at: "busker" }, { id: "seminary", at: "seminary" },
        { id: "sherut", at: "sherut" }, { id: "bochur", at: "bochur" }, { id: "savta", at: "savta" },
        { id: "commuter", at: "station", off: [12.5, -1.1] },       // (ci/jlm3: on the island, not the track — the tram went through him)
    ],
    crowd: { walkers: 150, weights: { "Ben Yehuda St": 3, "Machane Yehuda St": 0, "Yaffo St": 3 },   // (busier: Ben Yehuda, Yaffo; the shuk lane has its own shoppers — shuk.js — walkers would walk through the stalls)
            porches: 0, bikes: 0, mix: { man: 3, bochur: 3, woman: 5, pair: 5, stroller: 2, scooter: 2, dog: 1 }, porchMix: { reader: 1 },
            // (ci/jlm3: the people standing + sitting about the city are the crowd's own — features/jerusalem/people.js: more
            //  full figures near her for a busy street, a bigger far pool, the city's clothes, Jerusalem's SAY HI lines)
            near: { max: 34, rig: 1.6 }, lod: 260, talk: L.CROWD_TALK.general, kerbEnds: true,
            tops: ["#FFFFFF", "#F4EDE0", "#1F3B5C", "#2E4A3A", "#8D3B2E", "#455A64", "#90CAF9", "#E57373", "#263238", "#B0BEC5", "#FFB74D"],
            bottoms: ["#212121", "#263238", "#1A237E", "#3E2723", "#455A64", "#4E342E", "#37474F"] },
    bikes: 0, geese: 0,
    notices: [
        { spot: "zion", r: 26, cat: "zion", big: true }, { spot: "busker", r: 24, cat: "benyehuda", big: true },
    ],
    water: [],
    woods: [],
    // the city beyond: stone blocks with solar heaters (gaps where the tram runs out west)
    // (past the ends of the streets she stops; the Old City + the plaza lie beyond Yaffo's: ctx.town.edgeAt)
    edge: 50, open: [{ x0: -80, x1: 80, z0: 240, z1: 480 }],
    skyline: [
        [-150, -285, -150, 250], [160, -110, 160, 250], [-140, -290, -14, -290], [14, -290, 150, -290], [44, -232, 44, -290],
    ],
    skylineWalls: STONE.concat(["#D2C09C", "#C9B794"]),
    welcome: { street: "Yaffo St", along: -244, d: -13.2, rot: Math.PI, lines: L.SIGNS.welcome },
    signs: [],
    coins: [],
    entry: { street: "Yaffo St", along: -230, d: 0, dir: 1 },
    exits: [],
    // 🛎️ where she sleeps (ci/ilhotel — features/ilhotel builds them from this data alone; names + lines in its data.js):
    // The King Dovid on Yaffo's west side by the Jaffa Gate stop (local, metres: the lot, the door + the way it faces),
    // a hostel bunk on HaNevi'im by HaDavidka, and Dodah Ruchie's couch on Shivtei Israel (free, always).
    hotel: { id: "kingdovid", style: "grand", view: "walls", shabbos: true,
        lot: { x0: -46, x1: -19, z0: 192, z1: 250 }, door: { x: -19, z: 221, ry: Math.PI / 2 },
        rooms: [{ id: "room", price: 420 }, { id: "suite", price: 1200 }] },
    beds: [
        { id: "hostel", kind: "hostel", price: 25, shabbos: true, door: { x: 130.2, z: -62, ry: -Math.PI / 2 } },
        { id: "ruchie", kind: "couch", price: 0, shabbos: true, door: { x: 60, z: 120.2, ry: Math.PI } },
        // 🍋 her bunk at Midreshet Tequila (features/sem owns it — ctx.ilhotel.own: free; only while sem's switch is on)
        { id: "sem", kind: "dorm", owner: "sem", price: 0, shabbos: true, door: { x: 97.6, z: -185, ry: -Math.PI / 2 } },
    ],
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
