// features/ilstreet/stands.js — 🧆 the two stands on Yaffo, CODE-BUILT and merged (jerusalem/geo.js): SHMALAFEL (red, gold,
// loud, nothing straight) in front of its painted shop, THE OTHER (white, turquoise, a level on the shelf) in a kiosk of its
// own on the empty face across the tracks. Who's winning shows on them: flags, bulbs and a queue on one side; a cloth over
// the tubs, "2 FOR 1 (please)" and a cat on the other. The queue is the crowd's own people (jerusalem/people.js › addMore).
// A stand's frame: r = right as you look at it from the street, n = out of the shop, toward the street.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { solid } from "../jerusalem/index.js";
import { addMore } from "../jerusalem/people.js";
import { toWorld } from "../town/plan.js";
import { drawLines } from "../town/kit.js";
import { STANDS, TUBS, SWITCH, SAVTA, LEAD } from "./data.js";
import { SIGNS } from "./lines.js";

export const SD = { built: false, up: {}, down: {}, boards: {}, tex: [], lead: 0, own: { s: false, r: false }, shut: false, swapped: false, peace: false, mesh: [] };
/** Along the counter (r): the fryer, the six tubs, where she hands it over. */
export const AT = { fry: -1.62, tub: TUBS.map((_, i) => -0.98 + i * 0.43), give: 1.72, pitaN: 1.16, pitaY: 1.24, herN: 0.6, top: 0.98, front: 1.9 };
export const TUB_COLOR = { tahini: "#EADBB4", salad: "#D8453A", pickle: "#7E9B3A", cabbage: "#8E3A7C", harissa: "#B3200F", chips: "#F0BE45" };
/** Stand frame → the town's local metres. */
export const loc = (id, r, n) => { const S = STANDS[id]; return { x: S.x + r * S.rx + n * S.nx, z: S.z + r * S.rz + n * S.nz }; };
/** → world. */
export const wpos = (id, r, n, y = 0, out = new THREE.Vector3()) => { const l = loc(id, r, n), w = toWorld(l.x, l.z, {}); return out.set(w.x, y, w.z); };
/** The yaw (world) that faces out of the shop. */
export const outYaw = id => { const a = wpos(id, 0, 0), b = wpos(id, 0, 1); return Math.atan2(b.x - a.x, b.z - a.z); };

