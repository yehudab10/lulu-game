// features/feds/stateline.js — 🪧 THE STATE LINE: two on the lap (data.js › LINES), each once, the same for everybody. A gantry with a board each way,
// a stripe across the asphalt that goes on over the grass, and two old men with a checkers table ON it, one in each state.
// One group near her, built 620 m off and let go behind; nothing ticks further off. `gap(s)` = metres to the nearest one.
import * as THREE from "three";
import { ctx, on, hook } from "../../core/ctx.js";
import { LAP, lapOf, lapWorld } from "../../world.js";
import { Kit } from "../decor/props.js";
import { spawnPerson } from "../../core/people.js";
import { ensureModels, models } from "../../models.js";
import { say } from "../../core/dialog.js";
import { LINES, NEAR, BOARD, OLD } from "./data.js";
import { live, herPos, pick } from "./state.js";

export const P = { L: null, t: 0, men: null, asked: false, sayT: 0, chat: 0 };
const _p = {}, _q = {}, TX = 13.6;          // (the table: m left of the middle, clear of the gantry's post)
/** The nearest line to road metre s → { line, s (its metre on this lap), gap (signed: + ahead up the lap) } */
export function nearest(s) {
    let best = null;
    for (const line of LINES) for (let n = lapOf(s) - 1; n <= lapOf(s) + 1; n++) { const at = n * LAP + line.at, gap = at - s; if (!best || Math.abs(gap) < Math.abs(best.gap)) best = { line, s: at, gap }; }
    return best;
}

// ── the pictures: both boards on one sheet, the stripe on another ──
let sheet = null;
function boards() {
    if (sheet) return sheet;
    const c = document.createElement("canvas"); c.width = 1024; c.height = 768; const g = c.getContext("2d");
    ["NJ", "NY"].forEach((k, i) => {
        const B = BOARD[k], y = i * 384; g.fillStyle = B.bg; g.fillRect(0, y, 1024, 384);
        g.strokeStyle = B.fg; g.lineWidth = 10; g.beginPath(); g.roundRect(20, y + 20, 984, 344, 34); g.stroke();
        g.fillStyle = B.fg; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = "600 58px Fredoka, Arial, sans-serif"; g.fillText(B.hi, 512, y + 82);
        g.font = "700 138px Fredoka, 'Arial Black', sans-serif"; g.fillText(B.big, 512, y + 194, 900);
        g.font = "italic 500 54px Fredoka, Arial, sans-serif"; g.fillText(B.small, 512, y + 310, 900);
    });
    sheet = new THREE.CanvasTexture(c); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 8; return sheet;
}
/** The stripe: a band of blocks in both states' colors, and each side's letters on the asphalt before it, to be read by who drives there.
 *  (canvas up = up the lap, right = the right side going up: who comes down reads the left half, upside down) */
