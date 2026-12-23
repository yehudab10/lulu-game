// features/pets/rig.js — 🐾 THE ANIMAL KIT (roadmap 65, ci/pets): ONE code-built animal builder + animator for every
// animal in the game — her pets (features/pets), the pet store's shelves (features/pets/store), the farm (features/farm).
//
//  • A species is DATA (`defineAnimal(id, def)`; the pets' are shapes.js): a PLAN ("quad" · "bird" · "fish"), proportions in
//    metres, colours, ears / tail / beak, looks (overrides by name), extras (any blob on any bone: horns, a comb, wool).
//  • An animal is ONE skinned mesh = ONE draw call (vertex colours, a small skeleton, soft joints), built from blobs:
//    no model file. Things it wears (a collar, a bandana, a bow tie, a sweater) are part of the same mesh.
//  • It MOVES: clips are small pose functions (clips.js), cross-faded: idle / walk / trot / run / hop / sit / lie / eat /
//    sniff / paw / roll / speak / beg / sleep (quad) · idle / walk / hop / peck / flap / perch / speak (bird) · swim / eat
//    (fish) — plus layers on top: a wagging tail, ears flapping in the wind, a blink, a head that looks at something, mood.
//  • A BUDGET by graphics level (ctx.gfx.tier): LOW builds the same animal from fewer segments (~40 % of HIGH's
//    triangles); `makeHerd` draws many standing animals as ONE instanced draw per pose with a two-pose bob (no skeletons).
//
//   defineAnimal(id, def)                     add / replace a species
//   makeAnimal(id, { look, wear, tier, scale }) → Animal { group, set(clip, opts), move(speed), update(dt), lookAt(v3|null),
//                                               wag(0..1), flap(0..1), mood(-1..1), dress(wear), bone(name), tris, dispose() }
//   makeHerd(id, [{ x, z, h, pose?, look?, scale? }], { tier }) → { group, update(t), draws, tris, dispose() }
//   animalDef(id, look) · clipsOf(id) · KIT (debug)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { boxRay } from "../../core/raytree.js";
import { CLIPS, KEYS, blankPose } from "./clips.js";

const DEFS = new Map();
const deep = (a, b) => { if (!b || typeof b !== "object" || Array.isArray(b)) return b === undefined ? a : b; const o = Object.assign({}, a && typeof a === "object" && !Array.isArray(a) ? a : {}); for (const k of Object.keys(b)) o[k] = deep(o[k], b[k]); return o; };
/** Add (or replace) a species. `def.plan` = "quad" | "bird" | "fish"; `def.looks` = { name: overrides }. */
export function defineAnimal(id, def) { DEFS.set(id, def); return def; }
/** A species with one of its looks applied (a plain object; unknown look = the base). */
export function animalDef(id, look) {
    const d = DEFS.get(id);
    if (!d) return null;
    const L = look && d.looks && d.looks[look];
    return L ? deep(d, L) : d;
}
export const clipsOf = id => { const d = DEFS.get(id); return d ? Object.keys(CLIPS[d.plan] || {}) : []; };
const tierNow = () => (ctx.gfx && ctx.gfx.tier) || "medium";

// ── the one material ──
let MAT = null;
function material() {
    if (!MAT) MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0, name: "petsKit" });
    return MAT;
}
let BLOB = null;
function blobMaterial() {
    if (BLOB) return BLOB;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, "rgba(0,0,0,0.42)"); gr.addColorStop(0.6, "rgba(0,0,0,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    BLOB = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, name: "petsBlob" });
    return BLOB;
}
let BLOB_GEO = null;
const blobGeo = () => BLOB_GEO || (BLOB_GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));

