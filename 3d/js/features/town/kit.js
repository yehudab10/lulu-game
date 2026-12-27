// features/town — the KIT: how a whole town stays cheap.
//
//   Merge   every static piece (buildings, parked minivans, lamps, trees, stop signs…)
//           is baked into per-area clusters of vertex-coloured geometry: one mesh per
//           cluster per look (solid · no-shadow · glass · lit windows · lamp bulbs · and the
//           far looks for a city's skyline: no shadow, seen from much further away), so a
//           block of houses + cars + lamps is 2–4 draw calls, frustum- and shadow-
//           culled as a unit. Tints (Walls / Roof / Paint…) go into the vertex colours.
//   Atlas   every bit of text in town (shop signs, banners, street blades, STOP…) is a
//           cell in ONE canvas texture, and all the sign faces are ONE mesh.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { seeThrough, seeFlag, FRAME_FLAG } from "../../core/seethrough.js";
import { facadeClass, facadeAttr, windowAttr, patchLook, patchDoor } from "./facade.js";

const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _c = new THREE.Color();

/** Each mesh of a template with its transform relative to the template's root (cached on the template). */
export function partsOf(template) {
    if (template.userData.townParts) return template.userData.townParts;
    template.updateMatrixWorld(true);
    const inv = template.matrixWorld.clone().invert();
    const parts = [];
    template.traverse(o => {
        if (!o.isMesh) return;
        const g = o.geometry;
        parts.push({ g, mat: o.material, local: inv.clone().multiply(o.matrixWorld), name: o.material.name || "", node: o.name || "" });
    });
    template.userData.townParts = parts;
    return parts;
}
/** How far out in front of a template's walls (its `Walls` parts' front, model +z) a part must stand to be its PORCH
 *  (ci/lookpass item 7): a Midwood house's Trim is its porch columns + rail AND its window frames — only the porch thins
 *  at the lens (core/seethrough.js › FRAME_FLAG); a window frame stays on its wall (it went, leaving the glass alone in
 *  the air, a pane sticking out of the wall at the corner of the screen). */
const PORCH_OUT = 0.5;
function wallFront(template, parts) {
    if (template.userData.townWallFront !== undefined) return template.userData.townWallFront;
    let z = -Infinity;
    for (const p of parts) {
        if (p.name !== "Walls") continue;
        const pos = p.g.attributes.position;
        for (let i = 0; i < pos.count; i++) z = Math.max(z, _v.fromBufferAttribute(pos, i).applyMatrix4(p.local).z);
    }
    return (template.userData.townWallFront = z);
}

/** 🚪 DOOR PANELS (ci/realdoors — the owner: "anything that doesn't have animation should be added"): a part whose
 *  material is a door is kept OUT of the merge when add() is asked (opts.doors) and drawn as one instanced box per
 *  door material per cluster (+1–3 draws a cluster, none without doors), so each door can turn on its hinge / slide /
 *  roll up (features/town/doors.js). kind: swing (a door wider than 2 m = a double door, two leaves) · slide · roll. */
export const DOOR_MATS = { Door: "swing", GlassDoor: "swing", DoorGlass: "slide", GarageDoor: "roll" };
const DOOR_CELLS = 2;                                // (a door group = 2 × 2 merge clusters)
const DOORWAY = new THREE.Color("#17120e");         // (the dark inside behind an open door — doors.js warms it for an OPEN shop)
const _dq = new THREE.Quaternion(), _dy = new THREE.Vector3(0, 1, 0), _dm = new THREE.Matrix4(), _dt = new THREE.Matrix4();
/** A door leaf's instance matrix at open amount t (0 shut … 1 open). rec: { W, c, s, hx, dir, kind } (kit build). */
export function doorMatrix(rec, t, out = new THREE.Matrix4()) {
    const c = rec.c, s = rec.s;
    if (rec.kind === "plate") {
        out.makeScale(s.x, s.y, s.z).setPosition(c.x, c.y, c.z);
    } else if (rec.kind === "slide") {
        out.makeScale(s.x, s.y, s.z).setPosition(c.x + rec.dir * s.x * 0.95 * t, c.y, c.z);
    } else if (rec.kind === "roll") {
        const k = 1 - 0.92 * t;
        out.makeScale(s.x, s.y * k, s.z).setPosition(c.x, c.y + s.y * (1 - k) / 2, c.z);
    } else {
        // turn about the hinge edge (x = hx, at the panel's depth), the free edge swinging OUT to the street; rec.flip:
        // hung on the other edge this time (doors.js picks the edge away from whoever walks through, so they pass the gap)
        const hx = rec.flip ? 2 * c.x - rec.hx : rec.hx, dir = rec.flip ? -rec.dir : rec.dir;
        _dm.makeScale(s.x, s.y, s.z).setPosition(c.x - hx, c.y, 0);
        _dq.setFromAxisAngle(_dy, dir * 1.35 * t);
        _dt.makeRotationFromQuaternion(_dq);
        out.multiplyMatrices(_dt, _dm);
        out.elements[12] += hx; out.elements[14] += c.z;
    }
    return out.premultiply(rec.W);
}

