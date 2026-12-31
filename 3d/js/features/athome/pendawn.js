// features/athome/pendawn.js — PEOPLE COME OUT OF ALL THE HOUSES (season 2, chapter 4: 4.5), before the pen falls, and go home again when everything stands on the other side. Two real ones near the lens (fivemin/dawn.js), the others are bathrobes on slippers (penlook.js › walkers).
// It's what one does on this street at three in the morning, twice a week: everybody by himself, everybody in his own time, nobody in a line.
import * as THREE from "three";
import { neighbor } from "../fivemin/street.js";
import { dawn, SHUFFLE } from "../fivemin/dawn.js";
import { walkers } from "./penlook.js";
import { out } from "./turnover.js";
const near = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => { k = cl(k); return k * k * (3 - 2 * k); };
/** seconds before the lights go on: from: here it begins (in front of that is the back seat) · cup: from window to window · watch: she looks at her watch · then, at 0, the lens of the turning over */
export const DAWN = { from: -10.8, cup: -6.4, watch: -3.0 };
/** the lenses, in the turning over's own meters (x across the Parkway, z along it, minus: ahead), upright and lying down: [where, where to, how wide, how far it drifts] */
const SHOT = {
    out: [[[-11.5, 1.6, 6.2], [-10.0, 1.05, -8], 52, [0.25, 0, -0.5]], [[-11.3, 1.55, 6.6], [-9.0, 1.2, -8], 40, [0.3, 0, -0.5]]],
    /* (over the cup one sees the two of them, waiting in the road) */ cup: [[[5.62, 1.6, -16.95], [5.0, 1.2, -14], 58, [0, 0, 0.2]], [[5.6, 1.5, -16.55], [4.98, 1.17, -14], 34, [0, 0, 0.2]]],
    watch: [[[0.15, 1.4, -4.4], [0, 1.04, 0], 44, [-0.12, 0, 0.15]], [[0.3, 1.4, -3.9], [-0.05, 1.08, 0], 34, [-0.12, 0, 0.15]]],
};
/** the two cars of the cup: beside each other, one looks this way, the other one that way, the drivers' windows a hand apart */
const CUP = { x: 4.98, z: -14, off: 0.96 };
export class Dawns {
    /** fleet: the cars · cup: [two of its slots, for as long as the cup takes] · folk: penfolk.js */
    constructor(S, { fleet, folk, cup, low }) {
        this.F = fleet; this.K = folk; this.slots = cup; this.n = low ? 16 : 24; this.W = walkers(this.n, S); this.did = new Set(); this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = new THREE.Vector3(); this.one = new THREE.Vector3(0.955, 0.955, 0.955); this.at = []; this.leaves = null;
        this.near = [dawn(neighbor(3).wear({ paper: false }), "cat"), dawn(neighbor(0), "thermos")]; for (const f of this.near) { if (f.soaked) f.soaked(false); f.obj.visible = false; f.obj.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); S.add(f.obj); } this.walk = [0, 0]; this.seat = null;
        // everybody's way: from a door to a car, each at his own pace; whoever sets out late has only just come out
        for (let i = 0; i < this.n; i++) { const s = i % 5 === 4 ? 1 : -1, z = -5.5 - i * 1.6 - (i % 3) * 0.6, v = 0.50 + (i % 4) * 0.07, x0 = s * 13.3, x1 = s * (i % 5 === 4 ? 9.0 : 7.6); this.at.push({ x0, x1, z0: z + 1.2, z1: z - 0.8 * (i % 2), v, t0: DAWN.from - 5.5 + (i * 2.7) % 8.5 }); }
    }
    once(k, f) { if (this.did.has(k)) return; this.did.add(k); f(); }
    to(f, i, a, b, k, moving) { const [x0, z0] = out(...a), [x1, z1] = out(...b); f.obj.visible = true; f.obj.position.set(near(x0, x1, k), a[0] < -8.4 || a[0] > 8.4 ? 0.12 : 0, near(z0, z1, k)); f.obj.rotation.y = Math.atan2(x1 - x0, z1 - z0); this.walk[i] = moving ? SHUFFLE : 0; }
    /** t < 0. After the turning over has put its cars */
    before(t, dt) {
        const D = DAWN, [a, b] = this.near, W = this.W;
        for (let i = 0; i < this.n; i++) { const w = this.at[i], far = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), s = (t - w.t0) * w.v; if (s < 0 || s > far) { W.hide(i); continue; } const k = s / far, [x, z] = out(near(w.x0, w.x1, k), near(w.z0, w.z1, k)), [xa, za] = out(w.x0, w.z0), [xb, zb] = out(w.x1, w.z1); W.put(i, x, z, Math.atan2(xb - xa, zb - za), s); } W.done();
        if (t < D.cup) { /* the cat comes toward us, the thermos crosses over to the cars; they know each other */ const u = t - D.from; this.to(a, 0, [-11.0, -1.6], [-10.4, 6.0], (u * SHUFFLE) / 7.6, true); this.to(b, 1, [-13.1, -3.4], [-7.6, -4.6], ((u + 1.8) * SHUFFLE) / 5.6, true); if (u > 1.5) this.once("nod", () => { a.does("nod"); }); if (u > 2.0) this.once("nod2", () => { b.does("nod"); }); if (u > 3.0) this.once("yawn", () => a.does("yawn")); } else for (const f of this.near) f.obj.visible = false;
        const [p, q] = this.slots, on = t > D.cup && t < D.watch, [g, h] = this.K.some; if (on) { for (const [slot, s] of [[p, 1], [q, -1]]) { const [x, z] = out(CUP.x + s * CUP.off, CUP.z); this.F.put(slot, this.M.compose(this.p.set(x, 0, z), this.q.setFromEuler(this.e.set(0, (s > 0 ? 0 : Math.PI) - Math.PI / 2, 0)), this.one)); } this.once("cars", () => { this.F.shape(p, "sedan"); this.F.shape(q, "sedan"); this.seat = [g.slot, h.slot]; g.into(p, "sedan"); h.into(q, "sedan"); g.f.cup("L"); for (const d of [g, h]) d.in.position.y -= 0.05; /* (they sit up for it) */ }); if (t > D.cup + 0.35) this.once("cup", () => { g.f.does("gives", 1, 0.70, { up: 0.12 }); h.f.does("gets", 1, 0.70, { up: 0.12 }); }); } else if (t >= D.watch) this.once("back", () => { if (this.seat) { g.into(this.seat[0], this.F.kinds[this.seat[0]]); h.into(this.seat[1], this.F.kinds[this.seat[1]]); } });
        for (const [i, f] of this.near.entries()) if (f.obj.visible) f.update(dt, { walk: this.walk[i] });
    }
    /** when they've all gone in: nobody on the sidewalk any more */
    away() { this.once("away", () => { for (let i = 0; i < this.n; i++) this.W.hide(i); this.W.done(); for (const f of this.near) f.obj.visible = false; this.K.some[1].f.cup(null); }); }
    /** the lens before 0: → o, or false when it isn't its turn any more */
    lens(t, o) { if (t >= 0) return false; const D = DAWN, w = innerWidth > innerHeight ? 1 : 0, [n, a, b] = t < D.cup ? ["out", D.from, D.cup] : t < D.watch ? ["cup", D.cup, D.watch] : ["watch", D.watch, 0], [p, q, f, d] = SHOT[n][w], k = (t - a) / (b - a), P = out(p[0] + d[0] * k, p[2] + d[2] * k), Q = out(q[0], q[2]); o.p[0] = P[0]; o.p[1] = p[1] + d[1] * k; o.p[2] = P[1]; o.a[0] = Q[0]; o.a[1] = q[1]; o.a[2] = Q[1]; o.f = f; return true; }
    /** everybody's across: they get out, and go home. d: seconds since the last light went out · L: the cars, [x, z] each, the scene's own meters */
    home(d, dt, cars, side) {
        const [a, b] = this.near, W = this.W; if (!this.leaves) this.leaves = Array.from({ length: this.n }, (_, i) => { const c = cars[(i * 2 + 1) % cars.length] || [side * 6, -6 * i], s = side * (i % 4 === 3 ? -1 : 1); return { x0: c[0] + s * 2.4, z0: c[1] - 0.3, x1: s * 10.2, z1: c[1] - 1.5 + (i % 3), v: 0.52 + (i % 4) * 0.07, t0: 0.9 + (i * 1.9) % 5.5 }; });
        this.leaves.forEach((w, i) => { const far = Math.hypot(w.x1 - w.x0, w.z1 - w.z0), s = (d - w.t0) * w.v; if (s < 0 || s > far) { W.hide(i); return; } const k = s / far; W.put(i, near(w.x0, w.x1, k), near(w.z0, w.z1, k), Math.atan2(w.x1 - w.x0, w.z1 - w.z0), s); }); W.done();
        // (the two near ones: one goes home across the empty street, behind them, and nods; the other one has the cat)
        const go = (f, x0, z0, x1, z1, t0) => { const far = Math.hypot(x1 - x0, z1 - z0), k = cl((d - t0) * SHUFFLE / far); f.obj.visible = d > t0; f.obj.position.set(near(x0, x1, k), 0, near(z0, z1, k)); f.obj.rotation.y = Math.atan2(x1 - x0, z1 - z0); if (f.obj.visible) f.update(dt, { walk: SHUFFLE }); }; go(b, side * 2.4, -5.0, -side * 8, -6.4, 1.6); go(a, side * 6.5, -6.6, side * 10, -7.4, 2.2); if (d > 7.6) this.once("goodnight", () => b.does("nod")); if (d > 4) this.once("goodyawn", () => a.does("yawn"));
    }
    free() { this.W.free(); for (const f of this.near) { f.free(); f.obj.removeFromParent(); if (f.own && f.own.dispose) f.own.dispose(); } }
}
