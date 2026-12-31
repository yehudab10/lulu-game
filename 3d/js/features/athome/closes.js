// features/athome/closes.js — THE WALL GOES BACK (chapter 1, 1.9): twenty seconds, and nobody says anything. Clack. From the air one sees the whole room, everything in a heap, Lulu in the middle; the piece of wall comes round, past
// the lens, dark. And then the same picture from exactly the same place, only that now the light comes in through a window (settle.js, 1.10).
//     const C = new Closes(N, S)      N: hook.js · S: settle.js, ready and not yet begun. As long as this lasts everything that's in S stands in N's picture, so that it's the same room to the centimeter · C.update(dt) → false when it's over
//     dark(k, s)      0 … 1: how dark it is over the picture (whoever comes next takes it away again) · s 0 … 1: like a shadow that comes in from the right instead
import * as THREE from "three";
import { H } from "./front.js";
import { shot, isWide } from "./still.js";
import { tone, noise } from "./sound.js";
import { rumble } from "../../input.js";
const V = THREE.Vector3, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = clamp(k), k * k * (3 - 2 * k)), span = (t, a, b) => clamp((t - a) / (b - a));
/** when, in seconds. up: the box goes back to where it came from · goes … shut: the wall · near: the lens is where the still picture is taken from */
export const AT = { up: 0.3, gone: 2.8, clack: 2.6, goes: 3.0, near: 7.4, shut: 11.6, end: 12.15 };
/** The living room's floor in the regular game's meters is this far behind the front (hook.js) */
export const BACK = -2.8 - 0.36;
export const dark = (k, s = null) => { let e = document.getElementById("ahDark"); if (!e) { if (!(k > 0)) return; e = document.createElement("div"); e.id = "ahDark"; e.style.cssText = "position:fixed;inset:0;background:#0b0807;z-index:20;pointer-events:none"; document.body.appendChild(e); } e.style.background = s != null && s < 1 ? `linear-gradient(to left, #0b0807 ${s * 150 - 50}%, rgba(11,8,7,0) ${s * 150}%)` : "#0b0807"; e.style.opacity = clamp(k); e.style.display = k > 0 ? "" : "none"; };
export class Closes {
    constructor(N, S) {
        Object.assign(this, { N, S, t: 0, did: new Set() }); this.sx = -S.flat.plan.lx; const g = this.g = new THREE.Group(); g.position.set(-this.sx, H.top, BACK); N.set.add(g); this.from = [...S.set.scene.children].filter(o => !o.isLight && !o.isCamera && o.type !== "Object3D"); for (const o of this.from) g.add(o); this.shade = [S.flat.shade, S.flat.patch].filter(Boolean).map(o => [o, o.visible, o.castShadow]); for (const [o] of this.shade) o.visible = o.castShadow = false;
        // (theirs for hers: what lay in a heap over there is exactly where she finds it in a moment)
        N.flat.g.visible = N.hers.visible = false; for (const p of N.rig.pieces) if (p.at === "in" || p.at === "hook") p.g.visible = false; N.lulu.obj.visible = false; N.two.obj.visible = false; N.chain.visible = false; for (const q of N.crane.sling) q.visible = false; this.arm = 0; this.box0 = new V(N.lx + 0.3, H.top + 0.12, -0.35);
        const c = N.set.camera, w = isWide(), a = new THREE.PerspectiveCamera(); shot(a, S.still.x, 0, w); this.to = { p: a.position.clone().add(g.position), q: a.quaternion.clone(), f: a.fov }; c.near = 0.05; c.updateProjectionMatrix(); a.position.set(w ? 1.4 : 0.5, H.top + (w ? 5.6 : 6.4), w ? 11.2 : 15.0); a.lookAt(w ? 0.3 : 0.1, H.top + 0.6, -2.4); this.fr = { p: a.position.clone(), q: a.quaternion.clone(), f: w ? 42 : 50 };
        this.hemi = N.set.hemi.intensity; this.sun = N.set.sun.intensity; this.pass = Math.atan2(this.to.p.z, H.a - this.to.p.x); this.end = new V(); this.update(0);
    }
    once(n, f) { if (!this.did.has(n)) { this.did.add(n); f(); } }
    update(dt) {
        const { N, S } = this, t = this.t += dt, A = AT;
        // the box, up on its wire; the crane's arm, back over the roof
        const u = span(t, A.up, A.gone), b = N.box_, y = 8.5 * u * u; b.visible = N.wire.visible = N.wire2.visible = u < 1; b.position.set(this.box0.x - 0.6 * u + 0.08 * Math.sin(t * 4) * u, this.box0.y + y, this.box0.z + 0.6 * u); b.rotation.set(0.1, 0.4 + t * 0.7 * u, 0.12 * Math.sin(t * 3.1)); this.arm = soft(span(t, 0.4, 4.2)); if (u > 0 && u < 1 && (this.w = (this.w || 0) - dt) < 0) { this.w = 0.09; noise(0.05, 0.03, 1700 + 900 * u); }
        // clack, a jerk, and round it comes, slowly, by itself; the last bit of it falls to
        if (t > A.clack) this.once("clack", () => { tone(64, 0.5, "sine", 0.55, 34); tone(180, 0.16, "square", 0.10, 90); noise(0.10, 0.45, 900); rumble(0.7, 0.5, 200); }); const k = span(t, A.goes, A.shut), a = t < A.goes ? PI - 0.025 - 0.03 * soft(span(t, A.clack, A.goes)) : (PI - 0.055) * (1 - (0.75 * soft(k) + 0.25 * k * k)); N.front.opens(Math.max(0, a)); this.a = a; if (k > 0 && k < 1 && (this.gr = (this.gr || 0) - dt) < 0) { this.gr = 0.11; const f = 62 - 14 * k + 6 * Math.sin(t * 1.7); tone(f, 0.17, "sawtooth", 0.030 * Math.sin(clamp(k * 1.1) * PI), f * 0.97); if (Math.random() < 0.3) tone(250 + 90 * Math.random(), 0.16, "triangle", 0.018, 230); }
        if (t > A.shut) this.once("shut", () => { tone(58, 0.7, "sine", 0.6, 30); tone(140, 0.2, "square", 0.08, 70); noise(0.12, 0.5, 700); noise(0.6, 0.18, 180, 0.05); rumble(0.9, 0.6, 260); });
        // the light goes with it
        const l = soft(span(a, 0.12, 1.7)); N.set.hemi.intensity = this.hemi * lerp(0.22, 1, l); N.set.sun.intensity = this.sun * lerp(0.35, 1, l); const s = span(this.pass + 0.75 - a, 0, 0.70); dark(s > 0 ? 1 : 0, s);
        // she looks after the box, then at her wall
        const L = S.L, e = this.end.set(H.a - Math.cos(a) * 4.6, H.top + 1.5, Math.sin(a) * 4.6 + 0.2); L.look(t < 2.2 ? b.position : t < 3.6 ? null : e); L.update(dt, { walk: 0, mood: t < 3 ? "smile" : k < 0.75 ? "awe" : "calm" }); S.stuff.tick(S.t + t, dt, {});
        const c = N.set.camera, q = soft(span(t, 1.2, A.near)), m = this.fr, n = this.to; c.position.lerpVectors(m.p, n.p, q); c.position.x += 1.1 * Math.sin(q * PI) * (isWide() ? 0.3 : -0.2); c.quaternion.slerpQuaternions(m.q, n.q, soft(q)); const f = lerp(m.f, n.f, q); if (Math.abs(c.fov - f) > 1e-3) { c.fov = f; c.updateProjectionMatrix(); } N.light(0, H.top + 1.4, 0, lerp(13, 9, q));
        return t < A.end;
    }
    /** Everything back to where it belongs */
    free() { if (this.freed) return; this.freed = true; for (const o of this.from) this.S.set.scene.add(o); for (const [o, v, s] of this.shade) { o.visible = v; o.castShadow = s; } this.S.L.look(null); this.g.removeFromParent(); }
}
