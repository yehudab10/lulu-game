// features/artblock — build the block: one merged mesh a side (near + far version), from the kit's pieces set down exactly
// where the town put its own (ctx.town.built.fronts), the doors riding the town's own door matrices.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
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
/** A light far version of a building: the same corners, without the triangles too small to see from across the avenue. */
function farIndex(p, least = 0.020) {
    if (p.farI) return p.farI; const out = [], P = p.P, I = p.I;
    for (let t = 0; t < I.length; t += 3) {
        const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], k = p.K[I[t] * 4];
        if (k === 2 || k === 5 || Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2 > least) out.push(I[t], I[t + 1], I[t + 2]);
    }
    return (p.farI = new Uint32Array(out));
}
/** Collects placed pieces → one geometry; each piece can be shown near, far or not at all (its slice of the index). */
export class Pile {
    constructor() { this.items = []; this.n = 0; this.i = 0; }
    /** see: 128 = thins out right at the lens (a kerb car, a mailbox), 255 = and between the lens and her (a lamp post): what core/seethrough.js does for the town's own.
     *  far: "thin" = the same corners, fewer triangles · a piece = its own far model · null = always whole. at: { x, z, d } where + how near it's whole. */
    add(piece, matrix, { tints = null, room = null, cell = null, far = null, d = 30, see = 0 } = {}) {
        const it = { piece, m: matrix.clone(), tints, room, cell, at: this.n, x: matrix.elements[12], z: matrix.elements[14], d, state: 1, far: null, farAt: 0, see }; this.items.push(it); this.n += piece.n; let most = piece.I.length;
        if (far === "thin") it.far = farIndex(piece); else if (far) { it.farPiece = far; it.farAt = this.n; it.far = far.I; this.n += far.n; most = Math.max(most, far.I.length); } this.i += most; return it;
    }
    write(it, p, at) {
        const { P, N, T, C, K } = this.arr, { m, tints, room, cell } = it; place(p, m, P, N, at); const tint = SLOTS.map(s => (s && tints && tints[s] ? _c.set(tints[s]).getHex(THREE.SRGBColorSpace) : -1));
        for (let i = 0; i < p.n; i++) {
            const o = at + i, k = p.K[i * 4], s = p.K[i * 4 + 1], t = tint[s] >= 0 ? tint[s] : -1; let u = p.T[i * 2], v = p.T[i * 2 + 1];
            for (let q = 0; q < 4; q++) { C[o * 4 + q] = p.C[i * 4 + q]; K[o * 4 + q] = p.K[i * 4 + q]; } if (k !== 6) K[o * 4 + 3] = it.see; else K[o * 4 + 3] = Math.min(255, Math.max(0, (p.P[i * 3 + 1] - 2.6) * 110));
            if (t >= 0) { C[o * 4] = t >> 16; C[o * 4 + 1] = (t >> 8) & 255; C[o * 4 + 2] = t & 255; } if (k === 2 && room) { C[o * 4] = room[0] * 16; C[o * 4 + 1] = room[1] * 16; } if (k === 5 && cell) { u = cell.u + u * cell.w; v = cell.v + v * cell.h; } T[o * 2] = u; T[o * 2 + 1] = v;
        }
    }
    *build() {
        const n = this.n; this.arr = { P: new Float32Array(n * 3), N: new Int8Array(n * 4), T: new Float32Array(n * 2), C: new Uint8Array(n * 4), K: new Uint8Array(n * 4) };
        for (const it of this.items) { this.write(it, it.piece, it.at); if (it.farPiece) this.write(it, it.farPiece, it.farAt); yield; }
        const { P, N, T, C, K } = this.arr, g = this.g = new THREE.BufferGeometry(), dyn = a => { a.setUsage(THREE.DynamicDrawUsage); return a; };
        // (on the card: 24 bytes a corner instead of 32. Places in 16 bits round the middle of the pile - 1.3 mm steps on an 85 m block - put back by the mesh's own place + size: set())
        let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i]; } this.mid = lo.map((v, k) => (v + hi[k]) / 2); this.size = Math.max(...lo.map((v, k) => (hi[k] - v) / 2)) + 1.5;
        const Q = new Int16Array(n * 4), flat = T.every(v => v >= 0 && v <= 1); this.quant(Q, 0, n); yield; g.setAttribute("position", dyn(new THREE.BufferAttribute(Q, 4, true))); g.setAttribute("normal", dyn(new THREE.BufferAttribute(N, 4, true))); g.setAttribute("uv", flat ? new THREE.BufferAttribute(Uint16Array.from(T, v => Math.round(v * 65535)), 2, true) : new THREE.BufferAttribute(T, 2)); g.setAttribute("acol", new THREE.BufferAttribute(C, 4, true)); g.setAttribute("aks", new THREE.BufferAttribute(K, 4));
        g.setIndex(dyn(new THREE.BufferAttribute(new (n > 65535 ? Uint32Array : Uint16Array)(this.i), 1))); this.index(); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
    }
    quant(Q, at, n) { const P = this.arr.P, m = this.mid, s = 32767 / this.size; for (let i = at; i < at + n; i++) for (let k = 0; k < 3; k++) Q[i * 4 + k] = Math.max(-32767, Math.min(32767, Math.round((P[i * 3 + k] - m[k]) * s))); }
    /** Its mesh: where the 16-bit places belong. */
    set(mesh) { mesh.position.fromArray(this.mid); mesh.scale.setScalar(this.size); mesh.updateMatrix(); return mesh; }
    index() { const I = this.g.index; let n = 0; for (const it of this.items) { if (!it.state) continue; const far = it.state === 2, src = far ? it.far : it.piece.I, at = far && it.farPiece ? it.farAt : it.at; for (let k = 0; k < src.length; k++) I.array[n++] = src[k] + at; } I.clearUpdateRanges(); I.addUpdateRange(0, n); I.needsUpdate = true; this.g.setDrawRange(0, n); this.tris = n / 3; }
    /** Who's near enough to be whole? (x, z: the lens, town-local) */
    lod(x, z) { let ch = false; for (const it of this.items) { if (!it.state || !it.far) continue; const d = Math.hypot(it.x - x, it.z - z), s = d > it.d + (it.state === 2 ? -1.5 : 1.5) ? 2 : 1; if (s !== it.state) { it.state = s; ch = true; } } if (ch) this.index(); }
    show(it, on) { if (!!it.state === on) return; it.state = on ? 1 : 0; this.index(); }
    /** Put a piece somewhere else (a door that turns, a car that's shoved). */
    move(it, m) { it.m.copy(m); it.x = m.elements[12]; it.z = m.elements[14]; const { P, N } = this.arr, A = this.g.attributes; const go = (p, at) => { place(p, m, P, N, at); this.quant(A.position.array, at, p.n); A.position.addUpdateRange(at * 4, p.n * 4); A.normal.addUpdateRange(at * 4, p.n * 4); }; go(it.piece, it.at); if (it.farPiece) go(it.farPiece, it.farAt); A.position.needsUpdate = A.normal.needsUpdate = true; }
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
/** Is this point part of something the block replaces? — what cut.js takes away: the fronts + the pizza shop, their awnings and signs, the kerb cars, the lamps, the kerb.
 *  (asked for half a million corners: each thing's turn is worked out once; .box = the ground they all stand on, cut.js asks that first) */
