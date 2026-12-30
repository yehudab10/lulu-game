// features/fivemin/zaidy.js — ZAIDY (Mendel), 84 (chapter 6). He drove the last car, and said five minutes. People.js hands him out; how he's made: 3d/blender/fivemin/zaidy.py.
//   const z = zaidy(); in his cardigan and slippers. .obj stands on the ground; sitting too, it stays where he'll stand: the seat's front edge is 0.02 m behind it. .seat(0.46): how high it is. .rise(secs), .settle(secs): promises, and .obj doesn't move.
//   poses, sitting: sit · lean (his hands on his knees, about to)
//          standing: stand · walk · no (in the bus door, his right hand on the pole, turned back to her on his left; .look(her)) · wade, hold (a rope in his left hand, water round his ankles: wading.js) · knock (three, then he waits with his hand half up) · waits (his hand's come down) · cup (both hands round something hot; .glass(true))
//   moods: kind · hears (his name) · no (quiet, and that's that) · almost (he'd like to say it) · swallows (and doesn't) · sorry · five (as he was at twenty) · moved · hot
//   .silence(secs): he looks, almost says something, and doesn't. A promise. As often as you like; it's never quite the same.
import * as THREE from "three";
import { Folk } from "./acting.js";
import { models } from "../../models.js";
import { inWater } from "./wading.js";
const sin = Math.sin, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = clamp(k), k * k * (3 - 2 * k)), both = f => ({ L: f("L", 1), R: f("R", -1) });
// (he was taller once: it's in his back, a little, and not in his head)
const B0 = { spine: [0.05, 0, 0], chest: [0.10, 0, 0], neck: [0.02, 0, 0], head: [-0.14, 0, 0], fL: [0.082, 0, 0.026, 0.22, 0], fR: [-0.082, 0, -0.012, -0.24, 0] }, SIDES = both((s, g) => ({ h: [g * 0.266, 0.806, 0.060], e: [g * 0.6, 0, -1], g: 0.34, free: true }));
const SEAT = 0.46, S0 = { sit: true, hips: [0, -0.190, -0.225], spine: [0.04, 0, 0], chest: [0.12, 0, 0], neck: [0.02, 0, 0], head: [-0.14, 0, 0], fL: [0.105, 0, 0.115, 0.16, 0], fR: [-0.100, 0, 0.060, -0.18, 0], ...both((s, g) => ({ h: [g * 0.120, 0.668, 0.060], e: [g, -0.1, -0.7], f: [-0.22 * g, -0.22, 0.92], p: [0, -0.97, -0.22], g: 0.26 })) };
const ZAIDY = {
    name: "Zaidy", still: "stand", seat: "sit", mood: "kind", eager: 0.8, step: { stride: 0.44, lift: 0.032, bob: 0.008, sway: 0.016, roll: 0.026, wide: 0.066, out: 0.18, long: 0.4 },
    moods: {
        kind: { smile: 0.34, squint: 0.24, sad: 0.16, browL: 0.14, browR: 0.22, head: [0, 0, 0.03] },
        // his own name, in her voice, from behind
        hears: { wide: 0.22, browL: 0.50, browR: 0.38, open: 0.06, head: [-0.02, 0, 0] },
        // not loud, not angry: it's been decided, sixty years ago
        no: { press: 0.62, mad: 0.30, heavy: 0.10, squint: 0.16, sad: 0.10, browL: 0.02, browR: 0.12, head: [0.05, 0, 0] },
        almost: { open: 0.36, oo: 0.10, sad: 0.72, wide: 0.12, browL: 0.50, browR: 0.42, head: [-0.02, 0, 0] },
        swallows: { press: 0.78, sad: 0.58, heavy: 0.22, squint: 0.12, browL: 0.22, browR: 0.16, head: [0.05, 0, 0.02] },
        sorry: { sad: 0.92, heavy: 0.30, frown: 0.26, press: 0.15, browL: 0.20, browR: 0.20, head: [0.09, 0, 0.05] },
        five: { smile: 0.62, smirk: 0.55, squint: 0.30, glad: 0.25, browL: 0.90, browR: 0.30, head: [-0.05, 0, -0.07] },
        moved: { smile: 0.40, sad: 0.85, squint: 0.42, press: 0.30, browL: 0.35, browR: 0.35, head: [0.02, 0, 0.05] },
        hot: { oo: 0.55, squint: 0.30, browL: 0.35, browR: 0.35, head: [0.06, 0, 0] },
    },
    poses: {
        stand: { ...B0, ...SIDES }, walk: { ...B0, spine: [0.07, 0, 0], ...SIDES }, sit: S0,
        lean: { ...S0, hips: [0, -0.170, -0.110], spine: [0.26, 0, 0], chest: [0.20, 0, 0], head: [-0.36, 0, 0], ...both((s, g) => ({ h: [g * 0.135, 0.640, 0.095], e: [g, 0.4, -0.7], f: [-0.15 * g, -0.45, 0.88], p: [0, -0.9, -0.45], g: 0.24 })) },
        // in the bus door: out there the water; behind him, on his left, "Mendel. Sit down."
        no: { ...B0, turn: [0, 0.22, 0], spine: [0.04, 0.16, 0], chest: [0.08, 0.20, 0], neck: [0.02, 0.10, 0], head: [-0.12, 0.16, 0], fL: [0.090, 0, -0.030, 0.42, 0], fR: [-0.080, 0, 0.070, -0.08, 0], L: { ...SIDES.L, h: [0.262, 0.808, 0.030], g: 0.45, free: false }, R: { h: [-0.260, 1.150, 0.265], e: [-1, -0.7, -0.1], f: [0.55, 0.10, 0.75], p: [0.80, 0, -0.60], g: 0.86, ix: 0.84, th: 0.85 } },
// through the water, first of five. His back's straighter than indoors
        ...inWater("zaidy", { ...B0, spine: [0.05, 0, 0], chest: [0.05, 0, 0], head: [-0.09, 0, 0] }, [0.232, 0.862, 0.052], { h: [-0.276, 0.822, 0.066], e: [-0.7, 0, -1], f: [0.10, -0.86, 0.50], p: [0.94, 0, -0.10], g: 0.62, ix: 0.58, th: 0.5, free: true }),
        knock: { ...B0, hips: [0, -0.004, 0.012], spine: [0.07, 0, 0], L: { ...SIDES.L, free: false }, R: { h: [-0.135, 1.165, 0.335], e: [-1, -0.9, -0.2], f: [0.10, 0.45, 0.88], p: [0.25, -0.85, 0.42], g: 0.92, ix: 0.86, th: 0.8 }, live(S, t) { const q = (t - 0.35) / 0.46, k = q > 0 && q < 3 ? Math.pow(Math.max(0, sin((q % 1) * Math.PI)), 3) : 0, w = ease((t - 2.1) / 0.8); S.R.h[2] += 0.050 * k - 0.075 * w; S.R.h[1] -= 0.075 * w; S.R.g = 0.92 - 0.42 * w; S.R.ix = 0.86 - 0.46 * w; } },
        waits: { ...B0, head: [-0.17, 0, 0], L: { h: [0.092, 0.908, 0.252], e: [1, -0.2, -0.6], f: [-0.88, -0.12, 0.22], p: [0, -0.22, -0.97], g: 0.42, th: 0.3 }, R: { h: [-0.082, 0.892, 0.222], e: [-1, -0.2, -0.6], f: [0.92, -0.06, 0.20], p: [0, -0.10, -0.99], g: 0.55, th: 0.5 } },
        cup: { ...B0, ...both((s, g) => ({ h: [g * 0.082, 1.060, 0.235], e: [g, -0.8, -0.4], f: [-0.40 * g, 0.42, 0.72], p: [-0.90 * g, 0, -0.42], g: 0.42, ix: 0.40, th: 0.55 })), live(S, t) { const q = t % 6.5, k = ease((q - 2.4) / 0.9) * (1 - ease((q - 4.4) / 0.9)); for (const s of "LR") { S[s].h[1] += 0.135 * k; S[s].h[2] -= 0.030 * k; } S.head[0] += 0.10 * k; } },
    },
};
const GLASS = () => { const g = new THREE.Group(), v = (x, y) => new THREE.Vector2(x, y), a = new THREE.Mesh(new THREE.LatheGeometry([v(0, 0.004), v(0.028, 0.004), v(0.030, 0), v(0.033, 0.045), v(0.036, 0.088), v(0.034, 0.088), v(0.031, 0.045), v(0.028, 0.008)], 18), new THREE.MeshStandardMaterial({ color: "#dfeaf0", roughness: 0.12, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false })), b = new THREE.Mesh(new THREE.CylinderGeometry(0.0325, 0.0290, 0.062, 18), new THREE.MeshStandardMaterial({ color: "#a8551c", roughness: 0.2, emissive: "#5a2408", emissiveIntensity: 0.35 })); b.position.y = 0.038; g.add(b, a); g.name = "TeaGlass"; return g; };
class Zaidy extends Folk {
    /** (the lock over his forehead: last in the list, and left out where shadows are drawn. So near his skin its shadow was a row of teeth) */
    wear(o) { const P = this.info.parts; if (Object.keys(P).pop() !== "lock") { const q = P.lock; delete P.lock; P.lock = q; } super.wear(o); const m = this.bodyMesh, n = m.geometry.index.count - P.lock[1]; m.onBeforeShadow = () => m.geometry.setDrawRange(0, n); m.onAfterShadow = () => m.geometry.setDrawRange(0, Infinity); return this; }
    /** how high the seat is, in metres */
    seat(h = SEAT) { this.sh = h - SEAT; return this; }
    bend(S) { const d = this.sh; if (!d || !this.sitting) return; S.hips[1] += d; for (const s of "LR") S[s].h[1] += d; }
    async rise(secs = 1.9) { this.pose("lean", secs * 0.42); await this.wait(secs * 0.46); this.pose("stand", secs * 0.52); await this.wait(secs * 0.54); return this; }
    async settle(secs = 1.8) { this.pose("lean", secs * 0.55); await this.wait(secs * 0.57); this.pose("sit", secs * 0.42); await this.wait(secs * 0.43); return this; }
    wait(s) { return new Promise(r => { this.due = [s, r]; }); }
    async silence(secs = 6) { const n = this.quiet = {}, on = () => this.quiet === n; this.feel("almost"); await this.wait(secs * (0.30 + 0.12 * Math.random())); if (!on()) return this; this.feel("swallows"); await this.wait(secs * 0.24); if (!on()) return this; this.feel("almost"); await this.wait(secs * 0.14); if (on()) { this.feel("swallows"); await this.wait(secs * 0.2); } return this; }
    glass(on = true) { if (on && !this.tea) this.obj.add(this.tea = GLASS()); if (this.tea) this.tea.visible = !!on; this.after(); return this; }
    update(dt, o) { super.update(dt, o); const a = this.due; if (a && (a[0] -= dt) <= 0) { this.due = null; a[1](); } this.after(); }
    after() { if (!this.tea || !this.tea.visible) return; const W = this.world(), a = W.propL.p, b = W.propR.p; this.tea.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - 0.045, (a.z + b.z) / 2); this.tea.rotation.x = -0.10 - 0.9 * clamp((a.y - 1.13) / 0.10); }
}
export function zaidy() { const z = new Zaidy(models.fiveZaidy, ZAIDY); z.update(0, {}); return z; }