const LOOK = {
    s: { body: "#B71C1C", trim: "#F9B233", top: "#6D4C41", a: "#C62828", b: "#FFF3D6", post: "#7A3E1D" },
    o: { body: "#E91E63", trim: "#FFD54F", top: "#F7F7F2", a: "#EC407A", b: "#FFFFFF", post: "#8D6E63" },
    r: { body: "#EAF4F2", trim: "#1E8E8E", top: "#F7F7F2", a: "#1E8E8E", b: "#FFFFFF", post: "#B0BEC5" },
};
function build1(P, G, id) {
    const S = STANDS[id], K = LOOK[id], neat = id === "r";
    const b = (Q, wr, h, dn, r, y, n, c, o = {}) => { const l = loc(id, r, n); return Q.box(dn, h, wr, l.x, y, l.z, c, o); };
    const cy = (Q, r0, r1, h, r, y, n, c, seg = 10) => { const l = loc(id, r, n); return Q.cyl(r0, r1, h, l.x, y, l.z, c, seg); };
    const sp = (Q, rad, r, y, n, c, o) => { const l = loc(id, r, n); return Q.sphere(rad, l.x, y, l.z, c, o); };
    // the counter: a panelled front, the steel top, a kick rail
    b(P, 4.5, 0.9, 0.62, 0, 0.47, 1.55, K.body);
    for (let k = 0; k < 5; k++) b(P, 0.8, 0.62, 0.03, -1.76 + k * 0.88, 0.5, 1.875, k % 2 ? K.trim : K.b);
    b(P, 4.62, 0.06, 0.76, 0, 0.95, 1.55, "#C9CED1"); b(P, 4.5, 0.08, 0.05, 0, 0.07, 1.9, "#3A3A3A");
    for (const s of [-1, 1]) b(P, 0.1, 0.9, 1.2, s * 2.2, 0.47, 0.7 - (s > 0 ? 0.25 : 0), K.body);
    // the fryer: a dark pot of oil with balls in it, its hood
    cy(P, 0.33, 0.29, 0.2, AT.fry, 1.06, 1.5, "#37474F", 14); cy(P, 0.29, 0.29, 0.02, AT.fry, 1.155, 1.5, "#C98A1E", 14);
    for (let k = 0; k < 7; k++) sp(P, 0.07, AT.fry + Math.sin(k * 2.4) * 0.17, 1.18, 1.5 + Math.cos(k * 2.4) * 0.17, k % 2 ? "#A8651F" : "#8F5418", { seg: 6 });
    // the six tubs in their steel frame, heaped, a spoon in each
    b(P, 2.72, 0.1, 0.42, 0.095, 1.0, 1.62, "#9AA3A8");
    TUBS.forEach((t, i) => {
        const r = AT.tub[i], c = TUB_COLOR[t];
        b(P, 0.37, 0.12, 0.36, r, 1.05, 1.62, "#E4E8EA"); b(P, 0.32, 0.05, 0.31, r, 1.105, 1.62, c);
        if (t === "chips") for (let k = 0; k < 6; k++) b(P, 0.05, 0.2, 0.05, r - 0.1 + (k % 3) * 0.1, 1.17, 1.56 + (k > 2 ? 0.12 : 0), k % 2 ? "#F5CB5C" : "#E2A93B", { rz: 0.3 - k * 0.1 });
        else if (t === "salad") for (let k = 0; k < 8; k++) b(P, 0.07, 0.07, 0.07, r - 0.1 + (k % 4) * 0.07, 1.15 + (k % 3) * 0.015, 1.54 + (k % 2) * 0.13, k % 3 ? "#D8453A" : "#5E9E45", { ry: k });
        else if (t === "pickle") for (let k = 0; k < 5; k++) { const l = loc(id, r - 0.1 + k * 0.05, 1.6 + (k % 2) * 0.08); P.cyl(0.035, 0.035, 0.2, l.x, 1.15, l.z, k % 2 ? "#6E8B2F" : "#8DAA45", 6, { rx: 1.3, ry: k }); }
        else sp(P, 0.15, r, 1.1, 1.62, c, { sy: 0.45, seg: 8 });
        if (t !== "chips") b(P, 0.025, 0.22, 0.025, r + 0.11, 1.22, 1.5, "#B0B7BB", { rx: 0.35 });
    });
    // the end where she hands it over: napkins, a tip glass, the stack of pitas behind
    b(P, 0.22, 0.1, 0.16, 2.02, 1.03, 1.4, "#FFFFFF"); cy(P, 0.07, 0.06, 0.18, 2.05, 1.07, 1.72, "#BFE3EA", 8);
    for (let k = 0; k < 6; k++) cy(P, 0.17, 0.17, 0.035, -1.05, 1.0 + k * 0.037, 1.32, k % 2 ? "#E3C48F" : "#D9B57A", 12);
    // posts, the striped awning (it slopes to the street), a beam for the board
    for (const s of [-1, 1]) { b(P, 0.09, 2.95, 0.09, s * 2.24, 1.47, 1.98, K.post); }
    const n0 = neat ? -0.1 : 0.1;
    for (let k = 0; k < 10; k++) {
        const c = k % 2 ? K.a : K.b, l = loc(id, -2.16 + k * 0.48, (n0 + 2.5) / 2), g = new THREE.BoxGeometry(Math.hypot(2.5 - n0, 0.42), 0.05, 0.48);
        g.rotateZ(STANDS[id].nx * -0.17); g.translate(l.x, 2.9, l.z); P.add(g, c);
        b(P, 0.48, 0.22, 0.03, -2.16 + k * 0.48, 2.6, 2.48, c);
    }
    b(P, 4.6, 0.09, 0.09, 0, 2.86, 1.98, K.post);
    b(P, 4.36, 0.86, 0.07, 0, 3.32, 2.12, neat ? "#1E8E8E" : id === "o" ? "#AD1457" : "#7A1212");
    if (neat) {
        // his kiosk: three walls, a flat roof, shelves with every jar the same distance from the next
        b(P, 4.9, 2.95, 0.14, 0, 1.47, -2.1, "#F2F6F4"); for (const s of [-1, 1]) b(P, 0.14, 2.95, 2.3, s * 2.4, 1.47, -1.0, "#E3ECEA");
        b(P, 5.3, 0.16, 2.7, 0, 3.03, -1.0, "#D5DEDC"); b(P, 4.9, 0.03, 3.4, 0, 0.05, -0.4, "#CFD8D6");
        for (const y of [1.35, 1.85, 2.35]) { b(P, 3.6, 0.05, 0.3, 0, y, -1.9, "#B7C7C4"); for (let k = 0; k < 9; k++) cy(P, 0.09, 0.09, 0.26, -1.6 + k * 0.4, y + 0.16, -1.9, ["#8DAA45", "#EADBB4", "#D8453A"][(k + Math.round(y * 2)) % 3], 8); }
        b(P, 0.7, 0.9, 0.5, 1.6, 0.48, -1.75, "#90A4AE"); b(P, 0.34, 0.05, 0.3, 1.6, 1.0, -1.75, "#37474F"); b(P, 0.26, 0.2, 0.05, 1.6, 1.1, -1.88, "#ECEFF1");       // (the scale: he weighs the parsley)
        solid(loc(id, 0, -1.4).x, loc(id, 0, -1.4).z, 1.5, "wall"); for (const s of [-1, 1]) for (const n of [-1.8, -0.6]) solid(loc(id, s * 2.3, n).x, loc(id, s * 2.3, n).z, 0.4, "wall");
    } else if (id === "s") {
        // his: crates, a gas bottle, a giant falafel on the roof beam that was somebody's nephew's art project
        for (const [r, y, n, c] of [[-2.75, 0.2, 0.7, "#8D5B2E"], [-2.72, 0.58, 0.72, "#A5692F"], [-2.8, 0.2, 1.25, "#7B4A22"]]) { b(P, 0.55, 0.36, 0.45, r, y, n, c, { ry: r * 3 }); }
        cy(P, 0.17, 0.17, 0.6, 2.62, 0.32, 0.45, "#3E6E8C", 10); cy(P, 0.06, 0.09, 0.12, 2.62, 0.67, 0.45, "#263238", 8);
        sp(P, 0.46, 1.75, 4.05, 2.0, "#A8651F", { seg: 9 }); for (let k = 0; k < 10; k++) sp(P, 0.09, 1.75 + Math.sin(k * 2.1) * 0.4, 4.05 + Math.cos(k * 1.3) * 0.33, 2.0 + Math.cos(k * 2.1) * 0.4, k % 2 ? "#8F5418" : "#C07A2A", { seg: 5 });
        solid(loc(id, -2.75, 0.9).x, loc(id, -2.75, 0.9).z, 0.5, "wall");
    }
    if (id === "o") SD.oldCols = [];
    for (const r of [-1.9, -0.95, 0, 0.95, 1.9]) { const c = solid(loc(id, r, 1.5).x, loc(id, r, 1.5).z, 0.48, "table"); if (id === "o" && c) { c.r0 = c.r; SD.oldCols.push(c); } }
}
/** Winning: two strings of flags to the posts, bulbs, a second heap. Losing: a cloth, a card, a cat asleep on the counter. */
function dress(U, D, id) {
    const K = LOOK[id];
    for (let k = 0; k < 13; k++) {
        const r = -2.2 + k * 0.367, sag = 0.16 * (1 - ((k - 6) / 6) ** 2), l = loc(id, r, 2.56), g = new THREE.ConeGeometry(0.11, 0.24, 3); g.rotateX(Math.PI); g.translate(l.x, 2.42 - sag, l.z);
        U.add(g, [K.a, "#F9B233", "#FFFFFF", "#4FA3B8"][k % 4]);
        U.sphere(0.05, l.x, 2.56 - sag, l.z, "#FFE9A8", { look: "glow", seg: 5 });
    }
    const t = loc(id, 1.35, 1.36); U.cyl(0.26, 0.2, 0.1, t.x, 1.03, t.z, "#C9CED1", 12); for (let k = 0; k < 9; k++) U.sphere(0.075, t.x + Math.sin(k * 2.4) * 0.12, 1.1 + (k > 5 ? 0.08 : 0), t.z + Math.cos(k * 2.4) * 0.12, k % 2 ? "#A8651F" : "#8F5418", { seg: 6 });
    // the cat: a loaf, two ears, a tail that hangs over the edge
    const c = loc(id, 1.3, 1.42), S = STANDS[id];
    D.sphere(0.16, c.x, 1.08, c.z, "#D98E3F", { sy: 0.7, seg: 8 }); D.sphere(0.09, c.x + S.rx * 0.18, 1.14, c.z + S.rz * 0.18, "#E09A4C", { seg: 7 });
    for (const s of [-1, 1]) D.cone(0.03, 0.06, c.x + S.rx * 0.2 + S.nx * s * 0.045, 1.24, c.z + S.rz * 0.2 + S.nz * s * 0.045, "#C77E32", 4);
    const e = loc(id, 1.16, 1.86); D.box(0.04, 0.3, 0.04, e.x, 0.9, e.z, "#D98E3F");
}

