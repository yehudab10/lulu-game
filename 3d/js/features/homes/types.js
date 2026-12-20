// features/homes — 🏠 HOUSE TYPES (ci/housetypes; the owner 2026-12-04: "every house seems to be the same pretty much").
//
// Every front door's house used to be one floor plan with one furniture kit. Now each door has a TYPE — a pure function
// of its stable id (`town:lx:lz`), the family that lives there (index.js family() / life.js) and the building it's in —
// so it never changes and every player sees the same one:
//
//   bubbe      Bubbe's house: plastic on the couch, a wall of photos, a china cabinet, mauve carpet, a chiming clock
//   starter    the young couple's starter apartment: small, the kitchenette open to the living room, flat-pack
//              furniture, boxes still packed, a bare bulb, the neighbours' bass through the wall
//   bigfamily  the big family: a wide kids' room with TWO bunk beds, toys everywhere, the Shabbos table's extension,
//              shoes by the door, a stroller, laundry baskets, a chore chart
//   basement   the basement apartment: low ceiling, pipes overhead, ONE high little window, a pull-out couch, the water
//              heater, a fluorescent tube, footsteps upstairs (Fayge's basement is one)
//   newbuild   the new-build: open plan (no walls between living, dining, kitchen), a marble island under pendant lights,
//              big windows, nothing on the walls, bright white light
//   twofamily  the old two-family: in through a closed-in porch (wicker, plants), a narrow hall with the stairs up,
//              radiators, high ceilings with mouldings, dark floors
//   classic    the family home as it always was (a few of them, and any household another feature adds)
//
// What a type sets (all DATA below; house.js reads it): the rooms (+ the new kinds `porch`, `hall`, `bedroom`), each room's
// width, the depth D, the ceiling, which partitions are open, the front door's room, the windows per room, the palette +
// floors, kit recolours (one cloned material per name per visit), the lamp, an occasional sound, swaps of kit pieces
// (Bubbe's china cabinet stands where the dining bookcase was) and `dress` — its clutter, built as ONE merged Kit (1–3 draw
// calls) + a few solid pieces fitted clear of the doorways, the windows, the furniture and the door strip. The furniture
// of the four core rooms keeps its own frame (relative to the room's middle and back wall), so the residents' staging
// (stage.js anchors), the pickups, the safe's peek + looks, the usables and the window entrance work in every type.
import { Kit } from "../decor/props.js";
import { tone } from "../interiors/fx.js";

const CORE = 6.2;
const LANE_Z0 = 0.25;      // (layout.js LANE.z0: where the walking lane starts — the solid things stand behind it)          // the classic room width (the core rooms' furniture is laid out for ≥ 6.0)
/** Floors: { c } wood / carpet / lino colour, or { tile: [a, b], n } a checker. */
const F = {
    wood: { c: "#B58457", r: 0.7 }, tile: { tile: ["#E8E2D6", "#FFFFFF"] }, carpet: { c: "#7FA7C9", r: 1 },
};