export function insideFronts(plan) {
    const A = [], add = (f, hw, z0, z1) => A.push([f.x, f.z, Math.cos(f.rot), Math.sin(f.rot), hw, z0, z1]);
    for (const { f } of plan.fronts) add(f, 5.19, -6.7, 8.2);
    if (plan.pizza) add(plan.pizza, 6.2, -6.7, 8.2);
    for (const c of plan.cars) add(c.home, 1.25, -2.8, 2.8);
    for (const l of plan.lamps) add(l, 0.6, -0.5, 2.7);
    const near = (x, z) => { for (const q of A) { const dx = x - q[0], dz = z - q[1], lx = dx * q[2] - dz * q[3]; if (lx >= q[4] || lx <= -q[4]) continue; const lz = dx * q[3] + dz * q[2]; if (lz > q[5] && lz < q[6]) return true; } return false; };
    const inside = (x, y, z) => { if (y < -0.05) return false; return near(x, z) || (y < 0.2 && x > -71.3 && x < -0.2 && (Math.abs(z - 239.32) < 0.13 || Math.abs(z - 250.68) < 0.13)); };
    const box = [-71.3, -0.2, 239.32 - 0.13, 250.68 + 0.13];
    for (const [x, z, , , hw, z0, z1] of A) { const r = Math.hypot(hw, Math.max(-z0, z1)); box[0] = Math.min(box[0], x - r); box[1] = Math.max(box[1], x + r); box[2] = Math.min(box[2], z - r); box[3] = Math.max(box[3], z + r); }
    inside.box = box; return inside;
}
export function planOf(T) {
    const pz = T.spots.pizza, cars = T.pcars.filter(p => p.shape && p.x > BLOCK.x0 && p.x < 2 && Math.abs(p.z - BLOCK.z) < 8).map(pc => ({ pc, home: { x: pc.x, z: pc.z, rot: pc.rot } }));
    const lamps = T.lamps.filter(l => l.x > BLOCK.x0 && l.x < 2 && Math.abs(l.z - BLOCK.z) < 9).map(l => { const dx = l.gx - l.x, dz = l.gz - l.z, d = Math.hypot(dx, dz) || 1; return { x: l.x - dx / d * 2.0, z: l.z - dz / d * 2.0, rot: Math.atan2(dx, dz) }; });
    return { fronts: frontsOf(T), pizza: pz ? { x: pz.x - pz.nx * 10.6, z: pz.z - pz.nz * 10.6, rot: pz.rot } : null, cars, lamps };
}
/** Everything the block stands up, piece by piece (a generator: ≤ a few ms a step). */
export function* buildSteps(T, plan, kit, { small = false } = {}) {
    const { fronts } = plan, K = n => pieceOf(kit[n]), names = fronts.map(f => ({ name: f.name, sub: f.sub })); names.push({ name: "SLICE OF SINAI", sub: "Motzei Shabbos line starts here →" }); if (T.def && T.def.lines && T.def.lines.SIGNS && T.def.lines.SIGNS.pizza) names[names.length - 1] = { name: T.def.lines.SIGNS.pizza[0], sub: T.def.lines.SIGNS.pizza[1] || "" };
    const out = { plan, fronts, piles: [], doors: [], rollers: [], cars: [], roller: K("roller"), sheet: signSheet(names, small, ctx.gfx && ctx.gfx.tier === "high"), shade: [] }, H = new THREE.Matrix4(), S = new Pile(), N = new Pile(), L = new Pile();
    for (const F of fronts) {
        const pile = F.south ? S : N, m = at(F.f.x, F.f.z, F.f.rot).clone(); pile.add(K(F.look.model), m, { tints: F.look, room: F.room, cell: cellOf(F.i), far: "thin" });
        for (const d of T.doors) if (Math.hypot(d.x - F.f.lotX, d.z - F.f.lotZ) < 5.5) for (const r of d.leaves) { r.mesh.getMatrixAt(r.i, H); out.doors.push({ r, pile, it: pile.add(K("door" + F.look.door), H, { tints: F.look }), was: new Float32Array(16) }); }
        if (F.state === "soon") pile.add(K("papered"), m); if (F.state === "open") out.rollers.push({ F, m, pile, it: pile.add(K("roller"), m), k: -1 });
        yield;
    }
    if (plan.pizza) { const p = plan.pizza, m = at(p.x, p.z, p.rot).clone(); S.add(K("pizza"), m, { cell: cellOf(names.length - 1), far: "thin" }); S.add(K("door0"), m.clone().multiply(new THREE.Matrix4().makeScale(1.1, 2.3, 0.12).setPosition(3.84, 1.15, 6.55)), { tints: { Wood: "#c8372d" } }); }
    const I = new THREE.Matrix4(); for (const n of ["road", "walkW", "walkE"]) S.add(K(n), I); for (let i = 0; i < 7; i++) { S.add(K("kerb"), at(-70.9 + i * 10.04, 239.30, 0).clone().scale(new THREE.Vector3(1.004, 1, 1))); N.add(K("kerb"), at(-0.6 - i * 10.04, 250.70, Math.PI).clone().scale(new THREE.Vector3(1.004, 1, 1))); }
    // (the slivers between the buildings: pavement + a brick infill, never a strip of lawn)
    for (const south of [true, false]) { const e = fronts.filter(F => F.south === south).map(F => [F.f.x - 5.1, F.f.x + 5.1]); if (south && plan.pizza) e.push([plan.pizza.x - 6.1, plan.pizza.x + 6.1]); e.sort((a, b) => a[0] - b[0]); for (let i = 1; i < e.length; i++) { const a = e[i - 1][1], w = e[i][0] - a; if (w > 0.02 && w < 1.5) (south ? S : N).add(K("gap"), at(south ? a : a + w, south ? BLOCK.south : BLOCK.north, south ? 0 : Math.PI).clone().scale(new THREE.Vector3(w, 1, 1))); } }
    for (const l of plan.lamps) (l.z < BLOCK.z ? S : N).add(K("lamp"), at(l.x, l.z, l.rot), { see: 255 }); yield;
    for (const c of plan.cars) { const pc = c.pc, it = S.add(K("car_" + pc.shape), at(pc.x, pc.z, pc.rot), { tints: { Paint: pc.paint }, far: K("car_" + pc.shape + "_far"), d: 20, see: 128 }); out.cars.push({ pc, it, pile: S, key: "" }); } yield;
    for (const [n, x, z, rot, r] of PROPS) { const pile = /^tree/.test(n) ? L : z < BLOCK.z ? S : N; pile.add(K(n), at(x, z, rot), /^tree/.test(n) ? { far: K("tree_far"), d: 32, tints: null } : { far: "thin", d: 26, see: 128 }); out.shade.push([x, z, r]); } yield;
    for (const pile of [S, N, L]) { yield* pile.build(); out.piles.push(pile); }
    // the shadow the rows throw: plain boxes (the buildings, the awnings, the cornices, the cars, the trees)
    const boxes = [], B = (w, h, d, x, y, z, m) => { const b = new THREE.BoxGeometry(w, h, d); b.translate(x, y, z); b.applyMatrix4(m); boxes.push(b); };
    for (const F of fronts) { const m = at(F.f.x, F.f.z, F.f.rot).clone(); B(10, 7.6, 13, 0, 3.8, 0, m); B(9.9, 0.1, 1.3, 0, 3.1, 7.2, m); B(10, 0.25, 0.7, 0, 7.5, 6.8, m); }
    if (plan.pizza) { const m = at(plan.pizza.x, plan.pizza.z, plan.pizza.rot).clone(); B(12, 5.3, 13, 0, 2.6, 0, m); B(11.8, 0.1, 1.2, 0, 3.1, 7.1, m); const s = new THREE.CylinderGeometry(3.0, 0.2, 5, 3, 1).toNonIndexed(); s.scale(1, 1, 0.1); s.translate(0, 7.8, -1.1); s.applyMatrix4(m); s.setIndex([...Array(s.attributes.position.count).keys()]); boxes.push(s); }
    for (const [n, x, z] of PROPS) if (/^tree/.test(n)) { const s = new THREE.IcosahedronGeometry(1.75, 1); s.scale(1, 0.85, 1); s.translate(x, 4.3, z); s.setIndex([...Array(s.attributes.position.count).keys()]); boxes.push(s); B(0.26, 3.2, 0.26, x, 1.6, z, I); }
    for (const l of plan.lamps) B(0.13, 6.2, 0.13, 0, 3.1, 0, at(l.x, l.z, l.rot).clone());
    out.casters = boxes; return out;
}
/** Things on the block: [piece, x, z, turn, the soft patch under it (m)] — against the walls or on the kerb line, where nobody walks. */
export const PROPS = [
    ["crates", -20.7, 233.15, 0, 1.0], ["bench", -41.1, 257.0, Math.PI, 0.9], ["bench", -62.4, 257.0, Math.PI, 0.9], ["mailbox", -47.3, 233.6, 0, 0.42], ["mailbox", -25.7, 256.4, Math.PI, 0.42], ["basket", -57.9, 233.7, 0, 0.36], ["basket", -36.0, 256.5, Math.PI, 0.36],
    ["hydrant", -67.2, 238.85, 0, 0.3], ["hydrant", -13.0, 251.2, Math.PI, 0.3], ["tree", -62.0, 251.35, 0.4, 0.7], ["tree2", -44.5, 251.35, 1.9, 0.7], ["tree", -18.6, 251.35, 3.3, 0.7], ["tree2", -16.3, 238.7, 5.0, 0.7],
];
const _w = new Float32Array(16), _e = new THREE.Euler();
/** The doors swing with the town's own (features/town/doors.js turns those); the kerb cars go where the town's go (parked.js: bumped, walked up to, driven off). */
export function follow(b) {
    for (const d of b.doors) { const A = d.r.mesh.instanceMatrix.array, o = d.r.i * 16; let same = true; for (let k = 0; k < 16; k++) if (d.was[k] !== A[o + k]) { same = false; d.was[k] = A[o + k]; } if (!same) d.pile.move(d.it, _m.fromArray(d.was)); }
    for (const c of b.cars) {
        const pc = c.pc, live = pc.live && pc.live.obj, rz = live ? live.rotation.z : 0, key = pc.x.toFixed(3) + pc.z.toFixed(3) + pc.rot.toFixed(3) + rz.toFixed(3); c.pile.show(c.it, !pc.gone);
        if (live && !live.userData.ab) { live.userData.ab = []; live.traverse(o => { if (/^town:pkcar/.test(o.name)) { live.userData.ab.push([o, o.layers.mask]); o.layers.mask = 0; } }); }
        if (key !== c.key) { c.key = key; c.pile.move(c.it, _m.makeRotationFromEuler(_e.set(0, pc.rot, rz, "YXZ")).setPosition(pc.x, 0, pc.z)); }
    }
}
/** TODAY again: the lifted cars show their own body. */
export function unfollow(b) { for (const c of b.cars) { const o = c.pc.live && c.pc.live.obj; if (o && o.userData.ab) { for (const [m, k] of o.userData.ab) m.layers.mask = k; delete o.userData.ab; } } }

/** The windows' shutters roll with the shop's hours. closed(F) → is it shut now? */
const TOP = 2.64, FALL = 2.24;
export function rollShutters(b, closed, dt) {
    for (const r of b.rollers) {
        const want = closed(r.F) ? 1 : 0; if (r.k === want) continue; r.k = r.k < 0 ? want : Math.max(0, Math.min(1, r.k + Math.sign(want - r.k) * dt / 1.4));
        const p = r.it.piece, own = r.own || (r.own = r.it.piece = Object.assign({}, p, { P: p.P.slice() })); for (let i = 0; i < own.n; i++) own.P[i * 3 + 1] = Math.min(TOP, b.roller.P[i * 3 + 1] + FALL * (1 - r.k)); r.pile.move(r.it, r.m); r.pile.show(r.it, r.k > 0.02);
    }
}