// ── the geometry builder: blobs with a colour + a bone (or two) ──
const SEG = { high: { big: [14, 10], mid: [10, 7], small: [7, 5], ring: 11, cap: 3 }, medium: { big: [11, 8], mid: [8, 6], small: [6, 4], ring: 8, cap: 2 }, low: { big: [8, 6], mid: [6, 4], small: [5, 3], ring: 6, cap: 1 } };
const _c = new THREE.Color(), _e = new THREE.Euler(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4();
const rgb = hex => { _c.set(hex); return [_c.r, _c.g, _c.b]; };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a || 1e-6))); return t * t * (3 - 2 * t); };
class Builder {
    constructor(tier) { this.S = SEG[tier] || SEG.medium; this.pos = []; this.nor = []; this.col = []; this.si = []; this.sw = []; this.idx = []; }
    get n() { return this.pos.length / 3; }
    v(x, y, z, nx, ny, nz, c, sk) {
        this.pos.push(x, y, z); this.nor.push(nx, ny, nz); this.col.push(c[0], c[1], c[2]);
        this.si.push(sk[0], sk[2] || 0, 0, 0); this.sw.push(sk[1], sk[3] || 0, 0, 0);
    }
    /** An ellipsoid. o: { c: [x,y,z], r: [rx,ry,rz], col, col2?, split? (local y −1..1 below which col2; `soft` = the blend
     *  width), rot?: [x,y,z], seg?: "big" | "mid" | "small", bone: i  |  skin: (x, y, z) → [i0, w0, i1, w1] } */
    ell(o) {
        const [ws, hs] = this.S[o.seg || "mid"], base = this.n, c1 = rgb(o.col), c2 = o.col2 ? rgb(o.col2) : null, soft = o.soft == null ? 0.25 : o.soft;
        const rot = o.rot ? _q.setFromEuler(_e.set(o.rot[0], o.rot[1], o.rot[2])).clone() : null;
        const [rx, ry, rz] = o.r, one = o.skin ? null : [o.bone | 0, 1, 0, 0];
        for (let j = 0; j <= hs; j++) {
            const th = (j / hs) * Math.PI, sy = Math.cos(th), sr = Math.sin(th);
            for (let i = 0; i <= ws; i++) {
                const ph = (i / ws) * Math.PI * 2, ux = sr * Math.cos(ph), uz = sr * Math.sin(ph);
                _v.set(ux * rx, sy * ry, uz * rz); _n.set(ux / rx, sy / ry, uz / rz).normalize();
                if (rot) { _v.applyQuaternion(rot); _n.applyQuaternion(rot); }
                const x = _v.x + o.c[0], y = _v.y + o.c[1], z = _v.z + o.c[2];
                let col = c1;
                if (c2) { const axis = o.splitAxis === "z" ? uz : o.splitAxis === "x" ? ux : sy; const k = 1 - sstep((o.split || 0) - soft, (o.split || 0) + soft, axis * (o.splitFlip ? -1 : 1)); col = [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k]; }
                this.v(x, y, z, _n.x, _n.y, _n.z, col, one || o.skin(x, y, z));
            }
        }
        for (let j = 0; j < hs; j++) for (let i = 0; i < ws; i++) {
            const a = base + j * (ws + 1) + i, b = a + ws + 1;
            if (j > 0) this.idx.push(a, a + 1, b);
            if (j < hs - 1) this.idx.push(a + 1, b + 1, b);
        }
    }
    /** A tapered capsule from a to b. o: { a, b, ra, rb, col, col2? (from `split` 0..1 along it to the b end), flat? (z
     *  squash of its section 0..1), seg?, bone: i | skin: t → [i0, w0, i1, w1] } */
    cap(o) {
        const ring = o.ring || this.S.ring, nc = this.S.cap, base = this.n, c1 = rgb(o.col), c2 = o.col2 ? rgb(o.col2) : null;
        const ax = _v.set(o.b[0] - o.a[0], o.b[1] - o.a[1], o.b[2] - o.a[2]), len = ax.length() || 1e-6;
        const d = ax.clone().divideScalar(len);
        const side = Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
        const u = new THREE.Vector3().crossVectors(side, d).normalize(), w = new THREE.Vector3().crossVectors(d, u).normalize();
        const flat = o.flat == null ? 1 : o.flat, steps = o.steps || 4, rows = [];
        // rows: [t along the axis (may overshoot for the caps), radius, normal's lean along the axis]
        for (let k = 0; k < nc; k++) { const a = (1 - k / nc) * Math.PI / 2; rows.push([-Math.sin(a) * o.ra / len, Math.cos(a) * o.ra, -Math.sin(a)]); }
        for (let k = 0; k <= steps; k++) { const t = k / steps; rows.push([t, o.ra + (o.rb - o.ra) * t, 0]); }
        for (let k = 1; k <= nc; k++) { const a = (k / nc) * Math.PI / 2; rows.push([1 + Math.sin(a) * o.rb / len, Math.cos(a) * o.rb, Math.sin(a)]); }
        const one = o.skin ? null : [o.bone | 0, 1, 0, 0];
        for (const [t, r, lean] of rows) {
            const tc = Math.max(0, Math.min(1, t)), sk = one || o.skin(tc);
            const col = c2 ? (() => { const k = sstep((o.split == null ? 0.6 : o.split) - 0.08, (o.split == null ? 0.6 : o.split) + 0.08, tc); return [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k]; })() : c1;
            for (let i = 0; i <= ring; i++) {
                const ph = (i / ring) * Math.PI * 2, cu = Math.cos(ph), cw = Math.sin(ph) * flat;
                const px = o.a[0] + d.x * len * t + (u.x * cu + w.x * cw) * r, py = o.a[1] + d.y * len * t + (u.y * cu + w.y * cw) * r, pz = o.a[2] + d.z * len * t + (u.z * cu + w.z * cw) * r;
                const k = Math.sqrt(1 - lean * lean);
                _n.set((u.x * cu + w.x * Math.sin(ph)) * k + d.x * lean, (u.y * cu + w.y * Math.sin(ph)) * k + d.y * lean, (u.z * cu + w.z * Math.sin(ph)) * k + d.z * lean).normalize();
                this.v(px, py, pz, _n.x, _n.y, _n.z, col, sk);
            }
        }
        // the two poles
        const tip = (t, r, sgn, sk, col) => { this.v(o.a[0] + d.x * (len * t + sgn * r), o.a[1] + d.y * (len * t + sgn * r), o.a[2] + d.z * (len * t + sgn * r), d.x * sgn, d.y * sgn, d.z * sgn, col, sk); return this.n - 1; };
        const p0 = tip(0, o.ra, -1, one || o.skin(0), c1), p1 = tip(1, o.rb, 1, one || o.skin(1), c2 || c1);
        const R = ring + 1;
        for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < ring; i++) { const a = base + j * R + i, b = a + R; this.idx.push(a, a + 1, b, a + 1, b + 1, b); }
        for (let i = 0; i < ring; i++) { this.idx.push(p0, base + i + 1, base + i); const a = base + (rows.length - 1) * R + i; this.idx.push(p1, a, a + 1); }
    }
    /** ONE smooth body along z from elliptical rings (no seams between a chest, a waist and a rump).
     *  o: { rings: [{ z, rx, ry, y }] (back → front), col, col2? (the belly: below `split` −1..1 of the ring), skin(x, y, z) } */
    loft(o) {
        const ws = this.S.big[0], base = this.n, c1 = rgb(o.col), c2 = o.col2 ? rgb(o.col2) : null, R = o.rings, n = R.length, split = o.split == null ? -0.45 : o.split;
        const P = [];
        for (let j = 0; j < n; j++) for (let i = 0; i <= ws; i++) { const ph = (i / ws) * Math.PI * 2; P.push([Math.cos(ph) * R[j].rx, R[j].y + Math.sin(ph) * R[j].ry, R[j].z, Math.sin(ph)]); }
        const at = (j, i) => P[Math.max(0, Math.min(n - 1, j)) * (ws + 1) + ((i % ws) + ws) % ws];
        for (let j = 0; j < n; j++) for (let i = 0; i <= ws; i++) {
            const p = P[j * (ws + 1) + i], a = at(j, i + 1), b = at(j, i - 1), c = at(j + 1, i), d = at(j - 1, i);
            _v.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); _n.set(c[0] - d[0], c[1] - d[1], c[2] - d[2]); _n.crossVectors(_v, _n).normalize();      // (around × along z = outward)
            if (!(_n.lengthSq() > 0.5)) _n.set(0, 0, j === 0 ? -1 : 1);
            let col = c1; if (c2) { const k = 1 - sstep(split - 0.22, split + 0.22, p[3]); col = [c1[0] + (c2[0] - c1[0]) * k, c1[1] + (c2[1] - c1[1]) * k, c1[2] + (c2[2] - c1[2]) * k]; }
            this.v(p[0], p[1], p[2], _n.x, _n.y, _n.z, col, o.skin(p[0], p[1], p[2]));
        }
        for (let j = 0; j < n - 1; j++) for (let i = 0; i < ws; i++) { const q = base + j * (ws + 1) + i, r = q + ws + 1; this.idx.push(q, q + 1, r, q + 1, r + 1, r); }
        // the two ends
        const end = (j, nz) => { const r = R[j]; this.v(0, r.y, r.z + nz * Math.max(r.rx, r.ry) * 0.6, 0, 0, nz, c1, o.skin(0, r.y, r.z)); return this.n - 1; };
        const e0 = end(0, -1), e1 = end(n - 1, 1);
        for (let i = 0; i < ws; i++) { this.idx.push(e0, base + i + 1, base + i); const q = base + (n - 1) * (ws + 1) + i; this.idx.push(e1, q, q + 1); }
    }
    /** A ring (a collar). o: { c, r, tube, rot?: [x,y,z], col, bone | skin, squash?: [x, z] } — its axis is local Y. */
    ring(o) {
        const n = Math.max(8, this.S.ring + 4), m = 5, base = this.n, c1 = rgb(o.col), rot = o.rot ? _q.setFromEuler(_e.set(o.rot[0], o.rot[1], o.rot[2])).clone() : null, sq = o.squash || [1, 1];
        for (let i = 0; i <= n; i++) {
            const a = (i / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
            for (let j = 0; j <= m; j++) {
                const b = (j / m) * Math.PI * 2, cb = Math.cos(b), sb = Math.sin(b);
                _v.set((o.r + o.tube * cb) * ca * sq[0], o.tube * sb * (o.tall || 1), (o.r + o.tube * cb) * sa * sq[1]); _n.set(cb * ca, sb, cb * sa);
                if (rot) { _v.applyQuaternion(rot); _n.applyQuaternion(rot); }
                const x = _v.x + o.c[0], y = _v.y + o.c[1], z = _v.z + o.c[2];
                this.v(x, y, z, _n.x, _n.y, _n.z, c1, o.skin ? o.skin(x, y, z) : [o.bone | 0, 1, 0, 0]);
            }
        }
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = base + i * (m + 1) + j, b = a + m + 1; this.idx.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    geometry() {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
        g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(this.si, 4));
        g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(this.sw, 4));
        g.setIndex(this.idx);
        g.computeBoundingSphere(); g.boundingSphere.radius *= 1.6;      // (a pose reaches past the bind shape)
        return g;
    }
}

// ── skeletons ──
/** bones: [[name, parentName | null, [x, y, z] (bind, in the animal's frame)], …] → { list, by, root } */
function skeleton(spec) {
    const by = {}, list = [], bind = {};
    for (const [name, parent, at] of spec) {
        const b = new THREE.Bone(); b.name = name; by[name] = b; bind[name] = at; b.userData.i = list.length; list.push(b);
        const p = parent ? bind[parent] : [0, 0, 0];
        b.position.set(at[0] - p[0], at[1] - p[1], at[2] - p[2]);
        b.userData.rest = b.position.clone();
        if (parent) by[parent].add(b);
    }
    return { list, by, bind, root: list[0], i: name => by[name].userData.i };
}
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const colOf = (def, key, fb) => (key && key[0] === "#" ? key : (def.fur && def.fur[key]) || fb || (def.fur && def.fur.base) || "#888888");

/** Extras: any blob on any bone. e: { type: "ell" | "cap" | "ring", bone, c / a + b (RELATIVE to that bone's bind place),
 *  r / ra + rb, col: a fur key or "#hex", … the builder's own fields }. Mirrored with `mirror: true` (x → −x, bone L ↔ R). */
function addExtras(B, def, sk) {
    for (const e0 of def.extra || []) {
        for (const side of e0.mirror ? [1, -1] : [1]) {
            const bone = side < 0 ? String(e0.bone).replace(/L$/, "R") : e0.bone;
            if (!sk.by[bone]) continue;
            const o = sk.bind[bone], flip = p => [p[0] * side + o[0], p[1] + o[1], p[2] + o[2]];
            const e = Object.assign({}, e0, { bone: sk.i(bone), col: colOf(def, e0.col), col2: e0.col2 ? colOf(def, e0.col2) : undefined });
            if (e.rot && side < 0) e.rot = [e.rot[0], -e.rot[1], -e.rot[2]];
            if (e0.type === "cap") { e.a = flip(e0.a); e.b = flip(e0.b); B.cap(e); }
            else if (e0.type === "ring") { e.c = flip(e0.c); B.ring(e); }
            else { e.c = flip(e0.c); B.ell(e); }
        }
    }
}

