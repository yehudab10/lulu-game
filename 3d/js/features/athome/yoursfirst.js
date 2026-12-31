// features/athome/yoursfirst.js — 5.2 "YOURS FIRST." (season 2, chapter 5; docs/next/home/downthehall.md): storymode.html?storymode=1&athome=yoursfirst (&tilt=-12: how the drawing hangs, in degrees · &got=velvet,…: what's in the room · &from=picture: she stands before it already).
// The still picture, Tuesday, four o'clock. Platz walks through the room as the player left it: along the wall, round whatever stands there, one nod for each thing that's really there. Then the drawing in crayon.
// Her head goes over by exactly as many degrees as the drawing hangs (know.js › tilt); the number she says is four, near enough. She doesn't straighten it.
// Nothing to do here, and nothing says so. Nothing is moved, nothing is saved.
import * as THREE from "three";
import { Stays, V3, PI, cl, lerp, soft } from "./stays.js";
import { hers } from "./chapter.js";
import { Kit } from "../decor/props.js";
import { STUFF, planOf } from "../apartments/stuff.js";
import { readyPlatz, platz, thing } from "../fivemin/platz.js";
import * as talk from "../fivemin/talk.js";
import { tone, noise } from "./sound.js";
import "./halllines.js";
const RAD = PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), v = new V3(), w = new V3();
/** walk: m/s · off: how far she stands from the wall · nods: more than so many things she doesn't stop for · straight, crooked: from here on she says something else (degrees) · hand: how long it stays in the air */
export const T = { walk: 1.25, off: 0.85, nods: 5, straight: 1.5, crooked: 14, hand: 1.9 };
export const need = () => Promise.all([import("./settle.js"), readyPlatz("all")]);
/** nobody ever hung it: then it hangs where things like that hang, four degrees off */
const hung = (t, tilt) => { if (t.at && t.at.myroom && tilt == null) return t.at; const P = planOf(t.id, t.has), d = STUFF.myroom.at, n = P.cx.length; return { ...t.at, myroom: [...(t.at && t.at.myroom ? t.at.myroom.slice(0, 3) : [Math.round((P.cx[n === 2 ? 0 : Math.min(1, n - 1)] + d[1]) * 100), 280, 180]), t.at && t.at.myroom ? t.at.myroom[3] : Math.round(STUFF.myroom.y * 100), tilt ?? 4] }; };
export const open = o => hers({ ...o, make: Yours });
export class Yours extends Stays {
    constructor(o) { super({ ...o, hour: 0.42, got: [...new Set([...(o.got || []), "myroom"])], at: hung(o, o.tilt) }); }
    sets() {
        this.shows(16, 10); const own = this.R.own, X = this.X = this.flat.door.position.x * -1, set = this.set, S = this.life, wide = innerWidth >= innerHeight; for (const q of this.things) if (q.kind === "lamp" || q.kind === "disco") q.on = false;
        // the door, open: one sees the hall's wall (as in nine.js)
        { const k = new Kit(); k.box(0.98, 2.12, 0.012, "#C9B58F", 0, 1.06, -0.06); k.box(0.98, 0.95, 0.014, "#A98C62", 0, 0.475, -0.058); k.box(0.98, 0.03, 0.02, "#7A4A2B", 0, 0.96, -0.055); for (const s of [-1, 1]) k.box(0.07, 2.16, 0.07, "#6B4630", s * 0.52, 1.08, -0.01); k.box(1.11, 0.07, 0.07, "#6B4630", 0, 2.16, -0.01); k.box(0.05, 2.06, 0.05, "#5A2F1B", -0.455, 1.03, -0.02); const d = this.open_ = k.build("Open", { shadow: false }); d.traverse(m => m.geometry && own(m.geometry)); d.position.set(X, 0.008, -2.73); d.visible = false; set.add(d); }
        // the drawing: where it is, which way it looks, how crooked
        const D = this.pic = this.get("myroom"), a = D.ry; this.nx = Math.sin(a); this.nz = Math.cos(a); this.tilt = D.tilt; this.deg = Math.round(D.tilt / RAD * 10) / 10;
        const near = this.flat.stops.reduce((b, c) => (Math.abs(c - X) < Math.abs(b - X) ? c : b)), side = this.side = near >= X ? 1 : -1;
        // Lulu beside her own door, on the side where the room isn't
        S.p.x = X - side * 0.70; S.p.z = -2.05; if (S.full(S.p.x, S.p.z, {})) { S.p.x = X + side * 0.78; S.p.z = -1.75; } S.h = Math.atan2(X - S.p.x, -2.5 - S.p.z); S.mood = "calm"; S.phase = "still"; this.at0 = wide ? near : lerp(X, near, 0.4); this.middle(this.at0, false);
        const p = this.p = platz(); p.coat(0); set.add(p.obj); p.obj.position.set(X, 0.004, -2.62); p.obj.visible = false; p.pose("stand", 0); p.feel("level"); p.bend = Z => { const k = this.lean || 0, t = -this.tilt * k; Z.head[2] += t; Z.head[0] += this.nod || 0; };
        this.plant = new THREE.Group(); this.plant.add(thing("plant")); this.plant.visible = false; set.add(this.plant); this.has = "platz"; this.pass = 0; this.walk = 0; this.pots_ = null;
    }
    /** what she'll nod at: everything in that room, the big things first when there's a lot of it. She goes to the nearest one, and from there to the nearest one again */
    list() { const r = this.flat.stops.reduce((b, c) => (Math.abs(c - this.pic.p.x) < Math.abs(b - this.pic.p.x) ? c : b)); return this.things.filter(q => q !== this.pic && !q.roll && !q.off && Math.abs(q.p.x - r) < 3.1).sort((a, b) => !!b.body - !!a.body || !!a.flat - !!b.flat || b.heavy - a.heavy).slice(0, T.nods); }
    /** a free spot next to it, the nearest to her */
    next(q) { const o = this.p.obj.position, B = this.flat.bounds, m = 0.36, b = q.body, hx = b ? b.hx : 0.1, hz = b ? b.hz : 0.1, a = q.wall ? q.ry : b ? b.a : 0, C = q.wall || q.hang ? [[0, 0.55]] : q.flat ? [[hx + 0.1, 0], [-hx - 0.1, 0], [0, hz + 0.1], [0, -hz - 0.1]] : [[hx + m, 0], [-hx - m, 0], [0, hz + m], [0, -hz - m]], L = this.floor.list; return C.map(([u, v]) => [q.p.x + u * Math.cos(a) + v * Math.sin(a), q.p.z - u * Math.sin(a) + v * Math.cos(a)]).filter(([x, z]) => x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1 && !L.some(t => Math.abs((x - t.x) * t.c - (z - t.z) * t.s) < t.hx + 0.2 && Math.abs((x - t.x) * t.s + (z - t.z) * t.c) < t.hz + 0.2)).sort((u, v) => Math.hypot(u[0] - o.x, u[1] - o.z) - Math.hypot(v[0] - o.x, v[1] - o.z))[0] || null; }
    /** once round her room */
    async round() { const L = this.list(), o = this.p.obj.position; this.all = L.map(q => q.id); for (;;) { const q = L.filter(q => !q.nodded).sort((a, b) => Math.hypot(a.p.x - o.x, a.p.z - o.z) - Math.hypot(b.p.x - o.x, b.p.z - o.z))[0]; if (!q) break; const b = this.next(q); if (b) await this.goes(...b, L, () => q.nodded); if (!q.nodded) { q.nodded = true; void this.nods(q); await this.wait(0.3); } } }
    /** the way from a to b on a grid, past whatever stands there and past Lulu */
    path(a, b) {
        const B = this.flat.bounds, G = 0.12, nx = Math.ceil((B.x1 - B.x0) / G) + 1, z0 = -2.62, nz = Math.ceil((B.z1 - z0) / G) + 1, r = 0.22, L = this.floor.list.filter(q => !q.off), M = this.life.p, hit = (x, z) => L.some(q => Math.abs((x - q.x) * q.c - (z - q.z) * q.s) < q.hx + r && Math.abs((x - q.x) * q.s + (z - q.z) * q.c) < q.hz + r) || Math.hypot(x - M.x, z - M.z) < 0.42, at = i => [B.x0 + i % nx * G, z0 + (i / nx | 0) * G], of = (x, z) => cl(Math.round((x - B.x0) / G), 0, nx - 1) + nx * cl(Math.round((z - z0) / G), 0, nz - 1), N = nx * nz, cost = new Float32Array(N), D = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N); for (let i = 0; i < N; i++) cost[i] = hit(...at(i)) ? 40 : 1;
        if (cost[of(...b)] > 1) { let m = 1e9, k = b; for (let i = 0; i < N; i++) if (cost[i] < 40) { const c = at(i), d = Math.hypot(c[0] - b[0], c[1] - b[1]); if (d < m) { m = d; k = c; } } b = k; }
        const s = of(...a), e = of(...b), open = [s]; D[s] = 0; while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (D[open[i]] < D[open[k]]) k = i; const c = open.splice(k, 1)[0]; if (c === e) break; if (shut[c]) continue; shut[c] = 1; const cx = c % nx, cz = c / nx | 0; for (let u = -1; u < 2; u++) for (let t = -1; t < 2; t++) { const x = cx + u, z = cz + t; if (!u && !t || x < 0 || z < 0 || x >= nx || z >= nz) continue; const n = z * nx + x, d = D[c] + Math.hypot(u, t) * cost[n]; if (d < D[n] - 1e-6) { D[n] = d; from[n] = c; open.push(n); } } }
        const W = [b]; for (let c = from[e]; c >= 0 && c !== s; c = from[c]) W.unshift(at(c)); const free = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.06); for (let i = 1; i < n; i++) if (cost[of(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n))] > 1) return false; return true; }, out = []; let p = a, i = 0; while (i < W.length) { let k = W.length - 1; while (k > i && !free(p, W[k])) k--; out.push(W[k]); p = W[k]; i = k + 1; } return out;
    }
    /** she walks there with her hands behind her back. each: what she passes, and one nod for it as soon as she's level with it (she doesn't stop for that) */
    async goes(x, z, L = [], enough = null) {
        const p = this.p, o = p.obj.position, W = this.path([o.x, o.z], [x, z]); if (this.pose !== "stroll") p.pose(this.pose = "stroll", 0.35); await this.Z.when(dt => { dt = dt || 0; const q = W[0]; if (!q || enough && enough()) return true; const dx = q[0] - o.x, dz = q[1] - o.z, d = Math.hypot(dx, dz), s = T.walk * dt * (this.nod ? 0.55 : 1); if (d <= s + 0.01) { W.shift(); return !W.length; } p.face(q[0], q[1], dt, 8); o.x += dx / d * s; o.z += dz / d * s; this.walk = s / Math.max(dt, 1e-4); for (const T of L) if (!T.nodded && Math.hypot(T.p.x - o.x, T.p.z - o.z) < 1.25) { T.nodded = true; void this.nods(T); break; } return false; }, 14); this.walk = 0;
    }
    async nods(T) { const p = this.p; this.seen_ = (this.seen_ || []); while (this.nodding) await this.wait(0.05); this.nodding = true; this.seen_.push(T.id); p.look(T.g); await this.wait(0.40); await this.Z.over(0.42, k => { this.nod = 0.20 * Math.sin(k * PI); }); this.nod = 0; await this.wait(0.10); p.look(null); this.nodding = false; }
    turnTo(ry) { const o = this.p.obj; return this.Z.when(dt => { const d = wrap(ry - o.rotation.y); o.rotation.y += d * (1 - Math.exp(-(dt || 0) * 7)); return Math.abs(d) < 0.03; }, 1.6); }
    /** before the drawing, over her shoulder: she and it, next to one another */
    get before() { const D = this.pic.p, wide = innerWidth >= innerHeight, B = this.flat.bounds, tx = this.nz, tz = -this.nx, d = wide ? 2.35 : 2.60, s = wide ? 0.85 : 0.80, at = g => [D.x + this.nx * d + tx * s * g, D.z + this.nz * d + tz * s * g], inn = ([x, z]) => x > B.x0 && x < B.x1 && z < B.z1 + 0.6, g = this.g_ = inn(at(this.side)) ? this.side : -this.side, [x, z] = at(g); return [x, 1.58, z, D.x + this.nx * 0.40 - tx * 0.13 * g, 1.36, D.z + this.nz * 0.40 - tz * 0.13 * g, wide ? 34 : 42]; }
    /** from the wall, where it hangs: her face. (the lens is in the wall, and what's nearer than the wall's own paper isn't drawn) */
    get face() { const D = this.pic.p, wide = innerWidth >= innerHeight, b = 0.62; return [D.x - this.nx * b, 1.36, D.z - this.nz * b, D.x + this.nx, wide ? 1.22 : 1.14, D.z + this.nz, wide ? 32 : 44]; }
    script() {
        return async () => {
            const { p, L, pic: D } = this, head = f => f.B.head, to = [D.p.x + this.nx * T.off, D.p.z + this.nz * T.off]; if (this.o.from === "picture") { this.open_.visible = p.obj.visible = this.plant.visible = true; this.flat.door.visible = false; this.pass = 1; this.has = "lulu"; p.obj.position.set(to[0], 0.004, to[1]); } else { await this.wait(0.7); noise(0.06, 0.12, 900); tone(196, 0.07, "triangle", 0.10, 150); this.open_.visible = true; this.flat.door.visible = false; p.obj.visible = this.plant.visible = true; L.look(head(p)); p.look(head(L)); this.life.mood = "smile"; await this.wait(0.9);
            await this.say("yoursfirst"); await this.wait(0.2); await this.Z.over(0.55, k => { this.pass = soft(k); }); this.has = "lulu"; await this.wait(0.35); p.look(null);
            await this.round(); await this.goes(...to); }
            await this.turnTo(Math.atan2(-this.nx, -this.nz)); p.pose(this.pose = "behind", 0.35); p.look(D.g); this.corner(this.before); this.was = this.mid; await this.wait(0.9);
            // as crooked as it hangs
            await this.Z.over(1.1, k => { this.lean = soft(k); }); this.leant = true; await this.wait(0.7); this.wall_ = true; this.corner(this.face); await this.wait(0.8);
            // her hand goes up, stays in the air, and goes down again
            const c = v.set(D.box.max.x, 0, 0).applyEuler(D.g.rotation).add(D.p).clone(), h = p.hand = { x: c.x + this.nx * 0.10, y: c.y - 0.06, z: c.z + this.nz * 0.10, w: 0, left: false }; p.pose("sides", 0.4); await this.Z.over(0.8, k => { h.w = 0.82 * soft(k); }); this.up_ = true; await this.wait(T.hand); await this.Z.over(0.7, k => { h.w = 0.82 * (1 - soft(k)); }); p.hand = null;
            // the narrow pocket, where a pen would go. It's flat
            const P = p.hand = { x: 0, y: 0, z: 0, w: 0, left: false, pocket: true }; void this.Z.over(0.45, k => { P.w = soft(k); }); await this.wait(0.55); for (let i = 0; i < 2; i++) { noise(0.04, 0.05, 420); await this.Z.over(0.24, k => { P.pat = Math.sin(k * PI); }); } await this.wait(0.35); void this.Z.over(0.45, k => { P.w = 1 - soft(k); }).then(() => { p.hand = null; }); L.look(this.plant);
            const n = Math.abs(this.deg); await this.say(n < T.straight ? "itsstraight" : n > T.crooked ? "isthatonpurpose" : "fourdegrees"); p.pose("stand", 0.4); this.wall_ = false; this.corner(null); await this.Z.over(0.7, k => { this.lean = 1 - soft(k); }); await this.wait(1.4); this.ends();
        };
    }
    every(dt) {
        const { p, L, plant } = this; if (!p) return; const q = p.hand; if (q && q.pocket) { p.obj.localToWorld(v.set(0.085, 0.965, 0.165 + 0.02 * (1 - (q.pat || 0)))); q.x = v.x; q.y = v.y; q.z = v.z; }
        if (innerWidth < innerHeight && !this.near_ && this.has === "lulu") { const g = this.half(1.0, p.obj.position.z) * 0.45, x = p.obj.position.x, to = cl(this.mid, x - g, x + g); this.mid += (to - this.mid) * (1 - Math.exp(-dt * 3)); this.still.stop(this.mid); }          // (upright the picture goes along with her, as it does with Lulu)
        { const c = this.set.camera, near = this.wall_ ? 0.66 : 0.1; if (c.near !== near) { c.near = near; c.updateProjectionMatrix(); } this.pic.g.visible = !this.wall_; }
        // the plant: under Platz's left arm, then in both of Lulu's hands
        p.obj.updateMatrixWorld(true); L.obj.updateMatrixWorld(true); p.obj.localToWorld(v.set(0.225, 0.64, 0.06)); L.obj.localToWorld(w.set(0, 0.86, 0.30)); const k = this.pass; plant.position.lerpVectors(v, w, k); plant.position.y += 0.05 * Math.sin(k * PI); if (k > 0) for (const g of [1, -1]) { v.set(0.085 * g, 0.88, 0.30); L.obj.localToWorld(v); L.hand = { x: v.x, y: v.y, z: v.z, w: soft(k * 1.4), left: g > 0 }; L.reachOut(); } if (this.has === "platz" && !q) { v.set(0.225, 0.70, 0.17); p.obj.localToWorld(v); p.hand = { x: v.x, y: v.y, z: v.z, w: 1 - k, left: true, carries: true }; } else if (q && q.carries && this.has !== "platz") p.hand = null; else if (q && q.carries) { v.set(0.225, 0.70, 0.17); p.obj.localToWorld(v); q.x = v.x; q.y = v.y; q.z = v.z; q.w = 1 - k; }
        p.update(dt, { walk: this.walk, talk: talk.speaking() === "platz" });
    }
    away() { if (this.p) { this.p.obj.removeFromParent(); if (this.p.own) this.p.own.dispose(); } }
}
