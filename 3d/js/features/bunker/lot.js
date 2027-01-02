// features/bunker/lot.js — 🛖 LOWER LAKEWOOD: a glade in the pines on Route 9. The sign, Mendy and his trailer, the picture of what's under it all, five
// plots whose periscopes watch her go by, Zalmen at the tree line, her own hatch. It stands while she's in Lakewood. Frame: the lot's middle, +z to the street.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import { say, choose } from "../../core/dialog.js";
import * as K from "../coneypark/kit.js";
import { Bag, Sheet, leafy, words, tin, TAU, STEEL, DARK, MINT, CREAM, PINK, BULB, RING, ring, lid, hinge, scopeTop, clamp } from "./kit.js";
import { SV, live, rest } from "./state.js";
import { L, MENDY, ZALMEN, PLOTS, SPOT, TOWN } from "./data.js";

export const ZF = 10.6, SHOW = { x: 0.3, z: 2.0 }, AT = { 1: [-9.4, 3.2], 2: [-9.0, -2.6], 3: [-5.0, -6.6], 4: [-5.0, 5.0], 5: [1.4, -7.8] };
const MAN = { x: 3.6, z: 2.4 }, ZAL = { x: 10.6, z: -7.2 }, TRAILER = { x: 6.9, z: -3.6, ry: -0.28 };
export const S = { group: null, sheet: null, lids: {}, eyes: [], folk: {}, solids: [], dist: 1e9, talking: false, hailed: 0, key: "", t: 0 };
const _v = new THREE.Vector3();
export const world = (x, y, z, o = new THREE.Vector3()) => o.set(x, y, z).applyMatrix4(S.group.matrixWorld);
export const herPlot = () => (SV.own ? SV.plot : 0);
const me = () => (ctx.foot && ctx.foot.active && ctx.foot.pos) || (ctx.car && ctx.car.pos) || null;
const here = () => { const T = ctx.town; return !!(T && T.active && live() && (T.def && T.def.base ? T.def.base.id : T.id) === TOWN); };

