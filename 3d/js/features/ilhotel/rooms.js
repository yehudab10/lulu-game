// features/ilhotel/rooms.js — 🛎️ THE ROOMS (ci/ilhotel), code-built on the interiors engine (abroad/kit.js boxes baked into
// ONE vertex-coloured mesh a room + a few signs; people: the named ones as the engine's people — with idles —, the rest the
// terminal's instanced crowd). Which place a room is comes in its enter() options: { place } (stays.js › the place record).
//   ilLobby   a hotel's lobby — "grand" (the King Dovid: too much marble, columns, a painted ceiling, the pianist, the
//             desk with three clocks, the concierge, the forty-salad buffet, the lift; a doorman) or "tower" (white, breezy)
//   ilRoom    her room: the bed, the safe, a desk, the window (grand: onto the Old City walls) / the balcony door (tower: the
//             sea) — view.js builds what's outside it, the ✋ at the glass frames it
//   ilHostel  one room of bunks: Noam at the desk, the snorer, the guitar guy
//   ilCouch   Dodah Ruchie's salon: the couch, the table that's always set, Ruchie
import * as THREE from "three";
import { ctx, emit, on } from "../../core/ctx.js";
import { dissolve } from "../../core/transition.js";
import { defineInterior, pick } from "../interiors/engine.js";
import { Crowd, path } from "../airport/terminal-crowd.js";
import { models } from "../../models.js";
import { wallet } from "../../core/save.js";
import { kit as abroadKit } from "../abroad/kit.js";
import { signTex } from "./outside.js";
import { buildView, viewMix } from "./view.js";
import { buildBalcony } from "./balcony.js";
import { STYLE, LULU, BUFFET, BREAKFAST, CONCIERGE } from "./data.js";
import * as ST from "./stays.js";
/** The lobby's pianist, who gives her his bench. */
const PSAY = { yes: ["Please. My wrists have waited thirty years for somebody to ask.", "Sit, sit. I'll stand here and worry."], good: ["You want my job? I'm serious. Take my job.", "Where were you when I was looking for a teacher?"], bad: ["Thank you. Now everybody appreciates me.", "I'll… take it from here."] };
const rest = t => (ctx.il && ctx.il.restSay ? ctx.il.restSay(t) : t);          // ("It's Shabbos" on Yom Tov: jerusalem/clock.js)

export const RM = { room: null, log: [] };
const small = t => `<small>${t}</small>`;
const tier = () => (ctx.gfx && ctx.gfx.tier) || "medium";
const MODELS = ["airportTerminalProps", "npcMan", "npcWoman", "npcKid"];
const placeOf = rt => (rt.opts && rt.opts.place) || ST.PL_.byId["jerusalem:kingdovid"] || Object.values(ST.PL_.byId)[0];
/** abroad/kit.js's box kit, its box() here as box(w, h, d, x, y, z, colour, ry?) — the room code reads position first
 *  (a colour / material in the 4th place still works: the kit's own order). */
function kit(rt) {
    const K = abroadKit(rt), box = K.box;
    K.box = (w, h, d, a, b, c, e, ry = 0) => (typeof a === "string" || (a && a.isMaterial) ? box(w, h, d, a, b, c, e, ry) : box(w, h, d, e, a, b, c, ry));
    return K;
}