export const TYPES = {
    classic: {
        label: "a family home", D: 5.6, wall: 2.7, w: {},
        floors: { kitchen: F.tile, kids: F.carpet },
        lamp: { c: "#FFE0B0", i: 5 },
    },
    bubbe: {
        label: "Bubbe's house", D: 5.8, wall: 2.8, w: { living: 6.6, dining: 6.4 },
        rooms: ["living", "dining", "kitchen"],
        palette: [["#F2E1C9", "#E7D3E0"], ["#EFE0D0", "#E3D9EC"]],
        floors: { living: { c: "#9E7B8F", r: 1 }, dining: { c: "#6B4429", r: 0.6 }, kitchen: { tile: ["#F5E6C8", "#7B9E87"] }, kids: { c: "#A1887F", r: 1 } },
        tint: { Fabric: "#B8912F", Cushion: "#D9B75A", Rug: "#7E1F2B", RugBorder: "#D4AF37", Wood: "#5D3A1A", WoodDark: "#3E2414", Curtain: "#FFF6E5", Cabinet: "#E9DFC9", CabinetDoor: "#D8C9A8" },
        lamp: { c: "#FFC97A", i: 4.2 },
        swap: { "living:Bookcase": "china" },
        sound: "chime",
        dress: dressBubbe,
    },
    starter: {
        label: "a starter apartment", D: 5.0, wall: 2.6, w: { living: 6.0, kitchen: 6.0, bedroom: 4.4 },
        // (the door further along: in its shallow living room whoever stood by the TV was an arm's length from the door, and
        //  the camera swung over her shoulder to them before she'd taken a step in — ci/housetypes' sweep)
        rooms: ["living", "kitchen", "bedroom"], open: ["kitchen"], doorDx: 2.0,
        palette: [["#FAFAF7", "#EEF0F3"]],
        floors: { living: { c: "#CDB08A", r: 0.6 }, kitchen: { tile: ["#D9DCDF", "#F4F5F6"] }, bedroom: { c: "#CDB08A", r: 0.6 }, dining: { c: "#CDB08A", r: 0.6 }, kids: { c: "#B0BEC5", r: 1 } },
        tint: { Fabric: "#5C7FA3", Cushion: "#8FB3D9", Rug: "#D6D6D6", RugBorder: "#9E9E9E", Wood: "#E8D3A9", WoodLight: "#F0DDB8", WoodDark: "#CFB58A", Curtain: "#ECEFF1" },
        lamp: { c: "#FFF1D8", i: 5.5 },
        win: { kitchen: [{ dx: -1.6 }], living: [{ dx: 0.9 }], bedroom: [{ dx: 0.4 }] },
        sound: "bass", swap: { "living:Bookcase": "flatpack" },
        // (a young couple's living room: the couch, the TV on the back wall, the half-built shelf — no armchair yet)
        at: { "living:TV": (r, F) => [{ x: F.cx + 1.75, z: F.wz(0.45), ry: 0 }], "living:Armchair": Object.assign(() => [], { only: true }),
            "living:Bookcase": Object.assign(() => [], { only: true }) },      // (the half-built shelf is in the bedroom: dressStarter)
        dress: dressStarter,
    },
    bigfamily: {
        label: "a big family's house", D: 6.0, wall: 2.8, w: { kids: 7.4, living: 6.6, dining: 7.2, kitchen: 6.4 },
        rooms: ["kids", "living", "dining", "kitchen"],
        palette: [["#F6EBD9", "#E0EDF5"], ["#FFF3E0", "#E8F5E9"]],
        floors: { living: { c: "#9C6B43", r: 0.75 }, dining: { c: "#9C6B43", r: 0.75 }, kitchen: { tile: ["#F3E9D7", "#D7C4A3"] }, kids: { c: "#E8A0A0", r: 1 } },
        tint: { Fabric: "#6F8450", Cushion: "#A5B77E", Rug: "#C0504D", RugBorder: "#F2C14E", Blanket: "#42A5F5" },
        lamp: { c: "#FFE2B4", i: 5.4 },
        sound: "squeak",
        dress: dressBig,
    },
    basement: {
        label: "a basement apartment", D: 5.0, wall: 2.25, w: { living: 6.0, kitchen: 6.0, kids: 6.0, bedroom: 4.4 },
        rooms: ["living", "kitchen"],
        palette: [["#EDE6DA", "#E3E7E9"]],
        floors: { living: { c: "#8D8F94", r: 1 }, kids: { c: "#9FA8B0", r: 1 }, kitchen: { tile: ["#D7CCC8", "#BCAAA4"] }, bedroom: { c: "#8D8F94", r: 1 }, dining: { c: "#8D8F94", r: 1 } },
        tint: { Fabric: "#7E6A8E", Cushion: "#A592B5", Rug: "#6D7B8D", RugBorder: "#4A5563" },
        lamp: { c: "#E6EEFF", i: 3.3 },
        win: { living: [{ dx: 0.9, high: true }] },        // ONE high little window (it's below the street)
        sound: "steps", swap: { "living:Bookcase": "metal" },
        // (a shallow room: the TV on the back wall, the wire shelving on the side wall)
        at: { "living:TV": (r, F) => [{ x: F.cx + 1.75, z: F.wz(0.45), ry: 0 }], "living:Bookcase": (r, F) => [{ x: F.wx1(0.4), z: LANE_Z0 - 0.8, ry: -Math.PI / 2 }, { x: F.wx0(0.4), z: LANE_Z0 - 0.8, ry: Math.PI / 2 }] },
        dress: dressBasement,
    },
    newbuild: {
        label: "a new-build", D: 6.2, wall: 3.0, w: { living: 7.0, dining: 7.0, kitchen: 7.0, kids: 6.4 },
        rooms: ["living", "dining", "kitchen"], open: ["dining", "kitchen"],
        palette: [["#FAFAFA", "#F3F3F1"]],
        floors: { living: { c: "#D8BD94", r: 0.45 }, dining: { c: "#D8BD94", r: 0.45 }, kitchen: { tile: ["#F2F2F0", "#E4E4E1"] }, kids: { c: "#D8BD94", r: 0.45 } },
        tint: { Fabric: "#A9AEB3", Cushion: "#E0E0E0", Rug: "#ECEAE4", RugBorder: "#BDBDBD", Wood: "#D9C4A3", WoodLight: "#E6D5B8", WoodDark: "#3A3A3A", Cabinet: "#FFFFFF", CabinetDoor: "#F4F4F4", Counter: "#ECEFF1", Curtain: "#FFFFFF" },
        lamp: { c: "#FFFFFF", i: 6.6 },
        win: { living: [{ dx: 0.6, sx: 2.3, sy: 1.35 }], dining: [{ dx: 0, sx: 2.0, sy: 1.3 }], kitchen: [{ dx: -1.6, sx: 1.4 }], kids: [{ dx: 0 }] },
        bare: true,                     // nothing on the walls (the kids' poster stays: kids)
        sound: "ding", swap: { "living:Bookcase": "sideboard" },
        dress: dressNew,
    },
    twofamily: {
        label: "an old two-family", D: 5.4, wall: 3.0, w: { porch: 3.8, hall: 2.8 },
        rooms: ["porch", "hall", "living", "kitchen"], door: "porch", doorDx: 0.35, kidsAt: "end",
        palette: [["#E6D5B8", "#CFD8C4"], ["#E8D9C0", "#D6CFE0"]],
        floors: { porch: { c: "#8A8478", r: 0.9 }, hall: { c: "#6E4A2E", r: 0.6 }, living: { c: "#6E4A2E", r: 0.6 }, dining: { c: "#6E4A2E", r: 0.6 }, kitchen: { tile: ["#E8E0D0", "#2F3B4C"] }, kids: { c: "#8E9E7E", r: 1 } },
        tint: { Fabric: "#8B5E3C", Cushion: "#C9A27E", Rug: "#3F5A73", RugBorder: "#C9B37E", Wood: "#4E3423", Curtain: "#F3E5C8" },
        lamp: { c: "#FFD8A0", i: 4.8 },
        win: { porch: [{ dx: -1.0 }, { dx: 0.9 }], hall: [] },
        sound: "radiator",
        dress: dressTwo,
    },
};
export const TYPE_IDS = Object.keys(TYPES);

function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

