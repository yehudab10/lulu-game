// features/town — BUILD: turns the current plan + the town's data (towns/<id>.js) into one
// scene graph, built when Lulu takes the exit and disposed when she leaves. Static stuff
// goes through the kit's Merger (a few meshes per 60 m cluster) and the sign atlas (one
// mesh); the only per-object meshes are the things that move (crane jibs, coins, glows,
// the B/Q's trains).
//
// Everything reads the plan's per-street widths (st.curb / outer / walk / front / park), so a
// wide avenue, a boulevard with malls + service roads, a one-way East street and a DIAGONAL
// (Kings Highway) all build from the same code; a 4-sided block next to the diagonal is laid
// out along its slanted face. Landmarks that aren't block faces live next door: rail.js (an
// embankment railway, its bridges, stations and trains) and landmarks.js (the boulevard's
// malls, frontage strips, a college quad, the skyline around a city town, barricades).
//
// Returns T = { root, colliders + near(x, z), coins, lamps, cranes, stops, bumps, spots, jam, … dispose() }.
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { FRONTS } from "./fronts.js";
import { Patches } from "./spill.js";
import { frontTints, dressFront, frontGround, FRONT_KEYS } from "./housefronts.js";
import * as THREE from "three";
import { cullCopies } from "../../core/instcull.js";
import { ctx } from "../../core/ctx.js";
import { packSheet } from "../../core/packtex.js";
import { models, findNodes, staticOf } from "../../models.js";
import { worldMaterials, canvasTex } from "../../world.js";
import { coinGeometry } from "../../core/coin.js";
import { Merger, Atlas, lookMaterials } from "./kit.js";
import { facadeBake } from "./facade.js";
import { shapeFor, farKey, paintTop, ensureFarModels, dropCarObject } from "./carshape.js";
import { PL, wx, wz, LANE, WALK, FRONT, CURB, PARK, street, streetPoint, streetCoords, nodeAlong, blockPoly, rng, cutAt, otherAt, stopsAt } from "./plan.js";
import { watch } from "./detail.js";
import { stopAhead } from "../../core/ahead.js";
import { Walls, wallsOfModel, Posts, postsOfModel } from "./walls.js";
import { buildRail, RAIL_MODELS } from "./rail.js";
import { buildBoulevards, buildStrip, buildSkyline, buildBarricades, wholeBlock, LANDMARK_MODELS } from "./landmarks.js";
/** 🚪 The buildings whose door panels MOVE (ci/realdoors — rolled out a building type at a time). */
export const DOOR_KEYS = new Set(["town_mw_store", "town_mw_shul", "town_yeshiva", "cityhall_hall", "yeshiva_hall", "yeshiva_wing", "places_hospital",
    "town_mw_house", "town_mw_rowhouse", "town_duplex", "town_townhouses", "places_precinct", "places_court",
    "town_mw_library"]);
/** …and which of a building's door materials move (the houses: the front door — a garage door nothing drives through stays merged). */
export const DOOR_ONLY = { town_mw_house: ["Door"], town_mw_rowhouse: ["Door"], town_duplex: ["Door"], town_townhouses: ["Door"],
    places_precinct: ["Door"], places_court: ["Door"], town_mw_library: ["Door"] };
const DOORS_OFF = typeof location !== "undefined" && /[?&]doors=0\b/.test(location.search || "");   // (?doors=0: today's still doors)

const UP = new THREE.Vector3(0, 1, 0);
const _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
const mtx = (x, z, rot, sc = 1, y = 0) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromAxisAngle(UP, rot), _s.setScalar(sc));

const SIDING = ["#E9DCC7", "#DADFE3", "#F5F2EA", "#EFE3B8", "#C9D6C3", "#C8D8E6", "#E3CFC1", "#D9D4CC"];
const ROOFS = ["#5D6D7E", "#4E4E58", "#6D5E52", "#3E4A57", "#7A6A5F"];
const TOWN_WALLS = ["#D7CCC8", "#ECE5D8", "#CFC8BC", "#F2EEE6", "#BFB7AC"];
const SHOP_WALLS = ["#F2D7B6", "#E8C9C0", "#D6E4E0", "#F3E6C4", "#E1D5E7", "#D9E2EC"];
const AWNINGS = ["#2E7D32", "#C62828", "#1A237E", "#6A1B9A", "#00695C", "#EF6C00", "#AD1457"];
const SILVER = ["#C3C8CE", "#BEC3C9", "#C8CCD1", "#B9BEC4"];
// Brooklyn: brick, stucco, limestone
const BRICK = ["#9C4A3C", "#A85A44", "#8E3F33", "#B5654F", "#7F4436", "#B97A5B"];
const STUCCO = ["#E8DCC4", "#DCCFB8", "#F1E7D3", "#CFC2AA", "#E6D3C3", "#D8D2C6"];

// model key → { w (along the face), d (depth), prot (how far its front sticks out past the facade) }
const DIMS = {
    town_duplex: { w: 14, d: 10, prot: 1.6 },
    town_townhouses: { w: 16.5, d: 11, prot: 1.0 },
    town_shop: { w: 12, d: 13, prot: 1.5 },
    town_pizza: { w: 12, d: 13, prot: 1.5 },
    town_hall: { w: 34, d: 22, prot: 4.3 },
    town_yeshiva: { w: 30, d: 18, prot: 1.2 },
    town_frame: { w: 24, d: 11, prot: 6.1 },
    // Midwood
    town_mw_house: { w: 12.5, d: 15, prot: 2.2 },
    town_mw_rowhouse: { w: 15.6, d: 11, prot: 1.8 },
    town_mw_apts: { w: 24, d: 16, prot: 1.4 },
    town_mw_store: { w: 10, d: 13, prot: 1.5 },
    town_mw_bakery: { w: 10, d: 13, prot: 1.5 },
    town_mw_carbase: { w: 14, d: 12, prot: 6.5 },
    town_mw_shul: { w: 18, d: 18, prot: 2.4 },
};
/** Which sign list a store face reads (and its sign style). */
const STORE_STYLE = {
    avej: { bg: "#FBF8F0", fg: ["#1A237E", "#6D4C41"] },
    avem: { bg: "#FFFDE7", fg: ["#2E7D32", "#5D4037"] },
    kh: { bg: "#FFFFFF", fg: ["#C62828", "#1565C0"] },
    cia: { bg: "#FFD54F", fg: ["#1B1B1B", "#B71C1C"] },
};

/** 🚗 ci/worldlook — the parked cars' near build (nearcars.js): far key → near key, and how close to the camera (m) it's drawn. */
export const NEAR_OF = { town_minivan_lod: "town_minivan_near", town_mw_sedan_lod: "town_mw_sedan_near" };     // (the old glb near builds: the rest areas' lots still use them — exits/build.js)
export const NEAR_CAR = { on: new URLSearchParams(location.search).get("parkednear") !== "0", d: 20 };
/** The models a town build needs (load them first). Lakewood's set (a town with def.models lists its own). */
export const BUILD_MODELS = ["town_duplex", "town_townhouses", "town_shop", "town_pizza", "town_hall", "town_yeshiva", "town_frame", "town_crane",
    "town_minivan", "town_minivan_lod", "town_lamp", "town_stop", "town_chair", "town_welcome", "town_billboard", "town_circle", "town_reeds", "roadevents_school_bus", "foot_bus",
    "treeRound", "treePine"];
export { RAIL_MODELS, LANDMARK_MODELS };

/** Build a town now (one frame). */
export function buildTown(def) {
    const g = buildTownSteps(def);
    for (;;) { const r = g.next(); if (r.done) return r.value; }
}
/**
 * The town build as STEPS (a generator: each `yield` is a place to stop for this frame) — index.js builds an
 * attached town a few ms a frame as she nears its interchange. Every step reads the plan (PL): whoever advances it
 * must have setPlan(def, at) for THIS town first. → (when done) T.
 */