const FONT = "Fredoka, Arial, sans-serif";
function texOf(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; SD.tex.push(t); return t;
}
/** A stand's name board: his hand-painted red and gold, or black on white with a ruler under it. */
function boardTex(kind) {
    const L = SIGNS[kind];
    return texOf(1024, 196, (g, w, h) => {
        const loud = kind === "s" || kind === "both", pink = kind.startsWith("own");
        g.fillStyle = pink ? "#E91E63" : loud ? "#B71C1C" : "#FFFFFF"; g.fillRect(0, 0, w, h);
        g.strokeStyle = loud ? "#F9B233" : pink ? "#FFFFFF" : "#1E8E8E"; g.lineWidth = loud ? 12 : 5; g.strokeRect(9, 9, w - 18, h - 18);
        if (loud) { g.save(); g.translate(w / 2, h / 2); g.rotate(-0.008); g.translate(-w / 2, -h / 2); }
        drawLines(g, L, w, h, loud ? ["#FFE082", "#FFFFFF"] : pink ? ["#FFFFFF", "#FFE0EC"] : ["#12605F", "#37474F"], L.length > 2 ? [h * 0.3, h * 0.34, h * 0.16] : [h * 0.34, h * 0.38]);
        if (loud) g.restore();
    });
}
function plane(group, id, tex, w, h, r, y, n, tilt = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.12 }));
    const l = loc(id, r, n); m.position.set(l.x, y, l.z); m.rotation.set(0, Math.atan2(STANDS[id].nx, STANDS[id].nz), tilt, "YXZ"); m.name = "IlFalafel_board"; group.add(m); SD.mesh.push(m); return m;
}