const stripes = {};
function stripeTex(line) {
    if (stripes[line.id]) return stripes[line.id];
    const W = 1024, H = 640, n = 16, mid = H / 2, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    g.fillStyle = "#fbf3da"; g.fillRect(0, mid - 84, W, 168);
    for (let i = 0; i < n; i++) { g.fillStyle = BOARD[i % 2 ? line.down : line.up].bg; g.fillRect(i * W / n, i % 2 ? mid + 2 : mid - 76, W / n, 74); }
    g.fillStyle = "rgba(255,248,225,.9)"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 190px Arial, sans-serif";
    for (const [x, y, t, turn] of [[W * 0.75, H * 0.8, line.up, 0], [W * 0.25, H * 0.2, line.down, Math.PI]]) { g.save(); g.translate(x, y); g.rotate(turn); g.scale(0.95, 1); g.fillText(t, 0, 0); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (stripes[line.id] = t);
}

let boardMat = null;
function build(at) {
    const road = ctx.world.highway, line = at.line; road.point(at.s, 0, _p);
    // (the group's frame: +z = up the lap, +x = the LEFT of who drives up: d on the right is −x)
    const G = new THREE.Group(); G.name = "stateline"; G.position.set(_p.x, 0, _p.z); G.rotation.y = _p.h;
    const k = new Kit(), post = "#8d99a3", X = 10.6;
    for (const s of [-1, 1]) { k.box(0.42, 7.2, 0.42, post, s * X, 3.6, 0); k.box(1.1, 0.5, 1.1, "#b7b0a2", s * X, 0.25, 0); k.box(1.6, 0.14, 0.14, post, s * (X - 0.7), 6.1, 0, { rz: s * 0.8 }); }
    k.box(X * 2 + 0.4, 0.34, 0.34, post, 0, 7.1, 0); k.box(X * 2 + 0.4, 0.2, 0.2, post, 0, 5.75, 0);
    for (let i = -5; i <= 5; i++) k.box(0.1, 1.5, 0.1, post, i * 1.95, 6.4, 0, { rz: i % 2 ? 0.62 : -0.62 });
    // the boards' backs and frames (over who drives there: up the lap on −x)
    for (const s of [-1, 1]) k.box(8.2, 3.16, 0.12, "#5c666e", s * 5, 6.5, s * 0.3);
    // each state looks after its half of the grass: a tidy flower bed, a lawn flamingo on the other
    for (const [z, col] of [[2.2, BOARD[line.up].bg], [-2.2, BOARD[line.down].bg]]) for (const sx of [-1, 1]) { k.box(3.4, 0.28, 1.5, "#8b6b4a", sx * 17.4, 0.14, z); for (let i = 0; i < 7; i++) { k.ball(0.2, i % 2 ? col : "#ffd54f", sx * 17.4 - 1.4 + i * 0.47, 0.44, z + (i % 3 - 1) * 0.34); k.cyl(0.03, 0.03, 0.3, "#558b2f", sx * 17.4 - 1.4 + i * 0.47, 0.28, z + (i % 3 - 1) * 0.34, {}, 5); } }
    // the checkers table, on the line, by the far shoulder's grass (clear of the lanes), and two stools
    const tx = TX; k.box(1.2, 0.07, 1.2, "#a1683a", tx, 0.78, 0); for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) k.box(0.07, 0.76, 0.07, "#6d4526", tx + a * 0.5, 0.38, b * 0.5);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) k.box(0.11, 0.012, 0.11, "#3e2723", tx + (i - 3.5) * 0.11, 0.822, (j - 3.5) * 0.11);
    for (const [i, j, c] of [[1, 2, "#c62828"], [2, 1, "#c62828"], [4, 1, "#c62828"], [5, 6, "#fff8e1"], [3, 6, "#fff8e1"], [6, 5, "#fff8e1"], [4, 5, "#fff8e1"]]) k.cyl(0.042, 0.042, 0.03, c, tx + (i - 3.5) * 0.11, 0.842, (j - 3.5) * 0.11, {}, 10);
    k.cyl(0.04, 0.05, 0.13, "#eceff1", tx + 0.5, 0.88, 0.02, {}, 8); k.ball(0.045, "#b0bec5", tx + 0.5, 0.95, 0.02);          // (the salt shaker is federal)
    for (const z of [-1.05, 1.05]) { k.cyl(0.24, 0.24, 0.07, "#6d4526", tx, 0.46, z, {}, 12); k.cyl(0.05, 0.07, 0.44, "#4e342e", tx, 0.22, z, {}, 8); }
    k.cone(1.5, 0.55, "#fdd835", tx, 3.0, 0, { ry: Math.PI / 4 }, 4); k.cyl(0.035, 0.035, 2.2, "#eceff1", tx, 1.9, 0, {}, 6);
    const g = k.build("stateline_kit", { shadow: true }); g.traverse(o => { if (o.isMesh) o.castShadow = !!(ctx.gfx && ctx.gfx.tier !== "low"); }); G.add(g);
    // the boards themselves: what she reads going up (on −x, facing −z) and coming down (on +x, facing +z)
    if (!boardMat) boardMat = new THREE.MeshStandardMaterial({ map: boards(), roughness: 0.6, emissive: "#ffffff", emissiveMap: boards(), emissiveIntensity: 0.2 });
    for (const [to, x, z, ry] of [[line.up, -5, -0.39, Math.PI], [line.down, 5, 0.39, 0]]) {
        const geo = new THREE.PlaneGeometry(7.9, 2.96), uv = geo.attributes.uv, row = to === "NJ" ? 0.5 : 0;
        for (let i = 0; i < uv.count; i++) uv.setY(i, row + uv.getY(i) * 0.5);
        const m = new THREE.Mesh(geo, boardMat); m.position.set(x, 6.5, z); m.rotation.y = ry; m.userData.ownGeometry = true; G.add(m);
    }
    // the paint on the asphalt, and the line going on over the grass
    const pm = new THREE.MeshStandardMaterial({ map: stripeTex(line), transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, depthWrite: false });
    const flat = new THREE.Mesh(new THREE.PlaneGeometry(14, 8.75), pm); flat.rotation.set(-Math.PI / 2, 0, Math.PI); flat.position.y = 0.045; flat.receiveShadow = true; flat.userData.ownGeometry = true; G.add(flat);
    const k2 = new Kit(); for (const s of [-1, 1]) for (let i = 0; i < 12; i++) k2.box(1.18, 0.03, 0.9, i % 2 ? "#fbf3da" : BOARD[i % 4 ? "NJ" : "NY"].bg, s * (7.6 + i * 1.2), 0.05, 0);
    G.add(k2.build("stateline_grass"));
    ctx.scene.add(G);
    return { at, G, flat, h: _p.h, x: _p.x, z: _p.z, table: local(at.s, -TX, 0) };
}
/** World point d m right of the middle, `along` m up the lap from a line's metre. */
export function local(s, d, along = 0, o = {}) { ctx.world.highway.point(s + along, d, o); return { x: o.x, z: o.z, h: o.h }; }
function drop() {
    const L = P.L; if (!L) return; P.L = null; dropMen();
    L.G.removeFromParent(); L.G.traverse(o => { if (o.isMesh && o.userData.ownGeometry) o.geometry.dispose(); }); L.flat.material.dispose();
}
// ── Murray and Irv ──
function dropMen() { for (const m of P.men || []) m.p.obj.removeFromParent(); P.men = null; }
function men() {
    if (P.men || P.asked || !P.L) return;
    P.asked = true;
    ensureModels(["npcMan"]).then(() => {
        P.asked = false; if (!P.L || P.men || !models.npcMan) return;
        const L = P.L, upIsNY = L.at.line.up === "NY";
        P.men = [["Murray", upIsNY ? 1 : -1, { Top: "#8D6E63", Bottom: "#5D4037", Hair: "#ECEFF1" }], ["Irv", upIsNY ? -1 : 1, { Top: "#4F7CAC", Bottom: "#455A64", Hair: "#CFD8DC" }]].map(([name, z, colors]) => {
            const p = spawnPerson("npcMan", { colors, role: "seat" }), q = local(L.at.s, -TX, z * 1.05); p.obj.position.set(q.x, 0.02, q.z); p.obj.rotation.y = L.h + (z > 0 ? Math.PI : 0); p.obj.name = "stateline" + name;
            ctx.scene.add(p.obj); return { p, name, z };
        });
    }).catch(() => { P.asked = false; });
}
async function talk() {
    if (ctx.dialogOpen || !P.men) return;
    for (let i = 0; i < 2; i++) { const [who, t] = OLD.chat[P.chat++ % OLD.chat.length], m = P.men && P.men.find(q => q.name === who); if (!m) return; if ((await say(who, t, { person: m.p, emoji: "♟️", color: who === "Irv" ? "#4F7CAC" : "#8D6E63" })) < 0) return; }
}