// ── what is painted ──
/** The big picture: a slice of the ground with everything one could have in it. */
function slice(g, w, h) {
    const X = v => v * w, Y = v => v * h, R = (c, x, y, W, H, r = 0) => { g.fillStyle = c; g.beginPath(); g.roundRect(X(x), Y(y), X(W), Y(H), r * h); g.fill(); }, O = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), Y(r), 0, TAU); g.fill(); };
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#9ED3EA"); s.addColorStop(0.2, "#D9EFE9"); s.addColorStop(0.2, "#7DA653"); s.addColorStop(0.235, "#6B4A2F"); s.addColorStop(0.6, "#553A26"); s.addColorStop(1, "#3B281C"); g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = (i * 0.377) % 1, y = 0.27 + ((i * 0.613) % 1) * 0.72; O(i % 3 ? "rgba(255,230,190,.13)" : "rgba(0,0,0,.16)", x, y, 0.006 + (i % 4) * 0.004); }
    // upstairs: a house, a tree, a man who worries
    R("#E9D9B8", 0.74, 0.09, 0.13, 0.11); g.fillStyle = "#A8503C"; g.beginPath(); g.moveTo(X(0.72), Y(0.095)); g.lineTo(X(0.805), Y(0.015)); g.lineTo(X(0.89), Y(0.095)); g.fill(); O("#4F8A4B", 0.94, 0.1, 0.075); R("#6D4C33", 0.934, 0.15, 0.012, 0.05); O("#F3D0AE", 0.6, 0.115, 0.022); R("#5276A8", 0.587, 0.138, 0.026, 0.045); words(g, "YOU", X(0.6), Y(0.05), h * 0.052, "#2B2523");
    // the hatch, the ladder, the hall, the round door
    R("#B9B3A4", 0.105, 0.175, 0.07, 0.035); R("#E4679A", 0.1, 0.155, 0.08, 0.025, 0.01); R("#2A211D", 0.118, 0.21, 0.044, 0.33); g.strokeStyle = "#D9A441"; g.lineWidth = h * 0.007; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(X(0.127), Y(0.235 + i * 0.034)); g.lineTo(X(0.153), Y(0.235 + i * 0.034)); g.stroke(); }
    R("#4D5C54", 0.118, 0.46, 0.19, 0.1); R("#F2E7CC", 0.3, 0.33, 0.33, 0.235, 0.03); R("#8FBFA6", 0.3, 0.46, 0.33, 0.105); O("#7C8A83", 0.302, 0.49, 0.062); O("#D6483B", 0.302, 0.49, 0.024);
    // in the room: a lamp, a table with people round it, the wall of cans
    O("#FFE3A1", 0.45, 0.375, 0.02); g.strokeStyle = "#2B2523"; g.lineWidth = h * 0.004; g.beginPath(); g.moveTo(X(0.45), Y(0.33)); g.lineTo(X(0.45), Y(0.36)); g.stroke(); R("#8A5A34", 0.39, 0.495, 0.12, 0.014); for (const [x, c] of [[0.375, "#C8D96F"], [0.425, "#B5482F"], [0.475, "#7E57C2"], [0.525, "#26A69A"]]) { O("#F3D0AE", x, 0.45, 0.018); R(c, x - 0.012, 0.468, 0.024, 0.045); }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) R(["#D6483B", "#F2A33A", "#4E8B57"][(i + j) % 3], 0.553 + i * 0.008, 0.358 + j * 0.028, 0.0065, 0.022);
    // the lane under it, the cellar, the cinema
    R("#2A211D", 0.3, 0.63, 0.55, 0.115, 0.02); R("#D9A066", 0.31, 0.715, 0.53, 0.02); O("#E4679A", 0.42, 0.695, 0.02); for (let i = 0; i < 4; i++) { R("#FFFFFF", 0.79 + i * 0.011, 0.672, 0.008, 0.043, 0.01); R("#D6483B", 0.79 + i * 0.011, 0.682, 0.008, 0.006); }
    R("#2A211D", 0.68, 0.33, 0.19, 0.235, 0.05); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { O("#6A3B82", 0.703 + i * 0.029, 0.4 + j * 0.055, 0.017); R("#3B2A20", 0.69, 0.42 + j * 0.055, 0.17, 0.006); }
    R("#2A211D", 0.12, 0.8, 0.3, 0.16, 0.02); R("#FFF8E7", 0.135, 0.815, 0.1, 0.09); words(g, "1", X(0.185), Y(0.862), h * 0.06, "#2B2523"); for (let i = 0; i < 3; i++) R("#A8323A", 0.29 + i * 0.038, 0.885, 0.024, 0.055, 0.01);
    // what else is down there
    O("#C9A27A", 0.93, 0.72, 0.022); O("#C9A27A", 0.945, 0.715, 0.018); R("#6D4C33", 0.55, 0.87, 0.05, 0.035, 0.012); R("#6D4C33", 0.552, 0.835, 0.022, 0.05, 0.008); g.strokeStyle = "#E39AA6"; g.lineWidth = h * 0.012; g.lineCap = "round"; g.beginPath(); g.moveTo(X(0.7), Y(0.87)); g.quadraticCurveTo(X(0.72), Y(0.83), X(0.74), Y(0.87)); g.quadraticCurveTo(X(0.76), Y(0.91), X(0.78), Y(0.86)); g.stroke();
    const tag = (t, x, y, c = "#FFF6E0") => { g.font = `800 ${h * 0.04}px Fredoka, Arial, sans-serif`; const W = g.measureText(t).width + h * 0.03; g.fillStyle = "rgba(30,20,16,.72)"; g.beginPath(); g.roundRect(X(x) - W / 2, Y(y) - h * 0.027, W, h * 0.054, h * 0.02); g.fill(); words(g, t, X(x), Y(y), h * 0.04, c); };
    tag("ALSO YOU, SMARTER", 0.45, 0.592); tag("CELLAR", 0.775, 0.592); tag("BOWLING", 0.57, 0.657); tag("CINEMA (1)", 0.355, 0.84); tag("BOOT (INCLUDED)", 0.578, 0.94); g.strokeStyle = "#5A4B34"; g.lineWidth = h * 0.028; g.strokeRect(0, 0, w, h);
}
const plate = p => (g, w, h) => tin("#EFE8D4", "#5A4B34", [[p.who, 0.42, "#33403D"], [p.up, 0.26, "#A8503C"]])(g, w, h);
const herPlate = () => (SV.own && SV.plot === 4 ? { who: "LULU", up: "WIPE YOUR FEET. THEN WIPE THE LADDER" } : { who: "PLOT 4", up: "THE LAST ONE. AS ALWAYS" });
const pfPlate = () => (SV.own && SV.plot === 3 ? { who: SV.pf === "in" || SV.pf === "stays" ? "LULU & PFEFFER" : "LULU", up: "USED. SO WHAT" } : PLOTS[2]);

