// features/computer/kumquatmodel.js — 🍊 Kumquat's computers in 3D (roadmap 118): the SLICE, a laptop cut out of a fruit (an oval lid, an orange rind, white inside, one button), and THE
// WHOLE KUMQUAT, a desk machine that is a ball with a round screen in it: it leans on two books until she buys the Stand. And what's stuck on the lid of any laptop of hers.
import * as THREE from "three";
import { Kit } from "../decor/props.js";
import { drawKumquat } from "../phonestore/art.js";
import { STICKERS } from "./rules.js";

const RIND = "#FF8A3D", PITH = "#FFF6E9", INK = "#4A3428";
/** What its screen shows from across the room: a white page, one big thing, a bowl of round ones. */
export function paint(g, w, h) {
    g.fillStyle = "#FFFDF8"; g.fillRect(0, 0, w, h); drawKumquat(g, w / 2, h * 0.36, h * 0.44); g.fillStyle = "#F4EADC"; g.beginPath(); g.ellipse(w / 2, h * 0.86, w * 0.34, h * 0.13, 0, 0, 7); g.fill();
    ["#E8833A", "#7A6FD6", "#2F7D4A", "#D9467A"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(w * (0.32 + i * 0.12), h * 0.84, h * 0.07, 0, 7); g.fill(); });
}
/** An oval plate, lying flat: rx × rz, h thick. */
const oval = (K, rx, h, rz, c, x, y, z, o = {}) => K.add(new THREE.CylinderGeometry(1, 1, 1, 30), c, x, y, z, Object.assign({ sx: rx, sy: h, sz: rz }, o));
export function slice(rt, m, screen) {
    const g = new THREE.Group(), lid = new THREE.Group(), a = new Kit(), b = new Kit(), S = screen(rt, 0.262, 0.158, paint), body = m.color, inside = m.id === "zest" ? "#EAF3E6" : PITH;
    oval(a, 0.2, 0.008, 0.142, RIND, 0, 0.005, 0); oval(a, 0.193, 0.009, 0.135, inside, 0, 0.008, 0);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) a.cyl(0.0088, 0.0088, 0.004, "#FFFFFF", (i - (8 - r) / 2) * 0.0265, 0.0145, -0.066 + r * 0.027, {}, 10); a.cyl(0.024, 0.024, 0.006, RIND, 0, 0.0145, 0.072, {}, 18);          // (round keys, not many; and THE button)
    a.cyl(0.0035, 0.0035, 0.004, INK, 0.193, 0.007, 0.03, { rz: Math.PI / 2 }, 8);          // (the hole)
    const up = { rx: Math.PI / 2 }; oval(b, 0.2, 0.007, 0.142, RIND, 0, 0.142, 0, up); oval(b, 0.1935, 0.0085, 0.1355, body, 0, 0.142, -0.0005, up); oval(b, 0.19, 0.002, 0.132, "#2A211C", 0, 0.142, 0.0042, up);
    b.ball(0.017, RIND, 0, 0.142, -0.005, { sx: 0.8, sy: 1.1, sz: 0.25 }, 12).box(0.018, 0.007, 0.002, "#43A047", 0.009, 0.164, -0.0062, { rz: 0.5 });
    S.m.position.set(0, 0.142, 0.0058); lid.add(b.build("SliceLid"), S.m); lid.position.set(0, 0.0165, -0.128); lid.rotation.x = Math.PI / 2 - 0.02; g.add(a.build("KumquatSlice"), lid); if (m.big) g.scale.setScalar(1.06);
    return { g, light: S.light, lid, open: -0.3, shut: Math.PI / 2 - 0.02 };
}
/** o: { stand: she bought it } */
export function whole(rt, m, screen, o = {}) {
    const g = new THREE.Group(), K = new Kit(), b = new Kit(), ball = new THREE.Group(), S = screen(rt, 0.19, 0, paint, true), R = 0.24;
    b.ball(R, m.color, 0, 0, 0, { sx: 0.94, sy: 1.04, sz: 0.86 }, 26).torus(0.196, 0.012, PITH, 0, 0, 0.128, {}, Math.PI * 2, 34).cyl(0.012, 0.016, 0.06, "#6B8E3A", 0.01, R * 1.04, 0, { rz: -0.2 }, 8).box(0.13, 0.008, 0.055, "#43A047", 0.075, R * 1.07, 0, { rz: 0.35, ry: 0.3 }).box(0.06, 0.01, 0.03, "#5DB862", 0.12, R * 1.13, 0.004, { rz: 0.2, ry: 0.3 });
    b.cyl(0.194, 0.194, 0.02, "#2A211C", 0, 0, 0.122, { rx: Math.PI / 2 }, 36); S.m.position.set(0, 0, 0.1335); ball.add(b.build("TheWholeKumquat"), S.m);
    if (o.stand) { K.torus(0.13, 0.022, "#FFFFFF", 0, 0.028, -0.1, { rx: Math.PI / 2 }, Math.PI * 2, 28); K.cyl(0.15, 0.16, 0.012, "#F3EEE6", 0, 0.006, -0.1, {}, 28); ball.position.set(0, 0.262, -0.1); }
    else { K.box(0.3, 0.045, 0.2, "#7E57C2", -0.09, 0.022, -0.09, { ry: 0.12 }).box(0.27, 0.035, 0.012, PITH, -0.09, 0.022, 0.006, { ry: 0.12 }).box(0.26, 0.04, 0.18, "#26A69A", -0.11, 0.064, -0.1, { ry: -0.1 }).box(0.09, 0.2, 0.17, "#C62828", 0.23, 0.1, -0.1).box(0.05, 0.17, 0.16, "#FBC02D", 0.29, 0.085, -0.1, { rz: 0.14 }); ball.position.set(0.02, 0.315, -0.1); ball.rotation.z = -0.1; }
    oval(K, 0.17, 0.012, 0.07, PITH, 0, 0.006, 0.14); for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) K.cyl(0.0095, 0.0095, 0.008, "#FFFFFF", (i - (8 - r) / 2) * 0.029, 0.015, 0.108 + r * 0.028, {}, 10); K.cyl(0.032, 0.036, 0.014, RIND, 0.24, 0.007, 0.14, {}, 20);
    g.add(K.build("KumquatDesk"), ball); return { g, light: S.light, lid: null };
}