/** The shell: a floor, four walls (the back one may have a window hole), a ceiling, a cornice. */
function shell(B, { X0, X1, Z0, Z1, H, floor, wall, ceil, trim, hole = null, front = 0.35 }) {
    B.box(X1 - X0, 0.08, Z1 - Z0, floor, (X0 + X1) / 2, -0.04, (Z0 + Z1) / 2);
    if (hole) {
        const { x0, x1, y0, y1 } = hole;
        B.box(x0 - X0, H, 0.2, (X0 + x0) / 2, H / 2, Z0 - 0.1, wall);
        B.box(X1 - x1, H, 0.2, (x1 + X1) / 2, H / 2, Z0 - 0.1, wall);
        B.box(x1 - x0, y0, 0.2, (x0 + x1) / 2, y0 / 2, Z0 - 0.1, wall);
        B.box(x1 - x0, H - y1, 0.2, (x0 + x1) / 2, (H + y1) / 2, Z0 - 0.1, wall);
    } else B.box(X1 - X0, H, 0.2, (X0 + X1) / 2, H / 2, Z0 - 0.1, wall);
    B.box(0.2, H, Z1 - Z0, X0 - 0.1, H / 2, (Z0 + Z1) / 2, wall);
    B.box(0.2, H, Z1 - Z0, X1 + 0.1, H / 2, (Z0 + Z1) / 2, wall);
    B.box(X1 - X0, front, 0.2, (X0 + X1) / 2, front / 2, Z1 + 0.1, wall);                 // (a low front: the camera's side stays open)
    B.box(X1 - X0 + 0.4, 0.2, Z1 - Z0 + 0.4, (X0 + X1) / 2, H + 0.1, (Z0 + Z1) / 2, ceil);
    for (const [w, d, x, z] of [[X1 - X0, 0.22, (X0 + X1) / 2, Z0 + 0.11], [0.22, Z1 - Z0, X0 + 0.11, (Z0 + Z1) / 2], [0.22, Z1 - Z0, X1 - 0.11, (Z0 + Z1) / 2]]) {
        B.box(w, 0.24, d, x, H - 0.12, z, trim); B.box(w, 0.14, d, x, 0.07, z, trim);
    }
}
/** A sign plane (its own texture; Hebrew right-to-left). */
/** The picture over her bed: olive trees on the hills at evening | a sail on the sea. Painted, a few seconds of somebody's vacation. */
function painting(rt, w, h, x, y, z, hills, bare = false) {
    const c = document.createElement("canvas"), W = c.width = 460, H = c.height = 240, g = c.getContext("2d"), band = (y0, amp, col, f, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= W; i += 6) g.lineTo(i, y0 + Math.sin(i * f + ph) * amp + Math.sin(i * f * 2.7 + ph) * amp * 0.3); g.lineTo(W, H); g.fill(); };
    const sky = g.createLinearGradient(0, 0, 0, H * 0.7); (hills ? ["#7FA6C9", "#F3C78E", "#F8E3B4"] : ["#5DB7E8", "#BFE8F5", "#FFF3D6"]).forEach((q, i) => sky.addColorStop(i / 2, q)); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    if (!bare) { g.fillStyle = "#FFF2C4"; g.beginPath(); g.arc(W * 0.72, H * 0.36, 20, 0, 7); g.fill(); }
    if (hills) {
        band(118, 14, "#A9A6B8", 0.013, 1); band(146, 13, "#A3A06C", 0.017, 3); band(176, 10, "#8A8B4C", 0.014, 0.4); band(212, 6, "#C9A66B", 0.02, 2);
        g.fillStyle = "#EFE0C0"; g.fillRect(96, 116, 52, 34); g.fillStyle = "#D8C49C"; g.fillRect(148, 122, 26, 28); g.fillStyle = "#5B6F8F"; for (const q of [106, 128]) { g.fillRect(q, 126, 9, 13); } g.fillStyle = "#B4552F"; g.beginPath(); g.moveTo(90, 117); g.lineTo(122, 98); g.lineTo(154, 117); g.fill();
        for (const [q, r, k] of [[40, 186, 1], [214, 180, 0.8], [268, 196, 1.15], [340, 182, 0.85], [420, 200, 1.2]]) { g.strokeStyle = "#6B4E35"; g.lineWidth = 6 * k; g.beginPath(); g.moveTo(q, r + 26 * k); g.quadraticCurveTo(q - 7 * k, r + 10 * k, q + 2, r); g.stroke(); for (let i = 0; i < 9; i++) { g.fillStyle = ["#6F8052", "#8C9A68", "#5C6E47"][i % 3]; g.beginPath(); g.ellipse(q + Math.sin(i * 2.4) * 17 * k, r - 8 * k + Math.cos(i * 1.9) * 10 * k, 12 * k, 8 * k, 0, 0, 7); g.fill(); } }
    } else {
        g.fillStyle = "#2E8FBF"; g.fillRect(0, 128, W, H); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 3 ? "#5DB3D6" : "#BFE8F5"; g.lineWidth = 3; const q = (i * 83) % W, r = 138 + (i * 37) % 70; g.beginPath(); g.moveTo(q, r); g.quadraticCurveTo(q + 14, r - 5, q + 30, r); g.stroke(); }
        if (!bare) { g.fillStyle = "#FFFFFF"; g.beginPath(); g.moveTo(180, 60); g.lineTo(180, 142); g.lineTo(128, 142); g.fill(); g.fillStyle = "#FF8A65"; g.beginPath(); g.moveTo(188, 74); g.lineTo(188, 142); g.lineTo(222, 142); g.fill(); g.fillStyle = "#7A3E25"; g.beginPath(); g.moveTo(120, 148); g.lineTo(230, 148); g.lineTo(212, 166); g.lineTo(140, 166); g.fill(); band(218, 5, "#F2D7A0", 0.02, 1); }
    }
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }))); m.position.set(x, y, z); rt.add(m); return m;
}
/** The three clocks' faces over the desk, each at its own city's hour, its name right under it (they were three empty rings). */
function worldClocks(rt, names, x, z, bg, fg) {
    const c = document.createElement("canvas"), W = 7.4, H = 1.35, k = 128; c.width = W * k; c.height = H * k;
    const g = c.getContext("2d"), h0 = ST.ilHour(), off = { "NEW YORK": -7, "LONDON": -2, "PARIS": -1, "MIAMI": -7, "BROOKLYN": -7 };
    names.slice(0, 3).forEach((n, i) => {
        const cx = (W / 2 - 3 + i * 3) * k, cy = 0.46 * k, R = 0.38 * k, h = ((h0 + (off[n] || 0)) % 12 + 12) % 12, m = (h % 1) * 60;
        g.fillStyle = "#FFFDF5"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.strokeStyle = "#2B2B2B"; g.lineCap = "round";
        for (let q = 0; q < 12; q++) { const a = q * Math.PI / 6, r0 = R * (q % 3 ? 0.84 : 0.74); g.lineWidth = q % 3 ? 2 : 5; g.beginPath(); g.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0); g.lineTo(cx + Math.sin(a) * R * 0.92, cy - Math.cos(a) * R * 0.92); g.stroke(); }
        for (const [a, l, w] of [[h * Math.PI / 6, 0.48, 7], [m * Math.PI / 30, 0.74, 4]]) { g.lineWidth = w; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * R * l, cy - Math.cos(a) * R * l); g.stroke(); }
        g.fillStyle = bg; g.beginPath(); g.roundRect(cx - 1.05 * k, 0.98 * k, 2.1 * k, 0.33 * k, 8); g.fill(); g.fillStyle = fg; g.font = `800 ${0.21 * k}px Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(n, cx, 1.15 * k);
    });
    const t = rt.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(W, H)), rt.own(new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.4, roughness: 0.8 }))); m.position.set(x, 3.6 + 0.46 - H / 2, z); rt.add(m); return m;
}
function sign(rt, lines, x, y, z, w, h, opts = {}, ry = 0) {
    const tex = rt.own(signTex(lines, w, h, opts));
    const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(w, h)), rt.own(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: opts.glow || 0.2 })));
    m.position.set(x, y, z); m.rotation.y = ry; rt.add(m);
    return m;
}
function armchair(B, x, z, ry, c) {
    const dx = Math.sin(ry), dz = Math.cos(ry);
    B.box(0.85, 0.42, 0.8, x, 0.21, z, c, ry);
    B.box(0.85, 0.55, 0.18, x - dx * 0.34, 0.68, z - dz * 0.34, c, ry);
    for (const s of [-1, 1]) B.box(0.14, 0.22, 0.8, x + Math.cos(ry) * s * 0.38, 0.52, z - Math.sin(ry) * s * 0.38, c, ry);
}
function plant(B, x, z, s = 1) {
    B.cyl(0.32 * s, 0.6 * s, "#8D6E63", x, 0.3 * s, z, 10);
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; const f = B.box(0.9 * s, 0.04, 0.22 * s, x + Math.cos(a) * 0.34 * s, 1.15 * s, z - Math.sin(a) * 0.34 * s, k % 2 ? "#4E8A3A" : "#5E9E45", a); f.rotation.z = -0.5; }
    B.cyl(0.05, 0.7 * s, "#6D4C41", x, 0.85 * s, z, 6);
}
function lamp(rt, x, y, z, c = "#FFE3A8") {
    const m = new THREE.Mesh(rt.own(new THREE.SphereGeometry(0.2, 10, 8)), rt.own(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9 })));
    m.position.set(x, y, z); rt.add(m); return m;
}
/** The room's plaque + chip say which place this is (one def serves every hotel). */
function titled(rt, title, name, tag) { rt.def.title = title; rt.def.name = name; rt.def.tagline = tag || ""; try { const el = rt.chip && rt.chip.querySelector(".int-title"); if (el) el.textContent = title; } catch (e) { /* */ } }
const faceTo = (rt, rec) => { if (rec && rec.p) { rec.faceTo = rt.lulu.obj.position; } };
function note(ev, d = {}) { RM.log.push(Object.assign({ ev, t: Date.now() }, d)); if (RM.log.length > 40) RM.log.shift(); }

// ═══════════════════════ THE LOBBY ═══════════════════════
const LB = { X0: -11, X1: 11, Z0: -6, Z1: 5, H: 6.0 };
const DESK = { x: 0, z: -4.5 }, PLAN = { LIFT: { x: 8.2, z: -5.6 }, CONC: { x: 6.0, z: -1.2 }, BUF: { x: 10.1, z: 1.0 }, PIANO: { x: -7.6, z: -2.4 } };
/** Where things stand: the King Dovid as drawn; the tower by the sea the other way round (it was the same room in white). */
const planOf = P => { const m = P.style === "tower" ? -1 : 1, o = { m }; for (const k in PLAN) o[k] = { x: PLAN[k].x * m, z: PLAN[k].z }; return o; };
defineInterior({
    id: "ilLobby", name: "the hotel", short: "the hotel", emoji: "🛎️", title: "THE HOTEL", tagline: "",
    model: "homesKit", models: MODELS, music: "../story-relax.mp3", light: "indoor", sky: "#D8C9AE",
    ceil: LB.H, cam: { dist: 7.0, height: 4.4, lookY: 1.0, clampX: 7, open: { z1: 4 } }, walkSpeed: 3.4, noWalkOut: true,
    bounds: { x0: LB.X0 + 0.5, x1: LB.X1 - 0.5, z0: LB.Z0 + 0.5, z1: LB.Z1 - 0.4 },
    build: lobbyBuild, tick: crowdTick, dispose: crowdDispose,
});
function lobbyBuild(rt) {
    const P = placeOf(rt), d = rt.data, S = STYLE[P.style] || STYLE.grand, grand = P.style !== "tower", B = kit(rt), set = rt.set;
    d.P = P; RM.room = rt;
    const { m: M, LIFT, CONC, BUF, PIANO } = planOf(P);
    titled(rt, P.name.toUpperCase(), P.name, P.he);
    rt.root.visible = false;
    set.hemi.color.set(grand ? "#FFF1DA" : "#F2FAFF"); set.hemi.groundColor.set(grand ? "#8C7458" : "#B0BEC5"); set.hemi.intensity = 1.5; set.sun.intensity = grand ? 0.9 : 1.3;
    rt.pointLight("il1", grand ? "#FFDFA8" : "#FFFFFF", 4, 16, 1.4, true);
    rt.cols.length = 0;
    const { X0, X1, Z0, Z1, H } = LB;
    shell(B, { X0, X1, Z0, Z1, H, floor: grand ? "#EFE6D3" : "#F4F4EF", wall: grand ? S.stone[0] : "#FAFAF6", ceil: grand ? "#1F3B6B" : "#FFFFFF", trim: grand ? S.gold : "#CFD8DC" });
    // the floor: marble squares (grand: cream + green-black, the border in gold) / pale terrazzo (tower)
    for (let x = X0 + 0.6; x < X1; x += 1.2) for (let z = Z0 + 0.6; z < Z1; z += 1.2) if (((x - X0) / 1.2 + (z - Z0) / 1.2 | 0) % 2) B.box(1.18, 0.012, 1.18, x, 0.006, z, grand ? "#2F4A3A" : "#E3EEF2");
    B.box(2.4, 0.02, Z1 - Z0 - 1.2, 0, 0.012, (Z0 + Z1) / 2 + 0.6, grand ? "#8A1C25" : "#4FC3F7");                         // the runner
    for (const s of [-1, 1]) B.box(0.08, 0.025, Z1 - Z0 - 1.2, s * 1.2, 0.014, (Z0 + Z1) / 2 + 0.6, grand ? S.gold : "#0277BD");
    if (grand) {
        // the walls: a darker stone dado, a painted frieze (blue + gold bands under the cornice), pilasters
        B.box(X1 - X0, 1.3, 0.06, 0, 0.65, Z0 + 0.03, "#CDB48A");
        for (const x of [X0 + 0.03, X1 - 0.03]) B.box(0.06, 1.3, Z1 - Z0, x, 0.65, (Z0 + Z1) / 2, "#CDB48A");
        for (const [y, c] of [[H - 0.55, "#1F3B6B"], [H - 0.82, S.gold], [H - 1.0, "#7A1F25"]]) { B.box(X1 - X0, 0.2, 0.05, 0, y, Z0 + 0.04, c); B.box(0.05, 0.2, Z1 - Z0, X0 + 0.04, y, (Z0 + Z1) / 2, c); B.box(0.05, 0.2, Z1 - Z0, X1 - 0.04, y, (Z0 + Z1) / 2, c); }
        for (let x = X0 + 2.2; x < X1 - 1; x += 4.4) { if (Math.abs(x) < 3.5) continue;   // (none behind the desk: the sign + the clocks hang there)
            B.box(0.6, H - 1.2, 0.2, x, (H - 1.2) / 2, Z0 + 0.1, S.stone[2]); B.box(0.8, 0.3, 0.3, x, H - 1.3, Z0 + 0.15, S.gold); }
        // the painted ceiling: coffers in blue with gold frames
        for (let x = X0 + 2; x < X1 - 1; x += 4) for (let z = Z0 + 1.8; z < Z1 - 0.5; z += 3.6) { B.box(3.2, 0.06, 2.8, x, H - 0.03, z, S.gold); B.box(2.8, 0.08, 2.4, x, H - 0.05, z, "#2B4F86"); B.box(0.6, 0.1, 0.6, x, H - 0.08, z, "#C08A2A"); }
        // the columns: four, square, stone with gilded capitals and bases
        for (const x of [-4.4, 4.4]) for (const z of [-2.2, 1.8]) {
            B.box(0.8, H - 0.9, 0.8, x, (H - 0.9) / 2 + 0.3, z, S.stone[1]); B.box(1.1, 0.3, 1.1, x, 0.15, z, "#CDB48A");
            B.box(1.15, 0.45, 1.15, x, H - 0.55, z, S.gold); B.col("c" + x + z, x - 0.5, x + 0.5, z - 0.5, z + 0.5);
        }
        // chandeliers: a gilded ring + glowing bulbs
        // (two, either side of the runner — clear of the desk's sign + clocks — each on a thin chain from the ceiling)
        for (const x of [-2.6, 2.6]) { const z = -0.6; B.cyl(0.9, 0.12, S.gold, x, H - 1.5, z, 18); B.cyl(0.5, 0.1, S.gold, x, H - 1.8, z, 14); B.cyl(0.02, 1.45, "#8C6A2E", x, H - 0.72, z, 4); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; lamp(rt, x + Math.cos(a) * 0.9, H - 1.35, z + Math.sin(a) * 0.9, "#FFE7B0"); } }
    } else {
        // the tower: white walls, a wall of glass at the back onto the terrace, rattan + linen, ceiling fans
        B.box(X1 - X0 - 2, H - 1.6, 0.06, 0, (H - 1.6) / 2 + 0.6, Z0 + 0.05, "#BFE6F5");
        for (let x = X0 + 2; x < X1 - 1; x += 3) { if (Math.abs(x) < 3.5) continue;   // (no mullions behind the desk: they crossed the sign + the clocks)
            B.box(0.12, H - 1.6, 0.1, x, (H - 1.6) / 2 + 0.6, Z0 + 0.1, "#ECEFF1"); }
        // (the sea behind it: a sail on the open side, plain water between the desk and the elevator)
        painting(rt, 6.4, H - 1.8, 6.7, (H - 1.6) / 2 + 0.6, Z0 + 0.09, false); painting(rt, 3.5, H - 1.8, -5.2, (H - 1.6) / 2 + 0.6, Z0 + 0.09, false, true);
        for (const z of [-2.2, 1.8]) for (const x of [-5, 5]) { B.cyl(0.1, 0.5, "#B0BEC5", x, H - 0.3, z, 8); for (let k = 0; k < 4; k++) B.box(1.4, 0.03, 0.22, x, H - 0.55, z, "#ECEFF1", k * Math.PI / 4); }
    }
    // ── the front desk: a long counter, the key cubbies, the three clocks (JERUSALEM · NEW YORK · LONDON), the name ──
    B.box(6.0, 1.1, 0.8, DESK.x, 0.55, DESK.z, grand ? "#4A2C1A" : "#FFFFFF"); B.box(6.2, 0.07, 0.95, DESK.x, 1.13, DESK.z, grand ? "#E9DFCB" : "#90A4AE");
    if (grand) { for (const q of [-0.49, 0.49]) B.box(6.24, 0.09, 0.04, DESK.x, 1.13, DESK.z + q, S.gold); for (const q of [-3.11, 3.11]) B.box(0.04, 0.09, 1.0, DESK.x + q, 1.13, DESK.z, S.gold); }
    B.col("desk", DESK.x - 3.1, DESK.x + 3.1, DESK.z - 0.45, DESK.z + 0.45);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { B.box(0.42, 0.34, 0.12, DESK.x - 1.1 + i * 0.44, 1.6 + j * 0.37, Z0 + 0.12, grand ? "#6D4C41" : "#ECEFF1"); if ((i + j) % 3) B.box(0.06, 0.12, 0.04, DESK.x - 1.1 + i * 0.44, 1.55 + j * 0.37, Z0 + 0.2, S.gold); }
    ["JERUSALEM", "NEW YORK", "LONDON"].forEach((c, i) => { const x = DESK.x - 3 + i * 3; B.cyl(0.38, 0.06, "#FFFDF5", x, 3.6, Z0 + 0.12, 20).rotation.x = Math.PI / 2; B.cyl(0.43, 0.04, S.gold, x, 3.6, Z0 + 0.1, 20).rotation.x = Math.PI / 2; });
    worldClocks(rt, ((P.info && P.info.clocks) || "JERUSALEM   ·   NEW YORK   ·   LONDON").split("·").map(q => q.trim()), DESK.x, Z0 + 0.17, grand ? "#1F3B6B" : "#0277BD", grand ? "#E8C766" : "#FFFFFF");
    { const o = new THREE.Object3D(); o.name = "NoClock"; rt.set.add(o); }        // (three of them hang here already: alive's own went over the keys)
    sign(rt, [P.name.toUpperCase(), P.he], DESK.x, 4.6, Z0 + 0.14, 5.6, 1.0, { bg: grand ? "#1F3B6B" : "#FFFFFF", fg: [grand ? "#E8C766" : "#0277BD", grand ? "#F3E8D3" : "#455A64"], sizes: [1, 0.6], border: grand ? "#C9A227" : null, glow: 0.35 });
    // ── the lift: brass doors + the floor dial; the Shabbos lift's sign ──
    B.box(1.8, 2.6, 0.12, LIFT.x, 1.3, Z0 + 0.08, grand ? "#B08D3A" : "#B0BEC5"); B.box(0.04, 2.6, 0.14, LIFT.x, 1.3, Z0 + 0.1, "#5D4A1F");
    B.box(2.2, 0.3, 0.16, LIFT.x, 2.75, Z0 + 0.1, S.gold); B.cyl(0.25, 0.05, "#FFF8E1", LIFT.x, 3.1, Z0 + 0.12, 16).rotation.x = Math.PI / 2;
    d.liftSign = sign(rt, ["ELEVATOR · מעלית", "SHABBOS ELEVATOR · מעלית שבת"], LIFT.x, 3.6, Z0 + 0.15, 2.4, 0.6, { bg: "#FFFDF5", fg: ["#1F2D63", "#7A1F25"], font: 70, sizes: [0.8, 0.7] });
    // ── the concierge's stand ──
    B.box(1.4, 1.1, 0.7, CONC.x, 0.55, CONC.z, grand ? "#4A2C1A" : "#FFFFFF"); B.box(1.5, 0.06, 0.8, CONC.x, 1.12, CONC.z, S.gold);
    B.box(0.5, 0.02, 0.35, CONC.x - 0.2, 1.16, CONC.z, "#ECE2C6");
    sign(rt, ["CONCIERGE", "קונסיירז'"], CONC.x, 1.6, CONC.z + 0.37, 1.3, 0.38, { bg: "#FFFDF5", fg: ["#1F2D63", "#7A1F25"], font: 70 });
    B.col("conc", CONC.x - 0.75, CONC.x + 0.75, CONC.z - 0.4, CONC.z + 0.4);
    // ── the breakfast buffet along the right wall: white cloth, FORTY little bowls of salads, shakshuka pans, bread ──
    B.box(1.1, 0.9, 6.2, BUF.x, 0.45, BUF.z, "#FFFFFF"); B.box(1.2, 0.04, 6.3, BUF.x, 0.92, BUF.z, "#F5F5F5");
    B.col("buffet", BUF.x - 0.6, BUF.x + 0.6, BUF.z - 3.1, BUF.z + 3.1);
    const SAL = ["#8BC34A", "#E53935", "#FFB300", "#F4F1E8", "#6D4C41", "#FF7043", "#9CCC65", "#7E57C2", "#FFEE58", "#26A69A"];
    for (let i = 0; i < 40; i++) { const r = i % 2, z = BUF.z - 2.85 + (i >> 1) * 0.3; B.cyl(0.12, 0.08, "#FFFFFF", BUF.x - 0.2 + r * 0.38, 0.97, z, 10); B.cyl(0.1, 0.04, SAL[(i * 7) % SAL.length], BUF.x - 0.2 + r * 0.38, 1.01, z, 10); }
    for (const z of [BUF.z - 2.2, BUF.z + 2.2]) B.cyl(0.26, 0.06, "#37474F", BUF.x - 0.1, 0.97, z, 14);
    sign(rt, ["BREAKFAST · ארוחת בוקר", "6:30 – 10:30"], BUF.x - 0.62 * M, 1.95, BUF.z, 2.6, 0.62, { bg: "#FFFDF5", fg: ["#1F2D63", "#7A1F25"], font: 70 }, -Math.PI / 2 * M);
    // ── the piano lounge (left): a black grand piano on a rug, armchairs, palms ──
    B.box(4.8, 0.02, 4.2, -7.0 * M, 0.012, 0.2, grand ? "#7A1F25" : "#D7CCC8");
    B.box(1.5, 0.35, 2.0, PIANO.x, 0.95, PIANO.z, "#151515"); B.box(1.5, 0.05, 1.9, PIANO.x - 0.1, 1.45, PIANO.z - 0.1, "#151515").rotation.z = 0.5;
    for (const [lx, lz] of [[-0.6, -0.8], [0.6, -0.8], [0, 0.8]]) B.box(0.1, 0.8, 0.1, PIANO.x + lx, 0.4, PIANO.z + lz, "#151515");
    B.box(1.4, 0.06, 0.3, PIANO.x, 0.8, PIANO.z + 1.1, "#FFFFFF"); B.box(0.9, 0.45, 0.4, PIANO.x, 0.23, PIANO.z + 1.6, "#151515");
    B.col("piano", PIANO.x - 0.8, PIANO.x + 0.8, PIANO.z - 1.05, PIANO.z + 1.2);
    for (const [ax, z, ay] of [[-9.6, 0.4, Math.PI / 2], [-9.6, 1.6, Math.PI / 2], [-6.2, 1.9, Math.PI], [-4.8, 0.2, -Math.PI / 2]]) { const x = ax * M, ry = ay * M; armchair(B, x, z, ry, grand ? "#7A1F25" : "#D7CCC8"); B.col("ac" + x + z, x - 0.45, x + 0.45, z - 0.45, z + 0.45); }
    B.cyl(0.45, 0.5, grand ? "#4A2C1A" : "#ECEFF1", -7.5 * M, 0.25, 1.0, 14); B.col("tbl", -7.5 * M - 0.45, -7.5 * M + 0.45, 0.55, 1.45);
    for (const [x, z] of [[-10.3, -5.3], [-2.6, -5.3], [2.6, -5.3], [10.3, -5.3], [-10.3, 4.2], [10.3, 4.4]]) { plant(B, x, z, 1.2); B.col("pl" + x + z, x - 0.4, x + 0.4, z - 0.4, z + 0.4); }
    // ── the front: glass doors in a bronze frame (the revolving drum), the doorman's post ──
    B.box(3.0, 3.0, 0.14, 0, 1.5, Z1 + 0.05, "#8C6A2E"); B.box(2.6, 2.7, 0.16, 0, 1.4, Z1 + 0.05, "#3A4A55");
    sign(rt, ["YAFFO ST · רחוב יפו  →"], 0, 3.4, Z1 - 0.02, 2.6, 0.32, { bg: "#1F3B6B", fg: ["#E8C766"], font: 60 }, Math.PI);
    B.bake();
    // ── people: the named ones (the engine's: idles, ✋, bubbles) + the instanced guests ──
    const I = P.info || {}, nm = (k, def) => (I[k] && I[k].name) || def;
    d.desk = rt.person("desk", "npcMan", { x: DESK.x - 0.6, z: DESK.z - 0.75, ry: 0 }, { colors: (I.desk && I.desk.colors) || { Shirt: "#1F3B6B" }, name: nm("desk", "The front desk") });
    d.conc = rt.person("concierge", "npcWoman", { x: CONC.x, z: CONC.z - 0.75, ry: 0 }, { colors: (I.concierge && I.concierge.colors) || { Shirt: "#3E2723" }, name: nm("concierge", "The concierge") });
    d.door = rt.person("doorman", "npcMan", { x: -1.9, z: Z1 - 0.8, ry: Math.PI * 0.85 }, { colors: (I.doorman && I.doorman.colors) || { Shirt: "#8D1B1B" }, name: nm("doorman", "The doorman") });
    d.pianist = rt.person("pianist", "npcMan", { x: PIANO.x, z: PIANO.z + 1.55, ry: Math.PI }, { colors: (I.pianist && I.pianist.colors) || { Shirt: "#1B1B1B" }, name: nm("pianist", "The pianist"), pose: { sit: true } });
    const sh = ST.shabbosAt(P);
    const C = d.crowd = new Crowd(set, models.airportTerminalProps, { fullMax: tier() === "low" ? 8 : 14 });
    // guests in the armchairs, a tour group in matching hats by the columns, a couple walking a slow loop, a kid near the buffet
    C.add({ look: "woman", x: -9.6 * M, z: 0.4, ry: Math.PI / 2 * M, pose: { sit: true }, seed: 0.21 });
    C.add({ look: "man", x: -6.2 * M, z: 1.9, ry: Math.PI, pose: { sit: true, talk: true }, seed: 0.44 });
    C.add({ look: "man", x: -4.8 * M, z: 0.2, ry: -Math.PI / 2 * M, pose: { sit: true }, seed: 0.63 });
    for (let i = 0; i < 4; i++) C.add({ look: i % 2 ? "woman" : "man", x: (3.0 + (i % 2) * 0.7) * M, z: 0.4 + (i >> 1) * 0.8, ry: -Math.PI / 2 + i * 0.4, top: "#C62828", bag: i === 0, seed: 0.1 * i + 0.05 });
    C.add({ look: "woman", path: path([[-2.6, 2.6], [2.6, 2.6], [2.6, -0.6], [-2.6, -0.6]]), u: 0, speed: 0.55, seed: 0.77 });
    C.add({ look: "man", path: path([[-2.6, 2.6], [2.6, 2.6], [2.6, -0.6], [-2.6, -0.6]]), u: 0.9, speed: 0.55, seed: 0.81 });
    C.add({ look: "kid", x: 9.0 * M, z: 2.6, ry: Math.PI / 2 * M, seed: 0.35 });
    // 🕯️ Shabbos: the lobby full of families (the kids running laps, grandparents in every armchair, a stroller convoy)
    d.shabbos = sh;
    if (sh) {
        C.add({ look: "woman", x: -9.6 * M, z: 1.6, ry: Math.PI / 2 * M, pose: { sit: true }, seed: 0.12 });
        for (let i = 0; i < 6; i++) C.add({ look: "kid", path: path([[-3.4, 3.6], [3.4, 3.6], [3.4, -0.8], [-3.4, -0.8]]), u: i * 2.6, speed: 1.6, seed: 0.05 + i * 0.13 });
        for (let i = 0; i < 4; i++) C.add({ look: i % 2 ? "woman" : "man", x: -1.6 + i * 1.1, z: 3.9 - (i % 2) * 0.5, ry: Math.PI * (i % 2), pose: { talk: true }, seed: 0.5 + i * 0.1 });
    }
    // where she starts: in from the street, or out of the lift
    if (rt.opts.via === "lift") { rt.lulu.obj.position.set(LIFT.x, 0, LIFT.z + 1.2); rt.lulu.obj.rotation.y = 0; }
    else { rt.lulu.obj.position.set(0, 0, Z1 - 1.0); rt.lulu.obj.rotation.y = Math.PI; }
    // ── ✋ ──
    rt.hot({ id: "ilDesk", x: DESK.x, z: DESK.z + 1.0, r: 1.5, who: "desk", label: () => (ST.stayAt(P) ? `🛎️ Ask at the desk (room ${ST.stayAt(P).room})` : "🛎️ Ask at the front desk"), action: r => deskTalk(r, P) });
    rt.hot({ id: "ilLift", x: LIFT.x, z: LIFT.z + 0.9, r: 1.2, label: () => (ST.stayAt(P) ? (ST.shabbosAt(P) ? "🛗 Take the Shabbos elevator to your room" : "🛗 Go up to your room") : "🛗 Try the elevator (guests only)"), action: r => lift(r, P) });
    rt.hot({ id: "ilConcierge", x: CONC.x, z: CONC.z + 0.95, r: 1.2, who: "concierge", label: CONCIERGE.label, action: r => concierge(r, P) });
    rt.hot({ id: "ilBuffet", x: BUF.x - 1.2 * M, z: BUF.z, r: 1.6, label: BUFFET.label, action: r => buffet(r, P) });
    rt.hot({ id: "ilPiano", x: PIANO.x + 1.4 * M, z: PIANO.z + 2.4, r: 1.3, who: "pianist", label: "🎹 Listen to the piano", action: r => r.bubble(pick((I.lines && I.lines.piano) || ["He plays. Everybody hums. It's lovely."]), r.lulu.obj, 3) });
    // 🎹 …and he gives her the bench if she asks (features/piano): he stands beside it and worries
    const PN = ctx.piano && ctx.piano.add(rt, { id: "il", name: "The lobby's grand", seat: { x: PIANO.x, z: PIANO.z + 1.55, ry: Math.PI }, cols: ["piano"], rest: () => ST.shabbosAt(P),
        before(r) { const q = d.pianist, o = q.p.obj; r.bubble(pick(PSAY.yes), o, 3); q.pose = {}; q.collide = false; q.at0 = q.at0 || { x: o.position.x, z: o.position.z, ry: o.rotation.y }; o.position.set(PIANO.x - 1.3 * M, 0, PIANO.z + 0.2); o.rotation.y = 0.75 * M; },
        after(r, st, up) { const q = d.pianist, o = q.p.obj; if (!up) { if (st >= 0) r.wait(2.6).then(() => { if (!r.disposed) r.bubble(pick(st >= 2 ? PSAY.good : PSAY.bad), o, 3); }); return; } const a = q.at0; o.position.set(a.x, 0, a.z); o.rotation.y = a.ry; q.pose = { sit: true }; q.collide = true; } });
    if (PN) rt.hot({ id: "ilPlay", x: PIANO.x - 0.7 * M, z: PIANO.z + 2.3, r: 1.0, label: () => { PN.label(); return "🎹 Ask for a turn at the piano"; }, action: () => PN.open() });
    // (ci/il-office: Shimon of the King Dovid has a favor to ask, or owes her one — features/guys)
    rt.hot({ id: "ilDoorman", x: -1.2, z: Z1 - 0.9, r: 1.2, who: "doorman", label: () => `🚪 Go out to the street`, async action(r) {
        const G = P.id === "jerusalem:kingdovid" && ctx.guys && ctx.guys.biz ? ctx.guys : null, fav = G && G.biz("shimon"), hi = G ? G.greet("shimon") : "", o = { emoji: "🚪", color: "#8D1B1B", person: r.byId.doorman }; if (!fav && !hi) return r.leave();
        const i = await r.choose("Shimon (the doorman)", hi || "Going out, madam?", fav ? ["Go out", fav.label] : ["Go out"], o); if (r.disposed) return; if (fav && i === 1) { if (await fav.act({ say: r.say.bind(r), choose: r.choose.bind(r), o }) && !r.disposed) r.leave(); return; } if (i === 0) r.leave();
    } });
    rt.every(9, 16, r => { const L = (I.lines && I.lines.guests) || []; if (L.length && !r.busy) r.bubble(pick(L), r.lulu.obj, 3.2); }, { first: 7 });
    rt.every(14, 22, r => { const L = (I.lines && I.lines.doorman) || []; if (L.length && d.door) r.bubble(pick(L), d.door.p.obj, 3); }, { first: 4 });
    if (sh) rt.every(10, 16, r => r.bubble(rest(pick(["Shabbat shalom!", "Gut Shabbos!", "Kids — NOT in the elevator!", "Who took my seat? I was sitting here since 1987."])), r.lulu.obj, 2.6), { first: 3 });
    if (!rt.opts.via && !rt.used.arrive) { rt.used.arrive = true; const L = (I.lines && I.lines.arrive) || []; if (L.length) rt.wait(1.4).then(() => { if (!rt.disposed) rt.bubble(pick(L), rt.lulu.obj, 2.8); }); }
    note("lobby", { place: P.id, shabbos: sh });
    emit("ilhotel:lobby", { place: P.id, shabbos: sh });
}

/** Booked somewhere else in Israel tonight: one bed a night — but the way forward is right here (golden rule 13): cancel
 *  that one (no refund: the night's paid — or it was free) and carry on, or never mind. → true = she cancelled. */
export async function otherBed(rt, P, who, o, line = null, keep = "‹ Never mind") {
    const Q = ST.stayPlace(), cur = ST.stays.current(), name = (Q && Q.name) || "another place", paid = !!(cur && cur.paid > 0);
    const i = await rt.choose(who, line || `You're booked at ${name} tonight, motek. One bed a night — even in Israel.`,
        [`Cancel my bed at ${name} and stay here` + small(paid ? "no refund — that night's paid" : "it was free — nothing to refund"), keep], o);
    if (rt.disposed || i !== 0) return false;
    ST.endStay("switch"); note("switch", { from: Q ? Q.id : null, to: P.id });
    return true;
}
async function deskTalk(rt, P) {
    const I = P.info || {}, L = I.lines || {}, who = (I.desk && I.desk.name) || "The front desk", o = { emoji: "🛎️", person: rt.byId.desk };
    const s = ST.stayAt(P), other = ST.stays.current();
    faceTo(rt, rt.byId.desk);
    if (s) {
        const opts = ["Go up" + small(`${ST.shabbosAt(P) ? "the Shabbos elevator" : "the elevator"} to room ${s.room}`), s.late ? "Late checkout · you have it" + small("until 3 pm") : "Ask nicely for a late checkout" + small("until 3 pm instead of noon"), "Check out" + small("the room's gone; nothing back"), "Just say hi"];
        const i = await rt.choose(who, ST.shabbosAt(P) && L.shabbosBack ? rest(L.shabbosBack(s.room)) : L.back ? L.back(s.room) : `Room ${s.room}, welcome back.`, opts, o);
        if (i === 0) return ST.goUp(rt, P);
        if (i === 1) { const ok = ST.lateCheckout(); return rt.say(who, ok ? L.late || "Three o'clock. For you." : L.lateNo || "You have it already.", o); }
        if (i === 2) { ST.endStay("desk"); return rt.say(who, L.checkedOut || "Checked out. Come back!", o); }
        return rt.say(who, pick(L.desk || ["Welcome!"]), o);
    }
    if (ST.shabbosAt(P)) return rt.say(who, rest(L.shabbosNo || "It's Shabbos — no money at the desk until it's out."), o);
    if (other && !(await otherBed(rt, P, who, o))) return;
    const R = P.rooms, keys = Object.keys(R), up = upgradeOffer(P);
    const opts = keys.map(k => `Book ${R[k].name.replace(/^(A|The) /, q => q.toLowerCase())} · ${R[k].price}` + small(R[k].perks || (k === "suite" ? I.suiteSmall || "the longest Rested · everything a guest gets" : I.roomSmall || "sleep → 😴 Rested, jet lag gone · breakfast → 🍽️ Fed · your day starts here")));
    if (up && R.suite && R.room) opts.unshift(`The suite at the room's price · ${R.room.price}` + small(up.say || "someone put in a word"));
    opts.push("Maybe later");
    const i = await rt.choose(who, L.offer || "A room tonight?", opts, o);
    const k = up && R.suite && R.room ? i - 1 : i;
    if (rt.disposed || i < 0 || k >= keys.length) return;
    let r;
    if (up && R.suite && R.room && i === 0) { const off = ctx.connect && ctx.connect.take ? ctx.connect.take("ilLobby") : null; r = ST.book(P, "suite", { price: R.room.price, why: off ? "upgrade" : "desk" }); }
    else r = ST.book(P, keys[k]);
    if (!r.ok) {
        note("no", { place: P.id, why: r.why });
        if (r.why === "poor") { pingCheap(P); return stranded(rt, P, who, o, L.poor || "Ah — not tonight. There's a hostel, and family never charges."); }
        return rt.say(who, r.why === "shabbos" ? rest(L.shabbosNo || "Shabbos!") : "Hmm. Not tonight.", o);
    }
    rt.burst({ x: rt.lulu.obj.position.x, y: 1.4, z: rt.lulu.obj.position.z }, ["#C9A227", "#FFFDF5", "#1F3B6B"], 14, 2.0, 0.05);
    // (features/bank: a hotel's own card — the King Dovid's — pitched AFTER the booking, once a real day, only when she'd qualify)
    if (ctx.bank && ctx.bank.offerAt) { await ctx.bank.offerAt(P.id, { say: l => rt.say(who, l, o), choose: (q, o2) => rt.choose(who, q, o2, o) }); if (rt.disposed) return; }
    const j = await rt.choose(who, L.key ? L.key(r.stay.room, r.stay.suite) : `Room ${r.stay.room}. Here's your key.`, ["Go up" + small("the elevator, behind you"), "Later"], o);
    if (j === 0 && !rt.disposed) ST.goUp(rt, P);
}
/** The waiting word for this hotel (features/connect): the suite at the room's price. */
function upgradeOffer(P) { const o = ctx.connect && ctx.connect.offer; return o && o.where === "ilLobby" && o.kind === "open" && (!o.place || o.place === P.pid) ? o : null; }
/** Broke, and no bed in this town she can pay for (none free here — Tel Aviv has no Dodah): never stranded — the sherut to
 *  the city with a free bed (Ruchie's couch, Jerusalem) is offered right here (abroad's intercity: up to its fare, broke
 *  rides free). Else just the line. → true when she set off. */