/** The weights of each type for this home: the family that lives there × the building. */
export function typeWeights(home) {
    const cast = home.cast || [];
    const has = k => cast.includes(k);
    const kids = cast.filter(k => k === "boy" || k === "girl").length, little = kids + (has("baby") ? 1 : 0);
    const parents = has("mom") || has("dad");
    const m = home.model || "";
    const w = { classic: 1, bubbe: 0, starter: 0, bigfamily: 0, basement: 0, newbuild: 0, twofamily: 0 };
    if (has("bubbe") && !parents) { w.bubbe = 7; w.twofamily = 2; w.basement = kids ? 0 : 1; }
    else if (has("bubbe")) { w.bubbe = 2; w.twofamily = 3; w.bigfamily = little >= 2 ? 3 : 0; }
    if (parents && little >= 2) { w.bigfamily += 5; w.twofamily += 1; }
    if (parents && !kids) { w.starter += little ? 3 : 5; w.basement += 2; w.newbuild += 3; }
    if (parents && kids === 1) { w.newbuild += 2; w.twofamily += 2; w.starter += has("baby") ? 0 : 1; w.basement += 1; }
    // the building: a detached house is roomier (new-builds, big families); a row / townhouse is tighter (starters,
    // basements); a duplex is the classic two-family
    if (m === "town_mw_house") { w.newbuild *= 2; w.bigfamily *= 1.5; w.basement *= 0.5; }
    else if (m === "town_mw_rowhouse" || m === "town_townhouses") { w.starter *= 1.6; w.basement *= 1.8; w.newbuild *= 0.6; }
    else if (m === "town_duplex") { w.twofamily = w.twofamily * 2 + 1; }
    return w;
}
/** This door's type (pure: the same for every run and every player). home.htype / home.basement force it. */
export function typeOf(home) {
    if (!home) return "classic";
    if (home.htype && TYPES[home.htype]) return home.htype;
    if (TYPE_FORCE.id && TYPES[TYPE_FORCE.id]) return TYPE_FORCE.id;
    if (home.basement) return "basement";
    if (home.model === "special" && home.rooms) return "classic";
    const w = typeWeights(home), keys = TYPE_IDS.filter(k => w[k] > 0);
    const tot = keys.reduce((a, k) => a + w[k], 0);
    let r = (hash((home.key || "x") + ":htype") / 4294967296) * tot;
    for (const k of keys) { r -= w[k]; if (r < 0) return k; }
    return keys[keys.length - 1] || "classic";
}
/** Tests / previews: pin every house to one type (null = seeded). */
export const TYPE_FORCE = { id: null };

/**
 * The floor plan for this visit → { id, T, D, wall, rooms: [{ type, w, open }], door: room type, doorDx }.
 * cast: who's home; sd: the scene (sd.rooms.dining asks for a dining room); R: the house's seeded rng (house.js).
 */
export function planOf(home, cast, sd, R) {
    const id = typeOf(home), T = TYPES[id];
    const allCast = home.cast || cast;
    const kidsIn = allCast.includes("boy") || allCast.includes("girl");
    let types;
    if (home.rooms) types = home.rooms.slice();
    else if (T.rooms) {
        types = T.rooms.slice();
        if (kidsIn && !types.includes("kids")) { if (T.kidsAt === "end") types.push("kids"); else types.unshift("kids"); }
        if (id === "twofamily" && R() < 0.5) types.splice(types.indexOf("kitchen"), 0, "dining");
    } else {
        // classic: as it always was
        types = ["living", "kitchen"];
        if (kidsIn || (allCast.includes("baby") && R() < 0.5)) types.unshift("kids");
        if (R() < 0.65) types.splice(types.indexOf("kitchen"), 0, "dining");
    }
    if (sd && sd.rooms && sd.rooms.dining && !types.includes("dining")) types.splice(Math.max(0, types.indexOf("kitchen")), 0, "dining");
    if (!types.includes("living")) types.unshift("living");
    if (!types.includes("kitchen")) types.push("kitchen");
    const open = new Set(T.open || []);
    const rooms = types.map((type, i) => ({ type, w: Math.max(type === "porch" || type === "hall" || type === "bedroom" ? 2.6 : 6.0, (T.w && T.w[type]) || CORE),
        // (a partition is left out between two rooms the type opens up: the new-build's open plan, the starter's kitchenette)
        open: i > 0 && open.has(type) && (open.has(types[i - 1]) || types[i - 1] === "living") }));
    return { id, T, D: T.D, wall: T.wall, rooms, door: T.door && types.includes(T.door) ? T.door : "living", doorDx: T.doorDx != null ? T.doorDx : 1.4 };
}

/** The windows of a room: [{ dx, y, sx, sy }] (default: one, where the classic house had it). */
export function windowsOf(T, r, wall) {
    const list = T.win && T.win[r.type];
    if (list) return list.map(w => ({ dx: w.dx || 0, y: w.high ? wall - 0.42 : 1.55, sx: w.sx || 1, sy: w.high ? 0.55 : w.sy || 1 }));
    if (T === TYPES.basement) return [];
    const dx = r.type === "kitchen" ? -1.6 : r.type === "living" ? 0.9 : 0;
    return [{ dx, y: 1.55, sx: 1, sy: 1 }];
}

/** A floor material for room type rt (owned by the room). */
export function floorMat(T, type, M, checker) {
    const f = (T.floors && T.floors[type]) || (type === "kitchen" ? F.tile : type === "kids" ? F.carpet : F.wood);
    if (f.tile) { const tx = checker(f.tile[0], f.tile[1]); return M("#ffffff", { map: tx, roughness: 0.6 }); }
    return M(f.c, { roughness: f.r != null ? f.r : 0.8 });
}

/** Recolour a kit clone with the type's tints (one cloned material per name per visit — owned by the room). */
export function tinter(rt, T) {
    if (!T.tint) return null;
    const cache = new Map();
    return obj => obj.traverse(o => {
        if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
        const c = T.tint[o.material.name];
        if (!c) return;
        let m = cache.get(o.material.name);
        if (!m) { m = o.material.clone(); m.color.set(c); rt.own(m); cache.set(o.material.name, m); }
        o.material = m;
    });
}

