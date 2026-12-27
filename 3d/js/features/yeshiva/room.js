// features/yeshiva — 🎓 the inside of Beis Medrash Gadol HaMinivan (the interiors engine; walk-in, no ✋).
//
// One long room, entered from the street (z +10) and walked straight in (−z):
//   THE LOBBY (z 10 → −6): the coat-and-hat wall (a hundred black hats), the notice board, the mashgiach's desk; on the left
//     the COFFEE ROOM (the real centre of power), on the right the STAIRCASE to the dorms (a rail she can't pass — the noise
//     from upstairs explains everything);
//   an archway at z −6, then THE BEIS MEDRASH (z −6 → −50): 44 long tables with shtenders, ~150 bochurim (instanced), ten
//     pillars, a platform + a blackboard at the far end (the shiur), the aron kodesh behind its parochet on the back wall
//     (never interactive).
// LULU WALKING IN IS THE JOKE (a girl in the building, and nobody knows what to do): a wave of reactions in FIVE BEATS by
// how far in she goes — 1 the doorway: the nearest few stop mid-word · 2 heads snap to their Gemaras · 3 a bochur walks into a
// pillar, one hides behind a shtender · 4 "mashgiach!" — he appears with a clipboard and a very polite question · 5 he settles
// it and the room hums back. Gentle, at the bochurim's expense, never at the Torah's; she's never thrown out. A new visit starts fresh.
// Cost: the shell is ONE merged mesh (under rt.root: the camera clips to it), furniture one more, tables / the crowd /
// the hats are InstancedMeshes; ≤ 10 people rigs, hidden beyond 36 m.
import { flatSun } from "../interiors/roomkit.js";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, emit, on } from "../../core/ctx.js";
import { worldNow } from "../storefronts/hours.js";
import { store, saveSoon } from "../../core/save.js";
import { textPlane } from "../../core/sets.js";
import { defineInterior, pick, pool } from "../interiors/engine.js";
import * as D from "./data.js";
import { buildCrowd, crowdUpdate, inView } from "./crowd.js";
import * as HUM from "./hum.js";
const PA = {};          // (🌍 rt.pathAt's answer, reused)

export const X0 = -14, X1 = 14, ZF = 10, ZB = -50, CEIL = 6.2, ZARCH = -6, PLAT = { x: 0, z: -46.4 };
// the dining wing (ci/yeshiva2): beyond the hall's left wall, x DX0…X0, z DZ0…DZ1; its doorway z DOOR0…DOOR1
export const DX0 = -23.5, DZ0 = -20.5, DZ1 = -8.2, DOOR0 = -15.0, DOOR1 = -12.9;
export const SAVE = store("yeshiva", { visits: 0, waves: 0, shiurs: 0, lunches: 0, hats: 0, stared: 0, lunch: "" });
export const force = {};                              // tests: { kind, hour }

/** What's on right now — the clock + the calendar (ctx.seasons), like the shul's. */
export function plan() {
    const d = ctx.seasons && ctx.seasons.day ? ctx.seasons.day() : null;
    const now = worldNow(), h = force.hour != null ? force.hour : now.getHours() + now.getMinutes() / 60;      // (the hour the sky / the 📱 show — ci/sweep-logic2)
    let kind = "weekday";
    if (d) {
        const fast = d.ids.some(id => ["tzomGedaliah", "asaraBTeves", "taanisEsther", "tamuz17", "tishaBav", "yomKippur"].includes(id));
        if (fast) kind = "fast";
        else if (d.ids.includes("simchasTorah")) kind = "simchas";
        else if (d.shabbos || d.yomtov) kind = "shabbos";
        else if (d.ids.includes("purim")) kind = "purim";
        else if (d.erev) kind = "friday";
    }
    const shiurOn = (kind === "weekday" || kind === "purim") && ((h >= 10 && h < 11.5) || (h >= 15 && h < 16.5));
    if (force.kind) kind = force.kind;
    const shiur = force.kind ? force.kind === "shiur" : shiurOn;
    if (force.kind === "shiur") kind = "weekday";
    const lunch = force.lunch != null ? !!force.lunch : kind !== "shabbos" && kind !== "fast" && h >= 12 && h < 14;      // (the dining room: full at lunch)
    return { kind, shiur, lunch, key: shiur ? "shiur" : kind, quiet: kind === "shabbos" || kind === "fast", fast: kind === "fast", party: kind === "purim" || kind === "simchas",
        // (ci/yeshiva2 — the owner: "too empty". PACKED on a weekday; a Friday is thinner but never empty)
        fill: shiur ? 0.98 : kind === "shabbos" ? 0.85 : kind === "friday" ? 0.66 : kind === "fast" ? 0.78 : kind === "purim" || kind === "simchas" ? 0.92 : 0.94 };
}

// ── geometry helpers ─────────────────────────────────────────────────────
const _c = new THREE.Color();
function paint(g, hex) {
    const n = g.attributes.position.count, a = new Float32Array(n * 3);
    _c.set(hex);
    for (let i = 0; i < n; i++) { a[i * 3] = _c.r; a[i * 3 + 1] = _c.g; a[i * 3 + 2] = _c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(a, 3));
    return g;
}
class Pile {
    constructor() { this.g = []; }
    box(w, h, d, x, y, z, hex, ry = 0, rx = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); this.g.push(paint(g, hex)); return this; }
    cyl(r, h, x, y, z, hex, seg = 8, rt = r) { const g = new THREE.CylinderGeometry(rt, r, h, seg); g.translate(x, y, z); this.g.push(paint(g, hex)); return this; }
    ball(r, x, y, z, hex, det = 0) { const g = new THREE.IcosahedronGeometry(r, det); g.translate(x, y, z); this.g.push(paint(g, hex)); return this; }
    geo() { const m = mergeGeometries(this.g.map(g => (g.index ? g.toNonIndexed() : g)), false); for (const g of this.g) g.dispose(); return m; }
}
const VC = () => new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.85 });
const WOOD = "#6B4A2B", WOOD2 = "#9A6B3F", CREAM = "#F1E7D2", BRICK = "#B0694B";

// ── the table (long, a bench either side, four shtenders) ─────────────────
const TBL_L = 5.0;
function tableGeo() {
    const P = new Pile();
    P.box(TBL_L, 0.07, 0.9, 0, 0.78, 0, WOOD2);
    P.box(0.1, 0.75, 0.8, -TBL_L / 2 + 0.3, 0.38, 0, WOOD); P.box(0.1, 0.75, 0.8, TBL_L / 2 - 0.3, 0.38, 0, WOOD);
    for (const s of [-1, 1]) { P.box(TBL_L - 0.2, 0.07, 0.34, 0, 0.45, s * 0.85, WOOD2); for (const x of [-2.05, 2.05]) P.box(0.08, 0.42, 0.28, x, 0.21, s * 0.85, WOOD); }      // (the benches on their legs)
    for (const s of [-1, 1]) for (const x of [-1.95, 1.95]) P.box(0.5, 0.28, 0.3, x, 0.99, s * 0.18, WOOD, 0, s * 0.3);        // (the shtenders)
    return P.geo();
}
const SEATX = [-1.95, -0.65, 0.65, 1.95];