on("boot", () => {
    const w = ctx.world; if (!w || !w.onLap) return;
    w.onLap(n => { if (!live()) return; for (const L of LINES) { const s = n * LAP + L.at, B = BOARD.before; w.reserve(s - NEAR.clear, s + NEAR.clear, 0, 8.9, NEAR.off); w.addSign({ s: s - B.m, d: 10.6, lines: B.lines(L.up), bg: B.bg }); w.addSign({ s: s + B.m, d: -10.6, lines: B.lines(L.down), bg: B.bg }); } });
    if (ctx.foot && ctx.foot.addSpot) ctx.foot.addSpot({ r: 3.2, short: "TALK", pos: () => (P.men && P.L && live() ? { x: P.L.table.x, z: P.L.table.z } : null), label: () => OLD.ask, act: () => { talk(); } });
});
on("chunk:build", ({ chunk, world }) => {
    if (!live() || !lapWorld()) return;
    for (const L of LINES) { const s = lapOf(chunk.s0 + 1) * LAP + L.at; if (s < chunk.s0 || s >= chunk.s1) continue; for (const d of [-10.6, 10.6]) { world.highway.point(s, d, _q); chunk.addCollider({ x: _q.x, z: _q.z, r: 0.5, kind: "pole" }); } world.highway.point(s, -TX, _q); chunk.addCollider({ x: _q.x, z: _q.z, r: 0.75, kind: "wall" }); }
});
hook("prerender", dt => {
    if (!ctx.car || !ctx.world) return;
    if ((P.t -= dt) <= 0) {
        P.t = 0.3;
        const ok = live() && lapWorld() && (!ctx.world.district || ctx.world.district.keepHighway), at = ok ? nearest(ctx.car.s || 0) : null, g = at ? Math.abs(at.gap) : 1e9;
        if (P.L && (!ok || P.L.at.s !== at.s || g > NEAR.drop)) drop();
        if (ok && !P.L && g < NEAR.build) P.L = build(at);
        if (P.L) { if (g < 130) men(); else if (g > 200 && P.men) dropMen(); if (boardMat) boardMat.emissiveIntensity = 0.2 + 0.4 * ((ctx.atmos && ctx.atmos.night) || 0); }
    }
    if (!P.men) return;
    const me = herPos(), T = P.L.table, d = me ? Math.hypot(me.x - T.x, me.z - T.z) : 1e9; if (d > 90) return;
    P.sayT -= dt;
    if (d < 30 && P.sayT <= 0 && !ctx.dialogOpen && ctx.foot) { P.sayT = 9 + Math.random() * 7; const m = pick(P.men); ctx.foot.say(m.p.obj, pick(OLD.asides), 2.6, { y: 1.5 }); m.p.act(pick(["point", "shrug", "wave"])); }
    for (const m of P.men) { if (d < 12) m.p.lookAt(me.x, me.z, 1, true); m.p.update(dt, { sit: true }); }
});
export const lineDebug = { P, nearest, drop, build };
