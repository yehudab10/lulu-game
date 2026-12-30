// features/fivemin/ringline.js — WHO DANCES WHERE (chapter 3.8). The line behind her: everybody stands where she was a moment ago (ringway.js › Thread), the first few are people with faces (people.js), all the others come out of one crowd (ringfolk.js).
// Along the way they hold their hands out. Whoever's hand she passes close enough to is in it, right behind the first few, and everybody behind her makes room; whoever she's too far from stays and claps. Nobody counts.
// Also here: who only looks on (at the kerb across, in the windows over the stores), and the ripple that runs back through all of them.
import * as THREE from "three";
import * as FOLK from "./people.js";
import { wx, wz } from "../town/plan.js";
import { ROOF, STREET, M, cl, lerp, ease } from "./ringway.js";
const V3 = THREE.Vector3, PI = Math.PI, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), rnd = i => { const q = Math.sin(i * 53.7 + 11.3) * 43758.5453; return q - Math.floor(q); };
/** Who holds a hand out: from x to x, on which z, how high, how many (of 400), rows deep. auto: they come by themselves (a roof is wide). after: only from there on, in metres of the way. */
export const GROUPS = [
    { id: "door", x0: 117, x1: 101, z: -47.6, n: 15, rows: 1 }, { id: "shops", x0: 87, x1: 66, z: -62.4, n: 26, rows: 2 }, { id: "tracks", x0: 57, x1: 34, z: -47.6, n: 36, rows: 2 }, { id: "row", x0: 26, x1: 6, z: -62.4, n: 30, rows: 2 }, { id: "side", x0: -4, x1: -30, z: -47.6, n: 44, rows: 2 }, { id: "stoops", x0: -36, x1: -54, z: -62.4, n: 30, rows: 2 },
    { id: "ramp", x0: -61, x1: -72, z: -47.6, n: 22, rows: 2 }, { id: "roof", x0: -103, x1: -146, z: -79.4, y: ROOF, n: 50, rows: 1, auto: true }, { id: "roofedge", x0: -101, x1: -122, z: -68.8, y: ROOF, n: 24, rows: 1, auto: true }, { id: "roof2", x0: -182, x1: -219, z: -79.4, y: ROOF, n: 41, rows: 1, auto: true }, { id: "roof2edge", x0: -214, x1: -186, z: -68.8, y: ROOF, n: 24, rows: 1, auto: true },
    { id: "corner", x0: -217.5, x1: -199, z: -62.4, n: 16, rows: 2, after: M.lamp + 12 }, { id: "wash", x0: -187.9, x1: -187.9, z: -70.5, dz: -2.2, n: 4, rows: 1, face: PI / 2, after: M.back }, { id: "bus", x0: 13.5, x1: 26.5, z: -55.1, n: 18, rows: 1, face: PI, after: M.cut },
    { id: "mall", x0: -242.75, x1: -242.75, z: 27, dz: 1.25, n: 9, rows: 1, face: PI / 2, after: M.corner, mall: true }, { id: "mall2", x0: -238.3, x1: -238.3, z: 57, dz: 1.25, n: 9, rows: 1, face: -PI / 2, after: M.corner, mall: true },          // (out of the houses on the Parkway, once the whole wedding is coming up it; never before)
];
export const COUNT = GROUPS.reduce((s, g) => s + g.n, 0);
/** The windows over the stores: the middle of each house front; three windows each. */
const NORTH = [104.2, 67.2, 23.2, -15.1, -25.9, -36, -46, -56, -205.8, -196], SOUTH = [123.3, 113.2, 103.2, 67.2, 23.2, -14, -25.1, -35.2, -46, -56.1, -185, -195.1];
/** The first few, from the front, and how tall they are. */
const FIRST = [["knee", 0, 0.98], ["bride", 0, 1.02], ["guest", 3], ["guest", 6], ["cousin", 0], ["guest", 9], ["aunt", 0, 1.05], ["guest", 1]];
export const need = () => FOLK.ready("bride", "aunt", "knee", "guest", "gent");

