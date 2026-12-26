// features/evil/front.js — 🏪 WHAT THE STREET SEES: a dead shop on the avenue comes back to life under a sign that gets bigger and ruder with the dial; the things
// she puts out on the sidewalk; Mr. Gesheft by an empty one; whoever came back with a complaint; whoever is measuring. And the end, when she is there to see it.
// Cost: nothing without a scheme but one man at an empty door; a plate + one merged mesh a front; people only within 55 m.
import * as THREE from "three";
import { ctx, on, hook, setState } from "../../core/ctx.js";
import { wallet } from "../../core/save.js";
import { say, choose } from "../../core/dialog.js";
import { models, ensureModels } from "../../models.js";
import { spawnPerson } from "../../core/people.js";
import * as H from "../../hud.js";
import { PL, toLocal, toWorld } from "../town/plan.js";
import { Kit, disposeObj } from "../decor/props.js";
import { tone } from "../interiors/fx.js";
import { SWITCH, TUNE, CHARGE, TOWN } from "./data.js";
import * as R from "./rules.js";
import { TENANTS } from "../realestate/data.js";
import { GESHEFT, HER } from "./gesheft.js";
import { SCHEMES, ORDER, S, live, inTown, onFoot, herPos, holy, herSay, fill, fmt, pick, roll, running, save, log, nameFor } from "./state.js";
import { drawLabel } from "./label.js";
import { drawPoster } from "./photo.js";
import "./engine.js";

export const F = { group: null, key: "", town: "", claimed: [], cols: [], people: [], busy: false, t: 0, finale: null, holes: null, holesKey: "", march: [], fail: "" };
const SF = () => ctx.storefronts;
const list = () => { try { return SF().debug.F.list; } catch (e) { return []; } };
const byId = id => list().find(f => f.id === id) || null;
/** A point by a front: u along the shops, d out toward the street. */
export const at = (f, u, d) => ({ x: f.door.x + f.ux * u + f.nx * d, z: f.door.z + f.uz * u + f.nz * d });
const usable = f => f.door && f.facade && f.st && !f.st.reserved && f.st.state === "gone";
/** A scheme whose shop is a PLACE (SCHEMES.x.fixed: Dr. Lulu's clinic): the same door for every player, whoever has the key (DARK.md › one world). */
export const fixed = id => (SCHEMES[id].fixed && SWITCH[id] !== false ? list().filter(usable).sort((a, b) => R.h01("place:" + id + a.id) - R.h01("place:" + id + b.id))[0] || null : null);
/** The dead shops nobody has: always the same order, so Mr. Gesheft stands where he stood yesterday. */
export function free() {
    const mine = new Set([...Object.values(S.runs), ...Object.values(S.after)].map(r => r.front));
    for (const id of ORDER) { const f = fixed(id); if (f) mine.add(f.id); }
    return list().filter(f => usable(f) && !mine.has(f.id) && !(SF().debug.F.claims.has(f.id))).sort((a, b) => R.h01("evil" + a.id) - R.h01("evil" + b.id));
}
export const nextFront = () => free()[0] || null;
export const frontOf = id => { const r = S.runs[id] || S.after[id]; return r ? byId(r.front) : null; };
export const dist = id => { const f = frontOf(id), p = herPos(); return f && f.door && p ? Math.hypot(f.door.x - p.x, f.door.z - p.z) : 1e9; };

