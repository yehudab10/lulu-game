// features/sem/rooms.js — 🍋 INSIDE MIDRESHET TEQUILA (ci/sem), code-built on the interiors engine (abroad/kit.js boxes
// baked into ONE vertex-coloured mesh a room + a few signs; the named people are the engine's — idles, ✋, bubbles —; the
// other girls are the terminal's instanced crowd). Two rooms, each a doll's-house row of bays open to the camera (half
// walls between them, so the lens never ends up behind a wall):
//   semMain   the main building: the hall + the notice board · the OFFICE (the menaheles: the list, "what do I have today",
//             her chessed, the name) · the CLASSROOM (a class on its hours: the comedy is the FORM) · the DINING ROOM (schnitzel)
//   semDorm   the dorm: the door + the cubbies · the lounge (the Eim Bayit's armchair: curfew is HER door) · the hall · HER
//             ROOM (three roommates, the bunk — her bed on the ONE stays engine —, a too-small closet, the window)
// After curfew she comes into a dark dorm: own up to the Eim Bayit, or crouch and sneak past her view cone to her room
// (homes' way: a fan on the floor, a "?" that fills). Caught = a talking-to + tea, never a fine; her bed is always hers.
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { input, addTouchButton } from "../../input.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { tone } from "../interiors/fx.js";
import { Crowd, path } from "../airport/terminal-crowd.js";
import { models } from "../../models.js";
import { kit as abroadKit } from "../abroad/kit.js";
import { signTex } from "../ilhotel/outside.js";
import * as ST from "../ilhotel/stays.js";
import { otherBed } from "../ilhotel/rooms.js";
import { CAST, LIST, CLOCK, CLASS, DINING, ROOM, EIM, SNEAK, OFFICE, BOARD, GIVES, NAME } from "./data.js";
import * as SM from "./state.js";

export const RM = { room: null, log: [] };
const small = t => `<small>${t}</small>`;
const MODELS = ["airportTerminalProps", "npcMan", "npcWoman", "npcKid"];
function note(ev, d = {}) { RM.log.push(Object.assign({ ev, t: Date.now() }, d)); if (RM.log.length > 60) RM.log.shift(); }
function kit(rt) {
    const K = abroadKit(rt), box = K.box;
    K.box = (w, h, d, a, b, c, e, ry = 0) => (typeof a === "string" || (a && a.isMaterial) ? box(w, h, d, a, b, c, e, ry) : box(w, h, d, e, a, b, c, ry));
    return K;
}
function sign(rt, lines, x, y, z, w, h, opts = {}, ry = 0) {
    const tex = rt.own(signTex(lines, w, h, opts));
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: opts.glow || 0.15 })));
    m.position.set(x, y, z); m.rotation.y = ry; rt.add(m);
    return m;
}
/** A canvas texture drawn by fn(g, w, h) (the whiteboard, the window's view). */
function drawTex(rt, w, h, fn) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    fn(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return rt.own(t);
}
function plane(rt, tex, w, h, x, y, z, ry = 0, basic = false) {
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(basic ? new THREE.MeshBasicMaterial({ map: tex }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })));
    m.userData.keepClear = true;      // (the wall clock hung on the whiteboard, over the lesson)
    m.position.set(x, y, z); m.rotation.y = ry; rt.add(m); return m;
}
const faceTo = (rt, rec) => { if (rec && rec.p) rec.faceTo = rt.lulu.obj.position; };
/** The room's back wall, the side walls, a low front (the camera's side), the ceiling, skirting + cornice. */
function shell(B, { X0, X1, Z0, Z1, H, floor, wall, ceil, trim }) {
    B.box(X1 - X0, 0.08, Z1 - Z0, floor, (X0 + X1) / 2, -0.04, (Z0 + Z1) / 2);
    B.box(X1 - X0, H, 0.2, wall, (X0 + X1) / 2, H / 2, Z0 - 0.1);
    for (const x of [X0 - 0.1, X1 + 0.1]) B.box(0.2, H, Z1 - Z0, wall, x, H / 2, (Z0 + Z1) / 2);
    B.box(X1 - X0, 0.35, 0.2, wall, (X0 + X1) / 2, 0.17, Z1 + 0.1);
    B.box(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.4, ceil, (X0 + X1) / 2, H + 0.1, (Z0 + Z1) / 2);
    B.box(X1 - X0, 0.14, 0.22, trim, (X0 + X1) / 2, 0.07, Z0 + 0.11); B.box(X1 - X0, 0.2, 0.22, trim, (X0 + X1) / 2, H - 0.1, Z0 + 0.11);
}
/** A half wall between two bays (along z, at x), from the back wall to z1, with a post at its end. */
function halfWall(B, x, Z0, z1, c, post) {
    B.box(0.2, 1.15, z1 - Z0, c, x, 0.575, (Z0 + z1) / 2); B.box(0.3, 0.08, z1 - Z0 + 0.1, post, x, 1.19, (Z0 + z1) / 2);
    B.box(0.32, 2.9, 0.32, post, x, 1.45, z1); B.col("hw" + x, x - 0.15, x + 0.15, Z0, z1 + 0.16);
}
function windowTex(rt) {        // a Jerusalem hillside out of a sem window: stone blocks stepping up, solar tanks, a pink sky
    return drawTex(rt, 256, 180, (g, w, h) => {
        const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, "#9CC6E8"); grd.addColorStop(0.55, "#F3D7C2"); grd.addColorStop(1, "#E8E0CC");
        g.fillStyle = grd; g.fillRect(0, 0, w, h);
        g.fillStyle = "#B4A57C"; g.beginPath(); g.moveTo(0, h * 0.55); g.quadraticCurveTo(w * 0.4, h * 0.35, w, h * 0.5); g.lineTo(w, h); g.lineTo(0, h); g.fill();
        const S = ["#E2CFA8", "#D9C39A", "#E8D6B2", "#D3BC92"];
        for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = i * 30 - 6 + r * 11, y = h * (0.52 + r * 0.14), bw = 26, bh = 22 + ((i * 7 + r) % 3) * 6; g.fillStyle = S[(i + r) % 4]; g.fillRect(x, y - bh, bw, bh + 40); g.fillStyle = "#ECEFF1"; if ((i + r) % 2) g.fillRect(x + 6, y - bh - 7, 12, 7); g.fillStyle = "#5B7182"; g.fillRect(x + 4, y - bh + 6, 5, 6); g.fillRect(x + 15, y - bh + 6, 5, 6); }
    });
}