// ── PLAN: a four-legged animal (dog, cat, rabbit, hamster, turtle; cow, sheep, goat, horse…) ──
function buildQuad(def, wear, tier) {
    const B = new Builder(tier), f = def.fur, bd = def.body, lg = def.legs, nk = def.neck, hd = def.head, tl = def.tail || { len: 0 }, mz = hd.muzzle || { len: 0 };
    const L = bd.len, ry = bd.ry, rx = bd.rx, H = lg.len + ry * (bd.sit == null ? 0.82 : bd.sit), sx = lg.spread == null ? rx * 0.6 : lg.spread;
    const zf = L / 2 - lg.r * 0.6 + (lg.frontZ || 0), zb = -L / 2 + lg.r * 0.4 + (lg.backZ || 0);
    const shY = H - ry * 0.2, np = nk.pitch == null ? 0.9 : nk.pitch;
    const nb = [0, H + ry * (nk.up == null ? 0.42 : nk.up), L / 2 + ry * (nk.fwd == null ? 0.2 : nk.fwd)], nd = [0, Math.sin(np), Math.cos(np)];
    const hc = add3(add3(nb, mul3(nd, nk.len)), [0, hd.up || 0, hd.fwd || 0]);
    const jawAt = [0, hc[1] - hd.r[1] * 0.3 + (mz.drop || 0), hc[2] + hd.r[2] * 0.45];
    const eyeAt = [0, hc[1] + (hd.eyeY || 0), hc[2] + (hd.eyeZ == null ? hd.r[2] * 0.8 : hd.eyeZ)];
    const earTop = hd.ears && hd.ears.at ? hd.ears.at : [hd.r[0] * 0.7, hd.r[1] * 0.6, -hd.r[2] * 0.15];
    const tp = tl.pitch == null ? 0.7 : tl.pitch, tb = [0, H + ry * (tl.up == null ? 0.3 : tl.up), -L / 2 - ry * (tl.back == null ? 0.65 : tl.back)];
    const tailPts = [tb]; { let p = tp; for (let i = 0; i < 3; i++) { tailPts.push(add3(tailPts[i], mul3([0, Math.sin(p), -Math.cos(p)], tl.len / 3))); p += tl.curl || 0; } }
    const knee = lg.len * 0.5;
    const sk = skeleton([
        ["root", null, [0, H, 0]], ["hips", "root", [0, H, -L / 2]], ["chest", "root", [0, H, L / 2]],
        ["neck", "chest", nb], ["head", "neck", hc], ["jaw", "head", jawAt], ["earL", "head", add3(hc, earTop)], ["earR", "head", add3(hc, [-earTop[0], earTop[1], earTop[2]])], ["eyes", "head", eyeAt],
        ["FLu", "chest", [sx, shY, zf]], ["FLl", "FLu", [sx, shY - knee, zf]], ["FRu", "chest", [-sx, shY, zf]], ["FRl", "FRu", [-sx, shY - knee, zf]],
        ["BLu", "hips", [sx, shY, zb]], ["BLl", "BLu", [sx, shY - knee, zb]], ["BRu", "hips", [-sx, shY, zb]], ["BRl", "BRu", [-sx, shY - knee, zb]],
        ["tail1", "hips", tailPts[0]], ["tail2", "tail1", tailPts[1]], ["tail3", "tail2", tailPts[2]],
    ]);
    const I = sk.i, hips = I("hips"), chest = I("chest");
    const spine = (x, y, z) => { const w = sstep(-L * 0.42, L * 0.42, z); return [chest, w, hips, 1 - w]; };
    // the trunk: ONE smooth loft — a rump, a waist, a deep chest (the belly a lighter colour)
    const trunk = k => { const ch = bd.chest || 1.05, ru = bd.rump || 1, wa = bd.waist || 0.94, z0 = -L / 2 - ry * 0.62, z1 = L / 2 + ry * 0.62, out = [];
        const prof = [[0, 0.3, 0], [0.06, 0.62 * ru, 0], [0.16, 0.9 * ru, 0], [0.3, ru, 0], [0.5, wa, 0], [0.7, ch, 0], [0.84, ch * 0.95, 0.4], [0.94, ch * 0.68, 0.8], [1, ch * 0.36, 1]];
        for (const [t, r, up] of prof) out.push({ z: z0 + (z1 - z0) * t, rx: rx * r * k, ry: ry * r * k, y: H + ry * (bd.chestUp || 0) * up + ry * 0.06 * up });
        return out; };
    B.loft({ rings: trunk(1), col: f.base, col2: f.belly, split: -0.45, skin: spine });
    if (bd.shell) {       // (a turtle: a dome over everything + the flat plate under it)
        const s = bd.shell;
        B.ell({ c: [0, H + ry * 0.35, 0], r: [rx * s.w, ry * s.h, (L / 2 + ry) * s.l], col: f.shell, col2: f.shellRim || f.shell, split: -0.35, seg: "big", bone: I("root") });
        B.ell({ c: [0, H - ry * 0.25, 0], r: [rx * s.w * 0.92, ry * 0.5, (L / 2 + ry) * s.l * 0.92], col: f.belly, seg: "mid", bone: I("root") });
        for (const [x, z, r] of s.spots || []) B.ell({ c: [x * rx * s.w, H + ry * 0.35 + ry * s.h * Math.sqrt(Math.max(0.05, 1 - x * x - z * z)) * 0.97, z * (L / 2 + ry) * s.l], r: [r, r * 0.25, r], col: f.shellSpot || f.shellRim, seg: "small", bone: I("root") });
    }
    // legs with JOINTS (bend 0 = a straight post … 1 = a dog's leg): the hind thigh comes forward to the knee and the shank
    // goes back down to the hock; the front leg has an elbow behind it. Thick where it leaves the body, a paw at the end.
    const bend = lg.bend == null ? 0.6 : lg.bend;
    for (const [n, x, z, back] of [["FL", sx, zf, 0], ["FR", -sx, zf, 0], ["BL", sx, zb, 1], ["BR", -sx, zb, 1]]) {
        const up = I(n + "u"), lo = I(n + "l"), top = shY + (back ? ry * 0.18 : ry * 0.12), pawY = lg.paw * 0.55, col = f.legs || f.base;
        const sp = lg.splay || 0, fx = x + Math.sign(x) * sp, ky = shY - knee, kz = z + (back ? 1 : -0.35) * lg.len * 0.22 * bend, az = z + (back ? -0.5 : 0.1) * lg.len * 0.22 * bend;
        const r0 = lg.r * (back ? (lg.thigh || 1.5) : (lg.shoulder || 1.3)), r1 = lg.r * (back ? 1.12 : 1.08);
        B.cap({ a: [x, top, z + (back ? -lg.len * 0.05 * bend : 0)], b: [(x + fx) / 2, ky, kz], ra: r0, rb: r1, col, steps: 2, skin: t => { const w = sstep(0, 0.3, t), k = sstep(0.75, 1.15, t) * 0.5; return w < 1 ? [up, w, back ? hips : chest, 1 - w] : [up, 1 - k, lo, k]; } });
        B.cap({ a: [(x + fx) / 2, ky, kz], b: [fx, pawY + lg.r * 0.5, az], ra: r1, rb: lg.r * 0.9, col, col2: f.paws, split: lg.sock == null ? 0.45 : (lg.sock - 0.5) * 2, steps: 2, skin: t => { const k = 0.5 + sstep(0, 0.3, t) * 0.5; return [lo, k, up, 1 - k]; } });
        B.ell({ c: [fx, pawY, az + lg.paw * 0.32], r: [lg.paw, lg.paw * 0.62, lg.paw * 1.25], col: f.paws || col, seg: "small", bone: lo });
    }
    // neck + head
    if (nk.len > 0.001) B.cap({ a: add3(nb, mul3(nd, -nk.len * 0.45 - ry * 0.25)), b: add3(hc, mul3(nd, -hd.r[2] * 0.3)), ra: nk.r * 1.25, rb: nk.r, col: f.neck || f.base, col2: undefined,
        skin: t => { const w = sstep(0.15, 0.6, t); return [I("neck"), w, chest, 1 - w]; } });
    const head = I("head");
    B.ell({ c: hc, r: hd.r, col: f.head || f.base, col2: f.face, split: hd.faceSplit == null ? -0.1 : hd.faceSplit, splitAxis: f.face ? (hd.faceAxis || "z") : undefined, splitFlip: !!(f.face && hd.faceFlip), soft: 0.2, seg: "big", bone: head });
    if (hd.cheek) for (const s of [1, -1]) B.ell({ c: add3(hc, [s * hd.r[0] * 0.72, -hd.r[1] * 0.28, hd.r[2] * 0.2]), r: [hd.cheek, hd.cheek * 0.9, hd.cheek], col: f.cheek || f.face || f.muzzle || f.base, seg: "mid", bone: head });
    if (hd.tuft) B.ell({ c: add3(hc, [0, hd.r[1] * 0.85, hd.r[2] * 0.15]), r: [hd.tuft, hd.tuft * 0.8, hd.tuft * 1.1], col: f.tuft || f.head || f.base, seg: "mid", bone: head });
    let noseAt = add3(hc, [0, -hd.r[1] * 0.1, hd.r[2] * 0.98]);
    if (mz.len > 0) {
        const mc = add3(hc, [0, -hd.r[1] * 0.28 + (mz.drop || 0), hd.r[2] * 0.62 + mz.len * 0.45]);
        B.ell({ c: mc, r: [mz.rx, mz.ry, mz.len * 0.85], col: f.muzzle || f.base, seg: "mid", bone: head });
        B.ell({ c: add3(mc, [0, -mz.ry * 0.62, -mz.len * 0.12]), r: [mz.rx * 0.78, mz.ry * 0.5, mz.len * 0.68], col: f.jaw || f.muzzle || f.base, seg: "small", bone: I("jaw") });
        if (f.tongue !== null) B.ell({ c: add3(mc, [0, -mz.ry * 0.38, mz.len * 0.22]), r: [mz.rx * 0.5, mz.ry * 0.16, mz.len * 0.6], col: f.tongue || "#F08CA0", seg: "small", bone: I("jaw") });
        noseAt = add3(mc, [0, mz.ry * 0.38, mz.len * 0.78]);
    }
    if (hd.nose) B.ell({ c: noseAt, r: [hd.nose * 1.15, hd.nose * 0.85, hd.nose], col: f.nose || "#1E1A1C", seg: "small", bone: head });
    // eyes: dark, a white glint — on their own bone so a blink is one scale
    const eyes = I("eyes"), er = hd.eye;
    for (const s of [1, -1]) {
        const ec = [s * hd.eyeX, eyeAt[1], eyeAt[2]];
        if (hd.eyeWhite) B.ell({ c: add3(ec, [0, 0, -er * 0.25]), r: [er * 1.45, er * 1.45, er * 0.8], col: "#FFFFFF", seg: "small", bone: eyes });
        B.ell({ c: ec, r: [er, er * 1.12, er * 0.8], col: f.iris || f.eye || "#17131A", seg: "small", bone: eyes });
        if (f.iris) B.ell({ c: add3(ec, [0, 0, er * 0.42]), r: [er * (hd.pupil || 0.55), er * 0.82, er * 0.5], col: f.eye || "#17131A", seg: "small", bone: eyes });
        B.ell({ c: add3(ec, [s * er * 0.3 + er * 0.12, er * 0.42, er * 0.62]), r: [er * 0.3, er * 0.3, er * 0.22], col: "#FFFFFF", seg: "small", bone: eyes });
    }
    // a face of its own: upper lids (soft, sleepy, kind) and / or brows, in the fur's colour, on the head (they stay when it blinks)
    if (hd.lid) for (const s of [1, -1]) B.ell({ c: [s * hd.eyeX, eyeAt[1] + er * (1.15 - hd.lid * 0.55), eyeAt[2] + er * 0.1], r: [er * 1.25, er * 0.6, er * 0.95], rot: [0.25, 0, -s * (hd.lidTilt || 0)], col: f.lid || f.head || f.base, seg: "small", bone: head });
    if (hd.brow) for (const s of [1, -1]) B.cap({ a: [s * (hd.eyeX - er * 0.9), eyeAt[1] + er * (1.9 + (hd.browIn || 0)), eyeAt[2] + er * 0.15], b: [s * (hd.eyeX + er * 1.1), eyeAt[1] + er * (1.9 + (hd.browOut || 0)), eyeAt[2] - er * 0.2], ra: er * hd.brow, rb: er * hd.brow * 0.7, flat: 0.6, col: f.brow || f.ears || f.base, bone: head, steps: 1 });
    // ears
    const er0 = hd.ears;
    if (er0) for (const s of [1, -1]) {
        const eb = I(s > 0 ? "earL" : "earR"), at = add3(hc, [s * earTop[0], earTop[1], earTop[2]]), inner = f.earIn || "#E8A2A8";
        if (er0.kind === "flop") {
            const out = er0.out == null ? 0.35 : er0.out;
            B.ell({ c: add3(at, [s * er0.len * out * 0.5, -er0.len * 0.46, 0]), r: [er0.thick || er0.w * 0.3, er0.len * 0.56, er0.w * 0.55], rot: [0, 0, s * out], col: f.ears || f.base, seg: "mid", bone: eb });
        } else if (er0.kind === "up") {
            const lean = er0.lean == null ? 0.25 : er0.lean, tip = add3(at, [s * er0.len * lean, er0.len, -er0.len * 0.08]);
            B.cap({ a: add3(at, [0, -er0.len * 0.2, 0]), b: tip, ra: er0.w * 0.55, rb: er0.w * 0.1, flat: 0.5, col: f.ears || f.base, bone: eb, steps: 2 });
            B.cap({ a: add3(at, [s * 0.002, -er0.len * 0.05, er0.w * 0.12]), b: add3(tip, [0, -er0.len * 0.28, er0.w * 0.1]), ra: er0.w * 0.3, rb: er0.w * 0.05, flat: 0.4, col: inner, bone: eb, steps: 1 });
        } else if (er0.kind === "long") {
            const lean = er0.lean == null ? 0.15 : er0.lean;
            B.ell({ c: add3(at, [s * er0.len * lean * 0.5, er0.len * 0.45, -er0.len * 0.08]), r: [er0.w * 0.5, er0.len * 0.55, er0.thick || er0.w * 0.22], rot: [-0.18, 0, -s * lean], col: f.ears || f.base, seg: "mid", bone: eb });
            B.ell({ c: add3(at, [s * er0.len * lean * 0.5, er0.len * 0.45, -er0.len * 0.08 + (er0.thick || er0.w * 0.22) * 0.7]), r: [er0.w * 0.3, er0.len * 0.42, er0.w * 0.08], rot: [-0.18, 0, -s * lean], col: inner, seg: "small", bone: eb });
        } else {       // "round"
            B.ell({ c: add3(at, [0, er0.len * 0.3, 0]), r: [er0.w * 0.5, er0.len * 0.5, er0.w * 0.2], col: f.ears || f.base, seg: "mid", bone: eb });
            B.ell({ c: add3(at, [0, er0.len * 0.3, er0.w * 0.14]), r: [er0.w * 0.3, er0.len * 0.3, er0.w * 0.08], col: inner, seg: "small", bone: eb });
        }
    }
    // tail
    if (tl.len > 0) {
        if (tl.kind === "pom") B.ell({ c: add3(tb, [0, tl.len * 0.2, -tl.len * 0.3]), r: [tl.len * 0.6, tl.len * 0.55, tl.len * 0.6], col: f.tail || f.belly || f.base, seg: "mid", bone: I("tail1") });
        else for (let i = 0; i < 3; i++) {
            const r0 = tl.r + (tl.tip - tl.r) * (i / 3), r1 = tl.r + (tl.tip - tl.r) * ((i + 1) / 3), bi = I("tail" + (i + 1)), nx = i < 2 ? I("tail" + (i + 2)) : bi, pv = i > 0 ? I("tail" + i) : hips;
            B.cap({ a: tailPts[i], b: tailPts[i + 1], ra: r0 * (tl.fluff || 1), rb: r1 * (tl.fluff || 1), col: f.tail || f.base, col2: i === 2 && f.tailTip ? f.tailTip : undefined, split: tl.tipAt == null ? 0.35 : tl.tipAt, steps: 2,
                skin: t => (t < 0.3 ? [bi, 0.5 + t / 0.6, pv, 0.5 - t / 0.6] : t > 0.7 && nx !== bi ? [bi, 1 - (t - 0.7) / 0.6, nx, (t - 0.7) / 0.6] : [bi, 1, 0, 0]) });
        }
    }
    // fluff: a chest ruff, a shaggy back
    if (bd.ruff) B.ell({ c: [0, H - ry * 0.05, L / 2 + ry * 0.45], r: [rx * 0.8, ry * 0.85, bd.ruff], col: f.ruff || f.belly || f.base, seg: "mid", bone: chest });
    addExtras(B, def, sk);
    // things it wears
    const W = wear || {};
    if (W.neck) {
        const c = add3(nb, mul3(nd, nk.len * (W.neck.at == null ? 0.1 : W.neck.at))), r = nk.r * 1.22, tilt = Math.PI / 2 - np, nB = I("neck");
        const wsk = () => [nB, 0.6, chest, 0.4];
        B.ring({ c, r, tube: Math.max(0.006, nk.r * 0.16), tall: 1.5, rot: [tilt, 0, 0], col: W.neck.col, skin: wsk });
        const front = add3(c, mul3([0, -Math.cos(tilt) * 0 - Math.sin(np) * 0 - 0.0, 0], 1)), fdir = [0, -Math.sin(tilt), Math.cos(tilt)];
        const fp = add3(front, mul3(fdir, r));
        if (W.neck.shape === "collar") B.ell({ c: add3(fp, [0, -nk.r * 0.3, nk.r * 0.08]), r: [nk.r * 0.2, nk.r * 0.24, nk.r * 0.08], col: "#F2C230", seg: "small", skin: wsk });
        if (W.neck.shape === "bandana") {
            B.cap({ a: add3(fp, [0, nk.r * 0.1, nk.r * 0.04]), b: add3(fp, [0, -nk.r * 1.75, nk.r * 0.12]), ra: nk.r * 1.12, rb: nk.r * 0.06, flat: 0.2, col: W.neck.col, skin: wsk, steps: 3 });
            B.cap({ a: add3(fp, [0, -nk.r * 1.2, nk.r * 0.19]), b: add3(fp, [0, -nk.r * 1.78, nk.r * 0.16]), ra: nk.r * 0.42, rb: nk.r * 0.05, flat: 0.2, col: W.neck.trim || "#FFFFFF", skin: wsk, steps: 1 });
            for (const s of [1, -1]) B.ell({ c: add3(fp, [s * nk.r * 0.5, -nk.r * 0.55, nk.r * 0.2]), r: [nk.r * 0.1, nk.r * 0.1, nk.r * 0.05], col: W.neck.trim || "#FFFFFF", seg: "small", skin: wsk });
        }
        if (W.neck.shape === "bowtie") {
            const u = Math.max(nk.r, hd.r[0] * 0.7), bc = add3(fp, [0, -u * 0.5, u * 0.32]);      // (sized by the HEAD, tucked under the chin)
            for (const s of [1, -1]) B.ell({ c: add3(bc, [s * u * 0.5, 0, -u * 0.04]), r: [u * 0.42, u * 0.3, u * 0.14], rot: [0, 0, s * 0.3], col: W.neck.col, seg: "mid", skin: wsk });
            for (const s of [1, -1]) B.ell({ c: add3(bc, [s * u * 0.52, 0, u * 0.08]), r: [u * 0.2, u * 0.12, u * 0.06], rot: [0, 0, s * 0.3], col: W.neck.trim || "#FFFFFF", seg: "small", skin: wsk });
            B.ell({ c: add3(bc, [0, 0, u * 0.1]), r: [u * 0.17, u * 0.2, u * 0.16], col: W.neck.trim || "#FFFFFF", seg: "small", skin: wsk });
        }
        if (W.neck.shape === "rosette") {      // (first place: a pleated disc, a button, two tails)
            const u = Math.max(nk.r, hd.r[0] * 0.8), rc = add3(fp, [u * 0.2, -u * 0.55, u * 0.36]);
            for (const q of [-1, 1]) B.cap({ a: rc, b: add3(rc, [q * u * 0.24, -u * 0.95, -u * 0.02]), ra: u * 0.15, rb: u * 0.13, flat: 0.25, col: q > 0 ? W.neck.col : W.neck.trim, skin: wsk, steps: 1 });
            for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; B.ell({ c: add3(rc, [Math.sin(a) * u * 0.32, Math.cos(a) * u * 0.32, 0]), r: [u * 0.17, u * 0.17, u * 0.07], col: W.neck.col, seg: "small", skin: wsk }); }
            B.ell({ c: add3(rc, [0, 0, u * 0.06]), r: [u * 0.25, u * 0.25, u * 0.09], col: W.neck.trim || "#FFFFFF", seg: "mid", skin: wsk });
        }
    }
    if (W.body) {
        const k = 1.09, col = W.body.col, trim = W.body.trim || "#FFFFFF";
        const rings = trunk(k).slice(2, 8);
        B.loft({ rings, col, skin: spine });
        B.ring({ c: [0, rings[0].y, rings[0].z], r: Math.max(rings[0].rx, rings[0].ry) * 0.99, tube: ry * 0.07, rot: [Math.PI / 2, 0, 0], squash: [rings[0].rx / Math.max(rings[0].rx, rings[0].ry), rings[0].ry / Math.max(rings[0].rx, rings[0].ry)], col: trim, bone: hips });
        for (const [n, x] of [["FL", sx], ["FR", -sx]]) B.cap({ a: [x, shY + ry * 0.1, zf], b: [x, shY - knee * 0.75, zf], ra: lg.r * (lg.shoulder || 1.3) * 1.25, rb: lg.r * 1.3, col, col2: trim, split: 0.8, bone: I(n + "u"), steps: 2 });
    }
    return { geo: B.geometry(), sk, dim: { H, L, leg: lg.len, ry, rx, knee, paw: lg.paw, neck: nk.len, shY, zf, zb, hc, tail: tl.len, tailPitch: tp }, plan: "quad" };
}