async function stranded(rt, P, who, o, line) {
    const coins = wallet.coins | 0;
    const here = Object.values(ST.PL_.byId).filter(q => q.town === P.town && q.kind !== "hotel" && q.price <= coins);
    let free = null;
    if (!here.length && ctx.abroad && ctx.abroad.intercity && ctx.town && ctx.town.towns) {
        const reg = (ctx.town.towns[P.town] || {}).region;
        for (const def of Object.values(ctx.town.towns)) { if (!def || def.id === P.town || !reg || def.region !== reg) continue; const c = ST.placesOf(def).find(q => q.kind === "couch" && q.price === 0); if (c) { free = c; break; } }
    }
    if (!free) { await rt.say(who, line, o); return false; }
    const i = await rt.choose(who, line, [`🚐 The sherut to ${free.name} · ${(ctx.town.towns[free.town] || {}).name || free.town}` + small("a free bed there · the fare's what you have, up to 25 — broke rides free"), "Not now"], o);
    if (rt.disposed || i !== 0) return false;
    note("stranded", { from: P.id, to: free.id });
    rt.opts.exit = () => { if (!ctx.abroad.intercity(free.town)) toStreetNow(P); };
    rt.leave();
    return true;
}
const toStreetNow = P => ST.toStreet(P)();
/** Broke at the desk: the cheaper beds in this town light up on the 📱 Map (the hostel, the cousin's couch). */
function pingCheap(P) {
    try {
        const cheap = Object.values(ST.PL_.byId).filter(q => q.town === P.town && q.kind !== "hotel").sort((a, b) => a.price - b.price);
        const can = cheap.find(q => q.price <= (wallet.coins | 0)) || cheap.find(q => q.price === 0);
        if (can && ctx.pins && ctx.pins.ping && ctx.pins.get && ctx.pins.get("ilhotel:" + can.id)) ctx.pins.ping("ilhotel:" + can.id, { from: "ilhotel" });
    } catch (e) { /* */ }
}
async function lift(rt, P) {
    if (ST.stayAt(P)) return ST.goUp(rt, P);
    return rt.say((P.info.desk && P.info.desk.name) || "The front desk", "The elevator is for guests, motek — the desk can fix that.", { emoji: "🛗", person: rt.byId.desk });
}
async function concierge(rt, P) {
    const I = P.info || {}, who = (I.concierge && I.concierge.name) || "The concierge", o = { emoji: "🗺️", person: rt.byId.concierge };
    faceTo(rt, rt.byId.concierge);
    const i = await rt.choose(who, CONCIERGE.hello, CONCIERGE.opts, o);
    if (rt.disposed || i < 0 || i === 2) return;
    if (i === 1) {
        if (!ST.stayAt(P)) return rt.say(who, CONCIERGE.guestOnly, o);
        const ok = ST.lateCheckout();
        return rt.say(who, ok ? (I.lines && I.lines.late) || "Three o'clock." : (I.lines && I.lines.lateNo) || "You have it already.", o);
    }
    // a tip a day: a real place in this city, pinged on the 📱 Map
    const day = new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
    if (ST.SAVE.tips[P.id] === day) return rt.say(who, CONCIERGE.again, o);
    const t = tipFor(P);
    if (!t) return rt.say(who, "Walk. Look up. Eat something. That's Israel.", o);
    ST.SAVE.tips[P.id] = day;
    try { if (ctx.pins && ctx.pins.ping) ctx.pins.ping(t.pin, { from: "concierge" }); } catch (e) { /* */ }
    emit("ilhotel:tip", { place: P.id, pin: t.pin });
    note("tip", { pin: t.pin });
    return rt.say(who, t.line, o);
}
/** A tip for P's city: its own list (data.js), else a real pinned place in that town (from 📍 the pins registry). */
export function tipFor(P) {
    const has = id => !!(ctx.pins && ctx.pins.get && ctx.pins.get(id));
    const own = ((P.info && P.info.tips) || []).filter(t => has(t.pin) && !(t.pin === "jlm:tram" && ctx.il && ctx.il.shabbosIL && ctx.il.shabbosIL()));          // (the tram rests on Shabbos)
    if (own.length) return own[Math.floor(Math.random() * own.length)];
    const L = ctx.pins && ctx.pins.list ? ctx.pins.list().filter(p => p.town === P.town && !String(p.id).startsWith("ilhotel")) : [];
    if (!L.length) return null;
    const p = L[Math.floor(Math.random() * L.length)];
    return { pin: p.id, line: CONCIERGE.generic(p.name) };
}
async function buffet(rt, P) {
    const s = ST.stayAt(P);
    if (!s) return rt.bubble(BUFFET.guests, rt.lulu.obj, 2.8);
    if (s.breakfast) return rt.bubble(BUFFET.done, rt.lulu.obj, 2.6);
    const h = ST.ilHour(), open = h >= BREAKFAST.from && h < BREAKFAST.to;
    rt.busy = true;
    await rt.wait(0.6);
    ST.feed(P, "breakfast");
    const { BUF, m } = planOf(P); rt.burst({ x: BUF.x - 0.6 * m, y: 1.2, z: BUF.z }, ["#8BC34A", "#E53935", "#FFB300", "#FFFFFF"], 16, 1.8, 0.05);
    rt.busy = false;
    plateUp(rt, open);
    rt.bubble(open ? pick(BUFFET.open) : BUFFET.closed, rt.lulu.obj, 3.4);
}
/** 🍽️ What she took: a plate in front of her, piled up, and it goes down as she eats (open = the forty salads; else a rugelach or two). */
function plateUp(rt, open) {
    const d = rt.data, g = new THREE.Group(), add = (geo, c, x, y, z, sy = 1) => { const o = new THREE.Mesh(rt.own(geo), rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }))); o.position.set(x, y, z); o.scale.y = sy; g.add(o); return o; };
    if (d.plate) d.plate.g.removeFromParent();
    add(new THREE.CylinderGeometry(0.2, 0.14, 0.03, 20), "#FFFFFF", 0, 0, 0);
    const heap = open ? [["#8BC34A", -0.08, 0.05, 0.05, 0.075], ["#E53935", 0.08, 0.05, 0.05, 0.065], ["#FFF3E0", 0.0, 0.05, -0.08, 0.07], ["#7CB342", 0.09, 0.05, -0.06, 0.05], ["#8E24AA", -0.1, 0.05, -0.05, 0.05], ["#FFD54F", 0.0, 0.12, 0.0, 0.06], ["#C0CA33", 0.03, 0.17, 0.02, 0.045], ["#D84315", -0.01, 0.21, 0.0, 0.032]]
        : [["#8D5524", -0.05, 0.04, 0.02, 0.045], ["#8D5524", 0.06, 0.04, -0.02, 0.045]];
    const bits = heap.map(([c, x, y, z, rr]) => add(new THREE.SphereGeometry(rr, 9, 7), c, x, y, z, 0.8));
    g.name = "ILPlate"; rt.add(g);
    d.plate = { g, bits, t: 0, hand: { x: 0, y: 0, z: 0, w: 0, lean: 0 } };
}
const PLATE = 9;       // seconds from the first bite to an empty plate
function plateTick(rt, dt) {
    const p = rt.data.plate; if (!p) return;
    p.t += dt; const L = rt.lulu, o = L.obj, h = o.rotation.y, s = Math.sin(h), c = Math.cos(h), k = Math.min(1, p.t * 4);
    p.hand.w = k; p.hand.x = o.position.x + s * 0.36 - c * 0.2; p.hand.z = o.position.z + c * 0.36 + s * 0.2; p.hand.y = o.position.y + 1.0;
    if ("hand" in L && (L.hand == null || L.hand === p.hand)) L.hand = p.hand;
    p.g.position.set(o.position.x + s * 0.44 - c * 0.1, o.position.y + 1.04, o.position.z + c * 0.44 + s * 0.1); p.g.rotation.y = h; p.g.scale.setScalar(k);
    p.bits.forEach((b, i) => { b.visible = (p.bits.length - i) / p.bits.length > (p.t - 1.5) / PLATE; });
    if (p.t > PLATE + 1.5) { if (L.hand === p.hand) L.hand = null; p.g.removeFromParent(); rt.data.plate = null; }
}
function crowdTick(rt, dt) { const d = rt.data; plateTick(rt, dt); if (d.crowd) { d.crowd.update(dt, rt.set.camera); if (!rt.auto) d.crowd.push(rt.lulu.obj.position, 0.32); } if (d.view) viewTick(rt, dt); }
function crowdDispose(rt) { const d = rt.data; if (d.crowd) d.crowd.dispose(); if (RM.room === rt) RM.room = null; }