// ── build ────────────────────────────────────────────────────────────────
function build(rt) {
    ROOM.rt = rt;
    const P = rt.data.P = plan();
    const V = rt.data.V = { P, t: 0, beat: 0, beats: {}, front: 0, in: false, settled: false, mem: [], walkers: [], vape: 0, nod: 0, stats: { staring: 0, buried: 0 }, lunch: !!SAVE.lunch, pop: [], said: pool(["Whoa. It's… a lot of hats.", "Okay. Big building. Very… brown. Everyone's very busy.", "Walk in like you belong. Walk in like you belong."]) };
    rt.root.visible = false;
    rt.cols.length = 0;
    rt.bounds = { x0: DX0 + 0.45, x1: X1 - 0.45, z0: ZB + 0.9, z1: ZF - 0.5 };          // (wider than the hall: the dining wing)
    const own = rt.own.bind(rt), add = o => rt.add(o);
    const col = (id, x0, x1, z0, z1) => rt.cols.push({ id, x0, x1, z0, z1, on: true });
    const set = rt.set;
    flatSun(set);
    set.hemi.color.set(P.quiet ? "#E8E4F2" : "#FFF3DC"); set.hemi.intensity = P.quiet ? 1.05 : 1.45;
    set.sun.color.set("#FFF1D6"); set.sun.intensity = 0.6;
    for (const [n, x, z, I] of [["l1", 0, 4, 6], ["l2", 0, -24, 8], ["l3", 0, -42, 6], ["l4", -10.5, -2.5, 3.5], ["l5", -18.8, -14.4, 4.5]]) { const l = rt.pointLight(n, "#FFE9C4", I, 26, 1.4, n !== "l1"); l.position.set(x, CEIL - 1.0, z); }

    // ── the shell (walls, floor, ceiling): ONE mesh under rt.root, so the camera clips to it ──
    const S = new Pile();
    S.box(X1 - X0, 0.1, ZF - ZB, 0, -0.05, (ZF + ZB) / 2, "#C9A878");                                   // the floor
    S.box(X1 - X0, 0.1, 16, 0, -0.04, 2, "#B8946A");                                                      // (the lobby: darker boards)
    S.box(X1 - X0, 0.2, ZF - ZB, 0, CEIL + 0.1, (ZF + ZB) / 2, "#EFE6D2");                                // the ceiling
    S.box(X1 - X0, CEIL, 0.3, 0, CEIL / 2, ZB - 0.15, CREAM);                                             // the back wall
    S.box(0.3, CEIL, ZF - ZB, X1 + 0.15, CEIL / 2, (ZF + ZB) / 2, "#EADFC4");
    // the left wall, with the dining room's doorway (z DZ0…DZ1) — and the dining wing beyond it (x DX0 … X0)
    S.box(0.3, CEIL, ZF - DOOR1, X0 - 0.15, CEIL / 2, (ZF + DOOR1) / 2, "#EADFC4").box(0.3, CEIL, DOOR0 - ZB, X0 - 0.15, CEIL / 2, (DOOR0 + ZB) / 2, "#EADFC4").box(0.3, CEIL - 2.8, DOOR1 - DOOR0, X0 - 0.15, 2.8 + (CEIL - 2.8) / 2, (DOOR0 + DOOR1) / 2, "#EADFC4");
    col("wallL1", X0 - 0.32, X0 + 0.02, DOOR1, ZF + 1); col("wallL2", X0 - 0.32, X0 + 0.02, ZB - 1, DOOR0);   // (the hall's left wall: only the doorway is open)
    col("voidN", DX0 - 1, X0 - 0.3, DZ1, ZF + 1); col("voidS", DX0 - 1, X0 - 0.3, ZB - 1, DZ0);              // (outside the dining wing)
    S.box(X0 - DX0, 0.1, DZ1 - DZ0, (X0 + DX0) / 2, -0.05, (DZ0 + DZ1) / 2, "#B8946A").box(X0 - DX0, 0.2, DZ1 - DZ0, (X0 + DX0) / 2, CEIL + 0.1, (DZ0 + DZ1) / 2, "#EFE6D2");
    S.box(0.3, CEIL, DZ1 - DZ0, DX0 - 0.15, CEIL / 2, (DZ0 + DZ1) / 2, "#E9DCC0").box(X0 - DX0, CEIL, 0.3, (X0 + DX0) / 2, CEIL / 2, DZ1 + 0.15, "#E9DCC0").box(X0 - DX0, CEIL, 0.3, (X0 + DX0) / 2, CEIL / 2, DZ0 - 0.15, "#E9DCC0");
    for (const x of [-21, -17]) S.box(1.6, 2.4, 0.06, x, 3.0, DZ0 + 0.02, "#B9DCF2");

    // the front wall with the doorway (x ±1.7)
    S.box(X1 - 1.7, CEIL, 0.3, (X1 + 1.7) / 2, CEIL / 2, ZF + 0.15, BRICK); S.box(1.7 - X0, CEIL, 0.3, (X0 - 1.7) / 2, CEIL / 2, ZF + 0.15, BRICK);
    S.box(3.4, CEIL - 3.6, 0.3, 0, 3.6 + (CEIL - 3.6) / 2, ZF + 0.15, BRICK);
    S.box(0.25, 3.6, 0.4, -1.75, 1.8, ZF + 0.1, "#EFE8D8").box(0.25, 3.6, 0.4, 1.75, 1.8, ZF + 0.1, "#EFE8D8").box(3.75, 0.3, 0.4, 0, 3.75, ZF + 0.1, "#EFE8D8");
    // into the beis: a COLONNADE (ci/yeshiva2: a solid wall with one arch hid the hall — from the lobby you saw a slot, and
    //  just inside, the camera sat behind the wall: half a phone of beige). Six columns under a beam: the hall is in view.
    S.box(X1 - X0, CEIL - 4.4, 0.5, 0, 4.4 + (CEIL - 4.4) / 2, ZARCH, CREAM);
    S.box(-7 - X0, 4.4, 0.4, (X0 - 7) / 2, 2.2, ZARCH, CREAM); col("cofBack", X0, -7, ZARCH - 0.2, ZARCH + 0.2);              // (the coffee room's back wall)
    S.box(X1 - 7.2, 4.4, 0.4, (X1 + 7.2) / 2, 2.2, ZARCH, CREAM); col("stairBack", 7.2, X1, ZARCH - 0.2, ZARCH + 0.2);       // (behind the stairs)
    for (const x of [-3.4, 3.4]) { S.box(0.62, 4.4, 0.62, x, 2.2, ZARCH, "#EFE8D8"); S.box(0.85, 0.28, 0.85, x, 0.14, ZARCH, "#CFC8B8"); col("colA" + x, x - 0.36, x + 0.36, ZARCH - 0.36, ZARCH + 0.36); }
    // the coffee room (left): walls at x −7 (a doorway z −3.2 … −0.2) and z 1
    S.box(0.3, CEIL, 2.8, -7, CEIL / 2, -4.6, CREAM).box(0.3, CEIL, 1.2, -7, CEIL / 2, 0.4, CREAM).box(0.3, CEIL - 2.8, 3.0, -7, 2.8 + (CEIL - 2.8) / 2, -1.7, CREAM);
    S.box(7, CEIL, 0.3, -10.5, CEIL / 2, 1, CREAM);
    col("cofE1", -7.2, -6.8, ZARCH, -3.2); col("cofE2", -7.2, -6.8, -0.2, 1.2); col("cofS", X0, -7, 0.85, 1.15);
    // the stair bay (right): a rail along x 7.2, the stairs rising to a landing + the dorm door
    S.box(0.1, 0.95, 7, 7.2, 0.48, -2.5, WOOD2); col("rail", 7.05, 7.35, ZARCH, 1.1);
    for (let i = 0; i < 10; i++) S.box(6.4, 0.32 * (i + 1), 0.62, 10.6, 0.16 * (i + 1), 0.5 - i * 0.65, i % 2 ? "#BDB09A" : "#CFC4AE");
    col("stairs", 7.35, X1, ZARCH, 1.4);
    S.box(1.4, 2.4, 0.12, 12.4, 3.2 + 1.2, ZARCH + 0.5, "#4A3322");                                       // the dorm door (on the landing, 3.2 m up)
    // windows on the side walls (light) + tall windows on the back wall
    for (const z of [-12, -20, -28, -36, -44]) for (const x of [X0 + 0.02, X1 - 0.02]) S.box(0.06, 2.8, 1.5, x, 3.2, z, "#B9DCF2");
    for (const x of [-10, -6, 6, 10]) S.box(1.5, 2.8, 0.06, x, 3.4, ZB + 0.02, "#B9DCF2");
    const shell = new THREE.Mesh(own(S.geo()), own(VC()));
    shell.receiveShadow = false;
    // (the engine raycasts rt.root for the camera: the shell IS the root)
    rt.root.removeFromParent(); rt.root = new THREE.Group(); rt.root.add(shell); add(rt.root);

    // ── furniture (one merged mesh, not raycast) ──
    const F = new Pile();
    // pillars in the row gaps (x ±8.25, z between rows)
    const PIL = [];
    for (const x of [-8.25, 8.25]) for (let i = 0; i < 10; i += 2) { const z = -10 - 3.4 * i - 1.7; PIL.push([x, z]); F.box(0.7, CEIL, 0.7, x, CEIL / 2, z, "#EFE8D8").box(0.9, 0.3, 0.9, x, 0.15, z, "#CFC8B8"); col("pil" + PIL.length, x - 0.4, x + 0.4, z - 0.4, z + 0.4); }
    V.pillars = PIL;
    // the aron kodesh: never interactive (a cabinet behind its parochet; white on a fast day)
    F.box(5.0, 0.3, 1.8, 0, 0.15, ZB + 1.2, WOOD2).box(4.2, 4.4, 0.8, 0, 2.5, ZB + 0.55, WOOD).box(3.4, 3.4, 0.06, 0, 2.2, ZB + 1.0, P.fast ? "#F4F1EA" : "#7B1E3A");
    F.box(0.3, 4.5, 0.4, -2.2, 2.5, ZB + 0.9, WOOD2).box(0.3, 4.5, 0.4, 2.2, 2.5, ZB + 0.9, WOOD2).box(4.9, 0.4, 0.5, 0, 4.9, ZB + 0.9, WOOD2).box(2.4, 0.07, 0.07, 0, 3.4, ZB + 1.05, "#D4AF37");
    col("aron", -2.6, 2.6, ZB, ZB + 2.0);
    // the shiur platform + the rosh yeshiva's chair + a table (just in front of the aron, off to the side)
    F.box(5.2, 0.4, 2.6, PLAT.x + 6.0, 0.2, PLAT.z, WOOD2).box(0.9, 1.2, 0.8, PLAT.x + 6.0, 1.0, PLAT.z - 0.3, WOOD).box(0.6, 0.08, 0.6, PLAT.x + 6.0, 0.8, PLAT.z + 0.25, WOOD2);
    F.box(1.0, 0.1, 1.0, PLAT.x + 4.8, 0.85, PLAT.z + 0.1, "#3E2A1B").box(0.1, 0.9, 0.1, PLAT.x + 4.5, 0.4, PLAT.z, WOOD);
    col("plat", PLAT.x + 3.3, PLAT.x + 8.6, PLAT.z - 1.4, PLAT.z + 1.4);
    // the blackboard (a frame; the chalk is a canvas plane below)
    F.box(5.4, 2.4, 0.12, 10.6, 2.4, ZB + 0.12, "#2E3B33"); F.box(5.6, 2.6, 0.08, 10.6, 2.4, ZB + 0.06, WOOD);
    // the coat-and-hat wall (left, lobby front) — a rail + the hooks (the hats are instanced below)
    F.box(0.2, 2.6, 6.4, X0 + 0.1, 1.6, 5.4, WOOD).box(0.4, 0.1, 6.2, X0 + 0.3, 2.4, 5.4, WOOD2).box(0.4, 0.1, 6.2, X0 + 0.3, 1.6, 5.4, WOOD2).box(0.4, 0.1, 6.2, X0 + 0.3, 0.8, 5.4, WOOD2);
    // the notice board (right, lobby front)
    F.box(0.12, 2.4, 5.6, X1 - 0.08, 1.9, 5.4, "#8D6E4F");
    // the mashgiach's desk + a stool (the lobby's middle)
    F.box(2.6, 0.12, 1.0, 3.4, 0.95, 0.9, WOOD2).box(2.4, 0.9, 0.9, 3.4, 0.45, 0.9, WOOD).box(0.5, 0.06, 0.5, 4.2, 0.55, 2.0, WOOD2).box(0.08, 0.55, 0.08, 4.2, 0.27, 2.0, WOOD);
    col("desk", 2.0, 4.8, 0.3, 1.5);
    // the coffee room: a counter, the urn, cups, a sign
    F.box(5.4, 0.95, 0.9, -10.4, 0.48, -5.3, "#9AA4AD").box(5.5, 0.07, 1.0, -10.4, 0.98, -5.3, "#CFD8DC").cyl(0.28, 0.7, -11.6, 1.38, -5.3, "#B0BEC5", 10).cyl(0.2, 0.3, -9.0, 1.2, -5.3, "#E0E0E0", 8);
    for (let i = 0; i < 8; i++) F.cyl(0.07, 0.12, -10.0 + i * 0.22, 1.08, -5.0, i % 2 ? "#FFFFFF" : "#E53935", 6);
    col("coffee", -13.3, -7.4, -5.9, -4.7);
    // the dorm-pizza stack, a fridge of forty lunches
    F.box(1.1, 2.0, 0.8, -12.6, 1.0, 0.4, "#E8E8EA"); col("fridge", -13.3, -12.0, -0.1, 0.9);
    // the corner table (a vort): a sponge cake, a bottle, plastic cups
    F.box(1.6, 0.08, 1.0, 11.8, 0.78, -10.2, "#F7F3EA").box(1.5, 0.76, 0.9, 11.8, 0.38, -10.2, "#EFEADD").box(0.4, 0.14, 0.3, 11.4, 0.89, -10.2, "#E8C97A").cyl(0.06, 0.3, 12.2, 0.98, -10.2, "#2E7D32", 6);
    col("vort", 10.9, 12.8, -10.8, -9.6);
    // the lobby's own bench by the window + a rubber plant
    F.box(2.4, 0.1, 0.5, -5.2, 0.45, 8.8, WOOD2).box(0.12, 0.4, 0.4, -6.2, 0.2, 8.8, WOOD).box(0.12, 0.4, 0.4, -4.2, 0.2, 8.8, WOOD);
    // the dining room's kitchen hatch: a steel counter + trays (kugel, potatoes) — at lunch full, otherwise wiped clean
    F.box(0.8, 1.0, 6.0, DX0 + 0.5, 0.5, -14.4, "#9AA4AD").box(0.9, 0.06, 6.1, DX0 + 0.5, 1.02, -14.4, "#CFD8DC");
    if (P.lunch) for (let i = 0; i < 5; i++) F.box(0.5, 0.08, 0.7, DX0 + 0.5, 1.09, -16.6 + i * 1.1, i % 2 ? "#D4A055" : "#E8C97A");
    col("hatch", DX0 - 1, DX0 + 0.95, -17.5, -11.3);
    const furn = new THREE.Mesh(own(F.geo()), own(VC())); add(furn);

    // the chalk on the blackboard + the notice board's notes (canvas planes)
    // (ci/yeshiva2: the shiur's topic, the blackboard and the notice board change with the real day — the same for everyone)
    const day = Math.floor(Date.now() / 864e5);
    V.topic = D.SHIUR[day % D.SHIUR.length];
    const bb = textPlane(V.topic.board || D.BOARD, { w: 5.0, h: 2.0, bg: "#2E3B33", fg: "#F5F5EF", font: 46 }); bb.position.set(10.6, 2.4, ZB + 0.2); own(bb.material, bb.material.map); add(bb);
    const notes = [0, 1, 2, 3].map(i => D.NOTICE_SHORT[(day * 3 + i * 5) % D.NOTICE_SHORT.length]);
    const nb = textPlane(notes, { w: 4.6, h: 1.8, bg: "#EFE6C8", fg: "#4E342E", font: 34 });
    nb.rotation.y = -Math.PI / 2; nb.position.set(X1 - 0.16, 1.9, 5.4); own(nb.material, nb.material.map); add(nb);

    // ── instanced: the tables + the crowd + the hats ──
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SC = new THREE.Vector3(1, 1, 1), PV = new THREE.Vector3(), UP = THREE.Object3D.DEFAULT_UP;
    const tables = [];
    for (const x of [-11.0, -5.5, 5.5, 11.0]) for (let i = 0; i < 11; i++) if (!(x === 11.0 && i === 0) && !(x === -11.0 && i === 1)) tables.push([x, -10 - 3.4 * i]);      // (the corner's the vort's; one table's room is the way to the dining room)
    // the dining room's tables (crowd.js fills them at lunch only — rnd is skipped below; a separate list)
    const dining = [[-19.0, -10.6], [-19.0, -14.2], [-19.0, -17.8]];
    for (const [x, z] of dining) tables.push([x, z]);
    V.dining = dining;
    V.tables = tables;
    const it = new THREE.InstancedMesh(own(tableGeo()), own(VC()), tables.length);
    tables.forEach(([x, z], i) => { M4.compose(PV.set(x, 0, z), Q.identity(), SC); it.setMatrixAt(i, M4); col("tbl" + i, x - TBL_L / 2, x + TBL_L / 2, z - 1.15, z + 1.15); });
    add(it);
    // a hundred black hats on the hook wall (rows of 20 along z)
    const hg = new Pile().cyl(0.15, 0.04, 0, 0, 0, "#111114", 8).cyl(0.1, 0.16, 0, 0.1, 0, "#111114", 8, 0.095).geo();
    const ih = new THREE.InstancedMesh(own(hg), own(VC()), 101);
    for (let i = 0; i < 100; i++) { M4.compose(PV.set(X0 + 0.45, 0.95 + Math.floor(i / 20) * 0.4, 2.5 + (i % 20) * 0.3), Q.setFromAxisAngle(UP, Math.PI / 2), SC); ih.setMatrixAt(i, M4); }
    M4.makeScale(0, 0, 0); ih.setMatrixAt(100, M4);                                                       // (the empty hook's hat: the one she returns)
    add(ih); V.hats = ih;
    // the crowd (ci/yeshiva2, crowd.js): every seat of every table + standing groups — packed, moving, ~8 draw calls
    let rs = 11; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    const RIG_SEATS = [[-3.55, -19.3], [-3.55, -21.1], [3.55, -36.3], ...USE_SEATS.map(s => [s.x, s.z])];          // (the chavrusas + Yossi sit HERE — nobody else; + the seats she can take, ci/roomuse)
    V.rigSeats = RIG_SEATS;
    V.plat = { x: PLAT.x + 5, z: PLAT.z };
    const dinSeat = (x, z) => x < X0;
    buildCrowd(rt, V, { tables, fill: P.fill, rnd, skip: (x, z) => RIG_SEATS.some(([a, c]) => Math.hypot(a - x, c - z) < 0.5) || (dinSeat(x, z) && !P.lunch), standers: standers(P, rnd) });
    for (const m of V.mem) if (m.x < X0 && m.kind === "sit") m.act = m.act === "argue" ? "argue" : "sip";       // (at lunch: eating — the arm goes to the mouth)
    for (const m of V.mem) if (m.kind === "stand") col("st" + m.bi, m.x - 0.28, m.x + 0.28, m.z - 0.28, m.z + 0.28);
    // the corner vort: four friends round a table; on Purim / Simchas Torah the whole room is in a better mood
    V.vortN = P.party ? 8 : 4;
    // ── the cast ──
    cast(rt, V, P);
    hotspots(rt, V, P);
    useThings(rt, V, P);
    rt.spots.door = { x: 0, z: ZF - 0.7, ry: Math.PI };
    // (ci/yeshiva2: she walked in and appeared 10 m inside, mid-lobby, FACING THE STREET DOOR — not one bochur on screen.
    //  She comes in at the door, facing the hall; the camera starts behind her.)
    rt.lulu.obj.position.set(0, 0, ZF - 3.4); rt.lulu.obj.rotation.y = Math.PI;      // (3.4 m in: room for the camera behind her)
    emit("yeshiva:enter", { kind: P.key });
    HUM.start(P.quiet ? 0.018 : P.party ? 0.07 : 0.05);              // (the hum of a hundred arguments — quieter on Shabbos / a fast)
    SAVE.visits++; saveSoon();
    rt.wait(4.2).then(() => { if (!rt.disposed && (V.beats[2] == null || V.t - V.beats[2] > 3.5)) rt.bubble(V.said(), rt.lulu.obj, 3.2); });      // (after the lobby's lines + the hush: not on top of them)
}