// ── PLAN: a bird (parrot; chicken, duck, goose, rooster…) ──
function buildBird(def, wear, tier) {
    const B = new Builder(tier), f = def.fur, bd = def.body, lg = def.legs, hd = def.head, bk = def.beak, wg = def.wings, tl = def.tail, nk = def.neck || { len: 0, r: 0.02 };
    const tilt = bd.tilt || 0, H = lg.len + bd.r[1] * Math.cos(tilt) * 0.95 + bd.r[2] * Math.sin(tilt) * 0.5, bc = [0, H, 0];
    const up = [0, Math.cos(tilt), Math.sin(tilt)], fw = [0, -Math.sin(tilt), Math.cos(tilt)];
    const nkp = nk.pitch == null ? Math.PI / 2 - tilt * 0.3 : nk.pitch, nkd = [0, Math.sin(nkp), Math.cos(nkp)];
    const nb = add3(bc, mul3(up, bd.r[1] * 0.78)), hc = add3(add3(nb, mul3(nkd, nk.len + hd.r * 0.55)), [0, hd.up || 0, hd.fwd || 0]);
    const jawAt = add3(hc, [0, -hd.r * 0.25, hd.r * 0.7]), eyeAt = [0, hc[1] + (hd.eyeY == null ? hd.r * 0.18 : hd.eyeY), hc[2] + (hd.eyeZ == null ? hd.r * 0.45 : hd.eyeZ)];
    const shoulder = add3(bc, add3(mul3(up, bd.r[1] * 0.45), [bd.r[0] * 0.92, 0, 0]));
    const tailAt = add3(bc, add3(mul3(up, -bd.r[1] * 0.75), mul3(fw, -bd.r[2] * 0.55)));
    const hip = [lg.spread, lg.len, (lg.z || 0)];
    const sk = skeleton([
        ["root", null, bc], ["body", "root", bc], ["neck", "body", nb], ["head", "neck", hc], ["jaw", "head", jawAt], ["eyes", "head", eyeAt],
        ["wingL", "body", shoulder], ["wingR", "body", [-shoulder[0], shoulder[1], shoulder[2]]], ["tail", "body", tailAt],
        ["legL", "root", hip], ["legR", "root", [-hip[0], hip[1], hip[2]]],
    ]);
    const I = sk.i, body = I("body"), head = I("head");
    B.ell({ c: bc, r: bd.r, rot: [tilt, 0, 0], col: f.base, col2: f.belly, split: bd.bellySplit == null ? -0.15 : bd.bellySplit, splitAxis: "z", splitFlip: true, soft: 0.3, seg: "big", bone: body });
    if (nk.len > 0.01) B.cap({ a: add3(nb, mul3(nkd, -bd.r[1] * 0.3)), b: add3(hc, mul3(nkd, -hd.r * 0.3)), ra: nk.r * 1.3, rb: nk.r, col: f.neck || f.base, skin: t => { const w = sstep(0.1, 0.7, t); return [I("neck"), w, body, 1 - w]; } });
    B.ell({ c: hc, r: [hd.r, hd.r * (hd.tall || 1), hd.r * (hd.deep || 1)], col: f.head || f.base, seg: "big", bone: head });
    if (hd.cheek) for (const s of [1, -1]) B.ell({ c: add3(hc, [s * hd.r * 0.62, hd.r * 0.05, hd.r * 0.42]), r: [hd.r * 0.42, hd.cheek, hd.cheek], col: f.cheek || "#FFFFFF", seg: "mid", bone: head });
    // the beak
    const bt = add3(hc, [0, -hd.r * 0.1 + (bk.up || 0), hd.r * 0.82]);
    if (bk.kind === "hook") {
        const mid = add3(bt, [0, bk.r * 0.15, bk.len * 0.55]), tip = add3(bt, [0, -bk.r * 1.25, bk.len * 0.72]);
        B.cap({ a: add3(bt, [0, bk.r * 0.1, -bk.len * 0.2]), b: mid, ra: bk.r * 1.05, rb: bk.r * 0.78, col: f.beak, bone: head, steps: 2 });
        B.cap({ a: mid, b: tip, ra: bk.r * 0.78, rb: bk.r * 0.1, col: f.beak, col2: f.beakTip, split: 0.55, bone: head, steps: 3 });
        B.ell({ c: add3(bt, [0, bk.r * 0.7, bk.len * 0.22]), r: [bk.r * 0.32, bk.r * 0.14, bk.len * 0.3], col: f.beakShine || "#FFFFFF", seg: "small", bone: head });
        B.cap({ a: add3(bt, [0, -bk.r * 0.75, -bk.len * 0.15]), b: add3(bt, [0, -bk.r * 1.0, bk.len * 0.38]), ra: bk.r * 0.62, rb: bk.r * 0.2, col: f.beakLow || f.beakTip || f.beak, bone: I("jaw"), steps: 2 });
    } else if (bk.kind === "bill") {
        B.ell({ c: add3(bt, [0, 0, bk.len * 0.45]), r: [bk.r, bk.r * 0.38, bk.len * 0.6], col: f.beak, seg: "mid", bone: head });
        B.ell({ c: add3(bt, [0, -bk.r * 0.4, bk.len * 0.38]), r: [bk.r * 0.85, bk.r * 0.22, bk.len * 0.5], col: f.beakLow || f.beak, seg: "small", bone: I("jaw") });
    } else {
        B.cap({ a: add3(bt, [0, 0, -bk.len * 0.1]), b: add3(bt, [0, -bk.r * 0.2, bk.len]), ra: bk.r, rb: bk.r * 0.12, col: f.beak, bone: head, steps: 2 });
        B.cap({ a: add3(bt, [0, -bk.r * 0.55, -bk.len * 0.1]), b: add3(bt, [0, -bk.r * 0.5, bk.len * 0.8]), ra: bk.r * 0.7, rb: bk.r * 0.1, col: f.beakLow || f.beak, bone: I("jaw"), steps: 1 });
    }
    const eyes = I("eyes"), er = hd.eye;
    for (const s of [1, -1]) {
        const ec = [s * (hd.eyeX == null ? hd.r * 0.78 : hd.eyeX), eyeAt[1], eyeAt[2]];
        if (hd.ring) B.ell({ c: add3(ec, [-s * er * 0.25, 0, 0]), r: [er * 0.6, er * (1 + hd.ring), er * (1 + hd.ring)], col: f.eyeRing || "#FFFFFF", seg: "small", bone: head });
        B.ell({ c: ec, r: [er * 0.7, er * 1.1, er], col: f.eye || "#17131A", seg: "small", bone: eyes });
        B.ell({ c: add3(ec, [s * er * 0.5, er * 0.4, er * 0.35]), r: [er * 0.25, er * 0.3, er * 0.3], col: "#FFFFFF", seg: "small", bone: eyes });
        if (hd.brow) B.cap({ a: add3(ec, [s * er * 0.2, er * (1.7 + (hd.browIn || 0)), er * 1.3]), b: add3(ec, [s * er * 0.3, er * (1.9 + (hd.browOut || 0)), -er * 1.4]), ra: er * hd.brow, rb: er * hd.brow * 0.6, col: f.brow || f.head || f.base, bone: head, steps: 1 });
    }
    // wings (folded along the body), tail feathers
    for (const s of [1, -1]) {
        const wc = add3([s * shoulder[0], shoulder[1], shoulder[2]], add3(mul3(up, -wg.len * 0.46), mul3(fw, -wg.w * 0.15)));
        const wb = I(s > 0 ? "wingL" : "wingR"), wr = [tilt + (wg.sweep || 0.25), 0, 0], th = wg.thick || 0.012;
        B.ell({ c: wc, r: [th, wg.len * 0.5, wg.w * 0.5], rot: wr, col: f.wing || f.base, seg: "mid", bone: wb });
        // feather steps: three rows of flight feathers down the wing's trailing edge, each a shade on
        const down = [0, -Math.cos(wr[0]), -Math.sin(wr[0])], bk2 = [0, Math.sin(wr[0]), -Math.cos(wr[0])], cols = [f.wingMid || f.wing || f.base, f.wingTip || f.wing || f.base, f.wingEnd || f.wingTip || f.base];
        for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) {
            const o = add3(wc, add3(mul3(down, wg.len * (0.12 + r * 0.2)), add3(mul3(bk2, wg.w * (0.02 - q * 0.3)), [s * th * (0.9 + r * 0.35), 0, 0])));
            B.ell({ c: o, r: [th * 0.6, wg.len * 0.19, wg.w * 0.2], rot: wr, col: cols[r], seg: "small", bone: wb });
        }
    }
    if (tl && tl.len > 0) {
        const tp = tl.pitch == null ? -1.0 : tl.pitch, td = [0, Math.sin(tp), -Math.cos(tp)];
        const n = tl.fan || 1;
        for (let i = 0; i < n; i++) { const a = n > 1 ? (i / (n - 1) - 0.5) * (tl.spread || 0.6) : 0; const d = [Math.sin(a) * Math.cos(tp), td[1], td[2] * Math.cos(a)];
            B.cap({ a: tailAt, b: add3(tailAt, mul3(d, tl.len)), ra: tl.w * 0.5, rb: tl.w * (tl.tipW == null ? 0.35 : tl.tipW), flat: 0.3, col: f.tail || f.base, col2: f.tailTip, split: 0.6, bone: I("tail"), steps: 2 }); }
    }
    for (const s of [1, -1]) {
        const li = I(s > 0 ? "legL" : "legR"), x = s * lg.spread, z = lg.z || 0;
        B.cap({ a: [x, lg.len + bd.r[1] * 0.2, z], b: [x, lg.r, z], ra: lg.r * (lg.thigh || 1.6), rb: lg.r, col: f.feet || f.beak, bone: li, steps: 2 });
        for (const [a, len] of [[-0.5, 1], [0, 1.1], [0.5, 1], [Math.PI, 0.7]]) B.cap({ a: [x, lg.r * 0.9, z], b: [x + Math.sin(a) * lg.foot * len, lg.r * 0.6, z + Math.cos(a) * lg.foot * len], ra: lg.r * 0.9, rb: lg.r * 0.55, col: f.feet || f.beak, bone: li, steps: 1, ring: 4 });
    }
    addExtras(B, def, sk);
    const W = wear || {};
    if (W.neck) {
        const c = add3(nb, mul3(nkd, nk.len * 0.3 + hd.r * 0.05)), r = Math.max(nk.r, hd.r * 0.72);
        B.ring({ c, r, tube: hd.r * 0.09, tall: 1.4, col: W.neck.col, bone: body });
        const fp = add3(c, [0, 0, r]);
        if (W.neck.shape === "rosette") { for (const q of [1, -1]) B.cap({ a: fp, b: add3(fp, [q * hd.r * 0.2, -hd.r * 0.7, 0]), ra: hd.r * 0.12, rb: hd.r * 0.1, flat: 0.3, col: W.neck.col, bone: body, steps: 1 }); B.ell({ c: add3(fp, [0, 0, hd.r * 0.05]), r: [hd.r * 0.36, hd.r * 0.36, hd.r * 0.1], col: W.neck.col, seg: "mid", bone: body }); B.ell({ c: add3(fp, [0, 0, hd.r * 0.12]), r: [hd.r * 0.18, hd.r * 0.18, hd.r * 0.09], col: W.neck.trim || "#FFFFFF", seg: "small", bone: body }); }
        if (W.neck.shape === "bowtie") { for (const s of [1, -1]) B.cap({ a: fp, b: add3(fp, [s * hd.r * 0.6, 0, -hd.r * 0.05]), ra: hd.r * 0.08, rb: hd.r * 0.28, flat: 0.35, col: W.neck.col, bone: body, steps: 1 }); B.ell({ c: add3(fp, [0, 0, hd.r * 0.05]), r: [hd.r * 0.11, hd.r * 0.13, hd.r * 0.1], col: W.neck.col, seg: "small", bone: body }); }
    }
    return { geo: B.geometry(), sk, dim: { H, leg: lg.len, ry: bd.r[1], hc, tilt }, plan: "bird" };
}