// ═══════════════════════ HER ROOM ═══════════════════════
// Two sizes from one def: the room, and the suite (bigger + richer: a four-poster, a sitting area, a chandelier, a wider
// window). Closed on all four sides with the camera INSIDE (nothing between the lens and the room); she starts mid-room
// facing THE window, so the first look is the bed on the left, the drapes framing the view ahead.
const RR = { X0: -4.6, X1: 4.6, Z0: -3.6, Z1: 4.4, H: 3.4, win: { x0: 0.9, x1: 3.3, y0: 0.5, y1: 2.85 } };
const RS = { X0: -6.2, X1: 6.2, Z0: -3.6, Z1: 5.6, H: 3.4, win: { x0: 0.2, x1: 4.6, y0: 0.45, y1: 3.0 } };
defineInterior({
    id: "ilRoom", name: "her room", short: "the room", emoji: "🛏️", title: "YOUR ROOM", tagline: "",
    model: "homesKit", models: MODELS, music: "../story-relax.mp3", light: "indoor", sky: "#CDBFA6",
    ceil: RR.H, cam: { dist: 4.6, height: 2.6, lookY: 1.1, clampX: 2.4 }, walkSpeed: 2.6, noWalkOut: true, sharedLife: false,
    bounds: { x0: RR.X0 + 0.4, x1: RR.X1 - 0.4, z0: RR.Z0 + 0.6, z1: RR.Z1 - 0.5 },
    build: roomBuild, tick: crowdTick, dispose: roomDispose,
});
function roomBuild(rt) {
    const P = placeOf(rt), d = rt.data, S = STYLE[P.style] || STYLE.grand, grand = P.style !== "tower", B = kit(rt), set = rt.set, s = ST.stayAt(P);
    const suite = !!(s && s.kind === "suite"), R = suite ? RS : RR, { X0, X1, Z0, Z1, H } = R, WIN = R.win;
    d.P = P; d.suite = suite; RM.room = rt;
    rt.bounds = { x0: X0 + 0.4, x1: X1 - 0.4, z0: Z0 + 0.6, z1: Z1 - 0.5 };
    titled(rt, s ? (suite ? "THE SUITE" : `ROOM ${s.room}`) : "YOUR ROOM", s ? (suite ? "The suite" : `Room ${s.room}`) : "Your room", P.name);
    rt.root.visible = false;
    rt.data.alive = { loops: [], auto: true };   // (no auto ceiling fan in the camera's face, no clock on the drapes: a grand room)
    set.hemi.color.set(grand ? "#FFF3E0" : "#F5FBFF"); set.hemi.groundColor.set("#9E8B72"); set.hemi.intensity = 1.45; set.sun.intensity = 0.85;
    rt.pointLight("ilr", "#FFE7C2", 3, 10, 1.4, true).position.set(0, R.H - 0.4, 0.5);
    rt.cols.length = 0;
    const C = grand
        ? { floor: "#6D4C41", board: "#5D4037", wall: "#EFE3CC", dado: "#D9C7A4", trim: "#C9A227", wood: "#4A2C1A", fab: "#7A1F25", drape: "#7A1F25", rug: "#8A1C25", rugB: "#C9A227", sheet: "#FFFDF7" }
        : { floor: "#E0D6C8", board: "#D7CCC8", wall: "#FAFAF6", dado: "#EEF2F3", trim: "#CFD8DC", wood: "#ECEFF1", fab: "#90A4AE", drape: "#F5F0E6", rug: "#B3E5FC", rugB: "#4FC3F7", sheet: "#FFFFFF" };
    // the shell: four full walls (the window in the back one), the ceiling, a cornice + skirting all round, a dado rail
    const { x0, x1, y0, y1 } = WIN, wx = (x0 + x1) / 2;
    B.box(X1 - X0, 0.08, Z1 - Z0, (X0 + X1) / 2, -0.04, (Z0 + Z1) / 2, C.floor);
    B.box(x0 - X0, H, 0.2, (X0 + x0) / 2, H / 2, Z0 - 0.1, C.wall); B.box(X1 - x1, H, 0.2, (x1 + X1) / 2, H / 2, Z0 - 0.1, C.wall);
    B.box(x1 - x0, y0, 0.2, wx, y0 / 2, Z0 - 0.1, C.wall); B.box(x1 - x0, H - y1, 0.2, wx, (H + y1) / 2, Z0 - 0.1, C.wall);
    for (const x of [X0 - 0.1, X1 + 0.1]) B.box(0.2, H, Z1 - Z0, x, H / 2, (Z0 + Z1) / 2, C.wall);
    B.box(X1 - X0, H, 0.2, (X0 + X1) / 2, H / 2, Z1 + 0.1, C.wall);
    B.box(X1 - X0, 0.2, Z1 - Z0, (X0 + X1) / 2, H + 0.1, (Z0 + Z1) / 2, "#FBF7EE");
    for (const [w, dd, x, z] of [[X1 - X0, 0.2, (X0 + X1) / 2, Z0 + 0.1], [X1 - X0, 0.2, (X0 + X1) / 2, Z1 - 0.1], [0.2, Z1 - Z0, X0 + 0.1, (Z0 + Z1) / 2], [0.2, Z1 - Z0, X1 - 0.1, (Z0 + Z1) / 2]]) {
        B.box(w, 0.22, dd, x, H - 0.11, z, C.trim); B.box(w, 0.14, dd, x, 0.07, z, C.trim);
        if (grand) B.box(w, 0.06, dd + 0.02, x, 0.95, z, C.dado);
    }
    for (let x = X0 + 0.3; x < X1; x += 0.6) B.box(0.02, 0.085, Z1 - Z0, x, -0.035, (Z0 + Z1) / 2, C.board);
    // the rug (bordered) under the bed's foot + the room's middle
    B.box(5.0, 0.02, 3.6, -0.3, 0.012, 0.5, C.rugB); B.box(4.7, 0.025, 3.3, -0.3, 0.016, 0.5, C.rug);
    if (suite) { B.box(3.6, 0.02, 3.0, 3.6, 0.012, 2.2, C.rugB); B.box(3.3, 0.025, 2.7, 3.6, 0.016, 2.2, "#1F3B6B"); }
    // THE WINDOW: a stone surround + sill, one big pane under a transom; heavy drapes from floor to pelmet with gold
    // tie-backs, a sheer between; outside, a Juliet rail low enough to stay out of the view (grand) / the balcony (tower)
    const st = grand ? "#E2CFA8" : "#ECEFF1";
    B.box(x1 - x0 + 0.36, 0.14, 0.42, wx, y0 - 0.07, Z0 + 0.1, st);
    for (const x of [x0 - 0.09, x1 + 0.09]) B.box(0.18, y1 - y0 + 0.2, 0.32, x, (y0 + y1) / 2, Z0 + 0.02, st);
    B.box(x1 - x0 + 0.36, 0.2, 0.32, wx, y1 + 0.1, Z0 + 0.02, st);
    if (grand) B.box(x1 - x0, 0.06, 0.08, wx, y1 - 0.45, Z0 - 0.04, "#5D4037");              // the transom (above the lens)
    const dw = suite ? 1.25 : 1.05;
    for (const sg of [-1, 1]) {
        const cx = sg < 0 ? x0 - dw / 2 + 0.25 : x1 + dw / 2 - 0.25;
        B.box(dw, H - 0.35, 0.18, cx, (H - 0.35) / 2, Z0 + 0.3, C.drape);
        for (let k = 0; k < 4; k++) B.box(0.05, H - 0.4, 0.06, cx - dw / 2 + 0.15 + k * (dw - 0.3) / 3, (H - 0.4) / 2, Z0 + 0.41, grand ? "#5E1219" : "#E8E0D0");   // the folds
        B.box(dw + 0.1, 0.12, 0.26, cx, 1.05, Z0 + 0.32, grand ? "#C9A227" : "#B0BEC5");      // the tie-back
    }
    B.box(x1 - x0 + dw * 2 + 0.2, 0.5, 0.3, wx, H - 0.45, Z0 + 0.32, C.drape); B.box(x1 - x0 + dw * 2 + 0.22, 0.07, 0.32, wx, H - 0.7, Z0 + 0.33, C.trim);   // the pelmet
    if (grand) { B.box(x1 - x0, 0.05, 0.05, wx, y0 + 0.55, Z0 - 0.4, "#3B3026"); for (let x = x0 + 0.1; x < x1; x += 0.25) B.box(0.03, 0.55, 0.03, x, y0 + 0.27, Z0 - 0.4, "#3B3026"); }
    else B.box(x1 - x0 + 2, 0.15, 1.6, wx, -0.08, Z0 - 0.9, "#ECEFF1");
    const glass = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(x1 - x0, y1 - y0)), rt.own(new THREE.MeshBasicMaterial({ color: "#DDEFFF", transparent: true, opacity: 0.08, depthWrite: false })));
    glass.position.set(wx, (y0 + y1) / 2, Z0 - 0.12); rt.add(glass);
    if (!grand) { const rail = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(x1 - x0 + 2, 1.0)), rt.own(new THREE.MeshBasicMaterial({ color: "#BFE3F0", transparent: true, opacity: 0.25, depthWrite: false }))); rail.position.set(wx, 0.5, Z0 - 1.65); rt.add(rail); }
    B.col("win", X0, X1, Z0 - 0.5, Z0 + 0.45);
    // THE BED, its headboard against the back wall beside THE window (so the first look holds both): a tall buttoned
    // headboard, a deep mattress, the white duvet folded back, four pillows, a throw at the foot; the suite's is a
    // four-poster with a canopy. bb() places a box in the bed's frame (l: from the headboard into the room, a: across).
    const BL = suite ? 2.5 : 2.3, BW = suite ? 2.3 : 2.0, bcx = suite ? -3.0 : -1.6, hz = Z0 + 0.12, HB = suite ? 2.0 : 1.7;
    const bb = (wl, h, dw, l, y, a, c) => B.box(dw, h, wl, bcx + a, y, hz + l, c);
    bb(0.2, HB, BW + 0.3, 0, HB / 2, 0, C.fab); bb(0.24, 0.12, BW + 0.42, 0, HB + 0.06, 0, C.trim);
    for (let k = 0; k < 5; k++) for (let j = 0; j < 2; j++) bb(0.06, 0.06, 0.04, 0.11, 0.95 + j * 0.42, -BW / 2 + 0.3 + k * (BW - 0.6) / 4, C.trim);
    bb(BL, 0.3, BW, BL / 2, 0.25, 0, C.wood);                                                 // the base
    bb(BL - 0.05, 0.28, BW - 0.06, BL / 2, 0.53, 0, C.sheet);                                // the mattress
    bb(BL - 0.75, 0.12, BW + 0.04, BL / 2 + 0.36, 0.72, 0, "#FFFFFF");                        // the duvet
    bb(0.28, 0.14, BW + 0.06, 0.92, 0.73, 0, "#F3EEE2");                                      // folded back
    bb(0.55, 0.14, BW + 0.08, BL - 0.35, 0.8, 0, grand ? "#C9A227" : "#4FC3F7");               // the throw
    for (const sg of [-1, 1]) { bb(0.42, 0.24, 0.8, 0.36, 0.83, sg * BW / 4.1, "#FFFFFF"); bb(0.3, 0.22, 0.56, 0.66, 0.81, sg * BW / 4.1, grand ? "#7A1F25" : "#B3E5FC"); }
    if (suite) {
        for (const l of [0.1, BL]) for (const sg of [-1, 1]) bb(0.12, 2.6, 0.12, l, 1.3, sg * (BW / 2 + 0.1), C.wood);
        bb(BL + 0.2, 0.16, BW + 0.4, BL / 2, 2.62, 0, C.wood);
        for (const sg of [-1, 1]) bb(BL + 0.3, 0.35, 0.06, BL / 2, 2.45, sg * (BW / 2 + 0.12), C.drape);
        bb(0.06, 0.35, BW + 0.3, BL + 0.02, 2.45, 0, C.drape);
    } else { B.box(1.3, 0.75, 0.05, bcx, 2.45, Z0 + 0.03, C.trim); painting(rt, 1.15, 0.6, bcx, 2.45, Z0 + 0.07, grand); }   // a painting over the bed (it was a plain square)
    B.col("bed", bcx - BW / 2 - 0.15, bcx + BW / 2 + 0.15, Z0, hz + BL + 0.1);
    // a wall clock on the left wall, hands on the world clock (features/alive: its own search for a free back wall finds
    // the window + the bed here, and the ceiling is too low for its fan — so the room was the one that never moved)
    if (ctx.alive && ctx.alive.loop) { try { ctx.alive.loop(rt, "clock", { x: X0 + 0.025, y: 2.35, z: (Z0 + Z1) / 2 + 0.6, ry: Math.PI / 2 }); } catch (e) { console.error("[ilhotel] clock", e); } }
    // bedside tables + lamps (warm shades that glow) + the bed's own warm light
    for (const sg of [-1, 1]) {
        const a = sg * (BW / 2 + 0.45), x = bcx + a, z = hz + 0.32;
        bb(0.5, 0.6, 0.55, 0.32, 0.3, a, C.wood); bb(0.53, 0.04, 0.58, 0.32, 0.62, a, C.trim);
        B.cyl(0.05, 0.4, "#C9A227", x, 0.84, z, 8);
        const sh = new THREE.Mesh(rt.own(new THREE.CylinderGeometry(0.15, 0.23, 0.28, 14, 1, true)), rt.own(new THREE.MeshStandardMaterial({ color: "#FFE9C4", emissive: "#FFC870", emissiveIntensity: 1.1, side: THREE.DoubleSide })));
        sh.position.set(x, 1.12, z); rt.add(sh);
        B.col("ns" + sg, x - 0.3, x + 0.3, Z0, z + 0.3);
    }
    rt.pointLight("ilbed", "#FFC98A", 2.2, 5.5, 1.3, true).position.set(bcx, 1.4, hz + 0.7);
    // the desk + chair + a mirror (right wall), the wardrobe with THE SAFE (left wall, front), a plant by the window
    B.box(0.6, 0.06, 1.4, X1 - 0.35, 0.76, 0.6, C.wood); for (const z of [0, 1.2]) B.box(0.5, 0.74, 0.05, X1 - 0.35, 0.37, z, C.wood);
    B.box(0.45, 0.45, 0.45, X1 - 0.9, 0.23, 0.6, C.fab); B.box(0.45, 0.5, 0.06, X1 - 1.12, 0.7, 0.6, C.fab, Math.PI / 2);
    B.box(0.06, 0.75, 0.55, X1 - 0.05, 1.5, 0.6, C.trim); B.box(0.07, 0.62, 0.44, X1 - 0.06, 1.5, 0.6, "#BFD3DB");
    B.col("deskR", X1 - 1.2, X1, -0.1, 1.3);
    const wz = Z1 - 1.3;
    B.box(0.6, 2.3, 1.5, X0 + 0.32, 1.15, wz, C.wood); B.box(0.02, 2.1, 0.02, X0 + 0.63, 1.15, wz, "#3B3026");
    B.box(0.36, 0.3, 0.36, X0 + 0.78, 0.3, wz + 0.45, "#424242"); B.box(0.04, 0.08, 0.04, X0 + 0.98, 0.36, wz + 0.45, "#C9A227");   // the safe (open: empty)
    B.col("ward", X0, X0 + 0.65, wz - 0.75, wz + 0.75);
    plant(B, X1 - 0.55, Z0 + 0.6, 0.9);
    // the suite: a sitting area (a sofa, two armchairs, a low table with a fruit bowl + flowers), a chandelier on a chain
    if (suite) {
        const sx = 3.4, sz = 2.6;
        B.box(2.3, 0.45, 0.85, sx, 0.23, sz + 1.0, C.fab); B.box(2.3, 0.6, 0.2, sx, 0.68, sz + 1.38, C.fab); for (const sg of [-1, 1]) B.box(0.2, 0.62, 0.85, sx + sg * 1.12, 0.45, sz + 1.0, C.fab);
        armchair(B, sx - 1.55, sz, Math.PI / 2, "#1F3B6B"); armchair(B, sx + 1.55, sz, -Math.PI / 2, "#1F3B6B");
        B.box(1.3, 0.06, 0.75, sx, 0.45, sz, C.wood); for (const [a, b] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) B.box(0.05, 0.42, 0.05, sx + a, 0.21, sz + b, C.wood);
        B.cyl(0.22, 0.1, "#C9A227", sx - 0.3, 0.53, sz, 12); for (const [a, b, c] of [[-0.38, 0, "#E53935"], [-0.25, 0.08, "#FDD835"], [-0.3, -0.08, "#7CB342"]]) B.cyl(0.07, 0.12, c, sx + a, 0.62, sz + b, 8);
        B.cyl(0.09, 0.32, "#ECEFF1", sx + 0.35, 0.64, sz, 10); for (let k = 0; k < 5; k++) B.cyl(0.07, 0.08, ["#F48FB1", "#FFFFFF", "#CE93D8"][k % 3], sx + 0.35 + Math.cos(k * 1.3) * 0.08, 0.86, sz + Math.sin(k * 1.3) * 0.08, 8);
        B.col("sofa", sx - 2.1, sx + 2.1, sz - 0.45, sz + 1.5);
        B.cyl(0.015, 0.9, "#8C6A2E", sx, H - 0.45, sz - 0.5, 4);                              // the chain
        B.cyl(0.42, 0.12, "#C9A227", sx, H - 0.95, sz - 0.5, 12); B.cyl(0.18, 0.3, "#C9A227", sx, H - 1.12, sz - 0.5, 10);
        for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; lamp(rt, sx + Math.cos(a) * 0.42, H - 0.82, sz - 0.5 + Math.sin(a) * 0.42, "#FFE3A8").scale.setScalar(0.32); }
        B.box(1.7, 1.1, 0.05, sx, 2.0, Z1 - 0.04, C.trim); B.box(1.55, 0.95, 0.06, sx, 2.0, Z1 - 0.05, "#5D7A9A");     // a big painting
    }
    B.box(1.0, 2.2, 0.08, 0.6, 1.1, Z1 - 0.02, "#4A2C1A"); B.box(0.06, 0.06, 0.1, 0.25, 1.05, Z1 - 0.07, "#C9A227");   // the door, behind her
    B.bake();
    // the view (view.js) beyond the glass
    d.view = buildView(rt, P.view === "sea" ? "sea" : "walls", Z0 - 0.12);
    rt.add(d.view.group);
    d.view.cam.pos.x += wx; d.view.cam.at.x += wx; if (d.view.cam.atUp && d.view.cam.atUp !== d.view.cam.at) d.view.cam.atUp.x += wx;   // (the window is right of centre)
    if (P.view === "sea") d.balcony = buildBalcony(rt, wx, Z0 - 0.12);
    viewTick(rt, 0, true);
    // where she starts: mid-room facing THE window (the camera behind her, inside the room) — or by the bed, in the morning
    const wake = !!rt.opts.wake;
    d.wakeAt = { x: bcx + BW / 2 + 0.55, z: hz + BL - 0.3, ry: Math.PI };
    if (wake) { d.morning = true; rt.lulu.obj.position.set(d.wakeAt.x, 0, d.wakeAt.z); rt.lulu.obj.rotation.y = d.wakeAt.ry; }
    else { rt.lulu.obj.position.set(suite ? -0.2 : 0.35, 0, Z0 + 3.4); rt.lulu.obj.rotation.y = Math.PI; }
    rt.hot({ id: "ilWindow", x: wx, z: Z0 + 0.95, r: 1.4, label: () => (rt.data.looking ? "Back inside" : P.view === "sea" ? "🌅 Step out on the balcony" : "🪟 Look at the walls"), action: r => lookOut(r, P) });
    rt.hot({ id: "ilBed", x: bcx, z: hz + BL + 0.45, r: 1.2, label: () => (!ST.stayAt(P) ? "🛏️ Look at the bed" : d.morning ? "🛏️ Make the bed (ha)" : "😴 Sleep till morning"), action: r => sleep(r, P) });
    rt.hot({ id: "ilSafe", x: X0 + 1.2, z: wz + 0.45, r: 0.9, label: "🔐 Try the room safe", action: r => r.bubble(pick(LULU.safe), r.lulu.obj, 3) });
    rt.hot({ id: "ilRoomDoor", x: 0.6, z: Z1 - 0.7, r: 1.0, label: () => (ST.shabbosAt(P) ? "🛗 Go down to the lobby (the Shabbos elevator)" : "🛗 Go down to the lobby"), action: r => r.leave() });
    rt.askLeave = async () => { rt.leave(); };
    if (wake) {
        rt.timers.push({ once: true, t: 1.0, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(lu(P, "morning")), rt.lulu.obj, 2.8); } });
        rt.timers.push({ once: true, t: 4.2, gate: false, fn: () => { if (!rt.disposed && P.kind === "hotel") rt.bubble(`Breakfast's downstairs till ${fmtH(BREAKFAST.to)}. ${BREAKFAST.salads} salads. FORTY.`, rt.lulu.obj, 3.2); } });
    }
    note("room", { place: P.id, wake, suite });
    emit("ilhotel:room", { place: P.id, wake, suite });
}
const fmtH = h => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
function viewTick(rt, dt, snap = false) {
    const d = rt.data, v = d.view;
    if (!v) return;
    d.nightT = (d.nightT || 0) - dt;
    if (snap || d.nightT <= 0) { d.nightT = 2; v.setPhase(d.morning ? "day" : ST.isNight() ? "night" : ST.isDusk() ? "dusk" : "day"); }
}
/** 🪟 The window shot: the lens AT the glass, looking out (any button / 6 s → back). */
const LOOK = { secs: 6, out: 14 };      // (out: on the balcony, till she's had enough of the sea)
function lookOut(rt, P) {
    const d = rt.data;
    if (d.looking) return;
    const B = d.balcony, o = rt.lulu.obj;
    d.looking = true; d.lookT = B ? LOOK.out : LOOK.secs;
    if (B) { d.inside = { x: o.position.x, z: o.position.z, ry: o.rotation.y }; }
    const cam = rt.set.camera, v = d.view;
    d.camWas = rt.updateCamera;
    rt.updateCamera = (dt, snap) => {
        d.lookT -= dt || 0;
        const up = cam.aspect < 1;
        if (B) {
            // (she stands at the rail, the lens a step behind her shoulder)
            const L = B.lens(cam.aspect); o.position.set(B.stand.x, 0, B.stand.z); o.rotation.y = Math.PI + 0.55; B.shade(v.phase); rt.vel.set(0, 0, 0);
            cam.position.set(...L.pos); cam.lookAt(...L.at); if (cam.fov !== L.fov) { cam.fov = L.fov; cam.updateProjectionMatrix(); }
            if (d.lookT <= 0 && !RM.hold) stopLook(rt);
            return;
        }
        cam.position.copy(v.cam.pos); cam.lookAt(up && v.cam.atUp ? v.cam.atUp : v.cam.at);   // (a phone held upright: a touch lower — less sky)
        const fov = up ? 58 : 52; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
        if (d.lookT <= 0 && !RM.hold) stopLook(rt);
    };
    rt.lulu.obj.visible = !!B; rt.busy = true; o.userData.view = "her";
    rt.updateCamera(0, true);
    const night = ST.isNight() && !d.morning;
    rt.bubble(P.view === "sea" ? pick(night ? LULU.seaNight : v.phase === "dusk" ? LULU.seaDusk : LULU.sea) : pick(night ? LULU.windowNight : LULU.window), rt.lulu.obj, 3.2);
    emit("ilhotel:view", { place: P.id, view: P.view, night });
    note("view", { view: P.view, night });
}
function stopLook(rt) {
    const d = rt.data;
    if (!d.looking) return;
    d.looking = false;
    rt.updateCamera = d.camWas || rt.updateCamera;
    const cam = rt.set.camera; if (cam.fov !== 55) { cam.fov = 55; cam.updateProjectionMatrix(); }
    delete rt.lulu.obj.userData.view;
    if (d.inside) { rt.lulu.obj.position.set(d.inside.x, 0, d.inside.z); rt.lulu.obj.rotation.y = d.inside.ry; d.inside = null; }
    rt.lulu.obj.visible = true; rt.busy = false;
    rt.updateCamera(0, true);
}
/** Her line for this place (its data.js entry's `lulu`, else the shared LULU — which is Jerusalem-flavoured). */
const lu = (P, k) => (P.info && P.info.lulu && P.info.lulu[k]) || LULU[k];
async function sleep(rt, P) {
    const d = rt.data, s = ST.stayAt(P);
    if (!s) return rt.bubble("Not my bed. Not tonight. Lovely bed though.", rt.lulu.obj, 2.4);
    if (d.morning) return rt.bubble("I'm up! Fully. Mostly.", rt.lulu.obj, 2.2);
    const kindL = s.kind === "bunk" ? lu(P, "bunkSleep") : s.kind === "couch" ? lu(P, "couchSleep") : lu(P, "sleep");
    rt.bubble(pick(kindL), rt.lulu.obj, 2.2);
    rt.busy = true;
    await rt.wait(1.4);
    if (rt.disposed) return;
    const spot = d.wakeAt || { x: 0, z: 0, ry: 0 };
    // (…and it IS morning: her own sky moves on. Online the sky is everybody's; the room keeps its morning until she goes out)
    try { if (ctx.atmos && ctx.atmos.sleepTill) ctx.atmos.sleepTill(7.6); } catch (e) { /* no sky */ }
    dissolve(() => { d.morning = true; rt.lulu.obj.position.set(spot.x, 0, spot.z); rt.lulu.obj.rotation.y = spot.ry; if (d.view) d.view.setNight(false); rt.updateCamera(0, true); }, { ms: 900 });
    if (!d.morning) d.morning = true;
    ST.slept(P);
    rt.busy = false;
    rt.timers.push({ once: true, t: 1.1, gate: false, fn: () => { if (!rt.disposed) rt.bubble(pick(lu(P, "morning")), rt.lulu.obj, 2.8); } });
    if (d.afterSleep) d.afterSleep(rt);
}
function roomDispose(rt) { stopLook(rt); crowdDispose(rt); }