/** A swapped piece's floor footprint [w, d] (the placement pass — layout.js — makes room for what's really there). */
export const SWAP_SIZE = { china: [1.56, 0.46], sideboard: [1.62, 0.42], flatpack: [1.25, 0.36], metal: [1.5, 0.4] };
/** A swapped kit piece (built in code, same footprint): → THREE.Group, or null. */
export function swapPiece(kind) {
    const k = new Kit();
    if (kind === "china") {
        // Bubbe's china cabinet: dark wood, glass doors, the good plates + the teacups nobody uses
        k.box(1.5, 1.9, 0.4, "#4A2C17", 0, 0.95, 0);
        k.box(1.56, 0.08, 0.46, "#3A2010", 0, 1.94, 0);
        for (const y of [0.62, 1.05, 1.48]) k.box(1.36, 0.03, 0.32, "#5D3A1A", 0, y, 0.02);
        for (let i = 0; i < 5; i++) k.cyl(0.11, 0.11, 0.02, "#F8F4EC", -0.56 + i * 0.28, 0.76, -0.08, { rx: Math.PI / 2 - 0.15 });
        for (let i = 0; i < 4; i++) { k.cyl(0.05, 0.035, 0.07, "#FFFFFF", -0.5 + i * 0.33, 1.11, 0.04); k.cyl(0.07, 0.07, 0.01, "#E8D9B5", -0.5 + i * 0.33, 1.075, 0.04); }
        for (let i = 0; i < 3; i++) k.cyl(0.06, 0.08, 0.22, ["#2E6E8E", "#E8D9B5", "#9C2A2A"][i], -0.4 + i * 0.4, 1.6, 0);
        k.box(0.66, 1.22, 0.02, "#E3F2FD", -0.36, 1.12, 0.21, { m: "glass" }); k.box(0.66, 1.22, 0.02, "#E3F2FD", 0.36, 1.12, 0.21, { m: "glass" });
        k.box(1.4, 0.42, 0.02, "#5D3A1A", 0, 0.26, 0.205);
        k.ball(0.025, "#D4AF37", -0.05, 1.1, 0.23, {}, 6); k.ball(0.025, "#D4AF37", 0.05, 1.1, 0.23, {}, 6);
        return k.build("HouseChina");
    }
    if (kind === "sideboard") {
        // the new-build's low sideboard + a TV-sized piece of art: three objects, perfectly spaced, never touched
        k.box(1.6, 0.55, 0.4, "#F5F5F5", 0, 0.3, 0); k.box(1.62, 0.03, 0.42, "#D9C4A3", 0, 0.585, 0);
        for (const x of [-0.4, 0.4]) k.box(0.74, 0.44, 0.01, "#EEEEEE", x, 0.3, 0.205);
        k.cyl(0.07, 0.09, 0.3, "#263238", -0.5, 0.75, 0); k.ball(0.09, "#C8A27A", 0.05, 0.69, 0, {}, 10); k.box(0.24, 0.05, 0.18, "#B0BEC5", 0.5, 0.625, 0);
        k.box(1.3, 0.85, 0.03, "#FFFFFF", 0, 1.6, -0.17); k.box(0.5, 0.5, 0.01, "#90A4AE", -0.2, 1.65, -0.15); k.box(0.3, 0.3, 0.012, "#FFB74D", 0.25, 1.5, -0.145);
        return k.build("HouseSideboard");
    }
    if (kind === "flatpack") { flatpackInto(k, 0, 0); return k.build("HouseFlatpack"); }
    if (kind === "metal") {
        // the basement's wire shelving: plastic bins, the Pesach dishes, a box marked "MISC (DO NOT OPEN)"
        for (const sx of [-0.72, 0.72]) for (const sz of [-0.17, 0.17]) k.cyl(0.015, 0.015, 1.8, "#B0BEC5", sx, 0.9, sz, {}, 6);
        for (const y of [0.12, 0.62, 1.12, 1.62]) k.box(1.5, 0.025, 0.38, "#CFD8DC", 0, y, 0);
        for (let i = 0; i < 3; i++) { k.box(0.42, 0.3, 0.32, ["#90CAF9", "#FFFFFF", "#A5D6A7"][i], -0.48 + i * 0.48, 0.79, 0); k.box(0.44, 0.03, 0.34, "#1E88E5", -0.48 + i * 0.48, 0.95, 0); }
        boxStack(k, -0.35, 0, 1, () => 0.5, 0.135); boxStack(k, 0.4, 0, 1, () => 0.3, 1.135);
        return k.build("HouseMetal");
    }
    return null;
}

/** The starter's cube shelf, three-quarters built (the last panel leans on it; the screws are in a bag somewhere) — at x, z. */
function flatpackInto(k, x, z) {
    k.box(1.2, 1.2, 0.36, "#FAFAFA", x - 0.15, 0.6, z); k.box(1.16, 0.02, 0.33, "#EEEEEE", x - 0.15, 0.6, z + 0.01); k.box(0.02, 1.16, 0.33, "#EEEEEE", x - 0.15, 0.6, z + 0.01);
    k.box(0.38, 0.01, 0.34, "#E0E0E0", x + 0.66, 0.7, z + 0.04, { rz: 1.2 });
    for (let i = 0; i < 3; i++) k.box(0.16, 0.22, 0.2, BRIGHT[i * 2], x - 0.55 + i * 0.2, 0.73, z);
    k.box(0.3, 0.18, 0.25, "#C8A26B", x + 0.3, 1.29, z);
}
// ── the dressing: what makes each type look like itself ──────────────────
// api (house.js): { k: Kit (merged at the end), rooms, room(type), D, wall, doorX, solid(id, x, z, w, d, view, draw(k, x, z)),
//                   put(name, x, z, ry, cw, cd, view) (a kit piece, fitted), R (the house's rng) }
const frame = (k, x, y, z, w, h, col, pic) => { k.box(w, h, 0.03, col, x, y, z); k.box(w - 0.06, h - 0.06, 0.012, pic, x, y, z + 0.018); };
const SEPIA = ["#C9B28B", "#B79E7A", "#D8C7A5", "#A89276", "#E0D2B6", "#9FB3C8", "#C8A9A0"];
const BRIGHT = ["#E53935", "#1E88E5", "#FDD835", "#43A047", "#FB8C00", "#8E24AA", "#00ACC1", "#F06292"];
function boxStack(k, x, z, n, R, base = 0) {
    let y = base;
    for (let i = 0; i < n; i++) {
        const w = 0.5 + R() * 0.25, h = 0.32 + R() * 0.16, d = 0.4 + R() * 0.2, ox = (R() - 0.5) * 0.08, oz = (R() - 0.5) * 0.08;
        k.box(w, h, d, i % 2 ? "#C8A26B" : "#B98E57", x + ox, y + h / 2, z + oz);
        k.box(w + 0.005, 0.012, 0.08, "#D9C9A0", x + ox, y + h + 0.002, z + oz);
        y += h;
    }
    return y;
}

