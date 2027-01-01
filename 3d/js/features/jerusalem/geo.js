// features/jerusalem/geo.js — a tiny merged-geometry builder for the code-built pieces (the shuk's stalls, Ben Yehuda's
// tables, the walls, the Old City): parts in the town's LOCAL frame, each with a vertex colour, merged into ONE mesh per
// material (`solid` / `glow`). A few draw calls for a whole district; nothing per frame.
import * as THREE from "three";
import { needs } from "../../core/ahead.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const RAW = typeof location !== "undefined" && new URLSearchParams(location.search).get("sift") === "0";      // (?sift=0: everything, to compare)
import { watch } from "../town/detail.js";
import { seeThrough, LEAF_FLAG } from "../../core/seethrough.js";

const _c = new THREE.Color();
/** 🙈 The triangles nobody can ever see, taken out of a piece without an index (ci/polish-away: they were a third of Israel's).
 *  keep(p, i, ny, nx, nz) → stays? (p: positions, i: the triangle's first number, n: which way it faces) */
export function sift(g, keep) {
    if (RAW) return g;
    const P = g.attributes.position.array, N = g.attributes.normal.array, n = P.length / 9, stay = [];
    for (let t = 0; t < n; t++) if (keep(P, t * 9, N[t * 9 + 1], N[t * 9], N[t * 9 + 2])) stay.push(t);
    if (stay.length === n) return g;
    for (const [k, a] of Object.entries(g.attributes)) { const w = a.itemSize * 3, out = new Float32Array(stay.length * w); stay.forEach((t, j) => out.set(a.array.subarray(t * w, t * w + w), j * w)); g.setAttribute(k, new THREE.BufferAttribute(out, a.itemSize)); }
    return g;
}
/** What lies on the ground: no undersides, and of something as flat as a line of paint only its top. */
function grounded(g) {
    g.computeBoundingBox(); const b = g.boundingBox, lo = b.min.y, hi = b.max.y; g.boundingBox = null; if (lo > 0.16 || lo < -1) return g;
    const flat = hi < 0.2 && hi - lo < 0.03;
    return sift(g, (p, i, ny) => flat ? ny > 0.5 : ny > -0.9 || p[i + 1] > 0.16);
}
/** A block's pieces against its solid boxes ([x0, x1, y0, y1, z0, z1]…): a triangle with all three corners INSIDE one (4 mm and more: the
 *  box's own faces stay) is in a wall; the ends of a bar thinner than 13 cm go too. */