// ── the sign ──
const LEG = [0, 1, 1.04, 1.12, 1.22, 1.34];
function plate(f, lines, pal, k, tape = false) {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 144; const g = c.getContext("2d");
    g.fillStyle = tape ? "#6B5B47" : pal[0]; g.fillRect(0, 0, 1024, 144);
    if (tape) { g.strokeStyle = "rgba(0,0,0,.22)"; g.lineWidth = 3; for (let y = 24; y < 144; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y + 5); g.stroke(); } g.fillStyle = "#FFF8E1"; g.fillRect(190, 14, 644, 116); }
    else { g.strokeStyle = pal[1]; g.lineWidth = 6; g.strokeRect(9, 9, 1006, 126); }
    g.fillStyle = tape ? "#B71C1C" : pal[1]; g.textAlign = "center"; g.textBaseline = "middle";
    let s = 74; do g.font = `700 ${s}px Fredoka, Arial, sans-serif`; while (g.measureText(lines[0]).width > (tape ? 610 : 930) && --s > 24); g.fillText(lines[0], 512, 58);
    g.fillStyle = tape ? "#4E342E" : "#FFFFFF"; g.font = "600 32px Fredoka, Arial, sans-serif"; g.fillText(lines[1] || "", 512, 112, tape ? 610 : 930);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const st = (ctx.town.stores || []).filter(x => x.anchor).sort((x, y) => Math.hypot(x.x - f.door.x, x.z - f.door.z) - Math.hypot(y.x - f.door.x, y.z - f.door.z))[0], A = st && Math.hypot(st.anchor.x - f.door.x, st.anchor.z - f.door.z) < 9 ? st.anchor : null, w = A ? (st.key === "town_mw_store" ? 8.7 : 10.3) : 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w, w * 0.8 * k), (A ? 1.1 : 0.55) * k), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: tape ? 0.05 : 0.14 + 0.07 * k }));
    m.position.set((A ? A.x : f.door.x) + f.nx * 0.09, (A ? A.y : 3.1) + (k - 1) * 0.35, (A ? A.z : f.door.z) + f.nz * 0.09); m.rotation.y = Math.atan2(f.nx, f.nz); m.name = "EvilSign";
    return m;
}
/** A small board standing on the sidewalk / a picture in the front's plane. */
function board(w, h, px, draw) {
    const c = document.createElement("canvas"); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext("2d"), c.width, c.height);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.12 }));
}
/** What stands outside: more of it, and worse, with every notch of the dial. Front-local: +z out to the street, x along the shops. */
const OUT = {
    cure(k, g, G, r) {
        const h = 0.9 + g * 0.24, x = 1.95, full = [0, 0.86, 0.72, 0.5, 0.26, 0.08][g];
        k.cyl(0.36, 0.4, 0.1, "#6D4C41", x, 0.05, 0.62, {}, 18);
        k.cyl(0.29, 0.31, h * 0.62 * full, "#8BA83A", x, 0.1 + h * 0.31 * full, 0.62, {}, 18); k.cyl(0.32, 0.34, h * 0.62, "#DDEBC0", x, 0.1 + h * 0.31, 0.62, { m: "glass" }, 18);
        k.cyl(0.1, 0.32, h * 0.16, "#C9DDA0", x, 0.1 + h * 0.7, 0.62, { m: "glass" }, 18); k.cyl(0.1, 0.1, h * 0.12, "#C9DDA0", x, 0.1 + h * 0.84, 0.62, { m: "glass" }, 12); k.cyl(0.12, 0.09, 0.16, "#A1724A", x, 0.16 + h * 0.92, 0.62, {}, 12);
        const n = [0, 1, 2, 3, 4, 5][g];
        for (let i = 0; i < n; i++) { const cx = -1.75 - (i % 2) * 0.62, cy = 0.17 + Math.floor(i / 2) * 0.34; k.box(0.56, 0.32, 0.42, "#B98B5A", cx, cy, 0.5); for (let j = 0; j < 3; j++) k.cyl(0.05, 0.055, 0.16, "#4E7D32", cx - 0.17 + j * 0.17, cy + 0.2, 0.5, {}, 8); }
        const L = board(0.5, 0.34, 256, (q, w, hh) => drawLabel(q, w, hh, r.label)); L.position.set(x, 0.1 + h * 0.34, 0.62 + 0.345); G.add(L);
    },
    holes(k, g, G) {
        const tire = (x, y, z, o = {}) => { k.torus(0.27, 0.105, "#263238", x, y, z, Object.assign({ rx: Math.PI / 2 }, o), Math.PI * 2, 20); };
        for (let i = 0; i < 2 + g; i++) tire(1.95 + (i % 2) * 0.05, 0.11 + i * 0.2, 0.62);
        if (g > 2) for (let i = 0; i < g; i++) tire(1.3, 0.11 + i * 0.2, 0.55);
        for (let i = 0; i < Math.min(4, g); i++) { const x = -1.5 - i * 0.5; k.box(0.34, 0.04, 0.34, "#D84315", x, 0.02, 0.85); k.cone(0.13, 0.5, "#FF6D00", x, 0.28, 0.85); k.cyl(0.085, 0.1, 0.08, "#FFFFFF", x, 0.3, 0.85); }
        if (g > 3) { k.box(0.06, 2.0, 0.06, "#8D6E63", -2.6, 1.0, 0.35, { rz: 0.12 }); k.box(0.06, 2.0, 0.06, "#8D6E63", -2.2, 1.0, 0.35, { rz: 0.12 }); for (let i = 0; i < 6; i++) k.box(0.42, 0.05, 0.05, "#A1887F", -2.4 - 0.12 + i * 0.05 * 0.9, 0.3 + i * 0.29, 0.35); }
    },
    loans(k, g, G) {
        const couch = (x, z, col, y = 0) => { k.box(1.3, 0.3, 0.6, col, x, y + 0.28, z); k.box(1.3, 0.5, 0.16, col, x, y + 0.62, z - 0.26); for (const s of [-1, 1]) k.box(0.16, 0.48, 0.62, col, x + s * 0.62, y + 0.38, z); for (const s of [-1, 1]) k.box(0.07, 0.13, 0.07, "#3E2723", x + s * 0.5, y + 0.065, z + 0.2); };
        couch(2.15, 0.62, "#8D6E3C"); if (g > 2) { couch(-2.15, 0.62, "#7E3F5B"); } if (g > 4) couch(2.15, 0.6, "#3F6E8C", 0.86);
        if (g > 1) { k.cyl(0.03, 0.03, 1.2, "#B0A48C", -1.2, 0.62, 0.45); k.cyl(0.14, 0.24, 0.24, "#FFE082", -1.2, 1.3, 0.45, {}, 14); k.cyl(0.14, 0.14, 0.03, "#8D6E63", -1.2, 0.02, 0.45, {}, 14); }
        if (g > 3) { k.box(0.5, 0.42, 0.32, "#6D4C41", -2.15, 0.65 + 0.0, 0.62); k.ball(0.16, "#FFD54F", -2.15, 0.98, 0.62); }
        const T = board(0.4, 0.26, 200, (q, w, h) => { q.fillStyle = "#FFF59D"; q.fillRect(0, 0, w, h); q.fillStyle = "#B71C1C"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = `700 ${h * 0.42}px Fredoka, Arial`; q.fillText(["", "WARM", "90", "900", "YOURS?", "SAT ON"][g], w / 2, h * 0.52, w * 0.9); });
        T.position.set(2.15, 0.62, 0.93); G.add(T);
    },
    /** A bed on the sidewalk, very nicely made, and more bars round it every notch. */
    cells(k, g) {
        const x = 2.1, z = 0.62; k.box(1.5, 0.1, 0.72, "#8D6E63", x, 0.28, z); for (const a of [-0.68, 0.68]) k.box(0.06, 0.62, 0.72, "#6D4C41", x + a, 0.31, z); k.box(1.32, 0.16, 0.66, "#ECEFF1", x, 0.41, z); k.box(0.85, 0.05, 0.68, "#90CAF9", x + 0.22, 0.5, z); k.ball(0.2, "#FFFFFF", x - 0.46, 0.55, z, { sx: 1.2, sy: 0.5, sz: 1.3 }); k.ball(0.035, "#69F0AE", x - 0.46, 0.67, z);
        const n = g * 3; for (let i = 0; i < n; i++) k.cyl(0.018, 0.018, 1.55, "#546E7A", x - 0.82 + i * 1.64 / Math.max(1, n - 1), 0.78, z + 0.46); for (const y of [0.12, 1.55]) k.box(1.7, 0.05, 0.05, "#455A64", x, y, z + 0.46); if (g > 2) { k.box(0.16, 0.2, 0.07, "#FFD54F", x + 0.5, 0.85, z + 0.5); k.torus(0.055, 0.016, "#B0BEC5", x + 0.5, 0.98, z + 0.5); }
        for (let i = 0; i < Math.min(3, g - 1); i++) { k.cyl(0.03, 0.03, 1.05, "#B0A48C", -1.4 - i * 0.7, 0.52, 0.8); k.ball(0.06, "#FFD54F", -1.4 - i * 0.7, 1.08, 0.8); if (i) k.box(0.7, 0.05, 0.05, "#B71C1C", -1.05 - i * 0.7, 0.92, 0.8, { rz: 0.05 }); }
    },
    /** Two crates, two buckets, a hose between them. It grows on both sides at once. That's neutral. */
    balloons(k, g) {
        const C = ["#EF5350", "#42A5F5", "#FFCA28", "#66BB6A", "#AB47BC"]; for (const s of [-1, 1]) { const x = s * 2.0; k.box(0.9, 0.42, 0.56, "#B98B5A", x, 0.21, 0.58); const n = 3 + g * 2; for (let i = 0; i < n; i++) k.ball(0.13 + g * 0.012, C[(i + (s > 0 ? 2 : 0)) % 5], x - 0.3 + (i % 4) * 0.2, 0.48 + Math.floor(i / 4) * 0.19, 0.5 + (i % 2) * 0.17, { sy: 1.12 }, 10); k.box(0.5, 0.2, 0.03, s > 0 ? "#C62828" : "#2E7D32", x, 0.2, 0.875); }
        if (g > 3) for (const s of [-1, 1]) { k.ball(0.34 + (g - 4) * 0.12, C[s > 0 ? 0 : 1], s * 2.75, 0.42 + (g - 4) * 0.12, 0.7, { sy: 1.1 }, 16); }
    },
    /** One potato on a velvet cushion, and behind it the rest of them. */
    potatoes(k, g) {
        k.cyl(0.24, 0.28, 0.8, "#4E342E", 1.75, 0.4, 0.7, {}, 16); k.ball(0.25, "#880E4F", 1.75, 0.83, 0.7, { sy: 0.32 }, 14); k.ball(0.13, "#C49A6C", 1.75, 0.97, 0.7, { sx: 1.35, sy: 0.9 }, 12); for (const [a, b] of [[0.06, 0.03], [-0.08, 0.05], [0.0, -0.02]]) k.ball(0.014, "#6D4C41", 1.75 + a, 0.98 + b, 0.82);
        if (g > 1) k.cyl(0.29, 0.29, 0.5, "#E1F5FE", 1.75, 1.07, 0.7, { m: "glass" }, 18); const n = 2 + g * 2; for (let i = 0; i < n; i++) { const row = i < 4 ? 0 : i < 8 ? 1 : 2, j = i - row * 4; k.ball(0.3, i % 2 ? "#C8A46A" : "#BC9659", -1.45 - j * 0.5 - (row % 2) * 0.22, 0.2 + row * 0.34, 0.55, { sx: 0.9, sy: 0.72, sz: 0.85 }, 10); }
    },
    /** Pillows, a candle, and a bowl of keys that fills up. */
    retreat(k, g) {
        for (let i = 0; i < 1 + g; i++) k.cyl(0.33 - i * 0.015, 0.36 - i * 0.015, 0.14, ["#AED581", "#FFCC80", "#90CAF9", "#CE93D8", "#80CBC4", "#F48FB1"][i % 6], 1.95, 0.08 + i * 0.145, 0.62, {}, 18); k.cyl(0.05, 0.05, 0.22, "#FFF8E1", 1.95, 0.27 + (1 + g) * 0.145, 0.62, {}, 10); k.ball(0.035, "#FFB300", 1.95, 0.42 + (1 + g) * 0.145, 0.62, { m: "glow", sy: 1.6 });
        k.box(0.7, 0.55, 0.45, "#8D6E63", -1.75, 0.28, 0.6); k.cyl(0.3, 0.17, 0.17, "#6D4C41", -1.75, 0.64, 0.6, {}, 18); for (let i = 0; i < g * 5; i++) { const a = i * 2.4, r = 0.05 + (i % 4) * 0.055; k.torus(0.035, 0.01, "#FFD54F", -1.75 + Math.cos(a) * r, 0.74 + Math.floor(i / 8) * 0.03, 0.6 + Math.sin(a) * r, { rx: 1.4, ry: a }, Math.PI * 2, 8); k.box(0.02, 0.01, 0.08, "#CFD8DC", -1.75 + Math.cos(a) * (r + 0.05), 0.75 + Math.floor(i / 8) * 0.03, 0.6 + Math.sin(a) * (r + 0.05), { ry: -a }); }
        for (let i = 0; i < Math.min(3, g); i++) { k.cyl(0.13, 0.1, 0.22, "#A1887F", -2.5 - i * 0.35, 0.11, 0.6, {}, 10); for (let j = 0; j < 5; j++) k.box(0.03, 0.42, 0.05, "#7CB342", -2.5 - i * 0.35 + Math.cos(j * 1.26) * 0.08, 0.38, 0.6 + Math.sin(j * 1.26) * 0.08, { rz: Math.cos(j * 1.26) * -0.35, rx: Math.sin(j * 1.26) * 0.35 }); }
    },
    /** A rail of leggings, longer every notch, and the starter boxes: a lot of boxes. In a shape. */
    aunts(k, g) {
        const C = ["#EC407A", "#26C6DA", "#FFCA28", "#AB47BC", "#66BB6A", "#FF7043"], w = 1.0 + g * 0.2, x0 = 2.0; for (const s of [-1, 1]) k.cyl(0.025, 0.025, 1.45, "#90A4AE", x0 + s * w / 2, 0.73, 0.55); k.box(w, 0.035, 0.035, "#B0BEC5", x0, 1.45, 0.55);
        const n = 3 + g; for (let i = 0; i < n; i++) { const x = x0 - w / 2 + 0.12 + i * (w - 0.24) / (n - 1); for (const s of [-1, 1]) k.box(0.075, 0.72, 0.05, C[i % 6], x + s * 0.045, 1.0, 0.55, { rz: s * 0.03 }); k.box(0.17, 0.12, 0.055, C[i % 6], x, 1.37, 0.55); }
        for (let row = 0; row < g; row++) for (let i = 0; i < g - row; i++) k.box(0.36, 0.28, 0.32, (row + i) % 2 ? "#F8BBD0" : "#F48FB1", -1.95 + (i - (g - row - 1) / 2) * 0.38, 0.15 + row * 0.29, 0.5);
    },
    /** The poster on an easel, a box for the coins that gets bigger, and at the end a fountain. */
    geese(k, g, G, r) {
        for (const s of [-1, 1]) k.box(0.05, 1.7, 0.05, "#5D4037", 1.95 + s * 0.45, 0.85, 0.52, { rz: s * -0.06 }); const h = 0.86 + g * 0.07, L = board(h * 1.12, h, 384, (q, a, b) => drawPoster(q, a, b, r.shot == null ? 1 : r.shot)); L.position.set(1.95, 1.05, 0.6); G.add(L);
        const b = 0.26 + g * 0.09; k.box(b, b * 1.3, b, "#00838F", -1.5, b * 0.65 + 0.02, 0.6); k.box(b * 0.6, 0.02, 0.05, "#102027", -1.5, b * 1.3 + 0.03, 0.6); k.ball(b * 0.2, "#EF5350", -1.5, b * 0.75, 0.6 + b / 2, { sz: 0.25 });
        if (g > 2) { k.cyl(0.62, 0.68, 0.3, "#ECEFF1", -2.5, 0.15, 0.7, {}, 22); k.cyl(0.54, 0.54, 0.02, "#81D4FA", -2.5, 0.31, 0.7, {}, 22); k.cyl(0.07, 0.11, 0.5, "#ECEFF1", -2.5, 0.5, 0.7, {}, 12); k.cyl(0.3, 0.12, 0.09, "#ECEFF1", -2.5, 0.78, 0.7, {}, 16); if (g > 3) { k.ball(0.13, "#FFD54F", -2.5, 0.96, 0.7, { sx: 1.5 }); k.cyl(0.03, 0.04, 0.24, "#FFD54F", -2.36, 1.12, 0.7); k.ball(0.06, "#FFD54F", -2.36, 1.26, 0.7); } }
    },
};
function build() {
    drop();
    F.group = new THREE.Group(); F.group.name = "Evil"; ctx.scene.add(F.group);
    const put = (f, fn) => { const g = new THREE.Group(), k = new Kit(); fn(k, g); g.add(k.build("EvilOut", { shadow: true })); g.position.set(f.door.x, 0.02, f.door.z); g.rotation.y = Math.atan2(f.nx, f.nz); F.group.add(g); return g; };
    // (Kit's x runs along the shops the way +x does after the turn; a collider so nobody walks through a bottle)
    const solid = (f, x, r) => { const a = Math.atan2(f.nx, f.nz), c = ctx.town.addCollider ? ctx.town.addCollider({ x: f.door.x + Math.cos(a) * x + Math.sin(a) * 0.62, z: f.door.z - Math.sin(a) * x + Math.cos(a) * 0.62, r, kind: "prop" }) : null; if (c) F.cols.push(c); };
    for (const id of ORDER) {
        const r = S.runs[id], X = SCHEMES[id]; if (!r) continue;
        let f = byId(r.front); if (!f || !f.door) { f = nextFront(); if (!f) continue; r.front = f.id; save(); }      // (the town was rebuilt without it: the next dead one)
        const claim = { label: `${X.emoji} ${X.name.toUpperCase()}`, get walkIn() { return !holy() && live() ? { id: "evilroom" } : null; }, enter: () => enter(id) };
        SF().claim(f.id, claim); F.claimed.push(f.id);
        F.group.add(plate(f, [X.signs[r.greed - 1], X.subs[r.greed - 1]], X.plate, LEG[r.greed]));
        if (r.turn) { const b = board(1.7, 0.42, 400, (g, w, h) => { g.fillStyle = "#FFEB3B"; g.fillRect(0, 0, w, h); g.fillStyle = "#212121"; g.textAlign = "center"; g.textBaseline = "middle"; let s = h * 0.5; do g.font = `700 ${s}px Fredoka, Arial`; while (g.measureText(X.turn.front).width > w * 0.92 && --s > 8); g.fillText(X.turn.front, w / 2, h / 2); }), p = at(f, 0, 0.12); b.position.set(p.x, 2.62, p.z); b.rotation.y = Math.atan2(f.nx, f.nz); F.group.add(b); }
        put(f, (k, g) => (X.out || OUT[id])(k, r.greed, g, r)); solid(f, 1.95, 0.5); solid(f, -1.9, 0.5);
    }
    for (const id of ORDER) {          // (nobody's key in her pocket: the place stands there all the same)
        const X = SCHEMES[id], f = fixed(id); if (!f || S.runs[id] || S.after[id] || SF().debug.F.claims.has(f.id)) continue;
        SF().claim(f.id, { label: `${X.emoji} ${X.name.toUpperCase()}`, enter: () => { if (!(X.knock && X.knock(f))) herSay(X.locked, 3.6); return true; } }); F.claimed.push(f.id);
        F.group.add(plate(f, [X.signs[1], X.subs[1]], X.plate, 1));
    }
    for (const id in S.after) {
        const a = S.after[id], f = byId(a.front), X = SCHEMES[id]; if (!f || !f.door || !X || SF().debug.F.claims.has(f.id)) continue;
        const E = X.ends[a.how];
        SF().claim(f.id, { label: `🪧 ${E.plate[0]}`, enter: () => { herSay(a.how === "sorry" ? "People still say hello to me on this corner. It's the nicest thing I ever closed." : a.how === "sold" ? "It's somebody else's horrible idea now. I almost miss it." : pick(["That was mine. Nobody has to know that was mine.", "It still smells like a bad idea in there."]), 3.4); return true; } });
        F.claimed.push(f.id);
        F.group.add(plate(f, E.plate, a.how === "sold" ? ["#263238", "#B0BEC5"] : X.plate, 1, a.how !== "sold"));
    }
}
/** visit: a friend's shop (her uid), the greed on its wall. */
export function enter(id, visit = null) {
    const I = ctx.interiors && ctx.interiors.evilroom, f = visit ? fixed(id) : frontOf(id);
    if (!I || !f || !live()) return false;
    if (holy()) { herSay("Shut. Even villains have a day off."); return true; }
    ctx.evil.debug.room.CUR.id = id; ctx.evil.debug.room.CUR.visit = visit;
    const n = ctx.world.road.nearest(f.door.x, f.door.z, ctx.car.s, {}), ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    return I.enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); }, door: "evilroom", from: "foot" });
}
function drop() {
    for (const id of F.claimed) try { SF().release(id); } catch (e) { /* gone */ }
    F.claimed.length = 0; for (const c of F.cols) c.off = true; F.cols.length = 0;
    if (F.group) { F.group.removeFromParent(); F.group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); }
    F.group = null;
}

