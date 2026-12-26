// features/onpaper/site.js — 🕳️ what stands on the lot (ci/il-sea): the hoarding with the poster, the booth with the model and its tiny
// trees, the hole, the floors she paid for, three columns to knock on, the crane, the men, his car. Everything rules.js › signs() says is
// here to SEE: how many work, whether the crane is still there, what he drives, a suitcase. Finished: a white building with a pink balcony.
// Frame: the lot's middle, +z out to the street (the lot 26 × 16 m, its line at z 8). Merged; rebuilt when the building changes.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { freeTree } from "../../core/kept.js";
import { Parts, mats, Boards, nightK } from "../coney/kit.js";
import { tone } from "../interiors/fx.js";
import { gone as personGone } from "../deadsea/index.js";
import { toWorld } from "../town/plan.js";
import { TUNE, KOBI, MAZAL, BUYER, NAME, GONE } from "./data.js";
import { signs } from "./rules.js";

export const LOT = "almostTower", FH = 3.1, BX = 13, BZ = 8.4, B0 = -2.6;          // (a floor's height, the building's footprint, its middle)
export const AT = { kobi: [6.5, 10.3], booth: [9.6, 7.2], poster: [-6.6, 8.2], cols: [[-0.7, 5.4], [1.4, 5.4], [3.5, 5.4]], mazal: [12.2, 10.4], buyer: [-10.4, 9.9], door: [2.4, 2.4], board: [4.6, 2.0], car: [-13.2, 13.4] };
const V = { g: null, M: null, B: null, own: [], folk: {}, crew: [], cols: [], crane: null, hook: null, top: null, topY: 0, key: "", rise: 0, dust: 0, lift: null, t: 0, solids: [], frame: null, chalk: null };
export const SITE = V;
const _v = new THREE.Vector3();
export const world = (x, y, z, o = new THREE.Vector3()) => (V.g ? o.set(x, y, z).applyMatrix4(V.g.matrixWorld) : null);
export const local = p => { if (!V.g || !p) return null; _v.set(p.x, 0, p.z); V.g.worldToLocal(_v); return { x: _v.x, z: _v.z }; };
export const heading = (h = 0) => h + (V.g ? V.g.rotation.y : 0);