// ── what stands ──
/** tall: the lens stays on her side of it too (the sign stood between them, right where the Map leads her: a screen full of the letter D) */
function solid(x, z, r, tall = false) { const p = world(x, 0, z, _v), c = ctx.town.addCollider({ x: p.x, z: p.z, r, kind: "house", camWall: tall }); if (c) S.solids.push(c); }
function pad(k, x, z, r, c, sx = 1, y = 0.03) { k.cyl(r, r + 0.12, 0.03, c, x, y, z, { sx }, 18); }
function trailer(k) {
    k.sub(b => {
        const sh = new THREE.Shape(), W = 5.4, H = 2.5, r = 0.72; sh.moveTo(-W / 2 + r, 0); sh.lineTo(W / 2 - r, 0); sh.quadraticCurveTo(W / 2, 0, W / 2, r); sh.lineTo(W / 2, H - r); sh.quadraticCurveTo(W / 2, H, W / 2 - r, H); sh.lineTo(-W / 2 + r, H); sh.quadraticCurveTo(-W / 2, H, -W / 2, H - r); sh.lineTo(-W / 2, r); sh.quadraticCurveTo(-W / 2, 0, -W / 2 + r, 0);
        const g = new THREE.ExtrudeGeometry(sh, { depth: 2.1, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 5 }); g.deleteAttribute("uv"); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); b.add(g, "#DCE3DE", 0, 0.62, -1.05);
        for (const y of [1.25, 1.42]) b.box(5.5, 0.09, 2.38, y < 1.3 ? "#C8D96F" : "#4E6B3A", 0, y, 0); for (let i = 0; i < 9; i++) b.ball(0.035, "#9AA8A0", -2.3 + i * 0.57, 2.95, 1.17, {}, 5);
        b.box(1.0, 1.95, 0.08, "#5A4B34", 1.5, 1.65, 1.17); b.box(0.86, 1.8, 0.1, "#A8603C", 1.5, 1.65, 1.18); b.cyl(0.2, 0.2, 0.06, "#BFE9F5", 1.5, 2.1, 1.24, { rx: Math.PI / 2 }, 14); b.torus(0.21, 0.035, "#D9A441", 1.5, 2.1, 1.25, {}, TAU, 14); b.ball(0.05, "#D9A441", 1.16, 1.6, 1.27, {}, 7); b.box(1.2, 0.18, 0.6, "#8C8674", 1.5, 0.34, 1.5); b.box(1.2, 0.18, 0.4, "#8C8674", 1.5, 0.12, 1.85);
        b.box(1.9, 0.95, 0.08, "#5A4B34", -1.0, 2.0, 1.17); b.box(1.74, 0.8, 0.1, BULB, -1.0, 2.0, 1.18, { m: "glow" }); b.box(0.05, 0.8, 0.12, "#5A4B34", -1.0, 2.0, 1.19); for (let i = 0; i < 4; i++) b.box(0.28, 0.22 + (i % 2) * 0.1, 0.05, ["#D6483B", "#4E8B57", "#F2A33A", "#D6483B"][i], -1.6 + i * 0.4, 1.74 + (i % 2) * 0.05, 1.25);
        for (let i = 0; i < 6; i++) b.box(0.52, 0.05, 1.5, i % 2 ? CREAM : "#4E6B3A", -2.2 + i * 0.52, 2.72, 1.9, { rx: 0.24 }); for (const x of [-2.4, 0.6]) b.cyl(0.035, 0.035, 2.5, "#8C8674", x, 1.27, 2.58, {}, 6);
        for (const x of [-1.5, 0.2]) { b.torus(0.32, 0.13, "#2B2523", x, 0.36, 1.05, {}, TAU, 14); b.cyl(0.18, 0.18, 0.2, "#B0BEB6", x, 0.36, 1.05, { rx: Math.PI / 2 }, 12); b.torus(0.32, 0.13, "#2B2523", x, 0.36, -1.05, {}, TAU, 14); } b.box(0.12, 0.6, 0.12, "#8C8674", 2.4, 0.32, 0.8); b.box(1.1, 0.1, 0.1, "#8C8674", -3.1, 0.5, 0);
        b.cyl(0.16, 0.2, 0.5, "#9AA8A0", -1.8, 3.5, 0, {}, 10); b.cone(0.3, 0.2, "#7C8A83", -1.8, 3.82, 0, {}, 10); b.box(0.5, 0.34, 0.4, "#8C8674", 0.6, 3.4, -0.2);
    }, TRAILER.x, 0, TRAILER.z, { ry: TRAILER.ry });
}
function chair(k, x, z, ry, c) { k.sub(b => { b.box(0.56, 0.05, 0.5, c, 0, 0.45, 0); b.box(0.56, 0.5, 0.05, c, 0, 0.76, -0.27, { rx: -0.16 }); for (const s of [-0.26, 0.26]) { b.beam([s, 0, 0.26], [s, 0.46, -0.22], 0.04, "#B0BEB6"); b.beam([s, 0, -0.26], [s, 0.46, 0.2], 0.04, "#B0BEB6"); } }, x, 0, z, { ry }); }
function gnome(k, x, z, ry, c) { k.sub(b => { b.cyl(0.13, 0.17, 0.3, c, 0, 0.15, 0, {}, 9); b.ball(0.12, "#F3D0AE", 0, 0.38, 0, {}, 9); b.cone(0.13, 0.34, "#D6483B", 0, 0.6, -0.01, {}, 9); b.cone(0.11, 0.2, "#F5F0E6", 0, 0.29, 0.08, { rx: Math.PI }, 8); b.cyl(0.05, 0.05, 0.09, "#33403D", 0.03, 0.42, 0.12, { rx: Math.PI / 2 }, 8); b.cyl(0.05, 0.05, 0.09, "#33403D", -0.05, 0.42, 0.12, { rx: Math.PI / 2 }, 8); }, x, 0, z, { ry }); }

