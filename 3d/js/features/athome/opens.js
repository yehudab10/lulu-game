// features/athome/opens.js — HER WALL COMES OFF (chapter 1, 1.7): forty seconds, twenty of them without a word. The sidewalk from above, one looks up, then all of them; a line of light runs round a piece of the front;
// it swings out like a cupboard's door and the low sun goes in; the whole house; the crane's arm comes over the roof and lets its hook down past all fourteen floors. And then the roof, where somebody's eating (1.8).
//     const O = new Opens(N)      N: hook.js · O.update(dt) → false when it's over · O.t: where it is, in seconds; nothing here needs the player
import * as THREE from "three";
import { H } from "./front.js";
import { AT, SEAT } from "./crane.js";
import { RIG } from "./hookrig.js";
import { isWide } from "./still.js";
import { tone, noise } from "./sound.js";
import { rumble } from "../../input.js";
import * as talk from "../fivemin/talk.js";
const V = THREE.Vector3, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, soft = k => (k = clamp(k), k * k * (3 - 2 * k)), span = (t, a, b) => clamp((t - a) / (b - a)), T0 = H.top, MID = [0, T0 + 1.35, 0];
/** when, in seconds */
export const AT_ = { one: 1.5, all: 3.0, line: 6.4, clack: 9.6, opens: 10.3, open: 17.2, back: 16.6, whole: 20.6, arm: 18.6, over: 22.4, down: 22.6, low: 27.0, words: 27.2, roof: 32.4, box: 36.6, end: 39.6 };
export class Opens {
    constructor(N) {
        this.N = N; this.t = 0; this.did = new Set(); const S = N.walk; S.film(true); N.front.opens(0); N.front.line(0); N.crane.swing = 0; N.lulu.obj.visible = false; N.boxed = false; N.chain.visible = false; this.birds(); this.at = new V(0, T0 + 1.4, 0); N.two.do("bounce"); this.k = N.kaminer; this.k.obj.position.set(-0.30, 0, 3.66); this.k.obj.rotation.y = -0.08; this.k.pose("back", 0); this.look(0);
    }
    once(n, f) { if (!this.did.has(n)) { this.did.add(n); f(); } }
    birds() { const g = new THREE.BufferGeometry(), P = [], q = (a, b, c) => P.push(...a, ...b, ...c); for (const s of [-1, 1]) { q([0, 0, 0.10], [0, 0, -0.10], [s * 0.20, 0.10, 0.02]); q([0, 0, -0.10], [s * 0.36, 0.14, -0.08], [s * 0.20, 0.10, 0.02]); } q([0, 0.03, 0.22], [-0.05, 0, 0], [0.05, 0, 0]); q([-0.05, 0, 0], [0, 0, -0.26], [0.05, 0, 0]); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const m = this.flock = new THREE.InstancedMesh(this.N.own(g), this.N.own(new THREE.MeshLambertMaterial({ color: "#C9C6CE", side: THREE.DoubleSide, emissive: "#4A3A34" })), 22); m.frustumCulled = false; m.visible = false; this.N.set.add(m); this.B = Array.from({ length: 22 }, (_, i) => { const r = (i * 0.618) % 1, q_ = (i * 0.377) % 1; return { x: -3.6 + 7.2 * r, y: i % 3 ? H.y1 + 0.1 : -0.15, late: q_ * 0.7, vx: (r - 0.42) * 6.5 - 1.2, vy: 3.2 + 2.8 * q_, vz: 3.0 + 4.2 * ((i * 0.23) % 1), ph: i }; }); }
    fly(t) { const m = this.flock; m.visible = t > 0 && t < 7; if (!m.visible) return; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); this.B.forEach((b, i) => { const u = Math.max(0, t - b.late), f = Math.sin(u * 24 + b.ph) * 1.3; e.set(-0.35, Math.atan2(b.vx, b.vz), 0, "YXZ"); q.setFromEuler(e); M.compose(new V(b.x + b.vx * u * (0.6 + 0.4 * Math.min(1, u)), T0 + b.y + b.vy * u - 0.25 * u * u, 0.45 + b.vz * u), q, new V(1, u > 0 ? f : 0.3, 1)); m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; }
    update(dt) {
        const N = this.N, t0 = this.t, t = this.t += dt, F = N.front, S = N.walk, A = AT_;
        if (t > A.one) this.once("one", () => { S.c.first(this.at, [-3.6, 5.7]); }); if (t > A.all) this.once("all", () => { S.c.all(this.at, 2.0); N.two.look(this.at.clone()); N.two.do("sit"); this.k.look(this.at.clone()); noise(1.6, 0.05, 700); });
        // the line, up, across, down, and along the sill
        const k = span(t, A.line, A.clack - 0.25), end_ = F.line(k < 1 ? k * k * (1.6 - 0.6 * k) : 1, 1 - span(t, A.opens + 0.6, A.opens + 2.2)), end = k < 1 && end_; if (end && k > 0) { if ((this.dt_ = (this.dt_ || 0) - dt) < 0) { this.dt_ = 0.045; tone(520 + 700 * k, 0.16, "sine", 0.020, 560 + 760 * k); for (let i = 0; i < 2; i++) N.fx.emit(end[0] + (Math.random() - 0.5) * 0.2, end[1], 0.35, (Math.random() - 0.5) * 0.9, -0.2 + Math.random() * 0.5, 0.6 + Math.random() * 0.8, 0.05 + Math.random() * 0.06, 1.3, i ? "#E9CFAE" : "#C99878", 1.6); } }
        if (t > A.clack) this.once("clack", () => { tone(64, 0.5, "sine", 0.55, 34); tone(180, 0.16, "square", 0.10, 90); noise(0.10, 0.45, 900); noise(0.5, 0.22, 200, 0.05); rumble(0.8, 0.6, 220); N.shake = 0.10; for (let i = 0; i < 46; i++) { const s = Math.random(), e = Math.floor(Math.random() * 4), x = e % 2 ? (s - 0.5) * 2 * H.a : (e ? 1 : -1) * H.a, y = e % 2 ? (e > 1 ? H.y1 : H.y0) : lerp(H.y0, H.y1, s); N.fx.emit(x, T0 + y, 0.3, (Math.random() - 0.5) * 1.8, Math.random() * 0.8, 0.8 + Math.random() * 1.8, 0.07 + Math.random() * 0.10, 1.8, Math.random() > 0.4 ? "#E7D0B2" : "#B98A6C", 1.4); } this.up = t; for (let i = 0; i < 9; i++) noise(0.05, 0.05, 900 + i * 60, 0.1 + i * 0.07); });
        if (this.up) this.fly(t - this.up);
        // it swings out, slowly: a jerk first, then all by itself, and lies down flat beside the opening like a cupboard's door
        const u = span(t, A.opens, A.open), a = t < A.opens ? 0 : 0.045 * soft(span(t, A.opens, A.opens + 0.4)) + (PI - 0.07) * soft(span(t, A.opens + 0.7, A.open)) ** 1.15; F.opens(a); if (u > 0 && u < 1 && (this.gr = (this.gr || 0) - dt) < 0) { this.gr = 0.11; const f = 58 + 16 * Math.sin(t * 1.7); tone(f, 0.17, "sawtooth", 0.030 * Math.sin(u * PI), f * 0.97); if (Math.random() < 0.3) tone(260 + 90 * Math.random(), 0.16, "triangle", 0.018, 230); } if (t > A.open - 0.12) this.once("lies", () => { tone(74, 0.35, "sine", 0.35, 42); noise(0.10, 0.22, 420); N.shake = Math.max(N.shake, 0.05); });
        // and the sun goes in: a chord that opens with it
        if (t > A.opens + 1.5) this.once("sun", () => [[196, 0], [293.7, 0.5], [392, 1.1], [493.9, 1.8], [587.3, 2.6]].forEach(([f, w]) => { tone(f, 4.6 - w * 0.5, "sine", 0.045, 0, w); tone(f * 2, 3.2, "sine", 0.012, 0, w + 0.1); }));
        // the arm over the roof, the hook past all the floors
        N.crane.swing = soft(span(t, A.arm, A.over)); if (t > A.arm && t < A.over && (this.mo = (this.mo || 0) - dt) < 0) { this.mo = 0.1; tone(92, 0.14, "sawtooth", 0.022, 95); } const d = span(t, A.down, A.low), y = lerp(H.roof + 3.2, RIG.hang, d < 1 ? soft(d) * 0.7 + d * d * 0.3 : 1); this.hook = new V(N.rig.x, y, lerp(2.6, N.plane, soft(d))); if (d > 0 && d < 1) { const f = Math.floor((H.roof - y) / H.fl); if (f !== this.fl) { this.fl = f; noise(0.05, 0.05, 1500); tone(330 - f * 9, 0.07, "sine", 0.045, 300 - f * 9); } }
        if (t > A.down) this.once("room", () => { S.c.push = [{ x: -0.6, z: 5.6, w: 3.9, d: 5.4 }, { x: -0.30, z: 3.66, r: 0.45 }]; }); if (t > A.low) this.once("low", () => { S.out.front_.visible = false; }); if (t > A.low) this.once("low2", () => { tone(560, 0.5, "sine", 0.05); noise(0.05, 0.10, 1600); N.two.look(null); N.two.do("sit"); });
        if (t > A.words) this.once("words", () => { this.clear(); talk.say("isthatallowed", 0.55).then(() => { this.k.look(null); }); talk.say("bulknight"); }); if (t > A.words + 0.2 && talk.speaking() === "kaminer") this.k.look(null);
        if (t > A.roof) this.once("roof", () => { N.marisol.look(null); S.c.back(); }); if (t > A.roof + 0.7) this.once("eats", () => { N.marisol.pose("talk", 0.35); talk.say("imeating"); }); if (t > A.box - 0.6) this.once("chews", () => N.marisol.pose("eat", 0.5)); if (t > A.box) this.once("box", () => { N.lulu.obj.visible = true; N.boxed = true; N.boxT = t; N.eyes = new V(-1.0, T0 + 3.0, 5); N.chain.visible = true; S.c.push = []; S.film(false); N.two.do("bounce"); this.k.obj.visible = true; this.k.obj.position.set(2.6, 0, 1.5); this.k.pose("back", 0); });
        this.look(dt, t0); return t < A.end;
    }
    /** seven pictures, four cuts */
    look() {
        const N = this.N, t = this.t, A = AT_, w = isWide(), c = N.cam, S = (p, l, f, sun = 13) => { const s = N.shake; c.position.set(p[0] + Math.sin(t * 61) * s, p[1] + Math.sin(t * 53) * s, p[2]); c.lookAt(...l); if (Math.abs(c.fov - f) > 0.01) { c.fov = f; c.updateProjectionMatrix(); } N.light(l[0], l[1], l[2], sun); }, mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
        if (t < A.line - 0.3) { const k = soft(span(t, 1.8, A.line - 0.2)); return w ? S([-5.4, lerp(6.6, 12.5, k), 1.1], [-4.6, 0.6, lerp(6.2, 6.6, k)], 54, 14) : S([-4.3, lerp(6.8, 15.5, k), 1.1], [-3.7, 0.6, lerp(5.0, 6.6, k)], 60, 14); }
        if (t < A.back + 4.6) {
            // the piece of wall, from the air; a slow drift to the left, so that one sees in; then farther and farther back
            const k = soft(span(t, A.line - 0.3, A.back)), b = soft(span(t, A.back, A.whole)), b2 = Math.pow(b, 1.4), near = w ? [lerp(0.8, -2.6, k), T0 + lerp(0.2, 2.0, k), lerp(11.6, 10.4, k)] : [lerp(1.0, -2.9, k), T0 + lerp(-0.6, 2.4, k), lerp(20.5, 18.2, k)], far = w ? [-10, 20, 86] : [-7, 25, 70]; return S(mix(near, far, b2), mix([0, T0 + 1.3, 0], [0, w ? 29.5 : 27.0, 0], soft(b)), w ? lerp(38, 46, b) : lerp(46, 50, b), lerp(9, 33, soft(b)));
        }
        if (t < A.words) { // down with the hook
            const k = span(t, A.back + 4.6, A.low), g = N.view(), y = this.hook.y, q = soft(span(t, A.back + 4.6, A.low - 0.4)), far = w ? [-10, 20, 86] : [-7, 25, 70], p = [N.rig.x, y + (w ? 0.9 : 2.2), w ? 19 : 25], e = soft(span(t, A.low - 1.6, A.low + 0.1)), st = [N.rig.x, g.street.y, g.street.d], l = mix(mix([0, w ? 29.5 : 27, 0], [N.rig.x, y - 0.6, 0], soft(k * 2.2)), [N.rig.x, g.street.look, 0], e); return S(mix(mix(far, p, q), st, e), l, lerp(lerp(w ? 46 : 50, w ? 40 : 50, q), g.fov, e), lerp(33, 15, q));
        }
        if (t < A.roof) { const k = span(t, A.words, A.roof); return w ? S([lerp(-0.3, -0.6, k), 1.55, 8.2], [-0.85, 1.12, 4.2], 34, 12) : S([lerp(-0.55, -0.75, k), 1.50, 8.35], [-0.88, 1.22, 4.2], 55, 12); }
        if (t < A.box) { const k = span(t, A.roof, A.box), [x, y, z] = SEAT; return w ? S([x + lerp(1.7, 1.3, k), y + 1.15, z + 3.5], [x + 0.35, y + 0.72, z], 38, 12) : S([x + lerp(1.0, 0.7, k), y + 1.25, z + 4.3], [x + 0.1, y + 0.62, z], 40, 12); }
        // the box is in her hands. (The hook hangs right over the couch)
        const g = N.view(), k = soft(span(t, A.box + 1.0, A.end)), [x, y, z] = N.lulu.obj.position.toArray(), a = [x + 1.5, y + 1.7, 3.6], b = [N.rig.x, g.street.y, g.street.d]; if (t < A.box + 1.5) return S(a, [x + 0.35, y + 0.95, z], w ? 40 : 46, 12); const q = soft(span(t, A.box + 1.5, A.end)); const m = mix(a, b, q); m[0] += 3.0 * Math.sin(Math.pow(q, 0.6) * PI); return S(m, mix([x + 0.35, y + 0.95, z], [N.rig.x, g.street.look, 0], soft(q * 1.15)), lerp(w ? 40 : 46, g.fov, q), 15);
    }
    /** (a cut: nobody stands between the lens and the couch) */
    clear() { for (const p of this.N.walk.c.people) if (!p.still && p.z > 3.0 && Math.abs(p.x + 0.7) < 2.5) { p.x = -0.7 + (p.x < -0.7 ? -1 : 1) * (2.6 + p.mind * 2); p.to = null; p.t = 3; p.does = "stand"; p.seat = null; } }
    free() { this.flock.removeFromParent(); }
}