// ── the road: every hole she dug is really there ──
export function holeGeo(k, s, n) {
    const rnd = i => R.h01(`hole${n}|${i}`), pts = []; for (let i = 0; i < 13; i++) pts.push((0.78 + 0.4 * rnd(i)) * s);
    for (const [m, y, c] of [[1.28, 0.012, "#4A4744"], [1.0, 0.02, "#2A2623"], [0.72, 0.028, "#120F0D"]]) { const sh = new THREE.Shape(); pts.forEach((p, i) => { const a = i / 13 * Math.PI * 2, x = Math.cos(a) * p * m, z = Math.sin(a) * p * m; if (i) sh.lineTo(x, z); else sh.moveTo(x, z); }); sh.closePath(); const g = new THREE.ShapeGeometry(sh); g.deleteAttribute("uv"); k.add(g, c, 0, y, 0, { rx: -Math.PI / 2 }); }
    for (let i = 0; i < 7; i++) { const a = rnd(20 + i) * 6.28, d = (1.15 + rnd(30 + i) * 0.5) * s; const g = new THREE.BoxGeometry(1, 1, 1); g.deleteAttribute("uv"); k.add(g, i % 2 ? "#55504B" : "#3C3835", Math.cos(a) * d, 0.04, Math.sin(a) * d, { ry: a, sx: 0.13 + rnd(40 + i) * 0.12, sy: 0.08, sz: 0.1 }); }
}
function drawHoles() {
    const key = inTown() && S.holes.length ? `${Math.round(PL.ORIGIN.x)}|` + S.holes.map(h => h.join()).join(";") : "";
    if (key === F.holesKey) return; F.holesKey = key;
    if (F.holes) { disposeObj(F.holes); F.holes = null; }
    if (!key) return;
    F.holes = new THREE.Group(); F.holes.name = "EvilHoles"; ctx.scene.add(F.holes);
    S.holes.forEach(([lx, lz, s], i) => { const k = new Kit(); holeGeo(k, s, i); const o = k.build("Hole"), w = toWorld(lx, lz, {}); o.position.set(w.x, 0.05, w.z); F.holes.add(o); });
}
let bumpT = 0;
/** She drives over her own work. */
function ownHole(dt) {
    if ((bumpT -= dt) > 0 || ctx.state !== "playing" || !S.holes.length || !inTown()) return;
    const p = ctx.car.pos; for (const [lx, lz, s] of S.holes) { const w = toWorld(lx, lz, {}); if (Math.hypot(w.x - p.x, w.z - p.z) < s + 0.7 && Math.abs(ctx.car.speed) > 3) { bumpT = 9; ctx.car.speed *= 0.55; tone(70, 0.28, "sawtooth", 0.2, 38); H.toast(pick(["🕳️ That one's mine. …That one's MINE!", "🕳️ I dug it. I know exactly how deep it is.", "🕳️ Good hole. Bad day to forget about it."]), "", { key: "evilhole" }); log("ownHole"); return; } }
}