// ── small props (code-built, shared per room) ─────────────────────────────
function prop(kind) {
    const P = new Pile();
    if (kind === "book") P.box(0.22, 0.04, 0.3, 0, 0, 0, "#3B2412").box(0.2, 0.05, 0.28, 0, 0.02, 0, "#F1E9D6");
    else for (let i = 0; i < 7; i++) P.cyl(0.045, 0.1, 0, 0.09 * i, 0, i % 2 ? "#FFFFFF" : "#F5F0E8", 6, 0.055);      // a leaning tower of coffee cups
    const m = new THREE.Mesh(P.geo(), VC()); m.castShadow = false;
    return m;
}

// ── people ───────────────────────────────────────────────────────────────
const BLK = { Top: "#1D1D22", Bottom: "#1D1D22", Shoes: "#111111", Kippah: "#111111" };
function cast(rt, V, P) {
    const mk = (id, key, x, z, ry, o = {}) => { const r = rt.person(id, key, { x, z, ry }, Object.assign({ faceLulu: false, colors: BLK, collide: false }, o)); r.far = true; return r; };
    const shirt = c => ({ Top: c, Bottom: "#1D1D22", Shoes: "#111111", Kippah: "#111111" });
    const mash = mk("mash", "hillelPerson", 10.5, -3.0, Math.PI, { name: "The mashgiach", colors: { Top: "#26262B", Bottom: "#26262B", Tie: "#4E342E" } });
    mash.p.obj.visible = false; rt.hold(mash.p, "Clipboard", { y: -0.45, z: 0.1 });
    // (the car-knower + the shidduch-list guy are crowd members now — standers.SPECIAL: a rig is ~17 draw calls)
    if (!P.quiet) mk("pizza", "npcMan", 6.6, 5.6, -Math.PI / 2, { name: "The pizza guy", colors: { Top: "#C62828", Bottom: "#37474F" } });
    mk("vape", "npcMan", 10.2, -1.45, -Math.PI / 2, { name: "A bochur on the stairs", colors: shirt("#E3EAF3"), pose: { sit: true }, y: 0.95 });      // (on the 4th step: its top is 1.28 m)
    mk("cA", "npcMan", -3.55, -19.3, Math.PI, { name: "A chavrusa", colors: shirt("#F4F4F6"), pose: { sit: true, talk: true }, y: 0.12 });
    mk("cB", "npcMan", -3.55, -21.1, 0, { name: "His chavrusa", colors: shirt("#E9EEF5"), pose: { sit: true, talk: true }, y: 0.12 });
    const sl = mk("sleep", "npcMan", 3.55, -36.3, Math.PI, { name: "Yossi (asleep)", colors: shirt("#F1ECE0"), pose: { sit: true }, y: 0.12 });
    sl.post = (p) => { if (p.limbs.Body) p.limbs.Body.rotateX(0.75); };
    mk("pillar", "npcMan", -4.2, -11.7, -Math.PI / 2, { name: "A bochur", colors: shirt("#F4F4F6") });
    const hid = mk("hider", "npcMan", 3.0, -16.5, Math.PI, { name: "A bochur (a shtender)", colors: shirt("#E3EAF3") }); hid.p.obj.visible = false;
    if (P.shiur) { const rosh = mk("rosh", "hillelPerson", PLAT.x + 4.8, PLAT.z + 0.55, Math.PI, { name: "The rosh yeshiva", colors: { Top: "#202024", Bottom: "#202024", Tie: "#202024" }, pose: { sit: true, talk: true }, y: 0.4 }); rosh.p.obj.rotation.y = Math.PI; }
    // people who WALK (ci/yeshiva2): a bochur pacing with a sefer down the aisle, someone carrying a tower of coffee cups
    // from the coffee room into the beis and back; the hush stops them in their tracks (they turn away, very interested
    // in a pillar), then they carry on. And a head that pops out of the dorm door upstairs (the dorm peek).
    const pacer = mk("pacer", "npcMan", 1.75, -13, Math.PI, { name: "A bochur pacing", colors: shirt("#E9EEF5") });
    pacer.path = [[1.75, -12.5], [1.75, -43]]; pacer.speed = 0.75; rt.hold(pacer.p, prop("book"), { y: -0.36, z: 0.18, rx: -0.9 });
    if (!P.fast) {
        const cups = mk("cups", "npcMan", -8.2, -2.4, Math.PI / 2, { name: "The coffee run", colors: shirt("#F4F4F6") });
        cups.path = [[-8.6, -2.0], [-1.75, -3.0], [-1.75, -15.6], [-1.75, -24.0], [-1.75, -3.0]]; cups.speed = 1.05; cups.loop = true;
        rt.hold(cups.p, prop("cups"), { y: -0.22, z: 0.22, rx: -1.45 });
    }
    const dorm = mk("dormguy", "npcMan", 12.4, -5.3, 0, { name: "A head (upstairs)", colors: shirt("#F4F4F6"), y: 3.2 });
    dorm.p.obj.visible = false; dorm.hide = true;
    V.cast = true;
}