/** The six stickers, each a small drawing round (x, y), s high. */
export function drawSticker(g, id, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.lineWidth = 5; g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#2b1b2e"; const F = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.closePath(); g.fill(); g.stroke(); }, dot = (a, b, r, c = "#2b1b2e") => { g.fillStyle = c; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }, smile = (a, b, r) => { g.beginPath(); g.arc(a, b, r, 0.25, Math.PI - 0.25); g.stroke(); };
    g.fillStyle = "#fff"; g.beginPath(); g.ellipse(0, 0, 50, 48, 0, 0, 7); g.fill();
    if (id === "pickle") { F("#6BA83A", () => g.ellipse(0, 2, 19, 38, 0.2, 0, 7)); dot(-8, 20, 3, "#3F6E1D"); dot(6, 28, 3, "#3F6E1D"); F("#2b1b2e", () => g.rect(-17, -15, 15, 10)); F("#2b1b2e", () => g.rect(3, -12, 15, 10)); smile(1, 6, 7); }
    else if (id === "bus") { F("#FFC62B", () => g.roundRect(-36, -26, 72, 44, 8)); F("#BFE6F5", () => g.rect(-28, -18, 24, 14)); F("#BFE6F5", () => g.rect(4, -18, 24, 14)); dot(-16, -11, 4); dot(16, -11, 4); smile(0, 1, 9); dot(-20, 22, 9); dot(20, 22, 9); }
    else if (id === "fish") { F("#4FA3D9", () => g.ellipse(-5, 6, 27, 17, 0, 0, 7)); F("#2F7FB5", () => { g.moveTo(20, 6); g.lineTo(40, -8); g.lineTo(40, 20); }); dot(-18, 1, 4); g.fillStyle = "#C62828"; g.font = "800 24px Fredoka, Arial"; g.textAlign = "center"; g.fillText("NU?", 0, -20); }
    else if (id === "sock") { F("#E0457B", () => { g.moveTo(-14, -34); g.lineTo(12, -34); g.lineTo(12, 6); g.quadraticCurveTo(34, 10, 32, 24); g.quadraticCurveTo(30, 34, 6, 33); g.quadraticCurveTo(-14, 32, -14, 12); }); g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(-9, -20); g.lineTo(8, -20); g.moveTo(-9, -9); g.lineTo(8, -9); g.stroke(); }
    else if (id === "moon") { F("#FFE082", () => { g.arc(0, 0, 34, 0.9, 5.0); g.quadraticCurveTo(-8, -2, 21, 27); }); dot(-16, -6, 4); smile(-13, 6, 8); }
    else { F("#FFFFFF", () => { g.moveTo(-34, 0); g.bezierCurveTo(-38, -34, -6, -34, 6, -28); g.bezierCurveTo(30, -34, 42, -8, 32, 8); g.bezierCurveTo(34, 34, 6, 36, -8, 28); g.bezierCurveTo(-28, 32, -38, 18, -34, 0); }); F("#FFB300", () => g.arc(0, 0, 15, 0, 7)); }
    g.restore();
}
const PICS = new Map();
/** A sticker as a small picture for a page. */
export function stickerUrl(id) { if (!PICS.has(id)) { const c = document.createElement("canvas"); c.width = c.height = 96; drawSticker(c.getContext("2d"), id, 48, 48, 92); PICS.set(id, c.toDataURL()); } return PICS.get(id); }
/** …and on a lid (rt.own takes what it's made of). */
export function stickOn(rt, C, m, id) {
    if (!C.lid || !STICKERS.some(s => s.id === id)) return; const c = document.createElement("canvas"); c.width = c.height = 96; drawSticker(c.getContext("2d"), id, 48, 48, 92); const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace;
    const p = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(0.062, 0.062)), rt.own(new THREE.MeshBasicMaterial({ map: t, transparent: true }))), k = m.sys === "kumquat"; p.position.set(k ? -0.095 : -0.11, k ? 0.17 : 0.17, k ? -0.0062 : -0.0085); p.rotation.set(0, Math.PI, k ? 0.2 : -0.15); p.name = "LidSticker"; C.lid.add(p);
}
/** A machine as a little picture (the shops' cards, My stuff). */
export const svgOf = m => m.id === "whole" ? `<svg viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="22" cy="20" rx="17" ry="16" fill="${m.color}" stroke="${INK}" stroke-width="1.6"/><circle cx="22" cy="20" r="11.5" fill="#FFFDF8" stroke="${INK}" stroke-width="1.4"/><ellipse cx="22" cy="18" rx="3.6" ry="5" fill="${RIND}"/><path d="M22 4q7-5 11 0-5 3-11 0z" fill="#43A047" stroke="${INK}" stroke-width="1"/><path d="M39 36V22h5v14z" fill="#C62828" stroke="${INK}" stroke-width="1.2"/><path d="M8 37h28" stroke="#7E57C2" stroke-width="3"/></svg>`
    : `<svg viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="24" cy="16" rx="18" ry="12.5" fill="${RIND}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="24" cy="16" rx="15.6" ry="10.4" fill="${m.id === "zest" ? m.color : "#2A211C"}"/><rect x="13" y="9.5" width="22" height="13" rx="2" fill="#FFFDF8"/><ellipse cx="24" cy="16" rx="2.8" ry="4" fill="${RIND}"/><ellipse cx="24" cy="32" rx="20" ry="5" fill="${RIND}" stroke="${INK}" stroke-width="1.4"/><ellipse cx="24" cy="31" rx="17.6" ry="3.6" fill="${PITH}"/><circle cx="24" cy="32" r="1.8" fill="${RIND}"/></svg>`;