function dressBubbe(api) {
    const { k, room, D, doorX } = api, bz = -D / 2, L = room("living"), K = room("kitchen");
    const C = api.at("Couch", "living") || { x: L.cx - 0.8, z: bz + 0.75 }, CT = api.at("CoffeeTable", "living") || { x: L.cx - 0.8, z: 0.45 };
    // the plastic on the couch (wherever the placement pass put it — layout.js)
    k.box(2.3, 0.92, 0.98, "#E1F5FE", C.x, 0.46, C.z, { m: "glass" });
    // a wall of photos round the one big picture: grandchildren, weddings, a bar mitzvah, Zeidy in uniform
    const spots = [[-2.35, 1.3], [-2.35, 1.85], [-1.85, 2.3], [-1.75, 1.45], [-1.45, 1.95], [-0.15, 1.95], [-0.05, 1.4], [0.25, 2.3], [0.45, 1.75], [-1.05, 2.4]];
    const fl = C.x > L.cx ? -1 : 1;        // (the photo wall sits round the couch's big picture, wherever the couch is)
    spots.forEach(([dx, y], i) => frame(k, C.x + fl * (dx + 0.8), y, bz + 0.02, 0.26 + (i % 3) * 0.06, 0.32 + (i % 2) * 0.08, i % 3 ? "#8D6E63" : "#D4AF37", SEPIA[i % SEPIA.length]));
    // a doily + the candy dish nobody's allowed to touch, on the coffee table
    k.cyl(0.22, 0.22, 0.006, "#FFFFFF", CT.x, 0.43, CT.z, {}, 14);
    k.cyl(0.13, 0.08, 0.07, "#B3E5FC", CT.x, 0.47, CT.z, { m: "glass" });
    for (let i = 0; i < 6; i++) k.ball(0.03, BRIGHT[i], CT.x - 0.05 + (i % 3) * 0.05, 0.5, CT.z - 0.03 + (i > 2 ? 0.06 : 0), {}, 6);
    // the plastic runner from the front door
    k.box(0.75, 0.012, 1.9, "#E0F7FA", doorX, 0.012, D / 2 - 1.15, { m: "glass" });
    // the kitchen clock + the calendar from the butcher
    if (K) {
        k.cyl(0.22, 0.22, 0.05, "#FFFFFF", K.cx + 0.5, 2.15, bz + 0.03, { rx: Math.PI / 2 }); k.torus(0.22, 0.02, "#B8912F", K.cx + 0.5, 2.15, bz + 0.06);
        k.box(0.015, 0.14, 0.01, "#212121", K.cx + 0.5, 2.19, bz + 0.07); k.box(0.1, 0.015, 0.01, "#212121", K.cx + 0.54, 2.15, bz + 0.07);
        k.box(0.38, 0.5, 0.01, "#FFFFFF", K.cx - 0.6, 1.75, bz + 0.02); k.box(0.38, 0.16, 0.012, "#C62828", K.cx - 0.6, 1.93, bz + 0.025);
    }
    // a footstool with a crocheted cover
    api.solid("footstool", L.cx + 1.05, 0.05, 0.5, 0.4, "", (k2, x, z) => { k2.box(0.5, 0.3, 0.4, "#8D6E63", x, 0.15, z); k2.box(0.52, 0.04, 0.42, "#F8BBD0", x, 0.32, z); });
}

function dressStarter(api) {
    const { k, room, D, R } = api, bz = -D / 2, L = room("living"), K = room("kitchen"), B = room("bedroom");
    // boxes still packed (one stack per room, fitted clear of the paths)
    api.solid("boxes1", L.cx - 2.2, 1.45, 0.75, 0.62, "low", (k2, x, z) => boxStack(k2, x, z, 3, R));
    if (K) api.solid("boxes2", K.cx + 2.3, 1.55, 0.75, 0.62, "low", (k2, x, z) => boxStack(k2, x, z, 2, R));
    // a bare bulb on a cord (the light fixture is "on the list")
    k.cyl(0.006, 0.006, 0.7, "#212121", L.cx + 0.2, api.wall - 0.35, 0.4); k.ball(0.07, "#FFF6D5", L.cx + 0.2, api.wall - 0.74, 0.4, { m: "glow" });
    // a flat-pack box leaning on the end wall + its allen key + the instructions (a solid piece: it takes its own floor)
    api.solid("flatbox", L.x0 + 0.22, LANE_Z0 - 0.75, 0.24, 1.3, "low", (k2, x, z) => k2.box(1.3, 0.75, 0.1, "#C8A26B", x - 0.03, 0.38, z, { ry: Math.PI / 2 }));
    k.box(0.4, 0.3, 0.005, "#FFFFFF", L.cx + 0.2, 0.004, 1.5, { ry: 0.4 }); k.box(0.07, 0.01, 0.01, "#9E9E9E", L.cx + 0.45, 0.01, 1.62, { ry: 1.1 });
    if (B) {
        // the bedroom: a mattress on a frame, a duvet, a lamp on a box, the laundry
        api.solid("bed", B.cx - 0.3, bz + 1.1, 1.6, 2.05, "low", (k2, x, z) => {
            k2.box(1.6, 0.25, 2.05, "#E8D3A9", x, 0.13, z); k2.box(1.52, 0.2, 1.95, "#FAFAFA", x, 0.35, z);
            k2.box(1.56, 0.08, 1.35, "#90A4AE", x, 0.48, z + 0.3); k2.box(0.55, 0.1, 0.32, "#FFFFFF", x - 0.38, 0.5, z - 0.75); k2.box(0.55, 0.1, 0.32, "#FFFFFF", x + 0.38, 0.5, z - 0.75);
            k2.box(1.6, 0.8, 0.06, "#E8D3A9", x, 0.4, z - 1.0);
        });
        api.solid("flatpack", B.cx + 1.0, bz + 0.2, 1.4, 0.4, "low", (k2, x, z) => flatpackInto(k2, x, z));
        api.solid("lampbox", B.cx + 1.4, bz + 0.45, 0.5, 0.45, "low", (k2, x, z) => { boxStack(k2, x, z, 1, R); k2.cyl(0.05, 0.06, 0.3, "#FFFFFF", x, 0.6, z); k2.cone(0.14, 0.18, "#FFF3D6", x, 0.82, z, { m: "glow" }); });
        for (let i = 0; i < 4; i++) k.box(0.32, 0.06, 0.26, BRIGHT[(i * 3) % 8], B.cx + 0.9 + (R() - 0.5) * 0.4, 0.03 + i * 0.05, 1.5 + (R() - 0.5) * 0.3, { ry: R() * 3 });
    }
    // the fridge: a single takeout menu
    const Fr = api.at("Fridge", "kitchen");
    if (K && Fr) k.box(0.22, 0.3, 0.01, "#FFEB3B", Fr.x, 1.3, Fr.z + 0.42);
}

