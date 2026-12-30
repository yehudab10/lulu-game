// scripts/homerun/roofs.js — GRAY TRIAL 1, ROOF TO ROOF: a jam on Kings Highway, two rows, forty cars on the hook, nose up. She runs by herself (column.js, footrun.js); this file only draws it and makes its sounds.
// &go=2.6: the column rolls, all of it, so many meters a second (0: it stands) · &hand=drag | flick | stick | spring | now
import * as THREE from "three";
import { makeSet } from "../../3d/js/core/sets.js";
import { nearCarsMesh, setShapeAt, SHAPES } from "../../3d/js/features/town/carshape.js";
import { Runner } from "../../3d/js/features/fivemin/footrun.js";
import { rumble } from "../../3d/js/input.js";
import { shape, glows, paint } from "./box.js";
import { tone, noise, hz } from "./snd.js";
import { column, Over, CO } from "./column.js";
import { Her } from "./her.js";
export const WAY = "now"; const PAINT = ["#8F989F", "#7C4A44", "#4E5D70", "#B4B0A6", "#5C6A58", "#9A8A70", "#66758A"], C = new THREE.Color(), TILE = 24, V = THREE.Vector3;
/** the tune of nothing in particular; what each thing under her feet says when she comes down on it: [Hz, how long, how loud, the click's Hz] */
const TUNE = [0, 4, 7, 9, 7, 4, 2, 5, 9, 11, 9, 5, 4, 7, 12, 11, 9, 7, 5, 2], SAYS = { tail: [236, 0.10, 0.20, 1500], glass: [620, 0.06, 0.09, 3600], roof: [172, 0.16, 0.26, 1000], hood: [204, 0.13, 0.22, 1300], cab: [92, 0.24, 0.34, 480], bonnet: [118, 0.18, 0.26, 700], seat: [84, 0.12, 0.22, 260], road: [70, 0.10, 0.2, 380] }, SIZE = { sedan: 1.12, wagon: 1, suv: 0.82, minivan: 0.72 };
const SND = {
    under(p, T, a = 1, when = 0) { const q = SAYS[p] || SAYS.roof, k = T && T.U && T.kind === "car" ? SIZE[T.U.id] * (T.U.what === "hers" ? 1.5 : 1) : 1; tone(q[0] * k, q[1], "sine", q[2] * a, q[0] * k * 0.55, when); tone(q[0] * k * 2.7, q[1] * 0.5, "triangle", q[2] * a * 0.3, 0, when); noise(0.035, q[2] * a * 0.5, q[3], when); },
    step(p, T) { const q = SAYS[p] || SAYS.roof, k = T && T.U && T.kind === "car" ? SIZE[T.U.id] : 1; tone(q[0] * k * 1.1, 0.045, "triangle", 0.055, q[0] * k * 0.8); noise(0.025, 0.035, q[3] * 1.3); },
    note(n, own, streak) { tone(hz(TUNE[n % 20]), 0.42, "triangle", own ? 0.16 : 0.045); if (own) tone(hz(TUNE[n % 20], 392), 0.28, "sine", 0.05); if (streak >= 3) tone(hz(TUNE[(n + 2) % 20], 98), 0.30, "triangle", 0.09, 0, 0.0); if (streak >= 6) { tone(hz(TUNE[n % 20], 784), 0.10, "square", 0.022, 0, 0.30); tone(hz(TUNE[(n + 1) % 20], 784), 0.10, "square", 0.018, 0, 0.44); } },
    jump: () => { tone(300, 0.12, "triangle", 0.07, 640); noise(0.07, 0.045, 1600); }, hop: () => noise(0.05, 0.03, 1200), side: () => { tone(360, 0.14, "triangle", 0.06, 540); noise(0.12, 0.06, 1100); },
    soft: () => { tone(150, 0.26, "sine", 0.26, 60); noise(0.18, 0.16, 240); noise(0.10, 0.05, 900, 0.10); }, up: () => { tone(120, 0.30, "sine", 0.2, 460); tone(240, 0.18, "triangle", 0.05, 800, 0.04); }, boing: () => { tone(130, 0.50, "sine", 0.30, 520); tone(196, 0.36, "triangle", 0.10, 780, 0.03); noise(0.10, 0.07, 500); },
    leaves: () => { noise(0.22, 0.11, 3000); noise(0.12, 0.06, 1900, 0.08); }, flap: () => { noise(0.07, 0.10, 520); }, there: () => [0, 4, 7, 12].forEach((n, i) => tone(hz(n), 0.8 - i * 0.05, "triangle", 0.13, 0, i * 0.11)),
};
function truck() { return shape([[0, 0.42, 0, 1.9, 0.28, 5.1, "#2E3138"], [0, 0.70, 1.35, 2.04, 0.34, 2.3, "#6B6F77"], [-0.98, 0.98, 1.35, 0.08, 0.26, 2.3, "#8A8E96"], [0.98, 0.98, 1.35, 0.08, 0.26, 2.3, "#8A8E96"], ...[0, 1, 2, 3].map(i => [(i % 2) * 0.10 - 0.05, 1.03 + i * 0.05, 1.5 + (i % 3) * 0.06, 1.35, 0.05, 1.3, ["#3A3E46", "#4A4E57", "#33363D", "#454A52"][i]]), [0, 1.0, 2.35, 0.14, 0.75, 0.14, "#D08A34"], [0, 1.6, 2.75, 0.12, 0.12, 0.9, "#D08A34"], [0, 0.70, -0.65, 2.04, 1.62, 1.7, "#8C9199"], [0, 1.50, 0.215, 1.6, 0.5, 0.05, "#1E242E"], [0, 1.48, -0.65, 2.07, 0.5, 1.1, "#242B36"], [0, 0.70, -2.05, 1.94, 0.80, 1.15, "#7D828B"], [0, 2.32, -0.95, 1.1, 0.09, 0.22, "#3A3A3E"], [-0.36, 2.41, -0.95, 0.24, 0.16, 0.24, "#FFA02E", 2.2], [0.36, 2.41, -0.95, 0.24, 0.16, 0.24, "#FFA02E", 2.2], ...[-1, 1].flatMap(s => [[s * 0.86, 0, 1.5, 0.28, 0.84, 0.84, "#17181B"], [s * 0.86, 0, -1.75, 0.28, 0.84, 0.84, "#17181B"], [s * 0.82, 0.74, 2.51, 0.22, 0.13, 0.03, "#E0584A", 1.7]])]); }
/** Twenty-four meters of Kings Highway in the evening: shops with awnings, lit, two floors with people home, trees, lamps */
function block() {
    const L = [[0, -0.3, 0, 15, 0.3, TILE, "#3E4149"], [0, 0.0, 0, 0.10, 0.012, TILE, "#8B8468"]]; for (const s of [-1, 1]) {
        L.push([s * 9.6, -0.2, 0, 4.4, 0.34, TILE, "#6E6C70"]); [["#6E5049", 8.2], ["#5D6068", 9.4], ["#77675A", 7.6], ["#584B52", 8.8]].forEach(([wall, h], i) => { const z = (i - 1.5) * 6, k = (i * 3 + (s > 0 ? 2 : 0)); L.push([s * 15.2, 0, z, 7, h, 5.95, wall], [s * 11.66, h, z, 0.5, 0.35, 5.95, "#8E867C"], [s * 11.66, 0.4, z, 0.1, 2.1, 4.8, k % 4 === 1 ? "#5A5348" : "#FFD48A", k % 4 === 1 ? 1 : 1.25], [s * 11.0, 2.65, z, 1.5, 0.14, 5.3, ["#7E4B45", "#3F6660", "#A5793C", "#55607E"][k % 4], 1.1]); for (const y of [3.9, 6.4]) for (const u of [-1.8, 0, 1.8]) if (y + 1.4 < h) L.push([s * 11.66, y, z + u, 0.1, 1.45, 1.0, (k * 5 + y * 2 + u * 3 | 0) % 3 ? "#FFCB74" : "#2E3547", (k * 5 + y * 2 + u * 3 | 0) % 3 ? 1.35 : 1]); });
        L.push([s * 7.9, 0.1, s * 5, 0.26, 2.9, 0.26, "#41372F"], ["o", s * 8.2, 4.1, s * 5, 1.5, "#47603F"], ["o", s * 8.7, 5.0, s * 5 + 0.7, 1.1, "#526C46"], [s * 7.7, 0.1, -s * 6, 0.12, 5.2, 0.12, "#2C332F"], [s * 7.0, 5.25, -s * 6, 1.5, 0.12, 0.2, "#2C332F"], [s * 6.5, 5.12, -s * 6, 0.5, 0.12, 0.26, "#FFE2AE", 2]);
    } return shape(L);
}
export async function open(o) { return new Roofs(o); }
class Roofs {
    constructor({ low, q, calm, again }) {
        const sky = "#2A3B66", haze = "#4B5480"; this.go = +(q && q.get("go")) || 0; this.again = again; this.low = low; this.calm = calm; const set = this.set = makeSet({ light: "dusk", sky, shadows: !low }), S = set.scene; S.fog = new THREE.Fog(haze, 30, 130); set.hemi.color.set("#93A6E0"); set.hemi.groundColor.set("#5A4A4A"); set.hemi.intensity = 1.55; set.sun.color.set("#FFB27A"); set.sun.intensity = 1.5; set.camera.far = 240; if (!low) Object.assign(set.sun.shadow.camera, { left: -12, right: 12, top: 20, bottom: -10 });
        const mat = this.mat = set.own(paint()), many = (g, n) => { const m = new THREE.InstancedMesh(set.own(g), mat, n); m.frustumCulled = false; m.receiveShadow = m.castShadow = !low; set.add(m); return m; }; this.tiles = many(block(), 7); this.tiles.castShadow = false; this.trucks = many(truck(), 24); this.cars = nearCarsMesh(low ? 16 : 24, false, { solid: true }); this.cars.frustumCulled = false; this.cars.castShadow = this.cars.receiveShadow = !low; set.add(this.cars);
        this.bed = many(shape([[0, 0, 0, 1.5, 0.28, 2.0, "#D9D4E4"], [0, 0.1, 0, 1.54, 0.05, 2.04, "#8893B8"], [0, 0.28, 0.62, 1.1, 0.12, 0.4, "#EEEAF2"]]), 4); this.hole = many(shape([[0, 0.72, 0, 1.36, 0.02, 1.9, "#20222A"], [0, 0.74, -0.45, 1.24, 0.2, 0.55, "#8E6A5C"], [0, 0.74, 0.5, 1.24, 0.2, 0.55, "#8E6A5C"], [0, 0.9, 0.78, 1.24, 0.4, 0.16, "#7C5A4E"], [0, 0.9, -0.16, 1.24, 0.4, 0.16, "#7C5A4E"]]), 4); this.branch = many(shape([[1.6, 3.42, 0, 5.4, 0.16, 0.18, "#4A3C31", 1, 0.1], ["o", -0.9, 3.45, 0, 0.62, "#4E6A44"], ["o", 0.2, 3.62, 0.15, 0.72, "#5B794D"], ["o", 1.3, 3.55, -0.1, 0.66, "#4E6A44"], ["o", -0.3, 3.32, -0.2, 0.45, "#6A8757"]]), 3); this.catch = new THREE.Mesh(set.own(shape([0, 1, 2, 3].map(i => [(i % 2) * 0.12 - 0.06, -0.62 + i * 0.14, (i % 3) * 0.1 - 0.1, 1.7, 0.13, 1.5, ["#3A3E46", "#565B66", "#33363D", "#4A4E57"][i]]))), mat); this.catch.visible = false; set.add(this.catch);
        this.glow = glows(low ? 60 : 110); set.add(this.glow.mesh); this.orange = new THREE.Color("#FF9A30"); this.red = new THREE.Color("#FF4A36"); this.white = new THREE.Color("#FFE9C0"); this.her = new Her(set, mat, low); this.M = new THREE.Matrix4(); this.qt = new THREE.Quaternion(); this.eu = new THREE.Euler(); this.p = new V(); this.one = new V(1, 1, 1); this.begin();
    }
    begin() {
        const Cn = this.C = column(SHAPES); this.road = { x: 0, w: Cn.first + 30.3, hw: 3.4, hl: 30, y: () => 0, vx: 0, vw: this.go, rail: true, kind: "road", part: () => "road" }; this.n = 0; this.t = 0; this.done = 0; this.flash = []; this.beat = 0; this.combo = 0; this.catchT = null;
        const h = this.her, O = this.O = new Over(Runner, Cn, { go: this.go, road: this.road, on: (n, ...a) => this.told(n, ...a) }); h.at(O.r); h.L.pose("stand", 0);
    }
    get r() { return this.O.r; }
    told(n, ...a) {
        const h = this.her, r = this.O ? this.O.r : null; if (!r) return;
        if (n === "step") SND.step(this.O.part(), a[0]); else if (n === "part") SND.step(a[0], a[1]); else if (n === "hop") { SND.hop(); h.fly(); } else if (n === "jump") { SND.jump(); rumble(0.1, 0.3, 50); h.fly(); } else if (n === "bump") h.fly(); else if (n === "up") { SND.up(); h.fly(); } else if (n === "boing") { SND.boing(); rumble(0.3, 0.6, 160); h.fly(1); }
        else if (n === "land") { const [T, v, own, p, streak] = a; h.land(); h.big = 0; if (v < 0.5) return; SND.under(p, T, Math.min(1, Math.max(0.4, v / 8))); if (T.kind !== "road") { SND.note(this.n++, own, streak); if (T.U) this.flash.push({ U: T.U, t: 0, own }); } this.combo = streak; h.puff(r, v, own ? "#FFE3B0" : "#C9CBD6", own ? 9 : 5); rumble(Math.min(1, v * 0.05), 0.1, 60); if (T.U && T.U.what === "open" && p === "seat") SND.flap(); }
        else if (n === "soft") { const T = a[0]; SND.soft(); rumble(0.4, 0.2, 140); h.L.pose("crouch", 0.1); h.puff(r, 5, "#6B6F7A", 14); if (T.loose) this.catchT = T; } else if (n === "leaves") { SND.leaves(); for (let i = 0; i < 12; i++) h.fx.emit(r.x, r.y + 1.3, -r.w, Math.sin(i * 2) * 1.6, 1 + (i % 3) * 0.6, Math.cos(i * 3) - 2, 0.07, 1.1, i % 2 ? "#7E9A46" : "#99A44E", 3); } else if (n === "off" && a[0] === "mat") { SND.flap(); h.fx.emit(r.x, r.y + 1.5, -r.w, 1.2, 2.4, 2, 0.2, 0.9, "#3C4048", 8); }
    }
    update(dt, h) {
        this.t += dt; const O = this.O, r = O.r; if (this.road.vw) this.road.w += this.go * dt; if (!this.done) { const out = r.on === this.road; O.update(dt, out ? {} : h); if (out) { r.speed = Math.max(0, r.speed - dt * 6); if (r.speed < 0.1) { this.done = 1e-6; SND.there(); } } } else { this.done += dt; if (this.done > 1.2 && h.jump) { this.begin(); return; } }
        this.draw(dt); this.her.draw(dt, r, O, this.done); const wide = innerWidth > innerHeight; this.her.lens(dt, r, { wide, close: this.done ? Math.min(1, this.done / 1.2) : 0 }); const s = this.set.sun; s.target.position.set(r.x, 0, -r.w - 6); s.position.copy(s.target.position).add(this.p.set(-10, 13, 12)); s.target.updateMatrixWorld();
    }
    draw(dt) {
        const { M, p, one, qt, eu, cars, trucks, glow } = this, r = this.O.r, cam = this.set.camera, base = r.w; glow.clear(); let n = 0, k = 0, b = 0, h = 0, l = 0; const shift = this.go * this.O.t; this.flash = this.flash.filter(f => (f.t += dt) < 0.5);
        const near = this.C.units.filter(U => U.w0 + shift > base - 16 && U.w0 + shift < base + 110).sort((a, c) => Math.abs(a.w0 + shift - base) - Math.abs(c.w0 + shift - base)), blink = Math.sin(this.t * 7);
        for (const U of near) { const w0 = U.w0 + shift, x = U.x;
            if (U.what !== "bare" && n < cars.instanceMatrix.count) { const s = SHAPES[U.id], z = -(w0 + s.L), a = CO.tilt; qt.setFromEuler(eu.set(-a, Math.PI, 0, "YXZ")); cars.setMatrixAt(n, M.compose(p.set(x, CO.axle * Math.sin(a) - U.dip + 0.02, z), qt, one)); cars.setColorAt(n, C.set(U.what === "hers" ? "#E79ABF" : PAINT[(U.i * 5 + U.r * 3) % 7])); setShapeAt(cars, n++, U.id);
                if (U.what === "mattress") { const y = this.top(U, 0.47); qt.setFromEuler(eu.set(CO.tilt, 0, 0)); this.bed.setMatrixAt(b++, M.compose(p.set(x, y - 0.29, -(w0 + s.L * 0.94)), qt, one)); } if (U.what === "open") { qt.setFromEuler(eu.set(CO.tilt, 0, 0)); this.hole.setMatrixAt(h++, M.compose(p.set(x, this.top(U, 0.4) - 0.88, -(w0 + s.L * 0.82)), qt, one)); }
                const f = this.flash.find(q => q.U === U); for (const s1 of [-1, 1]) glow.put(x + s1 * 0.66, 0.62, -(w0 - 0.05), f ? 1.5 : 0.62, this.red, cam); }
            if (k < 24) { qt.identity(); trucks.setMatrixAt(k++, M.compose(p.set(x, -U.dip, -(U.cab.w + 0.65 - 0.0)), qt, one)); for (const s1 of [-1, 1]) if ((blink * s1 * (U.n % 2 ? 1 : -1)) > -0.2) glow.put(x + s1 * 0.36, 2.52 - U.dip, -(U.cab.w + 0.95 + 0.65), 2.0, this.orange, cam); }
            if (U.what === "branch" && l < 3) { qt.setFromEuler(eu.set(0, U.r ? 0 : Math.PI, 0)); this.branch.setMatrixAt(l++, M.compose(p.set(x, 0.62, -U.cab.w), qt, one)); }
        }
        cars.count = n; trucks.count = k; this.bed.count = b; this.hole.count = h; this.branch.count = l; for (const m of [cars, trucks, this.bed, this.hole, this.branch]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } cars.geometry.attributes.ishape.needsUpdate = true;
        const t0 = Math.floor((base - 14) / TILE); for (let i = 0; i < 7; i++) this.tiles.setMatrixAt(i, M.makeTranslation(0, 0, -(t0 + i + 0.5) * TILE)); this.tiles.instanceMatrix.needsUpdate = true; glow.done();
        const c = this.catchT; this.catch.visible = !!c; if (c) { this.catch.position.set(c.x, c.y - 0.06, -c.w); if (c.w < base - 9) this.catchT = null; }
    }
    top(U, k) { return U.car.y(k, U.car); }
    free() { this.her.L.free(); const g = this.cars.geometry; for (const k of Object.keys(g.attributes)) if (k !== "ishape") g.deleteAttribute(k); g.dispose(); this.cars.dispose(); this.cars.removeFromParent(); this.glow.free(); this.set.dispose(); }
}