// ── who stands there ──
/** Whose turn it is: one of the scheme's own, or ("t" + number) somebody who also pays her rent. */
const who = (X, v) => { if (X.whoIs && X.whoIs(v)) return X.whoIs(v); const T = typeof v === "string" && v[0] === "t" ? TENANTS[+v.slice(1)] : null; return T ? { key: T.key, name: T.name, colors: T.colors, emoji: T.emoji, open: X.tenant } : X.visitors[(+v || 0) % X.visitors.length]; };
/** Everybody who should be standing in the avenue now: { key, W (who), f, u, d, hi, act, busy } */
function cast() {
    const L = [];
    if (!inTown() || holy()) return L;
    const g = nextFront();
    if (g && ORDER.some(id => SWITCH[id] !== false)) L.push({ key: "gesheft:" + g.id, W: GESHEFT, f: g, u: 1.35, d: 0.85, hi: pick(GESHEFT.hail), act: gesheft });
    for (const id of running()) {
        const r = S.runs[id], f = frontOf(id), X = SCHEMES[id]; if (!f || !f.door) continue;
        if (r.visit === "offer") L.push({ key: `offer:${id}`, W: { name: "A man with a briefcase", emoji: "💼", color: "#37474F", key: "npcMan", colors: { Top: "#263238", Bottom: "#263238", Hair: "#9E9E9E" } }, f, u: -0.95, d: 1.7, hi: "Is the owner in? I like the smell. It smells like margins.", act: h => offer(id, h) });
        else if (r.visit != null) { const v = who(X, r.visit); L.push({ key: `v:${id}:${r.visit}:${r.seenVisits}`, W: Object.assign({ emoji: "😤", color: "#8D6E63" }, v), f, u: -0.95, d: 1.7, hi: pick(["YOU. Stay there.", "There she is! Hello! HELLO!", "Excuse me. Is this yours? This is YOURS?"]), act: h => visitor(id, v, h) }); }
        if (R.stage(r.heat) >= 1) L.push({ key: `det:${id}`, W: Object.assign({ color: "#37474F" }, X.detective), f, u: 3.1, d: 2.5, hi: X.detective.near[R.stage(r.heat) >= 3 ? 1 : 0], act: h => detective(id, h), waits: !!r.asks });
    }
    return L;
}
function dropPeople(keep = new Set()) { F.people = F.people.filter(p => { if (keep.has(p.key)) return true; p.p.obj.removeFromParent(); return false; }); }
function stand() {
    if (F.busy) return;
    const me = herPos(), L = me ? cast().filter(c => { const q = at(c.f, c.u, c.d); return Math.hypot(q.x - me.x, q.z - me.z) < 55; }) : [], keys = new Set(L.map(c => c.key));
    dropPeople(keys);
    for (const c of L) {
        const have = F.people.find(p => p.key === c.key); if (have) { have.act = c.act; have.waits = c.waits; continue; }
        if (!models[c.W.key]) { ensureModels([c.W.key]).catch(() => null); continue; }
        const p = spawnPerson(c.W.key, { colors: c.W.colors }), q = at(c.f, c.u, c.d);
        p.obj.position.set(q.x, 0.02, q.z); p.obj.rotation.y = Math.atan2(c.f.nx, c.f.nz); p.obj.name = "Evil_" + c.key.split(":")[0]; ctx.scene.add(p.obj);
        if (c.W === GESHEFT) hat(p);
        if (c.W.dress) c.W.dress(p);
        if (c.key.startsWith("det:")) notebook(p);
        F.people.push({ key: c.key, W: c.W, p, x: q.x, z: q.z, act: c.act, hi: c.hi, said: 0, waits: c.waits });
    }
}
const limb = (p, n) => p.limbs && p.limbs[n];
function hat(p) { const k = new Kit(); k.cyl(0.21, 0.21, 0.025, "#1A1023", 0, 0, 0, {}, 18); k.cyl(0.13, 0.14, 0.2, "#1A1023", 0, 0.1, 0, {}, 18); k.cyl(0.145, 0.145, 0.04, "#B388FF", 0, 0.03, 0, {}, 18); const o = k.build("Hat"), b = new THREE.Box3().setFromObject(p.obj); o.position.set(0, b.max.y - p.obj.position.y - 0.05, 0.0); p.obj.add(o); }
function notebook(p) { const a = limb(p, "Arm_L"); if (!a) return; const k = new Kit(); k.box(0.16, 0.22, 0.02, "#1A237E", 0, 0, 0); k.box(0.14, 0.2, 0.012, "#FFFFFF", 0, 0, 0.014); const o = k.build("Notebook"); o.position.set(0, -0.47, 0.09); o.rotation.x = 1.0; a.add(o); }
hook("prerender", dt => {
    const me = herPos();
    for (const c of F.people) {
        const d = me ? Math.hypot(me.x - c.x, me.z - c.z) : 1e9;
        const G = c.to; let v = 0; if (G) { const dx = G.x - c.x, dz = G.z - c.z, l = Math.hypot(dx, dz), s = Math.min(l, 2.4 * (dt || 0.016)); if (l < 0.06) c.to = null; else { v = 2.4; c.x += dx / l * s; c.z += dz / l * s; c.p.obj.position.set(c.x, 0.02, c.z); c.p.obj.rotation.y = Math.atan2(dx, dz); } }
        else if (d < 12) c.p.face(me.x, me.z, dt || 0.016, 4);
        c.p.update(dt || 0.016, { walk: v, wave: !F.busy && d < 13 && d > 3.4 && (c.waits || !c.key.startsWith("det:")) && c.said === 0, talk: F.busy === c.key && ctx.dialogOpen });
        if (!c.said && d < 7.5 && !F.busy && !ctx.dialogOpen && c.hi) { c.said = 1; ctx.foot.say(c.p.obj, c.hi, Math.max(3, c.hi.length / 16)); }
    }
    for (const w of F.march) marchTick(w, dt || 0.016);
    F.march = F.march.filter(w => !w.gone);
});
const near = () => { const me = herPos(); if (!me || F.busy || ctx.dialogOpen) return null; let b = null, bd = 2.1; for (const c of F.people) { const d = Math.hypot(me.x - c.x, me.z - c.z); if (d < bd) { bd = d; b = c; } } return b; };
const spot = { r: 2.1, first: true, short: "TALK", pos: () => near(), label: () => { const c = near(); return c ? `💬 ${c.W.name.toUpperCase()}` : null; }, act() { const c = near(); if (c) talk(c); } };
export async function talk(c) {
    if (F.busy || !c) return;
    F.busy = c.key; try { ctx.foot.clearSay(c.p.obj); } catch (e) { /* */ }
    c.said = 1;
    try { await c.act(c); } catch (e) { console.error("[evil] talk", e); } finally { F.busy = false; F.t = 0; }
}
const tell = (c, l) => say(c.W.name, l, { emoji: c.W.emoji, color: c.W.color, person: c.p });
const ask = (c, q, a) => choose(c.W.name, q, a, { emoji: c.W.emoji, color: c.W.color, person: c.p });

