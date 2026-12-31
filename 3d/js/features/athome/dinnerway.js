// features/athome/dinnerway.js — 3.6 THE WAY IN (season 2, chapter 3, docs/next/home/up.md), before the dinner (dinner.js): storymode.html?storymode=1&athome=dinnerway · &from=room
// Night. A line round two corners, all of them in evening clothes. Lulu goes to the end of it. At the front, behind the house, a neck gets longer. A red rope comes to her, all the way back along the line, in the hands of a doorman.
// The gold room, two hundred people. The talking stops. She walks, whichever way she likes, and they part before her like a zipper and close again behind (parts()). In the middle an escalator with a ribbon round it: three meters up, and nothing there.
// Whoever does nothing: she goes by herself. The lens never has anybody right before it: eye().
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { rumble } from "../../input.js";
import { ensureModels } from "../../models.js";
import { Bag } from "../fivemin/guests.js";
import * as NB from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import * as talk from "../fivemin/talk.js";
import { Scene, V3, PI, cl, lerp, soft, wrap, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { pic } from "./front.js";
import { Diners, pose, dressed, WROTE } from "./diners.js";
import { shell, chandelier, shines, Escalator, UP, LOOK, GLOW } from "./goldroom.js";
import { tone, noise } from "./sound.js";
export const need = async () => { await Promise.all([ensureModels(["lulu"]), PP.ready("lulu")]); };
export const open = async (o = {}) => new Way(o);
const _pen = new V3(), _up = new V3(), sin = Math.sin, cos = Math.cos, abs = Math.abs, hash = (i, k = 0) => { const s = sin(i * 91.7 + k * 47.3) * 43758.5453; return s - Math.floor(s); }, step = (a, b, x) => soft((x - a) / (b - a));

/** The escalator's foot, how it's turned, which way it goes up; where Lulu stops, the one who asks, the one who's moved, the one who writes it down */
export const FOOT = [0, -1.0], TURN = -0.62, DIR = [-sin(TURN), -cos(TURN)], SIDE = [DIR[1], -DIR[0]], STOP = [FOOT[0] - DIR[0] * 1.55, FOOT[1] - DIR[1] * 1.55], HOST = [FOOT[0] - DIR[0] * 0.60 - SIDE[0] * 1.02, FOOT[1] - DIR[1] * 0.60 - SIDE[1] * 1.02], LADY = [STOP[0] + SIDE[0] * 1.30 - DIR[0] * 0.10, STOP[1] + SIDE[1] * 1.30 - DIR[1] * 0.10], CUFF = [LADY[0] + SIDE[0] * 0.75 + DIR[0] * 0.55, LADY[1] + SIDE[1] * 0.75 + DIR[1] * 0.55];
export const DOOR = [0, 8.2];
/** how far a point is from the middle line of the escalator */
export const beside = (x, z) => { const dx = x - FOOT[0], dz = z - FOOT[1], a = cl(dx * DIR[0] + dz * DIR[1], -0.7, UP.run + 0.4); return Math.hypot(dx - DIR[0] * a, dz - DIR[1] * a); };
export const hall = wide => (wide ? { w: 19, z0: 12.4, z1: -10.5, x: 8.6, back: -8.2 } : { w: 10.4, z0: 12.4, z1: -13.5, x: 4.65, back: -11.4 });
/** where two hundred people stand, before she comes */
export function homes(wide) {
    const H = hall(wide), P = []; let d = wide ? 1.16 : 0.93; for (; d > 0.5; d -= 0.02) { P.length = 0; const dz = d * 0.866; for (let r = 0, z = 6.6; z > H.back; z -= dz, r++) for (let x = -H.x + (r % 2 ? d / 2 : 0); x <= H.x; x += d) { const i = r * 100 + Math.round((x + H.x) / d), q = [x + (hash(i, 1) - 0.5) * 0.24 * d, z + (hash(i, 2) - 0.5) * 0.24 * d]; if (beside(...q) > 1.05 && Math.hypot(q[0] - DOOR[0], q[1] - DOOR[1]) > 1.5 && [HOST, LADY, CUFF].every(k => Math.hypot(q[0] - k[0], q[1] - k[1]) > 0.62) && Math.hypot(q[0] - STOP[0], q[1] - STOP[1]) > 0.8) P.push(q); } if (P.length >= 197) break; }
    P.length = Math.min(P.length, 197); return P;
}
/** THE ZIPPER: where the one whose place is `h` stands while she's at `L`, going along `d`. Before her it opens, three steps ahead; behind her it closes. Nobody jumps to the other side: `side` is his own. → [x, z] */
export const WAY = { half: 0.80, reach: 2.5, ahead: [2.0, 3.8], behind: [-2.4, -1.2] };
export function parts(h, L, d, side, open = 1) { const rx = h[0] - L[0], rz = h[1] - L[1], a = rx * d[0] + rz * d[1], s = rx * d[1] - rz * d[0], W = WAY.half * open * step(...WAY.behind, a) * (1 - step(...WAY.ahead, a)), q = abs(s); if (W < 1e-3 || q >= WAY.reach) return h; const to = side * (W + q * (1 - W / WAY.reach)); return [L[0] + d[0] * a + d[1] * to, L[1] + d[1] * a - d[0] * to]; }

/** where somebody's hand is, in the world (what the shader does with it) */
export function palm(q, side, K, more = [0, 0, 0]) { const H = q[side], c = cos(q.s[0]), n = sin(q.s[0]), y = H[1] + more[1] - 0.52, z0 = H[2] + more[2], x = (H[0] + more[0]) * K, z = (y * n + z0 * c + q.fwd) * K; return new V3(q.x + x * cos(q.ry) + z * sin(q.ry), (0.52 + q.raise + y * c - z0 * n) * K, q.z - x * sin(q.ry) + z * cos(q.ry)); }
/** People who stand about: each of them somewhere, doing something, looking somewhere */
class Crowd {
    constructor(S, scene, own, low) { this.S = S; S.forEach((s, i) => { s.look = s.look ?? dressed(i); s.ph = hash(i, 4); s.near = s.near || 0; }); this.D = new Diners({ seats: S, low, own }); scene.add(this.D.group); this.q = S.map((s, i) => ({ x: s.x, z: s.z, ry: s.ry, does: s.does || "waits", t: hash(i, 5) * 9, talks: 0, see: null, turns: 0, body: s.ry, v: 0, R: [-0.05, 0.80, 0.24, 0, [0, 0]], L: [0.05, 0.80, 0.25, 0, [0, 0]], h: [0, 0, 0], s: [0, 0, 0], g: 0, e: 0, a: null, raise: 0.42, fwd: -0.03, nap: 0, nod: 0 })); }
    act(i, does) { const q = this.q[i]; if (q.does !== does) { q.does = does; q.t = 0; } return q; }
    tick(dt) {
        const k = tau(dt, 9), m = tau(dt, 6); this.q.forEach((q, i) => {
            q.t += dt; const T = pose(q.does, q.t, this.S[i].ph, { up: true, talks: q.talks }); let a = q.see ? wrap(Math.atan2(q.see[0] - q.x, q.see[1] - q.z) - q.ry) : 0; if (q.turns) q.body = q.ry + a; q.ry += wrap(q.body - q.ry) * tau(dt, q.turns ? 4 : 5); a = cl(a, -1.45, 1.45); q.nod += (0 - q.nod) * tau(dt, 4);
            for (const s of "RL") { const A = q[s], B = T[s]; for (let j = 0; j < 3; j++) A[j] += (B[j] - A[j]) * k; A[3] = B[3]; A[4] = B[4]; } const H = [T.h[0] + q.nod, T.h[1] + a * 0.68, T.h[2]], Y = [T.s[0], T.s[1], T.s[2] + a * 0.30]; for (let j = 0; j < 3; j++) { q.h[j] += (H[j] - q.h[j]) * m; q.s[j] += (Y[j] - q.s[j]) * m; } q.g += ((T.g || 0) - q.g) * tau(dt, 20); q.e += (T.e - q.e) * k; q.raise = 0.42 + Math.min(1, q.v * 1.6) * 0.045 * abs(sin(q.t * 8 + i));
            this.D.place(i, q.x, q.z, q.ry); this.D.set(i, q);
        }); this.D.done({});
    }
}

export class Way extends Scene {
    constructor(o) {
        super(o); this.low = gfx.tier === "low"; const wide = this.wide_ = isWide(); this.street(); this.room(wide); const l = this.L = this.person("lulu", NB.lulu(), this.S1); l.f.glasses(false); l.steps = () => { if (this.set === this.S2) { tone(1150 + 90 * Math.random(), 0.03, "square", 0.022, 700); noise(0.025, 0.07, 2100); } else noise(0.05, 0.07, 700); };
        this.speed = 1.6; this.shots(); this.murmur = 1; if (o.from === "room") { this.into(); this.go(() => this.inside()); } else { this.use(this.S1, null); l.put(1.9, 9.3, PI); this.go(async () => { await this.outside(); this.into(); await this.inside(); }); }
    }
    own_(s) { return x => { s.own(x); return x; }; }
    light(s, hemi, ground, k, sun, j, at) { s.keyLevel = 0; s.hemi.color.set(hemi); s.hemi.groundColor.set(ground); s.hemi.intensity = k; s.sun.color.set(sun); s.sun.intensity = j; s.sun.position.set(...at); s.sun.target.position.set(0, 0, 0); s.sun.target.updateMatrixWorld(); }

    // ── the street ──
    street() {
        const s = this.S1 = makeSet({ light: "night", shadows: false, sky: "#101632" }), own = this.own_(s), b = new Bag(), g = new Bag(), add = (q, n) => { const m = q.done(n); own(m.geometry); m.castShadow = m.receiveShadow = false; s.add(m); return m; }; this.light(s, "#96a2d2", "#5a4a42", 2.1, "#ffd9a0", 1.5, [5, 7, 6]); s.camera.near = 0.2; s.camera.far = 120;
        b.box(60, 0.1, 60, "#2b2f3d", 0, -0.17, 0); b.box(40, 0.16, 40, "#565a68", -17.4, -0.08, 5); for (let z = -14; z < 12; z += 1.6) b.box(5, 0.004, 0.03, "#454956", 0.1, 0.002, z); b.box(0.16, 0.18, 40, "#7a7e8a", 2.62, -0.07, 5);
        // the house they stand round: low, with a cornice and lit windows one can't look into
        b.box(12, 2.45, 14, "#5d4a52", -5.95, 1.22, 2.1); b.box(12.2, 0.14, 14.2, LOOK.trim, -5.95, 2.46, 2.1); b.box(12.1, 0.30, 14.1, "#4a3a42", -5.95, 0.15, 2.1); for (let z = -4.0; z < 9; z += 2.1) { b.box(0.06, 1.34, 1.14, LOOK.trim, 0.06, 1.38, z); g.box(0.08, 1.22, 1.02, "#e8b765", 0.07, 1.38, z); b.box(0.10, 1.22, 0.05, LOOK.trim, 0.075, 1.38, z); } for (let x = -11; x < 0; x += 2.1) g.box(1.02, 1.22, 0.08, "#e8b765", x, 1.38, -4.93);
        // gold light from the door, round the corner, and the town behind
        g.box(7, 0.006, 2.4, "#8f7440", -5.2, 0.006, -7.2); for (let i = 0; i < 9; i++) { const w = 3 + 2.4 * hash(i, 1), h = 7 + 13 * hash(i, 2), x = -17 + i * 4.3, z = -24 - 5 * hash(i, 3); b.box(w, h, 3, ["#1d2340", "#232847", "#1a1f39"][i % 3], x, h / 2, z); for (let k = 0; k < 16; k++) if (hash(i * 31 + k, 4) > 0.45) g.box(0.34, 0.5, 0.05, k % 5 ? "#c79a52" : "#e8c27a", x - w / 2 + 0.6 + (k % 4) * (w - 1.2) / 3, 1.6 + Math.floor(k / 4) * (h - 3) / 4, z + 1.53); } for (let i = 0; i < 26; i++) g.box(0.10, 0.10, 0.02, "#cfd6f0", -26 + 52 * hash(i, 6), 16 + 16 * hash(i, 7), -33);
        const lamp = (x, z) => { b.cyl(0.05, 0.08, 3.6, "#23262d", x, 1.8, z, 0, 0, 0, 7); b.cyl(0.05, 0.05, 0.6, "#23262d", x - 0.28, 3.55, z, 0, 0, PI / 2, 6); g.ball(0.16, 0.13, 0.16, "#ffe6ae", x - 0.55, 3.45, z, 8); }; lamp(2.45, -1.6); lamp(2.45, -9.5); add(b, "WayStreet"); s.add(shines(g, own, "WayLights"));
        // the line: along the house, round the corner, and on
        const S = []; for (let i = 0; i < 15; i++) S.push({ x: 0.86 + (i % 2 ? 0.17 : -0.17) + 0.08 * (hash(i, 8) - 0.5), z: 4.05 - i * 0.62, ry: PI, near: i < 5 ? 1 : 0, lady: i }); for (let i = 0; i < 14; i++) S.push({ x: 0.55 - i * 0.62, z: -5.72 + (i % 2 ? 0.17 : -0.17), ry: -PI / 2 }); this.line = new Crowd(S, s.scene, own, this.low); this.line.q.forEach((q, i) => { if (hash(i, 9) > 0.45) { q.does = "chats"; q.talks = hash(i, 10) > 0.5 ? 1 : 0; } });
        this.man = new Crowd([{ x: -1.7, z: -5.75, ry: 0.3, look: 0, near: 2, k: 1.10, wears: { a: "#1f5a48", hair: "#d8d3ca", skin: "#eebf96" }, does: "rope" }], s.scene, own, this.low);
        const T = own(new THREE.CylinderGeometry(1, 1, 1, 6, 40, true).rotateX(PI / 2).translate(0, 0, 0.5)), m = this.rope = new THREE.Mesh(T, own(new THREE.MeshLambertMaterial({ color: "#d02238" }))); m.name = "Rope"; m.frustumCulled = false; m.visible = false; m.material.onBeforeCompile = q => { q.uniforms.sag = this.sag; q.uniforms.far = this.far; q.vertexShader = "uniform float sag,far;\n" + q.vertexShader.replace("#include <begin_vertex>", "float u=position.z;vec3 transformed=vec3(position.x*.026,position.y*.026-4.*u*(1.-u)*sag,u*far);"); }; this.sag = { value: 0.2 }; this.far = { value: 1 }; s.scene.add(m);
    }
    /** the rope: from its post behind the corner to his hand */
    strings() { const q = this.man.q[0], h = palm(q, "L", 1.10), a = new V3(1.32, 0.92, -6.6); this.rope.visible = q.x > 0.4; this.rope.position.copy(a); this.rope.lookAt(h); this.far.value = a.distanceTo(h); this.sag.value = Math.min(0.42, 0.10 + 0.035 * this.far.value) + 0.03 * sin(this.t * 9); }

    // ── the gold room ──
    room(wide) {
        const s = this.S2 = makeSet({ light: "indoor", shadows: false, sky: "#2a0a18" }), own = this.own_(s), H = this.H = hall(wide), low = this.low, add = (q, n) => { const m = q.done(n); own(m.geometry); m.castShadow = m.receiveShadow = false; s.add(m); return m; }; this.light(s, "#FFEFD2", "#8a5a48", 2.0, "#FFE3B0", 1.5, [-3, 9, 7]); s.camera.near = 0.2; s.camera.far = 60;
        shell(s, own, add, { w: H.w, z0: H.z0, z1: H.z1, H: 6.2, carpet: 1.15 }); const b = new Bag(), g = new Bag(); for (const x of wide ? [-6, 6] : [-3.1, 3.1]) for (const z of wide ? [-1, -7] : [-3, -9]) chandelier(b, g, x, 4.9, z, 0.95); b.box(H.w, 6.2, 0.2, LOOK.wall, 0, 3.1, H.z0 + 0.1); add(b, "WayHall"); s.add(shines(g, own, "WayLamps"));
        const E = this.up = new Escalator(own, { low }); E.g.position.set(FOOT[0], 0, FOOT[1]); E.g.rotation.y = TURN; s.scene.add(E.g);
        // the spotlight: a cone, and where it falls
        { const m = own(new THREE.MeshBasicMaterial({ color: "#fff0c0", transparent: true, opacity: 0.10, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })), c = new THREE.Mesh(own(new THREE.CylinderGeometry(0.18, 2.5, 6.4, 28, 1, true)), m), mx = FOOT[0] + DIR[0] * 1.9, mz = FOOT[1] + DIR[1] * 1.9; c.position.set(mx, 3.2, mz); c.renderOrder = 4; const f = new THREE.Mesh(own(new THREE.CircleGeometry(2.5, 36).rotateX(-PI / 2)), own(new THREE.MeshBasicMaterial({ color: GLOW, transparent: true, opacity: 0.34, depthWrite: false }))); f.position.set(mx, 0.018, mz); s.scene.add(c, f); }
        const P = homes(wide), S = P.map(([x, z], i) => ({ x, z, ry: Math.atan2(FOOT[0] + DIR[0] * 2 - x, FOOT[1] + DIR[1] * 2 - z) + (hash(i, 3) - 0.5) * 0.9, near: abs(x) < 2.6 && z > -1.5 ? 1 : 0, does: hash(i, 6) > 0.35 ? "chats" : "waits" })); const face = p => Math.atan2(STOP[0] - p[0], STOP[1] - p[1]);
        this.iHost = S.push({ x: HOST[0], z: HOST[1], ry: face(HOST), look: 1, near: 2, k: 1.06, wears: { a: "#2f2530", hair: "#d8d3ca", skin: "#f6d0ae" }, set: true }) - 1; this.iLady = S.push({ x: LADY[0], z: LADY[1], ry: face(LADY), look: 2, near: 2, wears: { a: "#6a4f9c", hair: "#1d1718", skin: "#f6d0ae" }, set: true }) - 1; this.iCuff = S.push({ x: CUFF[0], z: CUFF[1], ry: face(CUFF), look: 1, near: 2, wears: { a: "#24333a", hair: "#2a1c18", skin: "#96603f" }, set: true }) - 1;
        { const t = own(pic(256, 128, (c, w, h) => { c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h); c.fillStyle = "#22264a"; c.font = "italic 700 62px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("It goes", w / 2, 40, w - 20); c.fillText("up", w / 2, 92, w - 20); })), m = this.cuffs = new THREE.Mesh(own(new THREE.PlaneGeometry(0.24, 0.12)), own(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))), q = new Bag(); m.name = "Cuff"; m.visible = false; q.cyl(0.010, 0.010, 0.17, "#1c1d22", 0, 0.105, 0, 0, 0, 0, 8); q.cyl(0.0105, 0.0105, 0.02, LOOK.trim, 0, 0.09, 0, 0, 0, 0, 8); q.cyl(0.010, 0.001, 0.03, LOOK.trim, 0, 0.005, 0, 0, 0, 0, 8); this.pen = add(q, "Pen"); this.pen.visible = false; s.scene.add(m); }
        this.all = new Crowd(S, s.scene, own, low); this.home = S.map(q => [q.x, q.z]); this.side = S.map(() => 0); this.dir = [0, -1]; this.all.q.forEach((q, i) => { q.talks = hash(i, 10) > 0.5 ? 1 : 0; });
        this.solid2 = []; for (let a = -0.35; a < UP.run + 0.3; a += 0.45) { const x = FOOT[0] + DIR[0] * a, z = FOOT[1] + DIR[1] * a; this.solid2.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.5, z1: z + 0.5 }); } this.solid2.push({ x0: HOST[0] - 0.22, x1: HOST[0] + 0.22, z0: HOST[1] - 0.22, z1: HOST[1] + 0.22 });
    }
    /** they part before her, and close behind. And nobody stands right before the lens */
    zips(dt) {
        const L = this.L, C = this.all, d = this.dir; if (this.free) this.yaw += (PI + cl(wrap(this.aim() - PI), -0.75, 0.75) - this.yaw) * tau(dt, 1.6);          /* (wherever she walks, the lens looks into the hall, never at a bare wall) */ { const h = L.v > 0.15 || !this.free ? L.h : this.aim(); d[0] += (sin(h) - d[0]) * tau(dt, 5); d[1] += (cos(h) - d[1]) * tau(dt, 5); const l = Math.hypot(...d) || 1; d[0] /= l; d[1] /= l; } const p = [L.x, L.z], c = this.set.camera.position, eye = this.free && this.opens ? [c.x, c.z, L.x, L.z] : this.clears, open = this.opens || 0; let z = 0;
        C.q.forEach((q, i) => {
            if (this.S2_[i]) return; const h = this.home[i], rx = h[0] - p[0], rz = h[1] - p[1], s = rx * d[1] - rz * d[0], a = rx * d[0] + rz * d[1], near = a > -2 && a < 4 && abs(s) < 2.6; if (!near) this.side[i] = 0; else if (!this.side[i]) this.side[i] = s >= 0 ? 1 : -1; let [x, y] = near ? parts(h, p, d, this.side[i], open) : h;
            if (eye) { const [ex, ez, tx, tz] = eye, l = Math.hypot(tx - ex, tz - ez) || 1, ux = (tx - ex) / l, uz = (tz - ez) / l, b = (x - ex) * ux + (y - ez) * uz, r = (x - ex) * uz - (y - ez) * ux, w = 0.62 + 0.16 * cl(b, 0, l); if (b > -0.75 && b < l && abs(r) < w) { const o = (r >= 0 ? 1 : -1) * w - r; x += uz * o; y -= ux * o; } }
            { const e = beside(x, y); if (e < 0.92) { const k = beside(x + 0.05, y) - e, m = beside(x, y + 0.05) - e, l = Math.hypot(k, m) || 1; x += k / l * (0.92 - e); y += m / l * (0.92 - e); } } x = cl(x, -this.H.w / 2 + 0.3, this.H.w / 2 - 0.3);
            const k = this.jump ? 1 : tau(dt, 5.5), ox = q.x, oz = q.z; q.x += (x - q.x) * k; q.z += (y - q.z) * k; { const mx = q.x - p[0], mz = q.z - p[1], l = Math.hypot(mx, mz); if (l < 0.56 && l > 1e-3) { q.x = p[0] + mx / l * 0.56; q.z = p[1] + mz / l * 0.56; } } q.v = this.jump ? 0 : Math.hypot(q.x - ox, q.z - oz) / (dt || 1); z += q.v > 0.25 ? 1 : 0;
        }); this.jump = false; this.zip = (this.zip || 0) + dt * Math.min(z, 14) * 1.9; if (this.free && this.zip > 1) { this.zip = 0; noise(0.018, 0.055, 2400 + 1500 * cl((8 - L.z) / 9)); }
    }
    /** he writes it down: on his left cuff, with a pen */
    writes() { const q = this.all.q[this.iCuff], on = q.does === "cuff"; this.cuffs.visible = this.pen.visible = on; if (!on) return; const k = this.all.S[this.iCuff].k, w = palm(q, "L", k, [0.07, 0.055, 0.045]), e = this.set.camera.position; this.cuffs.position.copy(w); this.cuffs.lookAt(e); this.cuffs.rotateZ(0.22); this.cuffs.scale.setScalar(k); const p = palm(q, "R", k, [0.03, 0.02, 0.05]), t = this.cuffs.localToWorld(new V3(0.02 + 0.05 * sin(q.t * 2.6), -0.035 + 0.008 * sin(q.t * 17), 0.012)).lerp(_pen.copy(p).add(_up.set(0, 0.075, 0)), soft(cl((q.t - WROTE) / 0.35))); this.pen.position.copy(t); this.pen.quaternion.setFromUnitVectors(new V3(0, 1, 0), p.sub(t).normalize()); }
    aim() { return Math.atan2(STOP[0] - this.L.x, STOP[1] - this.L.z); }
    /** the talking stops: they turn round to her, the nearest first */
    hushes(dt) {
        const C = this.all, L = this.L, T = this.hushed; C.q.forEach((q, i) => { const late = 0.12 * Math.hypot(this.home[i][0] - DOOR[0], this.home[i][1] - DOOR[1]) + 0.25 * hash(i, 12); if (T == null || this.t - T < late || this.says_ || this.S2_[i] && i !== this.iHost && i !== this.iLady) return; if (q.does === "chats") C.act(i, "waits"); q.talks = 0; q.see = this.sees || [L.x, L.z]; q.turns = 1; });
        // and then from one to the next: it goes up
        if (this.says_) C.q.forEach((q, i) => { const r = Math.hypot(q.x - LADY[0], q.z - LADY[1]), k = this.t - this.says_ - r * 0.24 - 0.3 * hash(i, 13); if (k < 0 || this.S2_[i]) return; if (q.does !== "chats") { C.act(i, "chats"); q.turns = 1; const a = PI * 2 * hash(i, 14); q.see = [q.x + sin(a), q.z + cos(a)]; } q.talks = Math.floor(k / 0.9 + hash(i, 15) * 2) % 2; if (k % 1.5 < dt) q.nod = 0.30; });
        const quiet = T != null && !this.says_, far = this.set === this.S2; this.murmur += ((quiet ? 0 : far ? 1 : 0.5) - this.murmur) * tau(dt, 2.6); if (this.murmur > 0.06 && Math.random() < dt * 15 * this.murmur) { const f = 120 + Math.random() * 190; tone(f, 0.13, "triangle", 0.014 * this.murmur, f * (0.85 + 0.3 * Math.random())); } if (far) { const k = Math.floor(this.t * 2.2); if (k !== this.tk) { this.tk = k; tone(78 + 6 * (k % 2), 0.10, "square", quiet ? 0.013 : 0.004, 70); } }
    }

    // ── the pictures ──
    shots() {
        const [hx, hz] = HOST, [sx, sz] = STOP, [lx, lz] = LADY, [cx, cz] = CUFF, on = (p, to, d, side = 0) => { const a = Math.atan2(to[0] - p[0], to[1] - p[1]) + side; return [p[0] + sin(a) * d, p[1] + cos(a) * d]; };
        const she = on(STOP, FOOT, 1.75, 0.32), lady = on(LADY, STOP, 1.25, -0.25), cuff = on(CUFF, STOP, 1.30, 0.15), ca = Math.atan2(cuff[0] - cx, cuff[1] - cz), qx = cos(ca) * 0.15, qz = -sin(ca) * 0.15, back = [sx - DIR[0] * 2.75 - SIDE[0] * 0.50, sz - DIR[1] * 2.75 - SIDE[1] * 0.50], bw = [sx - DIR[0] * 2.5 - SIDE[0] * 0.9, sz - DIR[1] * 2.5 - SIDE[1] * 0.9], top = [FOOT[0] + DIR[0] * 1.6, FOOT[1] + DIR[1] * 1.6]; void hx; void hz;
        this.lower = { she: [0, 2.2], lady: [0, 1.4] }; this.SHOTS = {
            line: { up: [2.15, 2.25, 8.9, -0.50, 2.05, -4.0, 58], wide: [3.3, 1.9, 9.6, -1.9, 1.85, -4.0, 40], about: ["L"] },
            please: { up: [1.95, 1.62, 7.0, 1.12, 1.22, 4.1, 50], wide: [3.35, 1.45, 6.6, 0.95, 1.12, 4.45, 40], about: ["L"] },
            enter: { up: [1.0, 3.2, 11.9, 0.0, 1.45, 1.5, 58], wide: [1.9, 2.8, 11.9, -0.2, 1.5, 1.5, 44], to: { up: [0.7, 3.1, 11.6, 0.0, 1.5, 1.0, 57], wide: [1.4, 2.7, 11.6, -0.1, 1.5, 1.0, 43] }, sec: 3, about: ["L"] },
            it: { up: [back[0], 1.42, back[1], top[0], 1.72, top[1], 58], wide: [bw[0], 1.45, bw[1], top[0] - 0.3, 1.55, top[1], 44], about: ["L"], clear: true },
            she: { up: [she[0], 1.16, she[1], sx, 1.20, sz, 48], wide: [she[0], 1.16, she[1], sx, 1.18, sz, 40], about: ["L"], clear: true },
            lady: { up: [lady[0], 1.55, lady[1], lx, 1.50, lz, 46], wide: [lady[0], 1.55, lady[1], lx, 1.46, lz, 38], clear: true },
            high: { up: [-1.2, 6.0, 8.6, 0, 0.4, -1.8, 58], wide: [-1.8, 5.4, 8.4, 0, 0.6, -0.8, 48], to: { up: [-0.6, 5.8, 8.9, 0, 0.5, -2.2, 58], wide: [-1.0, 5.2, 8.8, 0, 0.7, -1.0, 48] }, sec: 4 },
            cuff: { up: [cuff[0], 1.92, cuff[1], cx - qx * 0.2, 1.44, cz - qz * 0.2, 52], wide: [cuff[0] + qx, 1.86, cuff[1] + qz, cx + qx, 1.45, cz + qz, 36], clear: true },
        };
    }
    /** a cut; and whoever stood between the lens and what it looks at stands beside that now */
    pic(name) { const S = this.SHOTS[name], P = S[isWide() ? "wide" : "up"]; this.clears = S.clear ? [P[0], P[2], P[3], P[5]] : null; this.jump = true; this.cut(name); }

    // ── what happens ──
    async outside() {
        const L = this.L, q = this.man.q[0], l = this.line; this.cut("line"); L.f.feel("calm"); await L.go([[1.4, 7.2], [0.98, 5.15]], 1.8, PI); await this.wait(0.3);
        // a neck gets longer
        tone(260, 0.85, "sine", 0.06, 720); this.neck = 1; L.f.feel("surprised"); L.f.look(new V3(-1.7, 4.3, -5.7)); await this.wait(0.9); this.peeks = this.t; await this.wait(1.05); this.peeks = 0; q.see = [L.x, L.z]; tone(720, 0.09, "sine", 0.06, 900); await this.wait(0.55); this.neck = 0; tone(720, 0.35, "sine", 0.05, 240); await this.wait(0.35);
        // and the rope comes, all the way
        q.x = 0.2; q.z = -6.75; this.comes = [[1.42, -6.5], [1.52, -4.6], [1.52, 2.4], [1.28, 4.12]]; tone(1900, 0.10, "triangle", 0.05); L.f.look(null); this.eyes = true; await this.when(() => !this.comes, 9); this.pic("please"); this.man.act(0, "please"); L.f.look(new V3(q.x, 1.5, q.z)); L.f.feel("smile"); await this.wait(0.25); await this.say("thursdaythisway"); await this.wait(0.45);
    }
    into() { const L = this.L; this.in_ = true; L.to(this.S2).put(DOOR[0], DOOR[1], PI); L.f.look(null); this.solid = this.solid2; this.bounds = { x0: -this.H.w / 2 + 0.5, x1: this.H.w / 2 - 0.5, z0: this.H.z1 + 1.2, z1: 8.6 }; this.use(this.S2, null); this.pic("enter"); }
    async inside() {
        const L = this.L, C = this.all, H = C.q[this.iHost]; L.f.feel("surprised"); L.go([[0, 7.5]], 1.0, PI); await this.wait(0.9); this.hushed = this.t; await this.wait(1.35); this.opens = 1; this.follow({ yaw: PI, d: 3.5, h: 3.55, look: 1.15, fov: [60, 48], ahead: 2.1, fixed: true, over: 1.1 }); this.idle = 0; this.walks = true;
        await this.when(() => Math.hypot(L.x - FOOT[0], L.z - FOOT[1]) < 2.35 || beside(L.x, L.z) < 1.0, 60); this.walks = false; this.free = false; if (Math.hypot(L.x - STOP[0], L.z - STOP[1]) > 0.25) await L.go([STOP], 1.6, Math.atan2(DIR[0], DIR[1])); else L.turn = Math.atan2(DIR[0], DIR[1]);
        const top = new V3(FOOT[0] + DIR[0] * UP.run, UP.high + 0.5, FOOT[1] + DIR[1] * UP.run); this.pic("it"); L.f.look(top); await this.wait(0.9); H.talks = 1; C.act(this.iHost, "chats"); await this.say("whatdoyouthink"); H.talks = 0; C.act(this.iHost, "waits"); await this.wait(0.25);
        this.pic("she"); await this.wait(0.8); L.f.feel("calm"); await this.wait(0.2); await this.say("itgoesup"); await this.wait(1.25);
        this.sees = null; this.pic("lady"); C.act(this.iLady, "moved"); L.f.look(null); await this.wait(0.45); C.q[this.iLady].talks = 1; await this.say("itgoesuptoo"); C.q[this.iLady].talks = 0;
        this.says_ = this.t; this.pic("high"); await this.wait(2.4); C.act(this.iCuff, "cuff"); C.q[this.iCuff].see = null; this.pic("cuff"); await this.wait(WROTE + 1.5); this.done = true; if (this.o.then) this.o.then(this);
    }
    every(dt) {
        this.S2_ = this.S2_ || this.all.S.map(s => !!s.set); if (!this.in_) {
            const q = this.man.q[0], n = this.man.D.neck, L = this.L, c = this.comes; n.value += ((this.neck ? 3.05 : 0) - n.value) * tau(dt, this.neck ? 5 : 9); if (this.peeks) { const k = this.t - this.peeks; q.see = [q.x + 3 * sin(0.5 + 1.1 * sin(k * 5)), q.z + 3 * cos(0.5 + 1.1 * sin(k * 5))]; }
            if (c) { const [x, z] = c[0], d = Math.hypot(x - q.x, z - q.z), s = Math.min(d, 3.2 * dt); if (d > 1e-3) { q.x += (x - q.x) / d * s; q.z += (z - q.z) / d * s; q.body = Math.atan2(x - q.x, z - q.z); } q.v = 1; q.see = null; if (d < 0.05) c.shift(); if (!c.length) { this.comes = null; q.v = 0; q.see = [L.x, L.z]; q.turns = 1; } this.sd2 = (this.sd2 || 0) + dt; if (this.sd2 > 0.24) { this.sd2 = 0; noise(0.04, 0.09, 620); } }
            if (this.eyes) this.line.q.forEach((p, i) => { if (q.z > p.z - 2.2 || i > 14) { p.see = q.z > p.z + 0.4 ? [L.x, L.z] : [q.x, q.z]; if (p.does === "chats") { this.line.act(i, "waits"); p.talks = 0; } if (q.z > p.z + 0.8) p.turns = 1; } }); q.talks = talk.speaking() === "doorman" ? 1 : 0; this.line.tick(dt); this.man.tick(dt); this.strings(); this.hushes(0); return;
        }
        this.up.tick(this.t); if (this.walks && this.idle > 2.6 && !this.L.way.length && this.free) this.L.go([STOP], 1.6, Math.atan2(DIR[0], DIR[1])); if (this.hushed != null) this.hushes(dt); this.zips(dt); this.all.tick(dt); this.writes();
    }
    away() { this.S1.dispose(); this.S2.dispose(); void rumble; void lerp; }
}