/** 🚪 A door part's geometry → one Box3 per welded piece (vertices joined by position, to the millimetre). */
export function doorBoxes(g) {
    const P = g.attributes.position, n = P.count, par = new Int32Array(n), key = new Map();
    const find = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
    for (let i = 0; i < n; i++) {
        par[i] = i;
        const k = Math.round(P.getX(i) * 1000) + "," + Math.round(P.getY(i) * 1000) + "," + Math.round(P.getZ(i) * 1000);
        const j = key.get(k); if (j == null) key.set(k, i); else join(i, j);
    }
    const ix = g.index;
    const tri = ix ? ix.count : n;
    for (let t = 0; t < tri; t += 3) { const a = ix ? ix.getX(t) : t, b = ix ? ix.getX(t + 1) : t + 1, c = ix ? ix.getX(t + 2) : t + 2; join(a, b); join(b, c); }
    const boxes = new Map(), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { const r = find(i); let b = boxes.get(r); if (!b) boxes.set(r, b = new THREE.Box3()); b.expandByPoint(v.fromBufferAttribute(P, i)); }
    return [...boxes.values()];
}

/** Two door boxes side by side (a gap ≤ 15 cm, the same height and depth) are the halves of ONE double door. */
function joinHalves(boxes) {
    const out = boxes.slice().sort((a, b) => a.min.x - b.min.x), res = [];
    for (const b of out) {
        const p = res[res.length - 1];
        if (p && b.min.x - p.max.x < 0.15 && b.min.x - p.max.x > -0.01 && Math.abs(b.min.y - p.min.y) < 0.05 && Math.abs(b.max.y - p.max.y) < 0.05 && Math.abs(b.min.z - p.min.z) < 0.05) p.union(b);
        else res.push(b.clone());
    }
    return res;
}

/** Which merged look a material goes to. */
export function lookOf(mat) {
    const n = mat.name || "";
    if (/^(Window|ShopWindow)$/.test(n)) return "glow";
    if (/^(LampGlow|Neon)/.test(n) || /^(Globe|CrossRed|AmbLight|EmergencyRed)$/.test(n)) return "lit";   // (the precinct lamps, the hospital crosses + ambulance bay: glow with the night, no new draw call)
    if (n === "Glass") return "glass";
    return "solid";
}

/** A copy of geometry g (position + normal + colour only), transformed by matrix m, one colour (+ `flag` on red: a tree's
 *  leaves / trunk — cut away along the camera's line of sight, core/seethrough.js). */
function bakeGeometry(g, m, color, flag = 0) {
    const pos = g.attributes.position, nor = g.attributes.normal, n = pos.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    _n.getNormalMatrix(m);
    for (let i = 0; i < n; i++) {
        _v.fromBufferAttribute(pos, i).applyMatrix4(m);
        P[i * 3] = _v.x; P[i * 3 + 1] = _v.y; P[i * 3 + 2] = _v.z;
        if (nor) { _v.fromBufferAttribute(nor, i).applyMatrix3(_n).normalize(); N[i * 3] = _v.x; N[i * 3 + 1] = _v.y; N[i * 3 + 2] = _v.z; }
        C[i * 3] = color.r + flag; C[i * 3 + 1] = color.g; C[i * 3 + 2] = color.b;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    out.setAttribute("color", new THREE.BufferAttribute(C, 3));
    if (g.index) out.setIndex(new THREE.BufferAttribute(g.index.array.slice(), 1));
    else { const idx = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) idx[i] = i; out.setIndex(new THREE.BufferAttribute(idx, 1)); }
    return out;
}