/** 🎩 which horrible idea? He asks (rule 13), says the price, says how it ends, and gives her the key to the shop he's standing at. */
async function gesheft(c) {
    const left = ORDER.filter(id => SWITCH[id] !== false && !S.runs[id]);
    if (!left.length) return tell(c, GESHEFT.none);
    await tell(c, running().length ? GESHEFT.running : S.name >= 2 ? GESHEFT.known : S.met ? GESHEFT.again : GESHEFT.hello);
    const first = !S.met; S.met = 1; save(); let page = 0;
    for (; ;) {
        // (three at a time: a thumb's worth)
        const many = left.length > 3, now = many ? [0, 1, 2].map(k => left[(page * 3 + k) % left.length]) : left, i = await ask(c, "So. Which one?", now.map(id => `${SCHEMES[id].emoji} ${SCHEMES[id].name}`).concat(many ? ["What else have you got?"] : [], "‹ I'm a good person"));
        if (many && i === 3) { page++; continue; }
        if (i < 0 || i >= now.length) return;
        const id = now[i], X = SCHEMES[id], n = TUNE.start[id];
        if (((S.kinds || {})[id] || 0) >= 1) await tell(c, fill(GESHEFT.hot, { name: X.name }));      // (the town's memory, said by the one man who keeps count)
        await tell(c, X.pitch);
        const j = await ask(c, `${n} coins for the key, and you never met me.`, [`Give me the key · ${n} 💰`, "‹ Tell me another one"]);
        if (j !== 0) continue;
        const f = fixed(id) || nextFront(), why = f ? ctx.evil.open(id, f.id) : "off";
        if (why === "coins") { await tell(c, fill(GESHEFT.poor, { n, have: fmt(wallet.coins) })); return; }
        if (why) return;
        H.toast(`−${n} 💰`, "red"); tone(520, 0.1, "triangle", 0.1); tone(330, 0.3, "triangle", 0.1, 0, 0.12);
        if (first) { await tell(c, GESHEFT.warn); await tell(c, GESHEFT.warn2); }
        await tell(c, GESHEFT.done);
        F.key = ""; F.t = 0; herSay(pick(HER.open), 3);
        return;
    }
}
/** Somebody who paid is standing there. */
async function visitor(id, v, c) {
    const r = S.runs[id], X = SCHEMES[id], n = TUNE.visit.refund; if (!r) return;
    if (v.talk) { await tell(c, v.open); return v.talk(id, c, { ask, tell }); }
    await tell(c, v.open);
    const keys = ["refund", "sorry", "blame", "sell"], i = await ask(c, "So? What are you going to do about it?", [`Here's your money back · ${n} 💰`, "I'm really sorry", { cure: "You're holding the bottle wrong", holes: "You should drive around", loans: "You should have read page nine", aunts: "You didn't believe hard enough", geese: "You didn't care enough", cells: "You were walking like you did it", balloons: "You should have ducked", potatoes: "You should have bought in the spring", retreat: "You're holding on too tight" }[id] || X.blame, { cure: "What you need is a cure for the cure", holes: "What you need is a spare spare", loans: "What you need is another loan", aunts: "What you need is my seminar", geese: "What you need is a plaque", cells: "What you need is a loyalty card", balloons: "What you need is a bigger one", potatoes: "What you need is a subscription", retreat: "What you need is a second retreat" }[id] || X.sell, "‹ One second"]);
    if (i < 0 || i > 3) return;
    const how = keys[i];
    if (how === "refund" && !wallet.spend(n)) { await tell(c, "With WHAT? Your pocket's as empty as the bottle. …Now I feel bad for YOU. That's the worst part."); return; }
    const cost = R.answer(r, how); if (cost < 0) { r.till -= cost; r.gross -= cost; } if (how === "refund") H.toast(`−${n} 💰`, "red");
    save(); log("answer", { id, how });
    try { if (how === "refund") ctx.react.did("evil:refund", { kind: 1, trusted: 1 }, ["gold"]); else if (how === "blame") ctx.react.did("evil:blame", { crooked: 1 }, ["gold"], "street"); } catch (e) { /* */ }
    await tell(c, X.again[how]);
}
/** 🔎 The one with the notebook. */
async function detective(id, c) {
    const r = S.runs[id], D = SCHEMES[id].detective; if (!r) return;
    if (!r.asks) { await tell(c, D.near[R.stage(r.heat) >= 3 ? 1 : 0]); return; }
    const cost = R.giftCost(r), a = D.a.map((l, i) => (i === 2 ? `${l} · ${cost} 💰` : l)), i = await ask(c, D.ask, a.concat("‹ Pretend to be on the phone"));
    if (i < 0 || i > 2) return;
    let line = D.r[i];
    if (i === 0) r.heat = Math.min(100, r.heat + TUNE.truth.deny);
    else if (i === 1) { r.heat = Math.max(0, r.heat + (r.told1 ? TUNE.truth.again : TUNE.truth.first)); if (r.told1) line = "You told me already. I found the box on the form."; r.told1 = 1; }      // (the truth works once: nobody has ever tried it)
    else { if (!wallet.spend(cost)) { await tell(c, "A basket of WHAT? That's an empty basket. I'll write down \"empty basket\"."); return; } H.toast(`−${cost} 💰`, "red"); if (!R.gift(r, roll())) line = D.bad; }
    r.asks = 0; save(); log("asked", { id, i, heat: r.heat });
    await tell(c, line);
}
/** 💼 Somebody bigger, and worse. */
async function offer(id, c) {
    const r = S.runs[id], n = r && r.bid; if (!r || !n) return;
    const i = await ask(c, fill(SCHEMES[id].ends.sold.ask, { n: fmt(n) }), [`Sell it to them · ${fmt(n)} 💰`, "It's not for sale. It's my baby", "‹ Let me think"]);
    if (i === 0) { ctx.evil.debug.end(id, "sold", { n }); await tell(c, "A pleasure. If anybody asks, we never met, and it was always ours."); }
    else if (i === 1) { r.visit = null; save(); await tell(c, "I respect that. I don't understand it. Here's my card. It's blank."); }
}