function dressBig(api) {
    const { k, room, D, R, doorX } = api, bz = -D / 2, L = room("living"), Kd = room("kids"), Dn = room("dining"), K = room("kitchen");
    // toys everywhere (on the floor: walk-through)
    const scatter = (r, n, x0, x1, z0, z1) => { for (let i = 0; i < n; i++) {
        const x = r.cx + x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), c = BRIGHT[Math.floor(R() * BRIGHT.length)], t = R();
        if (t < 0.45) k.box(0.13, 0.13, 0.13, c, x, 0.065, z, { ry: R() * 3 });
        else if (t < 0.75) k.ball(0.09, c, x, 0.09, z, {}, 8);
        else k.box(0.3, 0.05, 0.12, c, x, 0.025, z, { ry: R() * 3 });
    } };
    if (Kd) {
        scatter(Kd, 10, -2.6, 2.6, -0.6, 2.2);
        // (its second bunk bed is furniture now — layout.js FURNISH.kids, placed with the rest)
    }
    if (L) {
        scatter(L, 6, -2.5, 0.8, 0.9, 2.1);
        // the shoe pile by the door (every size)
        for (let i = 0; i < 9; i++) k.box(0.1 + (i % 3) * 0.04, 0.07, 0.22 + (i % 3) * 0.05, i % 2 ? "#3E2723" : BRIGHT[i % 8], doorX - 0.95 + (R() - 0.5) * 0.5, 0.035 + (i > 5 ? 0.06 : 0), D / 2 - 0.45 + (R() - 0.5) * 0.25, { ry: R() * 3 });
        // a stroller + two laundry baskets
        api.solid("stroller", L.cx - 1.9, 1.75, 0.6, 0.9, "", (k2, x, z) => {
            k2.box(0.55, 0.35, 0.8, "#37474F", x, 0.55, z); k2.box(0.55, 0.3, 0.3, "#455A64", x, 0.85, z - 0.25, { rx: 0.3 });
            for (const sx of [-0.25, 0.25]) for (const sz of [-0.3, 0.3]) k2.cyl(0.09, 0.09, 0.04, "#212121", x + sx, 0.09, z + sz, { rz: Math.PI / 2 });
            k2.cyl(0.015, 0.015, 0.6, "#9E9E9E", x, 0.95, z + 0.45, { rz: Math.PI / 2 });
        });
        api.solid("laundry", L.cx + 0.4, 2.0, 0.55, 0.42, "", (k2, x, z) => {
            k2.box(0.55, 0.32, 0.42, "#FFFFFF", x, 0.16, z);
            for (let i = 0; i < 5; i++) k2.ball(0.1, BRIGHT[(i * 5) % 8], x - 0.15 + i * 0.075, 0.34, z + (i % 2 ? 0.05 : -0.05), { sy: 0.55 }, 6);
        });
    }
    if (Dn) {
        // the table's extension (a folding table, a different white cloth) + two folding chairs
        // (it stands at the end of the real table — wherever the placement pass put it — as one group with it)
        const tb = api.layout && api.layout.placed.find(p => p.name === "ShabbosTable");
        api.solid("extension", tb ? tb.rect.x1 + 0.6 : Dn.cx + 1.9, tb ? tb.z : -0.2, 1.2, 1.0, "low", (k2, x, z) => {
            k2.box(1.2, 0.04, 1.0, "#FFFDF7", x, 0.74, z); k2.box(1.22, 0.2, 1.02, "#F5F0E6", x, 0.65, z);
            for (const sx of [-0.5, 0.5]) for (const sz of [-0.4, 0.4]) k2.cyl(0.02, 0.02, 0.72, "#9E9E9E", x + sx, 0.36, z + sz);
            for (const sz of [-0.82, 0.82]) { k2.box(0.42, 0.03, 0.42, "#78909C", x, 0.45, z + sz); k2.box(0.42, 0.4, 0.03, "#78909C", x, 0.68, z + sz * 1.22); }
        }, { group: "dtable" });
        if (tb) for (let i = 0; i < 8; i++) k.cyl(0.12, 0.12, 0.02, "#FFFFFF", tb.x - 0.9 + (i % 2) * 0.02, 0.82 + i * 0.025, tb.z + 0.1);      // (the extra plates, waiting on the table)
    }
    if (K) {
        // the chore chart + a gallery of drawings on the kitchen wall
        k.box(0.8, 0.6, 0.01, "#FFFFFF", K.cx - 0.4, 1.75, bz + 0.02);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if ((r * 5 + c) % 3) k.ball(0.025, BRIGHT[(r + c) % 8], K.cx - 0.7 + c * 0.15, 1.95 - r * 0.13, bz + 0.035, {}, 6);
        for (let i = 0; i < 3; i++) frame(k, K.cx - 2.0 + i * 0.34, 2.2, bz + 0.02, 0.28, 0.22, "#FFFFFF", BRIGHT[(i * 3 + 1) % 8]);
    }
}