/** Two of the cast stand in the lobby as crowd members (cheap), with their own ✋ and lines. */
export const SPECIAL = {
    carguy: { id: "carguy", x: -6.0, z: 2.2, ry: Math.PI / 2, act: "talk", tint: "#ffffff", name: "The guy who knows every car" },
    shid: { id: "shid", x: 12.0, z: 2.6, ry: Math.PI / 2, act: "phone", tint: "#dfe7f0", name: "The shidduch-list guy" },
};
const AT = (sp, y = 0.4) => new THREE.Vector3(sp.x, y, sp.z);
// ── the standing crowd (crowd.js): groups in the lobby, the aisle, at the pillars, a queue in the coffee room ──
// (the walk from the door down the middle stays clear: |x| < 1.6)
function standers(P, rnd) {
    const out = [], g = (pts, act, face) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
        for (const [x, z] of pts) out.push({ x, z, ry: face != null ? face : Math.atan2(cx - x, cz - z), act: typeof act === "function" ? act() : act }); };
    const any = () => { const r = rnd(); return r < 0.45 ? "argue" : r < 0.7 ? "phone" : "talk"; };
    for (const sp of Object.values(SPECIAL)) out.push(Object.assign({}, sp));
    // the lobby
    g([[-3.6, 4.4], [-4.5, 5.2], [-3.0, 5.6]], any);                                  // three by the bench
    g([[-11.2, 8.7], [-10.3, 9.0], [-10.8, 7.9]], any);                               // by the hat wall's end
    g([[9.6, 7.7], [10.4, 8.4], [9.2, 8.6]], any);                                    // by the notice board
    g([[-5.4, -1.2], [-5.2, -2.3]], "phone", -Math.PI / 2);                           // waiting outside the coffee room
    g([[2.3, 3.6], [3.0, 4.4]], any);
    // the coffee room: the line for the urn (facing the counter) + two at the fridge
    if (!P.fast) { for (let i = 0; i < 4; i++) out.push({ x: -12.6 + i * 0.85, z: -4.2, ry: Math.PI, act: i % 2 ? "phone" : "talk" }); g([[-12.0, -1.2], [-11.2, -0.8]], any); }
    // the hall's aisle: pairs arguing at the table ends (both sides, never on the middle walk)
    for (const [x, z] of [[-2.5, -12.9], [2.5, -17.0], [-2.5, -26.5], [2.5, -30.4], [-2.5, -40.1]]) g([[x, z + 0.45], [x, z - 0.45]], "argue");
    // at the pillars (a bochur with a sefer, a conversation)
    for (const [x, z] of [[-8.25, -11.7], [8.25, -18.5], [-8.25, -25.3], [8.25, -32.1], [-8.25, -38.9]]) out.push({ x, z: z + 0.75, ry: Math.PI, act: "book" });
    // by the platform (not in the shiur: a knot of bochurim with a question nobody can answer)
    if (!P.shiur) g([[-6.2, -45.6], [-5.4, -46.3], [-6.4, -46.6], [-5.6, -45.4]], "argue");
    else for (let i = 0; i < 6; i++) out.push({ x: 2.0 + i * 0.7, z: -42.6, ry: Math.atan2(PLAT.x + 5 - (2.0 + i * 0.7), PLAT.z + 42.6), act: "talk" });     // (standing room only)
    if (P.party) g([[-1.9, -8.4], [1.9, -8.4], [-2.2, -9.3], [2.2, -9.3]], "argue");
    return out;
}

