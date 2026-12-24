// features/computer/model.js — 💻 the computers you see in a room: her laptop (its lid opens) and the desk computer everybody may use, with a table and a
// chair where the room has none. One small merged mesh each; the screen is ONE little picture, painted when it lights up, not before and not again.
import * as THREE from "three";
import { Kit } from "../decor/props.js";
import { roundRect } from "../interiors/fx.js";
import { textPlane } from "../../core/sets.js";
import { BRAND } from "./data.js";
import { BY_ID } from "./rules.js";
import { slice, whole, stickOn } from "./kumquatmodel.js";

/** The mark: a top. (canvas: middle x, middle y, height) */
export function drawTop(g, x, y, s, body = BRAND.gold) {
    g.save(); g.translate(x, y); g.lineJoin = "round"; g.fillStyle = body; g.strokeStyle = "#2b1b2e"; g.lineWidth = s * 0.06;
    g.beginPath(); g.rect(-s * 0.06, -s * 0.5, s * 0.12, s * 0.24); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.28, -s * 0.26); g.lineTo(s * 0.28, -s * 0.26); g.lineTo(s * 0.28, s * 0.16); g.lineTo(0, s * 0.5); g.lineTo(-s * 0.28, s * 0.16); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function paint(g, w, h) {
    const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#39408F"); s.addColorStop(0.55, "#C65B9B"); s.addColorStop(1, "#FFB26B"); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = "#FFE7B0"; g.beginPath(); g.arc(w * 0.72, h * 0.62, h * 0.13, 0, 7); g.fill();
    g.fillStyle = "#3D2C5E"; g.beginPath(); g.moveTo(0, h * 0.7); g.quadraticCurveTo(w * 0.3, h * 0.55, w * 0.6, h * 0.72); g.quadraticCurveTo(w * 0.85, h * 0.82, w, h * 0.68); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    ["#E8833A", "#7A6FD6", "#2F7D4A"].forEach((c, i) => { g.fillStyle = c; roundRect(g, w * (0.07 + i * 0.15), h * 0.14, w * 0.115, h * 0.18, 8); g.fill(); }); drawTop(g, w * 0.88, h * 0.24, h * 0.2);
}
/** The lit part: dark until light(). */
function screen(rt, w, h, pic = paint, round = false) {
    const mat = rt.own(new THREE.MeshBasicMaterial({ color: "#12152a", toneMapped: false })), m = new THREE.Mesh(rt.own(round ? new THREE.CircleGeometry(w, 40) : new THREE.PlaneGeometry(w, h)), mat); let tex = null; m.name = "ComputerScreen";
    const light = on => {
        if (on && !tex) { const c = document.createElement("canvas"); c.width = 256; c.height = round ? 256 : 160; pic(c.getContext("2d"), 256, c.height); tex = rt.own(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; }
        mat.map = on ? tex : null; mat.color.set(on ? "#ffffff" : "#12152a"); mat.needsUpdate = true;
    };
    return { m, light };
}
/** m: its row in rules.js (To Go is thin and has nothing stuck on it yet; Extra Crispy is a size up). */
export function laptop(rt, m = BY_ID.l14, stuck = "") { const C = m.sys === "kumquat" ? slice(rt, m, screen) : latke(rt, m); if (stuck) stickOn(rt, C, m, stuck); return C; }
function latke(rt, m) {
    const slim = m.where === "bag", k = m.big ? 1.14 : slim ? 0.92 : 1;
    const g = new THREE.Group(), lid = new THREE.Group(), base = new Kit(), top = new Kit(), S = screen(rt, 0.325, 0.2);
    base.box(0.36, slim ? 0.01 : 0.016, 0.25, m.color, 0, 0.008, 0).box(0.31, 0.003, 0.115, "#2B2D42", 0, 0.0175, -0.035).box(0.1, 0.002, 0.06, m.dark, 0, 0.0172, 0.075);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) base.box(0.021, 0.003, 0.02, i === 0 || i === 10 ? m.dark : "#E9EBFA", -0.137 + i * 0.0274, 0.02, -0.078 + r * 0.027);
    top.box(0.36, 0.236, 0.01, m.color, 0, 0.118, 0).box(0.34, 0.215, 0.002, "#1B1E36", 0, 0.12, 0.0055);
    // (on the back of the lid: the top, and what she stuck on it)
    top.box(0.008, 0.02, 0.003, BRAND.gold, 0, 0.158, -0.006).box(0.036, 0.034, 0.003, BRAND.gold, 0, 0.13, -0.006).box(0.026, 0.026, 0.003, BRAND.gold, 0, 0.113, -0.006, { rz: Math.PI / 4 });
    if (m.id === "l14") top.cyl(0.022, 0.022, 0.003, "#FF5C8A", 0.12, 0.05, -0.006, { rx: Math.PI / 2 }).box(0.05, 0.03, 0.003, "#FFF59D", -0.115, 0.185, -0.006, { rz: 0.25 }).cyl(0.016, 0.016, 0.003, "#4FC3F7", -0.13, 0.055, -0.006, { rx: Math.PI / 2 });
    S.m.position.set(0, 0.12, 0.0075); lid.add(top.build("LaptopLid"), S.m); lid.position.set(0, 0.017, -0.12); lid.rotation.x = Math.PI / 2 - 0.02;
    g.add(base.build("Laptop"), lid); g.scale.setScalar(k);
    return { g, light: S.light, lid, open: -0.32, shut: Math.PI / 2 - 0.02 };
}
/** The one everybody may use (m null), or The Kugel: a bigger screen in a noodle-gold case. */
export function deskComputer(rt, m = null, o = {}) {
    if (m) return m.id === "whole" ? whole(rt, m, screen, o) : kugel(rt, m);
    const g = new THREE.Group(), K = new Kit(), S = screen(rt, 0.43, 0.27);
    K.box(0.5, 0.36, 0.07, "#E7DFCB", 0, 0.3, -0.12).box(0.46, 0.3, 0.004, "#1B1E36", 0, 0.31, -0.083).box(0.32, 0.26, 0.16, "#D9CFB6", 0, 0.29, -0.22).box(0.1, 0.12, 0.08, "#CFC4A8", 0, 0.07, -0.16).box(0.28, 0.02, 0.2, "#D9CFB6", 0, 0.01, -0.14);
    K.box(0.03, 0.022, 0.004, BRAND.gold, 0, 0.142, -0.083);
    K.box(0.42, 0.02, 0.15, "#E7DFCB", 0, 0.01, 0.1, { rx: 0.05 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) K.box(0.026, 0.008, 0.026, i > 9 ? "#C9BFA4" : "#FBF7EC", -0.165 + i * 0.03, 0.024, 0.052 + r * 0.031);
    K.box(0.055, 0.025, 0.09, "#E7DFCB", 0.28, 0.012, 0.1); K.box(0.075, 0.03, 0.075, "#FFF59D", -0.31, 0.015, 0.02, { ry: 0.3 });          // (the mouse; a note stuck beside it)
    S.m.position.set(0, 0.31, -0.08); g.add(K.build("DeskComputer"), S.m);
    return { g, light: S.light, lid: null };
}
function kugel(rt, m) {
    const g = new THREE.Group(), K = new Kit(), S = screen(rt, 0.52, 0.3);
    K.box(0.58, 0.37, 0.035, m.color, 0, 0.31, -0.14).box(0.55, 0.33, 0.004, "#1B1E36", 0, 0.315, -0.121).box(0.05, 0.13, 0.04, m.dark, 0, 0.08, -0.16).box(0.24, 0.014, 0.17, m.dark, 0, 0.007, -0.12);
    // (the machine itself, a pan of it beside the screen: a crust on top, a corner already cut)
    K.box(0.15, 0.2, 0.26, "#F2D489", 0.4, 0.1, -0.08).box(0.154, 0.03, 0.264, m.dark, 0.4, 0.206, -0.08); for (let i = 0; i < 5; i++) K.box(0.1, 0.006, 0.004, m.dark, 0.4, 0.04 + i * 0.022, 0.052); K.box(0.02, 0.02, 0.004, "#66BB6A", 0.45, 0.165, 0.052);
    K.box(0.42, 0.016, 0.14, m.color, -0.02, 0.008, 0.12); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) K.box(0.026, 0.008, 0.025, i > 9 ? m.dark : "#FFF8E6", -0.185 + i * 0.03, 0.02, 0.077 + r * 0.029); K.box(0.05, 0.022, 0.08, m.dark, 0.26, 0.011, 0.12);
    S.m.position.set(0, 0.315, -0.118); g.add(K.build("TheKugel"), S.m); return { g, light: S.light, lid: null };
}
/** A small table and a chair, as seen by somebody who sits looking toward −z. */
function furniture(kind) {
    const K = new Kit(), w = kind === "laptop" ? 0.95 : 1.15, wood = kind === "laptop" ? "#F5F0EA" : "#A9784F", leg = kind === "laptop" ? "#EDE5DA" : "#8D6040";
    K.box(w, 0.04, 0.55, wood, 0, 0.74, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) K.box(0.05, 0.72, 0.05, leg, x * (w / 2 - 0.05), 0.36, z * 0.22); K.box(w - 0.1, 0.16, 0.02, leg, 0, 0.64, -0.2);
    if (kind !== "laptop") { K.box(0.2, 0.44, 0.42, "#E7DFCB", 0.42, 0.22, 0).box(0.14, 0.03, 0.01, "#C9BFA4", 0.42, 0.36, 0.215).box(0.03, 0.03, 0.01, "#66BB6A", 0.36, 0.28, 0.215); }          // (the tower, humming under it)
    const c = kind === "laptop" ? "#F06292" : "#4A7FB5"; K.box(0.42, 0.05, 0.42, c, 0, 0.47, 0.62).box(0.42, 0.4, 0.05, c, 0, 0.74, 0.82, { rx: 0.1 });
    for (const x of [-0.17, 0.17]) for (const z of [0.45, 0.79]) K.box(0.035, 0.46, 0.035, "#6D5A4A", x, 0.23, z); for (const x of [-0.17, 0.17]) K.box(0.035, 0.3, 0.035, "#6D5A4A", x, 0.6, 0.83);
    return K.build("ComputerDesk", { shadow: true });
}
/** 📦 The raid's things: a label (a note on an empty desk, the toaster's sticker), the crate, and a computer made of a babka box. */
export function label(rt, lines, w = 0.24, h = 0.15) { const s = textPlane(lines, { w, h, bg: "#FFF59D", fg: "#B71C1C", font: 58 }); rt.own(s.material, s.material.map); s.name = "BureauLabel"; return s; }
export function crate(rt) { const K = new Kit(), g = new THREE.Group(); for (const s of [-1, 1]) K.box(0.62, 0.3, 0.025, "#B58457", 0, 0.15, s * 0.21).box(0.025, 0.3, 0.42, "#A9784F", s * 0.3, 0.15, 0).box(0.64, 0.04, 0.03, "#8D6040", 0, 0.29, s * 0.215); K.box(0.6, 0.02, 0.42, "#8D6040", 0, 0.01, 0); const l = label(rt, ["BUREAU", "OF BEEPS"], 0.34, 0.2); l.position.set(0, 0.15, 0.226); g.add(K.build("BureauCrate"), l); return g; }
export function babka(rt) {
    const g = new THREE.Group(), lid = new THREE.Group(), a = new Kit(), b = new Kit(); a.box(0.36, 0.05, 0.25, "#F7F1E3", 0, 0.025, 0).box(0.361, 0.012, 0.251, "#C62828", 0, 0.025, 0); for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) a.box(0.026, 0.002, 0.024, "#3E2723", -0.13 + i * 0.037 + (r % 2) * 0.008, 0.051, -0.07 + r * 0.036);
    b.box(0.36, 0.24, 0.012, "#F7F1E3", 0, 0.12, 0).box(0.3, 0.17, 0.002, "#1E88E5", 0, 0.125, 0.007).box(0.05, 0.05, 0.002, "#FDD835", 0.09, 0.16, 0.0085); const t = textPlane(["BABKA (RAISIN)"], { w: 0.26, h: 0.05, bg: "#F7F1E3", fg: "#C62828", font: 40 }); rt.own(t.material, t.material.map); t.position.set(0, 0.022, 0.0082); lid.add(b.build("BabkaLid"), t); lid.position.set(0, 0.05, -0.12); lid.rotation.x = -0.18; g.add(a.build("BabkaBox"), lid); return { g, light: () => {}, lid: null };
}
/** Put place `P` in room `rt`: → { P, light(on), lid, … , seat, stand, col } (index.js makes it something she can sit down at). */
export function build(rt, P, m = null, o = {}) {
    const C = o.empty ? { g: Object.assign(new THREE.Group(), { name: "EmptyDesk" }), light: () => {}, lid: null } : o.babka ? babka(rt) : (m ? m.kind : P.kind) === "laptop" ? laptop(rt, m || undefined, o.stuck) : deskComputer(rt, m, o); C.P = P; C.m = m; if (o.empty) { const l = label(rt, o.empty, 0.3, 0.17); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.012, 0.02); C.g.add(l); }
    if (P.set === "own") { C.g.position.set(...P.at); C.g.rotation.y = C.lid ? -0.12 : 0; rt.add(C.g); return Object.assign(C, { seat: { x: P.seat[0], y: 0, z: P.seat[1], ry: P.seat[2] }, stand: P.stand, col: P.col }); }
    const all = new THREE.Group(), f = furniture(m || o.empty ? "laptop" : P.kind); C.g.position.set(-0.03, 0.76, -0.02); all.add(f, C.g);
    if (P.sign) { const s = textPlane(P.sign, { w: 1.1, h: 0.3, bg: "#FFFDE7", fg: "#5D4037", font: 44 }); rt.own(s.material, s.material.map); s.position.set(0, P.signY || 1.75, -0.33); all.add(s); }
    all.position.set(P.x, 0, P.z); all.rotation.y = P.ry || 0; rt.add(all); all.updateMatrixWorld(true);
    const at = (x, z) => { const s = Math.sin(P.ry || 0), c = Math.cos(P.ry || 0); return { x: P.x + x * c + z * s, z: P.z - x * s + z * c }; }, box = (id, x0, x1, z0, z1) => { const a = at(x0, z0), b = at(x1, z1); rt.cols.push({ id, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), on: true }); };
    box("computer", -0.6, 0.6, -0.32, 0.3); box("computerChair", -0.22, 0.22, 0.42, 0.84);
    const s = at(0, 0.6), d = at(P.side === -1 ? -0.75 : 0.75, 0.75);
    return Object.assign(C, { all, seat: { x: s.x, y: 0, z: s.z, ry: Math.PI + (P.ry || 0) }, stand: [d.x, d.z], col: "computerChair" });
}