export class Line {
    /** women: the crowd; root: the town's metres; part: how much of everybody (a weak machine: half); first: how many are there at the door */
    constructor({ women, root, part = 1, gap = 0.7, first = 20, faces = 8, wave = 32, mirel = false }) {
        Object.assign(this, { women, root, part, gap, wave, waves: [], asked: [], t: 0, lit: 0, windows: [] }); this.me = { x: 0, y: 0, z: 0, h: 0, hop: 0, up: 0, on: 1 }; let k = 0; this.all = [];
        const one = (o = {}) => { const d = { k: k++, q: 0, on: 0, x: 0, y: 0, z: 0, h: 0, hop: 0, up: 0, v: 0, t: 9, ...o }; this.all.push(d); return d; };
        this.order = Array.from({ length: Math.max(faces + 2, Math.round(first * part)) }, (_, i) => one({ q: i, in: true })); this.start = this.order.slice();
        (mirel ? [["mirel", 0, 1], ...FIRST.slice(0, faces - 1)] : FIRST.slice(0, faces)).forEach(([who, i, size], j) => { const f = who === "guest" ? FOLK.guest(i) : FOLK[who](); if (who !== "guest" && who !== "cousin") f.obj.scale.setScalar(size); if (j > 2) f.every = 2; f.feel("laugh"); f.pose("chain", 0); root.add(f.obj); this.order[j].folk = f; this.order[j].name = who; }); this.faces = faces;
        this.groups = GROUPS.map((G, g) => { const n = Math.max(2, Math.round(G.n * part)), list = [], y = G.y || STREET, out = G.z > -55 ? 1 : -1; for (let i = 0; i < n; i++) { const r = i % G.rows, u = (Math.floor(i / G.rows) + 0.5 + (r ? 0.5 : 0)) / Math.ceil(n / G.rows); list.push(one({ g, spot: { x: lerp(G.x0, G.x1, cl(u)) + (G.dz ? 0 : (rnd(i + g * 60) - 0.5) * 0.35), y, z: G.z + (G.dz ? G.dz * i : G.y ? 0 : out * (r * 0.95 + rnd(i * 3 + g) * 0.25)), h: G.face ?? ((G.y ? G.z < -74 : G.z < -55) ? 0 : PI), row: r }, behind: r ? list[i - 1] : null })); } return { ...G, list, far: G.y != null }; });
        for (const [z, list, h] of [[-67.32, NORTH, 0], [-42.68, SOUTH, PI]]) for (const x of list) for (const e of [-3.1, 0, 3.1]) if (rnd(x * 1.3 + e) < 0.55 * part + 0.1) this.windows.push({ k: k++, x: x + e + (rnd(x + e * 2) - 0.5) * 0.3, y: 4.16, z, h });
        this.hands = this.all.map(() => new V3()); this.n = k; this.delays = Array.from({ length: k + 60 }, (_, i) => (Math.sqrt(wave * wave + 48 * i) - wave) / 24);
    }
    static size(part) { return Math.ceil((COUNT + 24 + 40) * part) + 34; }
    /** Everybody back to where they stand before she has come by; then: whoever is passed on the first s metres is in it. */
    reset(s, thread) { this.order = this.start.slice(); this.asked = []; for (const g of this.groups) { g.seen = false; for (const d of g.list) { d.in = d.asked = d.gone = false; d.met = null; } } this.order.forEach((d, i) => { d.q = i; d.t = 9; }); if (!thread) return; const p = {}; for (const g of this.groups) { if (g.after || g.y && s < M.roof) continue; for (const d of g.list) { let best = 1e9; for (let a = 0; a < thread.head; a += 1.5) { thread.at(a, p); best = Math.min(best, Math.hypot(p.x - d.spot.x, p.z - d.spot.z)); } if (best < (g.auto ? 13 : 4)) { d.in = d.gone = true; d.q = this.order.length; d.t = 9; this.order.push(d); } } } }
    /** Mirel, when she's along: out of the line (she pulls, or she's gone ahead), and back into it. */
    out(d) { const i = this.order.indexOf(d); if (i >= 0) { this.order.splice(i, 1); this.faces--; } }
    back(d) { if (this.order.includes(d)) return; d.q = 0; d.out = false; this.order.unshift(d); this.faces++; }
    get count() { return Math.round(this.order.length / this.part); }
    has(g, s) { return (!g.after || s >= g.after) && (!g.mall || !!this.gone); }
    /** Hands within reach of where she is now. Gives back whoever takes hers in this moment. s: metres of the way. */
    reach(p, s, far, auto = 2.2) {
        // (up there they come by themselves; every third one is a hand of its own, clapped in passing, as down in the street)
        let took = null; for (const g of this.groups) { if (!this.has(g, s) || Math.abs((g.y || STREET) - p.y) > 1 || p.x < Math.min(g.x0, g.x1) - 6 || p.x > Math.max(g.x0, g.x1) + 6) continue; for (const d of g.list) { if (d.in || d.asked || d.spot.row) continue; const dx = Math.abs(d.spot.x - p.x), q = Math.hypot(dx, d.spot.z - p.z); if (g.auto ? dx > auto : q > far) continue; this.ask(d); for (const e of g.list) if (e.behind === d) this.ask(e, 0.8); if (!g.auto || d.k % 3 === 0) took = d; if (!g.seen) { g.seen = true; this.news && this.news(g.id); } } } return took;
    }
    ask(d, late = 0) { d.asked = true; d.met = this.t; d.s = this.head + late; this.asked.push(d); }
    /** Whose hand is nearest, for hers to go there. */
    near(p, s, far = 3.4) { let b = null; for (const g of this.groups) if (this.has(g, s)) for (const d of g.list) { if (d.in || d.spot.row || g.auto && d.k % 3 || Math.abs(d.spot.y - p.y) > 1) continue; const q = Math.hypot(d.spot.x - p.x, d.spot.z - p.z); if (q < far && (d.met == null || this.t - d.met < 0.16)) { far = q; b = d; } } return b; }