function dressBasement(api) {
    const { k, rooms, room, D, wall, R } = api, bz = -D / 2, L = room("living"), K = room("kitchen");
    const xA = rooms[0].x0, xB = rooms[rooms.length - 1].x1;
    // the pipes + a duct along the ceiling, the whole way across (someone else's plumbing, very loud)
    // (all of it hugging the back wall: the camera rides under the low ceiling, and a duct out in the room filled its lens)
    k.box(xB - xA - 0.2, 0.2, 0.22, "#CFD8DC", (xA + xB) / 2, wall - 0.12, bz + 0.13);
    k.cyl(0.05, 0.05, xB - xA - 0.2, "#B0BEC5", (xA + xB) / 2, wall - 0.3, bz + 0.07, { rz: Math.PI / 2 });
    k.cyl(0.035, 0.035, xB - xA - 0.2, "#B87333", (xA + xB) / 2, wall - 0.4, bz + 0.06, { rz: Math.PI / 2 });
    // a fluorescent tube per room
    for (const r of rooms) { k.box(1.2, 0.04, 0.12, "#ECEFF1", r.cx, wall - 0.04, 0.3); k.box(1.1, 0.03, 0.07, "#F1F8FF", r.cx, wall - 0.075, 0.3, { m: "glow" }); }
    // the pull-out (a folded blanket + a pillow on the couch, the bar's outline under the cushions)
    if (L) {
        const C = api.at("Couch", "living") || { x: L.cx - 0.8, z: bz + 0.75 };
        k.box(0.55, 0.12, 0.4, "#ECEFF1", C.x - 0.8, 0.6, C.z + 0.1); k.box(0.9, 0.1, 0.5, "#7986CB", C.x + 0.3, 0.58, C.z + 0.1);
        // the laundry rack (a solid piece now: it stood in the way through the room)
        api.solid("rack", L.cx - 2.1, 1.9, 1.05, 0.62, "low", (k2, x, z) => {
            for (let i = 0; i < 5; i++) k2.cyl(0.008, 0.008, 1.0, "#BDBDBD", x, 0.75 + (i % 2) * 0.03, z - 0.24 + i * 0.12, { rz: Math.PI / 2 });
            for (const sx of [-0.48, 0.48]) { k2.box(0.02, 0.8, 0.02, "#9E9E9E", x + sx, 0.4, z - 0.25, { rx: 0.25 }); k2.box(0.02, 0.8, 0.02, "#9E9E9E", x + sx, 0.4, z + 0.25, { rx: -0.25 }); }
            for (let i = 0; i < 3; i++) k2.box(0.32, 0.3, 0.01, BRIGHT[(i * 2 + 1) % 8], x - 0.2 + i * 0.35, 0.62, z - 0.12 + i * 0.12);
        });
        api.solid("dehumid", L.cx + 0.3, bz + 0.35, 0.4, 0.32, "", (k2, x, z) => { k2.box(0.4, 0.55, 0.32, "#FAFAFA", x, 0.28, z); k2.box(0.28, 0.05, 0.01, "#42A5F5", x, 0.45, z + 0.165, { m: "glow" }); });
    }
    // the water heater (it gurgles)
    if (K) api.solid("heater", K.cx + 2.45, D / 2 - 0.75, 0.6, 0.6, "tall", (k2, x, z) => {
        k2.cyl(0.28, 0.28, 1.45, "#ECEFF1", x, 0.73, z, {}, 14); k2.cyl(0.29, 0.29, 0.06, "#B0BEC5", x, 1.47, z, {}, 14);
        k2.cyl(0.03, 0.03, wall - 1.5, "#B87333", x, 1.5 + (wall - 1.5) / 2, z - 0.1); k2.box(0.12, 0.08, 0.03, "#E53935", x, 0.3, z + 0.29);
    });
    void R;
}

function dressNew(api) {
    const { k, room, D, wall } = api, bz = -D / 2, L = room("living"), K = room("kitchen"), Dn = room("dining");
    if (K) {
        // the marble island + three stools + pendants over it
        // (in FRONT of the lane — layout.js: between it and the counters there's no room for the stools, or for her)
        const at = api.solid("island", K.cx + 1.0, 1.75, 1.9, 0.9, "low", (k2, x, z) => {
            k2.box(1.8, 0.86, 0.8, "#546E7A", x, 0.43, z); k2.box(1.9, 0.06, 0.9, "#F5F5F2", x, 0.89, z);
            for (let i = 0; i < 5; i++) k2.box(1.6 - i * 0.2, 0.005, 0.012, "#CFD3D6", x - 0.1 + i * 0.05, 0.925, z - 0.3 + i * 0.13, { ry: 0.3 });
            for (let i = 0; i < 3; i++) { const sx = x - 0.6 + i * 0.6; k2.cyl(0.17, 0.17, 0.05, "#3A3A3A", sx, 0.66, z + 0.68); k2.cyl(0.025, 0.025, 0.64, "#BDBDBD", sx, 0.32, z + 0.68); }
        });
        if (at) for (let i = 0; i < 3; i++) { const px = at.x - 0.6 + i * 0.6; k.cyl(0.006, 0.006, wall - 1.75, "#212121", px, 1.75 + (wall - 1.75) / 2 + 0.1, at.z); k.cone(0.15, 0.22, "#212121", px, 1.85, at.z); k.ball(0.06, "#FFF8E1", px, 1.74, at.z, { m: "glow" }); }
        // a coffee machine that looks like a spaceship
        const Ct = api.at("Counter", "kitchen");
        k.box(0.3, 0.4, 0.3, "#263238", Ct ? Ct.x - 1.0 : K.cx - 1.6, 1.12, Ct ? Ct.z : bz + 0.35, { m: "shiny" });
    }
    if (L) {
        // a low sideboard with ONE vase (the decorator said so)
        k.cyl(0.08, 0.05, 0.38, "#ECEFF1", L.cx - 2.55, 0.19, bz + 0.45); k.cyl(0.004, 0.004, 0.5, "#6D8B5E", L.cx - 2.55, 0.6, bz + 0.45);
        // a smart speaker that listens
        const CT = api.at("CoffeeTable", "living") || { x: L.cx - 0.6, z: 0.45 };
        k.cyl(0.06, 0.07, 0.16, "#37474F", CT.x + 0.2, 0.52, CT.z); k.torus(0.055, 0.008, "#4FC3F7", CT.x + 0.2, 0.6, CT.z, { rx: Math.PI / 2, m: "glow" });
    }
    // recessed ceiling lights (a row of dots)
    for (const r of [L, Dn, K].filter(Boolean)) for (const dx of [-1.8, 0, 1.8]) k.cyl(0.09, 0.09, 0.02, "#FFFFFF", r.cx + dx, wall - 0.01, 0.6, { m: "glow" });
}

