// features/ruckus — 🥊 PINCUS'S GYM, downstairs on Avenue J: a real basement with a real ring. A shopfront of its own (storefronts' claim), a
// heavy bag to learn the button on, Mrs. Pincus and her whistle, a few regulars, the ladder on the wall, the belt behind glass.
// The bout itself: ring.js. The people in it: ringdata.js. NOTHING here takes a bet and nothing here pays a coin.
import * as THREE from "three";
import { models } from "../../models.js";
import { ctx, emit, hook, setState } from "../../core/ctx.js";
import { saveSoon } from "../../core/save.js";
import { input, addTouchButton } from "../../input.js";
import { defineInterior, pool, current } from "../interiors/engine.js";
import { canvasPlane } from "../interiors/fx.js";
import { bakeBoxes, wallTrim, text } from "../interiors/dress.js";
import { addGoneSign } from "../storefronts/assign.js";
import { RigBody } from "./body.js";
import { SWINGS, clamp } from "./moves.js";
import { WEAPONS } from "./data.js";
import { nextOpen } from "../storefronts/hours.js";
import { GYM, RING, FOES, PINCUS, CROWD, SIGNS } from "./ringdata.js";
import { M, startBout, boutTick, endBout } from "./ring.js";
import { quietDay } from "./people.js";
import { tell } from "./engine.js";
import { snd } from "./sound.js";

const W = 14, D = 12.5, H = 4.1, DOOR = { x: -4.6, z: -D / 2 + 0.2 }, C = { x: 0.9, z: 0.9 }, BAG = { x: -5.0, z: 2.4 };
export const G = { live: () => false, S: null, foes: FOES };
function kit() {
    const g = new THREE.Group(); g.name = "RuckusGymKit";
    for (const [n, x, z] of [["Spot_door", DOOR.x, DOOR.z], ["Spot_lulu", DOOR.x, DOOR.z + 1.1]]) { const o = new THREE.Object3D(); o.name = n; o.position.set(x, 0, z); g.add(o); }
    return g;
}
models.ruckus_gymkit = models.ruckus_gymkit || kit();
const pick = l => l[Math.floor(Math.random() * l.length)];
const save = () => { const S = G.S; if (!S.ring || typeof S.ring !== "object") S.ring = { beat: {}, n: 0, met: false, belt: false }; if (!S.ring.beat) S.ring.beat = {}; return S.ring; };
export const nextFoe = () => FOES.find(f => !save().beat[f.id]) || null;
/** Who she may ask for: everybody she has beaten + the next one up. */
export const ladder = () => { const n = nextFoe(); return FOES.filter(f => save().beat[f.id] || f === n); };

// ── gloves (big, round, red), on anybody's hands ──
let gloveG = null;
function gloves(person, onIt = true) {
    for (const k of ["Arm_L", "Arm_R"]) {
        const a = person.limbs && person.limbs[k]; if (!a) continue; const old = a.getObjectByName("rkGlove"); if (old) old.removeFromParent(); if (!onIt) continue;
        if (!gloveG) { gloveG = new THREE.SphereGeometry(0.135, 12, 9); gloveG.scale(1, 1.15, 1.1); }
        const m = new THREE.Mesh(gloveG, new THREE.MeshLambertMaterial({ color: "#E53935", emissive: "#5a0f0f", emissiveIntensity: 0.4 })); m.name = "rkGlove"; m.position.set(0, -0.5, 0.02); m.userData.keep = true;
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.09, 10), new THREE.MeshLambertMaterial({ color: "#FFF8E1" })); cuff.position.y = 0.13; m.add(cuff); a.add(m);
    }
}