// ── the queues: the crowd's own people (drawn only when they're there) ──
const queue = id => id === "o" ? (SD.old ? 3 : 0) : Math.max(0, Math.min(5, Math.round(2 + (id === "s" ? 1 : -1) * SD.lead * 0.62 + (SD.peace ? 2 : 0))));
export const queueOf = queue;
addMore((add, R) => {
    if (!SWITCH.falafel) return;
    for (const id of ["s", "r", "o"]) for (let i = 0; i < 5; i++) {
        const l = loc(id, 3.55 + i * 0.82, 2.1 + (i % 2) * 0.22), S = STANDS[id];
        add(l.x, l.z, Math.atan2(-S.rx - S.nx * 0.25, -S.rz - S.nz * 0.25), { show: () => !SD.shut && queue(id) > i + (SD.busy === id ? 1 : 0), look: i === 3 ? "kid" : undefined, chat: i % 2 === 1, lines: SIGNS.queue[id] || SIGNS.queue.s });
    }
});

export function buildStands(group) {
    if (!SWITCH.falafel) return {};
    const P = new Parts(), G = new Parts();
    SD.boards = {}; SD.mesh = []; SD.up = {}; SD.down = {};
    for (const id of ["s", "r"]) build1(P, G, id);
    // 🪑 their mother's chair on Agrippas, and over it the shutter of the OLD stand: ABUTBUL & SONS, painted out by nobody
    const c = SAVTA; P.box(0.46, 0.06, 0.46, c.x, 0.45, c.z, "#6D4C41"); P.box(0.06, 0.5, 0.46, c.x - 0.22, 0.72, c.z, "#6D4C41"); for (const a of [-0.19, 0.19]) for (const b of [-0.19, 0.19]) P.box(0.05, 0.45, 0.05, c.x + a, 0.22, c.z + b, "#4E342E");
    P.box(0.5, 0.5, 0.5, c.x + 0.05, 0.25, c.z + 0.75, "#8D6E63"); P.cyl(0.09, 0.07, 0.12, c.x + 0.05, 0.57, c.z + 0.75, "#E8F5E9", 8);
    P.box(0.08, 2.3, 3.4, c.x - 2.72, 1.15, STANDS.o.z, "#8A9499"); for (let y = 0.15; y < 2.2; y += 0.16) P.box(0.1, 0.03, 3.4, c.x - 2.7, y, STANDS.o.z, "#6E787D");
    P.box(0.12, 0.72, 3.7, c.x - 2.7, 2.72, STANDS.o.z, "#7A5A3A"); P.box(0.14, 0.1, 3.7, c.x - 2.68, 2.32, STANDS.o.z, "#5D4037");
    solid(c.x, c.z, 0.4, "table"); solid(c.x + 0.05, c.z + 0.75, 0.35, "table");
    const O = new Parts(); build1(O, O, "o");
    const M = mats(), meshes = P.build(group, M, { cell: 60 });
    SD.oldM = O.build(group, M); SD.oldM.push(plane(group, "o", boardTex("own"), 4.2, 0.74, 0, 3.32, 2.17));
    for (const m of meshes) m.name = "IlFalafel_" + m.name;
    for (const id of ["s", "r"]) {
        const U = new Parts(), D = new Parts(); dress(U, D, id);
        SD.up[id] = U.build(group, M); SD.down[id] = D.build(group, M);
        SD.boards[id] = plane(group, id, boardTex(id), 4.2, 0.74, 0, 3.32, 2.17, id === "s" ? -0.012 : 0);
        const card = plane(group, id, texOf(384, 224, (g, w, h) => { g.fillStyle = "#FFF9C4"; g.fillRect(0, 0, w, h); drawLines(g, SIGNS.sale[id], w, h, ["#C62828", "#37474F"], [h * 0.36, h * 0.2]); }), 0.62, 0.36, -0.2, 1.36, 1.86, id === "s" ? 0.07 : 0);
        SD.down[id].push(card);
        const menu = plane(group, id, texOf(384, 512, (g, w, h) => {
            g.fillStyle = id === "s" ? "#2B2320" : "#FFFFFF"; g.fillRect(0, 0, w, h); g.fillStyle = id === "s" ? "#FFE082" : "#12605F"; g.textAlign = "center"; g.textBaseline = "middle";
            SIGNS.menu[id].forEach((t, i) => { g.save(); g.translate(w / 2, h * (i + 0.7) / (SIGNS.menu[id].length + 0.4)); if (id === "s") g.rotate(Math.sin(i * 3) * 0.05); g.font = `${i ? 600 : 700} ${i ? 34 : 50}px ${FONT}`; g.fillText(t, 0, 0, w - 36); g.restore(); });
        }), 0.78, 1.04, -1.86, 1.95, 2.06, id === "s" ? 0.04 : 0);
        void menu;
    }
    const old = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.66), new THREE.MeshStandardMaterial({ map: texOf(1024, 196, (g, w, h) => { g.fillStyle = "#8A6A45"; g.fillRect(0, 0, w, h); g.globalAlpha = 0.8; drawLines(g, SIGNS.old, w, h, ["#F3E3C2", "#E7D3AC"], [h * 0.34, h * 0.32]); }), roughness: 0.95 }));
    old.position.set(c.x - 2.62, 2.72, STANDS.o.z); old.rotation.y = Math.PI / 2; group.add(old); SD.mesh.push(old);
    SD.built = true; paint();
    return { meshes, tick() { const nt = (ctx.atmos && +ctx.atmos.night) || 0; for (const id of ["s", "r"]) if (SD.boards[id]) SD.boards[id].material.emissiveIntensity = 0.12 + nt * (SD.shut ? 0.05 : 0.55); },
        dispose() { for (const t of SD.tex) t.dispose(); for (const m of SD.mesh) m.material.dispose(); SD.tex = []; SD.mesh = []; SD.boards = {}; SD.built = false; } };
}
/** Show what's true: SD.lead, swapped signs, peace, whose stand it is. */
export function paint() {
    if (!SD.built) return;
    for (const m of SD.oldM) m.visible = !!SD.old; for (const c of SD.oldCols || []) c.r = SD.old ? c.r0 : 0.001;
    for (const id of ["s", "r"]) {
        const ahead = (id === "s" ? 1 : -1) * SD.lead, up = SD.peace || ahead > LEAD.max * 0.2, down = !SD.peace && ahead < -LEAD.max * 0.35;
        for (const m of SD.up[id]) m.visible = up && !SD.shut; for (const m of SD.down[id]) m.visible = down;
        const kind = SD.own[id] ? "own" : SD.peace ? (id === "s" ? "both" : "both2") : SD.swapped ? (id === "s" ? "r" : "s") : id, B = SD.boards[id];
        if (B && B.userData.kind !== kind) { const t = boardTex(kind); B.material.map = t; B.material.emissiveMap = t; B.material.needsUpdate = true; B.userData.kind = kind; }
    }
}
