// features/athome/bath.js — AND IN THE NEXT ONE IT'S THE BATHROOM (season 2, chapter 7; docs/next/home/cold.md 7.4, 2): the same house from inside as supper.js, only wet. A tub on lion's feet goes from wall to wall, twice, and it's taken: there's a carp in it.
//   whoever does nothing: she sits down on its rim, and the two of them look at each other, to the wall · whoever jumps: she stands on the board across it · beside the back door a man is shaving; his mirror slides, and he goes along with it. He nods. Nobody says a word.
// Nothing can go wrong, and it takes as long for everybody.
import * as THREE from "three";
import * as PP from "../fivemin/people.js";
import { dressed, hand } from "../fivemin/upstairs.js";
import { shape } from "./slideshape.js";
import { heard } from "./slidesound.js";
import { Supper } from "./supper.js";
import { tone, noise } from "./sound.js";
import { has } from "../fivemin/sound.js";
const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const BATH = { ears: "hillbath",
    dark: 0.72, from: 9.5, down: 1.8, out: -20.5, speed: [8.4, 6.2, 1.3, 4.6], pass: [2.6, 5.8], cross: [1.6, 1.35], tips: 0.75, lean: 3.4, wall: 1.75, room: [3.0, 3.5, -4.5, -14.6], top: 0.70, near: 0.92, lens: [[4.4, 2.45, 64], [3.8, 1.85, 50]], lamps: [-7.2, -11.8], short: [0, 0.34], win: [-10.6],
    look: { wall: "#A9C0BC", dado: "#4F8088", trim: "#ECE9DE", out: "#77685C", tiles: ["#E2E4DC", "#3E4C54"], tile: 0.9 },
    loose: [["o", 0, 0.02, 0, 0.105, "#F2C230"], ["o", 0, 0.13, -0.05, 0.070, "#F2C230"], [0, 0.10, -0.13, 0.05, 0.03, 0.06, "#E07A2E"], [0, 0.03, 0.11, 0.06, 0.05, 0.06, "#E8B425"]],
};
const WET = { slosh: k => { noise(0.9, 0.10 + 0.03 * k, 900); tone(130, 0.8, "sine", 0.12, 74); for (let i = 0; i < 4; i++) tone(300 + (i * 97) % 200, 0.12, "sine", 0.03, 170, i * 0.13); }, plop: () => { tone(280, 0.14, "sine", 0.12, 560); noise(0.10, 0.06, 1500); }, wall: () => { tone(74, 0.40, "sine", 0.40, 38); noise(0.45, 0.20, 1100); tone(620, 0.5, "sine", 0.03, 590); }, sits: () => { tone(170, 0.10, "sine", 0.18, 90); noise(0.05, 0.06, 600); } };
BATH.thud = () => heard("tub-bump", {}, WET.wall); BATH.slide = k => heard("tub-slide", { take: 1 + k });
export class Bath extends Supper {
    constructor(o = {}) { super({ ...o, K: BATH }); }
    walls(W, w, h) {
        // tiles up to there and a strip over them; a radiator, a cupboard, a shelf of bottles, a rail
        for (const s of [-1, 1]) W.push([s * (w - 0.03), 1.62, -9.5, 0.09, 0.05, 10, "#E8C56A"]); W.push([-(w - 0.14), 0.15, -7.4, 0.22, 0.85, 1.3, "#D9D6CC"]); for (let i = 0; i < 6; i++) W.push([-(w - 0.27), 0.18, -7.95 + i * 0.22, 0.06, 0.8, 0.12, "#C4C1B6"]);
        W.push([w - 0.16, 1.85, -7.0, 0.30, 0.75, 0.8, "#EDEAE0"], [w - 0.33, 2.15, -6.75, 0.04, 0.14, 0.04, "#8D8A80"], [-(w - 0.10), 1.78, -12.9, 0.16, 0.05, 1.2, "#8A5C3A"]); for (let i = 0; i < 4; i++) W.push([-(w - 0.12), 1.83, -13.3 + i * 0.27, 0.12, 0.20 + (i % 2) * 0.09, 0.12, ["#5F8C86", "#D4644C", "#E8DFC8", "#7A6FB8"][i]]); W.push([w - 0.10, 1.35, -12.7, 0.05, 0.05, 1.7, "#B9BEC4"]); void h;
        // his basin, beside the back door
        W.push([2.05, 0, -14.32, 0.22, 0.86, 0.22, "#E9E7DD"], [2.05, 0.84, -14.28, 1.35, 0.14, 0.46, "#F2F0E8"], [2.05, 0.98, -14.44, 0.05, 0.16, 0.05, "#B9BEC4"], [2.05, 1.10, -14.38, 0.05, 0.05, 0.16, "#B9BEC4"], [2.55, 0.98, -14.26, 0.10, 0.13, 0.10, "#D4644C"]);
    }
    furnish({ mesh, gray, low, T }) {
        const c = "#F0EEE6", c2 = "#DAD6CA", side = [-1, 1], top = this.K.top, L = 0.98;
        this.table = mesh(shape([...side.flatMap(s => [[s * 0.46, 0.20, 0, 0.09, top - 0.20, 1.86, c], [0, 0.20, s * 0.93, 0.92, top - 0.20, 0.09, c], [s * 0.49, top - 0.03, 0, 0.13, 0.07, 2.02, c2], [0, top - 0.03, s * L, 1.10, 0.07, 0.13, c2]]), [0, 0.20, 0, 0.86, 0.06, 1.8, c2], ...side.flatMap(s => side.flatMap(e => [["o", s * 0.40, 0.09, e * 0.78, 0.095, "#D9A441"], [s * 0.40, 0.09, e * 0.78, 0.10, 0.16, 0.10, "#D9A441"]])), [-0.38, top + 0.02, -0.94, 0.05, 0.28, 0.05, "#B9BEC4"], [-0.38, top + 0.27, -0.86, 0.05, 0.05, 0.2, "#B9BEC4"]]), gray, T); this.table.castShadow = !low;
        this.dishes = mesh(shape([[0, 0.02, -0.25, 1.28, 0.045, 0.42, "#B98552"], [0.42, 0.065, -0.25, 0.20, 0.08, 0.13, "#E8A0A0"], [-0.42, 0.065, -0.23, 0.34, 0.05, 0.07, "#8A5C3A"], [-0.42, 0.115, -0.23, 0.30, 0.05, 0.06, "#E9E2CC"]]), gray, T); this.dishes.position.y = top;          // (a board across it: a sponge, a brush)
        this.water = mesh(shape([[0, 0, 0, 0.84, 0.05, 1.78, "#5FA9BC", 1.12], [0.18, 0.012, 0.35, 0.36, 0.05, 0.10, "#A9DCE6", 1.15], [-0.20, 0.012, -0.05, 0.28, 0.05, 0.08, "#A9DCE6", 1.15], [0.10, 0.012, 0.68, 0.22, 0.05, 0.07, "#A9DCE6", 1.15]]), gray, T); this.water.castShadow = false;
        // the carp. Nose at +z
        const eye = side.flatMap(s => [["o", s * 0.085, 0.045, 0.27, 0.040, "#F4EFDC"], ["o", s * 0.112, 0.050, 0.285, 0.020, "#17120F"]]), g = shape([["o", 0, 0, 0.16, 0.135, "#C98A3A"], ["o", 0, 0.005, 0.00, 0.155, "#BE7A30"], ["o", 0, 0, -0.17, 0.120, "#B06E2C"], ["o", 0, 0, -0.31, 0.075, "#A8662A"], [0, 0.10, -0.05, 0.02, 0.13, 0.26, "#8F5522"], [0, -0.14, -0.46, 0.02, 0.28, 0.17, "#8F5522"], [0.16, -0.05, 0.06, 0.14, 0.02, 0.10, "#8F5522"], [-0.16, -0.05, 0.06, 0.14, 0.02, 0.10, "#8F5522"], ["o", 0, -0.035, 0.290, 0.050, "#E3B27A"], [0, -0.045, 0.335, 0.05, 0.022, 0.02, "#5E2F1E"], [0.05, -0.085, 0.30, 0.014, 0.06, 0.014, "#8F5522"], [-0.05, -0.085, 0.30, 0.014, 0.06, 0.014, "#8F5522"], ...eye]); this.carp = mesh(g, gray, T); this.carp.castShadow = !low;
        // he shaves; the mirror goes, and he goes with it
        const p = this.man = dressed(PP.passer(5), { a: "#E9E2CC", d: "#4E6A8A", hair: "#6B625A" }, { fedora: false, beard: false }), k = p.obj.scale.y; p.def = { ...p.def, poses: { ...p.def.poses, shaves: { fL: [0.08, 0, 0, 0.15, 0], fR: [-0.08, 0, 0.02, -0.15, 0], spine: [0.10, 0, 0], chest: [0.04, 0, 0], head: [-0.06, 0, 0], L: hand(k, 1, [0.22, 0.97, 0.26], [1, -0.3, -0.5], [-0.3, -0.1, 0.85], [-0.1, -0.99, 0], { g: 0.4 }), R: hand(k, -1, [0.11, 1.30, 0.26], [1, -0.6, -0.1], [-0.4, 0.75, 0.3], [-0.5, 0, -0.8], { g: 0.75 }), live: S => { S.R.h[1] += 0.045 * Math.sin((this.time || 0) * 3.1) / k; S.head[2] += 0.10 * Math.sin((this.time || 0) * 1.55); S.head[0] += 0.22 * (this.nod || 0); } } } };
        this.set.add(p.obj); p.pose("shaves", 0); p.feel("content"); p.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; if (low) q.castShadow = false; } }); const f = p.info.headc, at = p.at0.head; this.foam = mesh(shape([[-0.075, -0.085, 0.135], [0.075, -0.085, 0.135], [0, -0.125, 0.150], [-0.115, -0.040, 0.095], [0.115, -0.040, 0.095], [-0.045, -0.040, 0.170], [0.045, -0.040, 0.170]].map(([x, y, z], i) => ["o", x, y, z, 0.050 - (i % 3) * 0.004, "#FBFAF4"])), gray, p.B.head); this.foam.position.set(f[0] - at.x, f[1] - at.y, f[2] - at.z);
        this.glass = mesh(shape([["c", 0, 0, 0, 0.40, 0.05, "#D9A441"], ["c", 0, 0.03, 0, 0.35, 0.04, "#BFD8DC", 1.1], [0.05, 0.065, 0.05, 0.10, 0.01, 0.42, "#EAF6F6", 1.1]])); this.glass.rotation.x = PI / 2; this.box = this.ice = null;
    }
    slips(_, dt) { const x = this.mx = (this.mx ?? 0) + (-this.roll * 0.42 - (this.mx ?? 0)) * (1 - Math.exp(-dt * 2.2)); this.glass.position.set(2.05 + x, 1.72, this.K.room[3] + 0.10); this.glass.rotation.y = x * 0.5; const m = this.man.obj; m.position.set(lerp(m.position.x || 2.05, 2.05 + x, 1 - Math.exp(-dt * 3)), 0, this.K.room[3] + 0.78); m.rotation.y = PI; }
    /** It takes her along: she sits on its rim */
    meets(L) {
        if (!L.def.poses.athomeRim) { const k = L.obj.scale.y; L.def = { ...L.def, poses: { ...L.def.poses, athomeRim: { sit: true, stiff: true, hips: [0, (this.K.top + 0.115) / k - L.at0.hips.y, 0], spine: [0.02, 0, 0], live: S => { const u = Math.sin((this.time || 0) * 5) * 0.03; S.head = [0.10, this.fishy || 0, 0]; S.fL = [0.09, 0.36 + u, 0.56, 0.1, -0.2]; S.fR = [-0.09, 0.36 - u, 0.53, -0.1, -0.2]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * 0.26 / k, (this.K.top + 0.06) / k, 0.02], e: [g, 0.2, -0.6], g: 0.35 }; } } } }; }
        this.mode = "ride"; this.sat = 1; this.k = 0; this.vy = 0; this.y = 0; this.log.push("sits"); WET.sits(); this.look = 1.7; this.up = Math.max(this.up, 0.4); this.goes = this.tn % 2 ? -1 : 1; L.pose("athomeRim", 0.14);
    }
    lands() { this.sat = 0; super.lands(); }
    greets() { }          // (nobody says anything in there. He nods)
    begin() { this.sat = 0; this.fishy = 0; this.nod = 0; this.mx = 0; super.begin(); }
    her(dt, t, A, o) {
        super.her(dt, t, A, o); if (this.mode !== "ride") this.sat = 0; if (this.sat) {          // (sideways on the rim, the way it's going; her head is turned to whoever lives there)
            const q = this.L.obj; this.y = 0; this.x = this.tx - this.goes * 0.36 * ease(this.k / 0.3); const turn = this.goes > 0 ? PI / 2 : -PI / 2; this.fishy += (this.goes * 0.55 - this.fishy) * (1 - Math.exp(-dt * 7)); q.rotation.set(0, lerp(PI, turn, ease(this.k / 0.25)), 0); q.position.set(this.x, 0, this.tz + 0.98); q.updateMatrixWorld(true); }
        for (const [i, a] of this.K.pass.entries()) if (t > a - this.K.cross[i] / 2) this.once("wet" + i, () => { if (!has("tub-slide-1")) WET.slosh(i); });
    }
    folk(dt, A) {
        const f = k => 1 - Math.exp(-dt * k), t = this.time; this.look = Math.max(0, this.look - dt); const met = this.mode === "ride" && this.look > 0.05, up = this.lk = (this.lk || 0) + ((met ? 1 : 0) - (this.lk || 0)) * f(met ? 9 : 4); if (met && up > 0.4) this.once("plop" + this.tn, () => heard("carp-plop", {}, WET.plop));
        const slop = clamp((this.tx - (this.wx ?? this.tx)) / Math.max(dt, 1e-3) * 0.045, -0.20, 0.20); this.wx = this.tx; this.sl = (this.sl || 0) + (slop - (this.sl || 0)) * f(6); this.water.position.y = this.K.top - 0.13 + 0.015 * Math.sin(t * 4) + 0.04 * this.up; this.water.rotation.z = this.sl + 0.03 * Math.sin(t * 5);
        // (it goes round and round; when somebody comes, it puts its head out and looks)
        const a = t * 1.5, g = this.carp, cx = 0.17 * Math.sin(a), cz = -0.05 + 0.42 * Math.cos(a), h = Math.atan2(0.17 * Math.cos(a), -0.42 * Math.sin(a)); g.position.set(lerp(cx, 0.27 * (this.goes || 1), up), this.K.top - 0.10 + 0.02 * Math.sin(t * 3) + 0.62 * up, lerp(cz, 0.66, up)); g.rotation.set(lerp(0, -0.95, up), lerp(Math.atan2(Math.sin(h), Math.cos(h)), -(this.goes || 1) * 0.95 + 0.10 * Math.sin(t * 2), up), 0.12 * Math.sin(t * 9) * (1 - up * 0.6), "YXZ");
        if (A.on) for (const s of [-1, 1]) if (Math.random() < dt * 16) this.drops(s);
        this.nod = Math.max(0, Math.sin(clamp((this.K.room[3] + 5.5 - this.z) / 2.2) * PI)); const near = this.z < this.K.room[3] + 5.5 && this.z > this.K.room[3] + 0.5; this.man.look(near ? this.L.B.head : null); this.man.update(dt, {});
    }
    /** what slops over */
    drops(s) { const D = this.wetAt || (this.wetAt = []); if (!this.wet) { this.wet = new THREE.InstancedMesh(this.set.own(shape([["o", 0, 0, 0, 0.05, "#A9DCE6", 1.15]])), this.table.material, 24); this.wet.frustumCulled = false; this.set.add(this.wet); } D.push({ x: this.tx + s * 0.5, y: this.K.top + 0.05, z: this.tz + (Math.random() - 0.5) * 1.6, vx: s * (0.5 + Math.random()), vy: 1 + Math.random() * 1.2, k: 0.6 + Math.random() }); if (D.length > 24) D.shift(); }
    outside(dt) { super.outside(dt); if (!this.wet) return; const M = this.M; let n = 0; for (const d of this.wetAt) { d.vy -= 9 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y < 0.02) { d.y = 0.02; d.vx = 0; d.k *= Math.exp(-dt * 1.5); } M.makeScale(d.k, d.y < 0.03 ? 0.15 : d.k, d.k).setPosition(d.x, d.y, d.z); this.wet.setMatrixAt(n++, M); } this.wet.count = n; this.wet.instanceMatrix.needsUpdate = true; }
}
