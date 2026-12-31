// features/athome/three.js — TEST 3, FINGER AND WINDOW: at the bottom a table with a small town on it and her hand, behind it a big window with the real one. What the finger does down there, the town does half a
// second later. Three things to do, each a feeling of its own: the lamp and the bench are pushed, the street is tied, the book is tucked under the cloth. Then the bell rings, and a leaf goes into the table.
// Everything small is the truth (this.S); the large town only ever plays back what the small one did HALF seconds ago (this.tape: positions; this.soon: what's heard, and steps).
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { rumble } from "../../input.js";
import { Particles } from "../interiors/fx.js";
import { Still, isWide } from "./still.js";
import { Hand } from "./hand.js";
import { Town, THINGS, EDGE, CROSS, SEAM, END, LEAF } from "./town.js";
import { tone, noise } from "./sound.js";
const V = THREE.Vector3, RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** half: from the finger to the window, in seconds: the ONE number. eye: how high the lens is above the street · up / wide: table: how high above the table; small: one of the town's meters on the table; back: how far away the table is; turn: the table to the left and the window to the right, in degrees
 *  step: how far the lamp and the bench go at one step · need: how far a finger goes for each of the ribbon's three moves · arm: where her sleeve leaves the picture (from the lens, in meters), upright / lying down · book: from where to where · bell: seconds from ring to ring */
export const T3 = {
    half: 0.5, eye: 12, up: { fov: 60, down: 15, table: 0.72, small: 1 / 45, back: 0.23, turn: 0 }, wide: { fov: 50, down: 18, table: 0.80, small: 1 / 30, back: 0.24, turn: 24 },
    step: { lamp: 1.7, bench: 1.15 }, need: [9, 7, 6], book: [-22.7, -31.5], bookx: 1.4, bell: 2.7, leaf: [26, 17], leafUp: 8.4, arm: [[0.26, -0.70, -0.20], [0.24, -0.86, -0.40]], unit: 8,
};
/** The same sound, small and large. k: how heavy */
export const SOUNDS = {
    tick: (big, k = 1) => big ? (tone(84 / k, 0.30, "sine", 0.36, 36), noise(0.18, 0.20, 210), noise(0.05, 0.12, 800)) : (tone(1500 / k, 0.035, "square", 0.045, 900), noise(0.018, 0.07, 3000)),
    up: big => big ? (tone(70, 0.22, "triangle", 0.14, 120), noise(0.14, 0.08, 300)) : (tone(520, 0.06, "triangle", 0.07, 820), noise(0.03, 0.03, 2400)),
    swish: big => big ? (noise(0.50, 0.17, 380), tone(95, 0.40, "triangle", 0.08, 140)) : noise(0.10, 0.05, 2600),
    tight: (big, k = 1) => big ? (tone(120 / k, 0.60, "triangle", 0.18, 240 / k), noise(0.40, 0.18, 420), tone(62, 0.35, "sine", 0.32, 40, 0.42), noise(0.12, 0.2, 260, 0.42)) : (tone(700 / k, 0.12, "triangle", 0.09, 1400 / k), noise(0.05, 0.08, 3000, 0.08)),
    push: big => big ? (tone(46, 0.55, "sine", 0.30, 62), noise(0.50, 0.16, 130)) : noise(0.09, 0.07, 900),
    under: big => big ? (tone(42, 1.0, "sine", 0.36, 74), noise(0.9, 0.18, 150), noise(0.2, 0.12, 500, 0.8)) : (noise(0.07, 0.12, 700), tone(240, 0.09, "sine", 0.12, 130)),
    clack: big => big ? (tone(58, 0.55, "sine", 0.42, 32), noise(0.35, 0.30, 200), noise(0.06, 0.2, 1000), noise(1.3, 0.10, 170, 0.1)) : (noise(0.025, 0.24, 2300), tone(430, 0.05, "square", 0.10, 260), noise(0.03, 0.16, 1500, 0.045)),
    open: () => noise(0.35, 0.07, 480),
};
const BIG = { lamp: 0, bench: 1 }, FIELDS = 9;          // (the tape: v, size, held, its x, y, z, rise, book … then six for every thing)