    // ── the ripple ──
    /** on: on the beat, it runs to the very end. Off it: ten people, and it's gone. */
    ripple(on) { this.waves.push({ t: this.t, k: on ? 1 : 0.75, on }); if (this.waves.length > 6) this.waves.shift(); return on ? this.t + this.delays[Math.min(this.delays.length - 1, this.order.length)] : 0; }
    /** All of them at once. */
    all4(k = 1) { this.waves.push({ t: this.t, k, all: true }); }
    /** How high number i is just now (0: she herself), and how much her arms are up. */
    lift(i, out) { let y = 0, up = 0; for (const w of this.waves) { const a = this.t - w.t - (w.all ? 0 : this.delays[Math.min(this.delays.length - 1, Math.max(0, Math.floor(i)))]); if (a < 0 || a > 0.9) continue; const k = w.k * (w.on || w.all ? 1 : cl(1 - (i - 3) / 8)); if (a < 0.40) y = Math.max(y, k * 0.46 * Math.sin(PI * a / 0.40)); up = Math.max(up, k * (a < 0.12 ? a / 0.12 : 1 - (a - 0.12) / 0.78)); } out.hop = y; out.up = up; return out; }

    // ── a picture ──
    /** Where everybody is. thread, head: where she has been, and how far she has come; v: how fast. */
    step(dt, thread, me, v) {
        this.t += dt; const gap = this.gap, head = this.head = thread.head, O = this.order, R = Math.min(this.faces, O.length); Object.assign(this.me, me); this.waves = this.waves.filter(w => this.t - w.t < 14);
        while (this.asked.length && head - (R + 1) * gap - 0.12 >= this.asked[0].s) { const d = this.asked.shift(); d.in = true; d.q = R; d.t = 0; O.splice(R, 0, d); }
        const p = this._p || (this._p = {}); for (let i = 0; i < O.length; i++) {
            const d = O[i], was = d.q; if (d.q < i) d.q = Math.min(i, d.q + Math.min(0.9 * v / gap, Math.max(4.4, (i - d.q) * 1.1)) * dt); else d.q = Math.max(i, d.q - 2.5 * dt); d.v = Math.max(0.6, v - (dt ? (d.q - was) * gap / dt : 0)); const s = head - (d.q + 1) * gap - 0.12; d.s = s; this.lift(i + 1, d); d.t += dt; if (s < 0) { d.on = 0; d.out = true; continue; } d.out = false; thread.at(s, p);
            if (d.spot && d.t < 0.55) { const e = ease(d.t / 0.55), S0 = d.spot; if (Math.hypot(S0.x - p.x, S0.z - p.z) > 12) { d.t = 9; } else { d.x = lerp(S0.x, p.x, e); d.y = lerp(S0.y, p.y, e); d.z = lerp(S0.z, p.z, e); d.h = S0.h + wrap(p.h - S0.h) * Math.min(1, e * 1.8); d.on = e > 0.75 ? 1 : 0; continue; } } d.x = p.x; d.y = p.y; d.z = p.z; d.h = p.h; d.on = 1;
        }
    }
    /** Where hands meet: between one and the next, up and down with the beat, high when the ripple comes by. The faces: each holds on to both. */
    clasp(b, dt) {
        const O = this.order, H = this.hands; for (let i = 0; i < O.length; i++) { const q = O[i], f = i ? O[i - 1] : this.me; if (q.out) { q.link = false; continue; } q.link = q.on && f.on && !f.out && Math.hypot(f.x - q.x, f.z - q.z) < 1.35; if (q.link) H[i].set((q.x + f.x) / 2, (q.y + f.y) / 2 + 0.80 + 0.10 * Math.sin(b * PI + i * 0.5) + (q.hop + f.hop) * 0.5 + 0.62 * q.up, (q.z + f.z) / 2); }
        for (let i = 0; i < O.length; i++) { const d = O[i], f = d.folk; if (!f) continue; f.obj.visible = !d.out; if (d.out) continue; f.obj.position.set(d.x, d.y + d.hop * 0.8, d.z); f.obj.rotation.set(0, d.h, 0); const n = O[i + 1], pose = d.hop > 0.06 ? "hop" : "chain"; if (d.pose !== pose) f.pose(d.pose = pose, 0.12); f.hand = d.link ? this.point(H[i], f.hand, false) : null; f.hand2 = n && n.link ? this.point(H[i + 1], f.hand2, true) : null; f.update(dt, { walk: d.v, wind: d.v * 0.5 }); }
    }
    point(v, o, left) { o = o || {}; o.x = wx(v.x, v.z); o.y = v.y; o.z = wz(v.x, v.z); o.w = 1; o.left = left; return o; }
    draw(b, s, p) {
        const C = this.women, O = this.order, H = this.hands, lit = this.lit, n = O.length, o = _o; o.size = 1; o.tilt = 0; o.spin = 0; o.cut = 0;
        for (let i = 0; i < n; i++) {
            const q = O[i]; if (q.out || q.folk) continue; const nx = O[i + 1], c = Math.cos(q.h), sn = Math.sin(q.h); o.ph = b; o.v = q.v; o.twist = 0.62; o.hop = q.hop; o.glow = 0; o.turn = 0.34 * Math.sin(q.k * 2.4 + this.t * 0.55); o.ground = q.y; o.R = q.link ? H[i] : null; o.L = nx && nx.link ? H[i + 1] : null;
            if (lit > 0.01) { const g = cl(lit * 1.6 - i / n * 0.6); if (g > 0) { const sw = Math.sin(b * PI * 0.5 + i * 0.12) * 0.16, f = i ? O[i - 1] : this.me; _R.set(q.x - c * 0.20 + sw * c, q.y + lerp(0.8, 1.72, g) + q.hop, q.z + sn * 0.20 - sw * sn); if (o.R) _R.lerp(o.R, 1 - g); _L.set(f.x + (q.x - f.x) * 0.18, f.y + 0.98 + f.hop, f.z + (q.z - f.z) * 0.18); if (o.L) _L.lerp(o.L, 1 - g); if (q.link) o.L = _L; o.R = _R; o.glow = g; o.twist = lerp(0.62, -0.35, g); } }
            else { const u = Math.sin(b * PI) * 0.1; if (!o.L && q.on) { _L.set(q.x - sn * 0.25 + c * 0.18, q.y + 1.45 + u + q.hop, q.z - c * 0.25 - sn * 0.18); o.L = _L; } if (!o.R && q.on) { _R.set(q.x + sn * 0.3 - c * 0.12, q.y + 1.2 + u + q.hop, q.z + c * 0.3 + sn * 0.12); o.R = _R; } }
            C.put(q.k, q.x, q.y, q.z, q.h, o);
        }
        // whoever still waits: claps, steps from foot to foot, holds a hand out when she comes
        for (const g of this.groups) if (this.has(g, s)) for (const d of g.list) if (!d.in) this.waits(d, b, p, lit);
        for (const w of this.windows) { this.lift(Math.abs(w.x - p.x) * 1.2, _u); const wv = Math.sin(b * PI + w.k) * 0.12; o.ph = b * 0.5; o.v = 0; o.twist = 0; o.hop = _u.hop * 0.4; o.glow = 0; o.cut = 1; o.ground = -50; o.turn = cl((p.x - w.x) * (w.h ? -0.06 : 0.06), -0.7, 0.7); const S0 = w, c = w.h ? -1 : 1; _L.set(S0.x + c * 0.2, S0.y + 0.92, S0.z + c * 0.2); _R.set(S0.x - c * (0.30 + wv), S0.y + 1.45 + _u.up * 0.2, S0.z + c * 0.22); o.L = _L; o.R = _R; C.put(w.k, w.x, w.y, w.z, w.h, o); } o.cut = 0;
    }
    waits(d, b, p, lit) {
        const o = _o, j = d.k, S0 = d.spot, dx = p.x - S0.x, dz = p.z - S0.z, far = Math.hypot(dx, dz), c = Math.cos(S0.h), s = Math.sin(S0.h), met = d.met != null ? this.t - d.met : 9; this.lift(far * 1.2, _u);
        const hp = met < 0.42 ? 0.34 * Math.sin(PI * met / 0.42) : d.asked ? 0.12 * Math.abs(Math.sin(b * PI + j)) : 0.05 * Math.max(0, Math.sin(b * PI * 2 + j)) + _u.hop * 0.5, cp = Math.abs(Math.sin(b * PI)) * 0.16, up = d.asked ? 1.30 : 1.02 + 0.3 * _u.up; o.ph = b * 0.5 + (j % 2) * 0.5; o.v = 0; o.twist = 0; o.hop = hp; o.glow = 0; o.turn = 0; o.ground = S0.y;
        const T0 = (x, y, z, out) => out.set(S0.x + c * x + s * z, S0.y + y + hp, S0.z - s * x + c * z); T0(0.03 + cp, up, 0.26, _L); T0(-0.03 - cp, up, 0.26, _R); const r = S0.row ? 0 : cl((8.5 - far) / 3) * (d.met != null && met > 0.3 ? 0 : 1), h = S0.h + cl(wrap(Math.atan2(dx, dz) - S0.h), -0.7, 0.7) * cl((14 - far) / 5); if (r > 0) { T0(-0.10, 1.05 + 0.03 * Math.sin(b * PI * 2), 0.62, _t); _R.lerp(_t, r); }
        if (lit > 0.01) { T0(-0.20 + Math.sin(b * PI * 0.5 + j) * 0.1, 1.72, 0.10, _t); _R.lerp(_t, lit); o.glow = lit; } o.L = _L; o.R = _R; this.women.put(j, S0.x, S0.y, S0.z, h, o);
    }
    /** For whoever takes over at the bench: everybody, from the front. */
    list() { return this.order.filter(d => !d.out).map(d => ({ k: d.k, x: d.x, y: d.y, z: d.z, h: d.h, folk: d.name })); }
    dispose() { for (const d of this.start) if (d.folk) d.folk.obj.removeFromParent(); }
}
const _L = new V3(), _R = new V3(), _t = new V3(), _o = {}, _u = {};

/** The men who only look on: at the other kerb, across from the women who hold their hands out, with room between. They clap over their heads. */
export function onlookers(part = 1) { const l = []; for (const G of GROUPS) { if (G.y || G.after) continue; const z = G.z > -55 ? -63.2 : -46.6, out = G.z > -55 ? -1 : 1, a = Math.min(G.x0, G.x1), b = Math.max(G.x0, G.x1), n = Math.round((b - a) / 2.3 * part); for (let i = 0; i < n; i++) l.push({ x: lerp(a, b, (i + 0.5) / n) + (rnd(i + a) - 0.5) * 1.2, z: z + out * rnd(i * 7 + b) * 1.9, h: out > 0 ? PI : 0 }); } return l; }
