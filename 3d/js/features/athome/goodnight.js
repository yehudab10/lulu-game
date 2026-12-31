// features/athome/goodnight.js — 6.10 "GOOD NIGHT, MRS. ADLER." (chapter 6, docs/next/home/yourturn.md). storymode.html?storymode=1&athome=goodnight
//     open(o) → the scene; o.end(): it's black, and the end card comes
// Lulu's alone with it. The room is 6.8's (moreleaf.js › after): the leaf in the table, the long street, no bow. One chair, a mountain of plates, all washed.
//     alone   from behind: the lamp, the round table, her hair with the spoon in it. Both hands in her lap; once she straightens the spoon
//     cheek   she lays it on the cloth beside the red house; the lens tips over with her
//     peep    in at its top window. THERE'S THIS VERY ROOM IN IT, not one built after it: the same lamp, the same table, the same Lulu, and the lens stands where it stood in the first picture. All that's new is the red wall with the window sawn into it. And the small one straightens the spoon in her hair
//     below   one floor farther down, a radiator. "Good night, Mrs. Adler." NO KNOCK. Nothing to be heard but the hum
//     gone    the gold's gone: from down there first, then from the plate, the wall, her face. She lifts her head and looks; one sees her eye, and in the next picture
//     eye     the same one, as big as the window (bigeye.js), and kind. The spoon isn't to be seen beside it: that's for 7.1 to find. It blinks. Black
// ONE THING ONLY TO PRESS: ✋ on the small house, and she lays her cheek beside it; nothing on the table is touched any more, her hands are in her lap. Whoever does nothing sees it blink a second time.
import * as THREE from "three";
import { Bag, chair } from "../fivemin/guests.js";
import { CAST_ } from "../fivemin/upstairs.js";
import { letsGo } from "./hand.js";
import { fade } from "../fivemin/stage.js";
import * as SOUND from "../fivemin/sound.js";
import { TOP, BACK } from "./fullroom.js";
import { MoreLeaf, need as need68 } from "./moreleaf.js";
import { WOOD } from "./boardplan.js";
import { bake } from "./answers.js";
import { hangs } from "./hairspoon.js";
import { bigEye } from "./bigeye.js";
import { tone, noise } from "./sound.js";
import { V3, PI, cl, tau, soft } from "./walkin.js";
SOUND.NEEDS.night610 = ["window-hum"];
export const need = () => need68();
export const open = async (o = {}) => { await need(); return new GoodNight(o); };
/** seconds. alone: how long one sees her · lap, spoon: when her hands go there, when she straightens it · lies, rests: her cheek goes down, and lies · in: into the window · peeps, same, lower: how long one looks in there, when the small one straightens hers, when she bends lower · down, looks: one floor down, and till she says it · quiet: NO KNOCK · dims: the light goes · lifts: she lifts her head · still, blinks, again: the eye, from the moment one sees it · black: from its last blink on (it's open again for a good second before it goes dark) */
export const T610 = { alone: 6.0, waits: 5, lap: 1.4, spoon: 3.6, lies: 2.4, rests: 1.6, in: 1.3, peeps: 8.0, same: 1.8, lower: 5.4, down: 1.0, looks: 1.8, quiet: 4.6, dims: 1.4, lifts: 3.6, still: 1.6, blinks: 3.6, again: 7.0, black: 2.1 };
/** where her chair stands (from the table's edge), and where the red wall is that one looks in by · how far she's turned on it (so that one sees the spoon) · how large its two windows are, how high their middles */
const SITS = 0.30, WALL = 0.46, TURNED = 0.42, HOLES = { up: { w: 0.66, h: 1.36, y: [1.60, -1.62] }, wide: { w: 1.56, h: 1.10, y: [1.50, -1.62] } };
export class GoodNight extends MoreLeaf {
    constructor(o) {
        super({ ...o, after: true, washed: true }); const S = this.room.scene, w = this.wide, u = this.u, z = this.z6 = WOOD + this.Lf.gap + SITS, x = this.x6 = w ? 0.05 : -0.12; this.beat = "alone"; this.done = false; this.feet.visible = false; this.said_.length = 0;
        for (const n of ["Chairs", "Laid"]) { const q = u.obj.getObjectByName(n); if (q) q.visible = false; }          /* (everybody has taken their own chair home) */
        const L = this.lulu = CAST_.lulu(); L.wear({ bag: false, shades: true }); const P = L.def.poses.sit, lap = { L: { h: [0.055, 0.655, 0.215], e: [1, -0.2, -0.6], f: [-0.85, -0.12, 0.45], p: [-0.1, -0.95, -0.2], g: 0.3 }, R: { h: [-0.055, 0.672, 0.225], e: [-1, -0.2, -0.6], f: [0.85, -0.14, 0.42], p: [0.1, -0.95, -0.2], g: 0.3 } }, edge = { L: { h: [0.20, 0.80, 0.36], e: [1, -0.3, -0.5], f: [-0.4, -0.1, 0.9], p: [0, -1, 0], g: 0.2 }, R: { h: [-0.20, 0.80, 0.36], e: [-1, -0.3, -0.5], f: [0.4, -0.1, 0.9], p: [0, -1, 0], g: 0.2 } }, sits = { ...P, ...lap, spine: [0.08, 0, 0], chest: [0.08, 0, 0], neck: [0, 0.22, 0], head: [0.10, 0.30, 0] };
        L.def = { ...L.def, poses: { ...L.def.poses, at: { ...P, ...edge, spine: [0.10, 0, 0], chest: [0.10, 0, 0], neck: [0, 0.22, 0], head: [0.16, 0.30, 0] }, lap: sits, spoon: { ...sits, head: [0.08, 0.30, -0.10], L: { in: "head", h: [0.290, 1.665, 0.030], e: [1, -0.4, -0.2], f: [-0.45, 0.60, 0.40], p: [-0.9, -0.1, 0.1], g: 0.55, th: 0.5 }, live(q, t) { q.L.h = [q.L.h[0], q.L.h[1] + 0.012 * Math.sin(t * 9), q.L.h[2]]; } }, cheek: { ...P, ...lap, spine: [0.46, 0, 0], chest: [0.50, 0, 0.04], neck: [0.20, 0.10, 0.25], head: [0.10, 0.25, 0.80] }, lifts: { ...P, ...lap, spine: [0.16, 0, 0], chest: [0.14, 0, 0], neck: [-0.06, 0, 0], head: [-0.16, 0, 0] } } };
        L.pose("at", 0).feel("calm"); L.obj.position.set(x, 0, z); L.obj.rotation.y = PI + TURNED; S.add(L.obj); this.spoon = hangs(L, q => this.own(q)); this.spoon.traverse(o => { if (o.isMesh) { const m = o.material = this.own(o.material.clone()); if (m.emissive) { m.emissive.set("#8a6a42"); m.emissiveIntensity = 0.55; } } }); this.sp0 = this.spoon.quaternion.clone(); { const a = new V3(0.70, 0.62, -0.22).normalize(), f = new V3(-0.35, 0, -1), c = new V3().crossVectors(f, a).normalize(); f.crossVectors(a, c); this.sp1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(c, f, a)); } /* (hanging, from behind one would only see its edge: there it sticks out of her hair to the side, its bowl toward us) */ const c = this.seat = chair(0); this.own(c.geometry); c.position.set(x, 0, z + 0.03); c.rotation.y = PI + TURNED; c.castShadow = false; S.add(c);
        this.far_ = ["Rows", "Legs", "Shoes", "Bubbe"]; /* (from back here nobody sees them; some of them come a moment later) */ this.plates(); this.wall(); const E = this.Eye = bigEye({ low: this.low, hair: L.look_ && L.look_.color || undefined }); E.obj.scale.setScalar(w ? 0.90 : 0.84); E.obj.position.set(-0.08, 0.93, -0.60); E.obj.visible = false; E.spoon(false).crumb(true); this.V.obj.add(E.obj); this.dim = this.dark = 0;
        const W = u.view.position.x, y1 = HOLES[w ? "wide" : "up"].y[1], zl = z + (w ? 2.05 : 2.10), H = this.B.obj.localToWorld(this.B.at("pot", new V3())), behind = w ? [x + 0.10, 1.70, zl, x - 0.05, 1.10, -1.0, 46] : [x + 0.05, 1.84, zl, x - 0.02, 1.08, -1.0, 58];
        Object.assign(this.SHOTS, { alone: { up: behind, wide: behind }, cheek: { up: [H.x + 0.52, H.y + 0.19, H.z + 0.62, H.x + 0.02, H.y + 0.24, H.z - 0.05, 46], wide: [H.x + 0.62, H.y + 0.17, H.z + 0.62, H.x + 0.02, H.y + 0.20, H.z - 0.05, 40] }, peep: { up: behind, wide: behind }, below: { up: [x + 0.05, y1 + 0.22, zl, x - 0.02, y1 - 0.24, -1.0, 58], wide: [x + 0.10, y1 + 0.18, zl, x - 0.05, y1 - 0.28, -1.0, 46] },
            gone: { up: [x - 0.50, 1.20, z - 1.66, x - 0.035, 1.02, z, 54] /* (the spoon has to be in it: it's the last time one sees it from the front) */, wide: [x - 0.66, 1.14, z - 1.50, x + 0.16, 1.02, z, 40] }, eye: { up: [W + 0.02, 1.52, 0.62, W - 0.01, 1.50, BACK, 58], wide: [W + 0.06, 1.52, 0.85, W, 1.50, BACK, 42] } });
        this.topAt = new V3(H.x + 0.039, H.y + 0.292, H.z - 0.045); this.cut("alone"); this.go(() => this.nights());
    }
    /** by the sink: a mountain of them, all washed */
    plates() { const b = new Bag(), k = this.u.L.kitchen, x = (k[0] + k[1]) / 2; let n = 0; for (const [a, c, d] of [[-0.22, 13, -1.12], [0.05, 19, -1.16], [0.30, 9, -1.10]]) for (let i = 0; i < c; i++) { n++; b.cyl(0.125, 0.085, 0.014, n % 5 ? "#f6efe2" : "#dfe7ea", x + a + 0.010 * Math.sin(n * 2.3), 0.915 + i * 0.021, BACK + d + 0.008 * Math.cos(n * 1.7), 0, 0, 0.02 * Math.sin(n), 11); } const m = b.done("Washed"); this.own(m.geometry); m.castShadow = false; this.room.scene.add(m); this.washed = m; }
    /** the small house's wall from outside, so near that one sees the grain: two windows one above the other. In the upper one there's this room; in the lower one Mrs. Adler's: only a radiator, a chair, a window on the wall next door */
    wall() {
        const b = new Bag(), g = this.peeps = new THREE.Group(), x = this.x6 - (this.wide ? 0 : 0.045), z = this.z6 + WALL, { w, h, y } = HOLES[this.wide ? "wide" : "up"], red = "#a83e28", cut = "#d9ac78", X = 3.4; g.name = "SmallHouseWall";
        const box = (x0, x1, y0, y1) => b.box(x1 - x0, y1 - y0, 0.16, red, x + (x0 + x1) / 2, (y0 + y1) / 2, z); box(-X, -w / 2, -4.6, 4.2); box(w / 2, X, -4.6, 4.2); box(-w / 2, w / 2, y[0] + h / 2, 4.2); box(-w / 2, w / 2, y[1] + h / 2, y[0] - h / 2); box(-w / 2, w / 2, -4.6, y[1] - h / 2);
        for (const c of y) for (const s of [-1, 1]) b.box(0.05, h + 0.10, 0.20, cut, x + s * (w / 2 + 0.005), c, z).box(w + 0.10, 0.05, 0.20, cut, x, c + s * (h / 2 + 0.005), z).box(w, h, 0.02, (c > 0) === (s > 0) ? "#f3dfb4" : "#4a2620", x + s * (w + 0.62), c, z + 0.085);
        for (let i = 0; i < 46; i++) { const r = q => { const v = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); }, a = (r(1) - 0.5) * 2 * X, c = -4 + 7.6 * r(2); if (y.some(q => Math.abs(c - q) < h / 2 + 0.12) && Math.abs(a) < w / 2 + 1.55) continue; b.box(0.35 + 0.9 * r(3), 0.010, 0.004, i % 2 ? "#8c3020" : "#bb5038", x + a, c, z + 0.082); }
        const f = y[1] - h / 2 - 0.10, back = z - 2.3, green = "#7fa08e"; b.box(4.2, 2.2, 0.06, green, x, f + 1.10, back).box(0.06, 2.2, 2.3, "#6f9080", x - 1.7, f + 1.10, z - 1.15).box(0.06, 2.2, 2.3, "#6f9080", x + 1.7, f + 1.10, z - 1.15).box(4.2, 0.05, 2.3, "#a8794e", x, f, z - 1.15).box(4.2, 0.05, 2.3, "#efe4cf", x, f + 2.20, z - 1.15);
        for (let i = 0; i < 9; i++) b.box(0.105, 0.86, 0.17, "#f3efe4", x - 0.50 + i * 0.125, f + 0.55, back + 0.22).ball(0.052, 0.05, 0.085, "#f3efe4", x - 0.50 + i * 0.125, f + 0.98, back + 0.22, 7); b.rod([x + 0.50, f + 0.20, back + 0.22], [x + 0.78, f + 0.20, back + 0.22], 0.028, "#d8c9a4", 7).cyl(0.045, 0.045, 0.05, "#a8854a", x + 0.70, f + 0.27, back + 0.22, 0, 0, 0, 9).rod([x + 0.78, f + 0.02, back + 0.22], [x + 0.78, f + 0.22, back + 0.22], 0.028, "#d8c9a4", 7);
        b.box(0.92, 0.92, 0.05, "#efe9dc", x - 0.02, f + 1.72, back + 0.03).box(0.78, 0.78, 0.05, "#b06a4c", x - 0.02, f + 1.72, back + 0.04).box(0.03, 0.80, 0.05, "#efe9dc", x - 0.02, f + 1.72, back + 0.06).box(0.80, 0.03, 0.05, "#efe9dc", x - 0.02, f + 1.72, back + 0.06); for (let i = 0; i < 5; i++) b.box(0.76, 0.012, 0.05, "#93543c", x - 0.02, f + 1.42 + i * 0.15, back + 0.045);
        const m = b.done("RedWall"), c = chair(0), M = this.peepM = this.own(new THREE.MeshBasicMaterial({ vertexColors: true })); for (const q of [m, c]) { bake(q.geometry); this.own(q.geometry); q.material = M; q.castShadow = q.receiveShadow = false; } M.color.copy(PEEP); c.position.set(x - 1.05, f + 0.02, z - 1.25); c.rotation.y = 0.9; g.add(m, c); g.visible = false; this.room.scene.add(g);
    }
    // ── the order of it
    async nights() {
        const T = T610, L = this.lulu, wait = s => this.wait(s), says = n => this.said_.push(n), straight = async n => { L.pose("spoon", 0.45); says(n); tone(1900, 0.05, "sine", 0.018, 1850); await wait(1.5); L.pose("lap", 0.6); };
        this.hums(true); await wait(T.lap); L.pose("lap", 0.8); says("lap"); await wait(T.spoon - T.lap); void straight("spoon"); await wait(T.alone - T.spoon);
        // ✋ the small house: she lays her cheek down beside it. (Whoever keeps their hands in their lap, too: she does it by herself)
        await this.hand(() => _b.copy(this.topAt).setY(this.topAt.y + 0.02), T.waits); says("bends");
        this.beat = "cheek"; L.pose("cheek", 1.2); this.cut("cheek", T.lies); this.tips = 1; says("cheek"); await wait(T.lies + T.rests); this.zooms = 0; await wait(T.in);
        // in at its top window: this room, this Lulu
        this.zooms = null; this.tips = this.tip8 = 0; this.beat = "peep"; L.pose("lap", 0); this.cut("peep"); says("peep"); await wait(T.same); void straight("same"); await wait(T.lower - T.same); L.pose("cheek", 1.5); says("lower"); await wait(T.peeps - T.lower);
        this.beat = "below"; this.cut("below", T.down); await wait(T.down + T.looks); await this.say("goodnight6"); says("line"); const q0 = this.t; await wait(T.quiet); this.quiet = this.t - q0;
        this.beat = "dims"; this.dim = 1; this.hums(false); says("dims"); await wait(T.dims);
        this.beat = "gone"; L.pose("cheek", 0); this.cut("gone"); await wait(0.4); L.pose("lifts", 1.0); await wait(1.0); L.feel({ wide: 0.60, browL: 0.60, browR: 0.60, sad: 0.35, open: 0.14 }); this.sees = true; says("lifts"); await wait(T.lifts - 1.4);
        // nobody has seen it come: it's there
        this.beat = "eye"; this.only = true; this.asked = false; this.cut("eye"); says("eye"); const e0 = this.t, E = this.Eye; E.kind(0.95).brow(0.35).look(0.05, -0.12); await wait(T.still); E.look(-0.10, -0.30); await wait(T.blinks - T.still); this.blinks(); this.asked = false;
        await this.wait(0.9); await this.when(() => this.asked || this.t - e0 > T.again, 9); if (!this.asked) this.blinks(); await wait(T.black - 0.45); this.beat = "black"; void fade(1, 0.30); await wait(0.45); says("black"); this.done = true; this.beat = "end"; if (this.o.end) this.o.end();
    }
    blinks() { this.Eye.blink(); this.said_.push("blink"); noise(0.05, 0.10, 420); tone(150, 0.10, "sine", 0.10, 96); }
    /** the hum of it, from its first moment till the light goes */
    hums(on) { this.humTo = on ? 0.34 : 0; if (on && !this.M_) this.M_ = SOUND.mouth(); if (this.M_) this.M_.to("window-hum", this.humTo, { tc: on ? 1.2 : 0.5 }); }
    // ── hands: a press or a tap only shortens the last looking
    finger() { const down = () => { if (this.asks) this.asks.hit = true; else this.pressed = true; }; window.addEventListener("pointerdown", down); this.unhand = () => window.removeEventListener("pointerdown", down); }
    /** it goes dark, as when somebody steps in front of a lamp: one number for the lamp, the sun, the walls */
    dims_(dt) {
        const was = this.dark; this.dark += cl(this.dim - this.dark, -dt / 1.9, dt / 1.9); const S = this.room, A = this.lit0 ||= { s: S.sun.intensity, h: S.hemi.intensity, k: S.key ? S.key.intensity : 0, c: S.hemi.color.clone(), g: S.hemi.groundColor.clone(), l: (S.three || []).map(l => l.intensity) }; if (this.dark === was && this.dimmed) return; this.dimmed = true; const d = soft(this.dark); S.sun.intensity = A.s * (1 - 0.94 * d); if (S.key) S.key.intensity = A.k * (1 - 0.85 * d); S.hemi.intensity = A.h * (1 - 0.30 * d); S.hemi.color.copy(A.c).lerp(_col.set("#8fa0d8"), d); S.hemi.groundColor.copy(A.g).lerp(_col.set("#4a4a6a"), d); (S.three || []).forEach((l, i) => { l.intensity = A.l[i] * (1 - 0.90 * d); }); this.lamp.traverse(m => { if (m.isMesh && m.material.emissive) m.material.emissiveIntensity = 1.1 * (1 - 0.94 * d); }); this.peepM.color.copy(PEEP).lerp(_col.set("#2a2a4a"), d);
    }
    /** with her cheek on the table the picture lies on its side a little; and then it goes to the small house's top window and in */
    lens(dt) {
        super.lens(dt); const cam = this.set.camera, k = this.zooms == null ? 0 : soft(this.zooms), r = (this.tip8 || 0) * (this.wide ? 0.13 : 0.17) * (1 - k); if (!r && !k) return; cam.rotateZ(r); if (k) { const P = this.topAt; cam.position.lerp(_a.set(P.x, P.y, P.z + 0.066), k); if (cam.fov) { cam.fov = this.fov + (24 - this.fov) * k * k; cam.updateProjectionMatrix(); } _m.lookAt(cam.position, P, _up); cam.quaternion.slerp(_q.setFromRotationMatrix(_m), soft(k * 1.6)); } cam.updateMatrixWorld();
    }
    every(dt, use) {
        if (use || this.pressed) this.asked = true; this.pressed = false;
        this.light(dt); this.r0.shine(); this.K.update(dt); this.D.update(dt); this.V.update(dt); this.B.update(dt); this.Lf.update(); this.unties(dt); this.X.update(dt); this.F_.update(dt); this.dz = this.nail.position.z = this.Lf.gap; this.St.walks(1.6, true); this.St.update(dt); this.u.update(dt); this.draws(); this.blades.rotation.z -= dt * 3.5; if (this.M_) this.M_.tick(); this.dims_(dt); this.peg.obj.visible = false; this.hand_.g.visible = false;
        const s = this.shot, body = ["alone", "peep", "gone", "eye"].includes(s); this.lulu.obj.visible = this.seat.visible = body; if (body) { if (this.sees) this.lulu.look(this.u.obj.localToWorld(_a.set(this.u.view.position.x, 1.5, BACK))); this.lulu.update(dt, {}); } this.peeps.visible = s === "peep" || s === "below"; this.spoon.quaternion.copy(s === "gone" ? this.sp0 : this.sp1); if (this.birds) this.birds.visible = false; if (this.bubbe) this.bubbe.visible = false;
        this.cake.visible = s !== "below" && s !== "peep"; this.cake.position.set(this.x6 + (s === "gone" && !this.wide ? 0.10 : 0.34), TOP + 0.001, WOOD + this.Lf.gap - 0.16); this.V.obj.children.forEach(o => { if (o === this.Eye.obj) o.visible = !!this.only; else if (this.only) o.visible = false; }); if (this.only) this.Eye.update(dt); else for (const n of this.far_) { const o = this.V.obj.getObjectByName(n); if (o) o.visible = false; }
        this.tip8 = (this.tip8 || 0) + ((this.tips || 0) - (this.tip8 || 0)) * tau(dt, 2.2); if (this.zooms != null) this.zooms = Math.min(1, this.zooms + dt / T610.in);
    }
    away() { if (this.M_) this.M_.stop(); this.Eye.dispose(); for (const o of [this.washed, this.peeps, this.seat, this.lulu.obj]) o.removeFromParent(); letsGo(this.lulu); super.away(); }
}
const PEEP = new THREE.Color(1.02, 0.90, 0.74), _a = new V3(), _b = new V3(), _up = new V3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _col = new THREE.Color();