// ── PLAN: a fish ──
function buildFish(def, wear, tier) {
    const B = new Builder(tier), f = def.fur, bd = def.body, H = def.swimY || 0, L = bd.r[2];
    const sk = skeleton([["root", null, [0, H, 0]], ["body", "root", [0, H, L * 0.3]], ["tail1", "body", [0, H, -L * 0.35]], ["tail2", "tail1", [0, H, -L * 0.95]], ["finL", "body", [bd.r[0] * 0.8, H - bd.r[1] * 0.3, L * 0.15]], ["finR", "body", [-bd.r[0] * 0.8, H - bd.r[1] * 0.3, L * 0.15]], ["eyes", "body", [0, H + bd.r[1] * 0.2, L * 0.62]]]);
    const I = sk.i;
    B.ell({ c: [0, H, 0], r: bd.r, col: f.base, col2: f.belly, split: -0.3, seg: "big", skin: (x, y, z) => { const w = sstep(-L * 0.75, -L * 0.1, z); return [I("body"), w, I("tail1"), 1 - w]; } });
    const tf = def.tail, thin = Math.max(0.0025, bd.r[0] * 0.14);
    // fins are flat leaves: a two-lobed fan tail, a dorsal fin, two side fins
    for (const s of [1, -1]) B.ell({ c: [0, H + s * tf.h * 0.5, -L * 0.9 - tf.len * 0.5], r: [thin, tf.h * 0.62, tf.len * 0.72], rot: [s * 0.55, 0, 0], col: f.fin || f.base, col2: f.finTip, split: -0.1, splitAxis: "z", soft: 0.5, seg: "mid", bone: I("tail2") });
    B.ell({ c: [0, H + bd.r[1] * 0.95, -L * 0.1], r: [thin, bd.r[1] * 0.5, L * 0.5], rot: [0.25, 0, 0], col: f.fin || f.base, col2: f.finTip, split: 0.2, soft: 0.5, splitFlip: true, seg: "mid", skin: () => [I("body"), 0.7, I("tail1"), 0.3] });
    for (const s of [1, -1]) B.ell({ c: [s * bd.r[0] * 1.25, H - bd.r[1] * 0.55, L * 0.02], r: [bd.r[0] * 0.75, thin, L * 0.32], rot: [0.5, 0, -s * 0.7], col: f.fin || f.base, col2: f.finTip, split: -0.1, splitAxis: "z", soft: 0.5, seg: "small", bone: I(s > 0 ? "finL" : "finR") });
    const er = def.eye;
    for (const s of [1, -1]) {
        const ec = [s * bd.r[0] * 0.72, H + bd.r[1] * 0.2, L * 0.62];
        B.ell({ c: ec, r: [er * 0.7, er * 1.25, er * 1.25], col: "#FFFFFF", seg: "small", bone: I("eyes") });
        B.ell({ c: add3(ec, [s * er * 0.45, 0, er * 0.2]), r: [er * 0.45, er * 0.75, er * 0.75], col: "#17131A", seg: "small", bone: I("eyes") });
    }
    addExtras(B, def, sk);
    return { geo: B.geometry(), sk, dim: { H, L, ry: bd.r[1] }, plan: "fish" };
}
const PLANS = { quad: buildQuad, bird: buildBird, fish: buildFish };