function build(rt) {
    if (ctx.G) ctx.G.hint = null;
    const mats = new Map(), M_ = c => { if (!mats.has(c)) mats.set(c, rt.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }))); return mats.get(c); };
    const groups = { shell: [], things: [], ring: [] }; let grp = "shell";
    const box = (c, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), typeof c === "string" ? M_(c) : c); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); rt.add(m); groups[grp].push(m); return m; };
    rt.bounds = { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }; rt.cols.length = 0;
    const col = (id, x0, x1, z0, z1) => { const c = { id, x0, x1, z0, z1, on: true }; rt.cols.push(c); return c; };
    // the shell: old boards, brick to the shoulder, pipes, one small window up at sidewalk height
    box("#7A5A3E", -W / 2, W / 2, -0.06, 0, -D / 2, D / 2); for (let i = 0; i < 13; i++) box(i % 2 ? "#86654A" : "#745338", -W / 2 + i * W / 13, -W / 2 + (i + 1) * W / 13 - 0.02, 0, 0.004, -D / 2, D / 2);
    wallTrim(box, { W, D, H, wall: "#B9553F", tone: "#5A2418", h: 1.3 });
    box("#C77B5F", -W / 2, W / 2, 0, H, D / 2, D / 2 + 0.14); box("#BE7158", -W / 2 - 0.14, -W / 2, 0, H, -D / 2, D / 2); box("#BE7158", W / 2, W / 2 + 0.14, 0, H, -D / 2, D / 2);
    for (let r = 0; r < 9; r++) for (let i = 0; i < 7; i++) if ((r * 7 + i * 5) % 4 === 0) { const x = -W / 2 + 0.6 + i * 2 + (r % 2) * 0.5; box("#A9583F", x, x + 0.5, 1.55 + r * 0.24, 1.7 + r * 0.24, D / 2 - 0.02, D / 2 + 0.01); }
    box("#C77B5F", -W / 2, DOOR.x - 0.8, 0, H, -D / 2 - 0.14, -D / 2); box("#C77B5F", DOOR.x + 0.8, W / 2, 0, H, -D / 2 - 0.14, -D / 2); box("#C77B5F", DOOR.x - 0.8, DOOR.x + 0.8, 2.5, H, -D / 2 - 0.14, -D / 2);
    box("#8E2F22", DOOR.x + 0.8, W / 2, 0.16, 1.3, -D / 2, -D / 2 + 0.03); for (let i = 0; i < 7; i++) box(i % 2 ? "#9E9E9E" : "#8C8C8C", DOOR.x - 0.8, DOOR.x + 0.8, i * 0.24, i * 0.24 + 0.24, -D / 2 - 0.7 - i * 0.3, -D / 2 - 0.4 - i * 0.3);          // (the stairs she came down)
    for (const y of [3.7, 3.88]) box(y > 3.8 ? "#90A4AE" : "#B0713C", -W / 2, W / 2, y, y + 0.1, D / 2 - 0.3, D / 2 - 0.2);
    box("#90A4AE", W / 2 - 0.3, W / 2 - 0.2, 0, H, D / 2 - 0.3, D / 2 - 0.2);
    // (the ceiling: the shop's floorboards from below, on joists, and two lamps in tin hats)
    box("#A07A5C", -W / 2, W / 2, H, H + 0.1, -D / 2, D / 2); for (let i = 0; i < 8; i++) { const x = -W / 2 + 0.9 + i * 1.75; box("#80593F", x - 0.08, x + 0.08, H - 0.2, H, -D / 2, D / 2); }
    for (const [x, z] of [[C.x, C.z], [-4.6, -2.6]]) { box("#37474F", x - 0.02, x + 0.02, H - 0.3, H, z - 0.02, z + 0.02); box("#2E7D32", x - 0.42, x + 0.42, H - 0.4, H - 0.3, z - 0.42, z + 0.42); }
    col("back", -W, W, D / 2 - 0.1, D / 2 + 0.5); col("f1", -W, DOOR.x - 0.8, -D / 2 - 1, -D / 2 + 0.12); col("f2", DOOR.x + 0.8, W, -D / 2 - 1, -D / 2 + 0.12);
    // the ring: a stage, a canvas, four posts
    grp = "ring"; const h = RING.half + 0.35, y = RING.y;
    box("#1E3A5F", C.x - h - 0.15, C.x + h + 0.15, 0, y - 0.06, C.z - h - 0.15, C.z + h + 0.15); box("#EFE6D2", C.x - h - 0.15, C.x + h + 0.15, y - 0.06, y, C.z - h - 0.15, C.z + h + 0.15);
    box("#8D6E63", C.x - 0.6, C.x + 0.6, 0, 0.2, C.z - h - 0.6, C.z - h - 0.15);
    [[-1, -1, "#C62828"], [1, 1, "#1565C0"], [1, -1, "#ECEFF1"], [-1, 1, "#ECEFF1"]].forEach(([sx, sz, c]) => { const x = C.x + sx * h, z = C.z + sz * h; box("#455A64", x - 0.05, x + 0.05, y, y + 1.32, z - 0.05, z + 0.05); box(c, x - 0.11 - sx * 0.08, x + 0.11 - sx * 0.08, y + 0.3, y + 1.24, z - 0.11 - sz * 0.08, z + 0.11 - sz * 0.08); });
    col("ring", C.x - h - 0.15, C.x + h + 0.15, C.z - h - 0.15, C.z + h + 0.15);
    // things about: a bench, lockers, a towel shelf, a rack, a bucket
    grp = "things"; box("#6D4C41", W / 2 - 1.1, W / 2 - 0.6, 0.42, 0.5, -2.6, 2.2); for (const z of [-2.4, 2.0]) box("#4E342E", W / 2 - 1.0, W / 2 - 0.7, 0, 0.42, z - 0.05, z + 0.05); col("bench", W / 2 - 1.2, W / 2, -2.7, 2.3);
    for (let i = 0; i < 5; i++) { const x = -W / 2 + 0.1 + i * 0.62; box(i % 2 ? "#546E7A" : "#607D8B", x, x + 0.6, 0, 2.0, D / 2 - 0.62, D / 2 - 0.1); box("#37474F", x + 0.46, x + 0.5, 1.0, 1.14, D / 2 - 0.65, D / 2 - 0.6); } col("lockers", -W / 2, -W / 2 + 3.3, D / 2 - 0.7, D / 2);
    box("#B0BEC5", C.x + h + 0.35, C.x + h + 0.7, 0, 0.34, C.z - h + 0.1, C.z - h + 0.45); box("#FFF8E1", C.x + h + 0.4, C.x + h + 0.72, 0.34, 0.38, C.z - h + 0.12, C.z - h + 0.4);
    box("#5D4037", 4.6, 6.4, 0, 0.95, D / 2 - 0.75, D / 2 - 0.12); col("case", 4.5, 6.5, D / 2 - 0.85, D / 2);
    bakeBoxes(rt, groups.shell, true); const rg = bakeBoxes(rt, groups.ring, true); if (rg) rg.raycast = () => { }; bakeBoxes(rt, groups.things);
    const lampM = rt.own(new THREE.MeshBasicMaterial({ color: "#FFF3C4" })); for (const [x, z] of [[C.x, C.z], [-4.6, -2.6]]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(0.6, 0.04, 0.6)), lampM); m.position.set(x, H - 0.42, z); rt.add(m); }
    // the ropes: three a side, one mesh, they give (scaled, not rebuilt)
    const rs = []; for (const [i, c] of [[0, "#E53935"], [1, "#FFF8E1"], [2, "#1E88E5"]]) for (const s of [-1, 1]) for (const ax of [0, 1]) { const m = new THREE.Mesh(rt.own(new THREE.BoxGeometry(ax ? 0.045 : h * 2, 0.045, ax ? h * 2 : 0.045)), M_(c)); m.position.set(ax ? s * h : 0, y + 0.42 + i * 0.36, ax ? 0 : s * h); rs.push(m); rt.add(m); }
    const ropes = bakeBoxes(rt, rs, true); if (ropes) { ropes.raycast = () => { }; ropes.matrixAutoUpdate = true; ropes.position.set(C.x, 0, C.z); ropes.name = "ruckusRopes"; }
    // the heavy bag
    const bag = new THREE.Group(), bm = (g, c, yy) => { const m = new THREE.Mesh(rt.own(g), M_(c)); m.position.y = yy - 0.45; m.castShadow = true; bag.add(m); };
    bm(new THREE.CylinderGeometry(0.3, 0.32, 1.25, 14), "#8E2B22", -2.35); bm(new THREE.CylinderGeometry(0.315, 0.335, 0.12, 14), "#F5E6C8", -2.3); bm(new THREE.SphereGeometry(0.3, 12, 6), "#7B241C", -1.74); bm(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 6), "#B0BEC5", -0.65);
    bag.position.set(BAG.x, H - 0.05, BAG.z); rt.add(bag);
    const d = rt.data; Object.assign(d, { ring: C, ropes, ropeT: 0, bag: { g: bag, a: 0, v: 0, dx: 0, dz: 1 }, glove: (p, onIt) => gloves(p, onIt), bell() { snd("bell"); } });
    // the walls: the ladder, the scoreboard, the signs, the belt behind glass
    d.board = canvasPlane(rt.set, 3.0, 1.05, (g, w, hh) => drawBoard(g, w, hh, M.on && M.rt === rt ? M : null), { px: 512 }); d.board.mesh.position.set(C.x, 3.1, D / 2 - 0.06); d.board.mesh.rotation.y = Math.PI; rt.add(d.board.mesh);
    d.list = canvasPlane(rt.set, 1.7, 2.0, (g, w, hh) => drawLadder(g, w, hh), { px: 420, lit: true }); d.list.mesh.position.set(W / 2 - 0.06, 2.15, 3.4); d.list.mesh.rotation.y = -Math.PI / 2; rt.add(d.list.mesh);
    SIGNS.forEach((s, i) => { const p = canvasPlane(rt.set, 1.3, 0.72, (g, w, hh) => { g.fillStyle = i === 0 ? "#B71C1C" : "#FFF3D6"; g.fillRect(0, 0, w, hh); g.strokeStyle = i === 0 ? "#FFF8E1" : "#4A1512"; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, hh - 20); text(g, s[0], w / 2, hh * 0.42, i === 0 ? 46 : 34, i === 0 ? "#FFFFFF" : "#4A1512", { weight: 900, maxW: w - 40 }); text(g, s[1], w / 2, hh * 0.72, 26, i === 0 ? "#FFE082" : "#8D3B2A", { weight: 700, maxW: w - 40 }); }, { px: 384, lit: true }); p.mesh.position.set(-W / 2 + 0.06, 2.3, -2.2 + i * 1.75); p.mesh.rotation.y = Math.PI / 2; rt.add(p.mesh); });
    const belt = d.belt = new THREE.Group(), bp = (g, c, x, yy, z) => { const m = new THREE.Mesh(rt.own(g), M_(c)); m.position.set(x, yy, z); belt.add(m); return m; };
    bp(new THREE.BoxGeometry(1.2, 0.2, 0.04), "#6A1B1B", 0, 0, 0); const plate = bp(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 20), "#FFC107", 0, 0, -0.03); plate.rotation.x = Math.PI / 2; for (const x of [-0.42, 0.42]) bp(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 14), "#FFD54F", x, 0, -0.03).rotation.x = Math.PI / 2;
    belt.position.set(5.5, 1.35, D / 2 - 0.45); belt.rotation.x = -0.12; rt.add(belt); belt.visible = !save().belt;
    rt.set.hemi.color.set("#ffe6c4"); rt.set.hemi.groundColor.set("#b08c70"); rt.set.hemi.intensity = 1.15;

    // ── who's here ──
    rt.person("pincus", "homesBubbe", { x: C.x - h - 0.9, z: C.z - h + 0.4, ry: Math.PI * 0.75 }, { name: PINCUS.name, colors: { Top: "#C62828", Bottom: "#263238" }, r: 0.42 });
    rt.person("murray", "npcMan", { x: W / 2 - 0.85, z: -1.2, ry: -Math.PI / 2 }, { name: "Murray", colors: { Top: "#78909C", Bottom: "#5D4037", Hair: "#ECEFF1" }, pose: { sit: true }, y: 0, collide: false });
    const rp = rt.person("rope", "npcWoman", { x: 4.9, z: -4.2, ry: -0.6 }, { name: "Pessi", colors: { Top: "#26A69A", Bottom: "#37474F" }, post(p, dt, t) { const b = Math.abs(Math.sin(t * 5.2)); p.obj.position.y = b * 0.13; for (const [k, s] of [["Arm_L", -1], ["Arm_R", 1]]) if (p.limbs[k]) { p.limbs[k].rotateX(-0.5 + Math.sin(t * 10.4) * 0.12); p.limbs[k].rotateZ(s * 0.35); } } });
    const loop = new THREE.Mesh(rt.own(new THREE.TorusGeometry(0.95, 0.014, 5, 26)), M_("#FFEB3B")); loop.scale.set(0.62, 1.08, 1); loop.rotation.y = -0.6; rt.add(loop); d.loop = loop; d.rp = rp;
    const mu = pool(CROWD.murray), ro = pool(CROWD.rope);
    rt.hot({ id: "pincus", who: "pincus", x: rt.byId.pincus.home.x, z: rt.byId.pincus.home.z, r: 1.7, label: "📣 Talk to Mrs. Pincus", action: r => talk(r) });
    rt.hot({ id: "steps", x: C.x, z: C.z - h - 0.75, r: 1.3, label: () => "🥊 Climb into the ring", action: r => talk(r) });
    rt.hot({ id: "murray", who: "murray", x: W / 2 - 1.5, z: -1.2, r: 1.4, label: "💬 Murray", action: r => r.say("Murray", mu(), { emoji: "🧢", color: "#546E7A", person: r.byId.murray }) });
    rt.hot({ id: "rope", who: "rope", x: 4.9, z: -4.2, r: 1.5, label: "💬 Pessi", action: r => r.say("Pessi", ro(), { emoji: "🤸", color: "#26A69A", person: r.byId.rope }) });
    rt.hot({ id: "belt", x: 5.5, z: D / 2 - 1.2, r: 1.2, label: "🏆 Look at the belt", action: r => r.say(PINCUS.name, save().belt ? PINCUS.champ : "The belt. Zlata's. Since 1961. You can LOOK.", { emoji: PINCUS.emoji, color: PINCUS.color, person: r.byId.pincus }) });
    for (const x of rt.hots) x.enabled = () => !M.on;
    rt.every(9, 15, r => { if (!M.on) r.bubble(pick(PINCUS.up), r.byId.pincus.p.obj, 2.2); }, { first: 7 });
    M.done = (row, won, quit) => over(rt, row, won, quit);
}
const left = (g, s, x, y, size, c, max) => { g.font = `900 ${size}px Fredoka, Arial, sans-serif`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = c; g.fillText(s, x, y - size * 0.25, max); };
function drawBoard(g, w, h, m) {
    g.fillStyle = "#14210F"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8D6E63"; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    const row = (y, name, n, c) => { left(g, name, 30, y, 34, c, w * 0.58); for (let i = 0; i < RING.falls; i++) { g.beginPath(); g.arc(w - 40 - (RING.falls - 1 - i) * 52, y - 10, 18, 0, 6.3); g.fillStyle = i < n ? "#FF5252" : "#2E4326"; g.fill(); } };
    if (m) { row(h * 0.42, "LULU", m.her.falls, "#FFD54F"); row(h * 0.78, m.foe.row.name.toUpperCase(), m.foe.falls, "#FFF8E1"); }
    else { text(g, "PINCUS'S GYM", w / 2, h * 0.44, 48, "#FFD54F", { weight: 900 }); text(g, "three times down and it's over", w / 2, h * 0.76, 26, "#C5E1A5", { weight: 700 }); }
}
function drawLadder(g, w, h) {
    g.fillStyle = "#FFF8E1"; g.fillRect(0, 0, w, h); g.strokeStyle = "#B71C1C"; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); text(g, "THE LADDER", w / 2, 62, 40, "#B71C1C", { weight: 900 });
    const B = save().beat, n = nextFoe(); [...FOES].reverse().forEach((f, i) => { const y = 122 + i * 62, known = B[f.id] || f === n; left(g, known ? f.name : "? ? ?", 40, y, 30, known ? "#3E2723" : "#BCAAA4", w - 130); if (B[f.id]) text(g, "✔", w - 48, y, 34, "#2E7D32", { weight: 900 }); });
}