// ── the five beats ───────────────────────────────────────────────────────
function say(rt, id, text, secs = 2.6) { const r = rt.byId[id]; if (r && r.p.obj.visible) rt.bubble(text, r.p.obj, secs); }
function waveTick(rt, V, dt) {
    if (V.guest) return guestTick(rt, V, dt);             // (the room is reacting to SOMEONE ELSE walking in: her own beats wait)
    const L = rt.lulu.obj.position, P = V.P;
    // (ci/yeshiva2: it used to start only once she was IN the beis, at seats 5–16 m off to the sides — on a phone you
    //  barely saw it. Now the hush starts a step inside the front door and spreads out from HER through the lobby, the
    //  colonnade and down the whole hall: every head turns to look, then snaps down into the Gemara as it passes.)
    if (!V.in && L.z < ZF - 2.4 && !V.settled) { V.in = true; V.front = 0; shareWave(V); }
    if (V.shareT0 != null && !V.sent) shareWave(V);
    if (V.in) V.front += dt * 8.5;
    if (V.in && !V.settled) HUM.level(V.front > 6 ? 0.14 : 1 - V.front / 7);
    // beat 1 — the doorway: the nearest stop mid-word, the lobby goes quiet
    if (V.beat < 1 && L.z < ZF - 2.4) {
        V.beat = 1; V.beats[1] = V.t;
        // (one at a time — all at once they piled up into one unreadable stack on a phone)
        [rt.byId.pizza && rt.byId.pizza.p.obj, AT(SPECIAL.shid), AT(SPECIAL.carguy)].forEach((at, i) => { if (at) rt.wait(0.2 + i * 0.85).then(() => { if (!rt.disposed) rt.bubble(D.BEAT.lobby[i % 3], at, 1.6); }); });
        if (rt.byId.pizza) rt.byId.pizza.stop = 2.6;
        rt.wait(2.9).then(() => { if (!rt.disposed) rt.bubble(pick(D.BEAT.hush), new THREE.Vector3(0, 0.2, ZARCH + 3), 3.0, { size: 1.15 }); });
    }
    // beat 2 — heads snap to their Gemaras: the hall, as she reaches the columns
    if (V.beat < 2 && L.z < ZARCH + 3.5) { V.beat = 2; V.beats[2] = V.t; rt.bubble(D.BEAT.snap, new THREE.Vector3(0, 0.2, ZARCH - 5), 3.6, { size: 1.35 }); if (rt.byId.cA) rt.byId.cA.pose = { sit: true }; if (rt.byId.cB) rt.byId.cB.pose = { sit: true }; }
    // beat 3 — a bochur walks into a pillar; one hides behind a shtender
    if (V.beat < 3 && L.z < -12) {
        V.beat = 3; V.beats[3] = V.t;
        const pr = rt.byId.pillar; if (pr) pr.go = { x: -7.7, z: -11.7, t: 0, then: "bonk" };
        const h = rt.byId.hider; if (h) { h.p.obj.visible = true; h.p.obj.scale.y = 0.68; rt.bubble(pick(D.BEAT.hider), h.p.obj, 3.2); }
    }
    // beat 4 — "mashgiach!": he appears with a clipboard and walks over
    if (V.beat < 4 && (L.z < -24 || (V.beats[3] != null && V.t - V.beats[3] > 9))) {
        V.beat = 4; V.beats[4] = V.t;
        const mg = rt.byId.mash;
        if (mg) { mg.p.obj.visible = true; mg.p.obj.position.set(2.8, 0, ZARCH + 0.4); mg.go = { x: 0, z: 0, t: 0, then: "ask", follow: true }; }
        const c = rt.byId.cB; if (c) rt.bubble(pick(D.BEAT.psst), c.p.obj, 2.6);
    }
    // the mashgiach walks to her (a polite 2.6 m/s), then asks
    const mg = rt.byId.mash;
    if (mg && mg.go && mg.go.follow && !rt.busy && !ctx.dialogOpen) {
        const o = mg.p.obj, dx = L.x - o.position.x, dz = L.z - o.position.z, d = Math.hypot(dx, dz);
        if (d > 2.2) { const s = Math.min(2.6 * dt, d - 2.0); o.position.x += dx / d * s; o.position.z += dz / d * s; o.rotation.y = Math.atan2(dx, dz); mg.pose = { walk: 2.4 }; }
        else { mg.pose = {}; o.rotation.y = Math.atan2(dx, dz); mg.go = null; mashgiachAsks(rt, V); }
    }
}
async function mashgiachAsks(rt, V) {
    const mg = rt.byId.mash, P = V.P, carrying = !!SAVE.lunch;
    rt.busy = true;
    try {
        const asked = rt.choose("The mashgiach", D.MASHGIACH.hello, D.MASHGIACH.options, { person: mg, emoji: "📋", color: "#4E342E" });
        const i = force.answer != null ? force.answer : await asked;        // (force.answer: tests pick an option)
        if (i === 0) { await rt.say("The mashgiach", carrying ? D.MASHGIACH.lunch : D.MASHGIACH.noLunch, { person: mg, emoji: "📋" }); }
        else if (i === 1) await rt.say("The mashgiach", D.MASHGIACH.look, { person: mg, emoji: "📋" });
        else if (i === 2) await rt.say("The mashgiach", D.MASHGIACH.entrance, { person: mg, emoji: "📋" });
        else {
            await rt.say("The mashgiach", D.MASHGIACH.leave, { person: mg, emoji: "📋" });
            V.settled = true; HUM.level(1); emit("stat", { id: "yeshivaWaves", n: 1 }); SAVE.waves++; saveSoon();
            rt.busy = false;
            await rt.walkTo(0, ZF - 1.2, 14);
            if (!rt.disposed) { rt.bubble(D.MASHGIACH.goodbye, mg.p.obj, 3.0); rt.leave(); }
            return;
        }
        // beat 5 — he's settled it: the room hums back
        V.beat = 5; V.settled = true; V.beats[5] = V.t; SAVE.waves++; saveSoon();
        HUM.level(1);                                                    // (the hum comes back)
        emit("stat", { id: "yeshivaWaves", n: 1 });
        rt.bubble(D.MASHGIACH.clip, mg.p.obj, 3.2);
        rt.wait(2.2).then(() => { if (!rt.disposed) rt.bubble(pick(D.BEAT.settle), rt.lulu.obj, 4.0); });
        mg.stay = { x: L2(rt).x - 3, z: L2(rt).z + 1.5 };
    } finally { rt.busy = false; }
}
const L2 = rt => rt.lulu.obj.position;

