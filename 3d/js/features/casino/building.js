// features/casino/building.js — 🎰 THE BUILDING at JFK: a code-built casino on the landside's west island (data.js
// SITE), beside the airport — we only READ ctx.airport.at(f, r) (its public helper) and push our own colliders into the
// highway chunk under it, the way the airport's own ride there. Nothing in features/airport changes.
//   • a deep-purple box with gold trim, a lit glass front, a big RESORTS WHIRLED sign on the roof edge, a porte-cochère
//     canopy over the drop-off (two gold pillars, a red carpet), a marquee pylon by the aisle;
//   • an entrance tower with gold fins + a crown, a VALET stand, a tall sign on a pole the highway sees, and THE MARQUEE:
//     bulbs round the canopy + the tower that chase (one instanced mesh);
//   • merged by colour → 6 meshes + 3 canvas signs + the bulbs (~11 draw calls), built once, re-placed whenever the landside
//     is built;
//   • with the 18+ switch off: a "CLOSED FOR RENOVATIONS" banner across the doors + a barrier (index.js says when).
import * as THREE from "three";
import { readBoth } from "../../core/twoway.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on } from "../../core/ctx.js";
import { SITE, NAME, TAG } from "./data.js";
import { drawSymbol } from "./art.js";
import { spawnPerson } from "../../core/people.js";
import { models } from "../../models.js";
import { seeThrough } from "../../core/seethrough.js";

const B = { valet: null, group: null, closed: null, cols: [], chunk: null, at: null, door: null, mats: [], bulbs: null, chase: -1 };
const W = SITE.w, D = SITE.d, HH = SITE.h;
/** The tall roadside sign: on the front corner toward the leg road, up where the highway sees it. */
const POLE = { x: -W / 2 - 1.5, z: D / 2 + 3.0, h: 16, w: 7.5, sh: 1.45 };

function signTex(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
}
const FONT = `Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`;
function swirl(g, cx, cy, R, col) {
    g.strokeStyle = col; g.lineWidth = R * 0.16; g.lineCap = "round";
    g.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.08) { const r = R * (a / (Math.PI * 5)); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
}

/** The building in its own frame: x across the front, +z out of the front door (toward the aisle), y up; the box's
 *  centre at the origin. */
