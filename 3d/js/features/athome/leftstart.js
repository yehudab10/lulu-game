// features/athome/leftstart.js — 7.5, BEFORE THE ROWS (season 2, chapter 7; docs/next/home/cold.md): "It needs weight. Up here." The pen comes out of Lulu's pocket, and Platz doesn't take it. The whole house comes out in slippers, hands on shoulders, and then lets go: they all do something for a living. And for the first time Lulu rings somebody up beforehand.
//     const B = new Before(S, { own, low })     S: the scene (left.js); everybody stands on its town, S.O.g (x across, z uphill)     await B.runs(): until the pen's down · B.update(dt) · B.skip(): as it is afterwards · B.joins(): Lulu comes back up the middle, the pen still in her hand, and Ima has her by the collar again · B.free()
import { hangs } from "./hairspoon.js";
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { nightly } from "./nightclothes.js";
import * as talk from "../fivemin/talk.js";
import { CAST_, needUpstairs } from "../fivemin/upstairs.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { front, shape } from "./slideshape.js";
import { HILL7 } from "./downhill.js";
import { Wheels, needWheels } from "./leftwheels.js";
import { pot } from "./lobbythings.js";
const SL = HILL7.slope, M4 = THREE.Matrix4;
export const needBefore = () => Promise.all([needUpstairs("lulu", "ima", "bathrobe"), readyCrowd(), needWheels()]);
/** big: how large the three are up here · at: where they stand · house: their front door, on the left (its street is the avenue) · post: the lamppost with the little box · apart: from one to the next while they come out · v: how fast · begun: so far out they are already · last: in the last picture, from high up, they're so much larger and stand so far apart, and the pen is so much longer, or nobody would see who it is · out: where whoever's in front lets go */
export const B75 = { big: 1.92, at: { ima: [0, 0.6], lulu: [1.12, 0.15], platz: [2.75, 0.0] }, house: [-17.3, -30], post: [-17.0, -8], apart: 0.78, v: 1.75, begun: 1.2, out: 5.6, last: { more: 0.34, lulu: 1.46, platz: 2.96, pen: 2.0 } };
/** upright | lying down */
const H = B75.house, Q = B75.post, y = z => z * SL;
export const SHOTS75 = {
    three: { up: [1.36, 2.4, -8.4, 1.30, 1.95, 0, 54], wide: [1.55, 2.1, -7.4, 1.45, 2.15, 0, 40] },
    pen: { up: [1.95, 2.55, -4.0, 2.0, 2.05, 0, 48], wide: [1.95, 2.45, -4.1, 2.0, 2.15, 0, 34] },
    says: { up: [1.7, 2.75, -3.9, 2.42, 2.50, 0, 48], wide: [1.5, 2.70, -3.7, 2.2, 2.60, 0, 36] },
    house: { up: [H[0] + 11.5, y(H[1]) + 2.9, H[1] + 4.2, H[0] + 1.6, y(H[1]) + 1.75, H[1] + 0.5, 56], wide: [H[0] + 9.5, y(H[1]) + 2.5, H[1] + 4.2, H[0] + 1.5, y(H[1]) + 1.75, H[1] + 0.3, 44] },
    // (they've let go: from farther away, so that one sees what each of them does)
    lets: { up: [H[0] + 20, y(H[1]) + 5.4, H[1] + 4.0, H[0], y(H[1]) + 2.5, H[1] + 0.8, 56], wide: [H[0] + 16, y(H[1]) + 4.0, H[1] + 3.0, H[0], y(H[1]) + 2.2, H[1] + 0.8, 46] },
    phone: { up: [Q[0] + 3.5, y(Q[1]) + 1.58, Q[1] - 0.30, Q[0] + 0.3, y(Q[1]) + 1.22, Q[1] - 0.10, 56], wide: [Q[0] + 3.1, y(Q[1]) + 1.45, Q[1] - 0.20, Q[0] + 0.3, y(Q[1]) + 1.10, Q[1] - 0.05, 40] },
    behind: { up: [1.35, 4.4, 9.6, 1.35, 2.1, -4, 58], wide: [1.35, 3.9, 8.6, 1.35, 2.1, -4, 42] },
};
const _a = new V3(), _b = new V3();
export class Before {
    constructor(S, { own, low }) {
        this.S = S; this.t = 0; const G = this.G = S.O.g, all = this.all = [], add = (f, on = false) => { f.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; q.castShadow = q.receiveShadow = false; } }); f.obj.visible = on; G.add(f.obj); const p = { f, x: 0, z: 0, h: 0, v: 0, way: [], v0: B75.v, size: f.obj.scale.x }; all.push(p); return p; };
        // the three
        this.ima = add(S.ima, true); this.platz = add(S.platz, true); const L = PP.lulu({}); this.L = L; this.lulu = add(L, true); hangs(L, own); for (const p of [this.ima, this.platz, this.lulu]) p.size = p.f.obj.scale.x / (p === this.lulu ? 1 : S.big || 1);
        { const S0 = S.ima.def.poses.stand, ARM = { h: [0.205, 0.985, 0.225], e: [1, -0.6, -0.5], f: [-0.93, -0.05, 0.36], p: [-0.25, 0.30, -0.92], g: 0.30, th: 0.2 }; S.ima.def.poses.potarm = { ...S0, L: ARM }; S.ima.pose("potarm", 0); S.ima.feel("calm"); const p = this.pot = pot(own); p.scale.setScalar(1.15 / S.ima.obj.scale.y * this.ima.size); p.traverse(q => { if (q.isMesh) q.frustumCulled = false; }); p.scale.setScalar(1.15); p.position.set(0.17, 0.88, 0.25); S.ima.obj.add(p); }
        { const D = S.platz.def.poses, U = D.sides || D.stand; D.pats = { ...U, stiff: true, live(s, t) { const n = Math.floor(t / 0.42), q = t % 0.42 / 0.42, tap = 0.035 * Math.abs(Math.sin(q * PI)), P = [[-0.085, 1.035, 0.150], [-0.150, 0.800, 0.130], [0.030, 1.000, 0.155], [-0.130, 0.790, 0.120]][Math.min(3, n)]; s.head = [0.22, n % 2 ? -0.14 : 0.06, 0]; s.R = { h: [P[0], P[1], P[2] + 0.055 + tap], e: [-1, -0.5, -0.3], f: [0.62, 0.30, -0.10], p: [0.05, 0, -1], g: 0.15 }; s.L = { h: [0.150, n > 1 ? 0.800 : 0.76, 0.185 + (n > 1 ? tap : 0)], e: [1, -0.5, -0.3], f: [-0.45, -0.60, -0.05], p: [-0.05, 0, -1], g: 0.18 }; } }; S.platz.shoes(false); }
        L.def.poses.nods7 = { ...L.def.poses.stand, live(s, t) { s.head = [0.05 + 0.20 * Math.max(0, Math.sin(t * 5.4)) * (t < 1.75 ? 1 : 0), 0.05, 0]; } };
        this.pen = new THREE.Mesh(S.pen.geometry, S.pen.material); this.pen.visible = false; G.add(this.pen);
        // the house, its door and its awning; a tow truck and a bus in front of it
        const lit = S.O.H.lit({ vertexColors: true }), mesh = L_ => { const m = new THREE.Mesh(own(shape(L_)), lit); m.frustumCulled = false; return m; }, h = this.house = new THREE.Group(); h.position.set(H[0], y(H[1]), H[1]); h.rotation.y = PI / 2; h.add(mesh(front({ room: [3, 3.0, -5], look: { trim: "#D9CDB8", out: "#9A6A5C" } }))); this.awn = mesh([0, 1, 2, 3, 4, 5, 6].map(i => [-2.7 + i * 0.9, 0, 0.9, 0.9, 0.09, 1.8, i % 2 ? "#EFE6D6" : "#B5574C", 1.15])); this.awn.position.set(0, 3.62, 0.3); this.awn.rotation.x = 0.30; this.awn.scale.z = 0.12; h.add(this.awn); G.add(h); this.sets = [h];
        const V = this.V = new Wheels(G, { own, lit, house: H }); this.sets.push(V.tow, V.bus); S.SHOTS.peg = { up: () => V.shot("tow", 0), wide: () => V.shot("tow", 1) }; S.SHOTS.winston = { up: () => V.shot("bus", 0), wide: () => V.shot("bus", 1) };
        { const p = this.post = new THREE.Group(); p.position.set(Q[0] - 0.35, y(Q[1]), Q[1] - 0.1); p.add(mesh([["c", 0, 0, 0, 0.055, 5.2, "#5F7268"], ["c", 0, 0, 0, 0.12, 0.5, "#50625A"], ["o", 0, 5.35, 0, 0.26, "#FFE2A0", 2.4], [0.02, 1.16, 0.115, 0.26, 0.36, 0.12, "#4E6B60"], [0.02, 1.20, 0.180, 0.20, 0.26, 0.02, "#2C3A35"], [0.17, 1.18, 0.24, 0.03, 0.32, 0.20, "#5D7D70"]])); G.add(p); this.sets.push(p); }
        this.rec = mesh([["c", 0, -0.075, 0, 0.0145, 0.15, "#23262A"], ["c", 0, 0.070, 0.012, 0.030, 0.028, "#23262A"], ["c", 0, -0.095, 0.012, 0.030, 0.028, "#23262A"]]); this.rec.visible = false; G.add(this.rec); this.cord = new THREE.Mesh(own(new THREE.BufferGeometry()), new THREE.MeshStandardMaterial({ color: "#23262A" })); own(this.cord.material); this.cord.visible = false; this.cord.frustumCulled = false; G.add(this.cord);
        // the house itself: six one knows, and whoever else lives there
        this.who = {}; for (const [k, f] of [["peg", CAST_.peg()], ["winston", CAST_.winston()], ["connie", CAST_.connie()], ["gus", CAST_.gus()], ["robe", PP.bathrobe()], ["big", CAST_.stoveman()]]) this.who[k] = add(f); nightly(Object.fromEntries(["connie", "gus", "winston"].map(k => [k, { p: this.who[k].f }])), own); this.who.winston.f.wear({ hat: false });          /* (in dressing gowns, curlers and without his hat, as in 7.2 and 7.3) */
        this.C = crowd({ n: low ? 7 : 11, area: [-1, 1, -1, 1], seed: 5, shadow: false }); this.C.area = [-60, 60, -160, 60]; this.C.obj.traverse(q => { if (q.isMesh) q.frustumCulled = false; }); G.add(this.C.obj); this.C.obj.visible = false; for (const p of this.C.people) p.still = true;
        // (no child anywhere in the sliding street: whoever the crowd makes small is grown up here)
        for (const m of this.C.groups) m.userData.L.forEach((p, i) => { if (p.kid || p.s < 0.9) { p.kid = false; p.s = 0.94 + 0.03 * (i % 4); p.head = 1; m.userData.D.setZ(i, 1); } });
        this.puts("top");
    }
    /** who's where: "top": the three, up at Ima's · "house" · "phone" · "behind" */
    puts(w) {
        const { ima, platz, lulu } = this, set = (p, x, z, h, k = 1) => { Object.assign(p, { x, z, h, way: [], v: 0 }); p.f.obj.visible = true; p.f.obj.scale.setScalar(p.size * k); this.stand(p, 0); }, A = B75.at, k = B75.big; this.where = w; for (const p of this.all) p.f.obj.visible = false; this.S.O.hold = w === "house" || w === "phone"; this.C.obj.visible = false; for (const o of this.sets) o.visible = false;
        if (w !== "phone" && w !== "house") { set(ima, ...A.ima, PI, k); set(platz, ...A.platz, PI + (w === "top" ? 0 : 0.1), k); if (w !== "pull") set(lulu, ...A.lulu, PI, k); }
        if (w === "house") { this.house.visible = this.post.visible = true; this.V.show(true); this.C.obj.visible = true; const W = this.who; set(W.big, H[0] + 1.15, H[1] - 1.75, PI / 2 - 0.5); this.row = [W.peg, W.winston, W.gus, W.connie, W.robe]; this.row.forEach((p, i) => set(p, H[0] - 0.4 + B75.begun - i * B75.apart, H[1], PI / 2)); }
        if (w === "phone") { this.post.visible = true; this.house.visible = true; set(this.who.connie, Q[0] + 0.42, Q[1] - 0.62, 0.35); set(lulu, Q[0] + 0.52, Q[1] + 0.42, PI - 0.55); set(ima, Q[0] + 0.02, Q[1] + 0.98, PI - 0.75); }
    }
    stand(p, dt) { const o = p.f.obj; if (p.up) o.position.copy(p.up); else o.position.set(p.x, y(p.z), p.z); o.rotation.y = p.h; void dt; }
    /** a place on the road, in the world */
    at(x, z, up, out = new V3()) { return this.S.O.place(x, z, out, up); }
    walks(p, way, v = B75.v) { p.way = way.map(q => [...q]); p.v0 = v; }
    async runs() {
        const S = this.S, { ima, platz, lulu, who: W } = this, I = ima.f, P = platz.f, L = this.L, w = s => S.wait(s), done = () => S.when(() => !talk.speaking(), 6);
        // ── it needs weight
        S.cut("three"); P.holds({ rule: true }); P.pose("rule", 0); P.feel("aim"); L.feel("spent"); I.look(null); this.collar = 1; await w(0.5); let line = S.say("needsweight"); await w(1.9); P.holds({ rule: false }); P.feel("think"); P.pose("pats", 0.35); L.look(this.at(1.6, -1.4, 0)); await w(1.0); await line;
        // (she's had it for days)
        this.pocket = 1; await w(0.45); S.cut("pen"); this.pen.visible = true; this.offers = 1; lulu.h = PI - 0.75; platz.h = PI + 0.70; P.pose("sides", 0.5); P.feel("level"); L.look(P.B.head); L.feel("calm"); P.look(this.pen); await w(1.1); P.look(L.B.head); P.feel("oh"); await w(0.9); S.cut("says"); P.feel("level"); line = S.say("dotheleft"); await w(2.3); P.holds({ rule: true }); P.look(null); platz.h = PI; P.pose("rule", 0.6); P.feel("aim"); L.look(this.pen); this.offers = 0.55; await w(0.5); await line;
        // ── the whole house
        this.puts("house"); S.cut("house"); S.E.M.play("awnings-open", { vol: 0.0001 }); this.chain = true; const out = H[0] + B75.out; for (const p of this.row) this.walks(p, [[H[0] + 1.4, H[1]], [out - 1.4, H[1] + 0.3], [out, H[1] + 1.8], [out + 0.3, H[1] + 6.5]]); this.C.people.forEach((p, i) => { p.back = this.row.length + i; }); this.cx = B75.begun; await w(3.1);
        // …and then they let go of each other
        this.chain = false; S.cut("lets"); this.walks(W.peg, [[H[0] + 8.4, H[1] - 2], [H[0] + 8.9, H[1] - 14]], 2.8); this.walks(W.winston, [[H[0] + 4.4, H[1] - 2], [H[0] + 4.6, H[1] - 14]], 2.7); this.walks(W.gus, [[H[0] + 1.9, H[1] + 2.75]], 2.0); this.walks(W.connie, [[H[0] + 2.6, H[1] + 9], [Q[0] + 0.4, Q[1] - 0.6]], 2.2); this.walks(W.robe, [[H[0] + 3.6, H[1] - 1.9]], 1.4); await w(0.4); this.cranks = true; W.gus.does = "cranks"; S.E.M.play("awnings-open", { vol: 0.6 }); W.robe.f.feel("glad"); await w(1.3);
        // (Peg climbs into the first tow truck, and Winston into his bus: later, between the rows, each of them right before the row they lead. gets, left.js)
        // ── a receiver
        this.puts("phone"); this.cranks = false; this.rec.visible = this.cord.visible = true; this.pocket = this.offers = 0; this.pen.visible = false; W.connie.f.look(this.post); L.look(this.rec); L.feel("calm"); I.look(L.B.head); S.cut("phone"); await w(0.15); this.wants = 1; W.connie.f.look(L.B.head); await w(0.45); this.gives = true; await w(0.5); this.wants = 0; this.ear = true; L.look(null); await w(0.35); await S.say("pullyourhouse"); await w(0.3); L.pose("nods7", 0.25); await w(0.9); L.feel("warm"); L.pose("stand", 0.3); line = S.say("thankyou75"); await w(1.3); this.ear = false; this.back = true; L.look(W.connie.f.B.head); await w(0.5); await line;
        // ── horns are allowed: the three from behind, and the town before them; and then the lens goes up behind them
        this.rec.visible = this.cord.visible = false; this.back = false; this.puts("behind"); this.pocket = 0; this.offers = 0; this.pen.visible = true; this.draws = 1; for (const f of [I, P, L]) f.look(null); P.holds({ rule: true }); P.pose("rule", 0); S.cut("behind"); await w(0.3); line = S.say("hornsallowed"); await w(1.1); this.collar = this.draws = 0; this.walks(lulu, [[1.5, 2.6], [-1.6, 5.4], [-4.6, 10.5]], 4.6); S.cut("road", 1.9); await w(1.6); await line; this.skip();
    }
    /** Between two rows: Peg ("tow"), Winston ("bus"), up the step and in, and off. rode(): and back up to the three */
    gets(k) { const p = this.who[k === "tow" ? "peg" : "winston"], E = this.S.E; for (const q of this.all) q.f.obj.visible = false; this.where = "rides"; this.house.visible = true; this.V.show(true); this.V.climbs(k, p, s => E.M.play(s === "shut" ? "door-shut" : k === "tow" ? "truck-old" : "bus-goes", { vol: s === "shut" ? 0.7 : 0.55 })); }
    rode() { this.V.on = null; for (const k of ["peg", "winston"]) this.who[k].up = null; this.puts("pull"); }
    skip() { this.puts("pull"); this.pen.visible = this.rec.visible = this.cord.visible = false; this.draws = this.offers = this.pocket = this.collar = 0; this.ima.f.hand = null; this.over = true; }
    /** the lens goes up, and she isn't the hand before it any more: there are three of them */
    joins() { const p = this.lulu; Object.assign(p, { x: 0.9, z: 13.5, h: PI, v: 0 }); p.f.obj.visible = true; p.f.obj.scale.setScalar(p.size * B75.big); this.L.look(null); this.L.pose("stand", 0); this.L.feel("wonder" in (this.L.def.moods || {}) ? "wonder" : "calm"); this.walks(p, [[1.2, 5.2], [B75.last.lulu, B75.at.lulu[1]]], 6.0); this.draws = 1; this.out = true; this.collar = 1; this.cw = 0; }
    update(dt) {
        this.t += dt; const { ima, lulu, L, who: W } = this;
        this.V.update(dt); if (this.grow > 0 && this.where === "pull") { const k = B75.big * (1 + B75.last.more * this.grow); for (const p of [ima, this.platz, lulu]) p.f.obj.scale.setScalar(p.size * k); this.platz.x = lerp(B75.at.platz[0], B75.last.platz, this.grow); } for (const p of this.all) { if (!p.f.obj.visible) continue; let v = 0; if (p.way.length) { const [x, z] = p.way[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); v = Math.min(p.v0, d / dt); if (d < Math.max(0.06, v * dt)) p.way.shift(); else { p.x += dx / d * v * dt; p.z += dz / d * v * dt; const h = Math.atan2(dx, dz); p.h += Math.atan2(Math.sin(h - p.h), Math.cos(h - p.h)) * tau(dt, 9); } if (!p.way.length) v = 0; } p.v += (v - p.v) * tau(dt, 10); this.stand(p, dt); const h = p.f.obj.rotation; void h; p.f.update(dt, { walk: p.steps || p.v / (p.f.obj.scale.x / p.size) }); }
        if (this.where === "house") this.comes(dt);
        // Ima has her by the collar
        { const on = this.collar && lulu.f.obj.visible && ima.f.obj.visible && !lulu.way.length; if (on) { L.B.neck.getWorldPosition(_a); const s = L.obj.scale.y; ima.f.hand = { x: _a.x - Math.sin(lulu.h) * 0.075 * s, y: _a.y + 0.01 * s, z: _a.z - Math.cos(lulu.h) * 0.075 * s, w: this.cw = Math.min(1, (this.cw ?? 1) + dt / 0.5), left: false, g: 0.85 }; } else ima.f.hand = null; }
        this.pens(dt); if (this.where === "phone") this.phone(dt); if (W.gus.does === "cranks" && this.where === "house") { this.k = Math.min(1, (this.k || 0) + dt / 2.2); this.awn.scale.z = lerp(0.12, 1, soft(this.k)); const a = this.t * 7, g = W.gus; g.f.hand = !g.way.length && this.k < 1 ? { ...this.xyz(this.at(H[0] + 0.45, H[1] + 2.9, 1.25 + 0.16 * Math.sin(a), _b), Math.cos(a) * 0.12), w: 1, left: false, g: 0.8 } : null; if (!g.way.length) g.h = -PI / 2 + 0.2; }
    }
    xyz(v, dz = 0) { return { x: v.x, y: v.y, z: v.z + dz }; }
    /** out of the door, one behind the other, everybody's hands on the shoulders in front */
    comes(dt) {
        const R = this.row; this.cx += dt * B75.v; if (this.chain) for (let i = 0; i < R.length; i++) { const p = R[i], q = R[i - 1]; if (q) { const o = q.f.obj, s = o.scale.y; for (const [k, g] of [["hand", 1], ["hand2", -1]]) { q.f.B[g > 0 ? "armL" : "armR"].getWorldPosition(_a); p.f[k] = { x: _a.x - Math.sin(q.h) * 0.05, y: _a.y + 0.055 * s, z: _a.z - Math.cos(q.h) * 0.05, w: 1, left: g > 0, g: 0.35 }; } } } else for (const p of R) if (p.f.hand && p.does !== "cranks") p.f.hand = p.f.hand2 = null; else p.f.hand2 = null;
        const C = this.C; C.people.forEach((p, i) => { const s = this.cx - 0.4 - p.back * B75.apart; if (this.chain) { const x = Math.min(s, B75.out - 0.2); C.put(p, H[0] + x, H[1] + 0.5 * cl(x / B75.out), PI / 2); C.set(p, { armL: 1.22, armR: 1.22, stride: x < B75.out - 0.2 ? 1 : 0 }, 0.1); } else { p.g ??= [p.x, p.z, i % 2 ? 1 : -1, 1.25 + 0.10 * (i * 5 % 7)]; const g = p.g; g[4] = (g[4] || 0) + dt; const k = g[4] - i * 0.22; if (k > 0) { const a = g[2] > 0 ? 0.25 + 0.12 * (i % 4) : PI - 0.3 - 0.12 * (i % 4), u = g[3] * dt; C.put(p, p.x + Math.sin(a) * u, p.z + Math.cos(a) * u, a); C.set(p, { armL: 0, armR: 0, stride: 1.5 }, 0.15); } } p.y = y(p.z); }); C.update(dt);
    }
    pens(dt) {
        const L = this.L, p = this.pen, s = L.obj.scale.y, f = this.lulu; void dt; if (!L.obj.visible) { p.visible = false; return; } const pocket = this.pocket && !this.offers, side = -1, S = Math.sin(f.h), C = Math.cos(f.h), at = (x, up, z) => { const o = L.obj.position, X = o.x + (x * C + z * S) * s, Z = o.z + (-x * S + z * C) * s; return this.at(X, Z, up * s + o.y - y(Z), _a); };
        if (pocket) { const q = at(-0.17, 0.80, 0.10); L.hand = { ...this.xyz(q), w: 1, left: false, g: 0.5 }; return; } const w = this.offers || (this.draws ? 0.7 : 0); if (!w) { L.hand = null; return; } const q = this.offers ? at(-0.13, lerp(0.96, 1.10, w), lerp(0.24, 0.38, w)) : (this.out ? at(-0.34, 1.00, 0.20) : at(-0.20, 1.02, 0.30)); L.hand = { ...this.xyz(q), w: 1, left: false, g: 0.72 }; L.obj.updateWorldMatrix(true, true); L.socket("propR").getWorldPosition(_a); this.G.worldToLocal(_a); p.position.copy(_a); _b.set(0.35 * side, this.offers ? 0.75 : -0.55, this.offers ? 0.25 : 0.85).normalize().applyAxisAngle(UP, f.h); const long = 1.05 * lerp(1, B75.last.pen, this.where === "pull" ? this.grow || 0 : 0); if (this.out && !this.offers) _b.set(-0.30, 0.92, 0.10).normalize().applyAxisAngle(UP, f.h); else if (!this.offers) _b.multiplyScalar(-1); p.quaternion.setFromUnitVectors(UP, _b); p.position.addScaledVector(_b, -0.075 * s * long); p.scale.setScalar(s * long); p.visible = true;
    }
    /** the receiver: at Connie's ear, held out, at Lulu's ear, and back again */
    phone(dt) {
        const K = this.who.connie, L = this.L, r = this.rec, ear = (f, h, side, out) => { f.B.head.getWorldPosition(out); const s = f.obj.scale.y; out.x += (Math.cos(h) * side * 0.245 + Math.sin(h) * 0.09) * s; out.z += (-Math.sin(h) * side * 0.245 + Math.cos(h) * 0.09) * s; out.y += 0.06 * s; return out; }; const a = ear(K.f, K.h, 1, new V3()), c = ear(L, this.lulu.h, -1, new V3()), m = this.at(Q[0] + 0.62, Q[1] - 0.12, 1.12, new V3()); let to = this.ear ? c : this.gives ? m : a; if (this.back) to = m; this.rp ? this.rp.lerp(to, tau(dt, 6)) : (this.rp = to.clone()); const p = this.rp;
        const hers = this.ear || this.back || this.gives, G = this.G; L.hand = this.wants || hers ? { ...this.xyz(this.wants && !this.gives ? this.at(Q[0] + 0.62, Q[1] + 0.02, 1.02, _a) : p), w: 1, left: false, g: hers ? 0.75 : 0.15 } : null; K.f.hand = this.ear ? null : { ...this.xyz(p), w: 1, left: true, g: 0.75 }; r.position.copy(p); G.worldToLocal(r.position); r.rotation.set(0.15, this.ear ? this.lulu.h - PI / 2 : K.h + PI / 2, 0.1);
        { const A = this.at(Q[0] - 0.2, Q[1] + 0.1, 1.22, _a); G.worldToLocal(A); const B = r.position.clone().add(_b.set(0, -0.10, 0)), mid = A.clone().add(B).multiplyScalar(0.5); mid.y -= 0.22; this.cord.geometry.dispose(); this.cord.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A.clone(), mid, B), 10, 0.007, 5); }
    }
    free() { this.V.free(); this.C.obj.removeFromParent(); if (this.C.free) this.C.free("all"); this.cord.geometry.dispose(); for (const p of this.all) { p.f.hand = p.f.hand2 = null; p.f.obj.removeFromParent(); p.f.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); if (p.f.own && p.f.own.dispose) p.f.own.dispose(); } }
}
const UP = new V3(0, 1, 0); void M4;
