// features/gala/hall.js — 🥂 THE HALL: one room, three ways it can look (the side room of the ballroom, the TKA Hotel, the gold room over
// Gelt Street). The carpet by the door, four real tables for the twelve who know her, round ones along the walls for the rest, the stage,
// the kitchen door, a table of cakes, and Lulu in ice. Box-built and baked (a few draws); the others are the instanced crowd.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { kit, shell, sign, crowd, _m, q3, _v, _s, _dp } from "../wallst/kit.js";
import { HALLS, TABLES } from "./data.js";

export const RM = { W: 18, D: 27, H: 5.2 };
/** The four tables, in the order of data.js › TABLES. (Her right is −x: the kitchen is on the left wall as she walks in.) */
export const AT = [[3.0, -1.5], [-3.0, -1.5], [3.0, 3.3], [-3.0, 3.3]];
/** (the box she stands on at the lectern: nobody mentions it) */
export const BOX = 0.24, TR = 0.98, SR = 1.5, STAGE = { z: 9.4, y: 0.42 }, MIC = { x: -2.3, z: 10.1 }, ICE = { x: -5.6, z: 6.3 }, CAKES = { x: 5.9, z: 6.5 }, WALK = { x: 0, z0: -12.6, z1: -5.2 }, WALL = { x: 2.6, z: -8.4 };
/** Seat s of table t: where, and which way they face (the middle of the table). */
export function seatAt(t, s) { const [x, z] = AT[t], a = (s / 3) * Math.PI * 2 + Math.PI / 2 + (t % 2 ? Math.PI / 3 : 0), px = x + Math.cos(a) * SR, pz = z + Math.sin(a) * SR; return { x: px, z: pz, ry: Math.atan2(x - px, z - pz) }; }
kit("gala_kit", RM.D);

const HER_C = c => new THREE.Color(c), hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const low = () => !!(ctx.gfx && ctx.gfx.tier === "low");
const text = (g, s, x, y, size, fill, w, f = "Fredoka, Arial, sans-serif", wt = 800) => { g.fillStyle = fill; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `${wt} ${size}px ${f}`; g.fillText(s, x, y, w); };