// ═══════════════════════ THE HOSTEL ═══════════════════════
const HS = { X0: -5, X1: 5, Z0: -3.4, Z1: 3.4, H: 3.1 };
defineInterior({
    id: "ilHostel", name: "the hostel", short: "the hostel", emoji: "🛏️", title: "THE HOSTEL", tagline: "",
    model: "homesKit", models: MODELS, music: "../story-relax.mp3", light: "indoor", sky: "#C9B79A",
    ceil: HS.H, cam: { dist: 5.6, height: 3.2, lookY: 1.0, clampX: 3, open: { z1: 3 } }, walkSpeed: 2.8, noWalkOut: true,
    bounds: { x0: HS.X0 + 0.4, x1: HS.X1 - 0.4, z0: HS.Z0 + 0.4, z1: HS.Z1 - 0.4 },
    build: hostelBuild, tick: crowdTick, dispose: crowdDispose,
});
function bunk(B, x, z, ry, c) {
    const along = Math.abs(Math.sin(ry)) > 0.5;          // (along x when ry = ±π/2)
    const w = along ? 2.0 : 0.95, dd = along ? 0.95 : 2.0;
    for (const y of [0.35, 1.55]) { B.box(w, 0.14, dd, x, y, z, c); B.box(w - 0.1, 0.14, dd - 0.1, x, y + 0.14, z, "#ECEFF1"); }
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.box(0.07, 2.0, 0.07, x + sx * (w / 2 - 0.04), 1.0, z + sz * (dd / 2 - 0.04), c);
    B.box(along ? 0.05 : 0.05, 0.9, along ? 0.05 : 0.05, x + (along ? w / 2 - 0.2 : 0), 1.0, z + (along ? 0 : dd / 2 - 0.2), "#B0BEC5");
}
function hostelBuild(rt) {
    const P = placeOf(rt), d = rt.data, B = kit(rt), set = rt.set, I = P.info || {}, L = I.lines || {};
    d.P = P; RM.room = rt;
    titled(rt, P.name.toUpperCase(), P.name, P.he);
    rt.root.visible = false;
    set.hemi.color.set("#FFF4E0"); set.hemi.groundColor.set("#8D7B66"); set.hemi.intensity = 1.5;
    rt.pointLight("ilh", "#FFE0B0", 3, 10, 1.4, true);
    rt.cols.length = 0;
    const { X0, X1, Z0, Z1, H } = HS;
    shell(B, { X0, X1, Z0, Z1, H, floor: "#B0896A", wall: "#F2E7D3", ceil: "#FBF7EE", trim: "#6D4C41", hole: { x0: -1.0, x1: 1.0, y0: 1.2, y1: 2.6 } });
    B.box(2.2, 0.1, 0.3, 0, 1.15, Z0 + 0.1, "#6D4C41");
    const COLS = ["#1E88E5", "#E53935", "#43A047", "#FDD835", "#8E24AA"];
    d.bunks = [];
    [[-3.6, -2.2, Math.PI / 2], [3.6, -2.2, Math.PI / 2], [-4.3, 1.2, 0]].forEach(([x, z, ry], i) => { bunk(B, x, z, ry, COLS[i]); d.bunks.push({ x, z }); B.col("bunk" + i, x - (ry ? 1.05 : 0.5), x + (ry ? 1.05 : 0.5), z - (ry ? 0.5 : 1.05), z + (ry ? 0.5 : 1.05)); });
    // lockers, a common table with stools, string lights, a world map, backpacks everywhere, a pile of shoes
    for (let i = 0; i < 5; i++) { B.box(0.5, 1.8, 0.5, 1.4 + i * 0.52, 0.9, Z0 + 0.3, COLS[i % COLS.length]); B.box(0.06, 0.1, 0.02, 1.55 + i * 0.52, 1.1, Z0 + 0.56, "#ECEFF1"); }
    B.col("lockers", 1.1, 4.1, Z0, Z0 + 0.6);
    B.box(1.8, 0.06, 1.0, 1.4, 0.75, 1.2, "#8D6E63"); for (const [sx, sz] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) B.box(0.06, 0.75, 0.06, 1.4 + sx, 0.37, 1.2 + sz, "#5D4037");
    for (const [x, z] of [[0.3, 1.2], [2.5, 1.2], [1.4, 2.0]]) B.cyl(0.2, 0.45, "#455A64", x, 0.23, z, 10);
    B.col("table", 0.4, 2.4, 0.65, 1.75);
    B.box(0.18, 0.03, 0.22, 1.2, 0.79, 1.1, "#FFFFFF"); B.box(0.08, 0.2, 0.08, 1.7, 0.85, 1.3, "#2E7D32");   // a cucumber + a bottle of something green
    B.box(2.6, 1.4, 0.04, -1.8, 2.0, Z0 + 0.04, "#90CAF9"); B.box(2.3, 1.1, 0.05, -1.8, 2.0, Z0 + 0.05, "#A5D6A7");
    { const m = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(2.6, 1.4)), rt.own(new THREE.MeshBasicMaterial())); m.position.set(-1.8, 2.0, Z0 + 0.06); m.visible = false; m.userData.keepClear = true; rt.add(m); }      // (the map is baked into the room: this keeps the wall clock off it)
    for (let i = 0; i < 14; i++) lamp(rt, X0 + 0.4 + i * 0.7, H - 0.25 - Math.sin(i / 13 * Math.PI) * 0.35, Z1 - 0.6 - (i % 2) * 0.05, ["#FFE082", "#FF8A80", "#80D8FF", "#B9F6CA"][i % 4]).scale.setScalar(0.35);
    rt.add(new THREE.Mesh(rt.own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3, 4, 5, 6].map(k => new THREE.Vector3(X0 + 0.4 + k / 6 * 9.1, H - 0.19 - Math.sin(k / 6 * Math.PI) * 0.35, Z1 - 0.62))), 20, 0.01, 3)), rt.own(new THREE.MeshBasicMaterial({ color: "#37474F" }))));      // (the wire they hang on)
    for (let i = 0; i < 4; i++) B.box(0.4, 0.55, 0.28, -2.4 + i * 0.6, 0.28, 2.6, COLS[(i + 2) % COLS.length]);
    // the night desk by the door (front right): a counter, a bell, a sign with the rules
    B.box(1.6, 1.0, 0.6, 3.6, 0.5, 2.2, "#6D4C41"); B.box(1.7, 0.05, 0.7, 3.6, 1.02, 2.2, "#A1887F"); B.col("hdesk", 2.8, 4.4, 1.9, 2.5);
    sign(rt, ["RULES: 1. NO GUITARS AFTER 11", "2. SEE RULE 1  ·  יאללה"], 3.6, 2.3, Z1 - 0.06, 2.2, 0.5, { bg: "#FFF59D", fg: ["#D84315", "#1565C0"], font: 56 }, Math.PI);
    sign(rt, [P.name.toUpperCase(), P.he], -1.8, 2.9, Z0 + 0.12, 2.6, 0.38, { bg: "#FFF59D", fg: ["#D84315", "#1565C0"], font: 70 });
    B.bake();
    d.host = rt.person("host", "npcMan", { x: 3.6, z: 2.8, ry: Math.PI }, { colors: (I.host && I.host.colors) || { Shirt: "#2E7D32" }, name: (I.host && I.host.name) || "The night desk" });
    d.guitar = rt.person("guitar", "npcMan", { x: 0.3, z: 1.2, ry: Math.PI / 2 }, { colors: { Shirt: "#FF7043", Pants: "#37474F", Hair: "#8D6E63" }, name: (I.guitar && I.guitar.name) || "Guitar guy", pose: { sit: true } });
    // 🎸 …with an actual guitar, which he lends to anybody who asks (features/piano)
    if (ctx.piano) { const g = ctx.piano.guitar(rt, P.id === "telaviv:hostel" ? "#00897B" : "#E65100"); g.position.set(0.3, 0.62, 1.42); g.rotation.set(0.1, Math.PI / 2, -1.1, "YXZ");
        const X = ctx.piano.add(rt, { id: "ilg", kind: "guitar", name: "His guitar", stand: true, obj: g, seat: { x: -0.55, z: 0.1, ry: 0.35 }, cols: [], rest: () => ST.shabbosAt(P), before(r) { r.bubble("Careful, she's sensitive. The guitar, not me. Also me.", d.guitar.p.obj, 3); }, after(r, st, up) { if (!up && st >= 0) r.wait(2.6).then(() => { if (!r.disposed) r.bubble(st >= 2 ? "Wait. There are MORE than four chords?" : "Yeah. That's how I play it too.", d.guitar.p.obj, 3); }); } });
        if (X) rt.hot({ id: "ilGuitarPlay", x: -0.5, z: 1.0, r: 0.9, label: () => { X.label(); return "🎸 Ask to try his guitar"; }, action: () => X.open() }); }
    const C = d.crowd = new Crowd(set, models.airportTerminalProps, { fullMax: 6 });
    d.snorer = C.add({ id: "snorer", look: "man", x: 4.4, z: -2.2, y: 1.72, ry: Math.PI / 2, pose: { lie: true }, seed: 0.42, named: true });
    C.add({ look: "woman", x: 2.5, z: 1.2, ry: -Math.PI / 2, pose: { sit: true }, seed: 0.66 });
    C.add({ look: "woman", x: -1.0, z: 2.3, ry: Math.PI, bag: true, seed: 0.18 });
    rt.lulu.obj.position.set(2.0, 0, Z1 - 0.6); rt.lulu.obj.rotation.y = Math.PI;
    d.wakeAt = { x: -2.9, z: -1.2, ry: 0 };
    const mine = () => d.bunks[0];
    rt.hot({ id: "ilHostDesk", x: 3.6, z: 1.5, r: 1.2, who: "host", label: () => (ST.stayAt(P) ? `🛏️ Bunk ${ST.stayAt(P).room} · the desk` : `🛏️ Rent a bunk · ${P.price} 💰`), action: r => hostelDesk(r, P) });
    rt.hot({ id: "ilBunk", x: mine().x + 0.6, z: mine().z + 0.9, r: 1.0, label: () => (!ST.stayAt(P) ? "🛏️ Look at somebody's bunk" : d.morning ? "🛏️ Make your bunk (ha)" : "😴 Sleep (earplugs in)"), action: r => sleep(r, P) });
    rt.hot({ id: "ilGuitar", x: 0.3, z: 0.4, r: 1.0, who: "guitar", label: "🎸 Talk to the guitar guy", action: r => r.bubble(pick(L.guitar || ["♪"]), d.guitar.p.obj, 3) });
    rt.hot({ id: "ilHostelDoor", x: 2.0, z: Z1 - 0.3, r: 0.9, label: "🚪 Go out to the street", action: r => r.leave() });
    rt.every(6, 11, r => r.bubble(pick(L.snore || ["ZZZ"]), d.snorer.anchor, 2.2), { first: 3 });
    rt.every(12, 18, r => r.bubble(pick(L.guitar || ["♪"]), d.guitar.p.obj, 2.8), { first: 8 });
    note("hostel", { place: P.id });
    emit("ilhotel:hostel", { place: P.id });
}
async function hostelDesk(rt, P) {
    const I = P.info || {}, L = I.lines || {}, who = (I.host && I.host.name) || "The night desk", o = { emoji: "🛏️", person: rt.byId.host };
    faceTo(rt, rt.byId.host);
    const s = ST.stayAt(P);
    if (s) return rt.say(who, L.back || "Your bunk's still yours.", o);
    if (ST.shabbosAt(P)) return rt.say(who, rest(L.shabbosNo || "Shabbos — no money till it's out."), o);
    if (ST.stays.current() && !(await otherBed(rt, P, who, o, `You're booked at ${(ST.stayPlace() || {}).name || "another place"}. One bed a night!`))) return;
    const i = await rt.choose(who, typeof L.offer === "function" ? L.offer(P.price) : `A bunk? ${P.price}.`, [`A bunk · ${P.price}` + small("sleep → 😴 Rested (a bit), jet lag gone · your day starts here"), "Maybe later"], o);
    if (rt.disposed || i !== 0) return;
    const r = ST.book(P, "bunk");
    if (!r.ok) { note("no", { place: P.id, why: r.why }); if (r.why === "poor") { pingCheap(P); return stranded(rt, P, who, o, L.poor || "No coins, no bunk."); } return rt.say(who, "Hmm. Not tonight.", o); }
    return rt.say(who, L.key ? L.key(r.stay.room) : "Bunk's yours.", o);
}