// ═══════════════════════ THE MAIN BUILDING ═══════════════════════
const MB = { X0: -15, X1: 15, Z0: -5, Z1: 5, H: 3.5, bay: 0.6, office: [-15, -5.5], cls: [-5.5, 6.5], din: [6.5, 15] };
const SEAT = { x: 2.2, z: -1.6 }, URN = { x: 5.6, z: 0.0 }, DESK = { x: -10.4, z: -2.9 }, BOARDP = { x: -2.6, z: 2.4 }, FOOD = { x: 10.8, z: -3.4 };
export const MAIN = { MB, SEAT, URN, DESK, BOARDP, FOOD };
export const semMainDef = defineInterior({
    id: "semMain", name: NAME.name, short: "the sem", emoji: "🎓", title: "MIDRESHET TEQUILA", tagline: "",
    model: "homesKit", models: MODELS, music: "../story-relax.mp3", light: "indoor", sky: "#D8CCB2",
    ceil: MB.H, cam: { dist: 6.4, height: 4.0, lookY: 1.0, clampX: 12, orbitDist: 4.8, open: { z1: 4 } }, walkSpeed: 3.2, noWalkOut: true, sharedLife: false,
    bounds: { x0: MB.X0 + 0.45, x1: MB.X1 - 0.45, z0: MB.Z0 + 0.45, z1: MB.Z1 - 0.4 },
    build: mainBuild, tick: mainTick, dispose: crowdDispose,
});
function mainBuild(rt) {
    const d = rt.data, B = kit(rt), set = rt.set, { X0, X1, Z0, Z1, H } = MB;
    RM.room = rt; d.kind = "main";
    rt.root.visible = false;
    set.hemi.color.set("#FFF4E2"); set.hemi.groundColor.set("#8F7C62"); set.hemi.intensity = 1.55; set.sun.intensity = 0.9;
    rt.pointLight("sm1", "#FFE6C2", 3.2, 18, 1.3, true).position.set(0, H - 0.4, -1);
    rt.cols.length = 0;
    shell(B, { X0, X1, Z0, Z1, H, floor: "#CDBB9A", wall: "#EFE5D0", ceil: "#FBF7EE", trim: "#B59F78" });
    // the floor: Jerusalem tiles (the old patterned kind) in the bays, plain stone in the hall
    for (let x = X0 + 0.5; x < X1; x += 1) for (let z = Z0 + 0.5; z < MB.bay; z += 1) if ((((x - X0) | 0) + ((z - Z0) | 0)) % 2) B.box(0.98, 0.012, 0.98, "#BFA884", x, 0.006, z);
    B.box(X1 - X0, 0.014, Z1 - MB.bay, "#E3D7BE", 0, 0.007, (MB.bay + Z1) / 2);
    // the back wall: arched windows onto the courtyard (light), a dado
    B.box(X1 - X0, 1.0, 0.06, "#D9C7A4", 0, 0.5, Z0 + 0.03);
    for (const x of [-12.5, -8, 3.5, 8.5, 13]) { B.box(1.3, 1.6, 0.05, "#CFE4F2", x, 2.0, Z0 + 0.04); B.box(1.5, 0.12, 0.08, "#B59F78", x, 2.86, Z0 + 0.06); B.box(1.5, 0.08, 0.14, "#B59F78", x, 1.17, Z0 + 0.08); }
    halfWall(B, MB.office[1], Z0, MB.bay - 0.4, "#E2D6BE", "#B59F78");
    halfWall(B, MB.din[0], Z0, MB.bay - 0.4, "#E2D6BE", "#B59F78");
    // ── the OFFICE: the menaheles' desk, two visitors' chairs, shelves of binders, THE LIST on the wall, a plant, a kettle ──
    B.box(2.2, 0.78, 1.0, "#6D4C41", DESK.x, 0.39, DESK.z); B.box(2.3, 0.05, 1.1, "#8D6E63", DESK.x, 0.8, DESK.z); B.col("desk", DESK.x - 1.15, DESK.x + 1.15, DESK.z - 0.55, DESK.z + 0.55);
    B.box(0.5, 0.04, 0.35, "#FFFFFF", DESK.x - 0.4, 0.84, DESK.z + 0.1); B.box(0.35, 0.25, 0.04, "#263238", DESK.x + 0.5, 0.95, DESK.z - 0.25);
    B.box(0.12, 0.14, 0.12, NAME.lime, DESK.x + 0.95, 0.89, DESK.z + 0.2);                                  // (a lime-green mug — the logo's)
    for (const s of [-0.6, 0.6]) { B.box(0.5, 0.45, 0.5, "#1F3B2C", DESK.x + s, 0.22, DESK.z + 1.3); B.box(0.5, 0.5, 0.08, "#1F3B2C", DESK.x + s, 0.7, DESK.z + 1.53); }
    for (let i = 0; i < 3; i++) { B.box(1.6, 0.05, 0.4, "#8D6E63", -14.0, 1.0 + i * 0.55, Z0 + 0.25); for (let k = 0; k < 6; k++) B.box(0.12, 0.42, 0.32, ["#1E88E5", "#E53935", "#43A047", NAME.lime, "#FDD835"][(i + k) % 5], -14.6 + k * 0.22, 1.24 + i * 0.55, Z0 + 0.25); }
    B.col("shelf", -14.9, -13.1, Z0, Z0 + 0.5);
    d.listSign = sign(rt, ["THE LIST", "Lulu ✓ (11 wks late)"], -7.6, 1.9, Z0 + 0.08, 1.2, 1.0, { bg: "#FFFDF5", fg: ["#1F3B2C", "#558B2F"], font: 90, sizes: [1, 0.55] });
    sign(rt, [NAME.sign[0], "THE OFFICE"], -10.4, 3.0, Z0 + 0.08, 3.0, 0.62, { bg: "#FBF7EC", fg: [NAME.ink, NAME.limeDark], font: 80, sizes: [1, 0.6], border: NAME.limeDark });
    B.cyl(0.25, 0.4, "#8D6E63", -6.2, 0.2, -4.3, 10); B.box(0.6, 0.04, 0.18, "#5E9E45", -6.2, 0.9, -4.3); B.box(0.18, 0.04, 0.6, "#4E8A3A", -6.2, 1.0, -4.3);
    // ── the CLASSROOM: the teacher's table, the whiteboard (the class number + the tangent), rows of desk-chairs, the urn ──
    const cx = (MB.cls[0] + MB.cls[1]) / 2;
    B.box(1.6, 0.76, 0.7, "#8D6E63", cx, 0.38, -4.0); B.col("tdesk", cx - 0.8, cx + 0.8, -4.35, -3.65);
    d.board = plane(rt, drawTex(rt, 512, 220, (g, w, h) => {
        g.fillStyle = "#FBFBF8"; g.fillRect(0, 0, w, h); g.strokeStyle = "#90A4AE"; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
        g.fillStyle = "#1565C0"; g.font = "700 26px Fredoka, Arial"; g.textAlign = "left"; g.fillText(CLASS.board[0], 22, 40); g.fillStyle = "#5C6BC0"; g.font = "600 20px Fredoka, Arial"; g.fillText(CLASS.board[1], 22, 68);
        g.strokeStyle = "#C62828"; g.lineWidth = 3; g.strokeRect(250, 92, 220, 108); g.strokeRect(270, 112, 46, 70); g.beginPath(); g.ellipse(390, 150, 44, 22, 0, 0, Math.PI * 2); g.stroke();
        g.fillStyle = "#C62828"; g.font = "700 18px Fredoka, Arial"; g.fillText(CLASS.tangent[0], 236, 86); g.font = "600 15px Fredoka, Arial"; g.fillText(CLASS.tangent[1], 252, 214);
        g.fillStyle = "#2E7D32"; g.font = "700 16px Fredoka, Arial"; g.fillText("fridge", 268, 106); g.fillText("ISLAND?!", 356, 154);
    }), 3.4, 1.45, cx, 1.85, Z0 + 0.08);
    B.box(3.6, 1.6, 0.04, "#B0BEC5", cx, 1.85, Z0 + 0.05); B.box(3.6, 0.06, 0.14, "#90A4AE", cx, 1.03, Z0 + 0.09);
    d.seats = [];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) {
        const x = cx - 4.0 + k * 2.0, z = -2.8 + r * 1.2;
        B.box(0.55, 0.05, 0.5, "#90A4AE", x, 0.46, z); B.box(0.55, 0.5, 0.05, "#90A4AE", x, 0.74, z + 0.24); B.box(0.5, 0.04, 0.32, "#B0BEC5", x + 0.12, 0.72, z - 0.24);
        for (const [a, b] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) B.box(0.04, 0.46, 0.04, "#546E7A", x + a, 0.23, z + b);
        d.seats.push({ x, z });
        B.col("seat" + r + k, x - 0.3, x + 0.3, z - 0.3, z + 0.28);
    }
    B.box(0.7, 0.9, 0.5, "#8D6E63", URN.x, 0.45, URN.z); B.cyl(0.2, 0.5, "#B0BEC5", URN.x, 1.15, URN.z, 12); B.cyl(0.06, 0.1, "#37474F", URN.x, 1.44, URN.z, 8);
    for (let i = 0; i < 6; i++) B.cyl(0.05, 0.1, ["#FFFFFF", NAME.lime, "#FFFFFF"][i % 3], URN.x - 0.22 + (i % 3) * 0.12, 0.95, URN.z + 0.12 + (i >> 1) * 0.04, 8);
    B.col("urn", URN.x - 0.38, URN.x + 0.38, URN.z - 0.28, URN.z + 0.28);
    // ── the DINING ROOM: two long tables + benches, the serving counter with trays of schnitzel, the cook behind it ──
    const dx = (MB.din[0] + MB.din[1]) / 2;
    for (const z of [-1.6, -0.2]) { B.box(6.4, 0.06, 0.9, "#F4F1E8", dx, 0.76, z); for (const s of [-1, 1]) for (const e of [-2.9, 2.9]) B.box(0.06, 0.74, 0.06, "#5D4037", dx + e, 0.37, z + s * 0.35); B.col("tab" + z, dx - 3.2, dx + 3.2, z - 0.45, z + 0.45); }
    for (const z of [-2.25, -0.95, 0.45]) B.box(6.2, 0.4, 0.32, "#8D6E63", dx, 0.2, z);
    for (let i = 0; i < 10; i++) { B.cyl(0.14, 0.03, "#FFFFFF", dx - 2.7 + (i % 5) * 1.35, 0.8, i < 5 ? -1.6 : -0.2, 10); }
    B.box(3.2, 1.0, 0.7, "#B0BEC5", FOOD.x, 0.5, FOOD.z - 0.4); B.box(3.3, 0.05, 0.8, "#ECEFF1", FOOD.x, 1.02, FOOD.z - 0.4); B.col("counter", FOOD.x - 1.65, FOOD.x + 1.65, FOOD.z - 0.8, FOOD.z);
    for (let i = 0; i < 3; i++) { B.box(0.8, 0.06, 0.45, "#90A4AE", FOOD.x - 1.0 + i * 1.0, 1.07, FOOD.z - 0.4); for (let k = 0; k < 4; k++) B.box(0.22, 0.05, 0.14, i === 1 ? "#F4F1E8" : "#C8892E", FOOD.x - 1.25 + i * 1.0 + (k % 2) * 0.28, 1.12, FOOD.z - 0.5 + (k >> 1) * 0.18); }
    sign(rt, ["DINING ROOM · חדר אוכל", "TODAY: SCHNITZEL"], dx, 2.75, Z0 + 0.08, 3.6, 0.7, { bg: "#FFFDF5", fg: ["#1F3B2C", "#C8892E"], font: 70, sizes: [0.9, 0.8] });
    // ── the hall: the notice board on legs by the door, coat hooks, the front door ──
    B.box(1.8, 1.2, 0.06, "#B07A50", BOARDP.x, 1.5, BOARDP.z); for (const s of [-0.8, 0.8]) B.box(0.06, 0.9, 0.06, "#5D4037", BOARDP.x + s, 0.45, BOARDP.z);
    B.col("board", BOARDP.x - 0.9, BOARDP.x + 0.9, BOARDP.z - 0.1, BOARDP.z + 0.1);
    d.boardTex = null; d.boardPlane = null;
    paintBoard(rt);
    B.box(2.4, 0.02, 0.9, "#6D4C41", 0, 0.012, Z1 - 0.55);                                           // (the door mat: the near wall is the cutaway)
    sign(rt, ["← OFFICE        CLASS        DINING →"], 0, 3.05, Z1 - 0.04, 4.6, 0.36, { bg: "#1F3B2C", fg: ["#E6F5C4"], font: 60 }, Math.PI);
    B.bake();
    // ── people ──
    d.menaheles = rt.person("menaheles", "npcWoman", { x: DESK.x, z: DESK.z - 0.85, ry: 0 }, { colors: CAST.menaheles.colors, name: CAST.menaheles.name });
    d.teacher = rt.person("teacher", "npcWoman", { x: cx + 1.2, z: -4.3, ry: 0 }, { colors: CAST.teacher.colors, name: CAST.teacher.name });
    d.cook = rt.person("cook", "npcWoman", { x: FOOD.x, z: FOOD.z - 1.3, ry: 0 }, { colors: CAST.cook.colors, name: CAST.cook.name });
    const on = SM.classNow(), meal = SM.mealNow();
    d.classOn = on; d.meal = meal;
    if (on) {
        d.shira = rt.person("shira", "npcWoman", { x: d.seats[6].x, z: d.seats[6].z, ry: Math.PI }, { colors: CAST.shira.colors, name: CAST.shira.name, pose: { sit: true } });
        d.tzippy = rt.person("tzippy", "npcWoman", { x: d.seats[8].x, z: d.seats[8].z, ry: Math.PI }, { colors: CAST.tzippy.colors, name: CAST.tzippy.name, pose: { sit: true } });
        d.girl = rt.person("asker", "npcWoman", { x: d.seats[12].x, z: d.seats[12].z, ry: Math.PI }, { colors: { Shirt: "#7E57C2", Pants: "#212121", Hair: "#3E2723" }, name: "A girl in the back", pose: { sit: true } });
    }
    const C = d.crowd = new Crowd(set, models.airportTerminalProps, { fullMax: (ctx.gfx && ctx.gfx.tier) === "low" ? 6 : 12 });
    if (on) d.seats.forEach((s, i) => { if ([6, 7, 8, 12].includes(i) || (s.x === SEAT.x && s.z === SEAT.z)) return; if (i % 4 === 3) return; C.add({ look: "woman", x: s.x, z: s.z + 0.05, ry: Math.PI, pose: { sit: true }, seed: 0.07 * i + 0.03, collide: false }); });
    if (meal) for (let i = 0; i < 9; i++) C.add({ look: "woman", x: dx - 2.6 + (i % 5) * 1.3, z: i < 5 ? -2.2 : 0.4, ry: i < 5 ? 0 : Math.PI, pose: { sit: true, talk: i % 3 === 0 }, seed: 0.11 * i + 0.02, collide: false });
    C.add({ look: "woman", path: path([[-4, 3.6], [8, 3.6]], false), u: 3, speed: 0.9, seed: 0.66 });
    if (!on && !meal) C.add({ look: "woman", x: BOARDP.x + 0.6, z: BOARDP.z + 0.9, ry: Math.PI, seed: 0.31 });
    rt.lulu.obj.position.set(0, 0, Z1 - 1.6); rt.lulu.obj.rotation.y = Math.PI;
    // ── ✋ ──
    rt.hot({ id: "semOffice", x: DESK.x, z: DESK.z + 1.0, r: 1.5, who: "menaheles", label: () => (SM.S.enrolled ? "🗂️ Talk to the menaheles" : "🗂️ Ask at the office about the list"), action: r => office(r) });
    rt.hot({ id: "semSeat", x: SEAT.x, z: SEAT.z + 0.55, r: 0.9, label: () => (SM.classNow() ? (SM.classDone() ? "🪑 Look at your seat (you sat through it)" : "📓 Sit in on the class") : "🪑 Look at your seat"), action: r => sitClass(r) });
    rt.hot({ id: "semUrn", x: URN.x - 0.7, z: URN.z + 0.7, r: 1.0, label: "☕ Get coffee from the urn", action: r => r.bubble(SM.classNow() ? "Three cups. For the tangent. You'll see." : "The urn. It's never off. It hums. It knows things.", r.lulu.obj, 2.8) });
    rt.hot({ id: "semFood", x: FOOD.x, z: FOOD.z + 0.6, r: 1.4, who: "cook", label: () => (SM.S.meal === SM.ilDayKey() ? "🍽️ Look at the schnitzel (you had it)" : "🍽️ Eat a schnitzel"), action: r => eat(r) });
    rt.hot({ id: "semBoard", x: BOARDP.x, z: BOARDP.z + 0.8, r: 1.1, label: "📌 Read the board", action: r => readBoard(r) });
    rt.hot({ id: "semMainDoor", x: 0, z: Z1 - 0.35, r: 1.0, label: "🚪 Go out to the courtyard", action: r => r.leave() });
    rt.every(10, 16, r => { if (r.busy) return; const L = d.meal ? DINING.cook : ["Girls! Class at quarter past! Which means half past!", "Who left a highlighter in the urn?", "Mrs. Pomerantz is on the phone with Boca again."]; r.bubble(pick(L), d.meal ? d.cook.p.obj : d.menaheles.p.obj, 3); }, { first: 6 });
    if (!SM.S.enrolled) rt.wait(1.0).then(() => { if (!rt.disposed) office(rt, true); });
    note("main", { classOn: on, meal });
    emit("sem:room", { id: "semMain" });
}
/** The notice board: news is a note on the board (her chessed ticks, today's lines). */
function paintBoard(rt) {
    const d = rt.data, n = SM.S.chessed | 0;
    if (d.boardPlane) { d.boardPlane.removeFromParent(); }
    const notes = BOARD.notes.slice(0, 3).concat(n ? [BOARD.chessed(n)] : [BOARD.curfew]);
    d.boardPlane = plane(rt, drawTex(rt, 360, 240, (g, w, h) => {
        g.fillStyle = "#C79A64"; g.fillRect(0, 0, w, h); g.strokeStyle = "#6D4C41"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
        const C = ["#FFF59D", "#F8BBD0", "#C8E6C9", "#B3E5FC"];
        notes.forEach((t, i) => { const x = 18 + (i % 2) * 170, y = 18 + (i >> 1) * 108, bw = 154, bh = 96; g.fillStyle = C[i % 4]; g.fillRect(x, y, bw, bh); g.fillStyle = "#C62828"; g.beginPath(); g.arc(x + bw / 2, y + 7, 5, 0, Math.PI * 2); g.fill();
            g.fillStyle = "#263238"; g.font = "600 13px Fredoka, Arial"; const words = t.split(" "); let line = "", ly = y + 26; for (const wd of words) { if (g.measureText(line + wd).width > bw - 14) { g.fillText(line, x + 7, ly); line = ""; ly += 15; } line += wd + " "; } g.fillText(line, x + 7, ly); });
    }), 1.7, 1.1, BOARDP.x, 1.5, BOARDP.z + 0.04);
}
async function office(rt, auto = false) {
    const d = rt.data, who = CAST.menaheles.name, o = { emoji: "🗂️", person: rt.byId.menaheles };
    if (d.officeBusy) return;
    d.officeBusy = true;
    try {
        faceTo(rt, rt.byId.menaheles);
        if (!SM.S.enrolled) {
            d.hello = true;
            await rt.say(who, LIST.office, o);
            SM.enrol("office");
            if (d.listSign) rt.burst({ x: -7.6, y: 1.9, z: MB.Z0 + 0.4 }, [NAME.lime, "#FFFFFF", NAME.limeDark], 14, 1.6, 0.05);
            if (!rt.disposed) rt.bubble(pick(LIST.lulu), rt.lulu.obj, 3);
            if (auto) return;
        }
        // she asks what Lulu needs (golden rule 13): a short menu, "just saying hi" goes back out
        const keys = ["today", "chessed", "name", "hi"];
        const i = await rt.choose(who, pick(OFFICE.hello), keys.map(k => OFFICE.opts[k]), o);
        if (rt.disposed || i < 0) return;
        const k = keys[i];
        if (k === "today") return rt.say(who, SM.todayLine(), o);
        if (k === "chessed") { SM.pingGanz(); return rt.say(who, SM.S.chessed ? OFFICE.chessedDone(SM.S.chessed) : OFFICE.chessed, o); }
        if (k === "name") return rt.say(who, pick(OFFICE.name), o);
        return rt.say(who, pick(OFFICE.hi), o);
    } finally { d.officeBusy = false; }
}
async function readBoard(rt) {
    const n = SM.S.chessed | 0, lines = BOARD.notes.slice();
    if (n) lines.unshift(BOARD.chessed(n));
    rt.bubble(n ? BOARD.chessed(n) : pick(lines), rt.lulu.obj, 3.4);
    emit("sem:board", { chessed: n });
}
async function eat(rt) {
    const d = rt.data;
    faceTo(rt, rt.byId.cook);
    if (SM.S.meal === SM.ilDayKey()) return rt.bubble(DINING.done, rt.lulu.obj, 2.8);
    rt.busy = true;
    await rt.wait(0.6);
    rt.busy = false;
    if (rt.disposed) return;
    const ok = SM.fed();
    rt.burst({ x: FOOD.x, y: 1.3, z: FOOD.z }, ["#C8892E", "#FFE082", "#8BC34A"], 14, 1.8, 0.05);
    rt.bubble(ok ? (d.meal ? pick(DINING.open) : DINING.shut) : DINING.done, rt.lulu.obj, 3.2);
    if (d.cook) rt.wait(1.6).then(() => { if (!rt.disposed) rt.bubble(pick(DINING.cook), d.cook.p.obj, 3); });
}
/** 📓 Sit in on a class: on its hours, the comedy is the FORM (the tangent, "is this on the test", the highlighters, the
 *  phone); the camera frames the room from behind her seat; ☕ Coffee from the urn once a class. */