export class Three {
    constructor({ half = 0 } = {}) {
        this.half = half || T3.half; const set = this.set = makeSet({ light: "day", sky: "#C9D9E2", shadows: gfx.T.shadows }), R = this.R = { own: x => set.own(x), add: o => set.add(o) }; const C = this.cam = set.camera; C.near = 0.12; C.far = 260;
        set.sun.position.set(-22, 40, 6); set.sun.target.position.set(0, 0, -38); if (gfx.T.shadows) { const c = set.sun.shadow.camera; Object.assign(c, { left: -36, right: 36, top: 44, bottom: -34, near: 5, far: 120 }); c.updateProjectionMatrix(); }
        set.scene.traverse(o => { if (o.isHemisphereLight) { o.groundColor.set("#C9C2B6"); o.intensity *= 1.15; } }); this.t = 0; this.idle = 0; this.done = { lamp: 0, tie: 0, book: 0, leaf: 0 }; this.soon = []; this.walks = { lamp: [], bench: [] }; this.quake = 0; this.bell = -1; this.heard = { small: 0, large: 0 }; this.min = 9;
        // the table and what's on it
        const M = (c, o) => R.own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o })), wood = M("#A98C6C"); this.board = new THREE.Group(); set.add(this.board); this.small = new Town(R, { big: false }); this.board.add(this.small.g); const slab = (z0, z1, h = 1.5, m = wood, x = 16.5, y = -0.06) => { const o = new THREE.Mesh(R.own(new THREE.BoxGeometry(x * 2, h, z0 - z1)), m); o.position.set(0, y - h / 2, (z0 + z1) / 2); this.board.add(o); o.userData.z = o.position.z; return o; };
        this.slabs = { near: slab(-15, SEAM), far: slab(SEAM, END - 1.4), leaf: slab(SEAM, SEAM - LEAF), rails: slab(SEAM + 4, SEAM - LEAF - 4, 0.5, M("#6E5A45"), 8, -0.7) };
        const B = this.book = new THREE.Group(), box = (w, h, d, y, m) => { const o = new THREE.Mesh(R.own(new THREE.BoxGeometry(w, h, d)), m); o.position.y = y; B.add(o); }; box(4.6, 1.0, 3.3, 0.6, M("#EFE7D2")); box(4.8, 0.14, 3.5, 0.07, M("#D9AF3C")); box(4.8, 0.14, 3.5, 1.14, M("#D9AF3C")); this.board.add(B);
        // the window, and the town
        this.big = new Town(R, { big: true, shadows: gfx.T.shadows }); this.town = new THREE.Group(); this.town.add(this.big.g); set.add(this.town); const G = new THREE.Mesh(R.own(new THREE.PlaneGeometry(420, 420)), M("#AEB4A2")); G.rotation.x = -Math.PI / 2; G.position.y = -0.12; set.add(G);
        this.walls = [0, 1].map(w => { const g = new THREE.Group(), E = T3.eye, wall = M("#D8CBB8"), frame = M("#F1EBDF"), b = (x0, x1, y0, y1, z, d, m) => { const o = new THREE.Mesh(R.own(new THREE.BoxGeometry(x1 - x0, y1 - y0, d)), m); o.position.set((x0 + x1) / 2, E + (y0 + y1) / 2, z); g.add(o); }; if (w) { b(-4.5, -0.10, -3, 2, -2.55, 0.1, wall); b(-0.12, -0.03, -3, 2, -2.46, 0.12, frame); b(-0.12, 4, -2.3, -1.72, -2.46, 0.2, frame); b(2.02, 2.09, -3, 2, -2.46, 0.12, frame); b(2.09, 5, -3, 2, -2.55, 0.1, wall); } else { b(-1.5, 1.5, -2.4, -1.0, -2.1, 0.16, frame); b(-1.5, -0.53, -2, 1.5, -2.1, 0.1, frame); b(0.53, 1.5, -2, 1.5, -2.1, 0.1, frame); } set.add(g); return g; });
        this.fx = new Particles(set); this.hand = new Hand({ size: 0.76 }); set.add(this.hand.g); this.tip = null;
        this.S = { under: 0, rise: 0, book: T3.book[0], bookx: T3.bookx, leaf: 0, gap: 0, leafy: -8, leafz: T3.leaf[0], leafon: false, v: 0, size: 1, held: null }; this.vTo = 0; this.B = { under: 0, book: 0, bookx: 0, leaf: 0, v: 0, size: 1, held: null }; this.bl = 0; this.tape = [];
        this.lay(); this.touches(); this.update(0.001, null);
    }
    // ── what can be touched ──
    touches() {
        const st = this.still = new Still({ camera: this.cam, scene: this.board, stops: [0], frame: this.board, unit: T3.unit, mute: true, keep: true, on: { pick: T => { this.idle = 0; this.say("up", T.heavy, false); if (!T.pull) this.later(() => this.say("up", 1, true)); }, land: (T, o) => this.land(T, o), touch: h => { this.idle = 0; this.point = h.T ? null : h.floor; if (!h.T) this.say("tick", 0.8, false); } } }); this.R3 = {};
        for (const o of THINGS()) { const b = new THREE.Box3(); for (const p of o.parts) if (p[0] === "o") b.union(new THREE.Box3(new V(p[1] - p[4], p[2] - p[4], p[3] - p[4]), new V(p[1] + p[4], p[2] + p[4], p[3] + p[4]))); else b.union(new THREE.Box3(new V(p[0] - p[3] / 2, p[1], p[2] - p[5] / 2), new V(p[0] + p[3] / 2, p[1] + p[4], p[2] + p[5] / 2))); const walk = o.id in BIG; if (walk) b.union(new THREE.Box3(new V(-1.7, 0, -1.5), new V(1.7, 3, 1.5))); this.R3[o.id] = st.add({ id: o.id, z0: o.z, at: [o.x, 0, o.z], obj: true, box: b, heavy: o.heavy || 1, shy: walk ? 0 : /^tree/.test(o.id) ? 0.35 : 0.12, pull: walk ? this.walker(o.id) : null }); }
        const add = (id, at, b, pull) => this.R3[id] = st.add({ id, at, obj: true, box: new THREE.Box3(new V(...b.slice(0, 3)), new V(...b.slice(3))), pull, tool: true, shy: id === "leaf" ? 0 : -0.12 });
        for (const i of [0, 1]) add(i ? "endR" : "endL", [i ? 6 : -6, 0, CROSS], [-2.4, -0.5, -2.6, 2.4, 2, 2.6], this.tier(i)); add("book", [T3.bookx, 0, T3.book[0]], [-2.6, 0, -2.2, 2.6, 1.6, 2.2], this.tucker()); add("leaf", [0, T3.leafUp, 0], [-13, -1.5, -5, 13, 7, 5], this.layer()); this.R3.leaf.off = true;
    }
    get(id) { return this.R3[id]; }
    /** PUSH: along the table with the finger, a tick at every step; outside it takes the same steps, on foot. */
    walker(id) {
        const me = this, D = T3.step[id]; let off, at, last, first; return {
            start(p) { const T = me.get(id); off = T.p.clone().sub(p); at = T.p.clone(); last = me.t; first = true; T.high = 0.35; },
            move(p, dt) { const T = me.get(id), x = clamp(p.x + off.x, -6.8, 6.8), z = clamp(p.z + off.z, -34, -25), k = 1 - Math.exp(-dt * 22), dx = (x - T.p.x) * k, dz = (z - T.p.z) * k; T.p.x += dx; T.p.z += dz; T.to.copy(T.p); T.wob = Math.max(T.wob, clamp(Math.hypot(dx, dz) * 0.10, 0, 0.12)); if (at.distanceTo(T.p) >= D * (first ? 0.4 : 1)) { first = false; me.step(id, at, T.p, me.t - last); at = T.p.clone(); last = me.t; } },
            end() { const T = me.get(id); if (at.distanceTo(T.p) > 0.12) me.step(id, at, T.p, me.t - last); },
        };
    }
    step(id, a, b, since) { this.idle = 0; this.done.lamp++; const k = id === "bench" ? 0.8 : 1; this.say("tick", k, false); rumble(0.05, 0.25, 30); this.walks[id].push({ a: a.clone(), b: b.clone(), at: this.t + this.half, dur: clamp(since, 0.10, Math.min(0.26, this.half * 0.85)), foot: this.done.lamp % 2 ? 1 : -1 }); this.later(() => { this.say("tick", k, true); this.thump(b, id === "bench" ? 0.6 : 1); }); }
    /** TIE: cross, loop, pull. Either end, one move at a time; pulled fast the bow gets small and neat, slowly large and floppy. Tied, a pull opens it again. */
    tier(i) {
        const me = this; let p0, t0, stage, k, full; const from = p => { p0 = p.clone(); t0 = me.t; k = 0; full = false; stage = Math.round(me.vTo); }; return {
            start(p) { from(p); me.get(i ? "endR" : "endL").high = 0.5; },
            move(p) {
                const S = me.S, d = Math.hypot(p.x - p0.x, p.z - p0.z); S.held = { i, p: new V(p.x, Math.max(0.5, (CROSS - p.z) / (0.75 * 0.55)), i ? -1 : 1), k: 1 }; if (full) { S.v += (me.vTo - S.v) * 0.3; return; } if (stage >= 3) { if (d > 5) { me.vTo = 0; me.say("swish", 1, false); me.later(() => me.say("swish", 1, true)); full = true; } return; }
                k = clamp(d / T3.need[stage]); S.v = stage + k * 0.96; me.vTo = stage; if (k >= 1) { me.knot(stage, d / Math.max(0.03, me.t - t0)); full = true; }
            },
            end() { if (!full && stage < 3 && k > 0.4) me.knot(stage, k * T3.need[stage] / Math.max(0.03, me.t - t0)); },
        };
    }
    knot(stage, speed) { this.idle = 0; this.vTo = stage + 1; if (stage === 2) { this.sizeTo = lerp(1.35, 0.72, clamp((speed - 8) / 45)); this.done.tie++; const k = this.sizeTo; this.say("tight", k, false); rumble(0.3, 0.4, 90); this.later(() => { this.say("tight", k, true); this.thump(new V(0, 0, CROSS), 1.4); }); } else { this.say("swish", 1, false); this.say("tick", 0.7, false); rumble(0.08, 0.3, 50); this.later(() => this.say("swish", 1, true)); } }
    /** TUCK: the book goes under the cloth. It's heavy there and comes after the finger; three quarters in, it slips in by itself. */
    tucker() {
        const me = this; let off, n, q0 = 0; const [a, b] = T3.book, q = () => (a - me.get("book").p.z) / (a - b); return {
            start(p) { off = me.get("book").p.z - p.z; n = Math.floor(q() * 5); q0 = q(); me.bookTo = null; me.get("book").high = 0.25; },
            move(p, dt) { const T = me.get("book"), z = clamp(p.z + off, b, a), in_ = T.p.z - 1.7 < EDGE; T.p.z += (z - T.p.z) * (1 - Math.exp(-dt * (in_ ? 3.4 : 16))); T.p.x = T3.bookx + clamp(p.x - T3.bookx, -1, 1) * 0.25 * (in_ ? 0 : 1); T.to.copy(T.p); const m = Math.floor(q() * 5); if (m !== n) { n = m; me.idle = 0; me.say("push", 1, false); rumble(0.25, 0.1, 80); me.later(() => { me.say("push", 1, true); me.quake = Math.max(me.quake, 0.5); }); } if (q() > 0.75 && q0 < 0.7 && me.bookTo !== 1) this.go(1); if (q() < 0.3 && q0 > 0.7 && me.bookTo !== 0) this.go(0); },
            end() { if (me.bookTo == null) this.go(q() > 0.35 ? 1 : 0); }, go(k) { if (k === 1 && q0 < 0.7) { me.done.book++; me.say("under", 1, false); rumble(0.5, 0.2, 140); me.later(() => { me.say("under", 1, true); me.balls(); }); } q0 = k; me.bookTo = k; },
        };
    }
    balls() { this.rolls = Array.from({ length: 6 }, (_, i) => ({ x: (i % 3 - 1) * 2.6 + (i > 2 ? 0.8 : 0), z: -33 + i * 0.7, y: 0, vx: (i % 3 - 1) * 0.7, vz: 2 + i * 0.5, t: 0 })); }
    /** LAY IN: the table opens for the leaf by itself, and it falls into its place. */
    layer() { const me = this; let off; return { start(p) { off = me.S.leafz - p.z; }, move(p, dt) { const S = me.S, z = clamp(p.z + off, 0, T3.leaf[1] + 1); if (me.fall != null) return; me.leafIn = true; S.leafz += (z - S.leafz) * (1 - Math.exp(-dt * 16)); if (S.leafz < 2.2) { me.fall = 0; me.get("leaf").off = true; } }, end() {} }; }

    // ── small now, large in half a second ──
    later(fn, s = this.half) { this.soon.push({ t: this.t + s, fn }); }
    say(n, k, big) { this.heard[big ? "large" : "small"]++; SOUNDS[n](big, k); }
    land(T, o) { if (T.id === "leaf") return; const p = T.p.clone(), h = T.heavy; if (T.tool) { this.say("tick", 0.9, false); return; } this.say("tick", h, false); this.later(() => { this.say("tick", h, true); this.thump(p, o.hard ? h : 0.4); }); }
    thump(p, k) { this.quake = Math.max(this.quake, k); rumble(clamp(0.3 * k), 0.05, 110); const q = new V(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 1.1 * k; q.set(p.x + Math.cos(a) * r, 0.3 + this.big.hill(p.x, p.z, this.B), p.z + Math.sin(a) * r); this.town.localToWorld(q); this.fx.emit(q.x, q.y, q.z, Math.cos(a) * 3 * k, 1.2 + Math.random(), Math.sin(a) * 3 * k, 0.35 + Math.random() * 0.3, 0.5 + Math.random() * 0.3, "#E4DDCF", 2); } }
    lay() {
        const w = this.wide = isWide(), Q = w ? T3.wide : T3.up, C = this.cam, E = T3.eye; this.board.position.set(0, E - Q.table, 0); this.board.scale.setScalar(Q.small); this.board.rotation.y = Q.turn * RAD; this.board.position.add(new V(0, 0, -Q.back).applyAxisAngle(new V(0, 1, 0), Q.turn * RAD)); this.town.rotation.y = -Q.turn * RAD; this.walls.forEach((g, i) => { g.visible = i === +w; });
        C.fov = Q.fov; C.position.set(0, E, 0); C.rotation.set(-Q.down * RAD, 0, 0, "YXZ"); C.updateProjectionMatrix(); C.updateMatrixWorld(); this.hand.size = w ? 1 : 0.76; this.board.updateMatrixWorld(true); this.town.updateMatrixWorld(true); this.tip = null;
    }
    play(dt) {
        const S = this.S, d = this.done, B = this.get("book"), L = this.get("leaf"); if (!S.held || !this.still.pulled) { if (S.held && (S.held.k -= dt * 5) <= 0) S.held = null; S.v += (this.vTo - S.v) * (1 - Math.exp(-dt * 11)); if (Math.abs(S.v - this.vTo) < 0.002) S.v = this.vTo; }
        if (this.sizeTo) S.size += (this.sizeTo - S.size) * (1 - Math.exp(-dt * 12)); if (this.bookTo != null) { const z = T3.book[this.bookTo], v = (z - B.p.z) * (1 - Math.exp(-dt * 7)); B.p.z += v; B.to.copy(B.p); if (Math.abs(z - B.p.z) < 0.02) this.bookTo = null; } S.book = B.p.z; S.bookx = B.p.x; S.under = ease((EDGE - (B.p.z - 1.7)) / 1.4); S.rise = ease((T3.book[0] - 1 - B.p.z) / (T3.book[0] - 1 - T3.book[1]));
        this.book.position.set(B.p.x, Math.max(0, B.p.z - 1.7 > EDGE - 1 ? B.y : 0), B.p.z); this.book.rotation.z = B.g.rotation.z * 0.6; for (const i of [0, 1]) { const T = this.get(i ? "endR" : "endL"); if (this.still.pulled !== T) { this.small.end(i, T.p); T.p.y = 0; T.p.x = clamp(T.p.x, -6, 6); T.to.copy(T.p); } }
        // the bell, once all three have been tried; then the leaf comes
        if (this.bell < 0 && d.lamp && d.tie && d.book && this.idle > 1.6 && !d.leaf) { this.bell = 0; this.rings = 0; }
        if (this.bell >= 0) { const was = this.bell; this.bell += dt; const c = this.bell % T3.bell; for (const at of [0.02, 0.36]) if (was < at + this.bell - c && this.bell >= at + this.bell - c) { this.rings++; tone(1320, 0.13, "square", 0.10); this.pling = this.bell + 0.13; this.shiver = 0.28; } if (this.pling && this.bell >= this.pling) { this.pling = 0; tone(990, 0.16, "square", 0.08); } if (this.bell > 1.3 && !S.leafon) { S.leafon = true; L.off = false; this.say("open", 1, false); } }
        if (this.shiver > 0) { this.shiver -= dt; for (const T of this.still.things) if (!T.up) T.wob = Math.max(T.wob, 0.022); }
        if (S.leafon && !this.leafIn && this.fall == null) { S.leafz += (T3.leaf[1] - S.leafz) * (1 - Math.exp(-dt * 4)); S.leafy += (T3.leafUp - S.leafy) * (1 - Math.exp(-dt * 5)); } else if (S.leafon && this.fall == null) S.leafy += (T3.leafUp - S.leafy) * (1 - Math.exp(-dt * 12)); if (S.leafon && !d.leaf) { const g = ease((13 - S.leafz) / 9); if (g > 0.02 && !this.opened) { this.opened = true; this.say("open", 1, false); } S.gap = Math.max(this.fall != null ? S.gap : 0, g); }
        if (this.fall != null && !d.leaf) { this.fall += dt; S.gap += (1 - S.gap) * Math.min(1, dt * 20); S.leafz *= Math.exp(-dt * 20); S.leafy = Math.max(0, T3.leafUp * (1 - (this.fall / 0.24) ** 2)); if (S.leafy <= 0) { d.leaf = 1; S.leafz = 0; S.gap = 1; this.bell = -2; this.shiver = 0.3; this.say("clack", 1, false); rumble(0.7, 0.7, 120); this.later(() => { this.say("clack", 1, true); this.quake = 1.6; this.grow = true; for (let i = 0; i < 6; i++) this.later(() => { SOUNDS.tick(true, 1.3 - i * 0.08); this.quake = 1; }, 1.7 * (0.12 + (i >> 1) * 0.24 + (i & 1) * 0.10 + 0.13)); }); } }
        L.p.set(0, S.leafy, SEAM - LEAF / 2 + S.leafz); L.to.copy(L.p); const away = -LEAF * S.gap; this.slabs.far.position.z = this.slabs.far.userData.z + away; this.slabs.leaf.visible = S.leafon; this.slabs.leaf.position.set(0, S.leafy - 0.81, this.slabs.leaf.userData.z + S.leafz); this.slabs.rails.visible = S.gap > 0.01;
        // nobody touches anything: something stirs, one after the other, what hasn't been tried first
        if (this.idle > 4.5 && this.bell < 0) { this.idle = 1.7; const l = [["lamp", d.lamp], ["endL", d.tie], ["book", d.book], ["bench", d.lamp]], n = l.filter(q => !q[1]), T = this.get((n.length ? n : l)[(this.nudge = (this.nudge || 0) + 1) % (n.length || 4)][0]); T.vy = 0.45 * T3.unit; T.wob = 0.06; if (T.id === "endL") S.held = { i: 0, p: this.small.pts[0].clone().set(-9, 3, 0), k: 0.6 }; }
    }
    /** What the small one did half a second ago. */
    replay(dt) {
        const S = this.S, B = this.B, N = this.small.things, W = FIELDS + N.length * 6, f = new Float32Array(W), H = S.held; f.set([S.v, S.size, H ? H.k : 0, H ? H.p.x : 0, H ? H.p.y : 0, H ? H.p.z : 0, S.rise, H ? H.i : 0, 0]); N.forEach((o, i) => f.set([o.x, o.y, o.z, o.rx, o.ry, o.rz], FIELDS + i * 6)); this.tape.push({ t: this.t, f }); const at = this.t - this.half; while (this.tape.length > 2 && this.tape[1].t <= at) this.tape.shift(); const a = this.tape[0], b = this.tape[1] || a, k = clamp((at - a.t) / Math.max(1e-6, b.t - a.t)), g = j => lerp(a.f[j], b.f[j], k);
        B.v = g(0); B.size = g(1); const h = a.f[2] > 0 && b.f[2] > 0 ? g(2) : 0; B.held = h > 0 ? { i: b.f[7], p: new V(g(3), g(4), g(5)), k: h } : null; B.under = g(6); if (this.grow) this.bl = Math.min(1, this.bl + dt / 1.7); B.leaf = this.bl;
        this.big.things.forEach((o, i) => { const j = FIELDS + i * 6; o.y = g(j + 1) * (o.heavy ? 0.7 : 1); o.rx = g(j + 3); o.rz = g(j + 5); if (!(o.id in BIG)) return; const Q = this.walks[o.id]; while (Q.length && this.t >= Q[0].at) { o.x = Q[0].b.x; o.z = Q[0].b.z; Q.shift(); } o.rz = 0; const q = Q[0]; if (q) { const u = clamp((this.t - q.at + q.dur) / q.dur); if (u > 0) { const n = o.id === "lamp" ? 1 : 0.6; o.x = lerp(q.a.x, q.b.x, ease(u)); o.z = lerp(q.a.z, q.b.z, ease(u)); o.y = Math.max(o.y, Math.sin(u * Math.PI) * 1.1 * n); if (o.id === "lamp") o.rz = q.foot * 0.20 * Math.sin(u * Math.PI); else o.rx = (u < 0.5 ? -1 : 1) * 0.16 * Math.sin(u * Math.PI * 2) ** 2; } } });
        if (this.rolls) this.big.roll = this.rolls.map(r => { r.t += dt; const h0 = this.big.hill(r.x, r.z, B), h1 = this.big.hill(r.x, r.z + 0.4, B); r.vz += clamp((h0 - h1) * 9, -4, 9) * dt; r.vz *= Math.exp(-dt * 0.12); r.z += r.vz * dt; r.x += r.vx * dt; return { x: r.x, y: h0 + Math.abs(Math.sin(r.t * 4)) * Math.max(0, 0.9 - r.t * 0.25), z: Math.min(r.z, -6) }; });
    }
    reach(dt) {
        const st = this.still, T = st.pulled || (st.drag && st.drag.T) || (st.sel && st.sel.up ? st.sel : null), h = new V(); let near = true; if (st.pulled && T.id === "leaf") h.set(6, this.S.leafy + 0.6, this.S.leafz + SEAM + 0.5); else if (st.pulled && T.id === "book") h.set(T.p.x + 0.6, T.p.z - 1.7 < EDGE ? 1.5 : 1.9, Math.max(T.p.z + 1.2, EDGE + 0.4)); else if (st.pulled && T.pull && T.tool) h.copy(st.at_).setY(1.2); else if (T) { const b = T.box; h.set(T.p.x + (T.id === "lamp" ? 0.4 : b.max.x * 0.3), T.p.y + T.y + (T.id === "lamp" ? 3.2 : b.max.y * (T.heavy > 1.2 ? 0.95 : 0.8)), T.p.z + Math.min(1.2, b.max.z)); } else if (st.drag && this.point) h.copy(this.point).setY(0.6); else { h.set(this.wide ? 5.6 : 7.4, 3.2 + Math.sin(this.t * 1.3) * 0.25, this.wide ? -23.2 : -23.4); near = false; }
        if (this.shiver > 0) h.x += Math.sin(this.t * 90) * 0.12; this.board.localToWorld(h); this.tip ? this.tip.lerp(h, 1 - Math.exp(-dt * (near ? 20 : 7))) : (this.tip = h.clone()); const A = new V(...T3.arm[+this.wide]).add(this.cam.position), fo = A.sub(this.tip).normalize(), f = this.wide ? new V(-0.86, -0.44, -0.30).normalize() : fo.clone().negate().add(new V(-0.55, -0.55, 0)).normalize(), p = new V(0, -1, 0.25); p.addScaledVector(f, -p.dot(f)).normalize(); this.hand.grip = st.pulled || st.drag ? { g: 0.30, ix: 0.34, th: 0.62 } : { g: 0.45, ix: 0.30, th: 0.4 }; this.hand.put(this.tip, f, p, fo.clone().add(new V(0, 0.18, 0)).normalize(), fo.clone().add(new V(0.10, -0.15, 0)).normalize(), dt);
    }
    /** How near the lens her arm is, and the leaf (in meters). */
    lens() { const c = this.cam.position, b = this.hand.L.B, p = new V(), q = new V(), l = new THREE.Line3(); for (const [m, n, r] of [["handR", "fgR2", 0.03], ["foreR", "handR", 0.045], ["armR", "foreR", 0.06]]) { b[m].getWorldPosition(p); b[n].getWorldPosition(q); l.set(p, q).closestPointToPoint(c, true, p); this.min = Math.min(this.min, p.distanceTo(c) - r * this.hand.size); } if (this.S.leafon) for (const s of [-1, 1]) this.min = Math.min(this.min, this.board.localToWorld(p.set(7 * s, this.S.leafy + 8.5, SEAM - LEAF / 2 + this.S.leafz)).distanceTo(c)); }
    update(dt, P) {
        this.t += dt; this.idle += dt; if (this.wide !== isWide()) this.lay(); this.still.update(dt, P); if (this.still.drag || this.still.held) this.idle = 0; this.quake *= Math.exp(-dt * 9); this.cam.position.y = T3.eye + Math.sin(this.t * 70) * 0.0022 * this.quake; this.cam.updateMatrixWorld(); this.play(dt); const N = this.small.things, away = -LEAF * this.S.gap; for (const o of N) { const T = this.R3[o.id], far = T.z0 < SEAM; if (far) { T.p.z = T.to.z = T.z0 + away; } o.x = T.p.x; o.z = far ? T.z0 : T.p.z; o.y = T.y; o.rx = T.g.rotation.x; o.rz = T.g.rotation.z; } this.small.apply(this.S, this.t);
        const due = this.soon.filter(q => q.t <= this.t + 1e-6); if (due.length) { this.soon = this.soon.filter(q => q.t > this.t + 1e-6); for (const q of due) q.fn(); } this.replay(dt); this.big.apply(this.B, this.t); this.reach(dt); this.fx.update(dt); this.set.sun.target.updateMatrixWorld(); this.lens();
    }
    free() { this.still.free(); this.hand.free(); this.set.dispose(); }
}
