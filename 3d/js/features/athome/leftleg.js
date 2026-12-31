// features/athome/leftleg.js — 7.5, "THIS IS A LEG." (season 2, chapter 7; docs/next/home/cold.md): three hundred cars hold their breath. Between two buses stands the man from six, with what he has carried since April. Then under the table: ✋ a turn, and another; it fits. Up in the street it's level, and quiet all the way down to the sea; and he needs a leg.
//     const A = new After(S, { own })     S: the scene (left.js)     await A.runs() · A.update(dt, use) · A.free()
// THE TURNS: a finger in a circle, a tap or the button; four quarters. Nobody does anything: it turns by itself, more slowly. S.o.soon() is called with the first one: the next scene may load.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { ctx } from "../../core/ctx.js";
import { rumble } from "../../input.js";
import * as PP from "../fivemin/people.js";
import * as talk from "../fivemin/talk.js";
import { couchLeg, LEG } from "../fivemin/homethings.js";
import { hammering } from "../fivemin/lap.js";
import { V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { Hand } from "./hand.js";
import { shape } from "./slideshape.js";
import { HILL7 } from "./downhill.js";
import { KINDS } from "./leftview.js";
import { B75 } from "./leftstart.js";
const y = z => z * HILL7.slope;
/** bus: how large the two of them are, and where · man: from where to where he comes · turns: how many quarters · one: how long one takes · alone: so long after the last one it turns by itself · far: how far the leg still has to go in, meters */
export const A75 = { bus: [1.72, 5.7, -13.5], man: [-21, -6.4], turns: 4, one: 0.62, alone: [3.6, 1.9], far: 0.052 };
const k = B75.big;
export const SHOTSA = {
    man: { up: [0.9, 5.0, 7.6, 0.1, 1.2, -9, 60], wide: [1.6, 4.3, 7.4, 0.2, 1.4, -9, 42] },
    leg: { up: [0.35, 2.5, -1.5, 0.05, 2.30, -6.4, 40], wide: [0.55, 2.3, -1.6, 0.05, 2.25, -6.4, 32] },
    see: { up: [1.35, 2.5, -8.2, 1.35, 2.25, 0, 50], wide: [1.35, 2.3, -7.4, 1.35, 2.25, 0, 36] },
    under: { up: [0.10, -0.62, 0.66, 0, -0.17, 0, 46], wide: [0.10, -0.50, 0.60, 0, -0.17, 0, 42] },
    quiet: { up: [0.7, 5.7, 5.2, 0.35, 1.25, -5.6, 54], wide: [0.9, 5.3, 5.0, 0.55, 1.75, -5.6, 38] },
};
export class After {
    constructor(S, { own }) {
        this.S = S; const G = this.G = S.O.g, lit = S.O.H.lit({ vertexColors: true }); this.buses = [-1, 1].map(s => { const m = new THREE.Mesh(own(shape(KINDS.bus)), lit); m.frustumCulled = false; m.position.set(s * A75.bus[1], y(A75.bus[2] + 8), A75.bus[2] + 8); m.scale.setScalar(A75.bus[0]); m.visible = false; G.add(m); return m; });
        const M = this.six = PP.six(); M.obj.scale.multiplyScalar(k); M.obj.visible = false; M.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; q.castShadow = false; } }); G.add(M.obj); this.z = A75.man[0]; this.v = 0; const P = M.def.poses; P.empty = { ...P.stand, leg: undefined, L: { ...P.stand.R, h: [-P.stand.R.h[0], P.stand.R.h[1], P.stand.R.h[2]], e: [0.6, 0, -1] } };
        // under the table
        const R = this.room = makeSet({ light: "night", shadows: false, sky: "#1B1512" }), mine = x => { R.own(x); return x; }, mat = mine(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 })), mesh = L => { const m = new THREE.Mesh(mine(shape(L)), mat); m.frustumCulled = false; return m; }; R.camera.near = 0.03; R.hemi.intensity = 1.0; R.hemi.color.set("#8C7A6A"); R.hemi.groundColor.set("#C49A6A"); R.sun.color.set("#FFC68A"); R.sun.intensity = 2.1; R.sun.position.set(-1.6, -1.4, 1.8);
        const planks = []; for (let i = -4; i <= 4; i++) planks.push([i * 0.262, 0, -0.2, 0.258, 0.03, 2.6, ["#4A2E20", "#523324", "#452A1D", "#4E3022"][(i + 8) % 4]]); planks.push([0, -0.085, -0.42, 2.6, 0.085, 0.045, "#3B2418"], [-0.62, -0.085, -0.2, 0.045, 0.085, 2.6, "#3B2418"]); R.add(mesh(planks));
        R.add(mesh([[0, -0.007, 0, 0.170, 0.007, 0.170, "#7C8086"], ["c", 0, -0.013, 0, 0.034, 0.008, "#5D6168"], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ["c", a * 0.066, -0.010, b * 0.066, 0.0085, 0.004, "#B9BDC2"])])); const T = this.turned = new THREE.Group(), leg = couchLeg(); leg.position.y = -LEG; T.add(leg, mesh([["c", 0, 0, 0, 0.0135, 0.054, "#A9ADB3"], ...[0, 1, 2, 3, 4].map(i => ["c", 0, 0.006 + i * 0.010, 0, 0.0160, 0.004, "#8C9096"])])); leg.traverse(q => { if (q.isMesh) q.frustumCulled = false; }); R.add(T);
        const h = this.hand = new Hand({ size: 0.80, sleeve: 1.6 }); h.grip = { g: 0.62, ix: 0.58, th: 0.35 }; R.add(h.g); this.n = 0; this.part = 0; this.a = 0; this.idle = 0; this.beat = "";
    }
    async runs() {
        const S = this.S, B = S.B, M = this.six, w = s => S.wait(s), C = B.C, done = () => S.when(() => !talk.speaking(), 5); Object.assign(S.SHOTS, SHOTSA);
        // ── everybody stands still. And then somebody comes up between the buses
        B.puts("behind"); B.pen.visible = false; B.draws = 0; B.collar = 0; S.platz.holds({ rule: false }); S.platz.pose("sides", 0); S.O.clear = [8.6, -34, 30]; for (const b of this.buses) b.visible = true; M.obj.visible = true; M.pose("stand", 0); M.feel("puffed"); this.beat = "man"; this.goes = true;
        C.obj.visible = true; C.people.forEach((p, i) => { p.s0 ??= p.s; p.s = p.s0 * k; const s = i % 2 ? 1 : -1, z = -3.2 - 2.0 * Math.floor(i / 2); C.put(p, s * (2.75 + 0.35 * (i % 3)), z, s > 0 ? -0.5 : 0.5, y(z)); C.set(p, { armL: 0.3, armR: 0.3, stride: 0, lean: 0.06 }, 0.05); }); this.look = null; S.cut("man"); await w(1.2); this.look = M; for (const f of [S.ima, S.platz, B.L]) f.look(M.B.head); await S.when(() => !this.goes, 14); M.pose("puffs", 0.4); await w(1.5);
        S.cut("leg"); M.pose("leg", 0.55); M.feel("shows"); await w(0.75); await S.say("aleg7"); await w(0.5); S.cut("see"); B.L.look(M.leg); B.L.feel("wonder" in (B.L.def.moods || {}) ? "wonder" : "calm"); S.ima.look(M.leg); S.platz.look(M.leg); S.platz.feel("oh"); await w(1.8);
        // ── under the table
        this.beat = "under"; S.use(this.room, null); S.cut("under"); this.hears_(); await S.when(() => this.n >= A75.turns && this.part === 0, 60); S.E.fits(); rumble(0.7, 0.4, 260); S.shake = 0.012; await w(1.5);
        // ── and up in the street it's level. No edge, no lamp, no ring: only the avenue
        this.unhear(); this.beat = "quiet"; const H = S.O.H; for (const o of [H.rim, H.lamp]) if (o) o.visible = false; S.O.still = true; M.takes(false); M.pose("empty", 0); M.feel("friendly"); M.look(B.L.B.head); for (const f of [S.ima, S.platz, B.L]) f.look(M.B.head); S.use(S.room, null); S.cut("quiet"); S.E.rests(); await w(3.2); M.feel("thinks"); M.look(null); await w(0.7); await S.say("needaleg"); await w(1.0); this.over = true;
    }
    /** a finger in a circle round the leg, or a tap */
    hears_() {
        const el = document.getElementById("scene"); let id = null, a0 = 0, sum = 0, all = 0; const at = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height * 0.45, e.clientX - r.left - r.width * 0.5); }, down = e => { if (ctx.paused || e.target !== el || id !== null) return; id = e.pointerId; a0 = at(e); sum = all = 0; }, move = e => { if (e.pointerId !== id) return; const a = at(e); let d = a - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); a0 = a; sum += d; all += Math.abs(d); if (Math.abs(sum) > PI / 2) { sum = 0; this.quarter(); } }, up = e => { if (e.pointerId !== id) return; id = null; if (all < 0.35) this.quarter(); };
        window.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); this.unhear = () => { window.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); this.unhear = () => {}; };
    }
    unhear() {}
    /** a quarter of a turn (while one's still going on: the next one right after it) */
    quarter() { this.idle = 0; if (this.beat !== "under" || this.n + (this.part > 0 ? 1 : 0) >= A75.turns) return; if (this.part > 0) { this.more = true; return; } this.part = 0.0001; this.S.E.turns(this.n); rumble(0.3, 0.25, 160); if (!this.n && this.S.o.soon) this.S.o.soon(); }
    update(dt, use) {
        const M = this.six, S = this.S; if (this.beat === "man") { const d = A75.man[1] - this.z; this.v += (Math.min(2.5, d * 1.2) - this.v) * tau(dt, 4); if (d < 0.06) this.goes = false; else this.z += this.v * dt; }
        if (M.obj.visible && this.beat !== "under") { M.obj.position.set(0.1, y(this.z), this.z); M.obj.rotation.y = 0; M.update(dt, { walk: this.goes ? this.v / k : 0 }); const C = S.B.C; C.people.forEach((p, i) => { if (this.look) { const h = Math.atan2(0.1 - p.x, this.z - p.z); p.yaw += Math.atan2(Math.sin(h - p.yaw), Math.cos(h - p.yaw)) * tau(dt, 1.6 + 0.4 * (i % 3)); } }); C.update(dt); }
        if (this.beat !== "under") return; this.idle += dt; if (use) this.quarter(); if (this.idle > A75.alone[this.n ? 1 : 0]) this.quarter();
        if (this.part > 0) { this.part += dt / A75.one; if (this.part >= 1) { this.part = 0; this.n++; if (this.more || (hammering() && this.n < A75.turns)) { this.more = false; this.quarter(); } } }
        const q = this.n + soft(this.part), a = -q * PI / 2; this.turned.rotation.y = a; this.turned.position.y = -0.010 - A75.far * (1 - q / A75.turns); const t = this.part > 0 ? soft(this.part) : 0, back = this.part > 0 ? 0 : 1; this.g = lerp(this.g ?? 0, -t * 1.15 + 0.10, tau(dt, back ? 9 : 26)); const e = this.g, r = 0.062, Y = this.turned.position.y - 0.120, tip = new V3(Math.sin(e) * r, Y, Math.cos(e) * r), out = new V3(Math.sin(e + 1.15), 0, Math.cos(e + 1.15)), f = new V3(-Math.cos(e + 0.35), 0.10, Math.sin(e + 0.35)).normalize(); this.hand.put(tip, f, new V3(-Math.sin(e), 0, -Math.cos(e)), out.clone().multiplyScalar(0.82).add(new V3(0.05, -0.55, 0.1)).normalize(), new V3(0.30, -0.80, 0.50).normalize(), dt);
        S.spot = this.n < A75.turns && !this.part ? (this.w_ ||= new V3(0.17, -0.26, 0.05)) : null;
    }
    free() { this.unhear(); this.hand.free(); this.six.obj.removeFromParent(); this.six.obj.traverse(o => { if (o.isSkinnedMesh && o.skeleton) o.skeleton.dispose(); }); if (this.six.own) this.six.own.dispose(); for (const b of this.buses) b.removeFromParent(); this.room.dispose(); }
}
void cl;