export function hidden(g, solids) {
    const E = -0.004;
    return sift(g, (p, i) => {
        for (const s of solids) { let k = 0; while (k < 9 && p[i + k] > s[0] - E && p[i + k] < s[1] + E && p[i + k + 1] > s[2] - E && p[i + k + 1] < s[3] + E && p[i + k + 2] > s[4] - E && p[i + k + 2] < s[5] + E) k += 3; if (k === 9) return false; }
        const w = a => Math.max(p[i + a], p[i + 3 + a], p[i + 6 + a]) - Math.min(p[i + a], p[i + 3 + a], p[i + 6 + a]);
        return Math.max(w(0), w(1), w(2)) > 0.13;
    });
}
/** Scenery round a place she can't leave ([x0, x1, z0, z1]): only the sides that face somewhere she can stand (up to 12 m high). */
export function facing(g, [x0, x1, z0, z1], top = 12) {
    return sift(g, (p, i, ny, nx, nz) => { const x = nx > 0 ? x1 : x0, z = nz > 0 ? z1 : z0, y = ny > 0 ? top : 0; return (x - p[i]) * nx + (y - p[i + 1]) * ny + (z - p[i + 2]) * nz > 0; });
}
// ── a box, a post: placed straight from a ready list of corners (ci/glowup6: a whole geometry made, indexed, turned and unindexed for each of a room's
// hundreds of them was a third of the freeze on the way in) ──
const READY = new Map();
function ready(key, make) {
    let t = READY.get(key); if (t) return t;
    const g = make(), f = g.toNonIndexed(); t = { p: f.attributes.position.array, n: f.attributes.normal.array }; g.dispose(); f.dispose();
    if (READY.size > 400) READY.clear(); READY.set(key, t); return t;
}
const UNIT = () => new THREE.BoxGeometry(1, 1, 1);
/** Scaled, turned (about x, then z, then y, as the rotate calls did), put at x, y, z. */
function placed({ p, n }, sx, sy, sz, rx, rz, ry, x, y, z) {
    const N = p.length, P = new Float32Array(N), Q = new Float32Array(N), cx = Math.cos(rx), ax = Math.sin(rx), cz = Math.cos(rz), az = Math.sin(rz), cy = Math.cos(ry), ay = Math.sin(ry);
    for (let i = 0; i < N; i += 3) for (let k = 0; k < 2; k++) {
        const A = k ? n : p; let a = A[i], b = A[i + 1], c = A[i + 2], t; if (!k) { a *= sx; b *= sy; c *= sz; }
        if (rx) { t = b * cx - c * ax; c = b * ax + c * cx; b = t; } if (rz) { t = a * cz - b * az; b = a * az + b * cz; a = t; } if (ry) { t = a * cy + c * ay; c = -a * ay + c * cy; a = t; }
        if (k) { Q[i] = a; Q[i + 1] = b; Q[i + 2] = c; } else { P[i] = a + x; P[i + 1] = b + y; P[i + 2] = c + z; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(Q, 3)); return g;
}
/** A tree or a thin pole (what a Parts call gave back): cut away while it stands between the lens and her, like every tree and pole at home
 *  (core/seethrough.js) — a fig tree on Rothschild hid the whole of her. Only for the `solid` paint below. */
export function thin(...gs) { for (const g of gs) { const c = g.attributes.color; if (c) for (let i = 0; i < c.count; i++) c.setX(i, c.getX(i) + LEAF_FLAG); } }
export class Parts {
    constructor() { this.lists = {}; this.tris = 0; }
    /** Add geometry g (already placed) in colour `hex` to list `look`. */
    add(g, hex, look = "solid") {
        if (g.index) g = g.toNonIndexed();
        g.deleteAttribute("uv"); grounded(g);
        if (!g.attributes.position.count) return g;
        _c.set(hex);
        const n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        (this.lists[look] || (this.lists[look] = [])).push(g);
        this.tris += n / 3;
        return g;
    }
    box(w, h, d, x, y, z, hex, { ry = 0, rx = 0, rz = 0, look = "solid" } = {}) {
        const g = placed(ready("box", UNIT), w, h, d, rx, rz, ry, x, y, z);
        return this.add(g, hex, look);
    }
    cyl(r0, r1, h, x, y, z, hex, seg = 8, { ry = 0, rx = 0, rz = 0, look = "solid", open = false, arc = Math.PI * 2 } = {}) {
        const g = placed(ready(`${r0},${r1},${h},${seg},${open},${arc}`, () => new THREE.CylinderGeometry(r0, r1, h, seg, 1, open, 0, arc)), 1, 1, 1, rx, rz, ry, x, y, z);
        return this.add(g, hex, look);
    }
    sphere(r, x, y, z, hex, { sy = 1, look = "solid", seg = 7 } = {}) {
        const g = new THREE.SphereGeometry(r, seg, Math.max(4, seg - 2)); g.scale(1, sy, 1); g.translate(x, y, z);
        return this.add(g, hex, look);
    }
    cone(r, h, x, y, z, hex, seg = 7, look = "solid") { const g = new THREE.ConeGeometry(r, h, seg); g.translate(x, y, z); return this.add(g, hex, look); }
    /** A round arch over a span (x along u, local): a half-ring of `seg` boxes from (cx − r) to (cx + r) at height y0, depth d. */
    arch(cx, cz, ry, r, y0, d, thick, hex, seg = 9) {
        for (let i = 0; i < seg; i++) {
            const a = Math.PI * (i + 0.5) / seg, len = Math.PI * r / seg + 0.05;
            const g = new THREE.BoxGeometry(len, thick, d);
            g.rotateZ(a + Math.PI / 2);          // (along the ring's tangent there)
            g.translate(Math.cos(a) * r, y0 + Math.sin(a) * r, 0);
            g.rotateY(ry); g.translate(cx, 0, cz);
            this.add(g, hex);
        }
    }
    /** → the meshes (one per look), added to `group`; the caller disposes geometries + materials with dispose().
     *  `cell` (metres): one mesh per block of the ground instead of one for the whole place, so the camera and the sun's
     *  shadow pass each leave out the blocks they can't see (ci/polish-away: Tel Aviv's one mesh was 230,000 triangles,
     *  drawn twice a frame whichever way she looked). A block with next to nothing in it joins the block beside it. */
    build(group, mats, o) { const it = this.slices(group, mats, o); let q; do q = it.next(); while (!q.done); return q.value; }
    /** …the same, a mesh at a time, for who builds ahead of her (features/coney/index.js › pieces). */
    *slices(group, mats, { cell = 0 } = {}) {
        const out = [];
        for (const [look, list] of Object.entries(this.lists)) {
            if (!list.length) continue;
            for (const part of cell ? blocks(list, cell) : [list]) {
                const g = mergeGeometries(part, false), glue = []; let v = 0;
                for (const x of part) { if (x.userData.whole) glue.push([v, x.userData.whole]); v += x.attributes.position.count; }
                const m = new THREE.Mesh(g, mats[look] || mats.solid);
                m.castShadow = look === "solid"; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = "Jlm_" + look; m.userData.cell = part.cell || null; if (glue.length) m.userData.glue = glue;
                group.add(m); out.push(m); watch(m); yield;
            }
            for (const x of list) x.dispose();
        }
        this.lists = {};
        return out;
    }
}
/** The parts sorted into square blocks of the ground by where their middle stands → lists of parts. */
const FEW = 500;                  // (triangles: a block with fewer isn't worth a draw of its own)
function blocks(list, cell) {
    const B = new Map();
    for (const g of list) {
        const p = g.attributes.position.array; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (let i = 0; i < p.length; i += 3) { if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i]; if (p[i + 2] < z0) z0 = p[i + 2]; if (p[i + 2] > z1) z1 = p[i + 2]; }
        // (something as wide as a block — a wall, a hill — would blow its block's bounds up: those share one of their own)
        const wide = Math.max(x1 - x0, z1 - z0) > cell, i = Math.floor((x0 + x1) / 2 / cell), k = Math.floor((z0 + z1) / 2 / cell), key = wide ? "wide" : i + ":" + k;
        let b = B.get(key); if (!b) B.set(key, b = { i, k, wide, n: 0, list: [] });
        b.list.push(g); b.n += p.length / 9;
    }
    const all = [...B.values()], big = all.filter(b => b.n >= FEW && !b.wide);
    if (!big.length) return [list];
    const out = new Set(big);
    for (const b of all) {
        if (b.n >= FEW) { out.add(b); continue; }
        let to = null, d = Infinity;
        if (!b.wide) for (const q of big) { const e = Math.hypot(q.i - b.i, q.k - b.k); if (e < d) { d = e; to = q; } }
        if (to && d < 1.5) to.list = to.list.concat(b.list); else out.add(b);
    }
    return [...out].map(b => { b.list.cell = b.wide ? null : [b.i, b.k]; return b.list; });
}
/** Small things (people, tables, sunbeds) nobody can make out from far off: → tick(), hides each mesh past `far` metres of the lens
 *  (`show(mesh)` = whether they're out at all). Built with `cell`, so it goes block by block. */