// ── 👀 the wave is seen by EVERYONE in the room (ci/yeshivawave — the owner: "every single aspect is multiplayer viewable")
// When she walks in, ONE small reliable event (multiplayer's ctx.mp.event; the relay keeps it 20 s for late joiners) says
// so, stamped on the shared world clock. Every other screen whose player is inside the same town's yeshiva runs the
// same beats for the NEWCOMER — the lobby stops mid-word, the hush rolls out from her, the hall snaps into its books,
// the mashgiach walks over to HER (not to the one watching), then the room hums back — timed from that world-clock
// stamp, not from when the event arrived, so both screens hush, snap and recover together. The walker's own entry line
// and the mashgiach's question stay hers; the watcher only sees them happen. Pays nothing; once per entry.
const ROOM = { rt: null };
const GUEST = { snap: 2.2, mash: 7, end: 17, walk: 1.4, late: 18 };          // (s after the newcomer's step inside)
const zoneNow = () => (ctx.town && ctx.town.active ? ctx.town.id || "" : "");
const wnow = () => (ctx.worldClock ? ctx.worldClock.now() : Date.now());
function shareWave(V) {
    if (V.sent) return;
    // (not while her connection is still hopping from the road's rooms to the town's — a slow phone walks in first, and nobody
    //  inside ever heard of her: it waits for the right room, ≤ 8 s, with the moment she really stepped in)
    if (V.shareT0 == null) V.shareT0 = Math.round(wnow());
    if (ctx.mp && ctx.mp.inPlace && !ctx.mp.inPlace() && wnow() - V.shareT0 < 8000) return;
    V.sent = true;
    try { if (ctx.mp && ctx.mp.event) ctx.mp.event("ywave", { r: "", z: zoneNow(), t0: V.shareT0 }); } catch (e) { console.error("[yeshiva] share", e); }
}
/** Someone else walked in: start the room's reaction to her on my screen (if I'm inside the same yeshiva and calm). */
export function guestWave(d, peer = null) {
    const rt = ROOM.rt;
    if (!rt || rt.disposed || !rt.ready || ctx.state !== "interior" || !d || typeof d.t0 !== "number") return false;
    if ((d.z || "") !== zoneNow() || (d.r || "") !== "") return false;                 // (another town's / another copy's yeshiva)
    const pin = peer && peer.in;
    if (Array.isArray(pin) && pin[0] && pin[0] !== "yeshiva") return false;            // (she's in another room by now)
    const V = rt.data.V, el = (wnow() - d.t0) / 1000;
    if (el > GUEST.late || el < -5) return false;                                    // (too old: she's long settled in)
    if (V.guest || (V.in && !V.settled) || rt.busy || ctx.dialogOpen) return false;   // (my own wave is still on — we walked in together — or one already runs)
    // (heard late — a slow phone, a slow line: it still plays through, never cut off as it starts)
    V.guest = { end: Math.max(GUEST.end, el + 12), t0: d.t0, id: peer && peer.id, focus: new THREE.Vector3(0, 0, ZF - 3.4), beat: 0, was: { in: V.in, settled: V.settled, front: V.front } };
    V.focus = V.guest.focus;
    V.in = true; V.settled = false; V.front = 0;
    V.guests = (V.guests || 0) + 1; V.lastGuest = V.guest;
    return true;
}
on("mp:event", e => { try { if (e && e.k === "ywave") guestWave(e.d, e.peer); } catch (err) { console.error("[yeshiva] wave in", err); } });

function guestTick(rt, V, dt) {
    const G = V.guest, el = Math.max(0, (wnow() - G.t0) / 1000), F = G.focus;
    // where she is: her published spot in the room when we have it, else walking in from the door at a walking pace
    const p = G.id != null && ctx.mp && ctx.mp.peerById ? ctx.mp.peerById(G.id) : null, a = p && p.in;
    if (Array.isArray(a) && a[0] === "yeshiva" && Number.isFinite(a[2]) && Number.isFinite(a[3])) F.set(a[2] / 100, 0, a[3] / 100);
    else F.set(0, 0, Math.max(ZARCH + 2, ZF - 3.4 - el * GUEST.walk));
    V.front = el * 8.5;
    HUM.level(V.front > 6 ? 0.14 : 1 - V.front / 7);
    if (G.beat < 1) {
        G.beat = 1;
        [rt.byId.pizza && rt.byId.pizza.p.obj, AT(SPECIAL.shid), AT(SPECIAL.carguy)].forEach((at, i) => { const w = 0.2 + i * 0.85 - el; if (at && w > -0.5) rt.wait(Math.max(0, w)).then(() => { if (!rt.disposed) rt.bubble(D.BEAT.lobby[i % 3], at, 1.6); }); });
        if (el < 2.9) rt.wait(2.9 - el).then(() => { if (!rt.disposed && V.guest === G) rt.bubble(pick(D.BEAT.hush), new THREE.Vector3(0, 0.2, ZARCH + 3), 3.0, { size: 1.15 }); });
    }
    if (G.beat < 2 && el >= GUEST.snap) { G.beat = 2; rt.bubble(D.BEAT.snap, new THREE.Vector3(0, 0.2, ZARCH - 5), 3.6, { size: 1.35 }); }
    // the mashgiach goes to the NEWCOMER (her question is hers — here he's just seen walking over and asking)
    const mg = rt.byId.mash;
    if (G.beat < 3 && el >= GUEST.mash && mg) {
        G.beat = 3; mg.stay = null;
        if (!mg.p.obj.visible) { mg.p.obj.visible = true; mg.p.obj.position.set(2.8, 0, ZARCH + 0.4); }
        G.mg = true;
    }
    if (G.mg && mg && G.beat < 4) {
        const o = mg.p.obj, dx = F.x - o.position.x, dz = F.z - o.position.z, dd = Math.hypot(dx, dz);
        // (by the CLOCK that times the whole scene, not the frame's capped step: on a slow phone he was still on his way when
        //  the room had already hummed back)
        const wdt = Math.max(dt, Math.min(1, el - (G.mgEl != null ? G.mgEl : el))); G.mgEl = el;
        if (dd > 2.2) { const st = Math.min(2.6 * wdt, dd - 2.0); o.position.x += dx / dd * st; o.position.z += dz / dd * st; o.rotation.y = Math.atan2(dx, dz); mg.pose = { walk: 2.4 }; }
        else { mg.pose = {}; o.rotation.y = Math.atan2(dx, dz); G.beat = 4; rt.bubble(D.MASHGIACH.hello, o, 3.4); }
    }
    // …and the room hums back (or she left: the same)
    const gone = a && a[0] !== "yeshiva" && el > 3;
    // (…not while he's still on his way over to her)
    if (gone || (el >= G.end && (G.beat >= 4 || el >= G.end + 10))) endGuest(rt, V);
}
function endGuest(rt, V) {
    const G = V.guest;
    if (!G) return;
    V.guest = null; V.focus = null;
    V.in = G.was.in; V.settled = true; V.front = G.was.front;
    HUM.level(1);
    const mg = rt.byId.mash;
    if (mg && mg.p.obj.visible) mg.stay = { x: G.focus.x + 1.4, z: G.focus.z + 1.0 };     // (he stays with the newcomer)
    V.guestsDone = (V.guestsDone || 0) + 1;
}

// ── ✋ seats she can take (ci/roomuse): one quiet seat in the back row of the beis medrash (sitting quietly at the
//    back — nothing else in there is a prop), and two in the dining room when it isn't lunch (at lunch they're taken).
//    features/usables: one ✋, her pose, friends see her sitting; nothing holy is touched. ──
const USE_SEATS = [
    { id: "backrow", x: 6.15, z: -9.1, ry: Math.PI, sz: -8.5, tbl: [5.5, -10] },
    { id: "dining0", x: -19.65, z: -13.3, ry: Math.PI, sz: -12.7, tbl: [-19.0, -14.2], dining: true },
    { id: "dining1", x: -18.35, z: -15.1, ry: 0, sz: -15.7, tbl: [-19.0, -14.2], dining: true },
];
function useThings(rt, V, P) {
    const U = ctx.usables;
    if (!U || !U.attach) return;
    for (const s of USE_SEATS) {
        const ti = V.tables.findIndex(([x, z]) => x === s.tbl[0] && z === s.tbl[1]);
        U.attach(rt, { id: s.id, kind: "sit", what: s.dining ? "dining chair" : "seat", x: s.x, z: s.sz, r: 0.6, seat: { x: s.x, z: s.z, ry: s.ry }, col: ti >= 0 ? "tbl" + ti : null,
            enabled: () => !(s.dining && P.lunch) });
    }
}