// ── Mrs. Pincus ──────────────────────────────────────────────────────────
const says = (rt, t) => rt.say(PINCUS.name, t, { emoji: PINCUS.emoji, color: PINCUS.color, person: rt.byId.pincus });
async function talk(rt) {
    const S = save(); if (M.on) return;
    if (!S.met) { S.met = true; saveSoon(); await says(rt, PINCUS.first); await says(rt, PINCUS.how); }
    const L = ladder().slice(-4).reverse(), i = await rt.choose(PINCUS.name, S.belt ? PINCUS.champ + " " + PINCUS.pick : PINCUS.pick, [...L.map(f => `${f.name}, "${f.nick.split(" · ")[0]}"`), "Just looking"], { emoji: PINCUS.emoji, color: PINCUS.color, person: rt.byId.pincus });
    const row = L[i]; if (!row || rt.disposed) return; await says(rt, row.note); if (!rt.disposed) startBout(rt, row, () => rt.data.board.redraw(0));
}
function over(rt, row, won, quit) {
    const S = save(); S.n++; const first = won && !S.beat[row.id]; if (won) S.beat[row.id] = (S.beat[row.id] | 0) + 1; saveSoon(); if (rt.disposed) return;
    rt.data.board.redraw(0); rt.data.list.redraw(0); if (quit) return;
    if (won) { rt.burst(new THREE.Vector3(C.x, 2.6, C.z - 2), undefined, 40, 3, 0.07); emit("stat", { id: "ringWins", n: 1 }); }
    if (first && row.id === "zlata") {
        S.belt = true; saveSoon(); rt.data.belt.visible = false; try { if (ctx.decor && ctx.decor.grant) ctx.decor.grant("art", "ruckus_belt"); } catch (e) { console.error("[ruckus] belt", e); }
        try { if (ctx.react && ctx.react.did) ctx.react.did("ruckus:belt", { feared: 1, trusted: 1, wild: 1 }, [], "street"); } catch (e) { /* no react */ }
        rt.wait(0.6).then(() => says(rt, PINCUS.belt)); return;
    }
    rt.wait(0.5).then(() => rt.bubble(pick(won ? PINCUS.won : PINCUS.lost), rt.byId.pincus.p.obj, 3));
}