export function nearOnly(meshes, far, lens, show = () => true) {
    const S = new THREE.Vector3(); let k = 0;
    return () => {
        if (k++ % 8) return; const c = lens(), R = typeof far === "function" ? far() : far;
        for (const m of meshes) { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); S.copy(g.boundingSphere.center).applyMatrix4(m.matrixWorld); m.visible = show(m) && (!c || S.distanceTo(c) < R + g.boundingSphere.radius); }
    };
}
let MATS = null;
/** The shared materials (made once, never disposed: every Jerusalem build uses them). */
export function mats() {
    if (MATS) return MATS;
    MATS = {
        solid: seeThrough(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })),
        shiny: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.2 }),
        glow: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: new THREE.Color("#FFE0A0"), emissiveIntensity: 0.35 }),
    };
    return MATS;
}
// (the street's little scenes at home stand in it too — features/hands — within the first seconds: its shader is built while the title stands there, core/ahead.js)
needs("play", () => { const P = new Parts(); P.box(1, 1, 1, 0, 0, 0, "#ffffff"); return P.build(new THREE.Group(), mats())[0]; });
/** Dispose the meshes a build() made (their geometries; the materials are shared). */
export function drop(group) {
    if (!group) return;
    group.removeFromParent();
    group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}

// ── 🧍 people, merged (ci/jerusalem2: the café tables, the busker's ring, the tour group, the tram stops, the shuk) ──
// A simple figure (~250 triangles): legs or a skirt, a torso, arms, a head with hair, an optional hat — added to a Parts
// list, so a whole street of them is part of ONE draw call. Static: no rig, no bubble, no ✋.
export const SKIN = ["#E0B48C", "#C99A6E", "#8D5524", "#F1C9A5", "#B07A50"];
export const HAIR = ["#3E2723", "#212121", "#5D4037", "#8D6E63", "#C49A6C", "#1B1B1B"];
export const TOPS = ["#F4EDE0", "#1F5E8C", "#8D3B2E", "#2E7D32", "#263238", "#FFB74D", "#6A1B9A", "#FFFFFF", "#455A64", "#E57373"];
export const BOTTOMS = ["#263238", "#283593", "#212121", "#5D4037", "#455A64", "#1A237E"];
let whole = 0;
const _pm = new THREE.Matrix4(), _pr = new THREE.Matrix4();
/** A person at (x, z) facing ry (+z when 0) into parts P. o: { top, bottom, skin, hair, hat, skirt, sit, arms: "down" | "up" | "guitar" | "flag", s (scale), seed } */
export function person(P, x, z, ry, o = {}) {
    const n = o.seed != null ? o.seed : Math.abs(Math.round(x * 7 + z * 13));
    const top = o.top || TOPS[n % TOPS.length], bot = o.bottom || BOTTOMS[(n >> 1) % BOTTOMS.length];
    const skin = o.skin || SKIN[(n >> 2) % SKIN.length], hair = o.hair || HAIR[(n >> 3) % HAIR.length], s = o.s || 1;
    _pm.makeRotationY(ry).premultiply(_pr.makeTranslation(x, o.y || 0, z));
    if (s !== 1) _pm.multiply(_pr.makeScale(s, s, s));
    // (one = one person: head, body and legs come and go together far off — town/detail.js › glue; the arms are small pieces of their own)
    const one = ++whole; let arm = false;
    const put = (g, hex) => { g.applyMatrix4(_pm); const q = P.add(g, hex); if (!arm) q.userData.whole = one; };
    const bx = (w, h, d, px, py, pz, hex, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(px, py, pz); put(g, hex); };
    const sit = !!o.sit, hip = sit ? 0.48 : 0.86;
    if (sit) { for (const sx of [-0.1, 0.1]) { bx(0.15, 0.15, 0.48, sx, hip, 0.2, bot); bx(0.14, hip, 0.15, sx, hip / 2, 0.42, bot); } }
    else if (o.skirt) { const g = new THREE.CylinderGeometry(0.17, 0.27, 0.66, 7); g.translate(0, 0.58, 0); put(g, bot); for (const sx of [-0.08, 0.08]) bx(0.1, 0.28, 0.1, sx, 0.14, 0, "#3A3A3A"); }
    else for (const sx of [-0.1, 0.1]) bx(0.15, hip, 0.17, sx, hip / 2, 0, bot);
    bx(0.42, 0.62, 0.24, 0, hip + 0.31, 0, top);
    const arms = o.arms || "down"; arm = true;
    for (const sx of [-1, 1]) {
        if (arms === "up" || (arms === "flag" && sx > 0)) bx(0.1, 0.62, 0.12, sx * 0.27, hip + 0.82, 0.02, top, 0, sx * -0.25);
        else if (arms === "guitar" || sit) bx(0.1, 0.12, 0.5, sx * 0.22, hip + 0.4, 0.2, top);
        else bx(0.1, 0.6, 0.12, sx * 0.27, hip + 0.3, 0, top);
    }
    arm = false;
    const head = new THREE.SphereGeometry(0.14, 7, 3, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.6); head.translate(0, hip + 0.79, 0); put(head, skin);      // (from the hairline down: the rest is under the hair)
    const hr = new THREE.SphereGeometry(0.15, 7, 3, 0, Math.PI * 2, 0, Math.PI * 0.55); hr.translate(0, hip + 0.81, -0.015); put(hr, hair);
    if (o.hat) { const b = new THREE.CylinderGeometry(0.2, 0.2, 0.03, 9); b.translate(0, hip + 0.91, 0.02); put(b, o.hat); const c = new THREE.CylinderGeometry(0.12, 0.14, 0.13, 9); c.translate(0, hip + 0.98, 0); put(c, o.hat); }
    if (arms === "guitar") { bx(0.36, 0.5, 0.1, 0.05, hip + 0.35, 0.2, "#8D5A2B", 0, 0.7); bx(0.05, 0.6, 0.05, -0.26, hip + 0.62, 0.21, "#4E342E", 0, 0.7); }
    if (arms === "flag") { bx(0.03, 1.4, 0.03, 0.36, hip + 1.3, 0.02, "#424242"); bx(0.46, 0.32, 0.02, 0.6, hip + 1.84, 0.02, o.flag || "#FF7043"); }
}