/** → { K, H (crowd), rest: seats of the others, col toggles } · p: the plan, n: how many of the others came */
export function buildHall(rt, p, n) {
    const HL = HALLS.find(h => h.id === p.hall) || HALLS[0], Lk = HL.look, { W, D, H } = RM;
    const K = shell(rt, { W, D, H, floor: HL.id === "crown" ? ["#7A4A1E", "#6A3E18"] : HL.id === "tka" ? ["#C9B79A", "#B9A688"] : ["#A97C50", "#96693F"], wall: Lk.wall, side: Lk.side, front: Lk.side, frontGlass: false, strips: false, tileM: 1.4, shine: HL.id !== "side", tone: Lk.trim });
    const B = K.box, C = K.cyl, zB = D / 2;
    // walls: pilasters with a gold cap, drapes between them behind the stage
    K.group("walls"); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -10.8 + i * 4.4, x = s * (W / 2 - 0.08); B(Lk.wall, Math.min(x, x + s * 0.02) - 0.14, Math.max(x, x + s * 0.02) + 0.14, 0, H - 0.3, z - 0.24, z + 0.24); B(Lk.trim, x - 0.2, x + 0.2, H - 0.42, H - 0.28, z - 0.32, z + 0.32); B(Lk.trim, x - 0.18, x + 0.18, 0, 0.22, z - 0.3, z + 0.3); }
    const glassy = HL.id === "crown" ? "#E9C46A" : HL.id === "tka" ? "#9CC9E8" : "#D9C7A0", glow = HL.id === "crown" ? "#FFE9A8" : HL.id === "tka" ? "#CFE8FA" : "#EFE2C2";
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -8.6 + i * 4.4, x = s * (W / 2 - 0.02), a = (c, d, y0, y1, w) => B(c, s > 0 ? x - d : x, s > 0 ? x : x + d, y0, y1, z - w, z + w); if (s > 0 && i === 1) continue; a(Lk.trim, 0.05, 1.15, 4.05, 1.05); a(glassy, 0.07, 1.27, 3.93, 0.93); a(glow, 0.075, 2.3, 3.0, 0.93); a(Lk.trim, 0.09, 1.2, 4.0, 0.03); a(Lk.trim, 0.09, 2.58, 2.64, 0.95); }
    B(Lk.trim, -W / 2, W / 2, H - 0.12, H, zB - 0.12, zB); for (const s of [-1, 1]) B(Lk.trim, s > 0 ? W / 2 - 0.12 : -W / 2, s > 0 ? W / 2 : -W / 2 + 0.12, H - 0.12, H, -zB, zB);
    const dr = HL.id === "crown" ? ["#8E2446", "#7A1D3B"] : HL.id === "tka" ? ["#2F5D8A", "#28507A"] : ["#A9483F", "#963E36"]; for (let i = 0; i < 30; i++) C(dr[i % 2], -W / 2 + 0.4 + i * (W - 0.8) / 29, zB - 0.22, 0.3, 0.34, 0.4, H - 0.2, 8);
    // the carpet, its brass posts and a rope, the wall she's photographed at
    K.group("carpet"); B(Lk.carpet, -1.15, 1.15, 0.0, 0.025, -zB + 0.2, WALK.z1); for (const s of [-1, 1]) { B(Lk.trim, s * 1.15 - 0.03, s * 1.15 + 0.03, 0, 0.03, -zB + 0.2, WALK.z1); for (const z of [-11.6, -9.8]) if (s < 0) { C(Lk.trim, s * 1.45, z, 0.035, 0.035, 0, 0.92, 8); C(Lk.trim, s * 1.45, z, 0.13, 0.15, 0, 0.05, 12); C(Lk.trim, s * 1.45, z, 0.06, 0.06, 0.92, 1.0, 8); } }
    B("#A3122A", -1.47, -1.43, 0.7, 0.76, -11.6, -9.8);
    B(Lk.trim, WALL.x + 0.02, WALL.x + 0.1, 0, 2.75, WALL.z - 2.1, WALL.z + 2.1); K.col("photowall", WALL.x - 0.1, WALL.x + 0.25, WALL.z - 2.15, WALL.z + 2.15);
    // the stage: two steps, a gold lip, a lectern
    K.group("stage"); B(HL.id === "side" ? "#8A5A3C" : "#3A2430", -7.4, 7.4, 0, STAGE.y, STAGE.z, zB - 0.1); B(Lk.trim, -7.45, 7.45, STAGE.y - 0.06, STAGE.y, STAGE.z - 0.04, STAGE.z + 0.02); B("#6D4A3A", -3.1, -1.5, 0, 0.2, STAGE.z - 0.38, STAGE.z);
    K.col("stageL", -7.5, -3.15, STAGE.z - 0.05, zB); K.col("stageR", -1.45, 7.5, STAGE.z - 0.05, zB);
    B("#5D3A24", MIC.x - 0.34, MIC.x + 0.34, STAGE.y, STAGE.y + 0.8, MIC.z - 0.5, MIC.z - 0.24); B(Lk.trim, MIC.x - 0.4, MIC.x + 0.4, STAGE.y + 0.8, STAGE.y + 0.85, MIC.z - 0.56, MIC.z - 0.16); C("#263238", MIC.x + 0.22, MIC.z - 0.42, 0.012, 0.012, STAGE.y + 0.85, STAGE.y + 1.1, 6); C("#455A64", MIC.x + 0.22, MIC.z - 0.42, 0.038, 0.026, STAGE.y + 1.08, STAGE.y + 1.19, 10); B(Lk.trim, MIC.x - 0.32, MIC.x + 0.32, STAGE.y, STAGE.y + BOX, MIC.z - 0.2, MIC.z + 0.32);
    // the four tables: a cloth to the floor, a runner, plates, glasses, a centerpiece
    K.group("tables"); const blooms = [], table = (x, z, r, seats, big) => {
        C(Lk.cloth, x, z, r, r + 0.1, 0.03, 0.74, 24); C(Lk.cloth, x, z, r + 0.02, r + 0.02, 0.74, 0.76, 24); C(Lk.trim, x, z, r * 0.42, r * 0.42, 0.761, 0.766, 18);
        for (const s of seats) { const dx = (x - s.x) / Math.hypot(x - s.x, z - s.z), dz = (z - s.z) / Math.hypot(x - s.x, z - s.z), px = s.x + dx * (Math.hypot(x - s.x, z - s.z) - r * 0.72), pz = s.z + dz * (Math.hypot(x - s.x, z - s.z) - r * 0.72); C("#FFFFFF", px, pz, 0.15, 0.12, 0.765, 0.785, 14); if (big) C(foodColor(p), px, pz, 0.05, 0.075, 0.785, 0.82, 8); C("#D7F0F7", px - dz * 0.2, pz + dx * 0.2, 0.035, 0.028, 0.765, 0.9, 8);
            B(Lk.trim, s.x - 0.2, s.x + 0.2, 0.42, 0.47, s.z - 0.2, s.z + 0.2); for (const a of [-0.16, 0.16]) for (const b of [-0.16, 0.16]) B(Lk.trim, s.x + a - 0.017, s.x + a + 0.017, 0, 0.42, s.z + b - 0.017, s.z + b + 0.017); const bx = s.x - dx * 0.21, bz = s.z - dz * 0.21; const bk = B(Lk.trim, -0.2, 0.2, 0.47, 0.95, -0.02, 0.02); bk.position.set(bx, 0.71, bz); bk.rotation.y = Math.atan2(dx, dz); }
        blooms.push([x, z, big ? 1 : 0.62]); C(Lk.trim, x, z, big ? 0.05 : 0.035, big ? 0.1 : 0.07, 0.766, big ? 0.98 : 0.9, 10);
    };
    AT.forEach(([x, z], t) => { table(x, z, TR, [0, 1, 2].map(s => seatAt(t, s)), true); K.col("t" + t, x - TR * 0.8, x + TR * 0.8, z - TR * 0.8, z + TR * 0.8); });
    // the rest of the world: along the walls
    const rest = [], spots = []; for (const z of [-5.0, -1.4, 2.2]) for (const s of [1, -1]) spots.push([s * 7.2, z]); spots.push([6.6, -9.4], [6.4, -12.0], [-6.6, -9.4], [-6.4, -12.0]);
    const many = Math.min(low() ? 16 : ctx.gfx && ctx.gfx.tier === "high" ? 40 : 28, n), per = 4; for (let i = 0; i < spots.length && rest.length < many; i++) { const [x, z] = spots[i], seats = Array.from({ length: per }, (_, k) => { const a = k * 1.5708 + 0.78, px = x + Math.cos(a) * 1.05, pz = z + Math.sin(a) * 1.05; return { x: px, z: pz, ry: Math.atan2(x - px, z - pz) }; }); table(x, z, 0.62, seats, false); K.col("r" + i, x - 0.6, x + 0.6, z - 0.6, z + 0.6); rest.push(...seats); }
    rest.length = Math.min(rest.length, many);
    // the kitchen door, the table of cakes, the stand for the ice
    K.group("things"); const kx = W / 2 - 0.05; B("#8D9AA5", kx - 0.08, kx, 0, 2.3, -3.0, -1.6); B(Lk.trim, kx - 0.1, kx + 0.02, 2.3, 2.42, -3.12, -1.48); C("#CFE8F0", kx - 0.1, -2.3, 0.2, 0.2, 1.5, 1.52, 12);
    B(Lk.cloth, CAKES.x - 1.1, CAKES.x + 1.1, 0, 0.78, CAKES.z - 0.45, CAKES.z + 0.45); K.col("cakes", CAKES.x - 1.15, CAKES.x + 1.15, CAKES.z - 0.5, CAKES.z + 0.5);
    C("#E3EDF2", ICE.x, ICE.z, 0.62, 0.7, 0, 0.5, 20); C(Lk.trim, ICE.x, ICE.z, 0.66, 0.66, 0.46, 0.494, 20); K.col("ice", ICE.x - 0.65, ICE.x + 0.65, ICE.z - 0.65, ICE.z + 0.65);
    // chandeliers: a ring, arms, drops (more of them the more she paid)
    K.group("top"); const lamps = []; for (const [x, z] of [[0, 1], [0, -6.5], [4.8, 5], [-4.8, 5]].slice(0, 1 + Lk.lamp)) { C(Lk.trim, x, z, 0.02, 0.02, H - 1.0, H, 6); C(Lk.trim, x, z, 0.62, 0.62, H - 1.06, H - 1.0, 20); C(Lk.trim, x, z, 0.32, 0.36, H - 0.8, H - 0.76, 14); for (let k = 0; k < 10; k++) { const a = k * 0.6283; lamps.push([x + Math.cos(a) * 0.6, H - 0.94, z + Math.sin(a) * 0.6]); lamps.push([x + Math.cos(a) * 0.3, H - 1.2 - (k % 2) * 0.12, z + Math.sin(a) * 0.3]); } }
    const n0 = (rt.built || []).length; K.bake(); const top = (rt.built || []).slice(n0).pop();          // (the chandeliers: out of the way when she looks from above)
    const bg = rt.own(new THREE.SphereGeometry(0.05, 6, 4)), bm = rt.own(new THREE.MeshBasicMaterial({ color: "#FFE3A0", toneMapped: false })), im = new THREE.InstancedMesh(bg, bm, lamps.length); lamps.forEach((l, i) => im.setMatrixAt(i, _m.makeTranslation(...l))); im.name = "GalaLamps"; rt.add(im);
    // flowers on every table (one draw; a table's flowers can be gone: features/gala's guest with the big coat)
    const PB = 9, fm = new THREE.InstancedMesh(rt.own(new THREE.IcosahedronGeometry(0.085, low() ? 0 : 1)), rt.own(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8 })), blooms.length * PB), pal = HL.id === "crown" ? ["#FFD54F", "#FFFFFF", "#F48FB1"] : HL.id === "tka" ? ["#FF80AB", "#FFFFFF", "#F06292"] : ["#EF9A9A", "#FFF59D", "#FFFFFF"], cc = new THREE.Color(); fm.name = "GalaFlowers";
    const flowers = (b, on) => { const [x, z, k] = blooms[b], y = k === 1 ? 1.02 : 0.93; for (let i = 0; i < PB; i++) { const a = i * 2.4, r = i ? 0.115 * k : 0, up = i ? 0.02 + (i % 3) * 0.045 : 0.13; fm.setMatrixAt(b * PB + i, _m.compose(_v.set(x + Math.cos(a) * r, y + up * k, z + Math.sin(a) * r), q3(i, a, 0), _s.setScalar(on ? k * (i === 0 ? 1.15 : 1) : 0.0001))); if (on) fm.setColorAt(b * PB + i, cc.set(i % 4 === 3 ? "#66BB6A" : pal[i % 3])); } fm.instanceMatrix.needsUpdate = true; };
    blooms.forEach((_, b) => flowers(b, true)); fm.frustumCulled = false; rt.add(fm);
    // the pictures: her name everywhere it fits
    sign(rt, 4.0, 2.5, WALL.x, 1.42, WALL.z, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#FFF4FA"; g.fillRect(0, 0, w, h); for (let y = 0; y < 6; y++) for (let x = -1; x < 5; x++) { const px = (x + (y % 2 ? 0.5 : 0) + 0.5) * w / 4, py = (y + 0.5) * h / 6; (x + y) % 2 ? text(g, "LULU", px, py, h * 0.1, "#E91E63", w / 4 - 8) : text(g, "for " + p.causeShort, px, py, h * 0.045, "#7E57C2", w / 4 - 8, undefined, 600); } }, true, 768);
    sign(rt, 6.4, 1.5, 0.8, 3.5, zB - 0.62, Math.PI, (g, w, h) => { g.fillStyle = "#2B1B2E"; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 30); g.fill(); g.strokeStyle = Lk.trim; g.lineWidth = 9; g.stroke(); text(g, "AN EVENING FOR LULU", w / 2, h * 0.4, h * 0.3, "#FFE3A3", w - 60); text(g, "(and " + p.causeShort + ")", w / 2, h * 0.74, h * 0.16, "#F48FB1", w - 90, undefined, 600); }, false, 768);
    sign(rt, 0.9, 0.34, W / 2 - 0.12, 2.62, -2.3, -Math.PI / 2, (g, w, h) => { g.fillStyle = "#37474F"; g.fillRect(0, 0, w, h); text(g, "KITCHEN", w / 2, h * 0.55, h * 0.5, "#FFFFFF", w - 16); }, true, 256);
    rt.pointLight("main", "#FFE8C6", 34, 24, 1.35).position.set(0, H - 1.3, 1); rt.pointLight("door", "#FFE2B4", 18, 15, 1.4).position.set(0, 3.4, -8.5); rt.pointLight("stage", "#FFE9C8", 14, 12, 1.5, true).position.set(0, 3.6, 8.2); rt.pointLight("ice", "#8FD8FF", 4, 5, 1.5, true).position.set(ICE.x + 0.8, 3.2, ICE.z - 0.8);
    const cloth = rest.map((_, i) => ({ top: HER_C(["#212121", "#283593", "#6A1B4D", "#1B5E20", "#4E342E", "#7B1FA2", "#B71C1C", "#37474F"][Math.floor(hash(i, 1) * 8)]), hair: HER_C(["#2A2226", "#5D4037", "#8D6E63", "#D8D2CC", "#B23A2E"][Math.floor(hash(i, 2) * 5)]), bot: HER_C(i % 2 ? "#212121" : "#2E3440") }));
    return { K, flowers, blooms, top: [top, im], H: crowd(rt, Math.max(4, Math.ceil(many / 2) + 1), "gala"), rest, cloth, look: Lk };
}
const foodColor = p => ({ blankets: "#C98A4B", fish: "#F2A47E", gold: "#E8C766" }[p.food] || "#C98A4B");