/** All of it now. */
export function build() { drop(); const it = steps(); while (!it.next().done); }
/** …or a little each frame, when she has just come into town (one frame of it was 75-130 ms). */
function more(ms = 4) { const t = performance.now(); try { do { if (S.job.next().done) { S.job = null; if (S.group) S.group.visible = true; return; } } while (performance.now() - t < ms); } catch (e) { S.job = null; throw e; } }
function* steps() {
    if (!here()) return; const sp = ctx.town.spot(SPOT); if (!sp) return; const g = S.group = new THREE.Group(); g.name = "LowerLakewood"; g.position.set(sp.x, 0, sp.z); g.rotation.y = Math.atan2(sp.nx, sp.nz); ctx.scene.add(g); g.updateMatrixWorld(true); K.keepShared();
    const k = new Bag(), low = K.lowTier(), sh = S.sheet = new Sheet(1024, 1024), mine = herPlot();
    // the ground: gravel where people walk, bare dirt round every hole
    pad(k, 0.6, 2.0, 5.6, "#B7A98C", 1.25, 0.02); k.box(4.4, 0.04, 7, "#B7A98C", 0.6, 0.02, 8.4); pad(k, 6.2, -1.6, 3.7, "#AD9F83", 1.1, 0.024); pad(k, -6.6, 1.6, 4.4, "#A6977A", 0.9, 0.022); pad(k, 0, -6.2, 3.8, "#A6977A", 1.3, 0.021);
    for (let i = 0; i < (low ? 26 : 54); i++) { const a = i * 2.4, r = 3 + (i * 0.73) % 8.4, x = Math.sin(a) * r * 1.1, z = Math.cos(a) * r * 0.85; k.ball(0.07 + (i % 3) * 0.03, ["#8E8169", "#C8BB9E", "#7C705A"][i % 3], x, 0.04, z, { sy: 0.6 }, 5); }
    for (let i = 0; i < (low ? 8 : 18); i++) { const s = i % 2 ? -1 : 1, z = -9.6 + i * 1.12, x = s * (11.2 + (i % 3) * 0.3); for (let j = 0; j < 3; j++) k.cone(0.1, 0.5 + j * 0.12, ["#6E9445", "#7FA650", "#5D8240"][j], x + j * 0.16 - 0.16, 0.26, z + (j % 2) * 0.14, { rz: (j - 1) * 0.25 }, 5); }
    yield;
    // pines round the back and the sides: a glade, not a field
    for (const [x, z, h] of [[-11.8, -7.6, 6.4], [-8.4, -10.6, 7.6], [-4.4, -11.6, 6.2], [-0.6, -10.9, 7.4], [3.4, -11.8, 6.6], [7.2, -10.4, 7.8], [11.4, -10.8, 6.6], [13.4, -5.0, 7.2], [-13.0, 0.6, 6.8], [-12.6, -3.6, 5.6], [13.0, 0.4, 6.0]].slice(0, low ? 8 : 11)) k.leaf(() => { k.cyl(0.2, 0.3, h * 0.34, "#5E4330", x, h * 0.17, z, {}, 7); for (let j = 0; j < 3; j++) k.cone(h * (0.3 - j * 0.066), h * 0.4, ["#2C7A41", "#328649", "#3C9453"][j], x, h * (0.42 + j * 0.2), z, { ry: x + j }, 7); });
    yield;
    // the sign by the road, turned to who is driving in
    const SX = -9.0, SZ = 8.5, SR = -0.62; k.sub(b => { for (const s of [-2.3, 2.3]) { b.cyl(0.13, 0.15, 3.9, "#6D4C33", s, 1.95, -0.3, {}, 8); b.ball(0.2, "#C8D96F", s, 3.95, -0.3, {}, 8); } b.box(5.5, 2.2, 0.12, "#4E6B3A", 0, 2.45, -0.06); for (const s of [-1.5, 1.5]) { b.beam([s, 3.55, 0], [s, 3.85, 0.7], 0.05, DARK); b.cone(0.16, 0.2, DARK, s, 3.86, 0.74, { rx: 0.5 }, 9); b.ball(0.08, BULB, s, 3.77, 0.72, { m: "glow" }, 8); } }, SX, 0, SZ, { ry: SR });
    const put = (x, y, z, ry, f) => { const c = Math.cos(ry), s = Math.sin(ry); f(x + s * 0.02, y, z + c * 0.02, ry); };
    put(SX, 2.45, SZ, SR, (x, y, z, r) => sh.add(5.3, 2.0, x, y, z, r, tin("#5B7D45", "#F2E7CC", [[L.sign[0], 0.36, "#FFF6E0"], [L.sign[1], 0.17, "#E9F2A8"], [L.sign[2], 0.13, "#FFFFFF"]]), { px: 150 }));
    yield;
    // the picture of what's under it all
    const PX = 9.0, PZ = 3.6, PR = -0.55; k.sub(b => { for (const s of [-2.35, 2.35]) b.cyl(0.1, 0.12, 3.3, "#6D4C33", s, 1.65, -0.24, {}, 8); b.box(5.3, 2.9, 0.1, "#5A4B34", 0, 1.95, -0.06); b.box(5.7, 0.12, 0.7, "#4E6B3A", 0, 3.5, 0.12, { rx: 0.22 }); }, PX, 0, PZ, { ry: PR }); put(PX, 1.95, PZ, PR, (x, y, z, r) => sh.add(5.0, 2.65, x, y, z, r, slice, { px: 150 }));
    yield;
    trailer(k); const tr = (x, y, z) => { const c = Math.cos(TRAILER.ry), s = Math.sin(TRAILER.ry); return [TRAILER.x + x * c + z * s, y, TRAILER.z - x * s + z * c]; }; sh.add(1.5, 0.5, ...tr(1.5, 2.88, 1.2), TRAILER.ry, tin("#F2E7CC", "#5A4B34", [["OFFICE", 0.46, "#33403D"], ["(UPSTAIRS)", 0.24, "#A8503C"]]), { px: 130 });
    yield;
    chair(k, 2.4, -0.8, 0.5, "#D6483B"); chair(k, 5.2, 0.6, -0.4, "#4E8B57"); k.cyl(0.34, 0.34, 0.05, "#F2E7CC", 3.7, 0.62, -1.0, {}, 14); k.cyl(0.05, 0.05, 0.6, DARK, 3.7, 0.3, -1.0, {}, 7); k.cyl(0.07, 0.06, 0.12, "#FFFFFF", 3.6, 0.7, -0.95, {}, 8); k.box(0.3, 0.03, 0.22, "#C8D96F", 3.85, 0.66, -1.05, { ry: 0.4 });
    gnome(k, -2.4, 7.4, 0.4, "#4E6B9A"); gnome(k, 6.0, 6.6, -0.6, "#7E57C2"); gnome(k, -7.2, -4.6, 0.9, "#4E8B57");
    yield;
    // the plots
    for (const p of PLOTS) {
        yield; const [x, z] = AT[p.n], hers = p.n === mine, free = p.n === 4 && mine !== 4;
        k.cyl(1.5, 2.0, 0.24, "#8A6B48", x, 0.06, z, {}, 16); if (!free) { ring(k, x, z, hers ? "#D9CDB4" : "#B9B3A4"); const L_ = S.lids[p.n] = hinge(lid(hers ? PINK : ["#6E7F78", "#8A7F5C", "#5F7387", "#6E7F78", "#8A5F52"][p.n - 1]), x, z); g.add(L_); solid(x, z, 1.0); }
        else { k.box(1.3, 0.5, 1.3, "#8A6B48", x, 0.1, z); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { k.cyl(0.04, 0.05, 0.8, "#E9DFCB", x + a, 0.4, z + b, {}, 6); k.box(0.02, 0.16, 0.26, "#D6483B", x + a, 0.74, z + b + 0.13); } k.beam([x - 1, 0.6, z - 1], [x + 1, 0.6, z - 1], 0.025, "#F2A33A"); k.beam([x + 1, 0.6, z - 1], [x + 1, 0.6, z + 1], 0.025, "#F2A33A"); k.beam([x + 1, 0.6, z + 1], [x - 1, 0.6, z + 1], 0.025, "#F2A33A"); k.beam([x - 1, 0.6, z + 1], [x - 1, 0.6, z - 1], 0.025, "#F2A33A"); k.sub(b => { b.cyl(0.03, 0.03, 1.2, "#8A5A34", 0, 0.6, 0, {}, 6); b.box(0.3, 0.34, 0.05, "#90A4AE", 0, 0.1, 0); b.box(0.24, 0.05, 0.05, "#8A5A34", 0, 1.2, 0); }, x + 0.35, 0.3, z - 0.2, { rz: 0.16, ry: 0.4 }); }
        const s = x > 0 ? -1 : 1, px = x + s * 1.45, pz = z + 1.15; k.cyl(0.035, 0.035, 0.95, "#8C8674", px, 0.47, pz - 0.03, {}, 6); sh.add(1.5, 0.62, px, 1.1, pz, s * 0.25, p.n === 4 ? (c, w, h) => plate(herPlate())(c, w, h) : p.n === 3 ? (c, w, h) => plate(pfPlate())(c, w, h) : plate(p), { px: 110, name: "plot" + p.n });
        k.cyl(0.09, 0.11, 0.55, STEEL, x - s * 1.3, 0.3, z - 0.75, {}, 9); k.ball(0.19, STEEL, x - s * 1.3, 0.6, z - 0.75, { sy: 0.6 }, 9);          // (the vent)
        if (!free || SV.parts.includes("scope")) { if (hers && !SV.parts.includes("scope")) continue; const e = scopeTop(hers ? PINK : ["#6E7F78", "#8A7F5C", "#5F7387", "#6E7F78", "#8A5F52"][p.n - 1], 1.15 + (p.n % 3) * 0.12); e.position.set(x + s * 0.6, 0.1, z - 1.3); g.add(e); S.eyes.push({ o: e, n: p.n, duck: 0, a: p.n * 1.3 }); }
    }
    { const [x, z] = AT[4]; const n = mine === 4 ? 1 + SV.parts.length : 0; if (n) for (let i = 0; i < n * 3; i++) { const a = i * 2.4; k.ball(0.42 + (i % 3) * 0.14, ["#7A5A3A", "#8A6B48", "#6B4D31"][i % 3], x - 2.6 + Math.sin(a) * (0.3 + i * 0.05), 0.15 + (i % 4) * 0.13, z - 1.9 + Math.cos(a) * (0.3 + i * 0.045), { sy: 0.7 }, 7); } if (n) { k.cyl(0.035, 0.035, 1.05, "#8C8674", x + 1.5, 0.52, z - 0.4, {}, 6); k.box(0.3, 0.26, 0.46, PINK, x + 1.5, 1.14, z - 0.4); k.cyl(0.15, 0.15, 0.46, PINK, x + 1.5, 1.27, z - 0.4, { rx: Math.PI / 2 }, 12); k.box(0.03, 0.2, 0.05, "#D6483B", x + 1.67, 1.34, z - 0.4); } }
    yield;
    // the show one: always open
    k.cyl(1.7, 2.1, 0.2, "#9A8C6E", SHOW.x, 0.06, SHOW.z, {}, 18); ring(k, SHOW.x, SHOW.z, "#D8D2C0"); const so = S.lids.show = hinge(lid("#4E6B3A"), SHOW.x, SHOW.z); so.lid(1); g.add(so); sh.add(0.9, 0.42, SHOW.x, 1.42, SHOW.z - RING.r + 0.24, 0, tin("#C8D96F", "#33403D", [["COME IN", 0.4, "#33403D"], ["WE'RE UNDER", 0.32, "#A8503C"]]), { px: 130, rx: -0.35 }); solid(SHOW.x, SHOW.z, 1.0); k.sub(b => { b.cyl(0.03, 0.03, 1.0, "#8C8674", 0, 0.5, 0, {}, 6); }, SHOW.x - 1.6, 0, SHOW.z + 1.0); sh.add(1.05, 0.62, SHOW.x - 1.6, 1.15, SHOW.z + 1.03, 0.2, tin("#C8D96F", "#33403D", [["SHOW BUNKER", 0.36, "#33403D"], ["MIND THE DOWN", 0.3, "#A8503C"]]), { px: 120 }); for (const s of [-1, 1]) k.ball(0.1, BULB, SHOW.x + s * 0.55, 0.36, SHOW.z + 0.62, { m: "glow" }, 7);
    yield;
    // Zalmen's corner: a cooler, a car trunk's worth of nothing
    k.box(0.9, 0.5, 0.55, "#3E78B2", ZAL.x, 0.27, ZAL.z - 0.1, { ry: 0.5 }); k.box(0.94, 0.12, 0.59, "#F5F0E6", ZAL.x, 0.57, ZAL.z - 0.1, { ry: 0.5 }); k.cyl(0.62, 0.62, 0.05, "#8A7F5C", ZAL.x + 1.15, 0.6, ZAL.z - 0.8, { rx: 1.2 }, 18); k.torus(0.2, 0.03, "#8C4A34", ZAL.x + 1.15, 0.66, ZAL.z - 0.74, { rx: -0.36 }, TAU, 12);
    yield;
    // lights on a string from the trailer to the sign
    { const a = [4.6, 3.3, -2.2], b = [-6.7, 3.9, 8.0], n = 12; let was = a; for (let i = 1; i <= n; i++) { const u = i / n, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.75, a[2] + (b[2] - a[2]) * u]; k.beam(was, q, 0.018, DARK); if (i < n) k.ball(0.075, BULB, q[0], q[1] - 0.09, q[2], { m: "glow" }, 7); was = q; } }
    yield;
    const B = k.build("BunkerLot", { shadow: !low }); g.add(leafy(K.matte(B))); yield; g.add(sh.mesh(0.16)); yield;
    for (const [x, z, r] of [[5.3, -3.1, 1.3], [7.0, -3.6, 1.4], [8.7, -4.1, 1.3]]) solid(x, z, r, true);
    for (const [x, z, ry] of [[SX, SZ, SR], [PX, PZ, PR]]) for (const u of [-2.0, -0.7, 0.7, 2.0]) solid(x + Math.cos(ry) * u, z - Math.sin(ry) * u, 0.82, true);
    solid(ZAL.x, ZAL.z, 0.6);
    folk(); S.key = keyNow();
}
const keyNow = () => [SV.own, SV.plot, SV.pf, SV.parts.length, rest() ? 1 : 0].join();
function folk() {
    if (rest()) return; if (!models.npcMan) { ensureModels(["npcMan"]).then(() => { if (S.group && !S.folk.mendy) folk(); }).catch(() => { }); return; }
    const one = (id, d, at, ry) => { const p = spawnPerson(d.key, { colors: d.colors }); p.obj.position.set(at.x, 0.02, at.z); p.obj.rotation.y = ry; p.home = { x: at.x, z: at.z, ry }; S.group.add(p.obj); S.folk[id] = p; return p; };
    const m = one("mendy", MENDY, MAN, -0.5); { const b = new Bag(); for (const q of [-0.075, 0.075]) b.ball(0.062, "#1D1D24", q, 0, 0, { sz: 0.4, sy: 0.85 }, 9); b.box(0.29, 0.025, 0.03, "#1D1D24", 0, 0.035, -0.01); shades(m, b); } if (!SV.own) { const z = one("zalmen", ZALMEN, { x: ZAL.x - 0.8, z: ZAL.z + 0.4 }, -0.8); z.shy = true; }
}
/** Mendy's sunglasses: he hasn't been up long. */
function shades(p, b) { const h = p.limbs && (p.limbs.Head || p.obj.getObjectByName("Head")); const o = b.build("MendyShades"); if (h && h.userData && h.userData.basePos) { o.position.set(0, 0.2, 0.2); h.add(o); } else { o.position.set(0, 1.6, 0.2); p.obj.add(o); } p.shades = o; }
export function drop() {
    S.job = null; if (!S.group) return; const g = S.group; S.group = null; g.removeFromParent(); if (S.sheet) S.sheet.dispose(); const mine = new Set(); g.traverse(o => { if (o.isMesh && o.userData.ownGeometry && !mine.has(o.geometry)) { mine.add(o.geometry); o.geometry.dispose(); } }); for (const c of S.solids) c.r = 0; Object.assign(S, { sheet: null, lids: {}, eyes: [], folk: {}, solids: [], key: "", dist: 1e9 });
}