async function sitClass(rt) {
    const d = rt.data;
    const c = SM.classNow();
    if (!c) return rt.bubble(SM.classNext() ? CLASS.none(SM.classNext()) : CLASS.noneDay, rt.lulu.obj, 3.2);
    if (SM.classDone()) return rt.bubble(CLASS.already, rt.lulu.obj, 3);
    if (d.inClass) return;
    d.inClass = { t: 0 };
    rt.busy = true;
    await rt.walkTo(SEAT.x, SEAT.z + 0.6, 2.0);
    if (rt.disposed) return;
    rt.lulu.obj.position.set(SEAT.x, 0, SEAT.z + 0.05); rt.lulu.obj.rotation.y = Math.PI; rt.luluPose = { sit: true };
    rt.vel && rt.vel.set(0, 0, 0);
    const cam = rt.set.camera, was = rt.updateCamera, cx = (MB.cls[0] + MB.cls[1]) / 2;
    rt.updateCamera = () => { const up = cam.aspect < 1; cam.position.set(SEAT.x + (up ? 0.6 : 1.4), up ? 2.6 : 2.3, SEAT.z + (up ? 3.6 : 2.6)); cam.lookAt(cx, 1.3, -3.6); };
    rt.updateCamera(0, true);
    emit("sem:class", { phase: "start", id: c.id });
    const who = { teacher: d.teacher, shira: d.shira, tzippy: d.tzippy, girl: d.girl };
    for (const b of CLASS.beats) {
        if (rt.disposed) return;
        const p = who[b.who] || d.teacher;
        if (p && p.p) rt.bubble(b.line, p.p.obj, 2.6);
        await rt.wait(2.8);
    }
    if (rt.disposed) return;
    rt.updateCamera = was; rt.luluPose = null;
    rt.lulu.obj.position.set(SEAT.x, 0, SEAT.z + 0.7);
    rt.updateCamera(0, true);
    rt.busy = false; d.inClass = null;
    SM.classSat(c);
    rt.burst({ x: SEAT.x, y: 1.4, z: SEAT.z + 0.6 }, ["#FDD835", "#F48FB1", "#A5D6A7"], 16, 1.8, 0.05);
    rt.bubble(pick(CLASS.lulu), rt.lulu.obj, 3.2);
    note("class", { id: c.id });
}
function mainTick(rt, dt) {
    const d = rt.data;
    if (d.crowd) { d.crowd.update(dt, rt.set.camera); if (!rt.auto && !d.inClass) d.crowd.push(rt.lulu.obj.position, 0.32); }
    if (d.inClass) { rt.lulu.obj.position.set(SEAT.x, 0, SEAT.z + 0.05); rt.lulu.obj.rotation.y = Math.PI; }
    if ((d.boardN | 0) !== (SM.S.chessed | 0)) { d.boardN = SM.S.chessed | 0; paintBoard(rt); }
}
function crowdDispose(rt) {
    const d = rt.data;
    if (d.crowd) d.crowd.dispose();
    if (d.sneak) endSneak(rt, true);
    if (RM.room === rt) RM.room = null;
}