function poster(g, W, H, sold) {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#4FB3E8"); sky.addColorStop(1, "#FFF1CF"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = "#2C8FB8"; g.fillRect(0, H * 0.72, W, H * 0.12); g.fillStyle = "#F2DEAE"; g.fillRect(0, H * 0.82, W, H * 0.18);
    const x = W * 0.60, w = W * 0.27; for (let i = 0; i < 9; i++) { const y = H * 0.84 - (i + 1) * H * 0.082; g.fillStyle = i % 2 ? "#FFFFFF" : "#F4F4F4"; g.fillRect(x, y, w, H * 0.082); g.fillStyle = "#7FD1E6"; for (let k = 0; k < 4; k++) g.fillRect(x + 6 + k * w / 4, y + 5, w / 4 - 12, H * 0.045); g.fillStyle = "#6FAF5A"; g.fillRect(x - 4, y + H * 0.066, w + 8, 4); }
    g.fillStyle = "#3E7D35"; for (const [a, b, r] of [[0.52, 0.8, 16], [0.92, 0.79, 20], [0.97, 0.82, 14]]) { g.beginPath(); g.arc(W * a, H * b, r, 0, 7); g.fill(); }
    // happy people; one is walking a dog on the roof
    const man = (px, py, s, c) => { g.fillStyle = c; g.fillRect(px - 4 * s, py - 16 * s, 8 * s, 16 * s); g.fillStyle = "#F1C9A5"; g.beginPath(); g.arc(px, py - 20 * s, 4.4 * s, 0, 7); g.fill(); g.strokeStyle = c; g.lineWidth = 2.6 * s; g.beginPath(); g.moveTo(px - 4 * s, py - 13 * s); g.lineTo(px - 11 * s, py - 22 * s); g.moveTo(px + 4 * s, py - 13 * s); g.lineTo(px + 11 * s, py - 22 * s); g.stroke(); };
    man(W * 0.47, H * 0.94, 1.5, "#EC407A"); man(W * 0.53, H * 0.95, 1.3, "#5E35B1"); man(W * 0.66, H * 0.105, 0.7, "#F4511E"); g.fillStyle = "#5D4037"; g.fillRect(W * 0.70, H * 0.085, 13, 6); g.fillRect(W * 0.725, H * 0.07, 5, 5);
    g.textAlign = "left"; g.fillStyle = "#0D3B57"; g.font = "900 42px Fredoka, Arial"; g.fillText("THE ALMOST", 22, 54); g.fillText("TOWER", 22, 96); g.font = "700 20px Fredoka, Arial"; g.fillStyle = "#E65100"; g.fillText(sold ? "ONE LEFT. (it's yours)" : "ONLY ONE LEFT!", 22, 130); g.fillStyle = "#37474F"; g.font = "600 15px Fredoka, Arial"; g.fillText("six floors · a sea view if you lean", 22, 156); g.fillText("ready after the holidays*", 22, 177); g.font = "600 10px Fredoka, Arial"; g.fillText("*it doesn't say which", 22, 193);
}
function plane(tex, w, h, x, y, z, ry, name) { const gm = new THREE.PlaneGeometry(w, h), m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }), q = new THREE.Mesh(gm, m); q.position.set(x, y, z); q.rotation.y = ry; q.name = name; V.g.add(q); V.own.push(m, tex); return q; }
const canvas = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/** One floor of it at height y: bare concrete (raw), or white with windows. crooked = nobody asked anybody. */
function storey(P, y, raw, i, crooked) {
    const W = crooked ? BX - 2.4 : BX, D = crooked ? BZ - 1.6 : BZ, k = crooked ? 0.02 : 0;
    P.box(W + 0.5, 0.26, D + 0.5, 0, y + 0.13, B0, raw ? "#B4B0A8" : "#ECE8DF", { rz: k });
    for (const [a, b] of [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]]) P.box(0.42, FH - 0.26, 0.42, a * (W / 2 - 0.3), y + FH / 2 + 0.13, B0 + b * (D / 2 - 0.3), raw ? "#A39F97" : "#E4E0D7", { rz: k });
    if (raw) { for (let q = 0; q < 5; q++) P.box(0.07, FH - 0.3, 0.07, -W / 2 + 1.6 + q * 2.4, y + FH / 2 + 0.1, B0 + D / 2 - 1.0, "#C98B3A"); P.box(1.1, 0.5, 0.7, W / 2 - 2.2, y + 0.5, B0 + 0.5, "#C7744E"); return; }
    P.box(W, FH - 0.26, D - 0.1, 0, y + FH / 2 + 0.13, B0, i % 2 ? "#FAF8F3" : "#F3F0E9", { rz: k });
    for (let q = 0; q < 4; q++) { const x = -W / 2 + W / 8 + q * W / 4; P.box(W / 4 - 0.9, 1.35, 0.12, x, y + 1.75, B0 + D / 2, "#5FA7C4", { look: (q * 3 + i * 5) % 7 < 3 ? "lit" : "win" }); P.box(W / 4 - 0.8, 0.1, 0.2, x, y + 1.02, B0 + D / 2 + 0.02, "#FFFFFF"); if ((q + i) % 3 === 0) P.box(W / 4 - 0.9, 0.55, 0.05, x, y + 2.15, B0 + D / 2 + 0.07, "#E8C27A"); }
    for (const s of [-1, 1]) for (let q = 0; q < 2; q++) P.box(0.12, 1.2, 1.4, s * W / 2, y + 1.75, B0 - 1.6 + q * 3, "#6FB0C9", { look: "shiny" });
    if (!crooked) { P.box(4.4, 0.16, 1.5, -W / 2 + 2.6, y + 0.24, B0 + D / 2 + 0.75, "#FFFFFF"); P.box(4.4, 0.85, 0.08, -W / 2 + 2.6, y + 0.75, B0 + D / 2 + 1.46, i === 5 ? "#FF6FB5" : "#DCE7EA"); for (const s of [-2.2, 2.2]) P.box(0.08, 0.85, 1.5, -W / 2 + 2.6 + s, y + 0.75, B0 + D / 2 + 0.75, i === 5 ? "#FF6FB5" : "#DCE7EA"); }
    else { P.box(2, 1.1, 1.2, 1.5, y + FH + 0.75, B0, "#90A4AE", { rz: 0.05 }); }
}
function man(key, colors, x, z, ry, scale = 1) { let p = null; try { p = spawnPerson(key, { colors, scale }); } catch (e) { return null; } if (!p) return null; p.obj.position.set(x, 0, z); p.obj.rotation.y = ry; p.obj.traverse(o => { if (o.isMesh) o.castShadow = false; }); p.home = { x, z, ry }; V.g.add(p.obj); return p; }
function helmet(p, hex) { const g = new THREE.SphereGeometry(0.225, 9, 5, 0, 6.3, 0, 1.5), m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 }), h = new THREE.Mesh(g, m); h.position.set(0, 1.64, 0); h.scale.set(1, 0.95, 1.1); p.obj.add(h); V.own.push(g, m); }
const solid = (x, z, r, kind = "house") => { const w = world(x, 0, z), c = ctx.town.addCollider({ x: w.x, z: w.z, r, kind, tall: kind === "fence" }); if (c) V.solids.push(c); };