function build() {
    const groups = new Map();
    const api = { box: null };
    const box = (w, h, d, color, x, y, z, o = {}) => {
        const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z);
        const key = color + (o.e ? "*" : "");
        if (!groups.has(key)) groups.set(key, { color, o, list: [] });
        groups.get(key).list.push(g.index ? g.toNonIndexed() : g);
        return api;
    };
    api.box = box;
    const zf = D / 2;
    const BODY = "#1E3A8A", TRIM = "#E0B23A", RED = "#C62828", GLASS = "#FFD98A";
    // the shell (royal blue) + a red band + the roof's gold edge + the plinth
    box(W, HH, D, BODY, 0, HH / 2, 0);
    box(W + 0.2, 1.0, D + 0.2, RED, 0, HH - 1.3, 0);
    box(W + 0.6, 0.6, D + 0.6, TRIM, 0, HH + 0.3, 0);
    box(W + 0.4, 0.5, D + 0.4, "#B0A090", 0, 0.25, 0);
    // THE GLASS FRONT: tall, warm and lit from inside (it glows day and night), gold mullions over it
    box(W - 2, 8.2, 0.12, GLASS, 0, 4.6, zf + 0.06, { e: true });
    for (let x = -W / 2 + 1; x <= W / 2 - 1 + 1e-6; x += 2.6) box(0.3, 8.4, 0.34, TRIM, x, 4.6, zf + 0.15);
    for (const y of [3.0, 6.0]) box(W - 2, 0.22, 0.3, TRIM, 0, y, zf + 0.15);
    // (the back + the sides, which is what the kerb road and the hotel look at: gold fins, a row of big cards, a lit line)
    // (one box right through the building stands out of both sides)
    for (let z = -D / 2 + 0.6; z <= D / 2 - 1; z += 4.8) box(W + 0.54, HH - 1.8, 0.45, TRIM, 0, (HH - 1.8) / 2, z);
    for (let x = -W / 2 + 0.6; x <= W / 2 - 0.5; x += 5.36) box(0.45, HH - 1.8, 0.3, TRIM, x, (HH - 1.8) / 2, -D / 2 - 0.12);
    const CARD = ["#FFF8E1", "#F8BBD0", "#C8E6C9", "#FFECB3", "#BBDEFB"], PIP = ["#C62828", "#1E3A8A", "#2E7D32", "#8E1B1B", "#263238"];
    for (let k = 0; k < 5; k++) { const x = -W / 2 + 3.28 + k * 5.36, z = -D / 2 - 0.1; box(3.4, 5.0, 0.12, CARD[k], x, 5.0, z).box(3.0, 4.6, 0.14, "#FFFFFF", x, 5.0, z); for (const [px, py, s] of [[0, 0, 1.3], [-1.1, 1.75, 0.45], [1.1, -1.75, 0.45]]) box(s, s, 0.18, PIP[k], x + px, 5.0 + py, z); }
    for (let k = 0; k < 6; k++) { const z = -D / 2 + 3 + k * 4.8; if (z > D / 2 - 2) continue; box(W + 0.32, 5.0, 3.2, CARD[k % 5], 0, 5.0, z).box(W + 0.36, 1.3, 1.3, PIP[(k + 2) % 5], 0, 5.0, z); }
    box(W + 0.3, 0.18, D + 0.3, GLASS, 0, HH - 1.95, 0, { e: true }).box(W + 0.3, 0.18, D + 0.3, GLASS, 0, HH - 0.7, 0, { e: true });
    // the doors (gold frame) + the red carpet out to the kerb
    box(4.4, 2.8, 0.2, "#7A5A2A", 0, 1.4, zf + 0.24);
    box(4.9, 0.3, 0.3, TRIM, 0, 2.95, zf + 0.26);
    box(3.2, 0.04, SITE.canopy + 0.8, RED, 0, 0.03, zf + (SITE.canopy + 0.8) / 2);
    // palms in gold planters + flags along the front
    for (const x of [-11.5, -7.5, 7.5, 11.5]) {
        box(1.4, 0.9, 1.4, TRIM, x, 0.45, zf + 1.4).box(0.35, 4.2, 0.35, "#8D6E63", x, 2.9, zf + 1.4);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; box(2.4, 0.18, 0.6, "#2E7D32", x + Math.cos(a) * 1.0, 5.0 - (k % 2) * 0.15, zf + 1.4 + Math.sin(a) * 1.0); }
    }
    for (const [x, c] of [[-9.5, RED], [-9.0, TRIM], [9.0, BODY], [9.5, RED]]) box(0.1, 6, 0.1, "#ECEFF1", x, 3, zf + 3.4).box(1.1, 0.7, 0.04, c, x + 0.6, 5.5, zf + 3.4);
    // the marquee pylon at the front corner + its crown
    box(1.4, 8.5, 1.4, RED, -W / 2 + 1.6, 4.25, zf + 1.6);
    box(1.0, 1.0, 1.0, TRIM, -W / 2 + 1.6, 9.0, zf + 1.6);
    // the entrance TOWER over the doors (taller than the hall, gold fins + a crown) — the landmark's silhouette
    box(13, 7.5, 9, BODY, 0, HH + 3.75, zf - 4.5);
    box(13.6, 0.5, 9.6, TRIM, 0, HH + 7.75, zf - 4.5);
    for (const x of [-6.3, 6.3]) box(0.4, 7.2, 0.5, TRIM, x, HH + 3.6, zf + 0.05);
    box(4, 1.6, 4, TRIM, 0, HH + 8.8, zf - 4.5);
    // the VALET stand under the canopy (a podium + the key box on its post)
    box(0.9, 1.1, 0.6, RED, 4.2, 0.55, zf + SITE.canopy - 1.4).box(1.0, 0.08, 0.7, TRIM, 4.2, 1.14, zf + SITE.canopy - 1.4);
    box(0.08, 1.9, 0.08, TRIM, 4.9, 0.95, zf + SITE.canopy - 1.4).box(0.5, 0.6, 0.15, "#2A2030", 4.9, 1.9, zf + SITE.canopy - 1.4);
    // the tall roadside sign: a pole you see from the highway (the sign face itself is a canvas plane below)
    box(0.9, POLE.h, 0.9, RED, POLE.x, POLE.h / 2, POLE.z);
    box(POLE.w + 0.6, POLE.sh + 0.6, 0.8, TRIM, POLE.x, POLE.h + POLE.sh / 2 - 0.3, POLE.z);
    const g = new THREE.Group(); g.name = "CasinoBuilding";
    for (const { color, o, list } of groups.values()) {
        const merged = mergeGeometries(list, false); for (const x of list) x.dispose();
        const m = o.e ? new THREE.MeshBasicMaterial({ color, toneMapped: false }) : new THREE.MeshStandardMaterial({ color, roughness: color === "#E0B23A" ? 0.35 : 0.8, metalness: color === "#E0B23A" ? 0.6 : 0.05 });
        // (coming out of the door the lens can stand right behind a palm: its trunk was the whole picture until she moved. The palms open along the
        //  line of sight, like the pillars; the pylon and the poles only right at the lens)
        if (/8D6E63|2E7D32/i.test(color)) seeThrough(m, { all: true }); else if (color === RED || color === TRIM) seeThrough(m, { near: true });
        B.mats.push(m);
        const mesh = new THREE.Mesh(merged, m); mesh.name = "casino_" + color; mesh.castShadow = !o.e && color === "#3A1F5C"; mesh.receiveShadow = !o.e;
        g.add(mesh);
    }
    // THE CANOPY over the drive-up: a curved (half-round) slab on two gold pillars, gold rim, a warm lit underside
    {
        const R = SITE.canopy + 0.6, cz = zf + 0.2;
        const slab = new THREE.CylinderGeometry(R, R, 0.5, 28, 1, false, -Math.PI / 2, Math.PI); slab.scale(1.15, 1, 1);
        const rim = new THREE.CylinderGeometry(R + 0.15, R + 0.15, 0.22, 28, 1, true, -Math.PI / 2, Math.PI); rim.scale(1.15, 1, 1);
        const under = new THREE.CircleGeometry(R - 0.3, 28, 0, Math.PI); under.rotateX(Math.PI / 2); under.scale(1.15, 1, 1);
        const mats = [new THREE.MeshStandardMaterial({ color: "#1E3A8A", roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: "#E0B23A", roughness: 0.35, metalness: 0.6, side: THREE.DoubleSide }), new THREE.MeshBasicMaterial({ color: "#FFE9B0", toneMapped: false, side: THREE.DoubleSide })];
        B.mats.push(...mats);
        const a = new THREE.Mesh(slab, mats[0]); a.position.set(0, 4.75, cz); a.castShadow = true;
        const b = new THREE.Mesh(rim, mats[1]); b.position.set(0, 5.05, cz);
        const c = new THREE.Mesh(under, mats[2]); c.position.set(0, 4.48, cz);
        g.add(a, b, c);
        // (a pillar is as wide as she is: between the lens and her at the door it hid all of her on a phone. It opens along the line of sight, like a lamp post)
        const gold = seeThrough(new THREE.MeshStandardMaterial({ color: "#E0B23A", roughness: 0.35, metalness: 0.6 }), { all: true }); B.mats.push(gold);
        for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.5, 12), gold); p.name = "casinoPillar"; p.position.set(sx * 6.2, 2.25, cz + R * 0.55); g.add(p); }
    }
    // the big sign across the front, over the canopy
    const st = signTex(1024, 192, (c, w, h) => {
        c.fillStyle = "#8E1B1B"; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#FFD54F"; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
        for (let x = 22; x < w - 10; x += 34) for (const y of [16, h - 16]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = "#FFF3C4"; c.fill(); }
        swirl(c, 112, h / 2, 60, "#FFD54F");
        c.textAlign = "center"; c.textBaseline = "middle";
        c.lineJoin = "round"; c.lineWidth = 10; c.strokeStyle = "#3E0A0A"; c.font = `800 96px ${FONT}`; c.strokeText(NAME.toUpperCase(), w / 2 + 60, h / 2 - 14);
        c.fillStyle = "#FFE57F"; c.fillText(NAME.toUpperCase(), w / 2 + 60, h / 2 - 14);
        c.fillStyle = "#FFFFFF"; c.font = `700 32px ${FONT}`; c.fillText(TAG, w / 2 + 60, h / 2 + 54);
    });
    const sm = new THREE.MeshBasicMaterial({ map: st, toneMapped: false }); B.mats.push(sm, st);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 2.4), sm); sign.position.set(0, HH + 4.2, zf + 0.32); sign.name = "CasinoSign"; g.add(sign);
    // the pylon's face (a 🎰 + the name, both sides)
    const pt = signTex(256, 1024, (c, w, h) => {
        c.fillStyle = "#8E1B1B"; c.fillRect(0, 0, w, h); c.strokeStyle = "#FFD54F"; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
        c.textAlign = "center"; c.textBaseline = "middle"; drawSymbol(c, "seven", w / 2, 150, 150);
        c.fillStyle = "#FFD54F"; c.font = `700 104px ${FONT}`;
        [..."CASINO"].forEach((ch, i) => c.fillText(ch, w / 2, 330 + i * 128));
    });
    const pm = new THREE.MeshBasicMaterial({ map: pt, toneMapped: false, side: THREE.DoubleSide }); B.mats.push(pm, pt);
    const py = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4.8), pm); py.position.set(-W / 2 + 1.6, 5.4, zf + 2.32); g.add(py);
    // the roadside sign's face (both sides, the same canvas as the tower's)
    const rs = new THREE.Mesh(new THREE.PlaneGeometry(POLE.w, POLE.sh), readBoth(new THREE.MeshBasicMaterial({ map: st, toneMapped: false })));
    B.mats.push(rs.material); rs.position.set(POLE.x, POLE.h + POLE.sh / 2 - 0.3, POLE.z + 0.42); rs.name = "CasinoRoadSign"; g.add(rs);
    // THE MARQUEE: bulbs round the canopy's edge + along the tower's top — one instanced mesh, a light that chases
    const bulbs = [];
    { const R = SITE.canopy + 0.85; for (let a = -Math.PI / 2 + 0.05; a <= Math.PI / 2 - 0.05; a += 0.07) bulbs.push([Math.sin(a) * R * 1.15, 4.75, zf + 0.2 + Math.cos(a) * R]); }
    for (let x = -6.6; x <= 6.6 + 1e-6; x += 0.55) bulbs.push([x, HH + 7.35, zf + 0.35]);
    const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }), bulbs.length);
    const M = new THREE.Matrix4();
    bulbs.forEach((b, i) => { M.makeTranslation(b[0], b[1], b[2]); bm.setMatrixAt(i, M); bm.setColorAt(i, new THREE.Color("#FFE082")); });
    bm.name = "CasinoMarquee"; B.mats.push(bm.material, bm.geometry); g.add(bm);
    B.bulbs = bm;
    // "closed for renovations": a banner over the doors + a striped barrier (shown with the 18+ switch off)
    const ct = signTex(512, 128, (c, w, h) => {
        c.fillStyle = "#FFEB3B"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#111"; for (let x = -h; x < w; x += 48) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 24, h); c.lineTo(x + 24 + h, 0); c.lineTo(x + h, 0); c.fill(); }
        c.fillStyle = "#FFEB3B"; c.fillRect(20, 26, w - 40, h - 52);
        c.fillStyle = "#111"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 44px ${FONT}`; c.fillText("CLOSED FOR RENOVATIONS", w / 2, h / 2 + 2, w - 64);
    });
    const cm = new THREE.MeshBasicMaterial({ map: ct }); B.mats.push(cm, ct);
    const closed = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), cm); closed.position.set(0, 2.2, zf + 1.4); closed.name = "CasinoClosed"; g.add(closed);
    B.closed = closed;
    return g;
}

/** Our colliders (circles round the walls + the canopy's pillars + the pylon), in world space. */
function collidersAt(at) {
    const out = [], c = Math.cos(at.h), s = Math.sin(at.h);
    const w = (x, z, r) => out.push({ x: at.x + x * c + z * s, z: at.z - x * s + z * c, r, kind: "house" });
    const step = 2.0, r = 1.2, zf = D / 2;
    for (let x = -W / 2 + r; x <= W / 2 - r + 1e-6; x += step) { w(x, zf - r + 0.4, r); w(x, -zf + r - 0.4, r); }
    for (let z = -zf + r; z <= zf - r + 1e-6; z += step) { w(-W / 2 + r - 0.4, z, r); w(W / 2 - r + 0.4, z, r); }
    for (const sx of [-1, 1]) w(sx * (6 - 0.6), zf + SITE.canopy - 0.2, 0.55);
    w(-W / 2 + 1.6, zf + 1.6, 1.0);
    w(POLE.x, POLE.z, 0.6);
    w(4.2, zf + SITE.canopy - 1.4, 0.55);
    return out;
}
/** World point of a building-frame (x, z) — for the door, the valet, tests. */
export function worldOf(x, z) {
    const at = B.at; if (!at) return null;
    const c = Math.cos(at.h), s = Math.sin(at.h);
    return { x: at.x + x * c + z * s, z: at.z - x * s + z * c, h: at.h };
}
function dropCols() {
    if (B.chunk) B.chunk.colliders = B.chunk.colliders.filter(c => !B.cols.includes(c));
    B.chunk = null; B.cols = [];
}
function addCols() {
    const w = ctx.world, P = ctx.airport && ctx.airport.planned;
    if (!w || !B.at || !P || (w.district && !w.district.keepHighway)) return;
    const n = w.road && w.road.nearest ? w.road.nearest(B.at.x, B.at.z, P.s + 330, {}) : null;
    const ch = n && w.chunks && w.chunks.get(Math.floor(n.s / 200));
    if (!ch) return;
    if (ch === B.chunk && B.cols.length && B.cols.every(c => ch.colliders.includes(c))) return;
    dropCols();
    B.cols = collidersAt(B.at);
    for (const c of B.cols) ch.colliders.push(c);
    B.chunk = ch;
}
on("chunk:build", () => { if (B.chunk && !B.chunk.colliders.includes(B.cols[0])) B.chunk = null; });

/** Keep the building on the landside while it's built (it drops + rebuilds as she drives the lap) — index.js calls this
 *  ~once a second. show: false (Dina's mode) takes it away. → true while it stands. */
export function place(show, closed) {
    const A = ctx.airport;
    const at = show && A && A.on && A.at && ctx.scene ? A.at(SITE.f, SITE.r) : null;
    if (!at) {
        if (B.group) B.group.removeFromParent();
        dropCols(); B.at = null;
        return false;
    }
    if (!B.group) B.group = build();
    // (the airport's own "toward the road" yaw = our +z out of the front door: toward the aisle and the highway)
    B.at = { x: at.x, z: at.z, h: at.h };
    if (B.group.parent !== ctx.scene) ctx.scene.add(B.group);
    B.group.position.set(at.x, 0, at.z); B.group.rotation.set(0, at.h, 0);
    B.closed.visible = !!closed;
    // the valet at his stand (a person, made once the people's model is there)
    if (!B.valet && models.npcMan) {
        B.valet = spawnPerson("npcMan", { colors: { Top: "#C62828", Bottom: "#212121" } });
        B.valet.obj.position.set(4.2, 0, D / 2 + SITE.canopy - 0.75); B.valet.obj.rotation.y = 0; B.valet.obj.name = "CasinoValet";
        B.group.add(B.valet.obj);
    }
    addCols();
    return true;
}
/** The door, on the red carpet just outside it: { x, z, nx, nz, ux, uz } (n = out of the door), or null. */
export function doorAt() {
    const p = worldOf(0, D / 2 + 1.0);
    if (!p) return null;
    const nx = Math.sin(p.h), nz = Math.cos(p.h);
    return { x: p.x, z: p.z, nx, nz, ux: nz, uz: -nx };
}
/** The marquee's chase (index.js calls it every frame near the building): every third bulb lit, stepping along ~8 times a
 *  second; brighter at night. Only touches colours when the step changes. */
const C1 = new THREE.Color("#FFF8E1"), C2 = new THREE.Color("#8D6E3A");
export function chase(t, dt = 1 / 30) {
    const bm = B.bulbs; if (!bm || !B.group || !B.group.parent) return;
    if (B.valet) { try { B.valet.update(dt, { talk: Math.floor(t / 4) % 3 === 0 }); } catch (e) { /* */ } }
    const k = Math.floor(t * 8) % 3;
    if (k === B.chase) return;
    B.chase = k;
    for (let i = 0; i < bm.count; i++) bm.setColorAt(i, (i % 3) === k ? C1 : C2);
    bm.instanceColor.needsUpdate = true;
}
on("title", () => { if (B.group) B.group.removeFromParent(); dropCols(); B.at = null; });
export const buildingDebug = { B, collidersAt, worldOf };
