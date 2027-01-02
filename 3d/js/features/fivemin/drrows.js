// features/fivemin/drrows.js — EVERYTHING IS TAKEN (chapter 3.2): parked cars, bumper to bumper, along the streets one goes round when one looks for a spot; gaps where somebody has put something into them; and any one of the cars can pull out.
// (The two rows on Ocean Parkway itself are parking.js'.) Places are the town's own metres.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { hideTagged } from "../town/kit.js";
import { nearCarsMesh, setShapeAt, nearCarObject, dropCarObject, SHAPES } from "../town/carshape.js";
import { PL, streetCoords, streetPoint, headingOf, nodeAlong, toLocal, wx, wz } from "../town/plan.js";
import { Rail } from "./drrail.js";
const PAINT = ["#dfe3e6", "#2b2f36", "#8d949c", "#3e5f86", "#c9ccc8", "#54705a", "#b7a27a", "#6d7f92", "#efe9dc", "#4a4650", "#7c8f8a", "#7a3b36"], KINDS = ["sedan", "suv", "sedan", "minivan", "wagon", "sedan", "suv", "minivan", "wagon", "sedan"], CAP = 72, HERO = 5, MORE = 6;
const hash = i => { const q = Math.sin(i * 77.3 + 2.7) * 43758.5453; return q - Math.floor(q); }, UP = new THREE.Vector3(0, 1, 0);
/** One kerb: [fixed coordinate, which axis it runs along, from, to, how they look, gaps [[from, to], …]]. In a gap nobody stands. */
export const KERBS = [
    [149.6, "x", -223, -174, Math.PI / 2, [[-203.4, -197.2]]], [149.6, "x", -155, -91, Math.PI / 2, []], [140.4, "x", -223, -174, -Math.PI / 2, []], [140.4, "x", -155, -91, -Math.PI / 2, []],          // Avenue K
    [-71.9, "z", 55, 134, Math.PI, [[106.6, 113.4]]], [-88.1, "z", 55, 134, 0, []],          // Coney Island Avenue
    [40.4, "x", -217.9, -174, -Math.PI / 2, []], [40.4, "x", -155, -91, -Math.PI / 2, []], [49.6, "x", -223, -174, Math.PI / 2, []], [49.6, "x", -155, -91, Math.PI / 2, [[-137, -131.2]]],          // Avenue L
    [-169.6, "z", 56, 134, 0, [[82, 109]]], [-160.4, "z", 56, 134, 0, []], [-169.6, "z", 155, 206, 0, []], [-160.4, "z", 155, 232, 0, []], [-160.4, "z", -44, 34, 0, []], [-169.6, "z", -44, 34, 0, [[4.8, 14.6]]],          // East 8th Street
];
/** The municipal lot is as full as the street. */
const LOT = [83.6, 86.4, 89.2, 92, 98.4, 101.2, 104, 106.8].map(z => [-193, z, Math.PI / 2]);
export class Rows {
    constructor(town, spot) {
        this.town = town; this.cars = []; let n = 0; const add = (x, z, h, i) => this.cars.push({ x, z, h, shape: KINDS[(i * 7 + 3) % 10], color: PAINT[Math.floor(hash(i + 31) * PAINT.length)], id: n++, off: false });
        KERBS.forEach(([c, ax, from, to, h, gaps], r) => { let i = r * 23, a = from; for (;;) { const k = KINDS[(i * 7 + 3) % 10], l = 2 * SHAPES[k].L + 0.2 + 0.35 * hash(i + 5); const g = gaps.find(q => a + l > q[0] && a < q[1]); if (g) { a = g[1]; continue; } if (a + l > to) break; const m = a + l / 2; ax === "x" ? add(m, c + (hash(i) - 0.5) * 0.14, h, i) : add(c + (hash(i) - 0.5) * 0.14, m, h, i); a += l; i++; } });
        LOT.forEach(([x, z, h], i) => add(x, z, h, 400 + i));
        this.last = { x: spot[0], z: spot[1], h: -Math.PI / 2, shape: "sedan", color: "#8fb0a0", id: n++, off: false, last: true }; this.cars.push(this.last);
        // the town's own cars along these kerbs go meanwhile
        this.gone = []; for (const pc of town.pcars || []) { if (pc.gone || pc.live || !KERBS.some(([c, ax, from, to]) => ax === "x" ? Math.abs(pc.z - c) < 1.7 && pc.x > from - 6 && pc.x < to + 6 : Math.abs(pc.x - c) < 1.7 && pc.z > from - 6 && pc.z < to + 6)) continue; pc.gone = true; hideTagged(pc.tag, true); for (const q of pc.cols) q.off = true; this.gone.push(pc); }
        this.solid = town.smRows3 = town.smRows3 || this.cars.map(c => [1, -1].map(k => town.addCollider({ x: wx(c.x + Math.sin(c.h) * k * 1.15, c.z + Math.cos(c.h) * k * 1.15), z: wz(c.x + Math.sin(c.h) * k * 1.15, c.z + Math.cos(c.h) * k * 1.15), r: 0.93, kind: "car", off: true }))); this.cars.forEach((c, i) => { for (const q of this.solid[i]) q.off = false; });
        this.near = nearCarsMesh(CAP, false, { solid: true }); this.hero = nearCarsMesh(HERO, true, { solid: true }); for (const m of [this.near, this.hero]) { m.frustumCulled = false; m.receiveShadow = true; m.name = "smRows3"; m.count = 0; town.root.add(m); }
        this.shade = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.86, 4.75).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), this.cars.length + MORE); this.shade.count = this.cars.length; this.shade.frustumCulled = false; town.root.add(this.shade); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.s = new THREE.Vector3(1, 1, 1); this.c = new THREE.Color(); this.cars.forEach((c, i) => this.under(c, i)); this.moving = []; this.a = {}; this.b = {}; this.v = new THREE.Vector3();
    }
    under(c, i) { this.shade.setMatrixAt(i, this.m.compose(this.p.set(c.x, c.off ? -9 : 0.055, c.z), this.q.setFromAxisAngle(UP, c.h), this.s)); this.shade.instanceMatrix.needsUpdate = true; }
    /** Circles for somebody on foot, in the town's metres. */
    near_(x, z, fn) { for (const c of this.cars) if (!c.off && Math.abs(c.x - x) < 4 && Math.abs(c.z - z) < 4) for (const k of [1.35, 0, -1.35]) fn(c.x + Math.sin(c.h) * k, c.z + Math.cos(c.h) * k, 0.92); }
    draw(cam) {
        const c0 = toLocal(cam.position.x, cam.position.z, this.a); cam.getWorldDirection(this.v); const n = toLocal(cam.position.x + this.v.x, cam.position.z + this.v.z, this.b), fx = n.x - c0.x, fz = n.z - c0.z, l = Math.hypot(fx, fz) || 1, low = ctx.gfx && ctx.gfx.tier === "low", far = low ? 85 : 130, L = [];
        for (const c of this.cars) { if (c.off) continue; const dx = c.x - c0.x, dz = c.z - c0.z, d = Math.hypot(dx, dz); if (d > far || (dx * fx + dz * fz) / l < -3.5) continue; c.d = d; L.push(c); } L.sort((a, b) => a.d - b.d); const { near, hero } = this; near.count = hero.count = 0;
        for (const c of L) { const m = !low && c.d < 11 && hero.count < HERO ? hero : near; if (m.count >= (m === hero ? HERO : CAP)) break; const i = m.count++; m.setMatrixAt(i, this.m.compose(this.p.set(c.x, 0, c.z), this.q.setFromAxisAngle(UP, c.h), this.s)); m.setColorAt(i, this.c.set(c.color)); setShapeAt(m, i, c.shape); }
        for (const m of [near, hero]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.geometry.attributes.ishape.needsUpdate = true; } this.drawn = L.length;
    }
    /** Its lights come on, and then it goes: out into the lane, up the street, and round some corner. → the thing that moves: { lit, away: metres driven, gone } */
    leave(c, wait = 3.2, bend = null) {
        const i = this.cars.indexOf(c); c.off = true; this.under(c, i); const g = nearCarObject(c.shape, c.color, true), S = SHAPES[c.shape], lamp = [], put = (col, x, y, z, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: col })); m.position.set(x, y, z); m.scale.z = 0.4; m.visible = false; g.add(m); lamp.push(m); }; for (const s of [1, -1]) { put("#fff6d8", s * S.W * 0.68, 0.66, S.L - 0.02, 0.11); put("#ff3b28", s * S.W * 0.72, 0.72, -S.L + 0.02, 0.09); }
        g.position.set(c.x, 0, c.z); g.rotation.y = c.h; this.town.root.add(g); const fx = Math.sin(c.h), fz = Math.cos(c.h), lx = fz * 2.75, lz = -fx * 2.75, at = (f, l) => [c.x + fx * f + lx * l, c.z + fz * f + lz * l]; const o = { c, g, lamp, t: 0, wait, s: 0, v: 0, solid: this.solid[i], rail: new Rail([[c.x, c.z], at(3.4, 0.18), at(8.5, 0.86), at(13, 1), ...(bend || [at(30, 1), at(60, 1), at(95, 1)])], c.h), gone: false, lit: false }; this.moving.push(o); return o;
    }
    tick(dt, who) {
        for (const o of this.moving) { if (o.gone) continue; o.t += dt; if (o.t > 0.2 && !o.lit) { o.lit = true; for (const m of o.lamp) m.visible = true; } if (o.t < o.wait) continue; for (const q of o.solid) q.off = true; o.v = Math.min(o.v + 2.4 * dt, 9.5); o.s += o.v * dt; const p = o.rail.at(o.s, this.a); o.g.position.set(p.x, 0, p.z); o.g.rotation.y = p.h; const d = who ? Math.hypot(who.x - p.x, who.z - p.z) : 0; if (o.s >= o.rail.len - 0.1 || d > 95) { o.gone = true; dropCarObject(o.g); for (const m of o.lamp) { m.geometry.dispose(); m.material.dispose(); } } }
    }
    /** The next parked car on her side of the street, a little ahead. p: { x, z, h } */
    ahead(p) { let b = null, bd = 40; const fx = Math.sin(p.h), fz = Math.cos(p.h); for (const c of this.cars) { if (c.off || Math.cos(c.h - p.h) < 0.8) continue; const dx = c.x - p.x, dz = c.z - p.z, f = dx * fx + dz * fz, r = -dx * fz + dz * fx; if (r < 1 || r > 8.5 || f < 11 || f > bd) continue; bd = f; b = c; } return b || this.adopt(p); }
    /** Off these streets one of the town's own cars will do: it goes, and one of ours stands there. */
    adopt(p) { let b = null, bd = 40; const fx = Math.sin(p.h), fz = Math.cos(p.h); if (this.shade.count >= this.shade.instanceMatrix.count) return null; for (const pc of this.town.pcars || []) { if (pc.gone || pc.live || Math.cos(pc.rot - p.h) < 0.8) continue; const dx = pc.x - p.x, dz = pc.z - p.z, f = dx * fx + dz * fz, r = -dx * fz + dz * fx; if (r < 1 || r > 8.5 || f < 11 || f > bd) continue; bd = f; b = pc; } if (!b) return null; b.gone = true; hideTagged(b.tag, true); for (const q of b.cols) q.off = true; this.gone.push(b); const c = { x: b.x, z: b.z, h: b.rot, shape: SHAPES[b.shape] ? b.shape : "sedan", color: PAINT[this.cars.length % PAINT.length], id: this.cars.length, off: false }; this.cars.push(c); const i = this.cars.length - 1; this.solid[i] = this.solid[i] || []; this.shade.count = this.cars.length; this.under(c, i); return c; }
    /** A real gap at the kerb beside her (p: { x, z, h }), long enough, and nothing in it; not: held by a chair, a man, a gate, or a corner. → { x, z, h } or null */
    free(p, town, held = []) {
        for (const st of PL.STREETS) {
            if (!st.parkLane) continue; const c = streetCoords(st, p.x, p.z, this.a), k = Math.cos(p.h - st.h), dir = k > 0.7 ? 1 : k < -0.7 ? -1 : 0, d = c.d * dir; if (!dir || d < 0.3 || d > st.curb + 1 || c.along < st.a0 + 6 || c.along > st.a1 - 6) continue; const u0 = c.along;
            for (const e of [2.5, 5, 0]) {
                const u = u0 + dir * e, q = streetPoint(st, u, dir * st.park, this.b), h = headingOf(st, dir), fx = Math.sin(h), fz = Math.cos(h), in_ = (x, z, l = 5.6) => Math.abs((x - q.x) * fx + (z - q.z) * fz) < l && Math.abs((x - q.x) * fz - (z - q.z) * fx) < 2.3; if (PL.NODES.some(n => (n.ns === st.id || n.ew === st.id) && Math.abs(nodeAlong(st, n) - u) < 15.5) || held.some(o => Math.hypot(o[0] - q.x, o[1] - q.z) < 7)) continue;
                if (this.cars.some(o => !o.off && in_(o.x, o.z)) || (town.pcars || []).some(o => !o.gone && in_(o.x, o.z)) || (town.jam || []).some(o => in_(o.x, o.z)) || (town.parked || []).some(o => in_(o.x, o.z))) continue; if (ctx.traffic && ctx.traffic.cars.some(o => { const l = toLocal(o.x, o.z, {}); return in_(l.x, l.z); })) continue; return { x: q.x, z: q.z, h };
            }
        }
        return null;
    }
    dispose() { for (const o of this.moving) if (!o.gone) { dropCarObject(o.g); for (const m of o.lamp) { m.geometry.dispose(); m.material.dispose(); } } for (const l of this.solid) for (const q of l) q.off = true; for (const pc of this.gone) { pc.gone = false; hideTagged(pc.tag, false); for (const q of pc.cols) q.off = false; } for (const m of [this.near, this.hero]) { m.removeFromParent(); m.dispose(); m.geometry.dispose(); } this.shade.removeFromParent(); this.shade.geometry.dispose(); this.shade.material.dispose(); this.shade.dispose(); }
}
