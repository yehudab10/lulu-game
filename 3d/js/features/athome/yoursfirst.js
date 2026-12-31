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
const BACK = 1.10, RAD = PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), v = new V3(), w = new V3();
/** walk: m/s · off, beside: how far she stands from the wall, and beside the drawing's middle · nods: at most so many, and the round takes at most so many seconds · straight, crooked: from here on she says something else (degrees) · hand: how long it stays in the air · quiet: before she says it */
const UP = new V3(0, 1, 0), QH = new THREE.Quaternion();
export const T = { walk: 1.3, off: 0.85, beside: 0.18, nods: 5, round: 14, straight: 1.5, crooked: 14, hand: 1.7, quiet: 2.0 };
/** nobody has one of these in her living room. It gets the longest nod */
const SILLY = ["tub", "bean", "boat", "popcorn", "fish", "barber", "disco"];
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
        // (the still picture never sees a ceiling; the one from behind does)
        { const B = this.flat.bounds, m = this.lid_ = new THREE.Mesh(own(new THREE.PlaneGeometry(B.x1 - B.x0 + 2, 6.4).rotateX(PI / 2)), own(new THREE.MeshBasicMaterial({ color: "#A79C89" }))); m.position.set((B.x0 + B.x1) / 2, 2.68, 0); m.visible = false; set.add(m); }
        // the drawing: where it is, which way it looks, how crooked
        const D = this.pic = this.get("myroom"), a = D.ry; this.nx = Math.sin(a); this.nz = Math.cos(a); this.tilt = D.tilt; this.deg = Math.round(D.tilt / RAD * 10) / 10;
        const near = this.flat.stops.reduce((b, c) => (Math.abs(c - X) < Math.abs(b - X) ? c : b)), side = this.side = near >= X ? 1 : -1;
        // Lulu beside her own door, on the side where the room isn't
        S.p.x = X - side * 0.70; S.p.z = -2.05; if (S.full(S.p.x, S.p.z, {})) { S.p.x = X + side * 0.78; S.p.z = -1.75; } S.h = Math.atan2(X - S.p.x, -2.5 - S.p.z); S.mood = "calm"; S.phase = "still"; this.at0 = wide ? near : lerp(X, near, 0.4); this.middle(this.at0, false);
        const p = this.p = platz(); p.coat(0); set.add(p.obj); p.obj.position.set(X, 0.004, -2.62); p.obj.visible = false; p.pose("stand", 0); p.feel("level"); p.bend = Z => { const k = this.lean || 0, t = -this.tilt * k; Z.head[2] += t + (this.off_ || 0) * k; Z.head[0] += this.nod || 0; };
        this.plant = new THREE.Group(); this.plant.add(thing("plant")); this.plant.visible = false; set.add(this.plant); p.def.poses.yfBehind = { ...p.def.poses.behind, L: { h: [0.055, 0.905, -0.170], e: [2, -0.35, 0.25], f: [-0.9, -0.2, -0.1], p: [0.1, 0, 1], g: 0.45 }, R: { h: [-0.050, 0.890, -0.185], e: [-2, -0.35, 0.25], f: [0.9, -0.2, -0.1], p: [-0.1, 0, 1], g: 0.45 } }; this.has = "platz"; this.pass = 0; this.walk = 0; this.pots_ = null;
    }
    /** what she'll nod at: everything in that room, the big things first when there's a lot of it. She goes to the nearest one, and from there to the nearest one again */
    list() { const r = this.flat.stops.reduce((b, c) => (Math.abs(c - this.pic.p.x) < Math.abs(b - this.pic.p.x) ? c : b)); return this.things.filter(q => q !== this.pic && !q.roll && !q.off && Math.abs(q.p.x - r) < 3.1).sort((a, b) => SILLY.includes(b.id) - SILLY.includes(a.id) || !!b.body - !!a.body || !!a.flat - !!b.flat || b.heavy - a.heavy).slice(0, T.nods); }
    /** how far she is from its edge */
    far(q) { const o = this.p.obj.position, x = o.x - q.p.x, z = o.z - q.p.z, b = q.body; return b ? Math.hypot(Math.max(0, Math.abs(x * b.c - z * b.s) - b.hx), Math.max(0, Math.abs(x * b.s + z * b.c) - b.hz)) : Math.hypot(x, z); }
    /** a free spot next to it, the nearest to her */
    next(q) { const o = this.p.obj.position, B = this.flat.bounds, m = 0.36, b = q.body, hx = b ? b.hx : 0.1, hz = b ? b.hz : 0.1, a = q.wall ? q.ry : b ? b.a : 0, C = q.wall || q.hang ? [[0, 0.55]] : q.flat ? [[hx + 0.1, 0], [-hx - 0.1, 0], [0, hz + 0.1], [0, -hz - 0.1]] : [[hx + m, 0], [-hx - m, 0], [0, hz + m], [0, -hz - m]], L = this.floor.list; return C.map(([u, v]) => [q.p.x + u * Math.cos(a) + v * Math.sin(a), q.p.z - u * Math.sin(a) + v * Math.cos(a)]).filter(([x, z]) => x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1 && !L.some(t => Math.abs((x - t.x) * t.c - (z - t.z) * t.s) < t.hx + 0.2 && Math.abs((x - t.x) * t.s + (z - t.z) * t.c) < t.hz + 0.2)).sort((u, v) => Math.hypot(u[0] - o.x, u[1] - o.z) - Math.hypot(v[0] - o.x, v[1] - o.z))[0] || null; }
    /** once round her room; if it gets late she leaves the rest out */
    async round() { const L = this.list(), t0 = this.t; this.all = L.map(q => q.id); for (;;) { const q = L.filter(q => !q.nodded).sort((a, b) => this.far(a) - this.far(b))[0], left = T.round - 2 - (this.t - t0); if (!q || left < 1.2) break; const b = this.next(q); if (b) await this.goes(...b, L, () => q.nodded || this.t - t0 > T.round - 2); if (!q.nodded && this.far(q) < 1.2) { q.nodded = true; void this.nods(q); await this.wait(0.3); } else if (!q.nodded) q.nodded = true; await this.when(() => !this.nodding, 3); } }
    /** the way from a to b on a grid, past whatever stands there and past Lulu */
    path(a, b) {
        const B = this.flat.bounds, G = 0.12, nx = Math.ceil((B.x1 - B.x0) / G) + 1, z0 = -2.62, nz = Math.ceil((B.z1 - z0) / G) + 1, r = 0.22, L = this.floor.list.filter(q => !q.off), M = this.life.p, hit = (x, z) => L.some(q => Math.abs((x - q.x) * q.c - (z - q.z) * q.s) < q.hx + r && Math.abs((x - q.x) * q.s + (z - q.z) * q.c) < q.hz + r) || Math.hypot(x - M.x, z - M.z) < 0.42, at = i => [B.x0 + i % nx * G, z0 + (i / nx | 0) * G], of = (x, z) => cl(Math.round((x - B.x0) / G), 0, nx - 1) + nx * cl(Math.round((z - z0) / G), 0, nz - 1), N = nx * nz, cost = new Float32Array(N), D = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), shut = new Uint8Array(N); for (let i = 0; i < N; i++) cost[i] = hit(...at(i)) ? 40 : 1;
        if (cost[of(...b)] > 1) { let m = 1e9, k = b; for (let i = 0; i < N; i++) if (cost[i] < 40) { const c = at(i), d = Math.hypot(c[0] - b[0], c[1] - b[1]); if (d < m) { m = d; k = c; } } b = k; }
        const s = of(...a), e = of(...b), open = [s]; D[s] = 0; while (open.length) { let k = 0; for (let i = 1; i < open.length; i++) if (D[open[i]] < D[open[k]]) k = i; const c = open.splice(k, 1)[0]; if (c === e) break; if (shut[c]) continue; shut[c] = 1; const cx = c % nx, cz = c / nx | 0; for (let u = -1; u < 2; u++) for (let t = -1; t < 2; t++) { const x = cx + u, z = cz + t; if (!u && !t || x < 0 || z < 0 || x >= nx || z >= nz) continue; const n = z * nx + x, d = D[c] + Math.hypot(u, t) * cost[n]; if (d < D[n] - 1e-6) { D[n] = d; from[n] = c; open.push(n); } } }
        const W = [b]; for (let c = from[e]; c >= 0 && c !== s; c = from[c]) W.unshift(at(c)); const free = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.06); for (let i = 1; i < n; i++) if (cost[of(lerp(p[0], q[0], i / n), lerp(p[1], q[1], i / n))] > 1) return false; return true; }, out = []; let p = a, i = 0; while (i < W.length) { let k = W.length - 1; while (k > i && !free(p, W[k])) k--; out.push(W[k]); p = W[k]; i = k + 1; } return out;
    }
    /** she walks there with her hands behind her back. each: what she passes, and one nod for it as soon as she's level with it (she doesn't stop for that) */
    async goes(x, z, L = [], enough = null) {
        const p = this.p, o = p.obj.position, W = this.path([o.x, o.z], [x, z]); if (this.pose !== "stroll") p.pose(this.pose = "stroll", 0.35); await this.Z.when(dt => { dt = dt || 0; const q = W[0]; if (!q || enough && enough()) return true; const dx = q[0] - o.x, dz = q[1] - o.z, d = Math.hypot(dx, dz), s = T.walk * dt * (this.nodding === 2 ? 0 : this.nod ? 0.55 : 1); if (d <= s + 0.01 && this.nodding !== 2) { W.shift(); return !W.length; } p.face(q[0], q[1], dt, 8); o.x += dx / d * s; o.z += dz / d * s; this.walk = s / Math.max(dt, 1e-4); for (const T of L) if (!T.nodded && this.far(T) < (T.body ? 0.62 : 1.1)) { T.nodded = true; void this.nods(T); break; } return false; }, 14); this.walk = 0;
    }
    /** one nod; she doesn't stop for it. For something silly she does */
    async nods(q) { const p = this.p, silly = SILLY.includes(q.id); (this.seen_ || (this.seen_ = [])).push(q.id); while (this.nodding) await this.wait(0.05); this.nodding = silly ? 2 : 1; this.what_ = q; p.look(q.g); if (silly) { this.pose = "behind"; p.pose("behind", 0.3); } await this.wait(silly ? 0.9 : 0.35); await this.Z.over(silly ? 1.15 : 0.42, k => { this.nod = (silly ? 0.30 : 0.20) * Math.sin(k * PI); }); this.nod = 0; await this.wait(silly ? 0.25 : 0.08); p.look(null); if (silly) { this.pose = "stroll"; p.pose("stroll", 0.3); } this.nodding = 0; }
    turnTo(ry) { const o = this.p.obj; return this.Z.when(dt => { const d = wrap(ry - o.rotation.y); o.rotation.y += d * (1 - Math.exp(-(dt || 0) * 7)); return Math.abs(d) < 0.03; }, 1.6); }
    /** on which side of the drawing the lens stands (she stands on the other): where nothing tall is in the way */
    get g() { if (this.g_) return this.g_; const D = this.pic.p, B = this.flat.bounds, tx = this.nz, tz = -this.nx, cost = g => { const x = D.x + this.nx * 3 + tx * 1.05 * g, z = D.z + this.nz * 3 + tz * 1.05 * g, sx = D.x + this.nx * T.off - tx * T.beside * g, sz = D.z + this.nz * T.off - tz * T.beside * g; let c = x > B.x0 - 0.1 && x < B.x1 + 0.1 && z < B.z1 + 1.2 ? 0 : 5; if (this.life.full(sx, sz, {})) c += 3; for (const q of this.things) if (q.body && q.box.max.y > 1.2) for (let k = 0; k <= 1; k += 0.1) if (Math.hypot(lerp(x, D.x, k) - q.p.x, lerp(z, D.z, k) - q.p.z) < 0.34) { c += 2; break; } const l = this.life.p; for (let k = 0; k < 0.8; k += 0.1) if (Math.hypot(lerp(x, D.x, k) - l.x, lerp(z, D.z, k) - l.z) < 0.35) { c += 2; break; } return c; }, s = this.side; return this.g_ = cost(s) <= cost(-s) ? s : -s; }
    /** where she stands before it */
    get spot() { const D = this.pic.p, b = -T.beside * this.g; return [D.x + this.nx * T.off + this.nz * b, D.z + this.nz * T.off - this.nx * b]; }
    /** from behind: all of the drawing, and she next to it */
    get before() { const D = this.pic.p, wide = innerWidth >= innerHeight, tx = this.nz * this.g, tz = -this.nx * this.g, d = wide ? 2.6 : 3.0, s = 1.05, a = wide ? -0.26 : -0.30; return [D.x + this.nx * d + tx * s, 1.58, D.z + this.nz * d + tz * s, D.x + tx * a, 1.40, D.z + tz * a, wide ? 32 : 50]; }
    /** from the wall, where it hangs: her face. (the lens is behind the wall, and what's nearer than the wall's own paper isn't drawn) */
    /** where she looks: the drawing, but with a high one only as far up as her hair still closes over her forehead */
    get eyes() { const q = this.pic.g.getWorldPosition(new V3()); q.y = Math.min(q.y, 1.62); return q; }
    get face() { const [x, z] = this.spot, wide = innerWidth >= innerHeight, b = T.off + BACK; return [x - this.nx * b, 1.36, z - this.nz * b, x + this.nx * 0.3, wide ? 1.20 : 1.16, z + this.nz * 0.3, wide ? 28 : 40]; }
    /** Lulu, with the plant, and nothing to say */
    get lulus() { const o = this.L.obj, a = o.rotation.y, wide = innerWidth >= innerHeight, u = wide ? 0.55 : 0.35, d = 1.75, p = o.position; return [p.x + Math.sin(a) * d + Math.cos(a) * u, 1.36, p.z + Math.cos(a) * d - Math.sin(a) * u, p.x, 1.10, p.z, wide ? 34 : 46]; }
    script() {
        return async () => {
            const { p, L, pic: D } = this, head = f => f.B.head, to = this.spot, at = (x, y, z) => p.obj.localToWorld(new V3(x, y, z)); if (this.o.from === "picture") { this.opens(); this.pass = 1; this.has = "lulu"; p.obj.position.set(to[0], 0.004, to[1]); } else {
                await this.wait(0.7); this.opens(); L.look(head(p)); p.look(head(L)); this.life.mood = "smile"; await this.wait(0.8); await this.say("yoursfirst"); await this.wait(0.1); await this.Z.over(0.55, k => { this.pass = soft(k); }); this.has = "lulu"; await this.wait(0.3); p.look(null); const t0 = this.t; await this.round(); await this.goes(...to); this.took_ = this.t - t0;
            }
            this.life.h = Math.atan2(to[0] - this.life.p.x, to[1] - this.life.p.z); await this.turnTo(Math.atan2(-this.nx, -this.nz)); p.pose(this.pose = "yfBehind", 0.35); p.look(this.eyes); this.corner(this.before); await this.wait(1.3);
            // as crooked as it hangs. Then from there
            await this.Z.over(1.1, k => { this.lean = soft(k); }); this.leant = true; await this.wait(0.6); this.wall_ = true; this.corner(this.face); await this.wait(0.7);
            // her hand goes up, stays in the air, and goes down again
            const c = at(-0.235, 1.215, 0.40), h = p.hand = { x: c.x, y: c.y, z: c.z, w: 0, left: false }; p.feel("aim"); await this.Z.over(0.8, k => { h.w = soft(k); }); this.up_ = true; await this.wait(T.hand); p.feel("level"); await this.Z.over(0.6, k => { h.w = 1 - soft(k); }); p.hand = null;
            // the narrow pocket, where a pen would go. Twice, slowly. It's flat
            const P = p.hand = { x: 0, y: 0, z: 0, w: 0, left: false, pocket: true, pat: 0 }; p.look(at(0.085, 0.80, 0.42)); await this.Z.over(0.5, k => { P.w = soft(k); }); for (let i = 0; i < 2; i++) { await this.Z.over(0.55, k => { P.pat = Math.sin(k * PI); if (k > 0.5 && !P["n" + i]) { P["n" + i] = true; noise(0.05, 0.07, 420); } }); await this.wait(0.12); } this.patted = true; await this.wait(0.5); void this.Z.over(0.6, k => { P.w = 1 - soft(k); }).then(() => { if (p.hand === P) p.hand = null; });
            // nobody says anything. Lulu has never seen such an interesting plant
            this.wall_ = false; L.look(head(p)); this.corner(this.hers_ = this.lulus); await this.wait(T.quiet * 0.35); L.look(this.plant); this.life.mood = "ashamed"; await this.wait(T.quiet * 0.65);
            p.look(this.eyes); this.wall_ = true; this.corner(this.face); await this.wait(0.35); const n = Math.abs(this.deg); await this.say(n < T.straight ? "itsstraight" : n > T.crooked ? "isthatonpurpose" : "fourdegrees"); await this.wait(0.5);
            // and out into the hall: what's across it is next
            this.wall_ = false; this.corner(null); L.look(null); this.life.mood = "calm"; void this.Z.over(0.6, k => { this.lean = 1 - soft(k); }); p.look(null); this.away_ = true; const X = this.X; await this.goes(X, -2.45); this.left_ = true; await this.wait(0.25); this.ends();
        };
    }
    /** Exactly as many degrees, as one sees it from the front: how she turns and nods while she looks at it adds a little of its own, and that's taken off again */
    trues(dt) { const q = this.p.B.head.getWorldQuaternion(QH), h = UP.clone().applyQuaternion(q), e = -this.tilt - Math.atan2(h.x * this.nz - h.z * this.nx, h.y); this.off_ = cl((this.off_ || 0) + e * (1 - Math.exp(-dt * 6)), -0.12, 0.12); }
    /** her own door, and who's standing there */
    opens() { noise(0.06, 0.12, 900); tone(196, 0.07, "triangle", 0.10, 150); this.opened_ = true; this.flat.door.visible = false; this.plant.visible = true; }
    every(dt) {
        const { p, L, plant } = this; if (!p) return; const q = p.hand; if (q && q.pocket) { p.obj.localToWorld(v.set(0.095, 0.985, 0.150 + 0.045 * (1 - q.pat))); q.x = v.x; q.y = v.y; q.z = v.z; }
        if (innerWidth < innerHeight && !this.near_ && this.has === "lulu") { const g = this.half(1.0, p.obj.position.z) * 0.45, x = p.obj.position.x, two = this.nodding === 2 ? (x + this.what_.p.x) / 2 : this.mid, m = this.nodding === 2 ? g * 1.6 : g, to = cl(two, x - m, x + m); this.mid += (to - this.mid) * (1 - Math.exp(-dt * 3)); this.still.stop(this.mid); }          // (upright the picture goes along with her, as it does with Lulu; and when she stops before something silly, that's in it, too)
        { const c = this.set.camera, near = this.wall_ ? BACK + 0.05 : 0.1; if (c.near !== near) { c.near = near; c.updateProjectionMatrix(); } this.pic.g.visible = !this.wall_; this.lid_.visible = !!this.near_; this.open_.visible = this.opened_ && !this.wall_; p.obj.visible = this.opened_ && (!this.near_ || this.near_ !== this.hers_); }
        // the plant: under Platz's left arm, then in both of Lulu's hands
        p.obj.updateMatrixWorld(true); L.obj.updateMatrixWorld(true); p.obj.localToWorld(v.set(0.225, 0.64, 0.06)); L.obj.localToWorld(w.set(0, 0.86, 0.30)); const k = this.pass; plant.position.lerpVectors(v, w, k); plant.position.y += 0.05 * Math.sin(k * PI); if (k > 0) for (const g of [1, -1]) { v.set(0.085 * g, 0.88, 0.30); L.obj.localToWorld(v); L.hand = { x: v.x, y: v.y, z: v.z, w: soft(k * 1.4), left: g > 0 }; L.reachOut(); } if (this.has === "platz" && !q) { v.set(0.225, 0.70, 0.17); p.obj.localToWorld(v); p.hand = { x: v.x, y: v.y, z: v.z, w: 1 - k, left: true, carries: true }; } else if (q && q.carries && this.has !== "platz") p.hand = null; else if (q && q.carries) { v.set(0.225, 0.70, 0.17); p.obj.localToWorld(v); q.x = v.x; q.y = v.y; q.z = v.z; q.w = 1 - k; }
        p.update(dt, { walk: this.walk, talk: talk.speaking() === "platz" }); if (this.lean === 1 && !(p.hand && p.hand.pocket)) this.trues(dt);
    }
    away() { if (this.p) { this.p.obj.removeFromParent(); if (this.p.own) this.p.own.dispose(); } }
}
