// features/iltrouble/room.js — 🚓 THE STATION: one tired room on Yaffo. Mizrahi's desk with the tea, Shoshi and her three piles, the bench with whoever else was
// brought in tonight, a long table that is a court when somebody turns the sign around, a refrigerator with a cake box on it, and a back door.
// Built from boxes (interiors/dress.js). What happens in it: ask.js (the questions + the ways out), judge.js, cake.js.
import * as THREE from "three";
import { ctx, emit } from "../../core/ctx.js";
import { models } from "../../models.js";
import { defineInterior } from "../interiors/engine.js";
import { canvasPlane, tone } from "../interiors/fx.js";
import { dresser, text as put, windowView, rrect } from "../interiors/dress.js";
import { MIZ, CLERK, JUDGE, BENCH, SEEDS, VISIT } from "./data.js";
import { S, V, save, pick, shabbos, live } from "./state.js";
import { arrive, menu, benchTalk, clerkTalk, held } from "./ask.js";
import { cakeTick, cakeStart, cakeReady, inCake } from "./cake.js";

export const ROOM = "ilstation", RW = 11, RD = 8.6, HT = 3.1;
export const AT = { door: { x: 0, z: -RD / 2 }, back: { x: -4.45, z: RD / 2 }, table: { x: 0, z: 2.35 }, miz: { x: 4.35, z: 0.4 }, chair: { x: 2.45, z: 0.4 }, clerk: { x: -4.35, z: -0.9 }, bench: { x: 3.7, z: -3.55 }, judge: { x: 0, z: 3.25 }, stand: { x: 0, z: 1.05 }, fridge: { x: 4.55, z: 3.55 } };
function anchors() { const g = new THREE.Group(); g.name = "IlStationKit"; for (const [n, z] of [["Spot_door", AT.door.z], ["Spot_lulu", AT.door.z + 1.0]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(0, 0, z); g.add(o); } return g; }
models.il_stationkit = models.il_stationkit || anchors();
const hour = () => { try { return ctx.il.ilHour(); } catch (e) { return 12; } };

/** The board: a calendar where every day is Tuesday, the lost cat, and once she has walked out on a cake, a drawing. */
function poster(g, w, h) {
    g.fillStyle = "#FFFDF0"; g.fillRect(0, 0, w, h); put(g, "HAVE YOU SEEN HER?", w / 2, h * 0.09, h * 0.075, "#B71C1C", { maxW: w * 0.92 });
    g.strokeStyle = "#3E2723"; g.lineWidth = w * 0.016; g.lineCap = "round"; const c = w / 2, y = h * 0.4;
    g.fillStyle = "#F48FB1"; g.beginPath(); g.arc(c, y - h * 0.03, w * 0.2, 0, 7); g.fill(); g.fillStyle = "#FBD3B4"; g.beginPath(); g.arc(c, y, w * 0.145, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3E2723"; for (const s of [-1, 1]) { g.beginPath(); g.arc(c + s * w * 0.055, y - 2, w * 0.014, 0, 7); g.fill(); } g.beginPath(); g.arc(c, y + h * 0.025, w * 0.05, 0.2, 2.9); g.stroke();
    g.fillStyle = "#F06292"; g.beginPath(); g.moveTo(c - w * 0.1, h * 0.52); g.lineTo(c + w * 0.1, h * 0.52); g.lineTo(c + w * 0.18, h * 0.78); g.lineTo(c - w * 0.18, h * 0.78); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#6D4C41"; g.fillRect(c + w * 0.16, h * 0.56, w * 0.24, h * 0.07); g.fillStyle = "#FFF"; g.fillRect(c + w * 0.16, h * 0.54, w * 0.24, h * 0.025); g.fillStyle = "#E53935"; g.beginPath(); g.arc(c + w * 0.28, h * 0.53, w * 0.022, 0, 7); g.fill(); g.beginPath(); g.moveTo(c + w * 0.09, h * 0.58); g.lineTo(c + w * 0.18, h * 0.6); g.stroke();
    put(g, "\"CAKE GIRL\"", w / 2, h * 0.86, h * 0.075, "#1A237E", { maxW: w * 0.9 }); put(g, "pink. fast. polite.", w / 2, h * 0.94, h * 0.042, "#5D4037", { maxW: w * 0.9, weight: 600 });
}
function calendar(g, w, h) {
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = "#1565C0"; g.fillRect(0, 0, w, h * 0.2); put(g, "THE JUDGE IS IN", w / 2, h * 0.1, h * 0.09, "#FFF", { maxW: w * 0.9 });
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const x = w * 0.06 + c * w * 0.127, y = h * 0.26 + r * h * 0.14; g.strokeStyle = "#B0BEC5"; g.lineWidth = 2; g.strokeRect(x, y, w * 0.115, h * 0.125); if (c === 2) { g.strokeStyle = "#C62828"; g.lineWidth = 4; g.beginPath(); g.ellipse(x + w * 0.057, y + h * 0.062, w * 0.05, h * 0.05, 0.2, 0, 7); g.stroke(); } }
}
/** A plate: Hebrew over English. */
const plate = (he, en, bg, fg) => (g, w, h) => { g.fillStyle = bg; rrect(g, 0, 0, w, h, h * 0.12); g.fill(); g.strokeStyle = fg; g.lineWidth = h * 0.03; rrect(g, h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12, h * 0.09); g.stroke(); put(g, he, w / 2, h * 0.36, h * 0.44, fg, { maxW: w * 0.86, font: "Arial, sans-serif" }); put(g, en, w / 2, h * 0.75, h * 0.24, fg, { maxW: w * 0.86 }); };

function build(rt) {
    const D = dresser(rt), d = rt.data, wall = "#D9E3E1", dado = "#7FA3A8", wood = "#8D6B4A", low = D.low;
    V.rt = rt; V.going = 0; rt.bounds = { x0: -RW / 2 + 0.35, x1: RW / 2 - 0.35, z0: -RD / 2 + 0.4, z1: RD / 2 - 0.35 }; rt.cols.length = 0;
    const col = (id, x, z, w, dd) => rt.cols.push({ id, x0: x - w / 2, x1: x + w / 2, z0: z - dd / 2, z1: z + dd / 2, on: true });
    // the shell: green-grey to the shoulder, tired white above it, a pipe that goes nowhere
    D.cluster("shell", { wall: true }); D.box(RW, 0.06, RD, "#A79F8F", 0, -0.03, 0); D.box(RW, HT, 0.14, wall, 0, HT / 2, RD / 2 + 0.07);
    for (const s of [-1, 1]) { D.box(0.14, HT, RD, wall, s * (RW / 2 + 0.07), HT / 2, 0); D.box(0.04, 1.15, RD, dado, s * (RW / 2 - 0.02), 0.575, 0); D.box(0.05, 0.06, RD, "#5E8187", s * (RW / 2 - 0.03), 1.17, 0); D.box(RW / 2 - 0.8, 0.6, 0.12, dado, s * (RW / 4 + 0.4), 0.3, -RD / 2); }
    D.box(RW, 1.15, 0.04, dado, 0, 0.575, RD / 2 - 0.02); D.box(RW, 0.06, 0.05, "#5E8187", 0, 1.17, RD / 2 - 0.03); D.cyl(0.045, RW, "#C9CFCB", 0, HT - 0.22, RD / 2 - 0.1, { rz: Math.PI / 2 }); D.cyl(0.045, 1.5, "#C9CFCB", 2.6, HT - 0.95, RD / 2 - 0.1);
    D.floor(-RW / 2, RW / 2, -RD / 2, RD / 2, 1.6, (g, p) => { const c = ["#CFC6B4", "#C2B8A3", "#B9AE98"]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = c[(i * 3 + j * 5) % 3]; g.fillRect(i * p / 4, j * p / 4, p / 4 - 2, p / 4 - 2); g.fillStyle = "rgba(90,70,50,.14)"; for (let k = 0; k < 5; k++) g.fillRect(i * p / 4 + (k * 37 + j * 11) % (p / 4 - 6), j * p / 4 + (k * 53 + i * 7) % (p / 4 - 6), 3, 3); } });
    // the back door (green, a coat on it), the front one's frame
    D.box(1.1, 2.15, 0.1, "#3E7D5A", AT.back.x, 1.075, RD / 2 - 0.05); D.box(1.3, 0.12, 0.12, "#2E5E44", AT.back.x, 2.2, RD / 2 - 0.06); D.sph(0.05, "#D4AF37", AT.back.x + 0.4, 1.05, RD / 2 - 0.12);
    D.finishLater = null;
    // the long table: a court, a dining room, a birthday
    D.cluster("table"); D.block(3.0, 0.08, 0.95, "#A5835D", AT.table.x, 0.74, AT.table.z); for (const [x, z] of [[-1.35, -0.36], [1.35, -0.36], [-1.35, 0.36], [1.35, 0.36]]) D.block(0.08, 0.74, 0.08, wood, x, 0, AT.table.z + z); col("table", AT.table.x, AT.table.z, 3.05, 1.0);
    D.cyl(0.05, 0.16, "#5D4037", 0.9, 0.9, AT.table.z - 0.1, { rz: 1.57 }); D.box(0.03, 0.03, 0.3, "#8D6E63", 0.9, 0.9, AT.table.z + 0.08);          // (the hammer: also for schnitzel)
    // the judge's chair, higher than the others
    D.cluster("jchair"); D.block(0.62, 0.1, 0.56, "#7B2D26", 0, 0.44, 3.5); D.block(0.62, 1.05, 0.09, "#7B2D26", 0, 0.5, 3.78); for (const s of [-1, 1]) { D.block(0.06, 0.44, 0.06, wood, s * 0.26, 0, 3.32); D.sph(0.06, "#D4AF37", s * 0.27, 1.6, 3.78); }
    // Mizrahi: the desk, the glasses of tea, the seeds, a phone, a fan, a chair for a guest
    D.cluster("miz"); D.block(0.85, 0.07, 1.7, "#9A7B58", 3.45, 0.72, 0.4); D.block(0.8, 0.72, 0.5, "#8A6C4B", 3.45, 0, 1.0); D.block(0.06, 0.72, 0.8, "#8A6C4B", 3.82, 0, -0.2); col("miz", 3.45, 0.4, 0.95, 1.75); D.block(0.5, 0.08, 0.5, "#546E7A", 4.4, 0.42, 0.4); D.block(0.08, 0.62, 0.5, "#546E7A", 4.66, 0.5, 0.4); D.cyl(0.04, 0.42, "#37474F", 4.4, 0.21, 0.4);
    D.cyl(0.052, 0.12, "#B5622A", 3.2, 0.85, 0.15, { seg: 12 }); D.cyl(0.052, 0.12, "#B5622A", 3.7, 0.85, 0.72, { seg: 12 }); D.cyl(0.13, 0.05, "#ECEFF1", 3.35, 0.815, 0.5, { seg: 14 }); for (let i = 0; i < 9; i++) D.sph(0.02, i % 3 ? "#3A3A3A" : "#E8E3D5", 3.35 + Math.cos(i * 2.2) * 0.07, 0.85, 0.5 + Math.sin(i * 2.2) * 0.07); D.block(0.24, 0.07, 0.2, "#C62828", 3.6, 0.79, -0.18); D.cyl(0.03, 0.26, "#B71C1C", 3.6, 0.9, -0.18, { rx: 1.57 });
    if (!low) { D.cyl(0.08, 0.03, "#CFD8DC", 3.62, 0.8, 1.05); D.cyl(0.015, 0.26, "#CFD8DC", 3.62, 0.93, 1.05); D.cyl(0.16, 0.05, "#B0BEC5", 3.62, 1.15, 1.05, { rz: 1.57, seg: 14 }); D.block(0.3, 0.05, 0.22, "#FFF8E1", 3.4, 0.79, 0.95); }
    D.cluster("guest"); D.block(0.46, 0.06, 0.46, "#6D8B74", 2.3, 0.42, 0.4); D.block(0.05, 0.5, 0.44, "#6D8B74", 2.06, 0.5, 0.4); for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) D.cyl(0.018, 0.42, "#37474F", 2.3 + x, 0.21, 0.4 + z, { seg: 6 });
    // Shoshi: a typewriter, and everything in three piles
    D.cluster("clerk"); D.block(0.85, 0.07, 1.8, "#9A7B58", -3.45, 0.72, -0.9); D.block(0.8, 0.72, 0.5, "#8A6C4B", -3.45, 0, -1.5); D.block(0.06, 0.72, 0.9, "#8A6C4B", -3.82, 0, -0.4); col("clerk", -3.45, -0.9, 0.95, 1.85); D.block(0.5, 0.08, 0.5, "#8E6A9E", -4.4, 0.42, -0.9); D.block(0.08, 0.6, 0.5, "#8E6A9E", -4.66, 0.5, -0.9); D.cyl(0.04, 0.42, "#37474F", -4.4, 0.21, -0.9);
    D.block(0.36, 0.13, 0.36, "#2F4F4F", -3.55, 0.79, -0.9); D.box(0.05, 0.24, 0.3, "#FFFDF5", -3.45, 1.0, -0.9, { rz: 0.2 }); const K = [14, 14, 14]; K.forEach((n, i) => { for (let j = 0; j < n; j += 2) D.block(0.24, 0.04, 0.32, j % 4 ? "#FFFDF5" : "#F1E6C8", -3.5, 0.79 + j * 0.02, -1.65 + i * 0.0 + [0, 1.13, 1.52][i], { ry: ((j * 7 + i) % 5 - 2) * 0.05 }); });
    // the bench by the door, the refrigerator, the kettle
    D.cluster("bench"); D.block(2.3, 0.07, 0.42, "#B98B5E", 3.9, 0.42, -3.85); D.block(2.3, 0.4, 0.05, "#B98B5E", 3.9, 0.56, -4.07); for (const x of [2.9, 4.9]) D.block(0.07, 0.42, 0.38, wood, x, 0, -3.85); col("bench", 3.9, -3.9, 2.35, 0.5);
    D.cluster("fridge"); D.block(0.8, 1.7, 0.72, "#F1F1EA", AT.fridge.x, 0, AT.fridge.z); D.box(0.74, 0.02, 0.02, "#B0BEC5", AT.fridge.x, 1.1, AT.fridge.z - 0.37); D.box(0.03, 0.4, 0.05, "#90A4AE", AT.fridge.x + 0.28, 1.35, AT.fridge.z - 0.38); D.block(0.9, 0.85, 0.6, "#7FA3A8", 3.55, 0, 3.65); D.block(0.96, 0.05, 0.66, "#ECE6D8", 3.55, 0.85, 3.65); D.cyl(0.11, 0.2, "#CFD8DC", 3.4, 1.0, 3.65, { r2: 0.08 }); D.cyl(0.05, 0.1, "#B5622A", 3.75, 0.95, 3.55); col("fridge", 4.2, 3.65, 2.4, 0.8);
    if (!low) { D.cluster("files"); for (let i = 0; i < 2; i++) { D.block(0.6, 1.35, 0.55, "#8FA0A3", -4.95, 0, 0.9 + i * 0.62); for (let j = 0; j < 3; j++) { D.box(0.02, 0.4, 0.5, "#A5B5B8", -4.64, 0.25 + j * 0.44, 0.9 + i * 0.62); D.box(0.03, 0.03, 0.14, "#D4AF37", -4.62, 0.32 + j * 0.44, 0.9 + i * 0.62); } } D.block(0.3, 0.26, 0.3, "#B5653A", -4.95, 1.35, 1.5); for (let j = 0; j < 6; j++) D.box(0.05, 0.5, 0.08, j % 2 ? "#7CB342" : "#558B2F", -4.95 + Math.cos(j) * 0.1, 1.82, 1.5 + Math.sin(j) * 0.1, { rz: Math.cos(j) * -0.3, rx: Math.sin(j) * 0.3 }); col("files", -4.95, 1.2, 0.62, 1.25); }
    // the walls
    const cal = D.paint("cal", 300, 300, calendar), win = D.paint("win", 340, 240, (g, w, h) => windowView(g, w, h, hour(), { blinds: true }));
    D.cluster("frames", { wall: true }); for (const z of [-2.3]) { D.box(0.05, 1.15, 1.6, "#F3EEE2", -RW / 2 + 0.03, 1.95, z); D.decal(win, 1.5, 1.05, -RW / 2 + 0.065, 1.95, z, { ry: Math.PI / 2, lit: true }); } D.box(0.05, 1.15, 1.6, "#F3EEE2", RW / 2 - 0.03, 1.95, -1.6); D.decal(win, 1.5, 1.05, RW / 2 - 0.065, 1.95, -1.6, { ry: -Math.PI / 2, lit: true });
    D.box(1.8, 1.1, 0.04, "#B08968", -2.55, 1.95, RD / 2 - 0.03); D.decal(cal, 0.85, 0.85, -2.1, 1.95, RD / 2 - 0.06, { ry: Math.PI }); D.decal(D.paint("board", 260, 330, S.slips > 0 ? poster : (g, w, h) => { g.fillStyle = "#FFFDF0"; g.fillRect(0, 0, w, h); put(g, "FOUND:", w / 2, h * 0.14, h * 0.11, "#1A237E"); put(g, "one scarf", w / 2, h * 0.36, h * 0.1, "#3E2723", { weight: 600 }); put(g, "eleven umbrellas", w / 2, h * 0.52, h * 0.1, "#3E2723", { weight: 600, maxW: w * 0.9 }); put(g, "a tuba", w / 2, h * 0.68, h * 0.1, "#3E2723", { weight: 600 }); put(g, "(please, the tuba)", w / 2, h * 0.86, h * 0.07, "#8D6E63", { weight: 600, maxW: w * 0.9 }); }), 0.74, 0.94, -3.03, 1.95, RD / 2 - 0.06, { ry: Math.PI });
    D.clock(2.55, 2.5, RD / 2 - 0.05, Math.PI);
    if (!low) { D.pool(3.2, 0.2, 1.9); D.pool(-3.2, -0.9, 1.7); D.pool(0, 1.6, 2.2); } D.cluster("lamps", { wall: true, cast: false }); for (const [x, z] of [[2.9, 0.4], [-2.9, -0.9], [0, 1.9]]) { D.cyl(0.012, 0.5, "#37474F", x, HT - 0.25, z, { seg: 5 }); D.cyl(0.24, 0.16, "#5E8187", x, HT - 0.56, z, { r2: 0.08, seg: 14 }); D.glowBall(0.08, x, HT - 0.66, z); }
    D.finish(); rt.set.hemi.intensity = 1.1; rt.pointLight("st", "#FFE9C8", 5, 11).position.set(0.6, 2.6, 0.4);
    // 🔄 the sign: a police station on one side, a court on the other
    const sg = d.sign = new THREE.Group(), mk = (p, back) => { const c = canvasPlane(rt.set, 2.5, 0.72, p, { px: 560, lit: true }); c.mesh.rotation.y = back ? 0 : Math.PI; c.mesh.position.z = back ? 0.022 : -0.022; sg.add(c.mesh); }; mk(plate("משטרה", "POLICE", "#1565C0", "#FFFFFF"), false); mk(plate("בית משפט", "COURT", "#5D4037", "#FFE9B0"), true);
    { const f = new THREE.Mesh(rt.own(new THREE.BoxGeometry(2.6, 0.82, 0.035)), rt.own(new THREE.MeshStandardMaterial({ color: "#37474F", roughness: 0.7 }))); sg.add(f); } sg.position.set(0, 2.45, RD / 2 - 0.2); rt.add(sg);
    // the tablecloth + the sandwich (a court has them); the cake (a birthday has it)
    const mat = c => rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })), geo = (w, h, q) => rt.own(new THREE.BoxGeometry(w, h, q));
    const court = d.court = new THREE.Group(); { const c = new THREE.Mesh(geo(3.1, 0.02, 1.05), mat("#7B2D26")), v = new THREE.Mesh(geo(3.1, 0.3, 0.02), mat("#7B2D26")); c.position.set(0, 0.835, 0); v.position.set(0, 0.69, -0.52); const b1 = new THREE.Mesh(geo(0.26, 0.05, 0.15), mat("#D9A55B")), l = new THREE.Mesh(geo(0.28, 0.025, 0.17), mat("#7CB342")), b2 = new THREE.Mesh(geo(0.26, 0.05, 0.15), mat("#D9A55B")); b1.position.set(-0.45, 0.87, 0.1); l.position.set(-0.45, 0.905, 0.1); b2.position.set(-0.45, 0.94, 0.1); court.add(c, v, b1, l, b2); court.position.set(AT.table.x, 0, AT.table.z); court.visible = false; rt.add(court); }
    const cake = d.cake = new THREE.Group(); { const a = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 20)), mat("#6D4C41")), b = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.28, 0.28, 0.035, 20)), mat("#FFF3E0")), p = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.36, 0.36, 0.015, 20)), mat("#CFD8DC")); p.position.y = 0.825; a.position.y = 0.91; b.position.y = 1.0; cake.add(p, a, b); const fl = rt.own(new THREE.MeshBasicMaterial({ color: "#FFD54F", toneMapped: false })), wx = mat("#F06292"), cg = rt.own(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6)), sgx = rt.own(new THREE.SphereGeometry(0.018, 6, 5)); d.flames = []; for (let i = 0; i < 6; i++) { const q = i * 1.047, c = new THREE.Mesh(cg, wx), f = new THREE.Mesh(sgx, fl); c.position.set(Math.cos(q) * 0.18, 1.06, Math.sin(q) * 0.18); f.position.set(Math.cos(q) * 0.18, 1.13, Math.sin(q) * 0.18); f.scale.y = 1.7; cake.add(c, f); d.flames.push(f); } cake.position.set(AT.table.x, 0, AT.table.z); cake.visible = false; rt.add(cake); }
    const box = d.box = new THREE.Mesh(geo(0.52, 0.24, 0.52), mat("#F8BBD0")); box.position.set(AT.fridge.x, 1.83, AT.fridge.z); rt.add(box); { const r = new THREE.Mesh(geo(0.54, 0.25, 0.07), mat("#EC407A")); box.add(r); }
    // the people
    rt.person("miz", "npcMan", { x: AT.miz.x, z: AT.miz.z, ry: -Math.PI / 2 }, { name: MIZ.name, colors: { Shirt: "#7FA8D1", Top: "#7FA8D1", Pants: "#1F2D4D", Bottom: "#1F2D4D", Hair: "#9E9E9E" }, pose: { sit: true }, collide: false, faceLulu: false });
    rt.person("clerk", "npcWoman", { x: AT.clerk.x, z: AT.clerk.z, ry: Math.PI / 2 }, { name: CLERK.name, colors: { Shirt: "#8E24AA", Top: "#8E24AA", Pants: "#37474F", Bottom: "#37474F", Hair: "#C62828" }, pose: { sit: true }, collide: false, faceLulu: false });
    const B = d.who = BENCH[S.bench % BENCH.length]; rt.person("perp", B.key, { x: AT.bench.x, z: -3.8, ry: 0 }, { name: B.name, colors: Object.assign({ Top: B.colors.Shirt, Bottom: B.colors.Pants }, B.colors), pose: { sit: true }, collide: false, faceLulu: false });
    const J = rt.person("judge", "npcWoman", { x: AT.judge.x, z: AT.judge.z, ry: Math.PI }, { name: JUDGE.name, colors: { Shirt: "#263238", Top: "#263238", Pants: "#263238", Bottom: "#263238", Hair: "#ECEFF1" }, collide: false, faceLulu: false }); J.p.obj.visible = false;
    // ✋
    rt.hot({ id: "miz", who: "miz", x: 2.75, z: 0.4, r: 1.3, label: () => (held() ? "Sergeant Mizrahi: how do we finish this?" : "💬 Sergeant Mizrahi"), enabled: () => !inCake(rt), action: q => (held() ? menu(q) : visit(q)) });
    rt.hot({ id: "clerk", who: "clerk", x: -2.75, z: -0.9, r: 1.25, label: "💬 Shoshi", enabled: () => !inCake(rt), action: q => clerkTalk(q) });
    rt.hot({ id: "perp", who: "perp", x: 3.7, z: -3.1, r: 1.3, label: () => `💬 ${B.name}`, enabled: () => !inCake(rt), action: q => benchTalk(q) });
    rt.hot({ id: "cake", x: 4.3, z: 2.85, r: 1.0, label: "What's in the pink box?", enabled: r => cakeReady(r), action: q => cakeStart(q) });
    rt.hot({ id: "backdoor", x: AT.back.x, z: AT.back.z - 0.6, r: 0.85, label: () => (inCake(rt) ? "Slip out" : "The back door"), action: q => (inCake(q) ? q.data.slip && q.data.slip() : q.bubble(held() ? "Everybody in the room just looked at me. EVERYBODY. The plant looked at me." : "Locked. There's a note: \"we know\".", q.lulu.obj, 3)) });
    rt.hot({ id: "seeds", x: 2.3, z: 1.1, r: 0.7, label: "Sunflower seeds", enabled: r => !inCake(r), action: async q => { q.lulu.act && q.lulu.act("eat"); tone(1800, 0.03, "square", 0.05); await q.wait(0.9); tone(1500, 0.03, "square", 0.05); q.bubble(pick(SEEDS), q.byId.miz.p.obj, 4.2); } });
    // the room's own small life
    rt.every(9, 17, q => { if (q.busy || q.mode || inCake(q) || ctx.dialogOpen || shabbos()) return; const c = q.byId.clerk.p; if (c.act) c.act("write"); for (let i = 0; i < 6; i++) tone(1300 + Math.random() * 300, 0.02, "square", 0.025, 0, i * 0.11); if (Math.random() < 0.4) q.bubble(pick(["…and one for the cabinet.", "…and one for the OTHER cabinet.", "How do you spell \"allegedly\"? Three times?"]), c.obj, 2.8); }, { first: 5, mine: true });
}
async function visit(rt) {
    const o = { emoji: MIZ.emoji, color: MIZ.color, person: rt.byId.miz };
    S.visits++; save(); const i = await rt.choose(MIZ.name, pick(VISIT.tea), VISIT.opts, o); if (i === 1) await rt.say(MIZ.name, VISIT.know[S.visits % VISIT.know.length], o); else if (i === 0) await rt.say(MIZ.name, pick(["Hi, she says. She came to say HI. Shoshi, I'm not crying, it's the onions. We don't have onions.", "Sit a minute. How's your mother? …I know how she is. I'm asking if YOU know."]), o);
}