// ═══════════════════════ THE DORM ═══════════════════════
const DB = { X0: -13, X1: 13, Z0: -4.6, Z1: 4.6, H: 3.2, bay: 1.0, lounge: [-6.5, 2.5], room: [4.0, 13] };
const EIMP = { x: -2.0, z: -1.5 }, DOORP = { x: -11.2, z: 3.9 }, BUNK = { x: 11.0, z: -3.6 }, CLOSET = { x: 12.45, z: -0.6 }, WIN = { x: 8.4, z: DB.Z0 }, SHIRA = { x: 7.6, z: -1.6 };
export const DORM = { DB, EIMP, DOORP, BUNK, CLOSET, WIN, SHIRA };
export const semDormDef = defineInterior({
    id: "semDorm", name: "the dorm", short: "the dorm", emoji: "🛏️", title: "THE DORM", tagline: "",
    model: "homesKit", models: MODELS, music: "../story-relax.mp3", light: "indoor", sky: "#C9B79A",
    ceil: DB.H, cam: { dist: 6.0, height: 3.8, lookY: 1.0, clampX: 10, orbitDist: 4.4, open: { z1: 4 } }, walkSpeed: 3.0, noWalkOut: true, sharedLife: false,
    bounds: { x0: DB.X0 + 0.45, x1: DB.X1 - 0.45, z0: DB.Z0 + 0.45, z1: DB.Z1 - 0.4 },
    build: dormBuild, tick: dormTick, dispose: crowdDispose,
});
const placeOf = rt => (rt.opts && rt.opts.place) || SM.bedPlace();
function dormBuild(rt) {
    const d = rt.data, B = kit(rt), set = rt.set, { X0, X1, Z0, Z1, H } = DB, P = placeOf(rt);
    RM.room = rt; d.kind = "dorm"; d.P = P;
    const late = !!rt.opts.late, wake = !!rt.opts.wake;
    d.late = late;
    rt.root.visible = false;
    set.hemi.color.set(late ? "#B7C3E6" : "#FFF1DC"); set.hemi.groundColor.set(late ? "#3E4660" : "#8D7B66"); set.hemi.intensity = late ? 0.75 : 1.5; set.sun.intensity = late ? 0.25 : 0.85;
    rt.pointLight("sd1", late ? "#FFD9A0" : "#FFE6C2", late ? 1.6 : 3, 12, 1.4, true).position.set(EIMP.x, 2.2, EIMP.z + 0.6);
    rt.cols.length = 0;
    shell(B, { X0, X1, Z0, Z1, H, floor: "#B89C78", wall: "#F2E8D6", ceil: "#FBF7EE", trim: "#8D6E63" });
    B.box(X1 - X0, 0.014, Z1 - DB.bay, "#C9B08C", 0, 0.007, (DB.bay + Z1) / 2);
    halfWall(B, DB.lounge[0], Z0, DB.bay - 0.4, "#E8DCC6", "#8D6E63");
    halfWall(B, DB.room[0], Z0, DB.bay - 0.6, "#E8DCC6", "#8D6E63");
    // ── by the door: cubbies with shoes, coats on hooks, the CURFEW sign, the dorm's mail ──
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { B.box(0.5, 0.42, 0.4, "#A1887F", -12.4 + i * 0.55, 0.25 + j * 0.45, Z0 + 0.25); B.box(0.3, 0.12, 0.25, ["#E53935", "#1E88E5", "#FDD835", "#212121", "#F48FB1"][(i + j * 2) % 5], -12.4 + i * 0.55, 0.12 + j * 0.45, Z0 + 0.25); }
    B.col("cubby", -12.8, -10.2, Z0, Z0 + 0.5);
    for (let i = 0; i < 6; i++) B.box(0.34, 0.85, 0.12, ["#37474F", "#6A1B9A", "#1B5E20", "#B71C1C", "#263238", "#F06292"][i], -9.8 + i * 0.42, 1.95, Z0 + 0.12);
    sign(rt, ["CURFEW 11:30", "(WE MEAN IT) · עוצר"], -8.4, 2.6, Z0 + 0.08, 2.7, 0.85, { bg: "#FFF59D", fg: ["#C62828", "#5D4037"], font: 70, sizes: [1, 0.6] });
    // ── the lounge: the Eim Bayit's armchair (facing the hall: she sees the door AND the stairs), a couch, the urn, a lamp ──
    B.box(0.9, 0.45, 0.85, "#7E57C2", EIMP.x, 0.23, EIMP.z); B.box(0.9, 0.6, 0.2, "#6A1B9A", EIMP.x, 0.75, EIMP.z - 0.4); for (const s of [-1, 1]) B.box(0.16, 0.3, 0.85, "#6A1B9A", EIMP.x + s * 0.42, 0.55, EIMP.z);
    B.col("eimChair", EIMP.x - 0.5, EIMP.x + 0.5, EIMP.z - 0.5, EIMP.z + 0.42);
    B.box(0.5, 0.5, 0.5, "#8D6E63", EIMP.x + 1.0, 0.25, EIMP.z); B.cyl(0.08, 0.12, "#FFFFFF", EIMP.x + 1.0, 0.56, EIMP.z, 8);     // (her tea)
    B.cyl(0.04, 1.3, "#5D4037", EIMP.x - 1.0, 0.65, EIMP.z - 0.2, 6); B.cyl(0.28, 0.3, "#FFE082", EIMP.x - 1.0, 1.4, EIMP.z - 0.2, 10);
    B.box(2.4, 0.42, 0.85, "#5C6BC0", -4.6, 0.21, -3.7); B.box(2.4, 0.5, 0.2, "#3949AB", -4.6, 0.68, -4.1); B.col("couch", -5.85, -3.35, -4.2, -3.25);
    B.box(0.6, 0.85, 0.5, "#8D6E63", 1.6, 0.42, -4.1); B.cyl(0.2, 0.5, "#B0BEC5", 1.6, 1.1, -4.1, 12); B.col("urn2", 1.25, 1.95, -4.4, -3.8);
    sign(rt, ["THE EIM BAYIT", "knows everything · יודעת הכל"], -2.0, 2.55, Z0 + 0.08, 2.4, 0.55, { bg: "#F3E5F5", fg: ["#6A1B9A", "#8E24AA"], font: 70, sizes: [1, 0.6] });
    // ── her room: two bunks on the back wall, a window between them, Shira's desk (three highlighters), the too-small closet ──
    const bunk = (x, z, c) => { for (const y of [0.35, 1.55]) { B.box(2.0, 0.14, 0.95, c, x, y, z); B.box(1.9, 0.14, 0.85, "#ECEFF1", x, y + 0.14, z); B.box(0.5, 0.1, 0.7, "#FFFFFF", x + 0.7, y + 0.26, z); } for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.07, 2.0, 0.07, c, x + sx * 0.97, 1.0, z + sz * 0.44); B.box(0.05, 0.9, 0.05, "#B0BEC5", x - 0.8, 1.0, z + 0.44); B.col("bunk" + x, x - 1.05, x + 1.05, z - 0.5, z + 0.5); };
    bunk(5.8, -3.6, "#1E88E5"); bunk(BUNK.x, BUNK.z, NAME.limeDark);
    B.box(1.6, 0.03, 0.9, "#7CB342", BUNK.x, 0.64, BUNK.z);                                            // (her blanket: sem green)
    d.window = plane(rt, windowTex(rt), 1.8, 1.3, WIN.x, 1.8, Z0 + 0.04, 0, true);
    B.box(2.0, 0.1, 0.12, "#8D6E63", WIN.x, 1.1, Z0 + 0.08); B.box(2.0, 0.08, 0.1, "#8D6E63", WIN.x, 2.48, Z0 + 0.06); B.box(0.06, 1.3, 0.08, "#8D6E63", WIN.x, 1.8, Z0 + 0.06);
    B.box(1.4, 0.06, 0.7, "#A1887F", SHIRA.x, 0.74, SHIRA.z - 0.6); for (const [a, b] of [[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]]) B.box(0.05, 0.72, 0.05, "#6D4C41", SHIRA.x + a, 0.36, SHIRA.z - 0.6 + b);
    for (const [i, c] of [[0, "#FFEB3B"], [1, "#F48FB1"], [2, "#76FF03"]]) B.box(0.14, 0.03, 0.03, c, SHIRA.x - 0.2 + i * 0.12, 0.79, SHIRA.z - 0.45);
    B.box(0.5, 0.02, 0.36, "#FFFFFF", SHIRA.x + 0.3, 0.78, SHIRA.z - 0.6); B.col("sdesk", SHIRA.x - 0.72, SHIRA.x + 0.72, SHIRA.z - 0.98, SHIRA.z - 0.22);
    B.box(0.44, 0.05, 0.42, "#A1887F", SHIRA.x, 0.42, SHIRA.z + 0.07); B.box(0.44, 0.44, 0.05, "#A1887F", SHIRA.x, 0.7, SHIRA.z + 0.28); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.04, 0.4, 0.04, "#6D4C41", SHIRA.x + a * 0.19, 0.2, SHIRA.z + 0.07 + b * 0.18);      // (the chair she sits on)
    B.box(0.7, 2.1, 0.55, "#D7CCC8", CLOSET.x, 1.05, CLOSET.z); B.box(0.03, 1.9, 0.02, "#8D6E63", CLOSET.x - 0.01, 1.05, CLOSET.z + 0.28); B.col("closet", CLOSET.x - 0.36, CLOSET.x + 0.36, CLOSET.z - 0.3, CLOSET.z + 0.3);
    B.box(0.75, 0.5, 0.35, "#EC407A", CLOSET.x, 2.35, CLOSET.z);                                         // (Tzippy's suitcase, on top, waiting)
    sign(rt, ["ROOM 7 · LULU, TZIPPY, SHIRA, BRACHA"], 8.5, 2.85, Z0 + 0.08, 3.6, 0.32, { bg: "#FFFDF5", fg: ["#1F3B2C"], font: 54 });
    for (let i = 0; i < 6; i++) B.box(0.28, 0.36, 0.02, ["#F48FB1", "#90CAF9", "#FFF59D", "#C5E1A5", "#CE93D8", "#FFCC80"][i], 4.8 + i * 0.4 + (i % 2) * 0.1, 2.3 - (i % 2) * 0.25, Z0 + 0.03);   // (photos + notes)
    // ── the hall: the other rooms' doors along the back of the lounge's right, a rug runner, a laundry basket ──
    B.box(X1 - X0 - 2, 0.02, 1.2, "#8E3B46", 0, 0.012, 2.6);
    B.box(0.6, 0.45, 0.45, "#FFFFFF", 3.2, 0.23, 3.9); B.box(0.5, 0.15, 0.35, "#F48FB1", 3.2, 0.5, 3.9); B.col("basket", 2.9, 3.5, 3.66, 4.14);
    B.box(1.2, 0.02, 0.8, "#6D4C41", DOORP.x, 0.012, Z1 - 0.5);                                          // (the door mat: the near wall is the cutaway)
    B.bake();
    // ── people: the Eim Bayit in her chair, the three roommates (their own bits) ──
    d.eim = rt.person("eim", "npcWoman", { x: EIMP.x, z: EIMP.z, ry: 0 }, { colors: CAST.eim.colors, name: CAST.eim.name, pose: { sit: true }, collide: false });
    d.tzippy = rt.person("tzippy", "npcWoman", { x: 5.8, z: -3.2, ry: 0 }, { colors: CAST.tzippy.colors, name: CAST.tzippy.name, pose: { sit: true } });
    d.shira = rt.person("shira", "npcWoman", { x: SHIRA.x, z: SHIRA.z + 0.05, ry: Math.PI }, { colors: CAST.shira.colors, name: CAST.shira.name, pose: { sit: true } });
    d.bracha = rt.person("bracha", "npcWoman", { x: 10.0, z: -1.0, ry: -Math.PI * 0.75 }, { colors: CAST.bracha.colors, name: CAST.bracha.name });
    // 🏓 (features/pingpong) the hall's table; nobody plays after curfew
    if (ctx.pingpong && !late) ctx.pingpong.add(rt, { id: "dorm", x: -0.3, z: 2.85, ry: -Math.PI / 2, foe: "perel", color: "#2E7D32", rest: () => SM.shabbos() });
    d.wakeAt = { x: BUNK.x - 0.2, z: BUNK.z + 1.1, ry: Math.PI };
    // where she starts: at the front door (the street), or by her bunk (the morning)
    if (wake) { d.morning = true; rt.lulu.obj.position.set(d.wakeAt.x, 0, d.wakeAt.z); rt.lulu.obj.rotation.y = 0; }
    // (ci/polish4: upright the lens is narrow — turned a little further into the room, it held the corridor's rail and wall)
    else { rt.lulu.obj.position.set(DOORP.x + 1.2, 0, DOORP.z - 2.0); rt.lulu.obj.rotation.y = Math.PI * (innerHeight > innerWidth ? 0.62 : 0.8); }
    // ── ✋ ──
    rt.hot({ id: "semEim", x: EIMP.x, z: EIMP.z + 1.1, r: 1.3, who: "eim", label: () => (d.sneak && !d.sneak.done ? "😬 Own up to the Eim Bayit" : "💜 Talk to the Eim Bayit"), action: r => eimTalk(r) });
    rt.hot({ id: "semBunk", x: d.wakeAt.x, z: d.wakeAt.z, r: 1.0, label: () => (d.morning ? "🛏️ Make your bunk (ish)" : SM.dormStay() ? "😴 Sleep" : "🛏️ Sleep in your bunk tonight"), action: r => sleep(r) });
    rt.hot({ id: "semCloset", x: CLOSET.x - 0.75, z: CLOSET.z + 0.4, r: 0.8, label: "🚪 Look in the closet", action: r => r.bubble(pick(ROOM.closet), r.lulu.obj, 3.2) });
    rt.hot({ id: "semWindow", x: WIN.x, z: Z0 + 1.0, r: 0.9, label: "🪟 Look out the window", action: r => r.bubble(pick(ROOM.window), r.lulu.obj, 3.2) });
    rt.hot({ id: "semTzippy", x: 5.8, z: -2.2, r: 0.9, who: "tzippy", label: "📱 Talk to Tzippy", action: r => r.bubble(pick(ROOM.tzippy), d.tzippy.p.obj, 3.4) });
    rt.hot({ id: "semShira", x: SHIRA.x - 0.9, z: SHIRA.z + 0.5, r: 0.9, who: "shira", label: "🖍️ Talk to Shira", action: r => r.bubble(pick(ROOM.shira), d.shira.p.obj, 3.2) });
    rt.hot({ id: "semBracha", x: 9.6, z: -0.3, r: 0.9, who: "bracha", label: "🎓 Talk to Bracha (Shana Bet)", action: r => r.bubble(pick(ROOM.bracha), d.bracha.p.obj, 3.4) });
    rt.hot({ id: "semDormDoor", x: DOORP.x, z: Z1 - 0.35, r: 0.9, label: "🚪 Go out to the courtyard", action: r => r.leave() });
    rt.every(9, 15, r => { if (!r.busy && d.tzippy && !d.late) r.bubble(pick(ROOM.tzippy), d.tzippy.p.obj, 3.2); }, { first: 5 });
    if (late && !wake) startSneak(rt);
    else if (!wake) rt.wait(1.0).then(() => { if (rt.disposed) return; const first = !SM.S.enrolled; if (first) { SM.enrol("dorm"); rt.bubble(LIST.dorm, d.eim.p.obj, 4.2); } else rt.bubble(SM.onTime() ? pick(EIM.onTime) : (SM.shabbos() ? ctx.il.restSay(EIM.shabbos) : pick(EIM.hello)), d.eim.p.obj, 3.4); });
    if (wake) rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(ROOM.morning), rt.lulu.obj, 2.8); } });
    note("dorm", { late, wake });
    emit("sem:room", { id: "semDorm", late, wake });
}
async function eimTalk(rt) {
    const d = rt.data, who = CAST.eim.name, o = { emoji: "💜", person: rt.byId.eim };
    if (d.sneak && !d.sneak.done) return caught(rt, true);
    faceTo(rt, rt.byId.eim);
    if (!SM.S.enrolled) { SM.enrol("dorm"); await rt.say(who, LIST.dorm, o); if (rt.disposed) return; }
    const keys = ["bed", "hi"];
    const i = await rt.choose(who, SM.shabbos() ? ctx.il.restSay(EIM.shabbos) : pick(EIM.hello), [SM.dormStay() ? "My bed tonight" + small("it's yours · free · sleep → 😴 Rested") : EIM.opts.bed + small("free · sleep → 😴 Rested · your day starts here"), EIM.opts.hi], o);
    if (rt.disposed || i < 0 || keys[i] === "hi") return;
    if (await bookBed(rt, who, o)) return rt.say(who, EIM.bedOk, o);
}
/** Her bunk for tonight on the ONE stays engine (free). Booked elsewhere → the same choice every desk gives (cancel + stay
 *  here, or never mind). → true when the bunk is hers tonight. */