// ── hot-spots (✋ lines) ─────────────────────────────────────────────────
const pools = {};
const line = (key, arr) => (pools[key] || (pools[key] = pool(arr)))();

function hotspots(rt, V, P) {
    const has = id => !!rt.byId[id];
    const who = (id, nm, arr, key, emoji, extra = {}) => Object.assign({ id, who: id, track: true, r: 1.5, label: `${emoji} ${nm}`, action: rt => rt.say(rt.byId[id].name, line(key, arr), Object.assign({ person: rt.byId[id], emoji }, extra)) }, extra.at || {});
    rt.hot({ id: "notice", x: X1 - 1.2, z: 5.4, r: 1.7, label: "📋 Read the notice board", action: rt => rt.say("The notice board", line("notice", D.NOTICE), { emoji: "📋", color: "#6D4C41" }) });
    rt.hot({ id: "hats", x: X0 + 1.2, z: 5.4, r: 1.9, label: "🎩 Look at the coat-and-hat wall", action: hatsAction });
    rt.hot({ id: "coffee", x: -8.4, z: -3.6, r: 1.7, label: "☕ Peek in the coffee room", action: rt => rt.say("Lulu", line("coffee", P.fast ? D.COFFEE.closed : D.COFFEE.open), { emoji: "☕", color: "#6D4C41" }) });
    rt.hot({ id: "dorm", x: 6.2, z: -1.5, r: 1.8, label: "🪜 Peek up the dorm stairs", action: dormPeek });
    rt.hot({ id: "group1", x: -2.4, z: 4.6, r: 1.5, label: "🗣️ Listen to the group by the bench", action: rt => rt.say("A group by the bench", line("g1", D.GROUPS.bench), { emoji: "🗣️", color: "#37474F" }) });
    rt.hot({ id: "group2", x: 8.5, z: 8.0, r: 1.5, label: "🗣️ Listen to the ride-board crowd", action: rt => rt.say("By the notice board", line("g2", D.GROUPS.rides), { emoji: "🚐", color: "#37474F" }) });
    rt.hot({ id: "group3", x: -4.4, z: -1.8, r: 1.5, label: "☕ Listen to the coffee line (outside)", action: rt => rt.say("Waiting for coffee", line("g3", D.GROUPS.line), { emoji: "☕", color: "#37474F" }) });
    rt.hot({ id: "dining", x: X0 - 1.0, z: (DOOR0 + DOOR1) / 2, r: 1.6, label: () => (P.lunch ? "🍽️ Look in the dining room (lunch!)" : "🍽️ Look in the dining room"), action: rt => rt.say("Lulu", line("din" + (P.lunch ? 1 : 0), P.lunch ? D.DINING.lunch : D.DINING.empty), { emoji: "🍽️", color: "#6D4C41" }) });
    rt.hot({ id: "kitchen", x: DX0 + 1.7, z: -14.4, r: 1.5, label: "🍲 Knock on the kitchen hatch", action: rt => rt.say("The kitchen hatch", line("kit" + (P.lunch ? 1 : 0), P.lunch ? D.DINING.hatch : D.DINING.closed), { emoji: "🍲", color: "#6D4C41" }) });
    rt.hot({ id: "fridge", x: -11.5, z: 1.8, r: 1.4, label: "🥪 Look in the lunch fridge", action: rt => rt.say("Lulu", D.FRIDGE[0], { emoji: "🥪" }) });
    rt.hot({ id: "vort", x: 11.0, z: -8.3, r: 1.9, label: "🥂 Have a little l'chaim", action: rt => rt.say("Lulu", line("lchaim", D.LCHAIM[P.kind === "purim" ? "purim" : P.kind === "simchas" ? "simchas" : "plain"]), { emoji: "🥂" }) });
    rt.hot({ id: "carguy", x: SPECIAL.carguy.x + 0.95, z: SPECIAL.carguy.z, r: 1.5, label: "🚐 Talk to the guy who knows every car", action: rt => rt.say(SPECIAL.carguy.name, line("cars", D.CARS), { emoji: "🚐" }) });
    rt.hot({ id: "shid", x: SPECIAL.shid.x - 0.95, z: SPECIAL.shid.z, r: 1.5, label: "📑 Talk to the shidduch-list guy", action: rt => rt.say(SPECIAL.shid.name, line("shid", D.SHIDDUCH), { emoji: "📑" }) });
    if (has("pizza")) rt.hot({ id: "pizza", who: "pizza", track: true, r: 1.5, label: "🍕 Talk to the pizza guy", action: async rt => {
        const i = await rt.choose("The pizza guy", line("pizza", D.PIZZA), ["🍕 How's business?", "🧭 Directions to… somewhere"], { person: rt.byId.pizza, emoji: "🍕" });
        if (i === 1) await rt.say("The pizza guy", line("dirs", D.DIRECTIONS), { person: rt.byId.pizza, emoji: "🧭" });
    } });
    if (has("vape")) rt.hot(Object.assign(who("vape", "A bochur on the stairs", D.VAPER, "vape", "☁️"), { track: false, x: 6.2, z: -0.4, r: 1.7 }));
    if (has("cA")) rt.hot({ id: "chav", who: "cA", r: 1.8, x: -2.5, z: -20.2, label: "📖 Listen to the chavrusa", action: rt => rt.say("A chavrusa", line("chav", D.CHAVRUSA), { person: rt.byId.cA, emoji: "📖" }) });
    if (has("sleep")) rt.hot({ id: "sleep", who: "sleep", r: 1.7, x: 2.5, z: -36.3, label: "😴 Look at row nine", action: sleepAction });
    if (has("pillar")) rt.hot({ id: "pillar", who: "pillar", track: true, r: 1.5, label: "🧱 Talk to a bochur (and a pillar)", enabled: () => !!rt.data.V.beats[3], action: rt => rt.say("A bochur", line("pil", D.BEAT.pillar), { person: rt.byId.pillar, emoji: "🧱" }) });
    // the shiur (on its hours) / the empty chair
    if (P.shiur) {
        rt.hot({ id: "shiur", who: "rosh", x: 2.4, z: -46.2, r: 2.9, label: "🎓 Listen to the shiur", action: shiurAction });
    } else rt.hot({ id: "chair", x: 2.4, z: -46.2, r: 2.9, label: "🪑 Look at the rosh yeshiva's chair", action: rt => rt.say("Lulu", line("chair", D.SHIUR_NO), { emoji: "🪑" }) });
}
async function dormPeek(rt) {
    const d = rt.byId.dormguy;
    rt.focusAt = new THREE.Vector3(12.4, 3.8, ZARCH + 0.6);
    await rt.wait(0.7);
    if (d && !rt.disposed) { d.peek = true; d.p.obj.position.set(12.4, 3.2, ZARCH + 0.75); d.p.obj.rotation.y = -Math.PI * 0.75; rt.bubble(line("dorm1", D.DORM_PEEK), d.p.obj, 3.4); }
    await rt.wait(2.6);
    if (rt.disposed) return;
    if (d) d.peek = false;
    rt.focusAt = null;
    return rt.say("Lulu", line("dorm", D.DORM), { emoji: "🪜", color: "#4E342E" });
}
async function hatsAction(rt) {
    const S = store("homes", { fam: {}, souvenirs: [] }), V = rt.data.V;
    const i = (S.souvenirs || []).findIndex(x => x.id === "hat");
    if (i >= 0) {                                              // the black hat she took from someone's house: it goes back on its hook
        S.souvenirs.splice(i, 1); saveSoon(); SAVE.hats++;
        const M4 = new THREE.Matrix4(); M4.compose(new THREE.Vector3(X0 + 0.45, 0.95 + 4 * 0.4, 2.5 + 19 * 0.3 + 0.3), new THREE.Quaternion().setFromAxisAngle(THREE.Object3D.DEFAULT_UP, Math.PI / 2), new THREE.Vector3(1, 1, 1));
        V.hats.setMatrixAt(100, M4); V.hats.instanceMatrix.needsUpdate = true;
        emit("stat", { id: "yeshivaHats", n: 1 });
        return rt.say("Lulu", line("hatback", D.HAT_BACK), { emoji: "🎩" });
    }
    return rt.say("Lulu", line("hats", D.HATS), { emoji: "🎩" });
}
async function sleepAction(rt) {
    if (SAVE.lunch) {                                          // the forgotten lunch → Yossi
        SAVE.lunch = ""; SAVE.lunches++; saveSoon();
        emit("stat", { id: "yeshivaLunches", n: 1 }); emit("yeshiva:lunch", {});
        const r = rt.byId.sleep; if (r) { r.pose = { sit: true, talk: true }; r.post = null; }
        rt.data.V.lunch = false;
        return rt.say("Yossi", line("lunchgive", D.LUNCH_GIVE), { person: r, emoji: "🥪" });
    }
    return rt.say("Yossi (asleep)", line("sleep", D.SLEEPER), { person: rt.byId.sleep, emoji: "😴" });
}
async function shiurAction(rt) {
    const V = rt.data.V, topic = V.topic || (V.topic = D.SHIUR[Math.floor(Date.now() / 864e5) % D.SHIUR.length]), n = V.step = Math.min(topic.steps.length, (V.step || 0));
    await rt.say(`🎓 ${topic.title}`, topic.steps[n], { person: rt.byId.rosh, emoji: "🎓", color: "#37474F" });
    V.step = n + 1;
    if (V.step >= topic.steps.length) { V.step = 0; SAVE.shiurs++; saveSoon(); emit("stat", { id: "yeshivaShiurs", n: 1 }); }
}

