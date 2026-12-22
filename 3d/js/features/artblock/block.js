// features/artblock — build the block: one merged mesh a side (near + far version), from the kit's pieces set down exactly
// where the town put its own (ctx.town.built.fronts), the doors riding the town's own door matrices.
import * as THREE from "three";
import { BLOCK, LOOKS, roomOf } from "./data.js";
import { signSheet, cellOf } from "./signs.js";

const _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _c = new THREE.Color();
const SLOTS = [null, "Walls", "Awning", "Trim", "Wood", "Paint"];
/** kit node → plain arrays in model space (once). */
export function pieceOf(node) {
    if (node.userData.abPiece) return node.userData.abPiece;
    const g = node.geometry, A = g.attributes, n = A.position.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), T = new Float32Array(n * 2), C = new Uint8Array(n * 4), K = new Uint8Array(n * 4);
    node.updateMatrix();
    for (let i = 0; i < n; i++) {
        _v.fromBufferAttribute(A.position, i).applyMatrix4(node.matrix).toArray(P, i * 3); _n.fromBufferAttribute(A.normal, i).toArray(N, i * 3);
        T[i * 2] = A.uv.getX(i); T[i * 2 + 1] = A.uv.getY(i);
        for (let k = 0; k < 4; k++) { C[i * 4 + k] = Math.round(A.color.getComponent(i, k) * 255); K[i * 4 + k] = A.uv1.getComponent(i, k); }
    }
    return (node.userData.abPiece = { n, P, N, T, C, K, I: g.index.array });
}
/** Collects placed pieces → one geometry. */
export class Pile {
    constructor() { this.items = []; this.n = 0; this.i = 0; }
    add(piece, matrix, { tints = null, room = null, cell = null, move = false } = {}) { const at = this.n; this.items.push({ piece, m: matrix.clone(), tints, room, cell, at }); this.n += piece.n; this.i += piece.I.length; return at; }
    *build() {
        const n = this.n, P = new Float32Array(n * 3), N = new Int8Array(n * 4), T = new Float32Array(n * 2), C = new Uint8Array(n * 4), K = new Uint8Array(n * 4), I = new (n > 65535 ? Uint32Array : Uint16Array)(this.i); let ii = 0;
        for (const { piece: p, m, tints, room, cell, at } of this.items) {
            place(p, m, P, N, at);
            const tint = SLOTS.map(s => (s && tints && tints[s] ? _c.set(tints[s]).getHex(THREE.SRGBColorSpace) : -1));
            for (let i = 0; i < p.n; i++) {
                const o = at + i, k = p.K[i * 4], s = p.K[i * 4 + 1], t = tint[s] >= 0 ? tint[s] : -1; let u = p.T[i * 2], v = p.T[i * 2 + 1];
                for (let q = 0; q < 4; q++) { C[o * 4 + q] = p.C[i * 4 + q]; K[o * 4 + q] = p.K[i * 4 + q]; }
                if (t >= 0) { C[o * 4] = t >> 16; C[o * 4 + 1] = (t >> 8) & 255; C[o * 4 + 2] = t & 255; }
                if (k === 2 && room) { C[o * 4] = room[0] * 16; C[o * 4 + 1] = room[1] * 16; }
                if (k === 5 && cell) { u = cell.u + u * cell.w; v = cell.v + v * cell.h; }
                T[o * 2] = u; T[o * 2 + 1] = v;
            }
            for (let i = 0; i < p.I.length; i++) I[ii++] = p.I[i] + at;
            yield;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 4, true)); g.setAttribute("uv", new THREE.BufferAttribute(T, 2));
        g.setAttribute("acol", new THREE.BufferAttribute(C, 4, true)); g.setAttribute("aks", new THREE.BufferAttribute(K, 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
        return g;
    }
}
export function place(p, m, P, N, at) {
    const e = m.elements;
    for (let i = 0; i < p.n; i++) {
        const o = at + i, x = p.P[i * 3], y = p.P[i * 3 + 1], z = p.P[i * 3 + 2]; let a = p.N[i * 3], b = p.N[i * 3 + 1], c = p.N[i * 3 + 2];
        P[o * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[o * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[o * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const nx = e[0] * a + e[4] * b + e[8] * c, ny = e[1] * a + e[5] * b + e[9] * c, nz = e[2] * a + e[6] * b + e[10] * c, L = Math.hypot(nx, ny, nz) || 1;
        N[o * 4] = nx / L * 127; N[o * 4 + 1] = ny / L * 127; N[o * 4 + 2] = nz / L * 127;
    }
}
const at = (x, z, rot, y = 0) => _m.makeRotationY(rot).setPosition(x, y, z);

/** The block's fronts, in order along the street: today's records + how each looks now. */
export function frontsOf(T) {
    const L = T.fronts.filter(f => f.key === "town_mw_store" && f.x > BLOCK.x0 && f.x < BLOCK.x1 && (Math.abs(f.z - BLOCK.south) < 1 || Math.abs(f.z - BLOCK.north) < 1)).sort((a, b) => a.z - b.z || a.x - b.x);
    return L.map((f, i) => { const look = LOOKS[(i * 1 + (f.z > BLOCK.z ? 2 : 0)) % LOOKS.length], state = f.st && f.st.state; return { f, i, look, south: f.z < BLOCK.z, room: roomOf(f.name, state), name: f.name, sub: f.sub, state }; });
}
/** Inside one of the block's own buildings (or its awning / sign)? — what cut.js takes away. */
export function insideFronts(fronts) {
    return (x, y, z) => {
        if (y < -0.05) return false;
        for (const { f } of fronts) { const dx = x - f.x, dz = z - f.z, c = Math.cos(f.rot), s = Math.sin(f.rot), lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < 5.19 && lz > -6.7 && lz < 8.2) return true; }
        return false;
    };
}
export function* buildSteps(T, kit, { small = false } = {}) {
    const fronts = frontsOf(T), out = { fronts, meshes: [], doors: [], rollers: [], roller: pieceOf(kit.roller), sheet: signSheet(fronts.map(f => ({ name: f.name, sub: f.sub })), small) };
    const H = new THREE.Matrix4();
    for (const south of [true, false]) {
        const pile = new Pile(), mine = [];
        for (const F of fronts) {
            if (F.south !== south) continue;
            pile.add(pieceOf(kit[F.look.model]), at(F.f.x, F.f.z, F.f.rot), { tints: F.look, room: F.room, cell: cellOf(F.i) });
            for (const d of T.doors) if (Math.hypot(d.x - F.f.lotX, d.z - F.f.lotZ) < 5.5) for (const r of d.leaves) { r.mesh.getMatrixAt(r.i, H); const piece = pieceOf(kit["door" + F.look.door]); mine.push({ r, piece, at: pile.add(piece, H, { tints: F.look }) }); }
            if (F.state === "soon") pile.add(pieceOf(kit.papered), at(F.f.x, F.f.z, F.f.rot));
            if (F.state === "open") { const m = at(F.f.x, F.f.z, F.f.rot).clone(); out.rollers.push({ F, m, south, at: pile.add(pieceOf(kit.roller), m), k: -1 }); }
            yield;
        }
        const g = yield* pile.build(); g.attributes.position.setUsage(THREE.DynamicDrawUsage);
        out.meshes.push({ geometry: g, south }); for (const r of out.rollers) if (r.south === south) r.g = g;
        for (const m of mine) out.doors.push(Object.assign(m, { g, was: new Float32Array(16) }));
        yield;
    }
    // the shadow the row throws: plain boxes (the building, its awning, its cornice)
    const boxes = []; for (const F of fronts) for (const [w, h, d, y, z] of [[10, 7.6, 13, 3.8, 0], [9.9, 0.1, 1.3, 3.1, 7.2], [10, 0.25, 0.7, 7.5, 6.8]]) { const b = new THREE.BoxGeometry(w, h, d); b.translate(0, y, z); b.applyMatrix4(at(F.f.x, F.f.z, F.f.rot)); boxes.push(b); }
    out.casters = boxes;
    return out;
}
const _a = new Float32Array(16);
/** The doors swing with the town's own (features/town/doors.js turns those; these copy the matrix when it changes). */
export function followDoors(doors) {
    for (const d of doors) {
        const A = d.r.mesh.instanceMatrix.array, o = d.r.i * 16; let same = true;
        for (let k = 0; k < 16; k++) if (d.was[k] !== A[o + k]) { same = false; d.was[k] = A[o + k]; }
        if (same) continue;
        _m.fromArray(d.was); const pos = d.g.attributes.position, nor = d.g.attributes.normal; const piece = d.piece; place(piece, _m, pos.array, nor.array, d.at);
        pos.addUpdateRange(d.at * 3, piece.n * 3); pos.needsUpdate = true; nor.addUpdateRange(d.at * 4, piece.n * 4); nor.needsUpdate = true;
    }
}

/** The windows' shutters roll with the shop's hours. closed(F) → is it shut now? */
const TOP = 2.64, FALL = 2.24;
export function rollShutters(list, piece, closed, dt) {
    const e = new Float32Array(piece.P);
    for (const r of list) {
        const want = closed(r.F) ? 1 : 0; if (r.k === want) continue; r.k = r.k < 0 ? want : Math.max(0, Math.min(1, r.k + Math.sign(want - r.k) * dt / 1.4));
        for (let i = 0; i < piece.n; i++) e[i * 3 + 1] = Math.min(TOP, piece.P[i * 3 + 1] + FALL * (1 - r.k)); const pos = r.g.attributes.position; place({ n: piece.n, P: e, N: piece.N }, r.m, pos.array, r.g.attributes.normal.array, r.at); pos.addUpdateRange(r.at * 3, piece.n * 3); pos.needsUpdate = true;
    }
}
