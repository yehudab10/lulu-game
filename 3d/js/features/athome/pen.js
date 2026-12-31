// features/athome/pen.js — THE PEN, IN GRAY (season 2, chapter 4: 4.5 "The other side of the street"). One avenue, forty cars, one finger. penrows.js has the numbers: every pair drives exactly the path of the pen, a moment later than the pair before it.
// By itself: storymode.html?storymode=1&athome=pen (&more=300: so many cars altogether, the others in the next avenues; they only stand there and ripple along). All the cars are one mesh, all the lamps are points, and what they leave on the wet road is the same points once more.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { makeSet } from "../../core/sets.js";
import { input, rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import { io } from "../fivemin/sound.js";
import { Rows, PEN } from "./penrows.js";
import { boxes, lamps } from "./penlook.js";
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), near = (a, b, k) => a + (b - a) * k, C = new THREE.Color();
/** eye, what it looks at, how wide: upright, lying down · curb: half of the road · tap: so short, so still · up: so quick, so far (parts of the short side of the picture) */
export const GRAY = { lens: [{ p: [0, 22.5, 18], a: [0, 0, -15.4], f: 56 }, { p: [0, 9.6, 14.5], a: [0, 0, -12], f: 42 }], curb: 7.2, her: 1.16, tap: [0.28, 0.035], up: [2.1, 0.22], paint: ["#8d9196", "#75787d", "#a3a5a6", "#6a6f78", "#989289"], amber: [1.0, 0.62, 0.22], red: [0.75, 0.10, 0.05] };
export class Pen {
    constructor({ more = 0, low = false, end = null } = {}) {
        this.low = low; this.end = end; this.t = 0; const set = this.set = makeSet({ light: "night", sky: "#39435c", shadows: false }), S = set.scene; S.fog = new THREE.Fog("#39435c", 50, 210); set.hemi.color.set("#8d9cc4"); set.hemi.groundColor.set("#2c2b33"); set.hemi.intensity = 2.3; set.sun.color.set("#b8c4ec"); set.sun.intensity = 1.1; this.trash = []; const own = x => (this.trash.push(x), x), mat = own(new THREE.MeshLambertMaterial({ vertexColors: true }));
        const add = (g, n = 0, at = null) => { const m = n ? new THREE.InstancedMesh(own(g), mat, n) : new THREE.Mesh(own(g), mat); m.frustumCulled = false; if (at) for (let i = 0; i < n; i++) m.setMatrixAt(i, at(i)); S.add(m); return m; }, M = this.M = new THREE.Matrix4(), far = -300;
        this.lines = more > 40 ? Math.ceil((more - 40) / 40) : 0; const wide = 46, X = i => (i % 2 ? 1 : -1) * wide * (1 + Math.floor(i / 2)), A = [0, ...Array.from({ length: this.lines }, (_, i) => X(i))];
        add(boxes([[0, -0.5, -130, 700, 0.5, 340, "#5a5e68"], ...A.flatMap(x => [[x - GRAY.curb - 2.4, 0, -130, 4.8, 0.16, 340, "#8e9096"], [x + GRAY.curb + 2.4, 0, -130, 4.8, 0.16, 340, "#8e9096"], ...Array.from({ length: 24 }, (_, i) => [x, 0, 20 - i * 12, 0.16, 0.02, 5, "#8c8458"])])])); void far;
        const H = A.length * 2 * 17; add(boxes([[0, 0, 0, 8, 9.2, 13.4, "#55565d"], [0, 9.2, 0, 8.5, 0.4, 13.8, "#6e6e74"], ...[2.2, 5.6].flatMap(y => [-4, 0, 4].flatMap(z => [[4.02, y, z, 0.1, 1.7, 1.3, "#2b2f3b"], [-4.02, y, z, 0.1, 1.7, 1.3, "#2b2f3b"]]))]), H, i => { const a = Math.floor(i / 34), s = i % 2 ? 1 : -1, k = Math.floor((i % 34) / 2); return M.makeTranslation(A[a] + s * 17.6, 0, 6 - k * 15.2); });
        this.R = new Rows(PEN.pairs, { on: (e, p) => this.told(e, p) }); const n = this.n = 40 * (1 + this.lines); this.cars = add(boxes([[0, 0.34, 0, 1.84, 0.56, 4.5, "#ffffff"], [0, 0.90, -0.25, 1.62, 0.50, 2.5, "#3a4152", 0.84], [0, 1.40, -0.25, 1.36, 0.05, 2.06, "#ffffff"], [0.80, 0, 1.42, 0.22, 0.62, 0.62, "#17181c"], [-0.80, 0, 1.42, 0.22, 0.62, 0.62, "#17181c"], [0.80, 0, -1.42, 0.22, 0.62, 0.62, "#17181c"], [-0.80, 0, -1.42, 0.22, 0.62, 0.62, "#17181c"]]), n); this.cars.setColorAt(0, C.set("#fff")); this.cars.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) this.cars.setColorAt(i, C.set(GRAY.paint[(i * 7) % 5])); this.A = A;
        this.lamps = lamps(n * 2, S);
        // she: gray too, from behind, with an arm that goes where the pen goes
        const her = this.her = new THREE.Group(); her.add(new THREE.Mesh(own(boxes([[0, 0, 0, 0.5, 0.95, 0.36, "#33363f"], [0, 0.95, 0, 0.40, 0.42, 0.38, "#a06a4a"]])), mat)); this.arm = new THREE.Mesh(own(boxes([[0, 0, -0.30, 0.10, 0.10, 0.62, "#33363f"], [0, 0.02, -0.72, 0.035, 0.035, 0.30, "#ffffff"]])), mat); this.arm.position.set(0.24, 0.84, 0); this.arm.rotation.order = "YXZ"; her.add(this.arm); her.scale.setScalar(GRAY.her); S.add(her); this.aim = [0, 0];
        this.cam = set.camera; this.cam.near = 0.5; this.cam.far = 400; this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, "YXZ"); this.p = new THREE.Vector3(); this.one = new THREE.Vector3(1, 1, 1); this.off = this.fingers(); this.o3 = [0, 0, 0]; this.nC = 0; this.last = 0; this.sway = 0; this.lens(); this.draw();
    }
    // ── the finger ──
    /** meters for each pixel at the place where the finger is; at least so much that both curbs can be reached */
    scale(y) { const c = this.cam, d = this.p.set(0, 1 - y / innerHeight * 2, 0.5).unproject(c).sub(c.position), t = d.y < -0.03 ? cl(-c.position.y / d.y * d.length(), 8, 60) : 60; this.deep = c.position.z + d.z / d.length() * t; return cl(2 * t * Math.tan(c.fov * Math.PI / 360) / innerHeight, 2 * (PEN.side + 1.1) / Math.min(innerWidth, 560), 0.075); }
    fingers() {
        const el = document.getElementById("scene"); let I = null; const X = e => (e.clientX - innerWidth / 2) * I.s, S = () => Math.min(innerWidth, innerHeight);
        const down = e => { if (ctx.paused || I || e.button > 0) return; this.held = true; const s = this.scale(e.clientY); I = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, s, t: this.t, z: this.deep, on: false, T: [] }; this.I = I; this.R.first(this.pair(this.deep)); }, move = e => { if (!I || I.id !== e.pointerId) return; const d = Math.hypot(e.clientX - I.x0, e.clientY - I.y0) / S(); if (!I.on && d < GRAY.tap[1]) return; I.on = true; I.T.push([this.t, e.clientX, e.clientY]); I.T = I.T.filter(q => this.t - q[0] < 0.16); const a = I.T[0], dx = (e.clientX - a[1]) / S(), dy = (a[2] - e.clientY) / S(), dt = Math.max(0.03, this.t - a[0]); if (dy > GRAY.up[1] && dy / dt > GRAY.up[0] && dy > Math.abs(dx) * 2.4) { if (this.R.halted <= 0) this.R.halt(); I.T = []; I.x = I.hx = e.clientX; I.y = e.clientY; return; } if (I.hx !== undefined) { I.x = e.clientX; I.y = e.clientY; if (Math.abs(I.x - I.hx) < 0.07 * S()) return; I.hx = undefined; } /* (up: they stand till it goes sideways again) */ const dz = (e.clientY - I.y) * I.s; I.x = e.clientX; I.y = e.clientY; this.R.draw(X(e), dz); };
        const up = e => { if (!I || I.id !== e.pointerId) return; if (!I.on && this.t - I.t < GRAY.tap[0]) this.R.tap(X(e), I.z); I = this.I = null; this.held = false; }, L = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]]; for (const [n, f] of L) el.addEventListener(n, f); return () => { for (const [n, f] of L) el.removeEventListener(n, f); };
    }
    /** the pair that is there now */
    pair(z) { const p = this.R.P.reduce((a, b) => Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a); return p.j; }
    // ── what one hears (gray: a tone for every pair that crosses the middle) ──
    tone(f, secs, vol, type = "sine", late = 0, to = f, pan = 0) { const s = io.get(); if (!s) return; const { ac, out } = s, t = ac.currentTime + late, o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + secs); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0004, t + secs); p.pan.value = cl(pan, -1, 1); o.connect(g).connect(p).connect(out); o.start(t); o.stop(t + secs + 0.02); o.onended = () => p.disconnect(); }
    told(e, p) {
        const HZ = k => 196 * 2 ** ([0, 2, 4, 7, 9][((k % 5) + 5) % 5] / 12 + Math.floor(k / 5)); if (e === "cross") { if (this.t - this.last > 0.04) { this.last = this.t; const k = cl(-p.z / PEN.pitch, 0, 19), v = 0.16 * (1 - k / 26); this.tone(HZ(Math.round(4 + k * 0.6)), p.q > 0.4 ? 0.22 : 0.9, v, "sine", 0, undefined, p.x / 9); if (p.q > 0.55 && p.i % 3 === 0) { this.tone(420 + 37 * (p.i % 5), 0.07, 0.05, "square"); this.tone(500 + 37 * (p.i % 5), 0.07, 0.05, "square", 0.11); } } }
        else if (e === "halt") { this.tone(130, 0.16, 0.4, "triangle", 0, 70); rumble(0.4, 0.3, 90); } else if (e === "ring") this.tone(98, 1.8, 0.22, "triangle"); else if (e === "two") this.tone(330, 0.12, 0.12, "triangle"); else if (e === "off") this.tone(150, 0.05, 0.12, "triangle"); else if (e === "over") { if (this.end) { const f = this.end; this.end = null; f(); } } this.log && this.log.push([+this.t.toFixed(2), e]);
    }
    // ── every picture ──
    update(dt, P) {
        dt = Math.min(dt, 0.05); this.t += dt; const mx = input.moveX || 0, my = input.moveY || 0, R = this.R; if (P && input.device !== "touch") { if (Math.hypot(mx, my) > 0.25) { if (my < -0.85 && !this.was) R.halt(); else if (Math.abs(my) < 0.85 || R.halted <= 0) { this.sx = cl((this.sx ?? R.L.px) + mx * 10 * dt, -PEN.side, PEN.side); R.draw(this.sx, my * 8 * dt); }; this.was = my < -0.85; } else { this.sx = undefined; this.was = false; } if (P.confirm || P.interact || P.jump) R.tap(R.P.filter(p => p.x < 0).length ? -1 : 1, -16); }
        if (this.I && !this.I.on && this.t - this.I.t > GRAY.tap[0]) { this.I.on = true; R.draw((this.I.x - innerWidth / 2) * this.I.s, 0); }
        R.update(dt, this.held); const L = R.L; const by = R.P.filter(p => p.z < 8 && p.z > -28); this.sway = near(this.sway, by.length ? by.reduce((q, p) => q + p.x, 0) / by.length / PEN.side : 0, 1 - Math.exp(-dt * 1.6));          /* (the lens leans to where the nearest ones are) */ this.lens(); const ax = -Math.atan2(L.x, 7), ay = R.halted > 0 ? 1.25 : 0.12; this.aim[0] = near(this.aim[0], ax, 1 - Math.exp(-dt * 12)); this.aim[1] = near(this.aim[1], ay, 1 - Math.exp(-dt * 14)); this.arm.rotation.set(this.aim[1], this.aim[0], 0); this.her.rotation.y = this.aim[0] * 0.4; this.draw();
    }
    draw() {
        const R = this.R, M = this.M, o = this.o3, e = this.cam.position, Q = this.lamps; let i = 0; Q.begin(this.cam);
        for (let a = 0; a < this.A.length; a++) for (const p of R.P) for (const s of [-1, 1]) {
            R.car(p, s, o); const X = this.A[a], x = (a ? p.x + PEN.row * s : o[0]) + X, z = a ? p.z : o[1], h = o[2]; this.e.set(p.nod * 0.55, h, o[4]); M.compose(this.p.set(x, o[3] + 0.02, z), this.q.setFromEuler(this.e), this.one); this.cars.setMatrixAt(i++, M);
            // (the farther away, the less it gets dark: the ripple can be followed to the very end)
            const sn = Math.sin(h), cs = Math.cos(h), front = (e.x - x) * sn + (e.z - z) * cs, f = front > 0 ? 1 : -1, d = Math.hypot(e.x - x, e.z - z), b = p.lit * (1 + 0.5 * R.line) * (0.3 + 0.95 * cl(Math.abs(front) / d * 1.5)) * (1.15 + cl((d - 60) / 110) * 1.1) * (p.bye ? 1.9 : 1); for (const t of [-1, 1]) Q.put(x + sn * 2.27 * f + cs * 0.66 * t, 0.70 + o[3], z + cs * 2.27 * f - sn * 0.66 * t, f > 0 || p.bye ? GRAY.amber : GRAY.red, b, f > 0 || p.bye ? 1.25 : 0.95, o[5]);
        }
        this.cars.instanceMatrix.needsUpdate = true; Q.done();
    }
    lens() { const L = GRAY.lens[innerWidth > innerHeight ? 1 : 0], c = this.cam; if (c.fov !== L.f || c.aspect !== innerWidth / innerHeight) { c.fov = L.f; c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); } c.position.set(L.p[0] + this.sway * 0.3, L.p[1], L.p[2]); c.lookAt(L.a[0] + this.sway * 0.45, L.a[1], L.a[2]); c.updateMatrixWorld(); }
    free() { this.off(); this.lamps.free(); for (const x of this.trash) x.dispose(); this.cars.dispose(); this.set.dispose(); HUD.prompt(""); }
}