// ── the heavy bag: the same button, nobody on the other end ─────────────
const B = { down: -1, b: null, w: 0, ph: "", P: 0, did: false };
function bagTick(rt, dt, P) {
    const d = rt.data.bag, o = rt.lulu.obj, near = !M.on && Math.hypot(o.position.x - BAG.x, o.position.z - BAG.z) < 1.9; rt.data.nearBag = near || !!B.b;
    d.v += (-d.a * 14 - d.v * 2) * dt; d.a += d.v * dt; d.g.rotation.x = -d.a * d.dz; d.g.rotation.z = d.a * d.dx;
    const held = input.itemHeld || M.force.held;
    if (!B.b) {
        if (!near || rt.busy || ctx.dialogOpen) { B.down = -1; return; }
        if (P.item) B.down = 0; else if (B.down >= 0) B.down += dt; if (B.down < 0 || (held && B.down < 0.2)) return;
        B.quick = !held; B.down = -1; B.w = 0; B.P = 0; B.ph = "wind"; B.did = false; rt.lock = true; rt.vel.set(0, 0, 0); B.b = new RigBody(rt.lulu, null, 0); B.b.S.h = Math.atan2(BAG.x - o.position.x, BAG.z - o.position.z);
    }
    const S = B.b.S, W_ = WEAPONS.hands, how = B.quick ? "poke" : W_.how; B.w += dt;
    if (B.ph === "wind") { const k = clamp(B.w / (B.quick ? 0.12 : 0.28), 0, 1); B.P = B.quick ? 0 : clamp((B.w - 0.1) / 0.85, 0, 1); SWINGS[how](S, k, B.P, B.w); if (k >= 1 && (B.quick || !held || B.w > 3)) { B.ph = "blow"; B.w = 0; snd("whoosh", B.P); } }
    else {
        const dd = Math.hypot(BAG.x - S.x, BAG.z - S.z) || 1; if (!B.did && dd > 0.95) { const st = Math.min(dd - 0.95, 9 * dt); S.x += (BAG.x - S.x) / dd * st; S.z += (BAG.z - S.z) / dd * st; }
        SWINGS[how](S, Math.min(2, 1 + B.w / 0.4), B.P, B.w);
        if (!B.did && B.w > 0.08) { B.did = true; d.dx = (BAG.x - S.x) / dd; d.dz = (BAG.z - S.z) / dd; d.v += B.quick ? 0.8 : 1.4 + 2.6 * B.P; snd("fwump"); if (B.P > 0.5) snd("thud"); rt.burst(new THREE.Vector3(BAG.x, 1.6, BAG.z), ["#E8DCC8", "#CFC2AC"], Math.round(5 + 14 * B.P), 1.6, 0.07); if (B.P > 0.5 && Math.random() < 0.5) rt.bubble(pick(CROWD.bag), o, 2); tell("ring", { what: "bag", P: B.P }); }
        if (B.w > 0.42) { S.pose.w = 0; S.sx = S.sy = S.sz = 1; S.y = S.roll = 0; B.b.free(); B.b = null; rt.lock = false; return; }
    }
    B.b.apply(dt);
}