function dressTwo(api) {
    const { k, room, D, wall, R, doorX } = api, bz = -D / 2, P = room("porch"), Hl = room("hall"), L = room("living"), K = room("kitchen"), Dn = room("dining");
    // crown moulding + a picture rail along the back wall (high ceilings, 1920s)
    const xA = api.rooms[0].x0, xB = api.rooms[api.rooms.length - 1].x1;
    k.box(xB - xA, 0.12, 0.08, "#F5EEE0", (xA + xB) / 2, wall - 0.06, bz + 0.04);
    k.box(xB - xA, 0.04, 0.04, "#8D6E63", (xA + xB) / 2, 2.3, bz + 0.02);
    // radiators under the windows (clank)
    const rad = (x) => { for (let i = 0; i < 8; i++) k.box(0.06, 0.62, 0.16, "#E0D6C2", x - 0.28 + i * 0.08, 0.36, bz + 0.15); k.box(0.68, 0.04, 0.18, "#CFC4AE", x, 0.68, bz + 0.15); };
    for (const r of [L, K, Dn].filter(Boolean)) rad(r.cx + (r.type === "kitchen" ? -1.6 : r.type === "living" ? 0.9 : 0));
    if (P) {
        // the closed-in porch: wicker chairs, plants, the boot tray, a pile of newspapers nobody reads
        api.put("Armchair", P.cx - 1.05, bz + 0.85, 0.35, 0.95, 0.85, "low");
        api.put("Plant", P.cx + 1.45, bz + 0.45, 0, 0.4, 0.4);
        k.box(0.9, 0.03, 0.45, "#424242", doorX - 1.0, 0.015, D / 2 - 0.4);
        for (let i = 0; i < 3; i++) k.box(0.18, 0.28, 0.1, ["#3E2723", "#1565C0", "#212121"][i], doorX - 1.3 + i * 0.25, 0.17, D / 2 - 0.4);
        for (let i = 0; i < 6; i++) k.box(0.42, 0.02, 0.3, i % 2 ? "#EEEEEE" : "#E0E0E0", P.cx - 0.1, 0.01 + i * 0.022, bz + 0.35, { ry: (R() - 0.5) * 0.3 });
        rad(P.cx - 0.1);
    }
    if (Hl) {
        // the narrow hall: the stairs up to the other family (their footsteps), a runner, the mail table
        const sw = Hl.w - 0.5;
        api.solid("stairs", Hl.cx, bz + 0.65, sw, 1.2, "tall", (k2, x, z) => {
            for (let i = 0; i < 9; i++) k2.box(sw / 9 + 0.01, 0.2 * (i + 1), 1.2, i % 2 ? "#5D4037" : "#6D4C41", x - sw / 2 + (i + 0.5) * sw / 9, 0.1 * (i + 1), z);
            k2.box(sw, 0.05, 0.05, "#3E2723", x, 1.35, z + 0.62, { rz: -Math.atan2(1.8, sw) }); k2.cyl(0.03, 0.03, 0.95, "#3E2723", x - sw / 2 + 0.05, 0.48, z + 0.62);
        });
        k.box(0.8, 0.01, D - 2.6, "#7B1F2B", Hl.cx, 0.01, 0.9);
        k.box(0.08, 0.4, 0.04, "#8D6E63", Hl.x1 - 0.12, 1.65, 1.9);
        for (let i = 0; i < 3; i++) k.box(0.04, 0.04, 0.12, "#3E2723", Hl.x1 - 0.12, 1.75 - i * 0.12, 1.75 + i * 0.12);
    }
}

/** An occasional sound for the type (cheap: a couple of tones every 9–17 s). */
export function soundOf(T) {
    switch (T.sound) {
        case "chime": return () => { tone(784, 0.5, "sine", 0.025); tone(659, 0.6, "sine", 0.022, 0, 0.45); };
        case "bass": return () => { for (let i = 0; i < 4; i++) tone(58, 0.14, "sine", 0.05, 52, i * 0.42); };
        case "squeak": return () => { tone(1500, 0.12, "sawtooth", 0.018, 1900); };
        case "steps": return () => { for (let i = 0; i < 3; i++) tone(70, 0.1, "triangle", 0.06, 50, i * 0.5); };
        case "ding": return () => { tone(1318, 0.18, "sine", 0.03); tone(1760, 0.25, "sine", 0.025, 0, 0.16); };
        case "radiator": return () => { tone(240, 0.05, "square", 0.025, 180); tone(310, 0.05, "square", 0.022, 220, 0.35); tone(260, 0.05, "square", 0.02, 200, 0.9); };
        default: return null;
    }
}

/**
 * Dress the house: the type's clutter (one merged Kit) + its solid pieces. solidApi: { fitAt(x, z, hw, hd, room) → {x, z} | null,
 * addCol(id, x0, x1, z0, z1, view), put } (house.js). Returns the clutter group (added + owned by the caller) or null.
 */
export function dress(T, base, extra = null) {
    if (!T.dress && !extra) return null;
    const k = new Kit();
    const api = Object.assign({}, base, {
        k,
        solid(id, x, z, w, d, view, draw, opts = {}) {
            // (through the house's placement pass — layout.js: the lane, the gaps, the windows; reserved there)
            if (base.layout) {
                const p = base.layout.place({ id: "t_" + id, name: id, room: base.roomAt(x), w, d, view: view || "", at: [{ x, z }], slide: 2.0, group: opts.group || null });
                if (!p) return null;
                draw(k, p.x, p.z);
                base.addCol(id, p.rect.x0, p.rect.x1, p.rect.z0, p.rect.z1, view || "", true);
                return { x: p.x, z: p.z };
            }
            const r = base.roomAt(x);
            const at = base.fitAt(x, z, w / 2, d / 2, r);
            if (!at) return null;
            draw(k, at.x, at.z);
            base.addCol(id, at.x - w / 2, at.x + w / 2, at.z - d / 2, at.z + d / 2, view || "");
            return at;
        },
    });
    try { if (T.dress) T.dress(api); } catch (e) { console.error("[homes] dress", e); }
    // (…then who lives there — dress.js: into the SAME merged Kit, through the same placement pass)
    if (extra) try { extra(api); } catch (e) { console.error("[homes] dress who", e); }
    return k;
}