// ── 🎬 the end, when she's there ──
const CARRY = {
    cure: [["#7A5B3A", 0.55, 0.7], ["#8BA83A", 0.35, 0.5], ["#1F4D26", 1.2, 0.3], ["#B98B5A", 0.56, 0.32], ["#C9A646", 0.5, 0.5]],
    holes: [["#263238", 0.6, 0.25], ["#C2410C", 1.2, 0.3], ["#263238", 0.6, 0.25], ["#5A5048", 0.9, 0.5], ["#FF6D00", 0.3, 0.5]],
    cells: [["#CFD8DC", 1.2, 0.4], ["#263238", 1.2, 0.3], ["#78909C", 0.8, 0.9], ["#FFFFFF", 0.6, 0.25], ["#78909C", 0.8, 0.9]],
    balloons: [["#EF5350", 0.45, 0.5], ["#01579B", 1.2, 0.3], ["#42A5F5", 0.45, 0.5], ["#B98B5A", 0.7, 0.35], ["#FFCA28", 0.45, 0.5]],
    potatoes: [["#C8A46A", 0.8, 0.4], ["#4E342E", 1.2, 0.3], ["#BC9659", 0.8, 0.4], ["#D3B27C", 0.8, 0.4], ["#90A4AE", 0.5, 0.5]],
    retreat: [["#AED581", 0.7, 0.2], ["#4B5D3A", 1.2, 0.3], ["#FFCC80", 0.7, 0.2], ["#8D6E63", 0.5, 0.4], ["#CE93D8", 0.7, 0.2]],
    aunts: [["#F48FB1", 0.4, 0.3], ["#880E4F", 1.2, 0.3], ["#F8BBD0", 0.4, 0.3], ["#EC407A", 0.9, 0.5], ["#B0BEC5", 0.45, 0.8]],
    geese: [["#ECEFF1", 0.7, 0.6], ["#004D5A", 1.2, 0.3], ["#FFD54F", 0.4, 0.5], ["#ECEFF1", 1.0, 0.25], ["#00838F", 0.5, 0.6]],
    loans: [["#8D6E3C", 1.2, 0.5], ["#5B1A1A", 1.2, 0.3], ["#90A4AE", 0.5, 0.5], ["#5D4A3A", 0.9, 0.6], ["#FFE082", 0.35, 0.6]],
};
/** They carry the shop home, piece by piece: out of the door, along the avenue, one behind the other. */
export function carryOff(id) {
    const f = frontOf(id), X = SCHEMES[id]; if (!f || !f.door) return;
    X.visitors.slice(0, 5).forEach((v, i) => {
        if (!models[v.key]) return;
        const p = spawnPerson(v.key, { colors: v.colors }), [c, w, h] = (X.carry || CARRY[id])[i], k = new Kit(); k.box(w, h, 0.4, c, 0, 0, 0); k.box(w * 0.86, 0.05, 0.42, "#FFF8E1", 0, h * 0.22, 0);
        const o = k.build("Loot", { shadow: true }); o.position.set(0, 1.35 + h / 2 + 0.35, 0.12); p.obj.add(o); p.obj.visible = false; ctx.scene.add(p.obj);
        F.march.push({ p, t: -i * 1.5, f, i, gone: false });
    });
}
function marchTick(w, dt) {
    w.t += dt; if (w.t < 0) return;
    const f = w.f, s = 1.5 * w.t, out = Math.min(s, 2.2 + (w.i % 2) * 0.35), a = at(f, Math.max(0, s - out) * -1, out);
    const o = w.p.obj; o.visible = true; o.rotation.y = s > out ? Math.atan2(-f.ux, -f.uz) : Math.atan2(f.nx, f.nz); o.position.set(a.x, 0.02, a.z);
    w.p.over = { cheer: true }; w.p.update(dt, { walk: 1.5 });
    if (w.t > 24) { o.removeFromParent(); w.gone = true; }
}
/** From (d) toward her, up to 1.5 m short of her — or up to the last clear step before a parked car (she had her word standing in its hood). */
function clearTo(d, me, ux, uz, l) {
    const D = ctx.town && ctx.town.debug, T = D && D.S && D.S.T;
    let k = l;
    for (let q = l; q >= 1.5; q -= 0.2) {
        const x = me.x + ux * q, z = me.z + uz * q;
        if (q < l && T && T.near && T.near(x, z).some(c => !c.off && Math.hypot(c.x - x, c.z - z) < c.r + 0.4)) break;
        k = q;
    }
    return { x: me.x + ux * k, z: me.z + uz * k };
}
export async function finale(id, how) {
    const f = frontOf(id), X = SCHEMES[id]; if (!f || F.busy) { ctx.evil.debug.end(id, how); return; }
    F.busy = "finale"; F.finale = { id, how };
    const key = how === "raid" ? X.detective.key : "npcMan";
    try {
        await ensureModels([...new Set([key, "npcMan", "npcWoman"])]).catch(() => null);
        if (how === "mob") {
            carryOff(id); ctx.evil.debug.end(id, how, { near: true });
            herSay(pick(["They're taking the COUNTER? …That's fair. That's actually fair.", "Excuse me! That's my… no. It's yours. Go ahead."]), 4);
        } else {
            let d = F.people.find(p => p.key === `det:${id}`);
            const me = herPos(); if (!d && me && models[key]) { const p = spawnPerson(key, { colors: X.detective.colors }), q = at(f, 1.2, 2.2); p.obj.position.set(q.x, 0.02, q.z); ctx.scene.add(p.obj); d = { key: "det:" + id, W: X.detective, p, x: q.x, z: q.z, said: 1, act: () => null }; F.people.push(d); }
            // (she comes over: whatever this is, it isn't shouted across the sidewalk)
            if (d && me) { try { ctx.foot.clearSay(d.p.obj); } catch (e) { /* */ } d.said = 1; const dx = d.x - me.x, dz = d.z - me.z, l = Math.hypot(dx, dz) || 1; if (l > 1.7) { d.to = clearTo(d, me, dx / l, dz / l, l); for (let i = 0; i < 40 && d.to; i++) await new Promise(r => setTimeout(r, 90)); } }
            await say(X.detective.name, `Lulu? ${X.detective.name}. I'm done measuring.`, { emoji: X.detective.emoji, color: "#37474F", person: d && d.p });
            await say("", X.ends.raid.scene, { emoji: X.emoji, color: "#B71C1C" });
            ctx.evil.debug.end(id, how, { near: true });
            // (and a man on the beat, a little way off: she can still run)
            if (onFoot() && ctx.foot.startChase) { const q = at(f, 9, 2.4); ctx.foot.startChase({ x: q.x, z: q.z }, { charges: [CHARGE[id]] }); }
        }
    } catch (e) { console.error("[evil] finale", e); if (S.runs[id]) ctx.evil.debug.end(id, how); } finally { F.busy = false; F.finale = null; F.key = ""; F.t = 0; }
}