export function* buildTownSteps(def) {
    const R = rng(def.seed || 91);
    if (def.dims) Object.assign(DIMS, def.dims);        // (a town's own code-built models — ci/jerusalem2: features/jerusalem/apts.js)
    const S = def.lines.SIGNS;
    const O = PL.ORIGIN;
    const root = new THREE.Group();
    root.name = "Town:" + def.id;
    root.userData.warmIn = ctx.scene;               // (its shaders compile as it's built, frames before it's put up — core/warm.js)
    root.position.set(O.x, 0, O.z);
    root.rotation.y = PL.ROT;                       // (a town placed at an interchange is turned to meet its ramp)
    const own = [];                     // geometries / materials / textures to dispose
    const mats = lookMaterials({ facade: true });       // (🏠 ci/facades: walls / roofs / windows drawn with their detail — facade.js)
    own.push(...Object.values(mats));
    const merge = new Merger(def.cell || 60);       // (a bigger town can use bigger clusters: fewer draw calls)
    const mergeFar = new Merger(150);     // the skyline: big cells, few draw calls
    // (a town with `lampGap`: ALL its street lamps in one piece — 2 draws for the whole town, never 2 more in every block)
    const mergeLamps = def.lampGap ? new Merger(4000) : null;
    merge.facade = mergeFar.facade = facadeBake();     // (🏠 the facade attributes: not on LOW)
    const atlas = new Atlas(2048);
    const colliders = [];
    const T = { def, root, colliders, walls: new Walls(), posts: new Posts(), coins: [], lamps: [], cranes: [], spots: {}, stops: [], bumps: [], jam: [], signs: atlas, mats, own, parked: [], pcars: [], trains: [], anims: [], homes: [], stores: [], drives: [], fronts: [], litFronts: [] };
    merge.posts = T.posts;

    const col = (lx, lz, r, kind = "town") => { const c = { x: wx(lx, lz), z: wz(lx, lz), r, kind }; colliders.push(c); return c; };
    const sign = (spec, x, y, z, yaw, w, h, twoSided = false) => {
        const uv = atlas.sign(spec);
        atlas.quad(uv, x, y, z, yaw, w, h);
        if (twoSided) atlas.quad(uv, x - Math.sin(yaw) * 0.02, y, z - Math.cos(yaw) * 0.02, yaw + Math.PI, w, h);
        return uv;
    };
    const anchorOf = (key, name = "Anchor_sign") => {
        const m = models[key];
        if (!m) return null;
        const A = m.userData.townAnchors || (m.userData.townAnchors = {});
        if (A[name] !== undefined) return A[name];
        m.updateMatrixWorld(true);
        const n = findNodes(m, name)[0];
        return (A[name] = n ? n.getWorldPosition(new THREE.Vector3()).sub(m.getWorldPosition(new THREE.Vector3())) : null);
    };
    /** Place a model (local coords) into the merge. */
    const place = (key, x, z, rot, tints = null, opts = {}) => {
        const m = staticOf(key);       // (a vehicle in the improved look merges as today's model: parked scenery stays light)
        if (!m) return null;
        if (!DOORS_OFF && DOOR_KEYS.has(key) && !opts.doors) opts = Object.assign({ doors: DOOR_ONLY[key] || true }, opts);     // (🚪 its door panel moves: kit.js › DOOR_MATS)
        const M = mtx(x, z, rot, opts.scale || 1, opts.y || 0);
        merge.add(m, M, tints, opts.fkey ? opts : Object.assign({ fkey: key }, opts));
        if (!opts.tag && !opts.noShadow && !(opts.y > 1)) T.walls.add(wallsOfModel(m, key), x, z, rot, opts.scale || 1);          // (🎥 the camera's line of sight: walls.js; no cars, no trees)
        if (!opts.tag && !(opts.y > 0.3)) T.posts.model(postsOfModel(m), M);          // (🚏 …and the small things she'd walk through)
        return M;
    };
    /** Local point of a model's anchor for a placement at (x, z, rot). */
    const anchorAt = (key, x, z, rot, name) => {
        const a = anchorOf(key, name);
        if (!a) return null;
        const c = Math.cos(rot), s = Math.sin(rot);
        return { x: x + a.x * c + a.z * s, y: a.y, z: z - a.x * s + a.z * c };
    };
    /** A parked car: a light LOD model, no shadow of its own, a soft dark patch under it instead.
     *  (Lakewood: always the silver minivan; a town's def.parked mixes models + paints.) */
    const PARKED = def.parked || [{ key: "town_minivan_lod", w: 1, paints: SILVER }];
    // 🚗 ci/worldlook2: a parked car is one of four body shapes (carshape.js: sedan, minivan, SUV, station wagon — picked by
    // where it stands, never from the town's seeded stream) in TWO builds: this far one (≈ 110 triangles) baked into the
    // kerb's merged cluster, and the near one (≈ 700) drawn in its place close to the camera (nearcars.js: ONE instanced
    // draw; the far one is hidden while it shows).
    ensureFarModels(models);
    const placeCar = (key, x, z, rot, tints, tag) => place(key, x, z, rot, tints, { noShadow: true, tag });
    const PW = PARKED.reduce((a, p) => a + (p.w || 1), 0);
    // Every parked car is SOLID (two collider circles) and tagged (kit.js): parked.js can lift one out of the merged
    // cluster — a nudge when she bumps it, a real car she can hotwire on foot — and put it back. → T.pcars entry
    const parkedCar = (x, z, rot) => {
        let P = PARKED[0];
        if (PARKED.length > 1) { let r = R() * PW; for (const p of PARKED) { r -= p.w || 1; if (r <= 0) { P = p; break; } } }
        const paint = pickOf(P.paints || SILVER, R), tag = {}, shape = shapeFor(P.key, x, z);
        placeCar(shape ? farKey(shape) : P.key, x, z, rot, { Paint: paint, PaintTop: paintTop(paint) }, tag);
        const sedan = /sedan/.test(P.key);
        // (the shade under it: just inside the body's footprint — the rounded cars of ci/worldlook left the old patch
        //  sticking out round them as a hard dark rectangle)
        const b = new THREE.PlaneGeometry(sedan ? 1.7 : 1.85, sedan ? 4.3 : 4.7); b.rotateX(-Math.PI / 2); b.rotateY(rot); b.translate(x, 0.05, z);
        b.userData.tag = tag;
        addColored(merge, b, "#4a4c50", x, z, "flat");
        const fx = Math.sin(rot), fz = Math.cos(rot), off = sedan ? 1.15 : 1.25;
        const cols = [1, -1].map(k => ({ x: wx(x + fx * off * k, z + fz * off * k), z: wz(x + fx * off * k, z + fz * off * k), r: sedan ? 0.95 : 1.0, kind: "car" }));
        colliders.push(...cols);
        const pc = { x, z, rot, key: P.key, shape, paint, tag, cols, off, sedan };
        T.pcars.push(pc);
        return pc;
    };
    const pt = (name, along, d) => { const st = street(name); return st ? streetPoint(st, along, d, {}) : null; };
    const clearAt = (st, u, side) => (def.clearParking || []).some(c => c.street === st.name && u >= c.from && u <= c.to && (c.side == null || c.side === side));

    // ── ground: asphalt, markings, sidewalks, curbs ──────────────────────
    const asphalt = [], walks = [], marks = [];
    /** A strip of street st between along u0 → u1 and lateral d0 → d1 (the far edge's alongs can differ: a slanted end). */
    //  (ci/glowup2: never one piece longer than ~36 m: a 500 m quad loses so much depth precision at her feet that it draws over the
    //  pool of light, or the paint, a few cm above it — world.js › buildGround has the same story)
    const strip = (list, st, u0, u1, d0, d1, y, color, u0b = u0, u1b = u1) => {
        const n = Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(u1b - u0b)) / 36);
        if (n > 1) { for (let i = 0; i < n; i++) stripPiece(list, st, u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n, d0, d1, y, color, u0b + (u1b - u0b) * i / n, u0b + (u1b - u0b) * (i + 1) / n); }
        else stripPiece(list, st, u0, u1, d0, d1, y, color, u0b, u1b);
    };
    const stripPiece = (list, st, u0, u1, d0, d1, y, color, u0b, u1b) => {
        if (st.axis !== "diag" && u0 === u0b && u1 === u1b) {
            const a = streetPoint(st, u0, d0, {}), b = streetPoint(st, u1, d1, {});
            list.push({ x0: Math.min(a.x, b.x), z0: Math.min(a.z, b.z), x1: Math.max(a.x, b.x), z1: Math.max(a.z, b.z), y, color });
        } else {
            const P = (u, d) => { const p = streetPoint(st, u, d, {}); return [p.x, p.z]; };
            list.push({ pts: [P(u0, d0), P(u1, d0), P(u1b, d1), P(u0b, d1)], y, color });
        }
    };
    /** The along where a stretch of st ends at node n (on the side `dir` points away from), at lateral d,
     *  `w` past the cross street's centre line. (A dead end: the street's own end.) */
    const stretchEnd = (st, c, towardNode, d, w) => c ? cutAt(st, c.node, towardNode, d, w(otherAt(c.node, st.id))) : null;
    for (const st of PL.STREETS) {
        const { a0, a1 } = st;
        strip(asphalt, st, a0, a1, -st.curb, st.curb, 0.03);
        // stretches between crossings (and out to the street's ends)
        const cr = st.cross, n = cr.length;
        for (let k = 0; k <= n; k++) {
            const c0 = k > 0 ? cr[k - 1] : null, c1 = k < n ? cr[k] : null;
            if (c0 && c1 === null && c0.a >= a1 - 1) continue;
            if (c1 && c0 === null && c1.a <= a0 + 1) continue;
            for (const side of [-1, 1]) {
                const dA = side * st.outer, dB = side * (def.paveToFronts ? st.front + 0.8 : st.walk);     // (ci/jerusalem2: stone right up to the fronts, no lawn band)
                const uA0 = c0 ? stretchEnd(st, c0, -1, dA, o => o.outer) : a0, uB0 = c0 ? stretchEnd(st, c0, -1, dB, o => o.outer) : a0;
                const uA1 = c1 ? stretchEnd(st, c1, 1, dA, o => o.outer) : a1, uB1 = c1 ? stretchEnd(st, c1, 1, dB, o => o.outer) : a1;
                if (uA1 - uA0 < 1 || uB1 - uB0 < 1) continue;
                strip(walks, st, uA0, uA1, dA, dB, 0.045, null, uB0, uB1);
                const mid = (uA0 + uA1) / 2, len = uA1 - uA0;
                const cp = streetPoint(st, mid, side * (st.outer + 0.08), {});
                const g = new THREE.BoxGeometry(0.18, 0.12, len); g.rotateY(st.h);
                g.translate(cp.x, 0.06, cp.z);
                addColored(merge, g, "#B8B4AC", cp.x, cp.z, "flat");
            }
            // lane lines: a double yellow down the middle (not on a one-way), white at the parking lanes, dashed between two lanes
            const lines = [];
            if (!st.oneway) lines.push([-0.14, 0.11, "#F2C230"], [0.14, 0.11, "#F2C230"]);
            if (st.lanes > 1) lines.push([-3.5, 0.1, "#E8E8E2", true], [3.5, 0.1, "#E8E8E2", true]);
            if (st.parkLane) lines.push([-3.5 * st.lanes, 0.09, "#E8E8E2"], [3.5 * st.lanes, 0.09, "#E8E8E2"]);
            if (st.boulevard) lines.push([-(st.svcIn + 3.5), 0.09, "#E8E8E2"], [st.svcIn + 3.5, 0.09, "#E8E8E2"]);
            if (st.data.lines === false) lines.length = 0;          // (a walking street / a tram street: no paint — ci/jerusalem)
            for (const [off, w, color, dash] of lines) {
                const m0 = c0 ? stretchEnd(st, c0, -1, off, o => o.outer + 3.9) : a0, m1 = c1 ? stretchEnd(st, c1, 1, off, o => o.outer + 3.9) : a1;
                if (m1 - m0 <= 2) continue;
                if (!dash) laneLine(marks, st, m0, m1, off, w, color, strip);
                else for (let u = m0; u < m1 - 1; u += 6) laneLine(marks, st, u, Math.min(m1, u + 3), off, w, color, strip);
            }
        }
        // (two streets that both end in one corner: the road goes right round it. A corner of lawn stuck into the roadway between their two square ends)
        for (const [c, dir, end] of [[cr[0], 1, a0], [cr[n - 1], -1, a1]]) {
            if (!c || Math.abs(c.a - end) > 14) continue; const o = PL.STREETS[c.node.ns === st.id ? c.node.ew : c.node.ns], oa = nodeAlong(o, c.node); if (Math.min(Math.abs(oa - o.a0), Math.abs(oa - o.a1)) > 14) continue;
            const L = stretchEnd(st, c, dir, -st.curb, q => q.curb), R_ = stretchEnd(st, c, dir, st.curb, q => q.curb); if ((end - Math.min(L, R_)) * dir <= 0.05 && (end - Math.max(L, R_)) * dir <= 0.05) continue;
            if (dir > 0) strip(asphalt, st, Math.min(L, end), end, -st.curb, st.curb, 0.03, null, Math.min(R_, end), end); else strip(asphalt, st, end, Math.max(L, end), -st.curb, st.curb, 0.03, null, end, Math.max(R_, end));
        }
        // (a side street that ENDS here, a T: the sidewalk across from it goes on. It was cut there too, as wide as the street that isn't there: a square of lawn in
        //  the middle of Avenue J's sidewalk; ci/glowup6)
        for (const c of cr) for (const side of [-1, 1]) {
            if (goesOn(st, c, side, def)) continue;
            const dA = side * st.outer, dB = side * (def.paveToFronts ? st.front + 0.8 : st.walk), E = (dir, d) => stretchEnd(st, c, dir, d, o => o.outer), u0 = E(1, dA), u1 = E(-1, dA);
            if (!(u1 - u0 > 1) || u1 - u0 > 60) continue;
            strip(walks, st, u0, u1, dA, dB, 0.045, null, E(1, dB), E(-1, dB)); (T.tees || (T.tees = [])).push({ st: st.id, a: c.a, side });
            const cp = streetPoint(st, (u0 + u1) / 2, side * (st.outer + 0.08), {}), g = new THREE.BoxGeometry(0.18, 0.12, u1 - u0); g.rotateY(st.h); g.translate(cp.x, 0.06, cp.z); addColored(merge, g, "#B8B4AC", cp.x, cp.z, "flat");
        }
        yield "ground@201";
    }
    // the boulevard's malls + service roads, frontage strips, the skyline (landmarks.js) — they add to these lists
    const B = { def, R, T, S, O, root, own, merge, mergeFar, atlas, mats, colliders, col, sign, place, anchorAt, anchorOf, parkedCar, wallsOf, pt, strip, asphalt, walks, marks,
        addColored, poleAt, pickOf, layoutFace, placeFace, DIMS, PARKED, BRICK, STUCCO, clearAt };
    buildBoulevards(B);
    yield "ground@207";
    let circleGeo = null;
    if (PL.circle) {
        circleGeo = new THREE.CircleGeometry(15, 40);
        circleGeo.rotateX(-Math.PI / 2);
        circleGeo.translate(PL.circle.x, 0.034, PL.circle.z);
    }
    // crosswalks, stop bars (a stop sign at every approach but the circle's and a priority road's)
    for (const n of PL.NODES) {
        if (n.signal) continue;                                          // (a light: whoever runs it paints its zebras)
        for (const sid of [n.ns, n.ew]) {
            const st = PL.STREETS[sid], cs = otherAt(n, sid), na = nodeAlong(st, n);
            for (const dir of [-1, 1]) {
                const along = cutAt(st, n, dir, dir * LANE, cs.outer + 2);
                if (along < st.a0 || along > st.a1) continue;
                if (st.data.lines === false && !st.data.zebra) continue;     // (no zebra across a walking street)
                const kmax = Math.floor((st.curb - 0.8) / 1.2 + 1e-9);
                for (let k = -kmax; k <= kmax; k++) {
                    const zc = cutAt(st, n, dir, k * 1.2, cs.outer + 1.6);
                    strip(marks, st, zc - 1.1, zc + 1.1, k * 1.2 - 0.3, k * 1.2 + 0.3, 0.04, "#F2F2EE");
                }
                if (def.noStops || !stopsAt(st, n) || (st.oneway && dir !== st.oneway)) continue;      // (a town with no cars: no stop signs)
                const dA = dir * 0.4, dB = dir * (st.curb - 0.2);
                const uA = cutAt(st, n, dir, dA, cs.outer + 3.4), uB = cutAt(st, n, dir, dB, cs.outer + 3.4);          // (painted just before the zebra: it ran right through it, "#"; `along`, the stop sign's place, is where it was; ci/glowup6)
                strip(marks, st, uA - 0.25, uA + 0.25, dA, dB, 0.041, "#F2F2EE", uB - 0.25, uB + 0.25);
                T.stops.push({ street: st.id, dir, along, node: n, na });
            }
        }
        yield "ground@233";
    }
    // speed bumps
    for (const b of def.bumps || []) {
        const st = street(b.street);
        if (!st) continue;
        const half = Math.round(st.curb / 1.1);
        for (let u = st.a0 + 12; u < st.a1 - 10; u += b.every) {
            if (st.cross.some(c => Math.abs(c.a - u) < 13)) continue;
            T.bumps.push({ street: st.id, along: u });
            const p = streetPoint(st, u, 0, {});
            for (let s = -half; s < half; s++) {
                const g = new THREE.BoxGeometry(1.1, 0.1, 0.7); g.rotateY(st.h);
                const q = streetPoint(st, u, (s + 0.5) * 1.1, {});
                g.translate(q.x, 0.05, q.z);
                addColored(merge, g, s % 2 ? "#F9C623" : "#2B2B2B", p.x, p.z);
            }
        }
    }

    // ── ground meshes ────────────────────────────────────────────────────
    const asphaltTex = def.paving === "stone" ? stoneTex(256, 32, 16, "#B5A993", "#978C78", ["#BDB19B", "#AEA28C", "#C2B6A0", "#A89C86"]) : canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = "#5f636b"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 4200; i++) { g.fillStyle = ["#686c74", "#55595f", "#71757d", "#4e5258"][i % 4]; const r = Math.random() * 2 + 0.5; g.fillRect(Math.random() * w, Math.random() * h, r, r); }
        g.strokeStyle = "rgba(30,30,34,0.25)"; g.lineWidth = 1.5;   // patched cracks
        for (let i = 0; i < 6; i++) { g.beginPath(); let x = Math.random() * w, y = Math.random() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
    });
    const walkTex = def.paving === "stone" ? stoneTex(128, 32, 32, "#E2D7C1", "#BFB29A", ["#E8DDC8", "#DDD1BA", "#E5D9C2", "#D8CCB4"]) : canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = "#c9c4ba"; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? "#d2cdc3" : "#bfbab0"; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
        g.fillStyle = "#a9a49a"; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h);
    });
    own.push(asphaltTex, walkTex);
    const asphaltMat = new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.93, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const walkMat = new THREE.MeshStandardMaterial({ map: walkTex, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const markMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    own.push(asphaltMat, walkMat, markMat);

    // ── blocks: buildings along every face, solid behind a ring of colliders ──
    const counters = {};
    for (const b of PL.BLOCKS) {
        const lot = blockPoly(b);
        B.gappy = false;
        if (b.solid) {
            const step = 2.1, rad = 1.25;
            // an empty lot's street side stays OPEN (its driveway: Lulu drives out of it — ci/hometown); its back and sides stay solid
            const lots = [];
            for (const [face, kind] of Object.entries(b.faces)) {
                const use = def.uses && def.uses[kind];
                if (use && use.lot) { const fr = railSplit(faceFrame(lot, face), def.rail)[0]; lots.push(lotSpotOf(fr, fr.len / 2 + (use.u || 0), Object.assign({ dims: use.dims }, use))); }
                // (features/shops' car lot is open too: the ✋, the camera and the watchdog all took her for standing on it, and an invisible
                //  wall behind the price boards kept her off)
                const row = use && (use.with || []).filter(w => w.tag);
                if (row && row.length) { const us = row.map(w => w.u), a = Math.min(...us), z = Math.max(...us), D = row[0].dims, fr = railSplit(faceFrame(lot, face), def.rail)[0]; lots.push(lotSpotOf(fr, fr.len / 2 + (a + z) / 2, { dims: { w: z - a + D.w, d: D.d } })); }
            }
            for (const c of clearingsOf(def, b.key)) lots.push(lotSpotOf(railSplit(faceFrame(lot, c.face), def.rail)[0], railSplit(faceFrame(lot, c.face), def.rail)[0].len / 2 + (c.u || 0), { dims: c }));
            B.gappy = lots.length > 0;          // (she can walk in over the lot: the buildings themselves are solid there — wallsOf)
            if (B.gappy) (T.yards || (T.yards = [])).push(b);          // (…and what's between them is ground: ctx.town.yardAt)
            const open = (x, z) => lots.some(sp => { const dx = x - sp.lotX, dz = z - sp.lotZ; return Math.abs(dx * sp.ux + dz * sp.uz) < sp.w / 2 + 0.3 && -(dx * sp.nx + dz * sp.nz) < 8; });
            const ring = (x, z, r, k) => { if (!lots.length || !open(x, z)) col(x, z, r, k); };
            if (!b.quad) {
                const c = blockPoly(b, 1.4), x0 = c[0][0], x1 = c[1][0], z0 = c[0][1], z1 = c[2][1];
                for (let x = x0; x <= x1 + 0.01; x += step) { ring(x, z0, rad, "house"); ring(x, z1, rad, "house"); }
                for (let z = z0 + step; z < z1; z += step) { ring(x0, z, rad, "house"); ring(x1, z, rad, "house"); }
            } else {
                const c = blockPoly(b, 1.4);
                for (let i = 0; i < 4; i++) {
                    const a = c[i], e = c[(i + 1) % 4], L = Math.hypot(e[0] - a[0], e[1] - a[1]);
                    for (let u = 0; u < L; u += step) ring(a[0] + (e[0] - a[0]) * u / L, a[1] + (e[1] - a[1]) * u / L, rad, "house");
                }
            }
        }
        if (b.whole && wholeBlock(B, b, lot)) continue;
        for (const [face, kind] of Object.entries(b.faces)) {
            yield "face";
            const clear = clearingsOf(def, b.key).filter(c => c.face === face); let part = 0;
            for (const fr of railSplit(faceFrame(lot, face), def.rail)) yield* placeFace(B, kind, fr, counters, part++ ? null : clear);
        }
        yield "blocks@293";
    }
    for (const sp of PL.STRIPS) { yield* buildStrip(B, sp, counters); yield "strip"; }
    // (a town's own named spots on a sidewalk, as data — def.spots[name] = { street, along, d, bench? }: its people stand there)
    for (const [name, sd] of Object.entries(def.spots || {})) {
        const st = street(sd.street);
        if (!st) continue;
        const p = streetPoint(st, sd.along, sd.d, {}), sg = sd.d < 0 ? -1 : 1, nx = -sg * st.rx, nz = -sg * st.rz;
        T.spots[name] = { x: p.x, z: p.z, ux: st.ux, uz: st.uz, nx, nz, rot: Math.atan2(nx, nz), bench: !!sd.bench };
    }

    // ── street furniture: parked cars, lamps ─────────────────────────────
    const chair = def.chair && street(def.chair.street);
    if (def.noPark && def.noPark.length) T.noPark = [...(T.noPark || []), ...def.noPark];          // (a kerb the town keeps clear: { x, z, r }, town-local)
    const parkSkip = 1 - (def.parkRate != null ? def.parkRate : 0.58);
    function lampAt(x, z, rot) {
        const lm = mergeLamps && staticOf("town_lamp");
        if (lm) mergeLamps.add(lm, mtx(x, z, rot, 1, 0), null, { noShadow: true, at: [1, 1], fkey: "town_lamp" });
        else place("town_lamp", x, z, rot, null, { noShadow: true });
        col(x, z, 0.22, "pole");
        const fx = Math.sin(rot), fz = Math.cos(rot);
        T.lamps.push({ x: x + fx * 2.0, y: 6.2, z: z + fz * 2.0, gx: x + fx * 3.6, gz: z + fz * 3.6 });
    }
    for (const st of PL.STREETS) {
        const lanesPark = [];
        if (st.parkLane) lanesPark.push(st.park);
        if (st.boulevard) lanesPark.push(st.svcPark);
        for (let k = 0; k < st.cross.length - 1; k++) {
            yield "parked";
            const n0 = st.cross[k].node, n1 = st.cross[k + 1].node;
            for (const side of [-1, 1]) for (const pd of lanesPark) {
                const u0 = cutAt(st, n0, -1, side * pd, otherAt(n0, st.id).outer + 8.4), u1 = cutAt(st, n1, 1, side * pd, otherAt(n1, st.id).outer + 8.4);
                if (u1 - u0 < 6) continue;
                for (let u = u0, nCar = 0; u < u1; u += 6.6) {
                    if (++nCar % 5 === 0) yield "parked";
                    if (clearAt(st, u, side)) continue;
                    if (chair === st && side === def.chair.side && Math.abs(u - def.chair.along) < 4) {
                        // THE one free spot in town… and a lawn chair is saving it
                        const c = streetPoint(st, u, side * pd, {}), w = streetPoint(st, u + 1.6, side * (pd + 2.6), {});
                        place("town_chair", c.x, c.z, st.h + Math.PI / 2, null, { scale: 1.15 });
                        col(c.x, c.z, 0.45, "chair");
                        T.spots.chair = { x: w.x, z: w.z, cx: c.x, cz: c.z, rot: st.h - side * Math.PI / 2, street: st.id, along: u };
                        continue;
                    }
                    if (R() < parkSkip) continue;
                    const p = streetPoint(st, u, side * pd, {});
                    if (T.noPark && T.noPark.some(n => Math.hypot(p.x - n.x, p.z - n.z) < n.r)) continue;     // (an empty lot's kerb)
                    const rot = st.h + (side > 0 ? 0 : Math.PI) + (R() - 0.5) * 0.05;
                    parkedCar(p.x, p.z, rot);
                    T.parked.push({ x: p.x, z: p.z, rot });
                }
            }
            const u0 = st.cross[k].a + 14, u1 = st.cross[k + 1].a - 14;
            if (u1 - u0 < 6) continue;
            const side = (st.id + k) % 2 ? 1 : -1;      // a lamp at mid-block, alternating sides
            const M0 = (u0 + u1) / 2 + 6, free = u => { const p = streetPoint(st, u, side * (st.walk - 0.4), {}); return u > u0 && u < u1 && !(T.entries || []).some(e => Math.hypot(e.x - p.x, e.z - p.z) < 3.6); };
            // (never in the middle of a front door: the shul's on County Line Rd had one)
            const mid = free(M0) ? M0 : [-4, 4, -6, 6, -8, 8].map(k => M0 + k).find(free) || M0, lp = streetPoint(st, mid, side * (st.walk - 0.4), {}), lc = streetPoint(st, mid, 0, {});
            lampAt(lp.x, lp.z, Math.atan2(lc.x - lp.x, lc.z - lp.z));
            // (a town with `lampGap` — Jerusalem, Tel Aviv: long blocks that went pitch dark between two corners — has one every so many m)
            if (def.lampGap && !st.data.dark) for (const dir of [-1, 1]) for (let j = 1, u = mid + dir * def.lampGap; u > u0 - 2 && u < u1 + 2; j++, u += dir * def.lampGap) {
                const sd = j % 2 ? -side : side, p = streetPoint(st, u, sd * (st.walk - 0.4), {}), q = streetPoint(st, u, 0, {});
                if (clearAt(st, u, sd) || colliders.some(c => Math.hypot(c.x - p.x, c.z - p.z) < (c.r || 0.3) + 1.2)) continue;
                lampAt(p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z));
            }
        }
        yield "street furniture@338";
    }
    // stop signs (white STOP from the atlas), street blades (+ ONE WAY arrows) + a lamp at each corner
    const stopUV = atlas.sign({ key: "STOP", w: 256, h: 256, draw: (g, w, h) => {
        g.fillStyle = "#FFFFFF"; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = `800 ${h * 0.34}px Arial, sans-serif`; g.fillText("STOP", w / 2, h / 2 + 4, w * 0.86);
    } });
    for (const s of T.stops) {
        const st = PL.STREETS[s.street];
        const p = streetPoint(st, s.along - s.dir * 1.2, s.dir * (st.outer + 1.0), {});
        const face = st.h + (s.dir > 0 ? Math.PI : 0);     // faces the approaching driver
        place("town_stop", p.x, p.z, face, null, { noShadow: true });
        col(p.x, p.z, 0.14, "sign");
        const a = anchorAt("town_stop", p.x, p.z, face);
        if (a) atlas.quad(stopUV, a.x + Math.sin(face) * 0.035, a.y, a.z + Math.cos(face) * 0.035, face, 0.62, 0.62);
        s.x = p.x; s.z = p.z;
    }
    let oneWayCells = null;     // (made on first use: a town without one-ways keeps its atlas as it was)
    const oneWayUV = () => oneWayCells || (oneWayCells = [1, -1].map(pointing => atlas.sign({ key: "ONEWAY" + pointing, w: 512, h: 160, draw: (g, w, h) => {
        g.fillStyle = "#111111"; g.fillRect(4, 4, w - 8, h - 8);
        g.fillStyle = "#FFFFFF"; g.save(); g.translate(w / 2, h / 2); g.scale(pointing, 1);
        g.beginPath(); g.moveTo(-w * 0.44, -h * 0.17); g.lineTo(w * 0.2, -h * 0.17); g.lineTo(w * 0.2, -h * 0.36); g.lineTo(w * 0.45, 0); g.lineTo(w * 0.2, h * 0.36); g.lineTo(w * 0.2, h * 0.17); g.lineTo(-w * 0.44, h * 0.17); g.closePath(); g.fill();
        g.restore();
        g.fillStyle = "#111111"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${h * 0.26}px Arial, sans-serif`;
        g.fillText(S.oneWay || "ONE WAY", w / 2 - pointing * w * 0.07, h / 2 + 2);
    } })));
    for (const n of PL.NODES) {
        if (n.circle) continue;
        const A = PL.STREETS[n.ns], Bs = PL.STREETS[n.ew];
        // the corner between +A and +B (Lakewood: the NE corner, 7.4 m out each way)
        const sn = Math.abs(A.ux * Bs.uz - A.uz * Bs.ux) || 1;
        const x = n.x + Bs.ux * (A.outer + 1.8) / sn + A.ux * (Bs.outer + 1.8) / sn, z = n.z + Bs.uz * (A.outer + 1.8) / sn + A.uz * (Bs.outer + 1.8) / sn;
        poleAt(merge, x, z, 3.4);
        col(x, z, 0.12, "sign");
        const BL = def.blade;          // (a town's own street plaques: two lines each — Jerusalem's Hebrew over English)
        if (BL) {
            for (const [st, y, yaw] of [[A, 2.85, A.h + Math.PI / 2], [Bs, 3.45, Bs.h - Math.PI / 2]])
                sign({ lines: st.data.blade || [st.name], bg: BL.bg, fg: BL.fg, border: BL.border, w: 512, h: 160, radius: 10 }, x, y, z, yaw, 1.6, 0.5, true);
        } else {
        sign({ lines: [A.name], bg: "#1E6B3C", fg: "#FFFFFF", w: 512, h: 96, radius: 8 }, x, 3.2, z, A.h + Math.PI / 2, 1.7, 0.32, true);
        sign({ lines: [Bs.name], bg: "#1E6B3C", fg: "#FFFFFF", w: 512, h: 96, radius: 8 }, x, 3.55, z, Bs.h - Math.PI / 2, 1.7, 0.32, true);
        }
        // a ONE WAY arrow under the blade of a one-way street (one cell per face, so it points the right way from both sides)
        for (const [st, y] of [[A, 2.72], [Bs, 2.42]]) {
            if (!st.oneway) continue;
            const yaw = st.h + Math.PI / 2;     // the plate's +x runs along -u… so the arrow drawn pointing "−x" points along +u
            atlas.quad(oneWayUV()[st.oneway > 0 ? 1 : 0], x + Math.sin(yaw) * 0.03, y, z + Math.cos(yaw) * 0.03, yaw, 1.05, 0.33);
            atlas.quad(oneWayUV()[st.oneway > 0 ? 0 : 1], x - Math.sin(yaw) * 0.03, y, z - Math.cos(yaw) * 0.03, yaw + Math.PI, 1.05, 0.33);
        }
        let lx = n.x - Bs.ux * (A.outer + 2) / sn - A.ux * (Bs.outer + 2) / sn, lz = n.z - Bs.uz * (A.outer + 2) / sn - A.uz * (Bs.outer + 2) / sn;
        // (a corner building's door right there: a few steps along, away from the crossing)
        for (let k = 0; k < 3 && (T.entries || []).some(e => Math.hypot(e.x - lx, e.z - lz) < 3); k++) { lx -= A.ux * 1.6; lz -= A.uz * 1.6; }
        lampAt(lx, lz, Math.atan2(n.x - lx, n.z - lz));
        yield "street furniture@383";
    }

    // ── the traffic circle: the island, its statue, YIELD — lol ───────────
    if (PL.circle) {
        const C = PL.circle, cx = C.x, cz = C.z;
        place("town_circle", cx, cz, 0);
        col(cx, cz, C.r, "island");
        if (C.statue) {
            const tint = C.statueTint;
            place(C.statue, cx, cz, Math.PI / 4, { Paint: tint, Glass: tint, GlassTint: tint, CarSeat: tint, CarSeatB: tint, DarkTrim: tint, Tire: tint, Rim: tint, Headlight: tint, Taillight: tint }, { y: 2.03, scale: 1.15 });
        }
        if (S.plaque) sign({ lines: S.plaque, bg: "#5D4A2A", fg: "#F3E1A0", w: 512, h: 220 }, cx, 1.2, cz - 2.88, Math.PI, 1.35, 0.58);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ax = cx + dx * 17 + dz * 7, az = cz + dz * 17 - dx * 7, face = Math.atan2(dx, dz);
            poleAt(merge, ax, az, 2.2);
            col(ax, az, 0.12, "sign");
            sign({ key: "yield", w: 256, h: 256, draw: (g, w, h) => {
                g.fillStyle = "#C62828"; g.beginPath(); g.moveTo(w / 2, h - 8); g.lineTo(8, 14); g.lineTo(w - 8, 14); g.closePath(); g.fill();
                g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(w / 2, h - 52); g.lineTo(46, 38); g.lineTo(w - 46, 38); g.closePath(); g.fill();
                g.fillStyle = "#C62828"; g.textAlign = "center"; g.font = `800 ${h * 0.15}px Arial, sans-serif`; g.fillText((S.yield || ["YIELD"])[0], w / 2, h * 0.36);
                g.font = `700 ${h * 0.13}px Arial, sans-serif`; g.fillText((S.yield || [])[1] || "", w / 2, h * 0.53);
            } }, ax, 2.55, az, face, 1.0, 1.0);
        }
    }

    // ── jams, the band bus, billboards, the welcome sign, signs, woods, water ──
    for (const j of def.jams || []) {
        const st = street(j.street);
        if (!st) continue;
        const jam = [];
        for (let u = j.from; u < j.to; u += j.gap || 6.2) {
            if (st.cross.some(c => Math.abs(c.a - u) < 9)) continue;      // the cross streets stay (barely) open
            const p = streetPoint(st, u, j.d, {});
            const rot = st.h + (j.d > 0 ? 0 : Math.PI) + (R() - 0.5) * 0.12;
            parkedCar(p.x, p.z, rot);
            jam.push({ x: p.x, z: p.z });
        }
        if (j.kind && jam.length) T.spots[j.kind] = Object.assign({}, jam[Math.floor(jam.length / 2)], { street: st.id, d: j.d });
        else T.jam.push(...jam);
    }
    if (T.jam.length && !T.spots.jam) T.spots.jam = T.jam[0];
    if (def.bandBus && models[def.bandBus.model]) {
        const Bb = def.bandBus, st = street(Bb.street), p = streetPoint(st, Bb.along, Bb.d, {});
        place(Bb.model, p.x, p.z, st.h + (Bb.dir < 0 ? Math.PI : 0), Bb.colors);
        for (const o of [-3.6, -1.2, 1.2, 3.6]) { const q = streetPoint(st, Bb.along + o, Bb.d, {}); col(q.x, q.z, 1.3, "car"); }
        if (Bb.lines) {
            // the sign hangs on the bus's street side, facing the traffic going by
            const sd = Bb.d < 0 ? -1 : 1, s2 = streetPoint(st, Bb.along, Bb.d - sd * 1.3, {});
            sign({ lines: Bb.lines, bg: Bb.bg || "#4A148C", fg: Bb.fg || ["#FFD54F", "#F3E5F5"], w: 1024, h: 200 }, s2.x, 1.9, s2.z, st.h + sd * Math.PI / 2, 6.4, 1.2);
        }
        T.spots.band = { x: p.x, z: p.z };
    }
    for (const bb of def.billboards || []) {
        place("town_billboard", bb.x, bb.z, bb.rot);
        col(bb.x + Math.cos(bb.rot) * 3, bb.z - Math.sin(bb.rot) * 3, 0.3, "sign"); col(bb.x - Math.cos(bb.rot) * 3, bb.z + Math.sin(bb.rot) * 3, 0.3, "sign");
        const a = anchorAt("town_billboard", bb.x, bb.z, bb.rot);
        if (a) sign({ lines: bb.lines, bg: "#FFF8E1", fg: ["#1A237E", "#C62828", "#37474F"], w: 1024, h: 480, radius: 6 }, a.x + Math.sin(bb.rot) * 0.03, a.y, a.z + Math.cos(bb.rot) * 0.03, bb.rot, 9.6, 4.3);
    }
    if (def.welcome) {
        const w = def.welcome, p = pt(w.street, w.along, w.d);
        place("town_welcome", p.x, p.z, w.rot);
        for (const o of [-2.6, 0, 2.6]) col(p.x + Math.cos(w.rot) * o, p.z - Math.sin(w.rot) * o, 0.8, "sign");
        const a = anchorAt("town_welcome", p.x, p.z, w.rot);
        if (a) sign({ lines: w.lines, bg: "#1F5E3B", fg: ["#FFFFFF", "#FFE082", "#C8E6C9"], w: 1024, h: 440, radius: 12, border: "#E8D9A8" }, a.x + Math.sin(w.rot) * 0.02, a.y, a.z + Math.cos(w.rot) * 0.02, w.rot, 5.1, 2.15);
        T.spots.welcome = { x: p.x, z: p.z, rot: w.rot };
    }
    const aspUV = () => atlas.sign({ key: "ASP", w: 360, h: 300, draw: (g, w, h) => {
        // the broom-P: no parking during street cleaning
        g.fillStyle = "#FFFFFF"; g.fillRect(3, 3, w - 6, h - 6);
        g.strokeStyle = "#C62828"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
        g.fillStyle = "#C62828"; g.font = `800 ${h * 0.46}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("P", w * 0.27, h * 0.36);
        g.strokeStyle = "#C62828"; g.lineWidth = 9; g.beginPath(); g.moveTo(w * 0.08, h * 0.64); g.lineTo(w * 0.46, h * 0.08); g.stroke();
        g.fillStyle = "#6D4C41"; g.save(); g.translate(w * 0.43, h * 0.13); g.rotate(-0.98); g.fillRect(-4, -16, 30, 32); g.restore();
        g.fillStyle = "#111111"; g.textAlign = "left"; g.font = `700 ${h * 0.12}px Arial, sans-serif`;
        const L = S.asp || ["8:30–10 AM", "TUES & FRI", "(Yes, You.)"];
        g.fillText(L[0], w * 0.52, h * 0.2, w * 0.45); g.fillText(L[1], w * 0.52, h * 0.38, w * 0.45);
        g.fillStyle = "#C62828"; g.font = `italic 700 ${h * 0.11}px Arial, sans-serif`; g.textAlign = "center"; g.fillText(L[2] || "", w / 2, h * 0.82, w * 0.9);
    } });
    for (const sg of def.signs || []) {
        const p = pt(sg.street, sg.along, sg.d);
        if (!p) continue;
        if (sg.kind === "green") {
            const w = sg.w || 2.6;
            poleAt(merge, p.x - Math.cos(sg.rot) * w * 0.32, p.z + Math.sin(sg.rot) * w * 0.32, 2.3);
            poleAt(merge, p.x + Math.cos(sg.rot) * w * 0.32, p.z - Math.sin(sg.rot) * w * 0.32, 2.3);
            col(p.x, p.z, 0.3, "sign");
            sign({ lines: sg.lines, bg: "#1F7A46", fg: "#FFFFFF", w: 768, h: 300, border: "#FFFFFF" }, p.x, 2.65, p.z, sg.rot, w, w * 0.39, true);
        } else if (sg.kind === "asp") {
            poleAt(merge, p.x, p.z, 2.6);
            col(p.x, p.z, 0.1, "sign");
            atlas.quad(aspUV(), p.x + Math.sin(sg.rot) * 0.03, 2.3, p.z + Math.cos(sg.rot) * 0.03, sg.rot, 0.6, 0.5);
            atlas.quad(aspUV(), p.x - Math.sin(sg.rot) * 0.03, 2.3, p.z - Math.cos(sg.rot) * 0.03, sg.rot + Math.PI, 0.6, 0.5);
        } else {
            poleAt(merge, p.x, p.z, 1.9 + sg.h * 0.5);
            col(p.x, p.z, 0.12, "sign");
            sign({ lines: sg.lines, bg: sg.bg, fg: sg.fg, border: sg.border, w: Math.round(sg.w * 360), h: Math.round(sg.h * 360) },
                p.x + Math.sin(sg.rot) * 0.04, 2.0 + sg.h * 0.5, p.z + Math.cos(sg.rot) * 0.04, sg.rot, sg.w, sg.h, true);
        }
    }
    for (const [x0, z0, x1, z1, gap] of def.woods || []) {
        const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.floor(len / gap));
        let nx = -(z1 - z0) / len, nz = (x1 - x0) / len;
        // the second row goes AWAY from the streets (a line's normal depends on which way it was drawn)
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
        if (streetGap(mx + nx * 5, mz + nz * 5) < streetGap(mx - nx * 5, mz - nz * 5)) { nx = -nx; nz = -nz; }
        for (let k = 0; k <= n; k++) {
            const t = k / n;
            for (const off of k % 3 ? [0] : [0, 6]) {
                const x = x0 + (x1 - x0) * t + nx * off + (R() - 0.5) * 2, z = z0 + (z1 - z0) * t + nz * off + (R() - 0.5) * 2;
                const key = R() < 0.55 ? "treePine" : "treeRound", rot = R() * 6.28, tint = { Leaves: leaf(R), PineLeaves: R() < 0.5 ? "#2F8F46" : "#3C7D4A" }, scale = 1.1 + R() * 0.5;
                // (a GLADE — def.glades: room for something among the trees, features/bunker — : its dice thrown, the tree left out, so nothing else in the town moves)
                if ((def.glades || []).concat(def.noTrees || []).some(g => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1)) continue;
                place(key, x, z, rot, tint, { scale, noShadow: true });
                if (off === 0) col(x, z, 1.4, "tree");
            }
        }
        yield "jams, the band bus, bill@497";
    }
    for (const g of def.glades || []) if (g.spot) T.spots[g.spot] = { x: g.x, z: g.z, nx: g.nx, nz: g.nz, ux: -g.nz, uz: g.nx, rot: Math.atan2(g.nx, g.nz) };
    for (const W of def.water || []) {
        const { x0, x1, z0, z1 } = W;
        const waterTex = canvasTex(256, 256, (g, w, h) => {
            g.fillStyle = "#4B9CC4"; g.fillRect(0, 0, w, h);
            g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 2;
            for (let i = 0; i < 40; i++) { const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 20, y); g.stroke(); }
        });
        waterTex.repeat.set((x1 - x0) / 18, (z1 - z0) / 18);
        const wm = new THREE.MeshStandardMaterial({ map: waterTex, roughness: 0.15, metalness: 0.1 });
        // (left out under a street that runs through it — the tunnels: road and river lie a centimetre apart there, and the river flickered over the roadway)
        let parts = [[x0, z0, x1, z1]];
        for (const st of def.streets || []) {
            if (st.axis === "ns" && st.c > x0 + 12 && st.c < x1 - 12 && st.a0 < z1 && st.a1 > z0) parts = parts.flatMap(q => (st.c > q[0] && st.c < q[2] ? [[q[0], q[1], st.c - 16, q[3]], [st.c + 8, q[1], q[2], q[3]]] : [q]));
            if (st.axis === "ew" && st.c > z0 + 12 && st.c < z1 - 12 && st.a0 < x1 && st.a1 > x0) parts = parts.flatMap(q => (st.c > q[1] && st.c < q[3] ? [[q[0], q[1], q[2], st.c - 12], [q[0], st.c + 12, q[2], q[3]]] : [q]));
        }
        const whole = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2 + 4, 0.02, (z0 + z1) / 2);
        const wg = parts.length > 1 ? mergeGeometries(parts.map(q => {
            const g = new THREE.PlaneGeometry(q[2] - q[0], q[3] - q[1]), uv = g.attributes.uv, U = i => ((uv.getX(i) ? q[2] : q[0]) - x0) / (x1 - x0), V = i => (z1 - (uv.getY(i) ? q[1] : q[3])) / (z1 - z0);
            for (let i = 0; i < 4; i++) uv.setXY(i, U(i), V(i));
            g.rotateX(-Math.PI / 2); g.translate((q[0] + q[2]) / 2 + 4, 0.02, (q[1] + q[3]) / 2); return g;
        })) : whole;
        own.push(waterTex, wm, wg); if (whole !== wg) own.push(whole);
        const water = new THREE.Mesh(wg, wm); water.userData.river = { street: wg, sky: whole };      // (from the air the tunnels are gone and the river is whole: index.js › above)
        wg.parameters = whole.parameters;
        water.receiveShadow = true; water.matrixAutoUpdate = false;
        root.add(water);
        (T.waters || (T.waters = [])).push(water);
        const sg = new THREE.PlaneGeometry(10, z1 - z0); sg.rotateX(-Math.PI / 2); sg.translate(x0 + 1, 0.025, (z0 + z1) / 2);
        addColored(merge, sg, "#E3D3A6", x0, (z0 + z1) / 2, "flat");
        for (let z = z0 + 6; z < z1 - 4; z += 2.4) col(x0 + 4.2, z, 1.4, "lake");
        for (let k = 0; k < 16; k++) place("town_reeds", x0 + 3 + R() * 3, z0 + 10 + R() * (z1 - z0 - 20), R() * 6, null, { scale: 0.8 + R() * 0.6 });
        shoreOf(B, W);
        if (W.geese) T.spots.lake = { x: x0 - 1.5, z: (z0 + z1) / 2, z0: z0 + 20, z1: z1 - 30, x0 };
    }
    // the railway on its embankment, the skyline, the barricades (rail.js / landmarks.js)
    yield "jams, the band bus, bill@521";
    if (def.rail) yield* buildRail(B);
    yield* buildSkyline(B);
    yield "jams, the band bus, bill@524";
    buildBarricades(B);

    yield "barricades";
    // ── coins (a few trails to make the detour pay) ──────────────────────
    for (const ct of def.coins || []) {
        const st = street(ct.street);
        if (!st) continue;
        for (let k = 0; k < ct.n; k++) {
            const u = ct.from + k * 6, p = streetPoint(st, u, ct.d, {});
            T.coins.push({ x: wx(p.x, p.z), z: wz(p.x, p.z), s: st.base + u, d: ct.d, taken: false, value: 1 });
        }
    }
    if (PL.circle) for (let k = 0; k < 10; k++) {    // a ring of risky coins round the island (nobody yields)
        const a = k / 10 * Math.PI * 2;
        const cx = PL.circle.x + Math.cos(a) * PL.circle.ring, cz = PL.circle.z + Math.sin(a) * PL.circle.ring;
        T.coins.push({ x: wx(cx, cz), z: wz(cx, cz), s: 0, d: 0, taken: false, value: 2 });
    }

    // ── ground meshes (after the landmarks added their pieces) ───────────
    const ag = quadsGeo(asphalt, def.paving === "stone" ? 3 : 9);
    const asphaltMesh = new THREE.Mesh(circleGeo ? mergeTwo(ag, uvPlanar(circleGeo, 9)) : ag, asphaltMat);
    yield "asphalt";
    const walkMesh = new THREE.Mesh(quadsGeo(walks, 3), walkMat);
    yield "walks";
    const markMesh = new THREE.Mesh(quadsGeo(marks, 0, true), markMat);
    yield "marks";
    for (const m of [asphaltMesh, walkMesh, markMesh]) { m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); own.push(m.geometry); }
    watch(walkMesh, markMesh);
    T.ground = [asphaltMesh, walkMesh, markMesh];       // (index.js hides a standing town's ground when it's far / behind another town)

    // ── bake ─────────────────────────────────────────────────────────────
    yield "bake@550";
    const merged = [];
    yield* merge.buildSteps(mats, merged);
    yield* mergeFar.buildSteps(mats, merged);
    if (mergeLamps) { const n = merged.length; yield* mergeLamps.buildSteps(mats, merged); for (let i = n; i < merged.length; i++) merged[i].userData.cell = null; }     // (no cell: never culled by a block)
    for (const m of merged) { root.add(m); own.push(m.geometry); if (m.isInstancedMesh) own.push(m); }     // (🚪 a door mesh frees its instance buffers too)
    T.doors = merge.doorList.concat(mergeFar.doorList);        // (🚪 features/town/doors.js opens + closes them)
    merge.doorList = []; mergeFar.doorList = [];
    yield "merged";
    const signMesh = yield* atlas.meshSteps();
    yield "atlas";
    root.add(signMesh);
    T.ground.push(signMesh); watch(signMesh);        // (a town's every sign is one mesh: those in the picture)
    // (packed to a quarter of its memory by a worker, usually before the town is first drawn — core/packtex.js; the sheet is
    //  finished here, nobody draws on it again)
    const sheet = T.sheet = packSheet(signMesh.material, ctx.renderer);
    own.push(signMesh.geometry, signMesh.material, sheet);
    T.tris = merge.tris + mergeFar.tris + (mergeLamps ? mergeLamps.tris : 0);
    T.merged = merged.length;
    T.clusters = merged; watch(...merged);        // (small pieces far off: detail.js)

    // coins: one instanced mesh (world space)
    // (the road's coin — core/coin.js: a struck face, a milled edge, a glint; the geometry is shared, never disposed here)
    T.coinMesh = cullCopies(new THREE.InstancedMesh(coinGeometry(), worldMaterials().coin, Math.max(1, T.coins.length)), { pad: 0.3 });
    T.coinMesh.castShadow = true;
    T.coinMesh.frustumCulled = false;
    own.push(T.coinMesh);

    // night: lamp halos + pools of light (2 draw calls, hidden by day)
    const glowTex = canvasTex(64, 64, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        // (it runs out gently: with a straight ramp to the rim, HIGH — which draws in linear light — made every lamp's halo a ball with an edge)
        for (const [at, a] of [[0, 1], [0.3, 0.45], [0.6, 0.2], [0.8, 0.055], [0.92, 0.01], [1, 0]]) gr.addColorStop(at, `rgba(255,255,255,${a})`);
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, false);
    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute("position", new THREE.Float32BufferAttribute(T.lamps.flatMap(l => [l.x, l.y - 0.1, l.z]), 3));
    const haloMat = new THREE.PointsMaterial({ map: glowTex, size: 3.2, sizeAttenuation: true, color: "#ffd99a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    T.halos = new THREE.Points(haloGeo, haloMat);
    T.halos.matrixAutoUpdate = false;
    T.halos.visible = false;
    root.add(T.halos);
    yield "halos";
    const poolGeo = new THREE.PlaneGeometry(1, 1); poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshBasicMaterial({ map: glowTex, color: "#ffbe7a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    T.pools = new THREE.InstancedMesh(poolGeo, poolMat, Math.max(1, T.lamps.length));
    T.lamps.forEach((l, k) => T.pools.setMatrixAt(k, new THREE.Matrix4().compose(_p.set(l.gx, 0.07, l.gz), _q.identity(), _s.set(15, 1, 15))));
    T.pools.visible = false;
    root.add(T.pools);
    own.push(glowTex, haloGeo, haloMat, poolGeo, poolMat, T.pools);
    // … and what falls out of the lit shop windows onto the pavement (spill.js: one draw a town, hidden by day)
    const spill = new Patches();
    for (const f of T.litFronts) spill.front(f);
    T.spill = spill.build(root);
    if (T.spill) own.push(T.spill.geometry, T.spill.material);

    yield "posts";
    // ── colliders: a coarse grid so a lookup only returns what's near ─────
    yield "pools";
    const CELL = 24, grid = new Map();
    const index = c => {
        const m = c.r + 10;
        for (let gx = Math.floor((c.x - m) / CELL); gx <= Math.floor((c.x + m) / CELL); gx++)
            for (let gz = Math.floor((c.z - m) / CELL); gz <= Math.floor((c.z + m) / CELL); gz++) {
                const k = gx * 100000 + gz;
                let l = grid.get(k); if (!l) grid.set(k, l = []);
                l.push(c);
            }
    };
    for (const c of colliders) index(c);
    T.indexCollider = index;      // (a collider added AFTER the build — the game spots' cabinet — joins the grid here)
    const EMPTY = [];
    T.near = (x, z) => grid.get(Math.floor(x / CELL) * 100000 + Math.floor(z / CELL)) || EMPTY;
    yield* T.posts.ready((x, z) => ({ x: wx(x, z), z: wz(x, z) }), (x, z) => T.near(x, z).some(c => !c.off && (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + 0.1) ** 2));
    /** Another feature's solid in this town (WORLD x/z, r): Lulu's house on its empty lot (ctx.town.addCollider). */
    T.addCollider = c => {
        colliders.push(c);
        const m = c.r + 10;
        for (let gx = Math.floor((c.x - m) / CELL); gx <= Math.floor((c.x + m) / CELL); gx++)
            for (let gz = Math.floor((c.z - m) / CELL); gz <= Math.floor((c.z + m) / CELL); gz++) {
                const k = gx * 100000 + gz;
                let l = grid.get(k); if (!l) grid.set(k, l = []);
                l.push(c);
            }
        return c;
    };

    T.dispose = () => {
        stopAhead(root);
        if (root.parent) root.parent.remove(root);
        for (const o of root.children.filter(c => c.userData.pkShape)) dropCarObject(o);      // (kerb cars she had bumped or stood by)
        if (T.coinMesh.parent) T.coinMesh.parent.remove(T.coinMesh);
        for (const o of own) { try { o.dispose(); } catch (e) { /* already gone */ } }
        own.length = 0;
    };
    return T;
}

const pickOf = (list, R) => list[Math.floor(R() * list.length)];
/** Stone paving (ci/jerusalem, def.paving "stone"): a running bond of bw × bh px blocks, each its own shade, joints between. */
function stoneTex(size, bw, bh, joint, edge, shades) {
    return canvasTex(size, size, (g, w, h) => {
        g.fillStyle = joint; g.fillRect(0, 0, w, h);
        let k = 0;
        for (let y = 0, r = 0; y < h; y += bh, r++) for (let x = -(r % 2) * bw / 2; x < w; x += bw) {
            g.fillStyle = shades[(k++ * 7 + r * 3) % shades.length]; g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
            g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(x + 1.5, y + 1.5, bw - 3, 2);
            g.fillStyle = edge; g.globalAlpha = 0.35; g.fillRect(x + 1.5, y + bh - 3.5, bw - 3, 2); g.globalAlpha = 1;
        }
        for (let i = 0; i < size * 6; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,0.07)" : "rgba(60,50,40,0.07)"; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    });
}
/** Distance (local) from a point to the nearest street centre line. */
function streetGap(x, z) {
    let best = 1e9;
    const c = {};
    for (const st of PL.STREETS) {
        streetCoords(st, x, z, c);
        const a = Math.max(st.a0, Math.min(st.a1, c.along));
        best = Math.min(best, Math.hypot(c.along - a, c.d));
    }
    return best;
}
// ── helpers ──────────────────────────────────────────────────────────────
function leaf(R) { const L = ["#6CC24A", "#E8A33D", "#D9572B", "#C8B43A", "#7FB24A", "#B8452F"]; return L[Math.floor(R() * L.length)]; }

/** A coloured geometry (BoxGeometry, PlaneGeometry…) into the merger's solid look. */
function addColored(merge, g, hex, x, z, look = "solid") {
    const c = new THREE.Color(hex), n = g.attributes.position.count;
    const C = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(C, 3));
    g.deleteAttribute("uv");
    if (!g.index) { const idx = []; for (let i = 0; i < n; i++) idx.push(i); g.setIndex(idx); }
    merge.addGeometry(g, look, x, z);
}
function poleAt(merge, x, z, h) {
    const g = new THREE.CylinderGeometry(0.05, 0.05, h, 6);
    g.translate(x, h / 2, z);
    addColored(merge, g, "#9AA3AB", x, z, "flat");
}
function laneLine(list, st, u0, u1, d, w, color, strip) {
    strip(list, st, u0, u1, d - w / 2, d + w / 2, 0.036, color);
}
/** Flat quads → one geometry (planar UVs every `uvScale` m, or vertex colours). A quad is an axis-aligned
 *  {x0, z0, x1, z1} or any 4 corners {pts: [[x, z] ×4]} (a diagonal street's pieces). */
function quadsGeo(list, uvScale, colors = false) {
    const n = list.length;
    const P = new Float32Array(n * 12), N = new Float32Array(n * 12), U = new Float32Array(n * 8), C = colors ? new Float32Array(n * 12) : null, I = [];
    const c = new THREE.Color();
    list.forEach((q, k) => {
        let v = q.pts || [[q.x0, q.z0], [q.x0, q.z1], [q.x1, q.z1], [q.x1, q.z0]];
        if (q.pts) {
            // wind them so the face points up (the order the axis-aligned quads use)
            const [a, b, d] = [v[0], v[1], v[2]];
            if ((b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]) < 0) v = [v[0], v[3], v[2], v[1]];
        }
        v.forEach(([x, z], i) => {
            P.set([x, q.y, z], k * 12 + i * 3);
            N.set([0, 1, 0], k * 12 + i * 3);
            if (uvScale) U.set([x / uvScale, z / uvScale], k * 8 + i * 2);
            if (C) { c.set(q.color); C.set([c.r, c.g, c.b], k * 12 + i * 3); }
        });
        I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    if (C) g.setAttribute("color", new THREE.BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeBoundingSphere();
    return g;
}
function uvPlanar(g, scale) {
    const p = g.attributes.position, U = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { U[i * 2] = p.getX(i) / scale; U[i * 2 + 1] = p.getZ(i) / scale; }
    g.setAttribute("uv", new THREE.BufferAttribute(U, 2));
    return g;
}
function mergeTwo(a, b) {
    // (both: position / normal / uv, indexed)
    const pa = a.attributes.position.count;
    const cat = (x, y, k) => { const o = new Float32Array(x.array.length + y.array.length); o.set(x.array); o.set(y.array, x.array.length); return new THREE.BufferAttribute(o, k); };
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", cat(a.attributes.position, b.attributes.position, 3));
    g.setAttribute("normal", cat(a.attributes.normal, b.attributes.normal, 3));
    g.setAttribute("uv", cat(a.attributes.uv, b.attributes.uv, 2));
    const ia = Array.from(a.index.array), ib = Array.from(b.index.array).map(i => i + pa);
    g.setIndex(ia.concat(ib));
    g.computeBoundingSphere();
    a.dispose(); b.dispose();
    return g;
}

/** A block face as a frame: origin at the face's start corner on the lot line, `u` along it, `n` out toward
 *  the street. (Corners counter-clockwise from SW: faces s · e · n · w; the side faces w / e leave the corners
 *  to the front / back rows.) */
function faceFrame(lot, face) {
    const inset = face === "w" || face === "e" ? 13 : 0;
    const i = "senw".indexOf(face), A = lot[i], Bc = lot[(i + 1) % 4];
    const L = Math.hypot(Bc[0] - A[0], Bc[1] - A[1]), ux = (Bc[0] - A[0]) / L, uz = (Bc[1] - A[1]) / L;
    const nx = uz, nz = -ux;
    return { ox: A[0] + ux * inset, oz: A[1] + uz * inset, ux, uz, nx, nz, len: L - inset * 2, rot: Math.atan2(nx, nz) };
}
/** A face the railway's embankment runs through becomes two faces, one each side of it. */
function railSplit(fr, rail) {
    if (!rail || Math.abs(fr.ux) < 0.3) return [fr];
    const uc = (rail.x - fr.ox) / fr.ux;
    if (uc <= 0 || uc >= fr.len) return [fr];
    const gh = rail.base / 2 + 3, out = [];
    if (uc - gh > 6) out.push(Object.assign({}, fr, { len: uc - gh }));
    if (fr.len - uc - gh > 6) out.push(Object.assign({}, fr, { ox: fr.ox + fr.ux * (uc + gh), oz: fr.oz + fr.uz * (uc + gh), len: fr.len - uc - gh }));
    return out;
}
/** What stands along a face of `len` metres: [{key, u (centre along the face), sign?, spot?}].
 *  A town can name its own landmark uses as DATA — def.uses[kind] = { key, fallback, dims {w, d, prot}, u (offset
 *  from the face's middle), sign [lines], signSize, signBg, signFg, spot (its T.spots name), tints, with [{key, u}] } —
 *  e.g. Lakewood's Bais Yaakov (a model features/community builds; town loads it with the town's models). */
function layoutFace(kind, len, R, def = null) {
    const out = [];
    if (def && def.dims) Object.assign(DIMS, def.dims);
    const use = def && def.uses && def.uses[kind];
    if (use && use.lot) {
        // an EMPTY lot among ordinary houses (`among`: the face's usual kind) — another feature draws what stands on it
        // (ci/hometown: Lulu's house on E 34th St). Its own key "lot": no model, no `homes` door, no parked cars at its kerb.
        const W = use.dims.w, u0 = len / 2 + (use.u || 0), sub = (a, b) => {
            if (b - a < 6) return;
            for (const o of layoutFace(use.among || "mwhomes", b - a, R, null)) out.push(Object.assign(o, { u: o.u + a }));
        };
        sub(0, u0 - W / 2 - 0.6);
        out.push({ key: "lot", u: u0, use: Object.assign({ dims: use.dims }, use) });
        sub(u0 + W / 2 + 0.6, len);
        return out;
    }
    if (use) {
        const key = models[use.key] ? use.key : use.fallback;
        if (key) out.push({ key, u: len / 2 + (use.u || 0), use: Object.assign({ dims: DIMS[key] }, use) });
        for (const w of use.with || []) {
            // (a `with` entry that names its own dims / sign / spot is a landmark too — features/places' court + impound
            //  share the precinct's face; a plain one is an ordinary building beside the landmark)
            if (w.dims || w.sign || w.spot) { const k2 = models[w.key] ? w.key : w.fallback; if (k2 && (DIMS[k2] || w.dims)) out.push({ key: k2, u: len / 2 + w.u, use: Object.assign({ dims: DIMS[k2] }, w) }); }
            else if (DIMS[w.key]) out.push({ key: w.key, u: len / 2 + w.u, list: w.list });     // (list: a storefront's sign list — features/shops' makolet sits in a row of Avenue J stores)
        }
        return out;
    }
    const fill = (keys, gapVan, gap = 0.8) => {
        let u = 0.5;
        while (u < len) {
            const key = keys[Math.floor(R() * keys.length)];
            const w = DIMS[key].w;
            if (u + w > len + 0.5) break;
            out.push({ key, u: u + w / 2 });
            u += w;
            if (gapVan && u + 4 < len && R() < 0.5) { out.push({ key: "van", u: u + 1.9 }); u += 3.8; }
            else u += gap;
        }
        // centre what fitted
        const used = out.length ? Math.max(...out.map(o => o.u + (o.key === "van" ? 1.9 : DIMS[o.key].w / 2))) : 0;
        const shift = (len - used) / 2;
        for (const o of out) o.u += shift;
    };
    const centred = list => {     // a fixed row of keys, centred on the face (as many as fit)
        let total = list.reduce((a, k) => a + DIMS[k].w + 0.6, -0.6);
        while (list.length > 1 && total > len) { const k = list.pop(); total -= DIMS[k].w + 0.6; }
        let u = (len - total) / 2;
        for (const key of list) { out.push({ key, u: u + DIMS[key].w / 2 }); u += DIMS[key].w + 0.6; }
    };
    // (a town's own face kinds, as data — ci/jerusalem: def.faceKinds[kind] = { fill: [keys], gap, list })
    const FK = def && def.faceKinds && def.faceKinds[kind];
    if (FK) { if (FK.fill && FK.fill.length) fill(FK.fill.slice(), false, FK.gap != null ? FK.gap : 0.4); if (FK.list) for (const o of out) if (o.key === "town_mw_store") o.list = FK.list; return out; }
    if (kind === "homes") fill(["town_duplex", "town_duplex", "town_townhouses"], true);
    else if (kind === "townhouses") fill(["town_townhouses"], true);
    else if (kind === "shops") fill(["town_shop"], false);
    else if (kind === "pizza") { out.push({ key: "town_shop", u: len / 2 - 13 }, { key: "town_pizza", u: len / 2 }, { key: "town_shop", u: len / 2 + 13 }); }
    else if (kind === "hall") { out.push({ key: "town_hall", u: len / 2 - 5 }, { key: "town_shop", u: len / 2 + 19 }); }
    else if (kind === "yeshiva") { out.push({ key: "town_yeshiva", u: len / 2 - 6 }, { key: "town_duplex", u: len / 2 + 19 }); }
    else if (kind === "construction" || kind === "construction2") { out.push({ key: "town_frame", u: len / 2 }); }
    else if (kind === "buses") { out.push({ key: "buses", u: len / 2 - 4 }); }
    // Midwood
    else if (kind === "mwhomes") fill(["town_mw_house", "town_mw_house", "town_mw_house", "town_mw_rowhouse"], false, 0.4);
    else if (kind === "rowhouses") fill(["town_mw_rowhouse"], false, 0.3);
    else if (kind === "shtiebel") { fill(["town_mw_house"], false, 0.4); for (const o of out) o.shtiebel = true; }
    else if (kind === "pkwy") fill(["town_mw_house", "town_mw_apts", "town_mw_house"], false, 1.6);
    else if (kind === "apts") fill(["town_mw_apts"], false, 0.8);
    else if (STORE_STYLE[kind]) { fill(["town_mw_store"], false, 0.2); for (const o of out) o.list = kind; }
    else if (kind === "mwpizza") centred(["town_mw_store", "town_pizza", "town_mw_store", "town_mw_store"]);
    else if (kind === "bakery") centred(["town_mw_bakery", "town_mw_store", "town_mw_store"]);
    else if (kind === "carsvc") centred(["town_mw_carbase", "town_mw_store", "town_mw_store"]);
    else if (kind === "shul") centred(["town_mw_house", "town_mw_shul", "town_mw_house"]);
    else if (kind === "school") centred(["town_yeshiva", "town_mw_house"]);
    for (const o of out) if (o.key === "town_mw_store" && !o.list) o.list = kind === "carsvc" ? "cia" : "avej";     // (the plain storefronts beside a landmark)
    return out;
}

/** An empty lot's spot (local): centre + rot, along / toward-the-street vectors, its door, the driveway (a car parked
 *  nose-out: h toward the street) and its kerb end, w × d — from the face frame and where along it the lot is. */
/** The name of the street nearest a local point (the lot's kerb → its address). */
function streetNear(x, z) {
    let best = null, bd = 1e9;
    for (const st of PL.STREETS) {
        if (st.approach) continue;
        let d;
        if (st.axis === "ns") { const a = Math.max(st.a0, Math.min(st.a1, z)); d = Math.hypot(st.c - x, a - z); }
        else if (st.axis === "ew") { const a = Math.max(st.a0, Math.min(st.a1, x)); d = Math.hypot(a - x, st.c - z); }
        else { const t = (x - st.px) * st.ux + (z - st.pz) * st.uz, a = Math.max(st.a0, Math.min(st.a1, t)); d = Math.hypot(st.px + st.ux * a - x, st.pz + st.uz * a - z); }
        if (d < bd) { bd = d; best = st; }
    }
    return best ? best.name : "";
}
function lotSpotOf(fr, u, use) {
    const W = use.dims.w, Dp = use.dims.d, nx = fr.nx, nz = fr.nz, ux = fr.ux, uz = fr.uz;
    const lotX = fr.ox + ux * u, lotZ = fr.oz + uz * u;
    const at = (along, inward) => ({ x: lotX + ux * along - nx * inward, z: lotZ + uz * along - nz * inward });
    const c = at(0, Dp / 2), k0 = at(0, -(FRONT - PARK));
    return { lot: true, x: c.x, z: c.z, rot: fr.rot, ux, uz, nx, nz, w: W, d: Dp, lotX, lotZ,
        door: at(-W / 4, 7.5), drive: Object.assign(at(W / 2 - 2.4, 3.2), { h: fr.rot }), kerb: Object.assign(at(W / 2 - 2.4, -(FRONT - CURB)), { h: fr.rot }),
        noPark: { x: k0.x, z: k0.z, r: W / 2 + 3.5 }, street: streetNear(k0.x, k0.z) };
}
/** The CURRENT plan's empty lot named `spot` (a `uses` entry with lot: true), local, without building anything — the
 *  same numbers the build will put in T.spots (the lot's place along its face doesn't depend on the town's dice). */
export function lotSpot(spot) {
    const def = PL.def, uses = def && def.uses;
    if (!uses) return null;
    const kind = Object.keys(uses).find(k => uses[k].lot && (uses[k].spot || "lot") === spot);
    if (!kind) return null;
    for (const b of PL.BLOCKS) for (const [face, k] of Object.entries(b.faces || {})) {
        if (k !== kind) continue;
        const fr = railSplit(faceFrame(blockPoly(b), face), def.rail)[0];
        return lotSpotOf(fr, fr.len / 2 + (uses[kind].u || 0), Object.assign({ dims: uses[kind].dims }, uses[kind]));
    }
    return null;
}
/** Does the street crossing st at c go on past st's `side`? (Where the town meets the interchange's road, and at a traffic circle: yes, that ground is somebody else's.) */
function goesOn(st, c, side, def) {
    const o = PL.STREETS[c.node.ns === st.id ? c.node.ew : c.node.ns]; if (!o || PL.circle && Math.hypot(PL.circle.x - c.node.x, PL.circle.z - c.node.z) < 30 || st.boulevard || o.boulevard) return true;
    const p = streetPoint(st, c.a, side * (st.outer + 4), {}), q = streetCoords(o, p.x, p.z, {}); if (q.along > o.a0 - 1 && q.along < o.a1 + 1) return true;
    for (const w of PL.STREETS) { if (w === st || w === o) continue; const k = streetCoords(w, p.x, p.z, {}); if (Math.abs(k.d) < w.outer + 1 && k.along > w.a0 - 1 && k.along < w.a1 + 1) return true; }          // (two streets from either side that meet here: Dizengoff Square)
    const e = def.entry && street(def.entry.street); return !!e && e.id === o.id && Math.abs(q.along - (def.entry.dir === -1 ? o.a1 : o.a0)) < 40;
}
/** The storefront models whose fronts are paved to the sidewalk (ci/lookpass). */
const PAVE_SHOPS = /^(town_mw_store|town_mw_bakery|town_shop|town_pizza)$/;
/** …and the public buildings: a broad walk from the steps to the sidewalk (ci/polish-home: the bank, the hospital, the shul and the precinct stood behind a
 *  strip of lawn nobody had ever walked on). Not a lot, a yard or a house. */
const PAVE_PUBLIC = /^(town_hall|town_yeshiva|town_mw_shul|town_mw_apts)$/, NO_WALK = /_lot$|impound|carbase|frame|duplex|house/;
/** A CLEARING: a gap of c.w metres in a face of houses, `{ block: "k,l", face, u?, w, d, spot }` in the town's data (def.clearings). The
 *  face is laid out as ever, with the same dice, and the houses in the gap are left out: nothing else in the town moves, so no
 *  front door gets another address (features/works' lots; a `uses` lot re-rolls the whole town after it). */
const clearingsOf = (def, key) => (def.clearings || []).filter(c => c.block === key);
/** A building's footprint as solid circles just inside its walls. Only a block with an open lot needs it: the ring round the
 *  block has a gap there, and from behind she walked through the back walls of every shop and house of the block. */
function wallsOf(B, x, z, rot, w, d, R = 1.2, kind = "house") {
    if (kind === "house") (B.T.boxes || (B.T.boxes = [])).push({ x, z, rot, w, d });
    const r = Math.min(R, w / 2, d / 2), c = Math.cos(rot), s = Math.sin(rot), W = w / 2 - r, D = d / 2 - r;
    const at = (mx, mz, q = r) => B.col(x + mx * c + mz * s, z - mx * s + mz * c, q, kind);
    const run = L => { const n = Math.max(1, Math.ceil(2 * L / (r * 1.42))); return Array.from({ length: n + 1 }, (_, i) => -L + 2 * L * i / n); };
    for (const mx of run(W)) { at(mx, -D); at(mx, D); }
    for (const mz of run(D).slice(1, -1)) { at(-W, mz); at(W, mz); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) at(a * (w / 2 - r * 0.42), b * (d / 2 - r * 0.42), r * 0.42);          // (its corners)
}
/** The water's edge: solid on the three sides the sand strip isn't on (Manhattan's harbour and river lie WEST and SOUTH of the
 *  streets: she walked out over them). A street that runs through it — the tunnels — stays open. */
function shoreOf(B, W) {
    const x0 = W.x0 + 4, x1 = W.x1 + 4, { z0, z1 } = W, others = (B.def.water || []).filter(o => o !== W);
    for (const [ax, az, bx, bz, nx, nz] of [[x1, z0, x1, z1, -1, 0], [x0, z0, x1, z0, 0, 1], [x0, z1, x1, z1, 0, -1]]) {
        const len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
        for (let u = 0; u <= len;) {
            const x = ax + ux * u, z = az + uz * u;
            let free = 6;
            for (const s of PL.STREETS) { const ex = x - s.px, ez = z - s.pz, a = ex * s.ux + ez * s.uz; if (a > s.a0 && a < s.a1) free = Math.min(free, Math.abs(ex * s.rx + ez * s.rz) - 11); }
            // (no edge where one water runs on into the next)
            if (free >= 1 && !others.some(o => x + nx * -2 > o.x0 + 4 && x + nx * -2 < o.x1 + 4 && z + nz * -2 > o.z0 && z + nz * -2 < o.z1)) B.col(x + nx * free, z + nz * free, free, "lake");
            u += Math.max(1.4, Math.min(6, free));
        }
    }
}
/** Lay out one block face (or a frontage strip) of `kind` along the frame `fr` and place everything on it. */
function* placeFace(B, kind, fr, counters, clear = null) {
    const { R, T, S, merge, place, sign, anchorAt, parkedCar, col, PARKED } = B;
    const next = (key, list) => { const c = counters[key] || 0; counters[key] = c + 1; return list[c % list.length]; };
    // a one-off landmark face split in two (the railway runs through it): the other half is ordinary shops
    if ((kind === "bakery" && T.spots.bakery) || (kind === "mwpizza" && T.spots.pizza) || (kind === "carsvc" && T.spots.carsvc)) kind = "avej";
    const gaps = (clear || []).map(c => ({ c, u: fr.len / 2 + (c.u || 0), h: c.w / 2 })), inGap = (u, w) => gaps.some(g => Math.abs(u - g.u) < g.h + w / 2);
    for (const { c, u } of gaps) { if (c.use) continue; const sp = lotSpotOf(fr, u, { dims: c }); T.spots[c.spot] = sp; (T.noPark || (T.noPark = [])).push(sp.noPark); }
    const items = layoutFace(kind, fr.len, R, B.def); for (const { c, u } of gaps) { const use = c.use && B.def.uses && B.def.uses[c.use]; if (use && models[use.key]) items.push({ key: use.key, u, own: true, use }); }      // (a landmark in the gap: features/cinema)
    for (const it of items) {
        yield "item"; const cut = gaps.length > 0 && !it.own && inGap(it.u, (DIMS[it.key] || { w: 3.4 }).w - 0.6);
        const D = DIMS[it.key] || (it.use && it.use.dims) || { w: 10, d: 10, prot: 0 };
        const back = D.prot + D.d / 2;       // centre's distance in from the lot line
        const lotX = fr.ox + fr.ux * it.u, lotZ = fr.oz + fr.uz * it.u;
        const cx = lotX - fr.nx * back, cz = lotZ - fr.nz * back;
        // (ci/lookpass: a SHOP's front is paved from its wall out to the sidewalk — the sidewalk's own concrete, in the same
        //  merged mesh (no new draw call). Brooklyn's store rows stood on a band of lawn; houses keep their lawns)
        if (PAVE_SHOPS.test((it.use && (models[it.use.key] ? it.use.key : it.use.fallback)) || it.key) && !B.def.paveToFronts) {
            // (…and across the gap to the shop next door: a green stripe between any two of them)
            const h = D.w / 2 + 0.25, side = q => { let g = 0.25, last = true; for (const n of items) { if (n === it || !DIMS[n.key] && !n.use) continue; const N = DIMS[n.key] || (n.use && n.use.dims) || { w: 10 }, s = (n.u - it.u) * q; if (s > 0) { last = false; const e = s - (N.w + D.w) / 2; if (e > 0 && e < 5 && PAVE_SHOPS.test((n.use && (models[n.use.key] ? n.use.key : n.use.fallback)) || n.key)) g = Math.max(g, e / 2 + 0.02); } } if (last) { const e = q > 0 ? fr.len - it.u - D.w / 2 : it.u - D.w / 2; if (e > 0 && e < 9) g = e + FRONT - WALK + 0.1; } return D.w / 2 + g; };      // (last: to the corner)
            const a = it.u - side(-1), b = it.u + side(1), o = FRONT - WALK + 0.15;
            const P = (u, d) => [fr.ox + fr.ux * u + fr.nx * d, fr.oz + fr.uz * u + fr.nz * d];
            const z0 = -D.prot - 0.1;      // (right up to the glass: the awning reaches further out than the wall, and a strip of lawn was left under it)
            B.walks.push({ pts: [P(a, z0), P(b, z0), P(b, o), P(a, o)], y: 0.045, color: null });
        } else {
            const pk = (it.use && (models[it.use.key] ? it.use.key : it.use.fallback)) || it.key;
            if (!cut && !B.def.paveToFronts && (PAVE_PUBLIC.test(pk) || it.use && !it.use.lot && !NO_WALK.test(pk))) {
                const w = Math.min(4, D.w * 0.2), o = FRONT - WALK + 0.15, P = (u, d) => [fr.ox + fr.ux * u + fr.nx * d, fr.oz + fr.uz * u + fr.nz * d], z0 = -Math.min(D.prot, 1.2);
                B.walks.push({ pts: [P(it.u - w, z0), P(it.u + w, z0), P(it.u + w, o), P(it.u - w, o)], y: 0.045, color: null });
                const q = P(it.u, FRONT - WALK + 0.4); (T.entries || (T.entries = [])).push({ x: q[0], z: q[1] });      // (no lamppost in front of it)
            }
        }
        if (cut && it.key === "van") { if (PARKED.length > 1) R(); R(); continue; }          // (parkedCar's two throws)
        if (it.key === "van") {         // a minivan in the driveway, nose to the street
            const vx = lotX - fr.nx * 3.2, vz = lotZ - fr.nz * 3.2;
            parkedCar(vx, vz, fr.rot);
            T.drives.push({ x: vx, z: vz, rot: fr.rot });      // (features/homes: a dad washing the minivan)
            const dg = new THREE.PlaneGeometry(3.2, FRONT - WALK + 5.5); dg.rotateX(-Math.PI / 2); dg.rotateY(fr.rot);
            dg.translate(lotX - fr.nx * 2.2, 0.04, lotZ - fr.nz * 2.2);
            addColored(merge, dg, "#B9B3A8", vx, vz, "flat");
            continue;
        }
        if (it.key === "buses") {       // the depot: school buses nose-in + its sign
            for (let k = 0; k < 3; k++) {
                const u = it.u - 3.4 + k * 3.4;
                place("roadevents_school_bus", fr.ox + fr.ux * u - fr.nx * 8.5, fr.oz + fr.uz * u - fr.nz * 8.5, fr.rot, null, { skip: /^StopArm/ });
            }
            const sx = fr.ox + fr.ux * (it.u + 9) - fr.nx * 0.6, sz = fr.oz + fr.uz * (it.u + 9) - fr.nz * 0.6;
            poleAt(merge, sx - fr.ux * 1.8, sz - fr.uz * 1.8, 1.8); poleAt(merge, sx + fr.ux * 1.8, sz + fr.uz * 1.8, 1.8);
            sign({ lines: S.buses, bg: "#FFC107", fg: ["#1B1B1B", "#3E2723"], w: 1024, h: 256 }, sx, 2.3, sz, fr.rot, 4.2, 1.05, true);
            // (its spot on the sidewalk in front — features/useit puts a half-court on the open ground past the sign)
            if (!T.spots.buses) { const lx = fr.ox + fr.ux * it.u, lz = fr.oz + fr.uz * it.u; T.spots.buses = { x: lx + fr.nx * 2.6, z: lz + fr.nz * 2.6, rot: fr.rot, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz, free: fr.len - it.u }; }
            continue;
        }
        if (it.key === "lot") {        // an empty lot (see layoutFace): only its spot — in local coords like every spot
            const sp = lotSpotOf(fr, it.u, it.use);
            T.spots[it.use.spot || "lot"] = sp;
            (T.noPark || (T.noPark = [])).push(sp.noPark);          // (no parked cars along its kerb: the driveway's mouth)
            continue;
        }
        if (it.use) {                  // a landmark another feature models (the town's `uses`: data, see layoutFace)
            const u = it.use;
            if (B.gappy && !u.tag) { if (!u.walls && !it.own) wallsOf(B, cx, cz, fr.rot, D.w, D.d); else (T.boxes || (T.boxes = [])).push({ x: cx, z: cz, rot: fr.rot, w: D.w, d: D.d }); }
            // (a `tag: true` landmark can be lifted out of the merge — features/shops' cars on the dealer's lot: its
            //  Fixed_* nodes, the pad and the price board, stay put; the tag is on its spot)
            const tag = u.tag ? {} : null;
            if (tag) tag.cols = [-1.15, 0, 1.15].map(m => col(cx + fr.nx * m, cz + fr.nz * m, 0.9, "car"));          // (a car on the lot is solid: she walked through it)
            if (tag) { place(it.key, cx, cz, fr.rot, u.tints || null, { dark: false, tag, skip: /^Fixed_/ }); place(it.key, cx, cz, fr.rot, u.tints || null, { dark: false, skip: /^(?!Fixed_)/ }); }
            else place(it.key, cx, cz, fr.rot, u.tints || null, { dark: false });
            // (`walls: [w, d]` — the model's footprint, front + sides, as solid circles: an OPEN lot inside the block (features/shops'
            //  car lot) is walkable, so the block's own rect doesn't stop her or the camera there — the building itself must)
            if (u.walls) {
                const [ww, dd] = u.walls, c = Math.cos(fr.rot), s = Math.sin(fr.rot), at = (mx, mz) => [cx + mx * c + mz * s, cz - mx * s + mz * c];
                const run = (a, b) => { const n = Math.max(1, Math.ceil((b - a) / 1.4)); return Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n); };     // (evenly, both ends)
                for (const x of run(-ww / 2 + 0.9, ww / 2 - 0.9)) { const [px, pz] = at(x, dd / 2 - 0.9); col(px, pz, 1.0, "shop"); }
                for (const z of run(-dd / 2 + 0.9, dd / 2 - 0.9)) for (const sx of [-1, 1]) { const [px, pz] = at(sx * (ww / 2 - 0.9), z); col(px, pz, 1.0, "shop"); }
                for (const sx of [-1, 1]) { const [px, pz] = at(sx * (ww / 2 - 0.55), dd / 2 - 0.55); col(px, pz, 0.75, "shop"); }      // (the front corners)
            }
            const a = u.sign && anchorAt(it.key, cx, cz, fr.rot);
            if (a) { const g = u.signSize || [11.4, 1.15, 104]; sign({ lines: u.sign, bg: u.signBg || "#FBF8F0", fg: u.signFg || ["#1F2D63", "#6D4C41"], w: u.signW || 1024, h: g[2] * 2, radius: 10 }, a.x + fr.nx * 0.02, a.y, a.z + fr.nz * 0.02, fr.rot, g[0], g[1]); }
            // (the spot stands on the sidewalk in front of the model's Anchor_door when it has one — features/places' hospital
            //  door is off-centre — else in front of its middle)
            const ad = anchorAt(it.key, cx, cz, fr.rot, "Anchor_door"), du = ad ? (ad.x - lotX) * fr.ux + (ad.z - lotZ) * fr.uz : 0;
            T.spots[u.spot || kind] = { x: lotX + fr.ux * du + fr.nx * 2.6, z: lotZ + fr.uz * du + fr.nz * 2.6, rot: fr.rot, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz, len: D.w,
                cx, cz, du, tag };
            continue;
        }
        const k = it.key;
        const tints = (B.def.tintsFor && B.def.tintsFor(k, R, it)) || (k === "town_duplex" ? { Walls: pickOf(SIDING, R), Roof: pickOf(ROOFS, R) }
            : k === "town_townhouses" ? { Walls: pickOf(TOWN_WALLS, R), Roof: pickOf(ROOFS, R) }
            : k === "town_shop" || k === "town_pizza" ? { Walls: pickOf(SHOP_WALLS, R), Awning: k === "town_pizza" ? "#C62828" : pickOf(AWNINGS, R) }
            : k === "town_mw_house" ? { Walls: R() < 0.5 ? pickOf(B.BRICK, R) : pickOf(B.STUCCO, R), Roof: pickOf(ROOFS, R) }
            : k === "town_mw_rowhouse" || k === "town_mw_apts" ? { Walls: pickOf(B.BRICK, R) }
            : k === "town_mw_store" || k === "town_mw_bakery" ? { Walls: pickOf(B.BRICK, R), Awning: k === "town_mw_bakery" ? "#6D4C41" : pickOf(AWNINGS, R) }
            : null);
        // a duplex's deck sticks out on its model +X side: shift so the whole footprint fits the slot
        const shift = k === "town_duplex" ? -1.5 : 0;
        const sx = cx + Math.cos(fr.rot) * shift, sz = cz - Math.sin(fr.rot) * shift;
        const dark = R() < 0.32; if (cut) { if (k === "town_mw_apts") next("apts", S.apts); continue; }          // (the dice are thrown all the same; a cut apartment house takes its name with it: the ones after it keep theirs)
        if (B.gappy) wallsOf(B, cx, cz, fr.rot, D.w, D.d);
        // 🏡 each house its own front (housefronts.js — its own seeded roll: trim / door colours, shutters, window boxes, an
        //    awning, porch things; the tints ride the house itself — free on every tier —, the things are merged into the
        //    "fronts" clusters, drawn on MEDIUM + HIGH and near: index.js › cullClusters)
        const fk = FRONT_KEYS.includes(k);
        place(k, sx, sz, fr.rot, fk ? Object.assign({}, tints, frontTints(k, sx, sz)) : tints, B.def.stone ? { dark, fkey: "stone:" + k } : { dark });     // (stone: facade.js draws limestone courses)
        // (a town's upper floors over a low model — ci/jerusalem2 `def.upper[key] = { key, y }`: Yaffo's shops get two storeys of
        //  stone flats with balconies + solar heaters on top)
        const up = B.def.upper && B.def.upper[k];
        if (up) place(up.key, sx, sz, fr.rot, (B.def.tintsFor && B.def.tintsFor(up.key, R, it)) || null, { dark: R() < 0.32, y: up.y, fkey: (B.def.stone ? "stone:" : "") + up.key });
        if (fk && !B.def.paveToFronts) {      // (a walk to every front door, a driveway to every garage)
            const c = Math.cos(fr.rot), s = Math.sin(fr.rot), z1 = back + FRONT - WALK + 0.12, at = (x, z) => [sx + x * c + z * s, sz - x * s + z * c];
            for (const [x, w, z0, color] of frontGround(k)) {
                if (!color) { B.walks.push({ pts: [at(x - w / 2, z0), at(x + w / 2, z0), at(x + w / 2, z1), at(x - w / 2, z1)], y: 0.045, color: null }); continue; }
                const dg = new THREE.PlaneGeometry(w, z1 - z0); dg.rotateX(-Math.PI / 2); dg.translate(x, 0.04, (z0 + z1) / 2); dg.applyMatrix4(mtx(sx, sz, fr.rot)); addColored(merge, dg, color, sx, sz, "flat");
            }
        }
        // (the yeshivas' and shuls' way in was a black hole in a gray slab: a wooden frame, a lit window over the door, two lanterns. The door itself swings: doors.js)
        if (k === "town_yeshiva") { const M = mtx(sx, sz, fr.rot), b = (w, h, d, c, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); g.applyMatrix4(M); addColored(merge, g, c, sx, sz, "fronts"); }, Z = 10.2;
            for (const q of [-1, 1]) { b(0.24, 3.1, 0.24, "#6B4226", q * 1.44, 1.55, Z); b(0.3, 0.16, 0.3, "#37302A", q * 2.0, 2.28, Z + 0.1); b(0.2, 0.36, 0.2, "#FFE2A0", q * 2.0, 2.54, Z + 0.1); b(0.32, 0.1, 0.32, "#37302A", q * 2.0, 2.77, Z + 0.1); }
            b(3.12, 0.2, 0.26, "#6B4226", 0, 3.12, Z); b(2.64, 0.72, 0.1, "#F3D9A0", 0, 3.58, Z); b(3.12, 0.16, 0.26, "#6B4226", 0, 4.0, Z); for (const x of [-1.44, -0.44, 0.44, 1.44]) b(0.1, 0.76, 0.16, "#6B4226", x, 3.58, Z); b(4.9, 0.22, 0.5, "#D8D2C6", 0, 4.86, 9.95); }
        if (fk) { const FM = mtx(sx, sz, fr.rot); const put = (g, hex) => { g.applyMatrix4(FM); addColored(merge, g, hex, sx, sz, "fronts"); }, c = Math.cos(fr.rot), q = Math.sin(fr.rot); put.hoop = (x, y, z) => (T.hoops = T.hoops || []).push({ x: sx + x * c + z * q, y, z: sz - x * q + z * c, rot: fr.rot }); dressFront(k, sx, sz, put); }
        // (features/homes: the front doors people live behind — model origin + frame, local coords)
        if (k === "town_duplex" || k === "town_townhouses" || k === "town_mw_house" || k === "town_mw_rowhouse")
            T.homes.push({ key: k, x: sx, z: sz, rot: fr.rot, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz, lotX, lotZ, w: D.w, dark, walls: tints && tints.Walls, face: kind });
        let text = null, style = null, frontSmall = false;
        if (k === "town_shop") text = next("shops", S.shops);
        else if (k === "town_pizza") text = S.pizza;
        else if (k === "town_hall") text = S.hall;
        else if (k === "town_yeshiva") text = kind === "school" ? S.school : S.yeshiva;
        else if (k === "town_frame") text = kind === "construction2" ? S.construction2 : S.construction;
        else if (k === "town_mw_store") { text = next(it.list, S[it.list] || S.avej); style = STORE_STYLE[it.list] || (B.def.storeStyle && B.def.storeStyle[it.list]) || undefined; }
        else if (k === "town_mw_bakery") text = S.bakery;
        else if (k === "town_mw_carbase") text = S.carService;
        else if (k === "town_mw_shul") text = S.shul;
        else if (k === "town_mw_apts") text = next("apts", S.apts);
        // (features/storefronts: every shopfront, in build order — its state + the name it really shows (a street never
        //  repeats one: town/fronts.js' namer), where its door is)
        // (a town abroad — region ≠ "us" — keeps its own signs: no storefront states / leases there)
        const home = !B.def.noFronts && (!B.def.region || B.def.region === "us");      // (noFronts: shopfronts for the look only, none to rent or walk into — Coney Island)
        // (its glass is lit at night: the light falls out onto the pavement — spill.js; at home features/storefronts does that)
        if (!home && !dark && /^town_(mw_store|mw_bakery|shop|pizza)$/.test(k)) T.litFronts.push({ x: lotX + fr.nx * 0.05, z: lotZ + fr.nz * 0.05, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz, w: D.w });
        if (home && text && (k === "town_shop" || k === "town_mw_store")) {
            const list = k === "town_shop" ? "shops" : (it.list || "avej");
            let st = null;
            if (FRONTS.namer) { try { st = FRONTS.namer({ town: B.def.id, list, lines: text, x: sx, z: sz, i: T.fronts.length }, T.frontMemo || (T.frontMemo = {})); } catch (e) { console.error("[town] front namer", e); } }
            if (st && st.lines) text = st.lines;
            if (st && st.style) { style = st.style; frontSmall = !!st.small; }
            const fa = anchorAt(k, sx, sz, fr.rot);
            T.fronts.push({ i: T.fronts.length, key: k, list, name: text[0], sub: text[1] || "", st, dlx: lotX + fr.nx * 2.6, dlz: lotZ + fr.nz * 2.6,
                door: { x: lotX + fr.nx * 2.6, z: lotZ + fr.nz * 2.6 }, facade: fa ? { x: fa.x, z: fa.z } : null, x: sx, z: sz, rot: fr.rot, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz, lotX, lotZ, w: D.w, face: kind });
        }
        // (ci/il-street: abroad nothing else is told where a painted shopfront hangs — features/ilstreet opens a few of their doors)
        if (!home && text && k === "town_mw_store") (T.painted || (T.painted = [])).push({ lines: text, x: lotX, z: lotZ, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz, rot: fr.rot, w: D.w });
        const a = text && anchorAt(k, sx, sz, fr.rot);
        // (the PLAIN storefronts — decoration today; features/playershops leases them, ci/storefronts gives them states:
        //  local coords like T.homes; `sign` = its lines + the sign's anchor)
        if (home && (k === "town_shop" || k === "town_mw_store")) T.stores.push({ key: k, x: sx, z: sz, rot: fr.rot, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz, lotX, lotZ, w: D.w, list: it.list || kind, sign: text, door: { x: lotX + fr.nx * 0.4, z: lotZ + fr.nz * 0.4 }, anchor: a ? { x: a.x, y: a.y, z: a.z } : null });
        if (a) {
            const big = k === "town_hall" ? [15.4, 1.45, 96] : k === "town_yeshiva" ? [11.4, 1.15, 104] : k === "town_frame" ? [11.6, 1.7, 150]
                : k === "town_mw_store" || k === "town_mw_bakery" ? [8.4, 0.9, 88] : k === "town_mw_carbase" ? [11.0, 1.1, 104] : k === "town_mw_shul" ? [9.6, 0.9, 96]
                : k === "town_mw_apts" ? [3.0, 0.42, 56] : [10.0, 0.98, 100];
            const bg = k === "town_frame" ? "#FFFFFF" : k === "town_hall" ? "#1B1B1B" : k === "town_mw_carbase" ? "#111111" : k === "town_mw_apts" ? "#1B3A2B" : k === "town_mw_shul" ? "#F3E9D2" : style ? style.bg : "#FBF8F0";
            const fg = k === "town_frame" ? ["#B71C1C", "#1B5E20"] : k === "town_hall" ? ["#E8C766", "#F5F1E6"] : k === "town_mw_carbase" ? ["#FFD54F", "#FFFFFF"]
                : k === "town_mw_apts" ? ["#E8C766"] : k === "town_mw_shul" ? ["#1A237E", "#5D4037"] : style ? style.fg : ["#2B1B2E", "#6D4C41"];
            sign({ lines: text, bg, fg, w: frontSmall ? 416 : style ? 640 : k === "town_mw_apts" ? 512 : 1024, h: Math.round(big[2] * (frontSmall ? 1.0 : style ? 1.4 : 2)), radius: 10 }, a.x + fr.nx * 0.02, a.y, a.z + fr.nz * 0.02, fr.rot, big[0], big[1]);
        }
        if (it.shtiebel && R() < 0.6) {
            // a shtiebel: a house with a little sign on the lawn
            const text2 = next("shtiebels", S.shtiebels);
            const px = lotX + fr.nx * 0.2 + fr.ux * 2.5, pz = lotZ + fr.nz * 0.2 + fr.uz * 2.5;
            poleAt(merge, px - fr.ux * 0.8, pz - fr.uz * 0.8, 1.2); poleAt(merge, px + fr.ux * 0.8, pz + fr.uz * 0.8, 1.2);
            sign({ lines: text2, bg: "#FFF8E1", fg: ["#1A237E", "#4E342E"], w: 512, h: 176, radius: 10 }, px + fr.nx * 0.03, 1.15, pz + fr.nz * 0.03, fr.rot, 2.0, 0.7, true);
            if (!T.spots.shtiebel) T.spots.shtiebel = { x: px + fr.nx * 2, z: pz + fr.nz * 2, rot: fr.rot, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz };
        }
        if (k === "town_mw_carbase") {     // the car-service base: its black sedans nose-in out front
            for (const o of [-3.2, 0, 3.2]) {
                const vx = lotX + fr.ux * o - fr.nx * 3.2, vz = lotZ + fr.uz * o - fr.nz * 3.2;
                // (the near build over them close up, like a kerb car's — nearcars.js › T.nearOnly)
                const paint = o ? "#26282D" : "#33363C", tag = {};
                place(farKey("sedan"), vx, vz, fr.rot + Math.PI, { Paint: paint, PaintTop: paintTop(paint) }, { noShadow: true, tag });
                (T.nearOnly || (T.nearOnly = [])).push({ x: vx, z: vz, rot: fr.rot + Math.PI, shape: "sedan", paint, tag });
                col(vx, vz, 1.4, "car");
            }
        }
        const spot = { x: lotX + fr.nx * 2.6, z: lotZ + fr.nz * 2.6, rot: fr.rot, ux: fr.ux, uz: fr.uz, nx: fr.nx, nz: fr.nz };
        const spotKey = k === "town_pizza" ? "pizza" : k === "town_hall" ? "hall" : k === "town_yeshiva" ? (kind === "school" ? "school" : "yeshiva")
            : k === "town_mw_bakery" ? "bakery" : k === "town_mw_carbase" ? "carsvc" : k === "town_mw_shul" ? "shul" : it.list === "cia" ? "cia" : it.list === "kh" ? "kh" : null;
        if (spotKey && !T.spots[spotKey]) T.spots[spotKey] = spot;
        if (k === "town_frame") {
            T.spots[kind] = spot;
            // a tower crane behind every construction lot (its jib slews: a separate object)
            const kx = cx - fr.nx * 14 + fr.ux * 6, kz = cz - fr.nz * 14 + fr.uz * 6;
            place("town_crane", kx, kz, fr.rot, null, { skip: /^Jib/ });
            const jibT = models.town_crane && findNodes(models.town_crane, "Jib")[0];
            if (jibT) {
                const jib = jibT.clone(true);
                jib.position.set(kx, 0, kz);
                jib.rotation.y = fr.rot + R() * 6;
                B.root.add(jib);
                T.cranes.push({ obj: jib, speed: (R() < 0.5 ? -1 : 1) * (0.05 + R() * 0.05) });
            }
        }
    }
    if (kind === "homes" || kind === "townhouses" || kind === "mwhomes" || kind === "rowhouses" || kind === "shtiebel") {   // yard / street trees between the sidewalk and the lots
        for (let u = 6; u < fr.len - 4; u += 13 + R() * 6) {
            const tx = fr.ox + fr.ux * u + fr.nx * 1.6, tz = fr.oz + fr.uz * u + fr.nz * 1.6;
            const how = [R() < 0.8 ? "treeRound" : "treePine", tx, tz, R() * 6.28, { Leaves: leaf(R), PineLeaves: "#2F8F46" }, { scale: 0.75 + R() * 0.3 }]; if (gaps.length && inGap(u, 1) || (B.def.noTrees || []).some(q => tx > q.x0 && tx < q.x1 && tz > q.z0 && tz < q.z1)) continue; place(...how);          // (noTrees: a place kept free for something of a feature's; the dice are thrown all the same)
            col(tx, tz, 0.4, "tree");
        }
    }
}
