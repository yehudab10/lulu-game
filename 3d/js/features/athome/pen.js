// features/athome/pen.js — THE PEN (season 2, chapter 4: 4.5 "The other side of the street"): Avenue K, forty cars, one finger. penrows.js has the numbers: every pair drives exactly the path of the pen, a moment later than the pair before it. The scene around it is pennight.js.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { input, rumble } from "../../input.js";
import { Rows, PEN } from "./penrows.js";
import { boxes, lamps, withPanes } from "./penlook.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), near = (a, b, k) => a + (b - a) * k, C = new THREE.Color();
/** eye, what it looks at, how wide: upright, lying down · ima: the same, when she drives by · tap: so short, so still · up: so quick, so far (parts of the short side of the picture) */
export const GRAY = { lens: [{ p: [0, 22.5, 18], a: [0, 0, -15.4], f: 56 }, { p: [0, 9.6, 14.5], a: [0, 0, -12], f: 42 }], ima: [{ p: [1.0, 5.6, 9.5], a: [0, 0.8, -5.5], f: 50 }, { p: [1.6, 3.6, 8.5], a: [0, 0.9, -5], f: 38 }], tap: [0.28, 0.035], up: [2.1, 0.22], amber: [1.0, 0.62, 0.22], red: [0.75, 0.10, 0.05] };
/** her building at the corner: where its middle is, and her window */
export const HOME = { x: -18.8, z: -14.6, w: 10.8, d: 24, h: 15, lamp: [-13.25, 10.2, -5.2] };
export class Pen {
    /** S: the scene · paint: the houses' material · fleet: the cars, from slot 0 on · trees: more of them, [x, 0, z, wide, high, deep] · van: which car of the fleet is Ima's · cam */
    constructor(S, { own, mat, paint, fleet, trees = [], cam, van, low = false, end = null }) {
        this.end = end; this.van = van; this.t = 0; this.cam = cam; this.fleet = fleet; const M = this.M = new THREE.Matrix4(), many = (g, m, L, f) => { const q = new THREE.InstancedMesh(own(g), m, L.length); q.frustumCulled = false; L.forEach((a, i) => f(q, i, a)); S.add(q); (this.kit || (this.kit = [])).push(q); return q; };
        // houses for two families each: steps up to the door, a little roof over it
        const H = []; for (let k = 0; k < 13; k++) for (const s of [-1, 1]) { const z = -6.4 - k * 15.0; if (s < 0 && z > HOME.z - HOME.d / 2 - 7) continue; H.push([s, z, (k * 7 + (s > 0 ? 3 : 0)) % 6]); } const brick = ["#8a5f52", "#9a8a74", "#77625c", "#a07a5c", "#6f6a72", "#8c7468"];
        const parts = [[0, 0, 0, 10.6, 8.6, 13.2, "#ffffff"], [0, 8.6, 0, 11.1, 0.45, 13.7, "#d6d0c6"], [5.9, 0, -3.4, 1.6, 0.95, 2.6, "#a7a29a"], [6.9, 0, -3.4, 0.7, 0.62, 2.6, "#9d988f"], [7.5, 0, -3.4, 0.6, 0.32, 2.6, "#948f87"], [5.36, 0.95, -3.4, 0.14, 2.35, 1.25, "#2f3a4a"], [6.0, 3.5, -3.4, 1.9, 0.16, 3.0, "#c9c3b8"], [6.75, 0.95, -4.7, 0.12, 2.6, 0.12, "#d6d0c6"], [6.75, 0.95, -2.1, 0.12, 2.6, 0.12, "#d6d0c6"], [7.6, 0, 2.2, 0.35, 0.8, 7.4, "#8f9c88"], [-1.5, 9.05, 3.0, 1.0, 1.3, 1.0, "#a08474"]];
        many(withPanes(boxes(parts), parts.map((_, i) => i).filter(i => i)), paint, H, (q, i, [s, z, k]) => { M.makeRotationY(s < 0 ? 0 : Math.PI).setPosition(s * 18.65, 0, z); q.setMatrixAt(i, M); q.setColorAt(i, C.set(brick[k])); });
        const B = [[0, 0, 0, HOME.w, HOME.h, HOME.d, "#8d6a5e"], [0, HOME.h, 0, HOME.w + 0.6, 0.7, HOME.d + 0.6, "#b9ab9c"], [-1, HOME.h + 0.7, 2, 4, 2.6, 4, "#6d6468"]]; many(withPanes(boxes(B), [1, 2]), paint, [0], q => q.setMatrixAt(0, M.makeTranslation(HOME.x, 0, HOME.z)));
        const T = [...trees]; for (let k = 0; k < 12; k++) for (const s of [-1, 1]) T.push([s * 8.4, 0, -13.6 - k * 15.0 + (s > 0 ? 0 : 1.2), 0.85 + (k % 3) * 0.08, 0.95 + (k % 4) * 0.06, 0.9]); const leaf = (x, y, z, r, c) => { const g = new THREE.IcosahedronGeometry(r, low ? 0 : 1), n = g.attributes.position.count, K = new Float32Array(n * 3), P = g.attributes.position; C.set(c); for (let i = 0; i < n; i++) { const k = 0.65 + 0.5 * cl(P.getY(i) / r * 0.5 + 0.5); K[i * 3] = C.r * k; K[i * 3 + 1] = C.g * k; K[i * 3 + 2] = C.b * k; } g.setAttribute("color", new THREE.BufferAttribute(K, 3)); g.deleteAttribute("uv"); return g.translate(x, y, z); };
        const trunk = boxes([[0, 0, 0, 0.24, 3.6, 0.24, "#3a322e", 0.7]]).toNonIndexed(), G = [trunk, leaf(0, 4.7, 0, 1.45, "#2c4038"), leaf(0.5, 5.9, 0.35, 1.05, "#33493d")], g = new THREE.BufferGeometry(); for (const k of ["position", "normal", "color"]) { const A = G.map(q => q.attributes[k].array), a = new Float32Array(A.reduce((n, q) => n + q.length, 0)); let o = 0; for (const q of A) { a.set(q, o); o += q.length; } g.setAttribute(k, new THREE.BufferAttribute(a, 3)); } for (const q of G) q.dispose(); many(g, mat, T, (q, i, a) => { M.makeScale(a[3], a[4], a[5]).setPosition(a[0], 0.1, a[2]); q.setMatrixAt(i, M); });
        this.R = new Rows(PEN.pairs, { on: (e, p) => this.told(e, p) }); this.n = PEN.pairs * 2; for (let i = 0; i < this.n; i++) fleet.look(i, i); this.lamps = lamps(this.n * 2 + 20, S); this.panes = Array.from({ length: 9 }, (_, i) => [i % 2 ? -13.2 : 13.2, 2.2 + (i % 3) * 2.9, -8 - i * 17]);
        this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, "YXZ"); this.p = new THREE.Vector3(); this.one = new THREE.Vector3(0.955, 0.955, 0.955); this.off = () => { }; this.o3 = [0, 0, 0]; this.aim = [0, 0.12]; this.sway = 0; this.on = false; this.shows = 1;
    }
    /** from now on it's her pen */
    starts() { if (this.on) return; this.on = true; this.off = this.fingers(); }
    // ── the finger ──
    /** meters for each pixel at the place where the finger is; at least so much that both curbs can be reached */
    scale(y) { const c = this.cam, d = this.p.set(0, 1 - y / innerHeight * 2, 0.5).unproject(c).sub(c.position), t = d.y < -0.03 ? cl(-c.position.y / d.y * d.length(), 8, 60) : 60; this.deep = c.position.z + d.z / d.length() * t; return cl(2 * t * Math.tan(c.fov * Math.PI / 360) / innerHeight, 2 * (PEN.side + 1.1) / Math.min(innerWidth, 560), 0.075); }
    fingers() {
        const el = document.getElementById("scene"); let I = null; const X = e => (e.clientX - innerWidth / 2) * I.s, S = () => Math.min(innerWidth, innerHeight);
        const down = e => { if (ctx.paused || I || e.button > 0) return; this.held = true; const s = this.scale(e.clientY); I = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, s, t: this.t, z: this.deep, on: false, T: [] }; this.I = I; this.R.first(this.pair(this.deep)); this.touched = true; }, move = e => { if (!I || I.id !== e.pointerId) return; const d = Math.hypot(e.clientX - I.x0, e.clientY - I.y0) / S(); if (!I.on && d < GRAY.tap[1]) return; I.on = true; I.T.push([this.t, e.clientX, e.clientY]); I.T = I.T.filter(q => this.t - q[0] < 0.16); const a = I.T[0], dx = (e.clientX - a[1]) / S(), dy = (a[2] - e.clientY) / S(), dt = Math.max(0.03, this.t - a[0]); if (dy > GRAY.up[1] && dy / dt > GRAY.up[0] && dy > Math.abs(dx) * 2.4) { if (this.R.halted <= 0) this.R.halt(); I.T = []; I.x = I.hx = e.clientX; I.y = e.clientY; return; } if (I.hx !== undefined) { I.x = e.clientX; I.y = e.clientY; if (Math.abs(I.x - I.hx) < 0.07 * S()) return; I.hx = undefined; } /* (up: they stand till it goes sideways again) */ const dz = (e.clientY - I.y) * I.s; I.x = e.clientX; I.y = e.clientY; this.R.draw(X(e), dz); };
        const up = e => { if (!I || I.id !== e.pointerId) return; if (!I.on && this.t - I.t < GRAY.tap[0]) this.R.tap(X(e), I.z, [e.clientX / S() * 15, e.clientY / S() * 15]); I = this.I = null; this.held = false; }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) el.addEventListener(n, f); return () => { for (const [n, f] of L) el.removeEventListener(n, f); };
    }
    /** the pair that is there now */
    pair(z) { const p = this.R.P.reduce((a, b) => Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a); return p.j; }
    told(e, p) { if (e === "halt") rumble(0.4, 0.3, 90); if (e === "over" && this.end) { const f = this.end; this.end = null; f(); } if (this.hears) this.hears(e, p); if (this.log) this.log.push([+this.t.toFixed(2), e]); }
    // ── every picture ──
    update(dt, P) {
        this.t += dt; if (!this.on) return; const mx = input.moveX || 0, my = input.moveY || 0, R = this.R; if (P && input.device !== "touch") { if (Math.hypot(mx, my) > 0.25) { if (my < -0.85 && !this.was) R.halt(); else if (Math.abs(my) < 0.85 || R.halted <= 0) { this.sx = cl((this.sx ?? R.L.px) + mx * 10 * dt, -PEN.side, PEN.side); R.draw(this.sx, my * 8 * dt); } this.was = my < -0.85; } else { this.sx = undefined; this.was = false; } if (P.confirm || P.interact || P.jump) R.tap(R.P.filter(p => p.x < 0).length ? -1 : 1, -16); }
        if (this.I && !this.I.on && this.t - this.I.t > GRAY.tap[0]) { this.I.on = true; R.draw((this.I.x - innerWidth / 2) * this.I.s, 0); }
        this.since = (this.since || 0) + dt; /* (Ima. Whoever does nothing sees the ripple first, and then her) */ if (R.led && !R.played) this.led = (this.led || 0) + dt; if (!R.passed && (R.played ? this.since > 4.5 : this.led > 6.5)) R.comes(); R.update(dt, this.held); const L = R.L, by = R.P.filter(p => p.z < 8 && p.z > -28); this.sway = near(this.sway, by.length ? by.reduce((q, p) => q + p.x, 0) / by.length / PEN.side : 0, 1 - Math.exp(-dt * 1.6));          /* (the lens leans to where the nearest ones are) */
        this.aim[0] = near(this.aim[0], -Math.atan2(L.x, 7), 1 - Math.exp(-dt * 12)); this.aim[1] = near(this.aim[1], R.halted > 0 ? 1.25 : 0.12, 1 - Math.exp(-dt * 14));
    }
    /** (o.amber: only their parking lights, as before; o.from: seconds since the first went on) */
    draw({ from = 99, big = 1, tall = 3.6, bright = 1 } = {}) {
        const R = this.R, M = this.M, o = this.o3, e = this.cam.position, Q = this.lamps, high = cl((this.cam.position.y - 4) / 8); Q.begin(this.cam); Q.restart(); Q.uni.tall.value = tall;
        for (const p of R.P) for (const s of [-1, 1]) {
            R.car(p, s, o); const [x, z, h] = o; this.e.set(p.nod * 0.55, h, o[4]); M.compose(this.p.set(x, o[3] + 0.02, z), this.q.setFromEuler(this.e), this.one); this.fleet.put(p.i * 2 + (s > 0 ? 1 : 0), M);
            // (the farther away, the less it gets dark: the ripple can be followed to the very end. From below they all stand behind one another, and that would be one big fire)
            const on = cl((from - (8 - z) * 0.012) / 0.25); if (!on) continue; const sn = Math.sin(h), cs = Math.cos(h), front = (e.x - x) * sn + (e.z - z) * cs, f = front > 0 ? 1 : -1, d = Math.hypot(e.x - x, e.z - z), b = on * bright * p.lit * (1 + 0.5 * R.line) * (0.3 + 0.95 * cl(Math.abs(front) / d * 1.5)) * (1.15 + cl((d - 60) / 110) * near(-0.65, 0.55, high)) * (p.bye ? 1.9 : 1); for (const t of [-1, 1]) Q.put(x + sn * 2.27 * f + cs * 0.66 * t, 0.70 + o[3], z + cs * 2.27 * f - sn * 0.66 * t, f > 0 || p.bye ? GRAY.amber : GRAY.red, b, (f > 0 || p.bye ? 1.25 : 0.95) * big, o[5]);
        }
        const g = R.van, n = this.van; if (g) { this.e.set(0, g.h, 0); this.fleet.put(n, M.compose(this.p.set(g.x, 0.02, g.z), this.q.setFromEuler(this.e), this.one)); const b = cl(g.t / 0.8), front = e.z > g.z; for (const t of [-1, 1]) Q.put(g.x + (front ? 2.4 : -2.4) * Math.sin(g.h) + 0.70 * t, 0.80, g.z + (front ? 2.4 : -2.4), front ? [1.0, 0.90, 0.72] : GRAY.red, b * (front ? 1.7 : 1), front ? 2.1 : 1.1); } else if (n !== undefined) this.fleet.put(n, M.makeScale(0, 0, 0));
        Q.put(...HOME.lamp, [1.0, 0.80, 0.46], 1.9, 1.5 * near(1, 5, cl((big - 1) / 1.2))); for (const w of this.panes) Q.put(...w, [0.9, 0.62, 0.30], 0.30, 2.0); Q.done();
    }
    /** where the lens is while she has it: → o.p, o.a, o.f. (When Ima comes it goes down to her, unless a finger is drawing, or somebody crosses right behind the two of them: from down there he'd hide them) */
    lens(o, dt = 0) {
        const w = innerWidth > innerHeight ? 1 : 0, L = GRAY.lens[w], N = GRAY.ima[w], g = this.R.van, to = g && !this.held && g.z > -44 && g.z < 3 && !this.R.P.some(p => p.z > -1 && p.z < 11 && (Math.abs(p.x) < 3 || Math.abs(p.vx) > 1.5)) ? 1 : 0; this.dv = near(this.dv || 0, to, 1 - Math.exp(-dt * 2.2)); this.dip = near(this.dip || 0, this.dv, 1 - Math.exp(-dt * 2.2)); const k = this.dip, X = g ? g.x : this.vx || 0; if (g) this.vx = g.x;
        o.p[0] = near(L.p[0] + this.sway * 0.3, N.p[0] * Math.sign(X || 1), k); o.p[1] = Math.exp(near(Math.log(L.p[1]), Math.log(N.p[1]), k)); o.p[2] = near(L.p[2], N.p[2], k); o.a[0] = near(L.a[0] + this.sway * 0.45, X * 0.6, k); o.a[1] = near(L.a[1], N.a[1], k); o.a[2] = near(L.a[2], N.a[2], k); o.f = near(L.f, N.f, k); return o;
    }
    free() { this.off(); this.lamps.free(); for (const m of this.kit) m.dispose(); }
}
