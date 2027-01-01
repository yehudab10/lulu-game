// features/fivemin/trailkit.js — WHAT 5.1 TO 5.4 SHARE: pictures measured from the cart, wherever it stands (l: to its left, y: up, f: forward), waiting in the story's time, a coin on its way into her hand, the sweeper.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { models, registerModels } from "../../models.js";
import * as P from "./props.js";
import { HANDLE } from "./cart.js";
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, _a = new V3(), _b = new V3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion();
export const ease = k => (k = cl(k), k * k * (3 - 2 * k)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** A place seen from p = { x, z, h }: l metres to the left, f metres ahead. */
export const from = (p, l, f) => [p.x + Math.cos(p.h) * l + Math.sin(p.h) * f, p.z - Math.sin(p.h) * l + Math.cos(p.h) * f];

/** Both hands on the handle of the cart. */
export function handsOn(f, cart) { const o = cart.obj.matrixWorld; for (const [k, s] of [["hand", 1], ["hand2", -1]]) { _a.set(HANDLE.x * s, HANDLE.y, HANDLE.z).applyMatrix4(o); f[k] = { x: _a.x, y: _a.y, z: _a.z, w: 1, left: s > 0, g: 0.8 }; } }

/** PICTURES. shots: { name: { t: [[l, y, f], [l, y, f], fov], w: the same sideways, to: { t, w }, sec: how long it drifts there } }; pose(): what they're measured from; W(x, z): into the scene's own metres.
 *  .aim(name, sec): cut, or over in so many seconds · .follow(fn, sec): somebody else's lens from now on, fn(dt, cam) */
/** by: { t: p → [left, ahead] } in a shot (w: sideways): it counts from there instead of from the cart (somebody who doesn't always stand in the same spot). */
export class Eye {
    constructor(shots, pose, W) { Object.assign(this, { shots, pose, W, name: "", t: 0, sec: 0, k: null, fn: null, was: null }); }
    aim(name, sec = 0) { this.keep(sec); this.name = name; this.fn = null; this.t = 0; this.p = { ...this.pose() }; }
    follow(fn, sec = 0) { this.keep(sec); this.fn = fn; this.name = ""; this.t = 0; }
    keep(sec) { this.sec = sec; this.was = sec && this.last ? { p: this.last.p.clone(), q: this.last.q.clone(), f: this.last.f } : null; }
    look(dt, cam) {
        this.t += dt; if (this.fn) this.fn(dt, cam); else { const S = this.shots[this.name]; if (!S) return; const k = cam.aspect < 1 ? "t" : "w", s = S[k], e = S.to && S.to[k], d = S.to ? ease((this.t - this.sec) / S.sec) : 0, g = S.by && S.by[k] ? S.by[k](this.p) : null, sh = this.sh; if (g) { if (!sh || sh.n !== this.name) this.sh = { n: this.name, v: g }; else { sh.v[0] += (g[0] - sh.v[0]) * tau(dt, 2); sh.v[1] += (g[1] - sh.v[1]) * tau(dt, 2); } } else this.sh = null; const [gl, ga] = g ? this.sh.v : [0, 0], at = (v, o) => { const [x, z] = from(this.p, v[0] + gl, v[2] + ga), q = this.W(x, z); return o.set(q[0], v[1], q[1]); }; at(s[0], _a); at(s[1], _b); let f = s[2]; if (e) { _a.lerp(at(e[0], new V3()), d); _b.lerp(at(e[1], new V3()), d); f = lerp(f, e[2], d); } cam.position.copy(_a); cam.quaternion.setFromRotationMatrix(_m.lookAt(_a, _b, UP)); cam.fov = f; }
        if (this.was && this.t < this.sec) { const u = ease(this.t / this.sec), w = this.was; cam.position.lerpVectors(w.p, _a.copy(cam.position), u); cam.quaternion.copy(_q.copy(w.q).slerp(cam.quaternion.clone(), u)); cam.fov = lerp(w.f, cam.fov, u); } else this.was = null;
        cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const l = this.last || (this.last = { p: new V3(), q: new THREE.Quaternion(), f: 50 }); l.p.copy(cam.position); l.q.copy(cam.quaternion); l.f = cam.fov;
    }
}
/** The story's time: .after(s, fn), .wait(s) → promise; whoever holds it calls .tick(dt). .over(s, fn(0…1)): something that takes so long */
export class Clock {
    constructor() { this.L = []; this.off = false; }
    after(t, fn) { this.L.push({ t, fn }); } wait(t) { return new Promise(r => this.after(t, r)); }
    over(sec, fn) { return new Promise(res => this.L.push({ t: 1e9, u: 0, sec, each: fn, res })); }
    until(fn) { return new Promise(res => this.L.push({ t: 1e9, test: fn, res })); }
    tick(dt) { for (const q of [...this.L]) { if (this.off) return; if (q.each) { q.u += dt; const k = cl(q.u / q.sec); q.each(k, dt); if (k >= 1) { this.del(q); q.res(); } } else if (q.test) { if (q.test()) { this.del(q); q.res(); } } else if ((q.t -= dt) <= 0) { this.del(q); q.fn(); } } }
    del(q) { const i = this.L.indexOf(q); if (i >= 0) this.L.splice(i, 1); }
}
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
/** Coin i of a Gold isn't there any more. */
export function gone(gold, i) { for (const m of [gold.coin, gold.glow]) { m.setMatrixAt(i, ZERO); m.instanceMatrix.needsUpdate = true; } }
/** Coins that go from the ground into her hand: up, once round, and away. */
export function flying(root) { const g = new THREE.CylinderGeometry(0.115, 0.115, 0.025, 16), m = P.M("#ffc93d", { emissive: "#a86a00", emissiveIntensity: 0.8, roughness: 0.35, metalness: 0.4 }), L = []; return { go(x, z, who) { const q = new THREE.Mesh(g, m); q.position.set(x, 0.05, z); root.add(q); L.push({ q, x, z, who, t: 0 }); }, tick(dt) { for (const c of [...L]) { c.t += dt / 0.42; const u = cl(c.t), w = c.who; c.q.position.set(lerp(c.x, w.x, u * u), 0.05 + 1.15 * Math.sin(u * 1.9), lerp(c.z, w.z, u * u)); c.q.rotation.set(1.57 * u, u * 11, 0); c.q.scale.setScalar(1 - u * u * 0.8); if (u >= 1) { c.q.removeFromParent(); L.splice(L.indexOf(c), 1); } } }, free() { for (const c of L) c.q.removeFromParent(); g.dispose(); } }; }

// ── the street sweeper ──
const canvas = (n, draw) => { const c = document.createElement("canvas"); c.width = c.height = n; draw(c.getContext("2d"), n); return new THREE.CanvasTexture(c); };
registerModels({ smSweeper: "carlook_sweeper_full" }); export const SWEEP = ["smSweeper"];
/** He drives along rail (drrail.js) toward them, on his own side, and behind them over what they've laid: in front of each coin the brush goes up, behind it it comes down again.
 *  .go(s): he sets off from there · .tick(dt, { s: where the cart is, stands: it's stuck (till then he waits a little way off), left: how far its coins lie to the left, coins: [{ u, v }] }) · .by: he has passed them · .greets: he's level with them · .far: so far behind them (m) */
export function sweeper(root, rail) {
    const g = new THREE.Group(), body = models.smSweeper.clone(true), broom = [], own = []; body.traverse(o => { if (!o.isMesh) return; o.castShadow = false; if (o.material.name === "Broom") broom.push(o); if (o.material.name === "GlassTint") { o.material = o.material.clone(); Object.assign(o.material, { transparent: true, opacity: 0.22, depthWrite: false }); own.push(o.material); } }); g.add(body); g.name = "smSweeper"; g.visible = false; root.add(g);
    const man = new THREE.Group(), M = (c, r = 0.9) => P.M(c, { roughness: r }), at = (m, x, y, z) => { m.position.set(x, y, z); man.add(m); return m; }, ball = (r, c) => new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), M(c)); own.push();          // (he sits in the dark behind glass: a round face, a cap, a gray mustache)
    const torso = at(ball(0.27, "#d8702a"), 0, 1.52, 0); torso.scale.set(1, 1.15, 0.8); at(P.box(0.56, 0.05, 0.02, "#f3e9a6"), 0, 1.55, 0.215); const head = new THREE.Group(); man.add(head); head.position.set(0, 1.97, 0.02); const h = (m, x, y, z) => { m.position.set(x, y, z); head.add(m); return m; }; h(ball(0.17, "#e9b48e"), 0, 0, 0).scale.y = 1.08; h(ball(0.178, "#2f4a6b"), 0, 0.055, -0.012).scale.y = 0.85; h(P.box(0.24, 0.018, 0.14, "#2f4a6b"), 0, 0.085, 0.19); h(ball(0.034, "#dc9d77"), 0, -0.005, 0.175); for (const s of [-1, 1]) { h(ball(0.02, "#1b1512"), s * 0.062, 0.03, 0.155); const w = h(ball(0.05, "#cfc9bf"), s * 0.04, -0.055, 0.158); w.scale.set(1, 0.45, 0.5); w.rotation.z = -s * 0.25; } man.position.set(0.42, 0, 1.42); g.add(man);
    const arm = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.30, 4, 10), M("#d8702a")), p = ball(0.062, "#e9b48e"); f.position.y = 0.18; p.position.y = 0.42; arm.add(f, p); for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.09, 3, 8), M("#e9b48e")); q.position.set(0, 0.52, s * 0.021); q.rotation.x = s * 0.16; arm.add(q); } } arm.position.set(1.02, 1.62, 1.55); g.add(arm);
    const map = canvas(64, x => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }), glow = (c, k, x, y, z) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8, fog: false })); s.scale.setScalar(k); s.position.set(x, y, z); g.add(s); own.push(s.material); return s; };
    const amber = glow("#ff8a1e", 2.2, 0, 2.72, 1.6), L = [glow("#fff0c8", 1.1, 0.8, 1.04, 2.66), glow("#fff0c8", 1.1, -0.8, 1.04, 2.66)], lamp = new THREE.PointLight("#ff8a1e", 0, 11, 1.6), beam = new THREE.PointLight("#fff0cf", 9, 9, 1.6); lamp.position.set(0, 3.0, 1.6); beam.position.set(0, 0.9, 4.6); g.add(lamp, beam);
    const S = { g, broom, on: false, by: false, greets: false, far: 0, up: 0, lifts: 0, s: 0, t: 0, v: 0, go(s) { this.on = true; this.s = s; g.visible = true; this.tick(0, { s: s - 60, left: 0.5, coins: [] }); },
        tick(dt, o) {
            if (!this.on) return; this.t += dt; const d = this.s - o.s, want = !this.came ? d > 48 ? 6.2 : 0 : d > 21 ? 6.2 : d > 5 ? 5.4 : d > -3 ? 3.6 : 4.2; if (o.stands) this.came = true;          // (he waits up the street until the cart has jammed once)
             this.v += (want - this.v) * tau(dt, 1.4); this.s -= this.v * dt; this.far = -d; if (d < -2.5) this.by = true; this.greets = d < 6.5 && d > -2.5; const over = ease((-d - 3.5) / 7), at = rail.at(Math.max(0, this.s), {}), off = lerp(3.95, o.left, over), [x, z] = from(at, off, 0); if (this.s <= 0.2) { this.on = false; g.visible = false; this.by = true; this.far = 99; return; }
            if (this.x != null && dt) { const h = Math.atan2(x - this.x, z - this.z); this.h += wrap(h - this.h) * tau(dt, 6); } else this.h = at.h + Math.PI; this.x = x; this.z = z; g.position.set(x, 0.03, z); g.rotation.y = this.h; let near = false; const sn = Math.sin(this.h), cs = Math.cos(this.h); for (const c of o.coins) { const dx = c.u - x, dz = c.v - z, f = dx * sn + dz * cs, l = Math.abs(dx * cs - dz * sn); if (l < 1.7 && f > -1.3 && f < 3.9) near = true; } if (near && !this.was) this.lifts++; this.was = near; this.up += ((near ? 1 : 0) - this.up) * tau(dt, near ? 9 : 5); for (const b of broom) b.position.y = 0.30 * this.up; for (const q of body.children) if (/^Wheel/.test(q.name)) q.rotation.x += this.v * dt / 0.45;
            const u = this.t * 5.2, k = Math.max(0, Math.sin(u)); amber.material.opacity = 0.25 + 0.75 * k; amber.scale.setScalar(1.4 + 1.5 * k); lamp.intensity = 4 + 16 * k; lamp.position.x = Math.sin(u) * 0.5; const r = this.hi = (this.hi || 0) + ((this.greets ? 1 : 0) - (this.hi || 0)) * tau(dt, 7); arm.visible = r > 0.02; arm.rotation.set(0, 0, -0.95 + 0.75 * r); arm.scale.setScalar(0.2 + 0.8 * r); head.rotation.y = 0.9 * r; man.position.y = 0.012 * Math.sin(this.t * 17);
        },
        free() { g.removeFromParent(); map.dispose(); for (const m of own) m.dispose(); man.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); arm.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); } };
    return S;
}