// ── pose → bones ──
const rot = (b, x, y, z) => b.rotation.set(x || 0, y || 0, z || 0);
const APPLY = {
    quad(a, P) {
        const b = a.sk.by, d = a.dim, r = b.root;
        r.position.set(r.userData.rest.x + P.rx * d.leg, r.userData.rest.y + P.ry * d.leg, r.userData.rest.z + P.rz * d.leg);
        rot(r, P.rp, P.ryaw, P.rr);
        rot(b.hips, P.hipsX, P.hipsY, 0); rot(b.chest, P.chestX, P.chestY, 0);
        rot(b.neck, P.neckX, P.neckY, 0); rot(b.head, P.headX, P.headY, P.headZ); rot(b.jaw, P.jaw, 0, 0);
        rot(b.earL, P.earX, 0, P.earLz); rot(b.earR, P.earX, 0, -P.earRz);
        b.eyes.scale.y = Math.max(0.08, 1 - P.blink);
        rot(b.FLu, P.FLu, 0, P.FLz); rot(b.FLl, P.FLl, 0, 0); rot(b.FRu, P.FRu, 0, -P.FRz); rot(b.FRl, P.FRl, 0, 0);
        rot(b.BLu, P.BLu, 0, P.BLz); rot(b.BLl, P.BLl, 0, 0); rot(b.BRu, P.BRu, 0, -P.BRz); rot(b.BRl, P.BRl, 0, 0);
        rot(b.tail1, P.tailX, P.tailY, 0); rot(b.tail2, P.tailX * 0.6 + P.tailCurl, P.tailY * 1.2, 0); rot(b.tail3, P.tailX * 0.4 + P.tailCurl, P.tailY * 1.4, 0);
    },
    bird(a, P) {
        const b = a.sk.by, d = a.dim, r = b.root;
        r.position.set(r.userData.rest.x + P.rx * d.leg, r.userData.rest.y + P.ry * d.leg, r.userData.rest.z + P.rz * d.leg);
        rot(r, 0, P.ryaw, P.rr); rot(b.body, P.rp, 0, 0);
        rot(b.neck, P.neckX, P.neckY, 0); rot(b.head, P.headX, P.headY, P.headZ); rot(b.jaw, P.jaw, 0, 0);
        b.eyes.scale.y = Math.max(0.08, 1 - P.blink);
        rot(b.wingL, P.wingX, 0, P.wingL); rot(b.wingR, P.wingX, 0, -P.wingR); rot(b.tail, P.tailX, P.tailY, 0);
        rot(b.legL, P.FLu, 0, 0); rot(b.legR, P.FRu, 0, 0);
    },
    fish(a, P) {
        const b = a.sk.by, d = a.dim, r = b.root;
        r.position.set(r.userData.rest.x, r.userData.rest.y + P.ry * d.ry, r.userData.rest.z + P.rz * d.L);
        rot(r, P.rp, P.ryaw, P.rr); rot(b.body, 0, P.chestY, 0); rot(b.tail1, 0, P.tailY, 0); rot(b.tail2, 0, P.tailY * 1.5 + P.tailCurl, 0);
        rot(b.finL, 0, 0, P.wingL); rot(b.finR, 0, 0, -P.wingR);
    },
};