// ── it lives ──
function tick(dt) {
    if (!S.group) { if (here() && ctx.town.spot(SPOT) && (S.t += dt) > 0.5) { S.t = 0; S.job = steps(); more(); if (S.job && S.group) S.group.visible = false; } return; } if (!here()) return drop();
    if (S.job) return more();
    if (!S.busy && S.key !== keyNow()) return build();
    const p = me(); if (!p) return; const P = _v.set(p.x, 0, p.z); S.group.worldToLocal(P); const hx = P.x, hz = P.z; S.dist = Math.hypot(hx, hz); S.group.visible = S.dist < 230; if (S.dist > 60) return; const t = ctx.time;
    if (S.sheet && S.sheet.m) S.sheet.m.material.emissiveIntensity = K.isNight() ? 0.5 : 0.16;
    for (const e of S.eyes) {          // (they all have a look at her; close up they'd rather not)
        const dx = hx - e.o.position.x, dz = hz - e.o.position.z, d = Math.hypot(dx, dz), want = d < 26 ? Math.atan2(dx, dz) : Math.sin(t * 0.25 + e.n * 2) * 1.5; let q = want - e.a; q = Math.atan2(Math.sin(q), Math.cos(q)); e.a += q * Math.min(1, dt * 2.2); e.o.rotation.y = e.a;
        const shy = d < 1.9 && e.n !== herPlot() ? 1 : 0; e.duck += (shy - e.duck) * Math.min(1, dt * (shy ? 9 : 1.4)); e.o.position.y = 0.1 - e.duck * 1.12;
    }
    for (const f of LIVE) f(dt, hx, hz);
    for (const id in S.folk) {
        const f = S.folk[id], d = Math.hypot(hx - f.home.x, hz - f.home.z), on_ = d < 45; f.obj.visible = on_; if (!on_) continue; if (d < 9) f.face(hx, hz, dt, 4);
        const talk = S.talking === id; f.update(dt, { talk: talk && ctx.dialogOpen, wave: id === "mendy" && !talk && d < 11 && d > 3.4 && Math.sin(t * 0.9) > 0.2 });
        if (!talk && !S.busy && ctx.foot && ctx.foot.active && ctx.state === "footRun") { if (id === "mendy" && d < 8.5 && t - S.hailed > 45 && !SV.met) { S.hailed = t; K.say(f.obj, L.hail[Math.floor(t) % L.hail.length], 4.4); } if (id === "zalmen" && d < 5.5 && t - (S.psst || -99) > 26) { S.psst = t; f.act && f.act("whisper"); K.say(f.obj, L.psst[Math.floor(t / 26) % 2], 2.6); } }
    }
}
hook("tick", dt => { if (!ctx.paused) try { tick(dt || 0.016); } catch (e) { S.err = String(e && e.stack || e); console.warn("[bunker] lot", e); } });
on("town:leave", drop); on("run:start", drop);