// ═══════════════════════ DODAH RUCHIE'S ═══════════════════════
const RC = { X0: -4.6, X1: 4.6, Z0: -3.2, Z1: 3.2, H: 3.0 };
defineInterior({
    id: "ilCouch", name: "Dodah Ruchie's", short: "Ruchie's", emoji: "🛋️", title: "DODAH RUCHIE'S", tagline: "",
    model: "homesKit", models: MODELS, music: "../story-relax.mp3", light: "indoor", sky: "#C9B79A",
    ceil: RC.H, cam: { dist: 5.4, height: 3.1, lookY: 1.0, clampX: 3, open: { z1: 3 } }, walkSpeed: 2.6, noWalkOut: true, sharedLife: false,
    bounds: { x0: RC.X0 + 0.4, x1: RC.X1 - 0.4, z0: RC.Z0 + 0.4, z1: RC.Z1 - 0.4 },
    build: couchBuild, tick: crowdTick, dispose: crowdDispose,
});
function couchBuild(rt) {
    const P = placeOf(rt), d = rt.data, B = kit(rt), set = rt.set, I = P.info || {};
    d.P = P; RM.room = rt;
    titled(rt, P.name.toUpperCase(), P.name, P.he);
    rt.root.visible = false;
    set.hemi.color.set("#FFF1DC"); set.hemi.groundColor.set("#8D7B66"); set.hemi.intensity = 1.55;
    rt.pointLight("ilc", "#FFE0B0", 3, 10, 1.4, true);
    rt.cols.length = 0;
    const { X0, X1, Z0, Z1, H } = RC;
    shell(B, { X0, X1, Z0, Z1, H, floor: "#D7C4A3", wall: "#EADFC8", ceil: "#FBF7EE", trim: "#A1887F", hole: { x0: 0.6, x1: 2.6, y0: 1.0, y1: 2.4 } });
    for (let x = X0 + 0.5; x < X1; x += 1.0) for (let z = Z0 + 0.5; z < Z1; z += 1.0) if ((((x - X0) | 0) + ((z - Z0) | 0)) % 2) B.box(0.98, 0.012, 0.98, x, 0.006, z, "#C9B48F");
    // the couch (made up, a crocheted blanket), a coffee table with a candy dish, the dining table that's always set
    B.box(2.4, 0.45, 0.9, -2.4, 0.23, -2.4, "#7E57C2"); B.box(2.4, 0.6, 0.2, -2.4, 0.75, -2.85, "#6A1B9A"); for (const s2 of [-1, 1]) B.box(0.2, 0.3, 0.9, -2.4 + s2 * 1.15, 0.6, -2.4, "#6A1B9A");
    B.box(1.4, 0.06, 0.8, -2.6, 0.5, -2.3, "#FFFFFF"); for (let i = 0; i < 5; i++) B.box(0.22, 0.03, 0.22, -3.1 + i * 0.25, 0.54, -2.3 + (i % 2) * 0.2, ["#E53935", "#FDD835", "#43A047", "#1E88E5", "#FB8C00"][i]);
    B.box(0.5, 0.18, 0.35, -3.3, 0.58, -2.6, "#FFFFFF");
    B.col("couch", -3.65, -1.15, -3.0, -1.9);
    B.box(1.1, 0.4, 0.6, -2.4, 0.2, -1.2, "#8D6E63"); B.cyl(0.2, 0.06, "#B0BEC5", -2.4, 0.43, -1.2, 12); B.col("ct", -2.95, -1.85, -1.5, -0.9);
    B.box(2.2, 0.06, 1.2, 1.8, 0.76, 0.4, "#FFFFFF"); for (const [sx, sz] of [[-1, -0.5], [1, -0.5], [-1, 0.5], [1, 0.5]]) B.box(0.07, 0.74, 0.07, 1.8 + sx * 0.95, 0.37, 0.4 + sz, "#5D4037");
    const DISH = ["#8BC34A", "#E53935", "#FFB300", "#F4F1E8", "#FF7043", "#9CCC65", "#7E57C2", "#FFEE58"];
    for (let i = 0; i < 12; i++) { const x = 1.0 + (i % 4) * 0.5, z = 0.05 + (i >> 2) * 0.35; B.cyl(0.14, 0.06, "#FFFFFF", x, 0.82, z, 10); B.cyl(0.11, 0.04, DISH[i % DISH.length], x, 0.86, z, 10); }
    for (const [x, z] of [[1.0, -0.4], [2.6, -0.4], [1.0, 1.2], [2.6, 1.2]]) { B.box(0.45, 0.45, 0.45, x, 0.23, z, "#6D4C41"); B.box(0.45, 0.5, 0.06, x, 0.7, z + (z < 0.4 ? -0.2 : 0.2), "#6D4C41"); }
    B.col("dt", 0.6, 3.0, -0.3, 1.1);
    // the glass cabinet with the good dishes, family photos, a plant, a lamp with a fringe
    B.box(1.4, 2.0, 0.45, X1 - 0.3, 1.0, -1.8, "#5D4037"); B.box(1.2, 1.2, 0.05, X1 - 0.52, 1.35, -1.8, "#B3E5FC");
    for (let i = 0; i < 6; i++) B.cyl(0.12, 0.03, "#FFFFFF", X1 - 0.5, 0.95 + (i % 3) * 0.4, -2.2 + (i >> 1) * 0.3, 10);
    B.col("cab", X1 - 0.55, X1, -2.55, -1.05);
    for (let i = 0; i < 7; i++) { const x = -3.8 + i * 0.5, y = 1.7 + (i % 3) * 0.32; B.box(0.36, 0.28, 0.03, x, y, Z0 + 0.03, "#C9A227"); B.box(0.3, 0.22, 0.04, x, y, Z0 + 0.04, ["#A1887F", "#90A4AE", "#BCAAA4", "#B0BEC5"][i % 4]); }
    plant(B, X0 + 0.5, Z0 + 0.5, 0.9);
    B.cyl(0.05, 1.5, "#5D4037", -0.6, 0.75, -2.7, 8); B.cyl(0.35, 0.3, "#F8BBD0", -0.6, 1.6, -2.7, 12);
    // outside her window: Jerusalem's stone roofs with their solar tanks (a painted strip, unlit)
    const roofs = new THREE.Mesh(rt.own(new THREE.PlaneGeometry(2.2, 1.6)), rt.own(new THREE.MeshBasicMaterial({ map: rt.own(roofTex()) })));
    roofs.position.set(1.6, 1.7, Z0 - 0.15); rt.add(roofs);
    B.bake();
    d.aunt = rt.person("ruchie", "npcWoman", { x: 1.8, z: 1.6, ry: Math.PI }, { colors: (I.aunt && I.aunt.colors) || { Shirt: "#6A1B9A" }, name: (I.aunt && I.aunt.name) || "Family" });
    rt.lulu.obj.position.set(3.2, 0, Z1 - 0.7); rt.lulu.obj.rotation.y = Math.PI;
    d.wakeAt = { x: -2.4, z: -1.5, ry: 0 };
    d.afterSleep = r => { r.timers.push({ once: true, t: 3.4, gate: false, fn: () => { if (!r.disposed) { r.bubble((I.lines && I.lines.morning) || "Breakfast!", d.aunt.p.obj, 3.2); ST.feed(P, "fed"); } } }); };
    rt.hot({ id: "ilRuchie", x: 1.8, z: 2.2, r: 1.3, who: "ruchie", label: () => `💜 Talk to ${(I.aunt && I.aunt.name) || "Family"}`, action: r => ruchie(r, P) });
    rt.hot({ id: "ilCouchBed", x: -2.4, z: -1.6, r: 1.1, label: () => (!ST.stayAt(P) ? "🛋️ Look at the couch" : d.morning ? "🛋️ Fold the couch (sort of)" : "😴 Sleep on the couch"), action: r => (ST.stayAt(P) ? sleep(r, P) : ruchie(r, P)) });
    rt.hot({ id: "ilCouchDoor", x: 3.2, z: Z1 - 0.3, r: 0.9, label: "🚪 Go out to the street", action: r => r.leave() });
    if (!rt.opts.wake) rt.wait(1.2).then(() => { if (!rt.disposed) rt.bubble(ST.shabbosAt(P) && I.lines ? rest(I.lines.shabbos) : pick((I.lines && I.lines.hello) || ["Come in!"]), d.aunt.p.obj, 3); });
    else { d.morning = true; rt.lulu.obj.position.set(d.wakeAt.x, 0, d.wakeAt.z); rt.lulu.obj.rotation.y = 0; d.afterSleep(rt); }
    note("couch", { place: P.id });
    emit("ilhotel:couch", { place: P.id });
}
function roofTex() {
    const c = document.createElement("canvas"); c.width = 256; c.height = 186;
    const g = c.getContext("2d"), grd = g.createLinearGradient(0, 0, 0, 186);
    grd.addColorStop(0, "#9CC6E8"); grd.addColorStop(1, "#E8E0CC"); g.fillStyle = grd; g.fillRect(0, 0, 256, 186);
    const ST2 = ["#E2CFA8", "#D9C39A", "#E8D6B2", "#D3BC92"];
    for (let i = 0; i < 9; i++) { const x = i * 30 - 10, h = 50 + (i * 37 % 40); g.fillStyle = ST2[i % 4]; g.fillRect(x, 186 - h, 34, h); g.fillStyle = "#ECEFF1"; g.fillRect(x + 6, 186 - h - 10, 16, 10); g.fillStyle = "#455A64"; g.fillRect(x + 4, 186 - h - 4, 22, 3); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** More business with Dodah Ruchie (AGENTS rule 13: her ✋ asks what she came for — one menu): another feature pushes
 *  { offer(P) → bool, label(P) → option html, act(rt, who, o, P) → promise } onto ctx.ruchieBiz (features/jerusalem/list.js:
 *  her shuk list — through ctx, so neither feature imports the other). */
async function ruchie(rt, P) {
    const I = P.info || {}, L = I.lines || {}, who = (I.aunt && I.aunt.name) || "Family", o = { emoji: "💜", person: rt.byId.ruchie };
    faceTo(rt, rt.byId.ruchie);
    const s = ST.stayAt(P);
    const biz = (ctx.ruchieBiz || []).filter(b => { try { return b.offer(P); } catch (e) { return false; } });
    const more = async i => (rt.disposed || i < 0 || i >= biz.length ? false : (await biz[i].act(rt, who, o, P), true));
    if (!s) {
        if (ST.stays.current() && !(await otherBed(rt, P, who, o, `You have a bed at ${(ST.stayPlace() || {}).name || "a hotel"}? Fancy! One bed a night, though.`, "Just eat something"))) return eat(rt, P, who, o);
        const i = await rt.choose(who, L.offer || "Sleep here tonight!", ["Stay the night" + small("free · 😴 Rested · 🍽️ Fed whether you want it or not · your day starts here"), ...biz.map(b => b.label(P)), "Just visiting"], o);
        if (await more(i - 1)) return;
        if (rt.disposed || i !== 0) return eat(rt, P, who, o);
        const r = ST.book(P, "couch", { price: 0 });
        if (!r.ok) return rt.say(who, "Nu — next time!", o);
        return rt.say(who, L.sleep || "The couch is made up.", o);
    }
    if (biz.length) {
        const i = await rt.choose(who, rt.data.morning ? (L.morning || "Good morning!") : (L.back || "The couch missed you."), [...biz.map(b => b.label(P)), rt.data.morning ? "Breakfast" : "Just saying hi"], o);
        if (await more(i)) return;
        if (rt.disposed) return;
    } else if (!rt.data.morning) return rt.say(who, L.back || "The couch missed you.", o);
    if (!rt.data.morning) return;
    return eat(rt, P, who, o);
}
async function eat(rt, P, who, o) {
    const I = P.info || {}, L = I.lines || {};
    // fed whether she wants it or not: on her couch stay once (s.fed); a visitor gets a rugelach — a line, nothing more
    if (ST.feed(P, "fed")) return rt.say(who, L.fed || "You ate! Good.", o);
    return rt.say(who, L.already || "Eat something.", o);
}

/** Tests: the window view of the room she's in (view.js › viewMix through the window shot's lens). */
export function roomViewMix(cols, rows) {
    const rt = RM.room;
    if (!rt || !rt.data.view) return null;
    return viewMix(rt, rt.set.camera, cols, rows);
}
export { lookOut, stopLook };

// ── features/bank: the King Dovid's own card (a CARDS row through ctx.bank.addCard — the bank decides who qualifies) ──
on("boot", () => {
    try {
        if (!ctx.bank || !ctx.bank.addCard) return;
        ctx.bank.addCard({ id: "kingdovid", name: "King Dovid Royal-ish", issuer: "The King Dovid", at: ["jerusalem:kingdovid", "kingdovid"], color: "#1F3B6B", ink: "#E8C766", min: 680,
            needs: () => "", limit: s => Math.min(2500, Math.floor((500 + 5 * (s - 680)) / 50) * 50), annual: 60, rate: 0.04, late: 20, noFx: true,
            pts: () => 2, gives: "The King Dovid card, motek: two points a coin, no foreign fee anywhere, and the doorman salutes. He salutes everyone. But MORE." });
    } catch (e) { /* the bank isn't here */ }
});