// ── an animal ──
class Animal {
    constructor(id, opts = {}) {
        this.id = id; this.look = opts.look || ""; this.tier = opts.tier || tierNow();
        this.def = animalDef(id, this.look);
        if (!this.def) throw new Error("pets/rig: unknown animal " + id);
        this.plan = this.def.plan; this.clips = CLIPS[this.plan];
        this.group = new THREE.Group(); this.group.name = "animal:" + id;
        this.scale = (opts.scale || 1) * (this.def.scale || 1);
        this.group.scale.setScalar(this.scale);
        this.P = blankPose(); this.Pa = blankPose(); this.Pb = blankPose();
        this.clip = ""; this.prev = ""; this.t = Math.random() * 10; this.tPrev = 0; this.fade = 1; this.fadeDur = 0.25; this.rate = 1; this.once = null;
        this.L = { wag: 0, flap: 0, mood: 0, blinkT: 1 + Math.random() * 3, blink: 0, lookYaw: 0, lookPitch: 0, wantYaw: 0, wantPitch: 0, look: null, tongue: 0, seed: Math.random() * 100 };
        this.shadow = opts.shadow !== false;
        this.build(opts.wear || null);
        this.set(opts.clip || (this.clips.swim ? "swim" : "idle"), { fade: 0 });
        this.update(0);
    }
    build(wear) {
        const old = this.mesh;
        const built = PLANS[this.plan](this.def, resolveWear(wear), this.tier);
        this.sk = built.sk; this.dim = built.dim;
        const mesh = new THREE.SkinnedMesh(built.geo, material());
        mesh.add(this.sk.root); mesh.bind(new THREE.Skeleton(this.sk.list));
        mesh.castShadow = this.tier !== "low"; mesh.receiveShadow = false; mesh.frustumCulled = true; mesh.name = "animalMesh"; mesh.raycast = boxRay;
        this.group.add(mesh); this.mesh = mesh; this.wear = wear || null;
        this.tris = built.geo.index.count / 3;
        if (old) { this.group.remove(old); old.geometry.dispose(); old.skeleton.dispose(); }
        if (this.shadow && !this.blob && this.plan !== "fish") {
            const r = this.plan === "quad" ? [this.dim.rx * 3.2, this.dim.L + this.dim.ry * 2.6] : [this.dim.ry * 2.6, this.dim.ry * 2.8];
            this.blob = new THREE.Mesh(blobGeo(), blobMaterial()); this.blob.scale.set(r[0], 1, r[1]); this.blob.position.y = 0.012 / this.scale; this.blob.renderOrder = 1; this.blob.name = "animalBlob";
            this.group.add(this.blob);
        }
    }
    /** Put things on / take them off: { neck: itemDef | { shape, col }, body: … } (null = nothing). Rebuilds the one mesh. */
    dress(wear) { if (JSON.stringify(wear || null) === JSON.stringify(this.wear || null)) return; this.build(wear); APPLY[this.plan](this, this.P); }
    /** Play a clip: opts { fade (s, default 0.25), rate, once: true (→ back to `then` || "idle" when it ends), then, onEnd } */
    set(name, opts = {}) {
        if (!this.clips[name]) name = this.clips.idle ? "idle" : Object.keys(this.clips)[0];
        if (name === this.clip && !opts.restart) { if (opts.rate) this.rate = opts.rate; return this; }
        this.prev = this.clip; this.tPrev = this.t; this.ratePrev = this.rate;
        this.clip = name; this.t = opts.keepT ? this.t : 0; this.rate = opts.rate || 1;
        this.fadeDur = opts.fade == null ? 0.25 : opts.fade; this.fade = this.prev && this.fadeDur > 0 ? 0 : 1;
        const c = this.clips[name];
        this.once = opts.once || c.once ? { then: opts.then || "idle", onEnd: opts.onEnd || null, dur: (c.dur || 1) } : null;
        return this;
    }
    /** Ground speed (m/s, the animal's own scale) → the right gait at the right leg rate (feet don't slide). */
    move(speed) {
        const g = this.def.gait || {}, s = Math.abs(speed) / this.scale;
        if (s < 0.03) { if (this.clip === "walk" || this.clip === "trot" || this.clip === "run" || this.clip === "hop") this.set("idle"); return this; }
        const name = g.hop ? "hop" : s > (g.run || 9e9) ? "run" : s > (g.trot || 9e9) ? "trot" : "walk";
        const stride = (g.stride || {})[name] || (this.dim.leg || 0.1) * (name === "walk" ? 2.2 : name === "trot" ? 3 : 4.2);
        this.set(this.clips[name] ? name : "walk", { fade: 0.18, keepT: true });
        this.rate = Math.max(0.35, s / stride);
        return this;
    }
    wag(v) { this.L.wag = Math.max(0, Math.min(1, v)); return this; }
    flap(v) { this.L.flap = Math.max(0, Math.min(1, v)); return this; }
    /** −1 sulking (head + tail low, slow) … 0 … +1 happy (tail up, tongue out, bouncy). */
    mood(v) { this.L.mood = Math.max(-1, Math.min(1, v)); return this; }
    /** Look at a world point (a THREE.Vector3) or null = straight ahead. */
    lookAt(v) { this.L.look = v || null; return this; }
    bone(name) { return this.sk.by[name] || null; }
    update(dt) {
        const C = this.clips, L = this.L;
        this.t += dt * this.rate * (C[this.clip].noMood ? 1 : 1 + L.mood * 0.12);
        const cur = C[this.clip];
        if (this.once && this.t >= this.once.dur) { const o = this.once; this.once = null; this.set(o.then, { fade: 0.3 }); if (o.onEnd) { try { o.onEnd(); } catch (e) { console.error(e); } } return this.update(0); }
        blankPose(this.Pb); cur.fn(this.Pb, this.t, this);
        let P = this.Pb;
        if (this.fade < 1) {
            this.fade = Math.min(1, this.fade + dt / Math.max(0.01, this.fadeDur));
            this.tPrev += dt * (this.ratePrev || 1);
            blankPose(this.Pa); if (C[this.prev]) C[this.prev].fn(this.Pa, this.tPrev, this);
            const k = this.fade * this.fade * (3 - 2 * this.fade), A = this.Pa, Bp = this.Pb, O = this.P;
            for (const key of KEYS) O[key] = A[key] + (Bp[key] - A[key]) * k;
            P = O;
        }
        // layers: the tail, the ears in the wind, a blink, the mood, where it looks
        const tt = ctx.time || this.t, s = L.seed;
        if (L.wag > 0.01) { const w = L.wag; P.tailY += Math.sin(tt * (9 + w * 7) + s) * (0.35 + w * 0.55) * w; P.hipsY += Math.sin(tt * (9 + w * 7) + s) * 0.06 * w * w; P.tailX += 0.25 * w; }
        if (L.flap > 0.01) { const f = L.flap, fl = Math.sin(tt * 23 + s) * 0.22 + Math.sin(tt * 37 + s * 2) * 0.12; P.earLz += (0.9 + fl) * f; P.earRz += (0.9 - fl) * f; P.earX += (0.5 + fl * 0.4) * f; P.tailY += Math.sin(tt * 19) * 0.25 * f; P.blink = Math.max(P.blink, 0.35 * f); P.jaw += 0.3 * f; }
        if (L.mood < 0) { const m = -L.mood; P.neckX += 0.32 * m; P.headX += 0.2 * m; P.tailX -= 0.75 * m; P.earX += 0.18 * m; P.earLz -= 0.15 * m; P.earRz -= 0.15 * m; }
        else if (L.mood > 0) { P.tailX += 0.3 * L.mood; P.jaw += 0.22 * L.mood * (cur.pant === false ? 0 : 1); }
        L.blinkT -= dt; if (L.blinkT <= 0) { L.blink = 0.14; L.blinkT = 1.6 + ((Math.sin(tt * 12.9898 + s) * 43758.5453) % 1 + 1) % 1 * 3.4; }
        if (L.blink > 0) { L.blink -= dt; P.blink = Math.max(P.blink, 1); }
        if (L.look && !cur.noLook) {
            this.group.updateWorldMatrix(true, false);
            _v.copy(L.look); this.group.worldToLocal(_v);
            const hy = (this.dim.hc ? this.dim.hc[1] : this.dim.H), hz = this.dim.hc ? this.dim.hc[2] : 0;
            L.wantYaw = Math.max(-1.1, Math.min(1.1, Math.atan2(_v.x, _v.z - hz)));
            L.wantPitch = Math.max(-0.7, Math.min(0.6, -Math.atan2(_v.y - hy, Math.hypot(_v.x, _v.z - hz))));
        } else { L.wantYaw = 0; L.wantPitch = 0; }
        const lk = Math.min(1, dt * 6);
        L.lookYaw += (L.wantYaw - L.lookYaw) * lk; L.lookPitch += (L.wantPitch - L.lookPitch) * lk;
        P.neckY += L.lookYaw * 0.4; P.headY += L.lookYaw * 0.6; P.headX += L.lookPitch * 0.6; P.neckX += L.lookPitch * 0.3;
        APPLY[this.plan](this, P);
        return this;
    }
    dispose() { this.group.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); }
}
/** wear → { neck: { shape, col }, body: { shape, col } } from item defs or plain objects. */
function resolveWear(w) {
    if (!w) return null;
    const o = {};
    for (const slot of ["neck", "body"]) if (w[slot] && typeof w[slot] === "object" && w[slot].col) o[slot] = { shape: w[slot].shape || (slot === "neck" ? "collar" : "sweater"), col: w[slot].col, trim: w[slot].trim };
    return o;
}
/** Build one animated animal. opts: { look, wear: { neck: { shape, col }, body: { shape, col } }, tier, scale, clip, shadow } */
export function makeAnimal(id, opts) { return new Animal(id, opts); }