export const DEF = defineInterior({
    id: ROOM, name: "the police station", short: "the station", emoji: "🚓", title: "🚓 THE STATION", tagline: "",
    model: "il_stationkit", models: ["npcMan", "npcWoman"], music: "../story-relax.mp3", light: "indoor", sky: "#d8cdb8", ceil: 3.0, privateHome: true,
    bounds: { x0: -RW / 2 + 0.35, x1: RW / 2 - 0.35, z0: -RD / 2 + 0.4, z1: RD / 2 - 0.35 }, cam: { dist: 6.4, height: 4.0 },
    locked: () => held(),
    async onLocked(rt) { rt.bubble(pick(["It sticks, that door. It sticks when we want it to stick.", "Sit, motek. We're not finished. We didn't even start the good cookies.", "The front door? With everybody LOOKING?"]), rt.byId.miz.p.obj, 3.4); },
    build(rt) { build(rt); if (!shabbos() || held()) emit("iltrouble:in", { held: held() }); },
    tick(rt, dt) {
        const d = rt.data; DEF.noWalkOut = held() || !!d.play;
        if (!d.started) { d.started = true; Promise.resolve().then(() => arrive(rt)).catch(e => console.error("[iltrouble] arrive", e)); }
        if (d.step) { try { d.step(dt); } catch (e) { console.error("[iltrouble] step", e); d.step = null; } }
        const want = d.asCourt ? Math.PI : 0; d.sign.rotation.y += (want - d.sign.rotation.y) * Math.min(1, dt * 5); d.sign.position.y = 2.45 + Math.sin(d.sign.rotation.y) * 0.02;
        if (d.cake.visible) for (let i = 0; i < d.flames.length; i++) d.flames[i].scale.y = 1.5 + Math.sin(rt.t * 13 + i * 2) * 0.35;
        cakeTick(rt, dt);
    },
    dispose() { V.rt = null; },
});
void live;