/** A baked piece with just position + normal + colour (+ index): mergeSteps can take it. */
const EXTRA = { facade: [3, [0, 99, 99]], win: [4, [0, 0, 0, 0]] };     // (🏠 ci/facades: facade.js's attributes — a piece without one gets the default)
const plainBake = g => { const k = Object.keys(g.attributes).filter(n => !EXTRA[n] || g.attributes[n].itemSize !== EXTRA[n][0]); return k.length === 3 && g.attributes.position && g.attributes.normal && g.attributes.color && g.attributes.position.itemSize === 3
    && g.attributes.normal.itemSize === 3 && g.attributes.color.itemSize === 3 && !g.morphAttributes.position; };
/** mergeGeometries for plain bakes, as a generator: yields every ~40k vertices copied → (return) the merged geometry. */
function* mergeSteps(list) {
    let nv = 0, ni = 0;
    for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
    const X = Object.keys(EXTRA).filter(k => list.some(g => g.attributes[k])).map(k => ({ k, s: EXTRA[k][0], d: EXTRA[k][1], a: new Float32Array(nv * EXTRA[k][0]) }));
    let v = 0, i = 0, since = 0;
    for (const g of list) {
        const n = g.attributes.position.count;
        P.set(g.attributes.position.array.subarray(0, n * 3), v * 3);
        N.set(g.attributes.normal.array.subarray(0, n * 3), v * 3);
        C.set(g.attributes.color.array.subarray(0, n * 3), v * 3);
        for (const x of X) { const src = g.attributes[x.k]; if (src) x.a.set(src.array.subarray(0, n * x.s), v * x.s); else for (let j = 0; j < n; j++) for (let q = 0; q < x.s; q++) x.a[(v + j) * x.s + q] = x.d[q]; }
        if (g.index) { const src = g.index.array, m = g.index.count; for (let k = 0; k < m; k++) I[i + k] = src[k] + v; i += m; }
        else { for (let k = 0; k < n; k++) I[i + k] = v + k; i += n; }
        v += n; since += n;
        if (since > 40000) { since = 0; yield; }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(P, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    out.setAttribute("color", new THREE.BufferAttribute(C, 3));
    for (const x of X) out.setAttribute(x.k, new THREE.BufferAttribute(x.a, x.s));
    out.setIndex(new THREE.BufferAttribute(I, 1));
    return out;
}

/** Collects static pieces into clusters, then bakes them into a few meshes each. */
export class Merger {
    /** cell: cluster size (m). Small cells let the town cull by distance and by its blocks (index.js), and keep
     *  the shadow pass around her to a few clusters. */
    constructor(cell = 60) { this.cell = cell; this.clusters = new Map(); this.tris = 0; this.doorGroups = new Map(); this.doorList = []; this.facade = false; }
    list(x, z, look) {
        const c = this.cell, i = Math.floor(x / c), j = Math.floor(z / c);
        const k = look + ":" + i + "," + j;
        let l = this.clusters.get(k);
        if (!l) { l = []; l.look = look; l.cell = { x0: i * c, z0: j * c, x1: (i + 1) * c, z1: (j + 1) * c }; this.clusters.set(k, l); }
        return l;
    }
    /**
     * Add a template at world matrix `m`. tints: { MatName: "#hex" | THREE.Color }.
     * opts: { dark: windows stay dark at night, skip: RegExp of node names to leave out, at: [x, z] cluster position,
     *         noShadow: casts no shadow (parked cars, the woods: their many triangles stay out of the shadow pass),
     *         tag: an object — build() fills tag.parts with [{ mesh, start, count }] (its vertex ranges, so one piece can be hidden later);
     *               an array of tags: each one gets the ranges (the airport's lot cars: LOW's cut + their own, ci/jfkcars) }
     */
    add(template, m, tints = null, opts = {}) {
        const parts = partsOf(template);
        const e = m.elements, bx = opts.at ? opts.at[0] : e[12], bz = opts.at ? opts.at[1] : e[14];
        for (const p of parts) {
            if (opts.skip && opts.skip.test(p.node)) continue;
            if (opts.doors && DOOR_MATS[p.name] && (opts.doors === true || opts.doors.includes(p.name))) { this.addDoor(p, m, tints, bx, bz); continue; }
            let look = lookOf(p.mat);
            const darkWin = look === "glow" && opts.dark;
            if (darkWin) look = "solid";
            if (look === "solid" && opts.noShadow) look = "flat";
            const t = tints && tints[p.name];
            if (t) _c.set(t); else _c.copy(p.mat.color);
            _m.multiplyMatrices(m, p.local);
            const flag = look === "solid" || look === "flat" ? seeFlag(p.name, opts.fkey) : 0;
            const porchOnly = flag === FRAME_FLAG && p.name === "Trim" && Number.isFinite(wallFront(template, parts));
            const bg = bakeGeometry(p.g, _m, _c, porchOnly ? 0 : flag);
            if (porchOnly) {     // (only the Trim standing out in front of the walls — the porch — gets the near-lens flag)
                const pos = p.g.attributes.position, C = bg.attributes.color, zf = wallFront(template, parts) + PORCH_OUT;
                for (let i = 0; i < pos.count; i++) if (_v.fromBufferAttribute(pos, i).applyMatrix4(p.local).z > zf) C.setX(i, C.getX(i) + FRAME_FLAG);
            }
            // (ci/worldlook3: a Midwood house's PORCH roof shares the house's Roof material — only its low vertices, the
            //  porch's, get the porch frame's near-lens flag; the main roof stays solid)
            if (p.name === "Roof" && (look === "solid" || look === "flat") && seeFlag("Trim", opts.fkey) === FRAME_FLAG) {
                const P = bg.attributes.position, C = bg.attributes.color, top = e[13] + 4.2 * (opts.scale || 1);
                for (let i = 0; i < P.count; i++) if (P.getY(i) < top) C.setX(i, C.getX(i) + FRAME_FLAG);
            }
            // 🏠 ci/facades (this.facade: the town's build, not on LOW): the surface's kind + edges / each window's own frame
            if (this.facade) {
                if (darkWin) bg.setAttribute("facade", windowAttr(p, _m, p.name === "ShopWindow", true));
                else if (look === "solid" || look === "flat") { const cls = facadeClass(opts.fkey || "", p.name, _c); if (cls) bg.setAttribute("facade", facadeAttr(p, cls, opts.scale || 1)); }
                else if (look === "glow") bg.setAttribute("win", windowAttr(p, _m, p.name === "ShopWindow"));
            }
            if (opts.tag) bg.userData.tag = opts.tag;
            this.list(bx, bz, look).push(bg);
            this.tris += (p.g.index ? p.g.index.count : p.g.attributes.position.count) / 3;
        }
    }
    /** 🚪 A door part of a template placed at `m`: recorded (its box in template space + the placement), not merged. */
    addDoor(p, m, tints, bx, bz) {
        // (one part can hold SEVERAL door boxes — a duplex's two, a townhouse row's three, baked into one primitive: each
        //  welded piece is its own door)
        if (!p.bbs) p.bbs = joinHalves(doorBoxes(p.g));
        for (const bb of p.bbs) this.addDoorBox(p, bb, m, tints, bx, bz);
    }
    addDoorBox(p, bb, m, tints, bx, bz) {
        const W = new THREE.Matrix4().multiplyMatrices(m, p.local), kind = DOOR_MATS[p.name];
        const c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
        const t = tints && tints[p.name], col = new THREE.Color().copy(t ? new THREE.Color(t) : p.mat.color);
        // (which way is "in": the panel stands on the front face — toward the template's middle along z. The walls behind
        //  are solid, so a swing door opens OUT, toward the street, over a dark doorway plate laid just in front of the
        //  wall — hidden behind the shut panel, the shop's dark inside once it opens)
        const inward = c.z < 0 ? 1 : -1;
        const leaves = kind === "slide" && s.x > 2.0        // (a wide sliding entrance: two panels that part from the middle)
            ? [{ c: new THREE.Vector3(c.x - s.x / 4, c.y, c.z), s: new THREE.Vector3(s.x / 2, s.y, s.z), hx: 0, dir: -0.9 },
               { c: new THREE.Vector3(c.x + s.x / 4, c.y, c.z), s: new THREE.Vector3(s.x / 2, s.y, s.z), hx: 0, dir: 0.9 }]
            : kind === "swing" && s.x > 2.0
            ? [{ c: new THREE.Vector3(c.x - s.x / 4, c.y, c.z), s: new THREE.Vector3(s.x / 2, s.y, s.z), hx: c.x - s.x / 2, dir: inward },
               { c: new THREE.Vector3(c.x + s.x / 4, c.y, c.z), s: new THREE.Vector3(s.x / 2, s.y, s.z), hx: c.x + s.x / 2, dir: -inward }]
            : [{ c, s, hx: c.x - s.x / 2, dir: kind === "slide" ? 1 : inward }];
        // (the plate sits just behind the door's FRONT face: hidden while it's shut, and in front of any frame / surround
        //  standing behind the door — the courthouse's doorframe, the precinct's stone surround — once it opens)
        const back = { c: new THREE.Vector3(c.x, c.y - s.y * 0.01, c.z - inward * (s.z / 2 - 0.02)), s: new THREE.Vector3(s.x * 0.97, s.y * 0.98, 0.02), hx: 0, dir: 0, plate: true };
        // (a door group spans 2 × 2 clusters: a street of houses has a door every ~10 m, and a group per 60 m cell cost ~7
        //  draws in a residential view — per 120 m it's ~2; the town still culls it by its own (bigger) cell)
        const dc = this.cell * DOOR_CELLS, ci = Math.floor(bx / dc), cj = Math.floor(bz / dc), key = p.name + ":" + ci + "," + cj;
        let gr = this.doorGroups.get(key);
        if (!gr) { gr = { mat: p.name, kind, recs: [], cell: { x0: ci * dc, z0: cj * dc, x1: (ci + 1) * dc, z1: (cj + 1) * dc } }; this.doorGroups.set(key, gr); }
        const door = { leaves: [], kind, mat: p.name };
        for (const l of leaves) { const r = Object.assign({ W, kind, color: col, door }, l); gr.recs.push(r); door.leaves.push(r); }
        if (kind !== "roll") { const pl = Object.assign({ W, kind: "plate", color: DOORWAY, door }, back); gr.recs.push(pl); door.plate = pl; }
        // the door's middle in the world (for who's passing through)
        const wc = c.clone().applyMatrix4(W);
        const out = new THREE.Vector3(0, 0, -inward).transformDirection(W);
        door.x = wc.x; door.z = wc.z; door.w = s.x; door.nx = out.x; door.nz = out.z;      // (n: the street side)
        this.doorList.push(door);
    }
    /** Add raw geometry (already in world space, with a colour attribute) to a look. */
    addGeometry(g, look, x, z) { this.list(x, z, look).push(g); if (this.posts) this.posts.geometry(g);          // (🚏 what stands on a sidewalk she can't walk through: walls.js)
        this.tris += (g.index ? g.index.count : g.attributes.position.count) / 3; }
    /** Bake: → [THREE.Mesh] (one per cluster per look), using the shared look materials. */
    build(mats) {
        const out = [], g = this.buildSteps(mats, out);
        while (!g.next().done);
        return out;
    }
    /** build() a cluster at a time (a generator: yields after each merged mesh, pushes them onto `out`). */
    *buildSteps(mats, out) {
        for (const list of this.clusters.values()) {
            {
                const look = list.look;
                if (!list.length) continue;
                const tagged = [];
                let at = 0;
                for (const x of list) { const n = x.attributes.position.count; if (x.userData.tag) for (const tg of [].concat(x.userData.tag)) tagged.push({ tag: tg, start: at, count: n }); at += n; }
                // (a big cluster — a row of woods, a kerb of parked cars — is merged a slice at a time: index.js builds a
                //  town over many frames, and one mergeGeometries of 100k+ vertices is a frame on its own)
                let g = null;
                if (list.every(plainBake)) { const it = mergeSteps(list); for (;;) { const r = it.next(); if (r.done) { g = r.value; break; } yield "merge:" + look + "…"; } }
                else { for (const k of Object.keys(EXTRA)) if (list.some(x => x.attributes[k]) && !list.every(x => x.attributes[k])) for (const x of list) x.deleteAttribute(k); g = mergeGeometries(list, false); }
                for (const x of list) x.dispose();
                if (!g) continue;
                g.computeBoundingSphere();
                const mesh = new THREE.Mesh(g, mats[look === "flat" || look === "far" || look === "fronts" ? "solid" : look === "farglow" ? "glow" : look]);
                mesh.castShadow = look === "solid";          // ("fronts": the house fronts' small dressing — no shadow, HIGH only: index.js)
                mesh.receiveShadow = look !== "lit" && look !== "far" && look !== "farglow";
                mesh.matrixAutoUpdate = false;
                mesh.userData.townLook = look;
                mesh.userData.cell = list.cell;      // (for the town's distance + block-occlusion culling)
                if (look === "glass") mesh.renderOrder = 2;
                for (const t of tagged) (t.tag.parts || (t.tag.parts = [])).push({ mesh, start: t.start, count: t.count });
                out.push(mesh);
                yield "merge:" + look;
            }
        }
        this.clusters.clear();
        // 🚪 the doors: one instanced box per door material per cluster
        for (const gr of this.doorGroups.values()) {
            const geo = new THREE.BoxGeometry(1, 1, 1);
            const mesh = new THREE.InstancedMesh(geo, doorMaterial(gr.mat, this.facade), gr.recs.length);
            gr.recs.forEach((r, i) => { r.mesh = mesh; r.i = i; mesh.setMatrixAt(i, doorMatrix(r, 0)); mesh.setColorAt(i, r.color); });
            mesh.instanceMatrix.needsUpdate = true;
            if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
            // (the bounds padded by the widest leaf: a swung / slid / rolled leaf leaves the shut doors' sphere, and the
            //  frustum test would drop an opening door at a screen edge; still culled off-screen — no frustumCulled = false)
            mesh.computeBoundingSphere();
            mesh.boundingSphere.radius += gr.recs.reduce((a, r) => Math.max(a, r.s.x, r.s.y), 0) + 0.3;
            mesh.castShadow = false; mesh.receiveShadow = true;     // (a panel flush with its wall: no shadow-pass draw)
            mesh.matrixAutoUpdate = false;
            mesh.userData.townLook = "door"; mesh.userData.cell = gr.cell;
            out.push(mesh);
            yield "doors:" + gr.mat;
        }
        this.doorGroups.clear();
    }
}
/** The door panels' materials (shared per kind of door — white × each door's instance colour). */
const DOOR_MAT_CACHE = {};
function doorMaterial(name, facade = false) {
    const key = facade ? name + ":facade" : name;      // (🏠 the towns' doors get their panels: facade.js; anyone else's stay plain)
    if (DOOR_MAT_CACHE[key]) return DOOR_MAT_CACHE[key];
    const glass = /Glass/.test(name);
    // (the hospital's sliding glass stays opaque with a faint glow, as its merged panel was — the doorway behind shows only once it parts)
    const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: glass ? 0.12 : 0.7, metalness: glass ? 0.3 : 0,
        emissive: name === "DoorGlass" ? "#BFE7F5" : "#000000", emissiveIntensity: name === "DoorGlass" ? 0.15 : 0 });
    return (DOOR_MAT_CACHE[key] = facade ? patchDoor(m, name) : m);
}