const _o = {};
/** One of the others in a chair: laugh / clap / fright 0…1. */
function sitOne(rig, i, c, s, t, M) {
    const k = rig.add(i, c, M.far); if (k < 0) return; const ph = hash(i, 5) * 6, chew = Math.max(0, Math.sin(t * 1.3 + ph * 3)) * (1 - M.clap) * (1 - M.fright), a = M.clap > 0.1 ? Math.sin(t * 15 + i) * 0.16 : 0, bob = M.laugh * Math.sin(t * 13 + ph) * 0.07, up = M.fright;
    _m.compose(_v.set(s.x, -0.4 + Math.abs(bob) * 0.4 + up * 0.4, s.z), q3(0, s.ry, 0), _s.set(1, 1, 1)); const sit = 1 - up, armR = M.clap > 0.1 ? -1.25 : up ? -2.6 + Math.sin(t * 9 + ph) * 0.5 : -0.55 - chew * 0.9, armL = M.clap > 0.1 ? -1.25 : up ? -2.4 - Math.sin(t * 8 + ph) * 0.5 : -0.55;
    if (rig.skinned) { Object.assign(_o, { sit: 1, legL: -1.5 * sit, legR: -1.5 * sit, kneeL: 1.45 * sit, kneeR: 1.45 * sit, bodyX: 0.04 - M.laugh * 0.16 + bob, headX: M.laugh * -0.2 + chew * 0.12, headZ: Math.sin(t * 0.5 + i * 2) * 0.06, armL, armR, armLz: M.clap > 0.1 ? -0.3 + a : 0, armRz: M.clap > 0.1 ? 0.3 - a : 0, elbowL: 0.9 * sit, elbowR: 0.9 + chew * 0.8 }); rig.posePerson(k, _m, _o); return; }
    rig.pose(k, "Body", _m, q3(-M.laugh * 0.16 + bob, 0, 0), _dp.set(0, 0, 0)); for (const g of ["Leg_L", "Leg_R"]) rig.pose(k, g, _m, q3(-1.5 * sit, 0, 0)); rig.pose(k, "Arm_L", _m, q3(armL, 0, a)); rig.pose(k, "Arm_R", _m, q3(armR, 0, -a)); if (rig.parts._rest) rig.pose(k, "_rest", _m);
}
/** The others, every frame. M: { laugh, clap, fright, shown 0…1 (how many have sat down yet) } */
export function crowdTick(Q, M, t, cam) {
    for (const k of ["man", "woman"]) if (Q.H[k]) Q.H[k].begin(); const n = Math.round(Q.rest.length * M.shown);
    for (let i = 0; i < n; i++) { const s = Q.rest[i], rig = Q.H[i % 2 ? "woman" : "man"] || Q.H.man || Q.H.woman; if (!rig) continue; M.far = !!cam && (cam.x - s.x) ** 2 + (cam.z - s.z) ** 2 > (low() ? 16 : 42); sitOne(rig, i, Q.cloth[i], s, t, M); }
    for (const k of ["man", "woman"]) if (Q.H[k]) Q.H[k].end();
}
export { hash, low, text, TABLES };
