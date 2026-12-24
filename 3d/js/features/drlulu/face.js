// features/drlulu/face.js — 🙂 CLAY ON A REAL PERSON: any townsperson (core/people.js, the skinned one or the plain one) wears a face made of twenty numbers (clay.js).
// Their figure stays ONE mesh and one draw; the head's vertices are moved here once (and again only when the face changes), eyebrows are sewn into the same mesh.
//   const F = wear(person, f, { rows: 1 }) → { set(f, rows), frame, drop() }      frame: { x, y, z, r } the head in the figure's own space
import * as THREE from "three";
import { ownBake } from "../lulu/npc.js";
import { TAG, bend, brow, blank } from "./clay.js";

const RING = 7, SIDE = 5, ROWS = 4, _o = [0, 0, 0], _p = [0, 0, 0], _q = [0, 0, 0], _c = new THREE.Color();
/** lib_people's head, by the figure's height: radius 0.19, its middle 1.5505 up (a grown-up of 1.62 m; H from where the shoulders are). */
const headOf = shoulder => { const k = shoulder / 1.3; return { x: 0, y: 1.5505 * k, z: 0, r: 0.19 * k }; };

/** What a vertex of the head is made of. m: "hair" | "mouth" | "cheek" | "eye" | "hat" | "skin" (by its material) */
function tagOf(m, x, y, z) {
    if (m !== "skin") return TAG[m];
    const r = Math.hypot(x, z); if (r < 0.33 && (y < -1.05 || (y > -0.9 && y < -0.5))) return TAG.neck;
    const e = Math.hypot((Math.abs(x) - 0.98) / 0.158, y / 0.237, z / 0.105); return Math.abs(e - 1) < 0.12 ? TAG.ear : TAG.skin;
}
const SORT = [[/^Hair/, "hair"], [/^Mouth/, "mouth"], [/^Cheek/, "cheek"], [/^Eye/, "eye"], [/^(Kippah|Hat|Cap|Tichel|Shades)/, "hat"], [/^Skin/, "skin"]];
const sort = name => { for (const [re, k] of SORT) if (re.test(name || "")) return k; return null; };

/** One lump of vertices in the figure's own space: P, N (rest), tag per vertex (255 = not the head's). */
class Lump {
    constructor(P, N, tags, H, off = [0, 0, 0], ns = 3, nk = 1) {
        this.ns = ns; this.nk = nk;          // (how her normals are kept: numbers apart, and how big one is)
       
        const at = []; for (let i = 0; i < tags.length; i++) if (tags[i] !== 255) at.push(i);
        this.at = at; this.tags = tags; this.H = H; this.off = off; this.P0 = new Float32Array(at.length * 3); this.N0 = new Float32Array(at.length * 3);
        at.forEach((i, k) => { this.P0[k * 3] = (P[i * 3] + off[0] - H.x) / H.r; this.P0[k * 3 + 1] = (P[i * 3 + 1] + off[1] - H.y) / H.r; this.P0[k * 3 + 2] = (P[i * 3 + 2] + off[2] - H.z) / H.r; for (let j = 0; j < 3; j++) this.N0[k * 3 + j] = N[i * ns + j] / nk; });
    }
    /** Bent to f, into the arrays that are drawn. The new way a surface faces is felt out a hair's breadth to two sides. */
    to(f, P, N) {
        const { at, P0, N0, H, off, tags, ns, nk } = this, e = 0.012;
        for (let k = 0; k < at.length; k++) {
            const i = at[k], t = tags[i], x = P0[k * 3], y = P0[k * 3 + 1], z = P0[k * 3 + 2]; bend(t, x, y, z, f, _o);
            P[i * 3] = _o[0] * H.r + H.x - off[0]; P[i * 3 + 1] = _o[1] * H.r + H.y - off[1]; P[i * 3 + 2] = _o[2] * H.r + H.z - off[2];
            const nx = N0[k * 3], ny = N0[k * 3 + 1], nz = N0[k * 3 + 2]; let ax = -nz, ay = 0, az = nx; if (Math.abs(ny) > 0.9) { ax = 0; ay = nz; az = -ny; } const l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
            const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax;
            bend(t, x + ax * e, y + ay * e, z + az * e, f, _p); bend(t, x + bx * e, y + by * e, z + bz * e, f, _q);
            const ux = _p[0] - _o[0], uy = _p[1] - _o[1], uz = _p[2] - _o[2], vx = _q[0] - _o[0], vy = _q[1] - _o[1], vz = _q[2] - _o[2]; let cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; const m = Math.hypot(cx, cy, cz);
            if (m > 1e-9) { N[i * ns] = cx / m * nk; N[i * ns + 1] = cy / m * nk; N[i * ns + 2] = cz / m * nk; }
        }
    }
}
/** The eyebrows, up to ROWS pairs of them, as little sausages: positions + normals into P, N from vertex `from` on; the pairs she hasn't got are a point. */
const BV = RING * SIDE * 2 * ROWS;
function brows(f, rows, P, N, from, H, off, { first = 0, zoff = 0, ns = 3, nk = 1 } = {}) {
    let i = from; const mid = [0, 0, 0];
    for (let r = 0; r < ROWS; r++) for (let s = -1; s < 2; s += 2) for (let a = 0; a < RING; a++) {
        const t = a / (RING - 1) * 2 - 1, R_ = r + first, th = (R_ < rows ? 0.066 : 0) * (0.35 + 0.65 * Math.sqrt(Math.max(0, 1 - t * t * 0.96))); brow(s, t, Math.min(R_, Math.max(first, rows - 1)), f, mid); mid[2] += zoff;
        for (let b = 0; b < SIDE; b++, i++) { const q = b / SIDE * Math.PI * 2, y = Math.cos(q), z = Math.sin(q); P[i * 3] = mid[0] * H.r + H.x - off[0]; P[i * 3 + 1] = (mid[1] + y * th) * H.r + H.y - off[1]; P[i * 3 + 2] = (mid[2] + z * th * 0.8) * H.r + H.z - off[2]; N[i * ns] = 0; N[i * ns + 1] = y * nk; N[i * ns + 2] = z * nk; }
    }
}
const BROWIDX = (() => { const I = []; for (let n = 0; n < ROWS * 2; n++) for (let a = 0; a < RING - 1; a++) for (let b = 0; b < SIDE; b++) { const o = n * RING * SIDE, p = o + a * SIDE + b, q = o + a * SIDE + (b + 1) % SIDE; if (n % 2) I.push(p, q, p + SIDE, q, q + SIDE, p + SIDE); else I.push(p, p + SIDE, q, q, p + SIDE, q + SIDE); } return I; })();
const more = (a, n) => { const o = new a.constructor(a.length + n); o.set(a); return o; };
const browHue = hex => _c.set(hex).multiplyScalar(0.45);