async function bookBed(rt, who, o) {
    const P = rt.data.P;
    if (!P) return false;
    if (ST.stayAt(P)) return true;
    if (ST.stays.current() && !(await otherBed(rt, P, who, o, EIM.booked((ST.stayPlace() || {}).name || "another place")))) return false;
    const r = ST.book(P, "dorm", { price: 0, why: "sem" });
    if (r.ok) { emit("sem:bed", { place: P.id }); note("book", {}); }
    return !!r.ok;
}
async function sleep(rt) {
    const d = rt.data, P = d.P;
    if (d.morning) return rt.bubble("I'm up! Fully. Mostly. Tzippy's already on the phone.", rt.lulu.obj, 2.6);
    if (!ST.stayAt(P)) {
        rt.busy = true;
        const ok = await bookBed(rt, CAST.eim.name, { emoji: "💜", person: rt.byId.eim });
        rt.busy = false;
        if (!ok || rt.disposed) return;
        rt.bubble(ROOM.bunk, rt.lulu.obj, 2.6);
        await rt.wait(1.6);
        if (rt.disposed) return;
    }
    rt.bubble(pick(ROOM.sleep), rt.lulu.obj, 2.4);
    rt.busy = true;
    await rt.wait(1.4);
    if (rt.disposed) return;
    const spot = d.wakeAt;
    dissolve(() => { d.morning = true; rt.lulu.obj.position.set(spot.x, 0, spot.z); rt.lulu.obj.rotation.y = 0; rt.updateCamera(0, true); }, { ms: 900 });
    d.morning = true;
    ST.slept(P);
    rt.busy = false;
    emit("sem:sleep", {});
    rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(ROOM.morning), rt.lulu.obj, 2.8); } });
}