// ── two people talking on the lot ──
/** Both of them in the picture, from the side with the street behind. fn({ p, say, choose }). */
export async function scene(id, person, home, fn) {
    if (!person || S.talking || S.busy || !ctx.foot.script) return; S.talking = id; let over = false, cam = null; if (ctx.foot.clearSay) try { ctx.foot.clearSay(person.obj); } catch (e) { /* nothing up */ } const him = world(home.x, 0, home.z), her = ctx.foot.pos.clone(); if (ctx.cam.blend) ctx.cam.blend(0.6);
    const ok = ctx.foot.script({
        update(dt, P, F) { F.lulu.face(him.x, him.z, dt, 8); F.lulu.update(dt, { walk: 0 }); return !over && !!S.group; },
        camera(dt) {
            if (!cam) { const tall = ctx.camera.aspect < 1, mx = (him.x + her.x) / 2, mz = (him.z + her.z) / 2, l = Math.hypot(her.x - him.x, her.z - him.z) || 1, px = (her.x - him.x) / l, pz = (her.z - him.z) / l, st = world(0, 0, 40), k = Math.sign(-pz * (st.x - mx) + px * (st.z - mz)) || 1, D = (tall ? 4.6 : 3.4) + l * 0.35; cam = { from: new THREE.Vector3(mx - pz * k * D + px * D * 0.42, tall ? 2.0 : 1.75, mz + px * k * D + pz * D * 0.42), look: new THREE.Vector3(mx, tall ? 0.75 : 1.02, mz) }; }
            ctx.cam.cinematic(cam.from, cam.look, dt, 4, ctx.camera.aspect < 1 ? 52 : 44, { see: new THREE.Vector3(him.x, 1.2, him.z), cast: [him, her] }); return true;
        },
        abort() { over = true; },
    });
    try { if (ok) return await fn({ p: person, say, choose }); } catch (e) { console.error("[bunker] talk", e); } finally { over = true; S.talking = false; }
}
/** Others who stand on it (word.js): fn(dt, her x, her z) in the lot's metres, every frame she's near. */
export const LIVE = [];