/** The booth has a roof: the lens stays under it while she does (from above there was only orange; a step out from its edge too). */
let lidOn = false; const _l = new THREE.Vector3();
function lid() { if (lidOn || !ctx.foot || !ctx.foot.addLid) return; lidOn = true; ctx.foot.addLid((x, z) => { if (!V.g || !V.booth) return 0; V.g.worldToLocal(_l.set(x, 0, z)); return Math.abs(_l.x - AT.booth[0]) < 3.2 && _l.z > AT.booth[1] + 0.25 && _l.z < AT.booth[1] + 4.25 ? 2.5 : 0; }); }
/** p = the project (rules.js) or null · home = the finished building's facts · o: { extraDown } */
export function build(p, home = null) {
    const sp = ctx.town && ctx.town.active && ctx.town.spot && ctx.town.spot(LOT); if (!sp) return false;
    drop(); const g = V.g = new THREE.Group(); g.name = "AlmostTower"; g.position.set(sp.x, 0, sp.z); g.rotation.y = Math.atan2(sp.nx, sp.nz); ctx.scene.add(g); g.updateMatrixWorld(true);
    V.M = Object.assign(mats(), { win: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.15 }), lit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.15, emissive: new THREE.Color("#FFC36B"), emissiveIntensity: 0 }) }); const P = new Parts(), done = !!(p && p.done) || !!home, f = p ? p.f : 0, s = p ? signs(p) : { crew: 4, crane: true, car: "old" }, low = ctx.gfx && ctx.gfx.tier === "low";
    const Bd = V.B = new Boards({ gone: { lines: GONE.note, bg: "#FFF59D", fg: ["#263238", "#5D4037"] }, hat: { lines: ["DANGER! HOLE!", "it was here first"], bg: "#FDD835", fg: ["#111111", "#5D4037"], border: "#111111" }, office: { lines: ["SALES OFFICE", "come in. it's open. it has no door."], bg: "#E65100", fg: ["#FFFFFF", "#FFE0B2"] }, name: { lines: [NAME, "6 floors"], bg: "#FFFFFF", fg: ["#0D3B57", "#E65100"] }, name7: { lines: [NAME, "6 floors. SIX."], bg: "#FFFFFF", fg: ["#0D3B57", "#E65100"] }, vaad: { lines: ["THE BUILDING'S BOARD", "don't write on it. people wrote on it."], bg: "#C9A36B", fg: ["#3E2723", "#5D4037"], border: "#6D4C41" } });
    P.box(26, 0.05, 16, 0, 0.03, 0, done ? "#D9D3C5" : "#C2A27A");
    lid(); V.booth = !done;
    if (!done) {
        // the hole (dark earth, a puddle, a heap), the hoarding and its gap
        const hole = new THREE.CircleGeometry(1, 26); hole.scale(8.2, 5, 1); hole.rotateX(-Math.PI / 2); hole.translate(0, 0.075, B0); P.add(hole, f ? "#8D7358" : "#5B4634", "flat"); if (!f) { const w = new THREE.CircleGeometry(1, 16); w.scale(2.6, 1.3, 1); w.rotateX(-Math.PI / 2); w.translate(-2.5, 0.09, B0 + 1); P.add(w, "#7FA9B8", "shiny"); }
        for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, q = new THREE.IcosahedronGeometry(0.5 + (i * 7 % 5) * 0.12, 0); q.scale(1.3, 0.7, 1); q.translate(Math.cos(a) * 8.6, 0.1, B0 + Math.sin(a) * 5.3); P.add(q, i % 2 ? "#A98660" : "#BB9870"); }
        P.cone(2.2, 1.7, 10.4, 0.85, -5.2, "#B08C64", 8); P.cone(1.4, 1.0, 8.6, 0.5, -6.2, "#C39F76", 7);
        for (const [x, w] of [[-7.4, 10.8], [9.2, 7.2]]) { P.box(w, 2.5, 0.12, x, 1.25, 8.0, "#3F8F6B"); P.box(w, 0.14, 0.2, x, 2.52, 8.0, "#2E6E51"); for (let q = -w / 2; q <= w / 2 + 0.01; q += 1.8) P.box(0.1, 2.6, 0.18, x + q, 1.3, 7.94, "#2E6E51"); for (let q = -w / 2 + 0.6; q < w / 2; q += 1.3) solid(x + q, 8.0, 0.68, "fence"); }
        for (const x of [-12.9, 12.9]) { P.box(0.12, 2.3, 16, x, 1.15, 0, "#3F8F6B"); for (let z = -7; z < 8; z += 1.5) solid(x, z, 0.75, "fence"); }
        plane(canvas(720, 330, (q, W, H) => poster(q, W, H, !!(p && p.mine))), 6.2, 2.84, AT.poster[0], 2.0, 8.09, 0, "AlmostTower_poster"); P.box(6.4, 3.0, 0.08, AT.poster[0], 2.0, 8.03, "#FFFFFF");
        // the mixer, the cat beside it, bags, a wheelbarrow
        P.cyl(0.62, 0.42, 1.1, 5.4, 1.0, 4.6, "#F57C00", 10, { rx: 0.7 }); P.box(0.9, 0.5, 0.7, 5.4, 0.3, 4.6, "#455A64"); P.sphere(0.17, 6.5, 0.2, 4.9, "#5D4037", { seg: 7 }); P.sphere(0.12, 6.5, 0.42, 5.02, "#5D4037", { seg: 7 }); for (const q of [-0.07, 0.07]) P.cone(0.04, 0.09, 6.5 + q, 0.56, 5.02, "#5D4037", 4); solid(5.4, 4.6, 0.9);
        for (let i = 0; i < 6; i++) P.box(0.7, 0.2, 0.45, 8.2 + (i % 2) * 0.75, 0.16 + (i >> 1) * 0.2, 3.6, i % 3 ? "#D7CCC8" : "#BCAAA4"); solid(8.6, 3.6, 0.8);
        // three columns to knock on (in the hoarding's gap: behind the poster the lens could not see them)
        V.cols = AT.cols.map(([x, z]) => { P.box(0.62, 2.7, 0.62, x, 1.35, z, "#B9B4AB"); P.box(0.78, 0.14, 0.78, x, 0.1, z, "#98938A"); for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) P.cyl(0.02, 0.02, 0.7, x + a, 3.0, z + b, "#8D4B2B", 4); solid(x, z, 0.45); return { x, z, shake: 0 }; });
        // his booth: a glass box, the model with its tiny trees; the suitcase when it's time
        const [bx, bz] = AT.booth; P.box(4.4, 0.12, 2.9, bx, 0.1, bz + 1.8, "#8D6E63"); P.box(4.6, 0.14, 3.1, bx, 2.62, bz + 1.8, "#E65100"); for (const [a, b] of [[-2.1, 0.45], [2.1, 0.45], [-2.1, 3.15], [2.1, 3.15]]) P.box(0.1, 2.5, 0.1, bx + a, 1.35, bz + b, "#ECEFF1");
        Bd.add("office", 3.6, 0.62, bx, 2.95, bz + 3.36, 0); P.box(3.7, 0.7, 0.06, bx, 2.95, bz + 3.31, "#BF360C"); solid(bx + 1.0, bz + 2.0, 0.85, "table");
        const mx = bx + 1.0, mz = bz + 2.0; P.box(1.7, 0.8, 1.2, mx, 0.5, mz, "#FFFFFF"); P.box(1.74, 0.05, 1.24, mx, 0.92, mz, "#8BC34A"); for (let i = 0; i < 6; i++) { P.box(0.44, 0.085, 0.32, mx - 0.25, 0.99 + i * 0.095, mz - 0.1, i % 2 ? "#FFFFFF" : "#E3F2FD"); } P.box(0.5, 0.012, 0.3, mx + 0.45, 0.955, mz + 0.25, "#4FC3F7"); for (let i = 0; i < 13; i++) { const a = i * 2.4; P.sphere(0.055 + (i % 3) * 0.012, mx + Math.cos(a) * 0.68, 1.04, mz + Math.sin(a) * 0.46, i % 2 ? "#388E3C" : "#558B2F", { seg: 5 }); P.cyl(0.008, 0.008, 0.08, mx + Math.cos(a) * 0.68, 0.97, mz + Math.sin(a) * 0.46, "#5D4037", 3); } for (let i = 0; i < 4; i++) P.box(0.02, 0.055, 0.02, mx - 0.1 + i * 0.13, 0.97, mz + 0.4, ["#EC407A", "#5E35B1", "#F4511E", "#1E88E5"][i]);
        P.box(0.9, 0.06, 0.5, bx - 1.2, 0.72, bz + 1.0, "#5D4037"); P.box(0.46, 0.45, 0.46, bx - 1.2, 0.35, bz + 0.45, "#37474F");
        if (s.bags) { P.box(0.75, 0.55, 0.28, bx - 1.6, 0.44, bz + 2.6, "#7B1FA2"); P.box(0.3, 0.06, 0.06, bx - 1.6, 0.76, bz + 2.6, "#4A148C"); P.box(0.5, 0.4, 0.24, bx - 0.9, 0.37, bz + 2.7, "#00838F"); }
        if (p && p.gone) Bd.add("gone", 1.1, 0.5, bx - 1.2, 1.1, bz + 1.3, 0);
        Bd.add("hat", 1.9, 0.48, 6.3, 1.7, 8.19, 0); P.box(2.0, 0.58, 0.05, 6.3, 1.7, 8.14, "#111111");
        for (let i = 0; i < f; i++) storey(P, i * FH, i >= f - 2, i, false);
        for (const [x, z, r] of f ? [[-4.5, B0, 3], [0, B0, 3.6], [4.5, B0, 3]] : [[0, B0, 4.6], [-5, B0, 3], [5, B0, 3]]) solid(x, z, r);
    } else {
        const n = TUNE.floors, x7 = (p && p.extra === "up") || (home && home.extra === "up"); for (let i = 0; i < n; i++) storey(P, i * FH, false, i, false); if (x7) storey(P, n * FH + 0.26, false, n, true); else { P.box(1.6, 1.1, 1.2, 3, n * FH + 0.8, B0, "#ECEFF1"); P.cyl(0.5, 0.5, 1.5, -2, n * FH + 1.0, B0, "#FFFFFF", 10, { rz: Math.PI / 2 }); }
        P.box(1.9, 2.5, 0.16, AT.door[0], 1.25, B0 + BZ / 2 + 0.05, "#4E9DB8", { look: "shiny" }); P.box(2.6, 0.18, 1.5, AT.door[0], 2.75, B0 + BZ / 2 + 0.7, "#FF6FB5");
        Bd.add(x7 ? "name7" : "name", 3.6, 0.8, -3.6, 2.1 + 0.55, B0 + BZ / 2 + 0.24, 0); P.box(3.7, 0.9, 0.08, -3.6, 2.65, B0 + BZ / 2 + 0.18, "#0D3B57");
        Bd.add("vaad", 1.9, 0.7, AT.board[0] + 0.5, 1.6, B0 + BZ / 2 + 0.2, 0); P.box(2, 1.15, 0.08, AT.board[0] + 0.5, 1.5, B0 + BZ / 2 + 0.13, "#8D6E63"); for (let i = 0; i < 3; i++) P.box(0.42, 0.34, 0.02, AT.board[0] - 0.1 + i * 0.58, 1.13, B0 + BZ / 2 + 0.18, ["#FFF59D", "#F8BBD0", "#C5E1A5"][i], { rz: (i - 1) * 0.08 });
        // (the elevator: a glass shaft up the front, its cab — vaad.js moves it)
        const sx = BX / 2 - 1.1, sz = B0 + BZ / 2 + 0.75; for (const [a, b] of [[-0.85, -0.6], [0.85, -0.6], [-0.85, 0.6], [0.85, 0.6]]) P.box(0.09, n * FH, 0.09, sx + a, n * FH / 2, sz + b, "#90A4AE"); for (let i = 0; i <= n; i++) P.box(1.8, 0.1, 1.3, sx, i * FH + 0.05, sz, "#B0BEC5"); solid(sx, sz, 1.1);
        const cg = new THREE.BoxGeometry(1.5, 2.2, 1.0), cm = new THREE.MeshStandardMaterial({ color: "#FFD54F", roughness: 0.4, emissive: "#FFB300", emissiveIntensity: 0.25 }); V.lift = new THREE.Mesh(cg, cm); V.lift.position.set(sx, 1.25, sz); V.lift.name = "AlmostTower_lift"; g.add(V.lift); V.own.push(cm);
        for (let i = 0; i < 5; i++) { P.box(1.5, 0.5, 0.7, -10 + i * 4.6, 0.3, 7.0, "#E0D8C8"); for (let k = 0; k < 3; k++) P.sphere(0.36, -10.4 + i * 4.6 + k * 0.42, 0.75, 7.0, k % 2 ? "#5E9444" : "#7DAF57", { seg: 6 }); solid(-10 + i * 4.6, 7.0, 0.8); }
        for (const x of [-4.4, 0, 4.4]) solid(x, B0 - 0.6, 4.1);
    }
    // his car at the kerb: it says a lot
    if (!done && !(p && p.gone)) { const [cx, cz] = AT.car, C = { old: "#C9C4B8", clean: "#5C7FA3", new: "#D50000" }[s.car]; P.box(4.1, 0.62, 1.75, cx, 0.66, cz, C, { look: s.car === "old" ? "solid" : "shiny" }); if (s.car === "new") { P.box(1.1, 0.42, 1.5, cx - 0.3, 1.1, cz, "#263238"); P.box(0.08, 0.5, 1.5, cx + 0.65, 1.15, cz, "#90CAF9", { look: "shiny", rz: 0.5 }); P.box(0.5, 0.5, 0.04, cx - 1.6, 1.15, cz + 0.6, "#FF80AB", { ry: 0.3 }); } else { P.box(2.2, 0.62, 1.55, cx - 0.2, 1.25, cz, "#37474F", { look: "shiny" }); P.box(2.0, 0.08, 1.5, cx - 0.2, 1.58, cz, C); if (s.car === "old") { P.box(3, 0.1, 0.4, cx - 0.2, 1.72, cz, "#C9A27A"); P.box(0.6, 0.3, 0.05, cx + 1.4, 0.62, cz + 0.88, "#8D6E63"); } } for (const a of [-1.3, 1.3]) for (const b of [-0.8, 0.8]) P.cyl(0.34, 0.34, 0.24, cx + a, 0.34, cz + b, "#212121", 10, { rx: Math.PI / 2 }); solid(cx - 1.1, cz, 1.05, "car"); solid(cx + 1.1, cz, 1.05, "car"); }
    P.build(g, V.M, { cell: 0 }); Bd.build(g);
    if (!done && s.crane && !(p && p.gone)) crane(g, Math.max(9, (f + 3.4) * FH));
    // the men: as many as really come to work
    if (!done) for (let i = 0; i < (low ? Math.min(3, s.crew) : s.crew); i++) { const q = man("npcMan", { Top: ["#F9A825", "#EF6C00", "#FDD835", "#F57C00"][i], Bottom: "#37474F" }, -8 + i * 4.3, 2.6 + (i % 2) * 0.9, 0.6 * i); if (q) { helmet(q, ["#FFFFFF", "#FDD835", "#FFFFFF", "#29B6F6"][i]); q.i = i; V.crew.push(q); } }
    if (!done && !(p && p.gone)) { V.folk.kobi = man("npcMan", KOBI.colors, AT.kobi[0], AT.kobi[1], 0); if (V.folk.kobi) helmet(V.folk.kobi, "#FFFFFF"); }
    V.folk.mazal = man(MAZAL.key, MAZAL.colors, AT.mazal[0], AT.mazal[1], -0.6); if (p && p.mine) V.folk.buyer = man(BUYER.key, BUYER.colors, AT.buyer[0], AT.buyer[1], done ? 0 : Math.PI);
    g.updateMatrixWorld(true); V.key = keyOf(p, home); return true;
}
export const keyOf = (p, home) => (p ? [p.seed, p.f, p.mine, p.gone, p.done, p.extra, signs(p).bags].join("|") : home ? "home|" + home.extra : "none");
function crane(g, h) {
    const P = new Parts(), Y = "#FBC02D", x = -9.6, z = -6; for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) P.box(0.13, h, 0.13, x + a, h / 2, z + b, Y); for (let y = 0.8; y < h; y += 1.5) { P.box(1.1, 0.08, 0.08, x, y, z - 0.5, Y); P.box(1.1, 0.08, 0.08, x, y, z + 0.5, Y); P.box(0.08, 0.08, 1.1, x - 0.5, y + 0.7, z, Y); }
    P.build(g, V.M); const J = new THREE.Group(), Q = new Parts(); J.position.set(x, h, z); Q.box(17, 0.16, 0.5, 6.4, 0.5, 0, Y); Q.box(17, 0.1, 0.1, 6.4, 1.3, 0, Y); for (let q = -1; q < 14; q += 1.6) Q.box(0.08, 0.95, 0.08, q, 0.9, 0, Y, { rz: 0.6 }); Q.box(1.7, 1.2, 1.1, -3, 0.2, 0, "#90A4AE"); Q.box(1.2, 1.3, 1.1, 0.4, 0.1, 0.8, "#ECEFF1"); Q.build(J, V.M); g.add(J); V.crane = J;
    const rg = new THREE.CylinderGeometry(0.03, 0.03, 1, 4); rg.translate(0, -0.5, 0); const rm = new THREE.MeshStandardMaterial({ color: "#37474F" }); V.own.push(rm); V.rope = new THREE.Mesh(rg, rm); V.rope.position.set(10.5, 0.4, 0); J.add(V.rope); const hk = V.hook = new THREE.Group(); J.add(hk); hk.position.set(10.5, -3, 0);
}
export function drop() {
    if (!V.g) return; for (const p of [...V.crew, ...Object.values(V.folk)]) if (p) personGone(p);
    for (const o of V.own) { try { o.dispose(); } catch (e) { /* */ } } for (const m of Object.values(V.M || {})) m.dispose(); freeTree(V.g); V.g.removeFromParent(); for (const c of V.solids) c.r = 0;
    Object.assign(V, { g: null, M: null, B: null, own: [], folk: {}, crew: [], cols: [], crane: null, hook: null, rope: null, top: null, key: "", rise: 0, lift: null, solids: [], chalk: null });
}
/** A floor arrives: the new one hangs from the crane and comes down on the others. (p.f already counts it) → seconds it takes */
export function raise(f) {
    if (!V.g) return 0; const P = new Parts(), T = V.top = new THREE.Group(); storey(P, 0, true, f - 1, false); P.build(T, V.M); V.topY = (f - 1) * FH; T.position.y = V.topY + 11; T.name = "AlmostTower_new"; V.g.add(T); V.rise = 4.2; return 4.6;
}
/** Off it comes (the seventh). */
export function topple() { if (!V.g) return 0; const P = new Parts(), T = V.top = new THREE.Group(); storey(P, 0, false, 6, true); P.build(T, V.M); V.topY = TUNE.floors * FH + 0.26; T.position.y = V.topY; V.g.add(T); V.rise = -4.5; return 4.5; }
/** A face in chalk on a column. */
export function chalk(i) { const c = V.cols[i]; if (!c || !V.g) return; if (V.chalk) V.chalk.removeFromParent(); const t = canvas(64, 64, g => { g.strokeStyle = "#FFFFFF"; g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.moveTo(22, 24); g.lineTo(22, 30); g.moveTo(42, 24); g.lineTo(42, 30); g.stroke(); g.beginPath(); g.arc(32, 52, 12, 3.6, 5.8); g.stroke(); }), m = new THREE.MeshBasicMaterial({ map: t, transparent: true }), q = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), m); q.position.set(c.x, 1.5, c.z + 0.33); V.own.push(t, m); V.g.add(q); V.chalk = q; }
export function puff(x, y, z, n = 10, c = [0.85, 0.8, 0.72]) { const w = world(x, y, z); if (w && ctx.car && ctx.car.fx && ctx.car.fx.burst) ctx.car.fx.burst(w.x, w.y, w.z, n, 1.8, c, 0.2, 0.9); }
export function tick(dt, her) {
    if (!V.g) return; V.t += dt; const t = V.t, k = nightK(); if (V.B) V.B.night(k); if (V.M && V.M.lit) V.M.lit.emissiveIntensity = k * 0.95;
    const quiet = !!(V.quiet && V.quiet()), far = her ? Math.hypot(her.x, her.z) : 99; if (far > 90) { for (const p of V.crew) p.obj.visible = false; return; }
    if (V.rise > 0) { V.rise -= dt; const u = 1 - Math.max(0, V.rise - 0.6) / 3.6, e = u * u * (3 - 2 * u); V.top.position.y = V.topY + 11 * (1 - Math.min(1, e)); V.top.rotation.y = (1 - Math.min(1, e)) * 0.35 * Math.sin(t * 1.4); if (V.rise < 0.6 && !V.thud) { V.thud = true; for (const x of [-5, 0, 5]) puff(x, V.topY + 0.3, B0 + BZ / 2, 12); tone(70, 0.4, "sine", 0.18, 45); } if (V.rise <= 0) { V.rise = 0; V.thud = false; if (V.onUp) { const f = V.onUp; V.onUp = null; f(); } } }
    else if (V.rise < 0) { V.rise += dt; const u = (4.5 + V.rise) / 4.5; V.top.position.y = V.topY + Math.min(1, u * 2) * 1.6; V.top.position.z = Math.max(0, u - 0.3) * 16; V.top.rotation.x = Math.max(0, u - 0.4) * 0.8; if (u > 0.4) V.top.position.y -= (u - 0.4) * (u - 0.4) * 52; if (V.rise >= 0) { V.rise = 0; V.top.removeFromParent(); freeTree(V.top); V.top = null; for (const x of [-4, 0, 4]) puff(x, 0.4, 7, 16); tone(60, 0.6, "sine", 0.2, 38); if (V.onUp) { const f = V.onUp; V.onUp = null; f(); } } }
    if (V.crane) { const a = V.rise > 0 ? -0.35 : quiet ? 0.6 : 0.35 + Math.sin(t * 0.16) * 0.75; V.crane.rotation.y += (a - V.crane.rotation.y) * Math.min(1, dt * 0.9); const L = V.rise > 0 ? Math.max(1, V.crane.position.y - V.top.position.y - FH) : 4 + Math.sin(t * 0.21) * 2.2; V.rope.scale.y = L; V.hook.position.y = 0.4 - L; }
    for (const c of V.cols) if (c.shake > 0) c.shake -= dt;
    for (const p of V.crew) { p.obj.visible = !quiet; if (quiet) continue; const i = p.i, T = 13 + i * 2, u = ((t + i * 5) % T) / T, x0 = p.home.x, x1 = x0 + 3.2 * (i % 2 ? -1 : 1), go = u < 0.18 ? u / 0.18 : u < 0.5 ? 1 : u < 0.68 ? 1 - (u - 0.5) / 0.18 : 0, moving = (u < 0.18) || (u >= 0.5 && u < 0.68); p.obj.position.x = x0 + (x1 - x0) * go; const dir = u < 0.5 ? x1 - x0 : x0 - x1; p.obj.rotation.y = moving ? Math.sign(dir) * Math.PI / 2 : p.home.ry; p.update(dt, { walk: moving ? 1.4 : 0, point: !moving && Math.sin(t * 9 + i) > 0.1, cheer: V.rise > 0 && V.rise < 1.6 }); if (!moving && far < 24 && Math.sin(t * 9 + i) > 0.95 && !(ctx.frames % 3)) tone(900 + i * 90, 0.03, "square", 0.012, 600); }
    for (const [id, p] of Object.entries(V.folk)) if (p) { if (her && far < 26 && Math.hypot(her.x - p.home.x, her.z - p.home.z) < 7 && p.lookAt) p.lookAt(her.x, her.z, 0.4); p.obj.visible = id !== "kobi" || !quiet; p.update(dt, { walk: 0, talk: !!(V.talking && V.talking === id), cheer: id === "kobi" && V.rise > 0 && V.rise < 1.4 }); }
}
void toWorld;