// ── Lulu herself ──
/** Ears for her (her own are a few corners under her hair): two little balls sewn in, there only when somebody pulled at them. */
const EA = 9, EB = 6, EV = EA * EB * 2, EARIDX = (() => { const I = []; for (let e = 0; e < 2; e++) for (let b = 0; b < EB - 1; b++) for (let a = 0; a < EA; a++) { const o = e * EA * EB, p = o + b * EA + a, q = o + b * EA + (a + 1) % EA; I.push(p, p + EA, q, q, p + EA, q + EA); } return I; })();
function ears(f, P, N, from, H) {
    let i = from; for (let e = 0; e < 2; e++) { const s = e ? 1 : -1, j = e ? 4 : 2, on = Math.max(Math.abs(f[j]), Math.abs(f[j + 1])) > 0.12 && f[j] > -0.3 ? 1 : 0; for (let b = 0; b < EB; b++) for (let a = 0; a < EA; a++, i++) { const t = b / (EB - 1) * Math.PI, q = a / EA * Math.PI * 2, nx = Math.sin(t) * Math.cos(q), ny = Math.cos(t), nz = Math.sin(t) * Math.sin(q); bend(TAG.ear, s * 1.0 + nx * 0.17 * on, ny * 0.25 * on, nz * 0.11 * on, f, _o); P[i * 3] = _o[0] * H.r; P[i * 3 + 1] = _o[1] * H.r + H.y; P[i * 3 + 2] = _o[2] * H.r - 0.01; N[i * 4] = nx * 60; N[i * 4 + 1] = ny * 70; N[i * 4 + 2] = nz * 60 + 90; } }
}
const HERS = { x: 0, y: 1.564, z: 0, r: 0.19 };
/** The new Lulu (lulu/doll.js): one mesh, shared by whoever's dressed like her: this one gets her own copy of it, made again whenever she changes her clothes or comes nearer. */
/** A point of a head on bones → the world. */
const onBone = mesh => { const S = mesh.skeleton, i = S.bones.findIndex(b => /^Head$/i.test(b.name)), b = S.bones[i]; return b ? v => { b.updateWorldMatrix(true, false); return v.applyMatrix4(S.boneInverses[i]).applyMatrix4(b.matrixWorld); } : null; };
function wearDoll(p, f, rows) {
    const d = p.doll; let own = null;
    const F = { p, f: null, rows, frame: HERS, toWorld: onBone(d.mesh), set(v, r = F.rows) { F.f = v.slice(); F.rows = Math.max(1, Math.min(ROWS, r)); if (own) shape(); }, drop() { d.own(null); if (own) own.geo.dispose(); own = null; } };
    const shape = () => { own.lump.to(F.f, own.P, own.N); brows(F.f, F.rows, own.P, own.N, own.n, HERS, [0, 0, 0], { first: 1, zoff: 0.17, ns: 4, nk: 127 }); ears(F.f, own.P, own.N, own.n + BV, HERS); own.geo.attributes.position.needsUpdate = own.geo.attributes.normal.needsUpdate = true; };
    const make = src => {
        if (own) own.geo.dispose(); const A = src.attributes, n = A.position.count, K = A.luKind.array, P0 = A.position.array, tags = new Uint8Array(n).fill(255); let skin = 0;
        for (let i = 0; i < n; i++) { const x = (P0[i * 3] - HERS.x) / HERS.r, y = (P0[i * 3 + 1] - HERS.y) / HERS.r, z = P0[i * 3 + 2] / HERS.r, s = K[i * 4], k = K[i * 4 + 1]; if (s === 2) tags[i] = TAG.wig; else if (k === 1 || k === 2) tags[i] = TAG.hers; else if (s === 1 && y > -1.35) { tags[i] = Math.hypot(x, z) < 0.5 && y < -0.88 ? 255 : y < -1.12 ? 255 : TAG.hers; if (y > 0.5) skin = i; } else if (s === 0 && y > 0.3 && Math.abs(x) < 1.35) tags[i] = TAG.shades; }
        const geo = new THREE.BufferGeometry(), I0 = src.index.array, I = new (n + BV + EV > 65535 ? Uint32Array : Uint16Array)(I0.length + BROWIDX.length + EARIDX.length), X = BV + EV; I.set(I0); BROWIDX.forEach((v, j) => { I[I0.length + j] = v + n; }); EARIDX.forEach((v, j) => { I[I0.length + BROWIDX.length + j] = v + n + BV; });
        for (const [k, a] of Object.entries(A)) { const z = a.itemSize, arr = more(a.array, X * z); if (k === "skinIndex" || k === "skinWeight") for (let i = n; i < n + X; i++) for (let j = 0; j < z; j++) arr[i * z + j] = a.array[skin * z + j]; else if (k === "luKind") for (let i = n; i < n + X; i++) { arr[i * z] = i < n + BV ? 2 : 1; arr[i * z + 1] = 0; } else if (k === "luTint") for (let i = n; i < n + X; i++) { arr[i * z] = arr[i * z + 1] = arr[i * z + 2] = i < n + BV ? 150 : 255; arr[i * z + 3] = 255; } else if (k === "uv") for (let i = n; i < n + X; i++) { arr[i * z] = 992 / 1024 * 65535; arr[i * z + 1] = 288 / 1024 * 65535; } geo.setAttribute(k, new THREE.BufferAttribute(arr, z, a.normalized)); }
        geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.boundingSphere = src.boundingSphere.clone(); const P = geo.attributes.position.array, N = geo.attributes.normal.array; own = { geo, n, P, N, lump: new Lump(P0, A.normal.array, tags, HERS, [0, 0, 0], 4, 127) }; shape(); return geo;
    };
    F.set(f); d.own(make); return F;
}
/** Today's Lulu on her bones (lulu_rig*.glb): her head's pieces by the names of their materials, bent where they lie at rest. */
function wearRig(p, f, rows, meshes) {
    const H = headOf(1.3), L = [], was = []; let ref = null, hair = "#5D4037";
    for (const m of meshes) {
        const k = sort(m.material.name); if (!k) continue; if (k === "hair") hair = "#" + m.material.color.getHexString(); const g = m.geometry.clone(), A = g.attributes, n = A.position.count; for (const q of ["position", "normal"]) if (!(A[q].array instanceof Float32Array) || A[q].isInterleavedBufferAttribute) { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = A[q].getX(i); a[i * 3 + 1] = A[q].getY(i); a[i * 3 + 2] = A[q].getZ(i); } g.setAttribute(q, new THREE.BufferAttribute(a, 3)); }
        const P = g.attributes.position.array, tags = new Uint8Array(n).fill(255); for (let i = 0; i < n; i++) { const x = P[i * 3] / H.r, y = (P[i * 3 + 1] - H.y) / H.r, z = P[i * 3 + 2] / H.r; if (k === "hair" || y > -1.35) tags[i] = tagOf(k, x, y, z); if (k === "skin" && y > 0.3 && !ref) ref = [m, i]; }
        L.push({ lump: new Lump(P.slice(), g.attributes.normal.array.slice(), tags, H), P, N: g.attributes.normal.array, g }); was.push([m, m.geometry]); m.geometry = g;
    }
    if (!ref) { for (const [m, g] of was) { m.geometry.dispose(); m.geometry = g; } return null; }
    const [M, at] = ref, g = new THREE.BufferGeometry(), P = new Float32Array(BV * 3), N = new Float32Array(BV * 3), J = new Uint16Array(BV * 4), W = new Float32Array(BV * 4), A = M.geometry.attributes; for (let i = 0; i < BV; i++) for (let j = 0; j < 4; j++) { J[i * 4 + j] = A.skinIndex.getComponent(at, j); W[i * 4 + j] = A.skinWeight.getComponent(at, j); }
    for (const [k, a, z] of [["position", P, 3], ["normal", N, 3], ["skinIndex", J, 4], ["skinWeight", W, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, z)); g.setIndex(BROWIDX); const mat = new THREE.MeshStandardMaterial({ color: browHue(hair).clone(), roughness: 0.8 }), B = new THREE.SkinnedMesh(g, mat); B.name = "Brows"; B.frustumCulled = false; B.bind(M.skeleton, M.bindMatrix); M.parent.add(B);
    const F = { p, f: null, rows, frame: H, toWorld: onBone(M), set(v, r = F.rows) { F.f = v.slice(); F.rows = Math.max(1, Math.min(ROWS, r)); for (const l of L) { l.lump.to(F.f, l.P, l.N); l.g.attributes.position.needsUpdate = l.g.attributes.normal.needsUpdate = true; } brows(F.f, F.rows, P, N, 0, H, [0, 0, 0]); g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }, drop() { for (const [m, q] of was) { m.geometry.dispose(); m.geometry = q; } B.removeFromParent(); g.dispose(); mat.dispose(); } }; F.set(f); return F;
}
/** Dress a person in a face. Safe on anybody: somebody whose head isn't lib_people's is left alone (→ null). colors: the ones they were spawned with. */
export function wear(p, f = blank(), { rows = 1, colors = null, template = null } = {}) {
    if (p && p.doll) return wearDoll(p, f, rows);
    if (p && p.obj && !p.npc) { const sk = []; p.obj.traverse(o => { if (o.isSkinnedMesh && o.material && !Array.isArray(o.material) && o.material.name) sk.push(o); }); if (sk.length > 3) return wearRig(p, f, rows, sk); }
    const arm = p && p.limbs && p.limbs.Arm_R; if (!arm || !arm.userData.basePos) return null;
    const H = headOf(p.npc ? p.piv.Arm_R.y : arm.userData.basePos.y), L = [];
    let brow_ = null, done = () => { };
    if (p.npc && p.bake) {
        const g0 = p.bake.geo, A = g0.attributes, n = A.position.count, mats = {}; const T = template; if (!T) return null;
        T.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && m.color) mats[m.name] = (colors && colors[m.name] ? new THREE.Color(colors[m.name]) : m.color.clone()); });
        const list = Object.entries(mats).map(([k, c]) => [sort(k), c]).filter(q => q[0]), C = A.color.array, S = A.sp.array, P0 = A.position.array, tags = new Uint8Array(n).fill(255);
        for (let i = 0; i < n; i++) {
            if (Math.round(S[i * 3 + 1]) !== 0) continue; const x = (P0[i * 3] - H.x) / H.r, y = (P0[i * 3 + 1] - H.y) / H.r, z = (P0[i * 3 + 2] - H.z) / H.r; if (y < -3.2) continue;
            let m = S[i * 3] === 3 ? "hair" : null; if (!m && y > -1.35) { let b = 0.02; for (const [k, c] of list) { if (k === "hair") continue; const d = Math.abs(c.r - C[i * 3]) + Math.abs(c.g - C[i * 3 + 1]) + Math.abs(c.b - C[i * 3 + 2]); if (d < b) { b = d; m = k; } } }
            if (m) tags[i] = tagOf(m, x, y, z);
        }
        const g = new THREE.BufferGeometry(), P = more(P0, BV * 3), Nn = more(A.normal.array, BV * 3), Co = more(C, BV * 3), Sp = more(S, BV * 3), Pv = more(A.pv.array, BV * 4), I0 = g0.index.array, k0 = tags.indexOf(TAG.skin), hair = browHue((colors && colors.Hair) || (mats.Hair ? "#" + mats.Hair.getHexString() : "#5D4037"));
        for (let i = n; i < n + BV; i++) { Co[i * 3] = hair.r; Co[i * 3 + 1] = hair.g; Co[i * 3 + 2] = hair.b; Sp[i * 3 + 1] = 0; Sp[i * 3 + 2] = 1; for (let j = 0; j < 4; j++) Pv[i * 4 + j] = A.pv.array[(k0 < 0 ? 0 : k0) * 4 + j]; }
        const I = new (n + BV > 65535 ? Uint32Array : Uint16Array)(I0.length + BROWIDX.length); I.set(I0); BROWIDX.forEach((v, j) => { I[I0.length + j] = v + n; });
        for (const [k, a, s] of [["position", P, 3], ["normal", Nn, 3], ["color", Co, 3], ["sp", Sp, 3], ["pv", Pv, 4]]) g.setAttribute(k, new THREE.BufferAttribute(a, s));
        g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = g0.boundingSphere.clone(); g.boundingSphere.radius += 0.12;
        L.push({ lump: new Lump(P0, A.normal.array, tags, H), P, N: Nn, g }); brow_ = { P, N: Nn, from: n, off: [0, 0, 0], g };
        done = ownBake(p, g);
    } else {
        const body = p.limbs.Body; if (!body) return null; const own = [], M = new THREE.Matrix4(), inv = p.obj.matrixWorld.clone(); p.obj.updateMatrixWorld(true); inv.copy(body.matrixWorld).invert(); const b = body.userData.basePos;
        let hair = "#5D4037"; body.traverse(o => {
            if (!o.isMesh || Array.isArray(o.material)) return; const m = sort(o.material.name); if (m === "hair") hair = "#" + o.material.color.getHexString(); if (!m) return;
            M.multiplyMatrices(inv, o.matrixWorld); const g = o.geometry.clone().applyMatrix4(M), n = g.attributes.position.count, P = g.attributes.position.array, tags = new Uint8Array(n).fill(255), off = [b.x, b.y, b.z];
            for (let i = 0; i < n; i++) { const x = (P[i * 3] + off[0] - H.x) / H.r, y = (P[i * 3 + 1] + off[1] - H.y) / H.r, z = (P[i * 3 + 2] + off[2] - H.z) / H.r; if (m === "hair" || y > -1.35) tags[i] = tagOf(m, x, y, z); }
            const lump = new Lump(P, g.attributes.normal.array, tags, H, off); own.push([o, o.geometry, g, M.clone().invert()]); L.push({ lump, P, N: g.attributes.normal.array, g });
        });
        for (const q of own) { const h = new THREE.Mesh(q[2], q[0].material); h.castShadow = q[0].castShadow; h.receiveShadow = true; h.name = "Clay"; q[0].visible = false; body.add(h); q.push(h); }
        const g = new THREE.BufferGeometry(), P = new Float32Array(BV * 3), Nn = new Float32Array(BV * 3); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(Nn, 3)); g.setIndex(BROWIDX);
        const mat = new THREE.MeshStandardMaterial({ color: browHue(hair).clone(), roughness: 0.8 }), mesh = new THREE.Mesh(g, mat); mesh.name = "Brows"; mesh.frustumCulled = false; body.add(mesh);
        brow_ = { P, N: Nn, from: 0, off: [b.x, b.y, b.z], g }; done = () => { for (const [o, , c, , h] of own) { o.visible = true; h.removeFromParent(); c.dispose(); } mesh.removeFromParent(); g.dispose(); mat.dispose(); };
    }
    const F = {
        p, f: null, rows, frame: H,
        set(v, r = F.rows) {
            F.f = v.slice(); F.rows = Math.max(1, Math.min(ROWS, r));
            for (const l of L) { l.lump.to(F.f, l.P, l.N); l.g.attributes.position.needsUpdate = l.g.attributes.normal.needsUpdate = true; }
            brows(F.f, F.rows, brow_.P, brow_.N, brow_.from, H, brow_.off); brow_.g.attributes.position.needsUpdate = brow_.g.attributes.normal.needsUpdate = true;
        },
        drop() { done(); },
    };
    F.set(f); return F;
}