export const GYM_DEF = defineInterior({
    id: GYM.id, name: GYM.name, short: "the gym", emoji: "🥊", title: "🥊 PINCUS'S GYM", tagline: GYM.sign[1],
    model: "ruckus_gymkit", models: ["npcMan", "npcWoman", "homesBubbe"], music: "../story-electric.mp3", light: "indoor", sky: "#2a1a16", ceil: 3.9,
    bounds: { x0: -W / 2 + 0.35, x1: W / 2 - 0.35, z0: -D / 2 + 0.4, z1: D / 2 - 0.35 }, cam: { dist: 6.8, height: 4.2 },
    ground: (x, z) => (M.on && Math.abs(x - C.x) < RING.half + 0.5 && Math.abs(z - C.z) < RING.half + 0.5 ? RING.y : 0),
    build,
    tick(rt, dt) {
        const d = rt.data, P = input.pressed || {}, t = rt.t; const cr = rt.cols.find(c => c.id === "ring"); if (cr) cr.on = !M.on;
        if (d.loop) { const o = d.rp.p.obj.position; d.loop.position.set(o.x, 0.95, o.z); d.loop.rotation.x = t * 10.4; }
        if (d.ropes) { const k = d.ropeT > 0 ? Math.sin(d.ropeT * 40) * d.ropeT * 0.06 : 0; d.ropes.scale.set(1 + k, 1, 1 - k); }
        if (M.on) boutTick(rt, dt, P); else bagTick(rt, dt, P);
    },
    dispose(rt) { if (M.on && M.rt === rt) { rt.disposed = true; endBout(true); } if (B.b) { B.b = null; } M.done = null; M.rt = null; },
    // (another player in the gym sees who's in the ring with her)
    shareCast: rt => { if (!M.on || !M.foe) return null; const S = M.foe.S; return [["rk:" + M.foe.row.id, Math.round(S.x * 10), Math.round(S.z * 10), Math.round((RING.y + Math.max(0, S.y)) * 10), Math.round(S.h * 10), S.walk > 0.4 ? 8 : 0]]; },
    castOf: who => { const f = FOES.find(x => "rk:" + x.id === who); return f ? { key: f.who[0], colors: f.who[1] } : null; },
});

