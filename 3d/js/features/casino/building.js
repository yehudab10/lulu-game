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
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx, on } from "../../core/ctx.js";
import { SITE, NAME, TAG } from "./data.js";

const B = { group: null, closed: null, cols: [], chunk: null, at: null, door: null, mats: [], bulbs: null, chase: -1 };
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
    // the shell + the roof's gold edge + the plinth
    box(W, HH, D, "#3A1F5C", 0, HH / 2, 0);
    box(W + 0.6, 0.6, D + 0.6, "#E0B23A", 0, HH + 0.3, 0);
    box(W + 0.4, 0.5, D + 0.4, "#2A2030", 0, 0.25, 0);
    // the glass front: a lit band either side of the doors + a strip of gold pilasters
    box(W - 2, 3.6, 0.12, "#FFD98A", 0, 2.3, zf + 0.06, { e: true });
    for (let x = -W / 2 + 1; x <= W / 2 - 1 + 1e-6; x += 3.25) box(0.35, 4.4, 0.4, "#E0B23A", x, 2.2, zf + 0.15);
    // the doors (dark glass, gold frame) + the red carpet out to the kerb
    box(4.4, 3.2, 0.2, "#151826", 0, 1.6, zf + 0.22);
    box(4.9, 0.3, 0.3, "#E0B23A", 0, 3.3, zf + 0.25);
    box(3.2, 0.04, SITE.canopy + 0.8, "#B71C1C", 0, 0.03, zf + (SITE.canopy + 0.8) / 2);
    // the porte-cochère: a slab on two pillars, gold edge, a warm lit underside
    const cz = zf + SITE.canopy / 2 + 0.3, cw = 12;
    box(cw, 0.55, SITE.canopy, "#3A1F5C", 0, 4.7, cz);
    box(cw + 0.3, 0.25, SITE.canopy + 0.3, "#E0B23A", 0, 5.05, cz);
    box(cw - 1, 0.05, SITE.canopy - 1, "#FFE9B0", 0, 4.41, cz, { e: true });
    for (const s of [-1, 1]) box(0.7, 4.5, 0.7, "#E0B23A", s * (cw / 2 - 0.6), 2.25, zf + SITE.canopy - 0.2);
    // the marquee pylon at the front corner, its lit faces + crown
    box(1.4, 8.5, 1.4, "#2A2030", -W / 2 + 1.6, 4.25, zf + 1.6);
    box(1.0, 1.0, 1.0, "#E0B23A", -W / 2 + 1.6, 9.0, zf + 1.6);
    // a row of bulbs under the roof edge (one emissive strip)
    box(W - 0.4, 0.18, 0.12, "#FFF3C4", 0, HH - 0.45, zf + 0.06, { e: true });
    // the entrance TOWER over the doors (taller than the hall, gold fins + a crown) — the landmark's silhouette
    box(13, 7.5, 9, "#3A1F5C", 0, HH + 3.75, zf - 4.5);
    box(13.6, 0.5, 9.6, "#E0B23A", 0, HH + 7.75, zf - 4.5);
    for (const x of [-6.2, -3.1, 0, 3.1, 6.2]) box(0.4, 7.2, 0.5, "#E0B23A", x, HH + 3.6, zf + 0.05);
    box(4, 1.6, 4, "#E0B23A", 0, HH + 8.8, zf - 4.5);
    // the VALET stand under the canopy (a podium + the key box on its post)
    box(0.9, 1.1, 0.6, "#B71C1C", 4.2, 0.55, zf + SITE.canopy - 1.4).box(1.0, 0.08, 0.7, "#E0B23A", 4.2, 1.14, zf + SITE.canopy - 1.4);
    box(0.08, 1.9, 0.08, "#E0B23A", 4.9, 0.95, zf + SITE.canopy - 1.4).box(0.5, 0.6, 0.15, "#2A2030", 4.9, 1.9, zf + SITE.canopy - 1.4);
    // the tall roadside sign: a pole you see from the highway (the sign face itself is a canvas plane below)
    box(0.9, POLE.h, 0.9, "#2A2030", POLE.x, POLE.h / 2, POLE.z);
    box(POLE.w + 0.6, POLE.sh + 0.6, 0.8, "#E0B23A", POLE.x, POLE.h + POLE.sh / 2 - 0.3, POLE.z);
    const g = new THREE.Group(); g.name = "CasinoBuilding";
    for (const { color, o, list } of groups.values()) {
        const merged = mergeGeometries(list, false); for (const x of list) x.dispose();
        const m = o.e ? new THREE.MeshBasicMaterial({ color, toneMapped: false }) : new THREE.MeshStandardMaterial({ color, roughness: color === "#E0B23A" ? 0.35 : 0.8, metalness: color === "#E0B23A" ? 0.6 : 0.05 });
        B.mats.push(m);
        const mesh = new THREE.Mesh(merged, m); mesh.name = "casino_" + color; mesh.castShadow = !o.e && color === "#3A1F5C"; mesh.receiveShadow = !o.e;
        g.add(mesh);
    }
    // the big sign across the front, over the canopy
    const st = signTex(1024, 192, (c, w, h) => {
        c.fillStyle = "#1A0E2E"; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#E0B23A"; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
        swirl(c, 110, h / 2, 62, "#FF4F9A");
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = "#FFD54F"; c.font = `700 92px ${FONT}`; c.fillText(NAME.toUpperCase(), w / 2 + 60, h / 2 - 16);
        c.fillStyle = "#F3E5F5"; c.font = `600 34px ${FONT}`; c.fillText(TAG, w / 2 + 60, h / 2 + 52);
    });
    const sm = new THREE.MeshBasicMaterial({ map: st, toneMapped: false }); B.mats.push(sm, st);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.3), sm); sign.position.set(0, HH + 4.6, zf + 0.32); sign.name = "CasinoSign"; g.add(sign);
    // the pylon's face (a 🎰 + the name, both sides)
    const pt = signTex(256, 1024, (c, w, h) => {
        c.fillStyle = "#1A0E2E"; c.fillRect(0, 0, w, h); c.strokeStyle = "#E0B23A"; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12);
        c.textAlign = "center"; c.textBaseline = "middle"; c.font = `140px ${FONT}`; c.fillText("🎰", w / 2, 150);
        c.fillStyle = "#FFD54F"; c.font = `700 104px ${FONT}`;
        [..."CASINO"].forEach((ch, i) => c.fillText(ch, w / 2, 330 + i * 128));
    });
    const pm = new THREE.MeshBasicMaterial({ map: pt, toneMapped: false, side: THREE.DoubleSide }); B.mats.push(pm, pt);
    const py = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4.8), pm); py.position.set(-W / 2 + 1.6, 5.4, zf + 2.32); g.add(py);
    // the roadside sign's face (both sides, the same canvas as the tower's)
    const rs = new THREE.Mesh(new THREE.PlaneGeometry(POLE.w, POLE.sh), new THREE.MeshBasicMaterial({ map: st, toneMapped: false, side: THREE.DoubleSide }));
    B.mats.push(rs.material); rs.position.set(POLE.x, POLE.h + POLE.sh / 2 - 0.3, POLE.z + 0.42); rs.name = "CasinoRoadSign"; g.add(rs);
    // THE MARQUEE: bulbs round the canopy's edge + along the tower's top — one instanced mesh, a light that chases
    const bulbs = [];
    const cz0 = zf + 0.3, cz1 = zf + SITE.canopy + 0.3, cx = 6.15, by = 4.72;
    for (let x = -cx; x <= cx + 1e-6; x += 0.5) bulbs.push([x, by, cz1]);
    for (let z = cz1 - 0.5; z >= cz0; z -= 0.5) { bulbs.push([-cx, by, z]); bulbs.push([cx, by, z]); }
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
        c.fillStyle = "#111"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 44px ${FONT}`; c.fillText("CLOSED FOR RENOVATIONS", w / 2, h / 2 + 2);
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
export function chase(t) {
    const bm = B.bulbs; if (!bm || !B.group || !B.group.parent) return;
    const k = Math.floor(t * 8) % 3;
    if (k === B.chase) return;
    B.chase = k;
    for (let i = 0; i < bm.count; i++) bm.setColorAt(i, (i % 3) === k ? C1 : C2);
    bm.instanceColor.needsUpdate = true;
}
on("title", () => { if (B.group) B.group.removeFromParent(); dropCols(); B.at = null; });
export const buildingDebug = { B, collidersAt, worldOf };