// ── a HERD: many standing animals, ONE instanced draw per pose, a two-pose bob (no skeletons) ──
/** The animal's mesh frozen in a pose (CPU-skinned) → a plain BufferGeometry (position, normal, color). */
export function bakePose(id, { look, clip = "idle", t = 0, tier, wear } = {}) {
    const a = new Animal(id, { look, tier, wear, shadow: false, clip });
    a.L.blinkT = 99; a.t = t; a.update(0);
    a.group.updateMatrixWorld(true); a.mesh.skeleton.update();
    const g = a.mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, out = new Float32Array(pos.count * 3), outN = new Float32Array(pos.count * 3);
    const v = new THREE.Vector3(), n = new THREE.Vector3(), m3 = new THREE.Matrix3();
    for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i); a.mesh.applyBoneTransform(i, v); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z;
        const bi = g.attributes.skinIndex.getX(i);
        _m.multiplyMatrices(a.mesh.skeleton.bones[bi].matrixWorld, a.mesh.skeleton.boneInverses[bi]); m3.setFromMatrix4(_m);
        n.fromBufferAttribute(nor, i).applyMatrix3(m3).normalize(); outN[i * 3] = n.x; outN[i * 3 + 1] = n.y; outN[i * 3 + 2] = n.z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(out, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(outN, 3)); geo.setAttribute("color", g.attributes.color.clone()); geo.setIndex(g.index.clone());
    geo.scale(a.scale, a.scale, a.scale); geo.computeBoundingSphere();
    a.mesh.geometry.dispose(); a.mesh.skeleton.dispose();
    return geo;
}
let HERD_MAT = null;
/** list: [{ x, z, h, y?, pose? ("idle" | "eat" | "lie" | "sit" | any clip), look?, scale? }] → one InstancedMesh per
 *  (look, pose). update(t) breathes / bobs them (cheap: a matrix each; call it at a few Hz if you like). */
export function makeHerd(id, list, opts = {}) {
    const tier = opts.tier || "low", group = new THREE.Group(), sets = new Map(), o = new THREE.Object3D();
    group.name = "herd:" + id;
    if (!HERD_MAT) HERD_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, name: "petsHerd" });
    list.forEach((it, i) => { const key = (it.look || "") + "|" + (it.pose || "idle"); if (!sets.has(key)) sets.set(key, []); sets.get(key).push(Object.assign({ i, ph: (i * 2.399) % 6.28 }, it)); });
    let tris = 0;
    for (const [key, items] of sets) {
        const [look, pose] = key.split("|"), geo = bakePose(id, { look, clip: pose, t: 0.4, tier });
        const im = new THREE.InstancedMesh(geo, HERD_MAT, items.length);
        im.castShadow = false; im.userData.items = items; im.name = "herd:" + key;
        tris += geo.index.count / 3 * items.length;
        group.add(im);
    }
    const herd = {
        group, draws: sets.size, tris, count: list.length,
        update(t) {
            for (const im of group.children) {
                const items = im.userData.items;
                for (let k = 0; k < items.length; k++) {
                    const it = items[k], b = Math.sin(t * 1.7 + it.ph), s = it.scale || 1;
                    o.position.set(it.x, it.y || 0, it.z); o.rotation.set(0, it.h || 0, 0); o.scale.set(s * (1 + b * 0.012), s * (1 + b * 0.022), s * (1 - b * 0.008));
                    o.updateMatrix(); im.setMatrixAt(k, o.matrix);
                }
                im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
            }
        },
        dispose() { group.removeFromParent(); for (const im of group.children) { im.geometry.dispose(); im.dispose(); } },
    };
    herd.update(0);
    return herd;
}

export const KIT = { DEFS, CLIPS, SEG, PLANS, material };