// ── per frame ────────────────────────────────────────────────────────────
function tick(rt, dt) {
    const V = rt.data.V;
    V.t += dt;
    const L = rt.lulu.obj.position, free = !ctx.dialogOpen;
    if (free || true) waveTick(rt, V, dt);
    // rigs: freeze on beat 1, walk-ons, LOD
    for (const r of rt.people) {
        const o = r.p.obj, d = Math.hypot(o.position.x - L.x, o.position.z - L.z);
        if (r.far) o.visible = r.id === "mash" ? o.visible : r.id === "hider" ? (o.visible && true) : d < 24;      // (the crowd fills the far end: rigs ≈ 17 draw calls each)
        if (r.stop > 0) { r.stop -= dt; }
        if (r.go && !r.go.follow) {
            const g = r.go, dx = g.x - o.position.x, dz = g.z - o.position.z, dd = Math.hypot(dx, dz);
            if (dd > 0.25) { o.position.x += dx / dd * 1.5 * dt; o.position.z += dz / dd * 1.5 * dt; o.rotation.y = Math.atan2(dx, dz); r.pose = { walk: 1.6 }; }
            else {
                r.pose = {}; r.go = null;
                if (g.then === "bonk") { rt.bubble(pick(D.BEAT.pillar), o, 3.0); rt.burst(new THREE.Vector3(o.position.x, 1.7, o.position.z), ["#FFD740", "#FFFFFF"], 8, 1.2, 0.05); o.position.x += 0.35; emit("stat", { id: "yeshivaBonks", n: 1 }); }
            }
        }
        if (r.path && !r.go) {
            const F = V.focus || L, hushed = V.in && !V.settled && Math.hypot(o.position.x - F.x, o.position.z - F.z) < 13;
            if (hushed) {                                       // (frozen: back turned to her, very interested in the nearest pillar)
                if (!r.froze) { r.froze = true; if (Math.random() < 0.6) rt.bubble(pick(D.BEAT.freeze), o, 2.6); }
                const want = Math.atan2(o.position.x - F.x, o.position.z - F.z);
                let dy = want - o.rotation.y; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
                o.rotation.y += dy * Math.min(1, dt * 5); r.pose = {};
            } else if (rt.shared && rt.pathAt(r.id, r.path0 || (r.path0 = r.path.map(p => p.slice())), { speed: r.speed || 1, wait: 1.55, loop: !!r.loop }, PA)) {
                // 🌍 a shared room: where the world clock says this walker is on his route (the same spot on every screen);
                //    eased there from wherever he stood — a snap when it's far (she just walked in)
                r.froze = false;
                const dx = PA.x - o.position.x, dz = PA.z - o.position.z, dd = Math.hypot(dx, dz);
                if (dd > 3) { o.position.x = PA.x; o.position.z = PA.z; } else { const k = Math.min(1, dt * 6); o.position.x += dx * k; o.position.z += dz * k; }
                let dy = PA.h - o.rotation.y; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
                if (PA.moving) o.rotation.y += dy * Math.min(1, dt * 6);
                r.pose = PA.moving ? { walk: (r.speed || 1) * 1.1 } : {};
            } else {
                r.froze = false;
                const T = r.path[r.pi || 0], dx = T[0] - o.position.x, dz = T[1] - o.position.z, dd = Math.hypot(dx, dz);
                if (dd < 0.3) { r.pi = ((r.pi || 0) + 1) % r.path.length; if (!r.loop && r.pi === 0) r.path.reverse(); r.wait = 0.8 + Math.random() * 1.5; }
                else if ((r.wait = (r.wait || 0) - dt) <= 0) {
                    const sp = r.speed || 1; o.position.x += dx / dd * sp * dt; o.position.z += dz / dd * sp * dt;
                    let dy = Math.atan2(dx, dz) - o.rotation.y; while (dy > Math.PI) dy -= 2 * Math.PI; while (dy < -Math.PI) dy += 2 * Math.PI;
                    o.rotation.y += dy * Math.min(1, dt * 6); r.pose = { walk: sp * 1.1 };
                } else r.pose = {};
            }
        }
        if (r.hide) o.visible = !!r.peek;
        if (r.id === "mash" && r.stay && !r.go) { const dx = r.stay.x - o.position.x, dz = r.stay.z - o.position.z; if (Math.hypot(dx, dz) > 0.4) { o.position.x += dx * 0.6 * dt; o.position.z += dz * 0.6 * dt; r.pose = { walk: 0.8 }; } else r.pose = {}; }
        if (r.stop > 0 && !r.go) r.pose = Object.assign({}, r.pose, { talk: false, walk: 0 });
    }
    // the chavrusas argue (a bubble each, a few seconds apart) until the wave hushes them
    // (🌍 a shared room: on the world clock — the same chavrusa, the same line, on every screen — rt.moment)
    if (!V.settled && V.beat < 2 && !rt.busy && !V.P.quiet) rt.moment("argue", 5.5, 9.5, dt, () => {
        const a = Math.random() < 0.5 ? "cA" : "cB", r = rt.byId[a];
        const d = r ? Math.hypot(r.p.obj.position.x - L.x, r.p.obj.position.z - L.z) : 99;
        const line = pick(["It's YOUR turn!", "A SMALL one doesn't count!", "I bought LAST time!", "…no, read it again."]);
        if (r && d < 14) rt.bubble(line, r.p.obj, 2.4);
    });
    // the stair-vaper's humidifier (a thin cloud off the stairs)
    rt.moment("vape", 3.2, 5.7, dt, () => { const r = rt.byId.vape; if (r && r.p.obj.visible) rt.particles.emit(r.p.obj.position.x - 0.3, 1.5, r.p.obj.position.z, 0.1, 0.5, 0, 0.16, 1.8, "#F4F4F8", -0.2); });
    // the crowd: the hush + everyone's small movements (crowd.js; far + calm ones every 3rd frame)
    crowdUpdate(rt, V, dt);
    HUM.tick(dt);
    // pillar guy: stand idle (a quiet bochur at a pillar) until beat 3
}

export function dispose(rt) { if (ROOM.rt === rt) ROOM.rt = null; HUM.stop(); /* (the engine frees the set; the instanced meshes + textures were rt.own'd) */ }

export const yeshivaDef = defineInterior({
    id: "yeshiva", name: D.NAMES.name, short: D.NAMES.short, emoji: "🎓", title: D.NAMES.title, tagline: "",
    model: "homesKit", models: ["npcMan", "hillelPerson"],
    music: "../story-relax.mp3", light: "indoor", sky: "#d9cbb0", ceil: CEIL, walkSpeed: 3.5,
    bounds: { x0: DX0 + 0.45, x1: X1 - 0.45, z0: ZB + 0.9, z1: ZF - 0.5 },
    cam: { dist: 8.4, height: 6.0, orbitDist: 5.2 },
    build, tick, dispose,
});