/** Hide (or show again) one tagged piece of a merged mesh: its vertices collapse onto its first one (no draw-call change). */
export function hideTagged(tag, hide = true) {
    for (const c of tag.cols || []) c.off = hide;          // (what isn't there isn't solid)
    for (const p of tag.parts || []) {
        const pos = p.mesh.geometry.attributes.position;
        if (hide && !p.saved) { p.saved = pos.array.slice(p.start * 3, (p.start + p.count) * 3); (p.mesh.userData.lifted || (p.mesh.userData.lifted = new Set())).add(p); }      // (lifted: detail.js puts the block in order by where things really stand)
        if (!hide && !p.saved) continue;
        if (hide) { const x = pos.array[p.start * 3], y = pos.array[p.start * 3 + 1], z = pos.array[p.start * 3 + 2]; for (let i = p.start; i < p.start + p.count; i++) pos.setXYZ(i, x, y, z); }
        else { pos.array.set(p.saved, p.start * 3); p.saved = null; p.mesh.userData.lifted.delete(p); }
        // (only this piece's vertices are sent again, not the whole cluster — nearcars.js hides / shows kerb cars as she
        //  passes: ci/worldlook2)
        if (pos.addUpdateRange) pos.addUpdateRange(p.start * 3, p.count * 3);
        pos.needsUpdate = true;
    }
}