// ── 🌙 after curfew: the quiet way in (homes' view cones: a fan on the floor, a "?" that fills; crouch = 🤫) ──
const SN = { touch: false };
addTouchButton({ id: "semSneak", emoji: "🤫", label: "SNEAK", action: "item", visible: () => !!(RM.room && RM.room.data.sneak && !RM.room.data.sneak.done && ctx.state === "interior") });
function startSneak(rt) {
    const d = rt.data;
    const segs = 18, pos = [0, 0.03, 0];
    for (let i = 0; i <= segs; i++) { const a = -SNEAK.cone + 2 * SNEAK.cone * i / segs; pos.push(Math.sin(a), 0.03, Math.cos(a)); }
    const idx = []; for (let i = 1; i <= segs; i++) idx.push(0, i, i + 1);
    const g = rt.own(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = rt.own(new THREE.MeshBasicMaterial({ color: "#FFE082", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }));
    const cone = new THREE.Mesh(g, m); cone.renderOrder = 3; cone.scale.setScalar(SNEAK.see); cone.position.set(EIMP.x, 0.02, EIMP.z + 0.2); rt.add(cone);
    // the "?" over her head (a canvas sprite: redrawn only when it changes)
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(rt.own(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }))); sp.scale.set(0.6, 0.6, 1); sp.renderOrder = 11; sp.position.set(EIMP.x, 2.05, EIMP.z); sp.visible = false; rt.add(sp);
    d.sneak = { meter: 0, yaw: 0, want: 0, turnT: 3, dozeT: 6 + Math.random() * 3, dozing: 0, crouch: false, cone, ind: { c, tex, sp, key: "" }, done: false, seen: false, t: 0 };
    d.walk0 = rt.def.walkSpeed;
    rt.wait(0.8).then(() => { if (!rt.disposed && d.sneak && !d.sneak.done) rt.bubble(SNEAK.hint, rt.lulu.obj, 4.2, { cap: true }); });
    emit("sem:curfew", { phase: "late" });
    note("sneak", {});
}
function drawInd(S, key) {
    if (S.ind.key === key) return;
    S.ind.key = key;
    const g = S.ind.c.getContext("2d"); g.clearRect(0, 0, 128, 128);
    if (!key) { S.ind.sp.visible = false; return; }
    S.ind.sp.visible = true;
    const k = S.meter;
    g.lineWidth = 12; g.strokeStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.arc(64, 64, 50, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = k > 0.66 ? "#FF5252" : "#FFAB40"; g.beginPath(); g.arc(64, 64, 50, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); g.stroke();
    g.fillStyle = key === "z" ? "#90CAF9" : "#FFFFFF"; g.font = "700 64px Fredoka, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(key === "z" ? "z" : "?", 64, 68);
    S.ind.tex.needsUpdate = true;
}
function sneakTick(rt, dt) {
    const d = rt.data, S = d.sneak;
    if (!S || S.done) return;
    S.t += dt;
    const P = input.pressed || {};
    if (P.item && !ctx.dialogOpen) { S.crouch = !S.crouch; tone(S.crouch ? 300 : 420, 0.06, "triangle", 0.05); }
    rt.def.walkSpeed = S.crouch ? 1.7 : d.walk0;
    const o = rt.lulu.obj; o.scale.y += ((S.crouch ? 0.74 : 1) - o.scale.y) * 0.3;
    // the Eim Bayit: looks down the hall (the door / the rooms), back, and now and then she nods off
    if (S.dozing > 0) { S.dozing -= dt; if (S.dozing <= 0) { S.dozeT = SNEAK.doze[0] + Math.random() * (SNEAK.doze[1] - SNEAK.doze[0]); S.turnT = 1.5; } }
    else if ((S.dozeT -= dt) <= 0) { S.dozing = SNEAK.dozeFor[0] + Math.random() * (SNEAK.dozeFor[1] - SNEAK.dozeFor[0]); rt.bubble("z z z…", d.eim.p.obj, 2.2); }
    if (!S.dozing && (S.turnT -= dt) <= 0) { S.turnT = SNEAK.turn[0] + Math.random() * (SNEAK.turn[1] - SNEAK.turn[0]); S.want = S.want === 0 ? (Math.random() < 0.5 ? -0.8 : 0.8) : 0; }
    S.yaw += (S.want - S.yaw) * Math.min(1, dt * 2.2);
    const eo = d.eim.p.obj; eo.rotation.y = S.yaw;
    S.cone.visible = !S.dozing; S.cone.rotation.y = S.yaw;
    S.cone.scale.setScalar(SNEAK.see * (S.crouch ? 0.6 : 1));
    // does she see Lulu?
    const L = o.position, dx = L.x - EIMP.x, dz = L.z - EIMP.z, dist = Math.hypot(dx, dz);
    let a = Math.atan2(dx, dz) - S.yaw; while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2;
    const sees = !S.dozing && dist < SNEAK.see * (S.crouch ? 0.6 : 1) && (Math.abs(a) < SNEAK.cone || dist < 0.9);
    S.seen = sees;
    S.meter = Math.max(0, Math.min(1, S.meter + (sees ? SNEAK.gain : -SNEAK.fall) * dt));
    S.cone.material.color.set(S.meter > 0.66 ? "#FF5252" : S.meter > 0.3 ? "#FFAB40" : "#FFD54F");
    S.cone.material.opacity = 0.3 + S.meter * 0.25;
    drawInd(S, S.dozing ? "z" : S.meter > 0.02 ? "?" + Math.round(S.meter * 10) : "");
    if (S.meter >= 1) return caught(rt, false);
    // made it: into her room's bay
    if (L.x > DB.room[0] + 0.4 && L.z < DB.bay) madeIt(rt);
}
function endSneak(rt, quiet = false) {
    const d = rt.data, S = d.sneak;
    if (!S) return;
    S.done = true;
    if (S.cone) S.cone.visible = false;
    if (S.ind) S.ind.sp.visible = false;
    rt.def.walkSpeed = d.walk0 || 3.0;
    if (rt.lulu && rt.lulu.obj) rt.lulu.obj.scale.y = 1;
    if (!quiet) { set2(rt); }
}
function set2(rt) { const set = rt.set; set.hemi.intensity = 1.0; }
function madeIt(rt) {
    const d = rt.data;
    endSneak(rt);
    SM.curfewResult("sneaked");
    rt.bubble(pick(SNEAK.made), rt.lulu.obj, 3);
    rt.burst({ x: rt.lulu.obj.position.x, y: 1.3, z: rt.lulu.obj.position.z }, ["#B39DDB", "#FFFFFF", NAME.lime], 12, 1.6, 0.05);
    if (d.bracha) rt.wait(2.2).then(() => { if (!rt.disposed) rt.bubble("…nice. Very nice. I saw nothing. (I saw everything.)", d.bracha.p.obj, 3); });
    emit("sem:curfew", { phase: "sneaked" });
}
/** Caught (or she owned up): a talking-to and tea. Never a fine; then she's walked to her room — her bunk is hers. */
async function caught(rt, owned) {
    const d = rt.data, S = d.sneak;
    if (!S || S.done || d.talking) return;
    d.talking = true;
    endSneak(rt);
    S.caught = true;
    rt.busy = true;
    emit("sem:curfew", { phase: owned ? "ownedUp" : "caught" });
    const who = CAST.eim.name, o = { emoji: "💜", person: rt.byId.eim };
    if (!owned) { d.eim.p.obj.rotation.y = Math.atan2(rt.lulu.obj.position.x - EIMP.x, rt.lulu.obj.position.z - EIMP.z); rt.bubble("!", d.eim.p.obj, 1.2); await rt.wait(0.8); }
    if (rt.disposed) return;
    faceTo(rt, rt.byId.eim);
    await rt.say(who, owned ? EIM.ownUp : EIM.lateSeen, o);
    if (rt.disposed) return;
    await rt.say(who, pick(EIM.talk), o);
    if (rt.disposed) return;
    rt.burst({ x: EIMP.x + 1.0, y: 0.8, z: EIMP.z }, ["#FFFFFF", "#D7CCC8"], 8, 0.8, 0.04);
    await rt.say(who, EIM.tea, o);
    if (rt.disposed) return;
    SM.curfewResult(owned ? "ownedUp" : "caught");
    // walked to her room (the soft cut): her bunk is hers whatever happened
    dissolve(() => { rt.lulu.obj.position.set(d.wakeAt.x, 0, d.wakeAt.z); rt.lulu.obj.rotation.y = 0; rt.updateCamera(0, true); }, { ms: 700 });
    rt.busy = false; d.talking = false;
    rt.wait(1.2).then(() => { if (!rt.disposed) rt.bubble(owned ? "Tea. A talking-to. Bed. Worth it? …Worth it." : "Caught. Tea'd. Forgiven. Bed.", rt.lulu.obj, 3); });
}
function dormTick(rt, dt) {
    const d = rt.data;
    if (d.sneak && !d.sneak.done) sneakTick(rt, dt);
}
on("title", () => { RM.room = null; });