// ── the way in: a shopfront on Avenue J with its own sign ────────────────
export const DOORS = { id: null, town: null, front: null };
export const open = () => G.live() && !quietDay();
const outside = t => { try { ctx.foot.say(ctx.foot.obj, t, 2.8); } catch (e) { /* */ } };
export function enter(f) {
    const reg = ctx.interiors[GYM.id]; if (!reg || !f || !f.door) return false; if (!open()) { outside(pick(GYM.shut)); return false; }
    const dr = f.door, n = ctx.world.road.nearest(dr.x, dr.z, ctx.car.s, {}), ref = { id: "storefront:" + f.id, s: n.s, d: n.d, side: Math.sign(n.d) || 1 };
    emit("stat", { id: "footInteriors", n: 1 });
    return reg.enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) setState("footRun", { resume: "interior", door: ref }); }, door: GYM.id, from: "foot" });
}
const TAG = "ruckus:gym";
/** boot (index.js): the sign as the town builds, then the door. */
export function gymDoor() {
    // (a front that was CLOSED for good: nobody can lease one, so no player ever loses a shop to a boxing ring)
    addGoneSign((f, memo) => { if (!G.live(true) || f.town !== GYM.town || f.list !== GYM.list || memo.ruckusGym) return null; memo.ruckusGym = true; return { tag: TAG, lines: GYM.sign, style: GYM.style }; });
    let t = 0; hook("hud", dt => {
        if ((t += dt) < 1) return; t = 0; const T = ctx.town, SF = ctx.storefronts, id = T && T.active ? T.id : null;
        if (id !== DOORS.town) { DOORS.town = id; DOORS.id = null; DOORS.front = null; }
        if (id !== GYM.town || DOORS.id || !SF || !SF.reservedFor || !G.live(true)) return; const r = SF.reservedFor(TAG)[0]; if (!r) return;
        DOORS.id = r.id; DOORS.front = { x: r.x, z: r.z }; SF.claim(r.id, { get label() { return open() ? GYM.label : `🥊 PINCUS'S GYM: CLOSED · ${nextOpen("0-6 0-24")}`; }, get walkIn() { return open() ? { id: GYM.id } : null; }, enter: fr => enter(fr && fr.door ? fr : SF.fronts().find(x => x.id === r.id)) });
        const f = SF.fronts().find(x => x.id === r.id), pl = T.plan;
        if (ctx.pins && ctx.pins.add && f && pl && pl.local && !DOORS.pin) { DOORS.pin = true; try { const l = pl.local(r.x, r.z, {}); ctx.pins.add({ id: "midwood:ruckusgym", town: GYM.town, local: [Math.round(l.x), Math.round(l.z)], cat: "town", icon: "🥊", name: GYM.name, sub: "a ring in the basement · no betting" }); } catch (e) { console.error("[ruckus] pin", e); } }
    });
}
addTouchButton({ id: "rk_ring", emoji: "🥊", label: "HIT", action: "item", visible: () => { const rt = ctx.state === "interior" && window_(); return !!rt && !ctx.dialogOpen && (M.on || !!rt.data.nearBag); } });
addTouchButton({ id: "rk_roll", emoji: "🤸", label: "ROLL", action: "roll", visible: () => M.on && ctx.state === "interior" && !ctx.dialogOpen });
const window_ = () => { const r = current(); return r && r.def === GYM_DEF && !r.disposed ? r : null; };
export { B as BAG_ };