/** The shared materials of the merged looks (one set per town build). opts.facade: 🏠 the towns' walls / roofs / windows
 *  read the facade attributes (facade.js — the town build only; the airport + the exits keep today's plain looks). */
export function lookMaterials(opts = {}) {
    const m = lookMaterialsPlain();
    if (opts.facade) { patchLook(m.solid, "solid"); patchLook(m.glow, "glow"); }
    return m;
}
function lookMaterialsPlain() {
    return {
        // (solid: its leaves — flagged by bakeGeometry — thin out between the camera and her: core/seethrough.js)
        solid: seeThrough(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0 })),
        glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false }),
        glow: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, emissive: new THREE.Color("#ffc46b"), emissiveIntensity: 0 }),
        lit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: new THREE.Color("#ffe2a8"), emissiveIntensity: 0.15 }),
    };
}

// ── the sign atlas ───────────────────────────────────────────────────────
const FONT = `Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`;
export class Atlas {
    constructor(size = 2048) {
        this.size = size;
        this.cells = [];     // every distinct sign (drawn at mesh() time, packed tallest-first)
        this.quads = [];     // {cell, pos: [12], n: [3]}
        this.cache = new Map();
    }
    /**
     * A sign cell (cached by key; drawn later, when everything is packed). spec: { lines: [..], bg, fg,
     * w, h (px), border, radius, sizes: [px per line], key, draw(g, w, h) custom }
     */
    sign(spec) {
        const key = spec.key || JSON.stringify([spec.lines, spec.bg, spec.fg, spec.w, spec.h, spec.border, spec.sizes, spec.sub]);
        if (this.cache.has(key)) return this.cache.get(key);
        const cell = { spec, w: spec.w || 512, h: spec.h || 256 };
        this.cells.push(cell);
        this.cache.set(key, cell);
        return cell;
    }
    /** A quad of w × h metres showing `cell`, centred at (cx, cy, cz), facing yaw (its front = +Z). */
    quad(cell, cx, cy, cz, yaw, w, h, tilt = 0) {
        const hw = w / 2, hh = h / 2;
        const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, 0, "YXZ")).setPosition(cx, cy, cz);
        const pos = [];
        for (const [x, y] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) { _v.set(x, y, 0).applyMatrix4(m); pos.push(_v.x, _v.y, _v.z); }
        const nrm = _v.set(0, 0, 1).applyMatrix3(_n.setFromMatrix4(m)).normalize();
        this.quads.push({ cell, pos, n: [nrm.x, nrm.y, nrm.z] });
    }
    /** Pack every cell at `scale` → false if they don't fit. Three ways, the first that fits: into the free rectangle it fills
     *  best, widest first (or widest with a little height); else rows, tallest first (the old way). No one way is best for every
     *  town: the more a sheet holds, the sharper every sign on it (Midwood with 22 more shops 0.511 → 0.523; ci/polish-home). */
    pack(scale) {
        return this.packFree(scale, (a, b) => b.w - a.w || b.h - a.h) || this.packFree(scale, (a, b) => b.w + b.h / 2 - a.w - a.h / 2) || this.packRows(scale);
    }
    packFree(scale, order) {
        const pad = 4, S = this.size, over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
        const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
        let free = [{ x: 0, y: 0, w: S + pad, h: S + pad }];
        for (const c of [...this.cells].sort(order)) {
            const pw = Math.ceil(c.w * scale), ph = Math.ceil(c.h * scale), w = pw + pad, h = ph + pad;
            let at = null, long = Infinity, short = Infinity;
            for (const f of free) {
                if (f.w < w || f.h < h) continue;
                const l = Math.max(f.w - w, f.h - h), m = Math.min(f.w - w, f.h - h);
                if (l < long || (l === long && m < short)) { long = l; short = m; at = f; }
            }
            if (!at) return false;
            const p = { x: at.x, y: at.y, w, h }, next = [];
            for (const f of free) {
                if (!over(p, f)) { next.push(f); continue; }
                if (p.x > f.x) next.push({ x: f.x, y: f.y, w: p.x - f.x, h: f.h });
                if (p.x + w < f.x + f.w) next.push({ x: p.x + w, y: f.y, w: f.x + f.w - p.x - w, h: f.h });
                if (p.y > f.y) next.push({ x: f.x, y: f.y, w: f.w, h: p.y - f.y });
                if (p.y + h < f.y + f.h) next.push({ x: f.x, y: p.y + h, w: f.w, h: f.y + f.h - p.y - h });
            }
            free = next.filter((f, i) => !next.some((g, j) => j !== i && inside(f, g) && (j < i || !inside(g, f))));
            Object.assign(c, { x: p.x, y: p.y, pw, ph });
        }
        return true;
    }
    packRows(scale) {
        const pad = 4, S = this.size, shelves = [];
        let y = 0;
        for (const c of [...this.cells].sort((a, b) => b.h - a.h)) {
            const w = Math.ceil(c.w * scale), h = Math.ceil(c.h * scale);
            let sh = null;
            for (const s of shelves) if (h <= s.h && s.x + w <= S) { sh = s; break; }
            if (!sh) {
                if (y + h > S || w > S) return false;
                sh = { y, h, x: 0 }; shelves.push(sh); y += h + pad;
            }
            Object.assign(c, { x: sh.x, y: sh.y, pw: w, ph: h });
            sh.x += w + pad;
        }
        return true;
    }
    /** Draw every cell into one canvas (shrunk to fit if need be), and all the sign faces as ONE mesh. */
    mesh() {
        const g = this.meshSteps();
        for (;;) { const r = g.next(); if (r.done) return r.value; }
    }
    /** mesh() a few signs at a time (a generator: drawing a town's every sign is a frame's work on its own) → (return) the mesh. */
    *meshSteps() {
        let scale = 1;
        // (the largest scale that packs — a bisection: a town just over a fixed step keeps most of its sharpness)
        if (!this.pack(1)) {
            let lo = 0.3, hi = 1;
            for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (this.pack(m)) lo = m; else hi = m; yield "atlas"; }
            scale = lo;
            this.pack(scale);
        }
        this.scale = scale;          // (1 = every sign at full size; < 1 = the town's signs were shrunk to fit — tests read it)
        const S = this.size, canvas = document.createElement("canvas");
        canvas.width = canvas.height = S;
        const g = canvas.getContext("2d");
        let k = 0;
        for (const c of this.cells) {
            if (++k % 6 === 0) yield "atlas";
            const spec = c.spec, w = c.w, h = c.h;
            g.save();
            g.translate(c.x, c.y); g.scale(c.pw / w, c.ph / h);
            g.beginPath(); g.rect(0, 0, w, h); g.clip();
            if (spec.draw) spec.draw(g, w, h);
            else {
                const r = spec.radius != null ? spec.radius : Math.min(w, h) * 0.08;
                if (spec.bg) { g.fillStyle = spec.bg; g.beginPath(); g.roundRect(2, 2, w - 4, h - 4, r); g.fill(); }
                if (spec.border) { g.strokeStyle = spec.border; g.lineWidth = Math.max(3, h * 0.035); g.beginPath(); g.roundRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1, r * 0.7); g.stroke(); }
                drawLines(g, spec.lines || [], w, h, spec.fg || "#fff", spec.sizes, spec.sub);
            }
            g.restore();
            c.uv = [c.x / S, 1 - (c.y + c.ph) / S, (c.x + c.pw) / S, 1 - c.y / S];
        }
        this.scale = scale;
        const n = this.quads.length;
        const P = new Float32Array(n * 12), U = new Float32Array(n * 8), N = new Float32Array(n * 12), I = [];
        this.quads.forEach((q, k) => {
            const [u0, v0, u1, v1] = q.cell.uv;
            P.set(q.pos, k * 12); U.set([u0, v0, u1, v0, u1, v1, u0, v1], k * 8);
            for (let i = 0; i < 4; i++) N.set(q.n, k * 12 + i * 3);
            I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
        });
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(P, 3));
        geo.setAttribute("normal", new THREE.BufferAttribute(N, 3));
        geo.setAttribute("uv", new THREE.BufferAttribute(U, 2));
        geo.setIndex(I);
        geo.computeBoundingSphere();
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        // (a sign board right at the lens thins out — core/seethrough.js › SEE_NEAR; never along the line: ci/worldlook2)
        const mat = seeThrough(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, alphaTest: 0.4, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.12 }), { near: true });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.receiveShadow = true;
        mesh.matrixAutoUpdate = false;
        return mesh;
    }
}

const RTL = /[\u0590-\u05FF]/;
/** Centered lines of text, each fitted to the width; the first line biggest. */
export function drawLines(g, lines, w, h, fg, sizes, sub) {
    const n = lines.length;
    if (!n) return;
    const sz = sizes || lines.map((_, i) => (i === 0 ? 1 : 0.72) * h * (n === 1 ? 0.5 : n === 2 ? 0.34 : 0.26));
    const total = sz.reduce((a, b) => a + b * 1.12, 0);
    let y = (h - total) / 2;
    g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((line, i) => {
        y += sz[i] * 0.56;
        g.font = `${i === 0 ? 700 : 600} ${Math.round(sz[i])}px ${FONT}`;
        g.fillStyle = Array.isArray(fg) ? fg[i] || fg[0] : fg;
        g.direction = RTL.test(line) ? "rtl" : "ltr";       // (Hebrew reads right to left — ci/jerusalem's signs)
        g.fillText(line, w / 2, y, w * 0.9);
        y += sz[i] * 0.56;
    });
}