// ── the tick ──
const keyNow = () => (inTown() && SF() && list().length ? `${Math.round(PL.ORIGIN.x)}|` + ORDER.map(id => { const r = S.runs[id], a = S.after[id]; return r ? `${id}${r.front}${r.greed}${r.turn}${r.label ? r.label.n : 0}${r.shot == null ? "" : "p" + r.shot}` : a ? `${id}${a.front}${a.how}` : ""; }).join("|") : "");
function pins() {
    if (!ctx.pins || !ctx.pins.add || !inTown()) return;
    const put = (id, f, icon, name, sub, on_) => { if (!on_ || !f || !f.door) { try { ctx.pins.remove(id); } catch (e) { /* */ } return; } const l = toLocal(f.door.x, f.door.z, {}); ctx.pins.add({ id, town: TOWN, local: [Math.round(l.x), Math.round(l.z)], cat: "town", icon, name, sub }); };
    put("midwood:gesheft", nextFront(), "🎩", "Mr. Gesheft", "a man with a business idea", true);
    put("midwood:clinic", fixed("faces"), "🩺", "Dr. Lulu", "faces. nobody asks what she's a doctor of", !S.runs.faces);
    for (const id of ORDER) put("midwood:evil_" + id, frontOf(id), SCHEMES[id].emoji, SCHEMES[id].name, "yours. don't tell anybody", !!S.runs[id]);
}
hook("hud", dt => {
    try {
        ownHole(dt);
        if ((F.t -= dt) > 0) return; F.t = 0.5;
        if (ctx.state === "interior") return;      // (never while she stands in one of them)
        const key = live() ? keyNow() : "";
        if (key !== F.key) { F.key = key; if (key) { build(); pins(); } else drop(); }
        drawHoles();
        if (onFoot()) stand(); else dropPeople();
    } catch (e) { if (F.fail !== String(e)) { F.fail = String(e); console.error("[evil] front", e); } }
});
const clear = () => { dropPeople(); drop(); F.key = ""; if (F.holes) { disposeObj(F.holes); F.holes = null; } F.holesKey = ""; for (const w of F.march) w.p.obj.removeFromParent(); F.march = []; };
on("town:leave", clear); on("title", clear);
on("boot", () => { if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot(spot); });
ctx.evil.debug.front = { F, spot, near, talk, dist, finale, carryOff, nextFront, frontOf, cast, enter, stand, at, free, fixed };
