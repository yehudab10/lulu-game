// features/athome/supper.js — THROUGH SOMEBODY'S DINNER (season 2, chapter 7; docs/next/home/cold.md 7.4, 2): a house comes straight at her with its door open. In, a hall, a kitchen with a waxed floor, a family of six round a table that slides from wall to wall, out at the back.
// The kitchen tips, first; then the table goes, with everybody at it, and they go on eating. She runs almost on the spot. Three times (T5.pass), on a beat.
//   whoever does nothing: she goes under it on her stomach, and six pairs of feet go up without anybody looking down · whoever jumps: she lands on it and rides along between the plates, to the wall · left and right: a little out of the way, no more
// NOTHING CAN GO WRONG and nothing takes longer: the clock is the same for everybody. In the back door, all the way, stands the light on the hill (hill.js).
// Everything's in the house's own meters: she runs from z = T5.from to T5.out (−z: ahead); the street outside slides past under it.
import "./coldlines.js";
import { hangs } from "./hairspoon.js";
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble, glyph } from "../../input.js";
import { promptAt } from "../fivemin/night.js";
import * as HUD from "../../hud.js";
import * as F from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import { dressed, hand, REST } from "../fivemin/upstairs.js";
import * as talk from "../fivemin/talk.js";
import { doorlight, shape, paving, front, sketch, calmly } from "./slideshape.js";
import { Hill } from "./hill.js";
import { isWide } from "./still.js";
import { tone, noise } from "./sound.js";
import { opens, shuts, heard, street, readySounds } from "./slidesound.js";
const V = THREE.Vector3, RAD = Math.PI / 180, PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** Meters, seconds. speed: outside (the house comes, too), in the hall, on the wax, out at the back · pass: when the table meets her, counted from the kitchen's door; cross: how long it takes from wall to wall; tips: so long before that the room tips · lean: degrees · wall: how far out the table stands
 *  from: she comes from the slide, a step before the door (down: so high above the ground; from the house before this one) · dark: how far up the hill the lights have gone out
 *  room: half its width, its height, where the kitchen begins and ends · near: the middle of the table is that far ahead of her: so she goes under its near end, and nobody sits between her and the lens · lens: behind her, above her, field of view, upright / lying down */
/* (warm: from where to where it gets as light as it is in there) */ export const T5 = { ears: "hillsupper", warm: [1.6, -7.0], dark: 0.66, from: 2.6, out: -24.5, speed: [8.4, 6.2, 1.3, 4.6], pass: [2.0, 5.6, 9.0], cross: [1.5, 1.25, 1.05], tips: 0.75, lean: 3.4, wall: 2.3, room: [3.8, 3.7, -5, -19], top: 0.95, near: 1.35, lens: [[4.7, 2.5, 64], [4.9, 2.1, 46]], lamps: [-7.6, -11.8, -16], win: [-9.9, -13], look: { wall: "#CDBB9C", dado: "#7F9A8C", trim: "#EFE6D3", out: "#A8705A", tiles: ["#D9CBB0", "#8E5B4C"], tile: 1.5 } };
const SEAT = 0.63, SEATS = [[-1, -0.95], [-1, 0], [-1, 0.95], [1, -0.95], [1, 0], [1, 0.95]];
/** Six at table, and nobody one has met: three of them can say it, a different one each time */
const FAMILY = [
    () => PP.guest(8, { a: "#8C5A6A", d: "#E8D6B8", hair: "#C9C2B8" }).wear({ pearls: false }), () => dressed(PP.passer(5), { a: "#6F7F56", d: "#4C4650", hair: "#6B4526" }, { fedora: false, beard: false }), () => PP.guest(1, { a: "#C08A3E", hair: "#3A2A22" }).wear({ pearls: false }),
    () => dressed(PP.passer(1), { a: "#7A5E86", d: "#4A4A56", hair: "#D8D2C8" }, { fedora: false }), () => PP.guest(11, { a: "#4F8A84", hair: "#8A5A34" }).wear({ pearls: false }), () => dressed(PP.passer(5), { a: "#5C7892", d: "#55483C", hair: "#2A2320" }, { fedora: false, beard: false }),
], MEN = [5, 3, 1];
export const needSupper = (ears = "hillsupper") => Promise.all([PP.ready("lulu", "guest", "passer"), readySounds(ears)]);
export const SND = {
    slide: (k, s) => heard("supper-slide", { take: 1 + k, vol: 0.9, pan: -0.3 * s }, () => { noise(1.0, 0.10 + k * 0.03, 240); tone(70 + k * 8, 1.0, "sine", 0.16, 48); }), thud: k => heard("supper-bump", {}, () => { tone(66, 0.30, "sine", 0.42, 34); noise(0.10, 0.22, 300); for (let i = 0; i < 5; i++) tone(1500 + ((i * 7 + k * 3) % 5) * 330, 0.05, "triangle", 0.035, 0, 0.03 + i * 0.045); }), fork: () => heard("fork-clink", {}, () => { tone(2500, 0.035, "triangle", 0.035); tone(3100, 0.03, "triangle", 0.02, 0, 0.05); }), lamp: () => heard("fringe-swing", {}),
    jump: () => { tone(300, 0.14, "triangle", 0.08, 620); noise(0.09, 0.05, 1500); }, land: () => { tone(120, 0.14, "sine", 0.26, 60); noise(0.06, 0.12, 700); for (let i = 0; i < 3; i++) tone(1900 + i * 420, 0.04, "triangle", 0.03, 0, i * 0.03); }, belly: () => { noise(0.7, 0.09, 900); tone(240, 0.6, "sine", 0.05, 120); }, step: () => { tone(150, 0.05, "triangle", 0.05, 100); noise(0.03, 0.035, 1600); }, tip: () => tone(88, 0.55, "triangle", 0.06, 128), out: () => { tone(196, 0.9, "triangle", 0.14); tone(294, 0.9, "triangle", 0.09, 0, 0.09); },
};
export class Supper {
    constructor(o = {}) { this.o = o; const job = this.makes(o); if (o.held) this.making = job; else { while (!job.next().done); this.starts(); } }
    /** (made in pieces while she's still on the roofs: chapter.js › early) */
    starts() { if (this.o.end) this.end = this.o.end; this.o.held = false; this.there = true; opens(this.K.ears); this.keys(); this.update(0.001, null); }
    *makes({ calm = null, end = null, K = T5 } = {}) {
        this.K = K; const low = !gfx.T.shadows, H = K.room; this.calm = calm === null ? calmly() : calm; this.end = end; const later = [], P = this.H = new Hill(x => { later.push(x); return x; }), set = this.set = makeSet({ light: "dusk", sky: P.top, shadows: !low }), own = x => set.own(x); for (const x of later) own(x); this.cam = set.camera; this.cam.near = 0.15; this.cam.far = 200;
        set.hemi.color.set("#F2DEC4"); set.hemi.groundColor.set("#C2A88C"); set.hemi.intensity = 1.5; set.sun.color.set("#FFDFB0"); set.sun.intensity = 1.5; set.sun.position.set(-3, 9, 6);
        const gray = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 })); gray.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor * 0.35 * step(1.3, vColor.r);"); };
        const mesh = (g, m = gray, to = set) => { const o = new THREE.Mesh(own(g), m); o.frustumCulled = false; to.add(o); return o; }, many = (g, n, to) => { const o = new THREE.InstancedMesh(own(g), gray, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); to.add(o); return o; };
        yield "hard";
        // the house: a front, a hall, the kitchen
        const [w, h, z0, z1] = H, L = z0 - z1, m = (z0 + z1) / 2, { wall, dado, trim, tiles, tile } = K.look, W = [];
        W.push(...front(K));
        for (const s of [-1, 1]) W.push([s * (w + 0.05), 0, m, 0.1, h, L, wall], [s * (w - 0.02), 0, m, 0.06, 1.05, L, dado], [s * (w - 0.03), 1.05, m, 0.1, 0.07, L, trim], [s * (1.5 + (w - 1.5) / 2), 0, z0, w - 1.5, h, 0.14, wall], [s * (1.1 + (w - 1.1) / 2), 0, z1, w - 1.1, h, 0.14, wall], [s * (1.1 + (w - 1.1) / 2), 0, z1 + 0.06, w - 1.1, 1.05, 0.08, dado], [s * 1.18, 0, z1 + 0.09, 0.16, 3.2, 0.12, trim]);
        W.push([0, 3.1, z1, 2.4, h - 3.1, 0.14, wall], [0, 3.1, z1 + 0.09, 2.5, 0.16, 0.12, trim], [0, h, m, w * 2 + 0.2, 0.1, L, "#E4D9C4"]);
        this.walls(W, w, h);
        const house = mesh(shape(W)); house.receiveShadow = !low;
        yield "hard";
        // the windows in the long walls: outside, the town goes by
        { const c = document.createElement("canvas"); c.width = 512; c.height = 64; const g = c.getContext("2d"); g.fillStyle = "#3A2E48"; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 9; i++) { const x = i * 57, y = 14 + (i * 7) % 5 * 4; g.fillStyle = ["#5A4250", "#4A3C54", "#6A4A4C"][i % 3]; g.fillRect(x, y, 50, 64); g.fillStyle = "#F0B45C"; for (let u = 0; u < 3; u++) for (let v = 0; v < 2; v++) if ((i * 5 + u * 3 + v * 7) % 4) g.fillRect(x + 7 + u * 14, y + 8 + v * 17, 8, 10); } const t = this.town = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(0.22, 1); const mt = own(new THREE.MeshBasicMaterial({ map: t })); for (const s of [-1, 1]) for (const z of K.win) { const q = new THREE.PlaneGeometry(1.9, 1.35); q.rotateY(-s * PI / 2); q.translate(s * (w - 0.055), 2.0, z); if (s > 0) { const u = q.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, 1 - u.getX(i)); } mesh(q, mt); mesh(shape([[s * (w - 0.05), 1.25, z, 0.1, 0.08, 2.1, trim], [s * (w - 0.05), 2.68, z, 0.1, 0.08, 2.1, trim], [s * (w - 0.05), 1.3, z - 1, 0.1, 1.42, 0.08, trim], [s * (w - 0.05), 1.3, z + 1, 0.1, 1.42, 0.08, trim], [s * (w - 0.05), 1.3, z, 0.08, 1.42, 0.05, trim]])); } }
        // the floor (tiles, waxed), the street outside, a landing at the back
        { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); g.fillStyle = tiles[0]; g.fillRect(0, 0, 64, 64); g.fillStyle = tiles[1]; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w * 2 / tile, L / tile); t.anisotropy = 4; const q = new THREE.PlaneGeometry(w * 2, L); q.rotateX(-PI / 2); q.translate(0, 0, m); mesh(q, own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.34 }))).receiveShadow = !low; }
        mesh(shape([[0, -0.1, z0 / 2 + 0.05, 2.9, 0.1, -z0 + 0.2, "#7A5238"], [0, -0.095, z0 / 2, 1.3, 0.1, -z0 - 0.6, "#8C3F3A"], [0, -0.12, z1 - 1.4, 2.8, 0.12, 2.8, "#4A4A50"], ...[-1, 1].flatMap(s => [[s * 1.38, 0, z1 - 1.4, 0.05, 1.0, 0.05, "#33333A"], [s * 1.38, 0, z1 - 2.7, 0.05, 1.0, 0.05, "#33333A"], [s * 1.38, 0.96, z1 - 1.4, 0.06, 0.05, 2.7, "#33333A"]])]));
        const pt = this.pave = own(paving()); pt.repeat.set(1, 60 / 6); const pg = new THREE.PlaneGeometry(48, 60); pg.rotateX(-PI / 2); this.floor = mesh(pg, own(new THREE.MeshStandardMaterial({ map: pt, roughness: 0.95 }))); this.floor.position.set(0, -0.32, 30); { const l = doorlight(own); l.position.y = -0.31; set.add(l); }
        this.far = 62; const hg = new THREE.PlaneGeometry(this.far * 5.6, this.far * 2.8); { const u = hg.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2 - 0.5); } this.hill = mesh(hg, P.mat); this.hill.renderOrder = -5;
        const T = this.T = new THREE.Group(); set.add(T); yield "hard"; this.furnish({ mesh, many, gray, low, T, own, w, h, z0, z1 }); yield "hard";
        this.lamps = this.K.lamps.map((z, i) => { const o = mesh(shape([[0, -0.45, 0, 0.025, 0.45, 0.025, "#33271E"], ["c", 0, -0.62, 0, 0.32, 0.18, "#D9A441", 1.1], ["o", 0, -0.64, 0, 0.12, "#FFE9B0", 2.2]])); o.position.set(0, h + ((this.K.short || [])[i] || 0), z); return o; });
        // oranges: they show which way the floor goes, before the table does
        this.fruit = many(shape(this.K.loose || [["o", 0, 0, 0, 0.095, "#E8892E"], [0, 0.085, 0, 0.03, 0.03, 0.03, "#4F7A3C"]]), 11, set); this.fruits = Array.from({ length: 11 }, (_, i) => ({ x0: -3 + (i * 37 % 60) / 10, z0: this.K.room[2] - 1.6 - i * (this.K.room[2] - this.K.room[3] - 2.2) / 11, r: 0 }));
        // who's standing up there in the street
        this.post = mesh(sketch());
        // she
        yield "hard"; const Q = this.L = F.lulu(); set.add(Q.obj); hangs(Q); Q.def = { ...Q.def, step: { ...(Q.def.step || { stride: 0.62, lift: 0.05, bob: 0.012, sway: 0.02, roll: 0.03 }), stride: 1.0, lift: 0.08, bob: 0.02 } }; const P0 = Q.def.poses; P0.athomeFlat = { ...P0.stand, stiff: true, live: S => { S.turn = [0, 0, 0]; S.spine = [0, 0, 0]; S.head = [-0.75, 0, 0]; S.fL = [0.08, 0.06, -0.06, 0, 0.5]; S.fR = [-0.08, 0.02, -0.02, 0, 0.5]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * 0.20, 1.72, 0.10], e: [g, -0.2, -0.2], g: 0.1 }; } }; P0.athomeSurf = { ...P0.stand, stiff: true, live: S => { S.turn = [0.05, 0, 0]; S.spine = [0.16, 0, 0]; S.head = [-0.1, 0, 0]; S.fL = [0.17, 0.10, 0.12, 0.2, 0]; S.fR = [-0.17, 0.10, -0.12, -0.2, 0]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * 0.55, 1.10 + 0.10 * Math.sin((this.time || 0) * 9 + g), 0.08], e: [g, -0.4, -0.3], g: 0.12 }; } };
        this.M = new THREE.Matrix4(); this.begin();
    }
    /** What's on the walls and stays there: shelves with cups, a clock */
    walls(W, w) { for (const [s, z] of [[-1, -8.4], [1, -11.4], [-1, -14.6], [1, -16.8]]) { W.push([s * (w - 0.18), 2.0, z, 0.34, 0.06, 1.5, "#8A5C3A"]); for (let i = 0; i < 4; i++) W.push([s * (w - 0.18), 2.06, z - 0.55 + i * 0.36, 0.17, 0.17 + (i % 2) * 0.07, 0.17, ["#D4644C", "#E8DFC8", "#5F8C86", "#D9A441"][i]]); } W.push([w - 0.06, 2.45, -7.4, 0.08, 0.5, 0.5, "#F4EDDD"], [w - 0.11, 2.68, -7.4, 0.03, 0.03, 0.2, "#33271E"]); }
    /** What stands in it, and who sits there */
    furnish({ mesh, many, gray, low, T, h }) {
        // the table: with its benches and six people it is one thing
        const tw = "#9A6238"; this.table = mesh(shape([[0, this.K.top - 0.07, 0, 1.3, 0.07, 3.1, tw], /* (table and benches on two trestles, and none at the near end: that's where she goes through) */ ...[-0.35, -1.35].flatMap(z => [[0, 0.44, z, 2.3, 0.11, 0.09, "#7C4C2A"], [0, 0.10, z, 0.14, this.K.top - 0.17, 0.12, "#7C4C2A"], [0, 0, z, 1.9, 0.10, 0.14, "#7C4C2A"]]), [0, this.K.top - 0.17, 0, 0.12, 0.10, 2.9, "#7C4C2A"], ...[-1, 1].map(s => [s * 1.0, 0.56, 0, 0.42, 0.07, 3.1, "#8C5730"])]), gray, T); this.table.castShadow = !low;
        this.dishes = mesh(shape([...SEATS.flatMap(([s, z]) => [["c", s * 0.42, 0, z, 0.17, 0.025, "#F3ECDC"], ["c", s * 0.42, 0.02, z, 0.10, 0.03, "#C97B3C"], ["c", s * 0.24, 0, z + 0.25, 0.045, 0.14, "#9FC0CC"]]), ["c", 0, 0, 0.35, 0.21, 0.24, "#7E8C96"], ["c", 0, 0.24, 0.35, 0.18, 0.02, "#D98A3E"], ["c", 0, 0, -0.7, 0.15, 0.10, "#B9753C"], ["o", 0, 0.14, -0.7, 0.10, "#D9A05A"]]), gray, T); this.dishes.position.y = this.K.top;
        // (they look when they feel like it; a fork goes up and down; feet go up. S: what the pose hands over, in the figure's own meters)
        this.six = SEATS.map(([s, z], i) => {
            const p = FAMILY[i](), k = p.obj.scale.y; p.def = { ...p.def, poses: { ...p.def.poses, supper: { sit: true, hips: [0, (SEAT + 0.085) / k - p.at0.hips.y, 0], spine: [0.05, 0, 0], chest: [0.06, 0, 0], neck: [0.02, 0, 0], head: [0.10, 0, 0], L: REST(k, 1, 0.17, this.K.top + 0.035, 0.30), R: hand(k, -1, [0.15, 1.10, 0.34], [1, -0.5, -0.3], [-0.45, 0.10, 0.80], [-0.5, -0.6, -0.3], { g: 0.85, ix: 0.6, th: 0.8 }), fL: [0.085, 0, 0.30, 0.10, 0], fR: [-0.085, 0, 0.27, -0.10, 0],
                live: S => { const b = this.bite || 0, u = this.toes || 0; S.R.h[1] += 0.16 * b / k; S.R.h[0] += 0.07 * b / k; S.R.h[2] -= 0.05 * b / k; S.head[0] += 0.05 * b - 0.10 * (this.lk || 0); for (const f of [S.fL, S.fR]) { f[1] += u * 0.60 / k; f[2] += u * 0.30 / k; } S.spine[0] -= u * 0.06; } } } };
            p.obj.position.set(s * 1.0, 0, z); p.obj.rotation.y = -s * PI / 2; T.add(p.obj); p.pose("supper", 0); p.feel(["content", "calm", "warm"][i % 3]); p.obj.traverse(q => { if (q.isMesh) { q.frustumCulled = false; if (low) q.castShadow = false; } }); return p;
        });
        this.forks = many(shape([[0, -0.006, 0.02, 0.012, 0.012, 0.17, "#D8DCE0"], [0, -0.006, 0.12, 0.03, 0.008, 0.05, "#D8DCE0"]]), 6, T);
        // what else isn't screwed down
        this.box = mesh(shape([[0, 0.05, 0, 0.85, 1.0, 1.5, "#B08850"], [0, 1.05, 0, 0.92, 0.06, 1.6, "#8A6236"], [0, 1.11, -0.35, 0.26, 0.42, 0.26, "#5F8C86"], ["o", 0, 1.68, -0.35, 0.27, "#6E8B5A"], [0, 1.11, 0.4, 0.3, 0.24, 0.4, "#D4644C"]])); this.ice = mesh(shape([[0, 0.05, 0, 0.85, 2.0, 0.95, "#E4E6E2"], [-0.45, 0.8, 0.3, 0.05, 0.5, 0.05, "#8C9298"], [0, 2.05, 0, 0.5, 0.25, 0.6, "#C98B52"]]));
    }
    begin() { this.time = 0; this.state = "run"; this.x = 0; this.z = this.K.from; this.y = this.K.down || 0; this.vy = 0; this.mode = "run"; this.k = null; this.look = 0; this.hop = 0; this.roll = 0; this.sway = 0; this.swv = 0; this.aim = 0; this.side = 1; this.log = []; this.min = 9; this.said = false; this.held = 0; this.cy = this.K.lens[0][1] + (this.K.down || 0) * 0.6; this.cb = this.K.lens[0][0]; this.cx = 0; this.up = 0; this.done_ = {}; this.u = 0; this.strideT = 0; for (const q of this.fruits) { q.x = q.x0; q.v = 0; q.r = 0; } this.L.obj.rotation.set(0, PI, 0); this.L.pose("stand", 0); talk.hush(); }
    once(id, f) { if (!this.done_[id]) { this.done_[id] = 1; f(); } }
    keys() { const el = document.getElementById("scene"); this.in = { jump: false, nudge: 0 }; let D = null; const d = e => { D = { id: e.pointerId, x: e.clientX }; this.in.jump = true; }, m = e => { if (D && D.id === e.pointerId) { this.in.nudge += (e.clientX - D.x) * 9 / Math.min(innerWidth, innerHeight); D.x = e.clientX; } }, u = () => { D = null; }; for (const [n, f] of [["pointerdown", d], ["pointermove", m], ["pointerup", u], ["pointercancel", u]]) el.addEventListener(n, f); this.unkey = () => { for (const [n, f] of [["pointerdown", d], ["pointermove", m], ["pointerup", u], ["pointercancel", u]]) el.removeEventListener(n, f); }; }
    /** Seconds since she came into the kitchen (before that: less than nothing) */
    get tk() { const [, , z0] = this.K.room; return this.z > z0 ? -(this.z - z0) / this.K.speed[1] : (z0 - this.z) / this.K.speed[2]; }
    /** The table at the time t in the kitchen: where, and which pass it's on (from the wall on the side `s` to the other) */
    at(t) { const W = this.K.wall; let x = -W, n = -1, on = false; this.K.pass.forEach((p, i) => { const c = this.K.cross[i], a = t - (p - c / 2), s = i % 2 ? 1 : -1; if (a > 0) { const k = clamp(a / c); x = lerp(s * W, -s * W, k * k * (2.2 - 1.2 * k)); on = k < 1; n = i; } }); return { x, n, on }; }
    /** outside it's the evening she came from, over the roofs; the nearer she gets to the kitchen, the warmer it is */
    warms() { const { hemi: h, sun: s } = this.set, k = ease((T5.warm[0] - this.z) / (T5.warm[0] - T5.warm[1])), W = this.warm_ || (this.warm_ = [["#7C82B8", "#F2DEC4"], ["#4A3A44", "#C2A88C"], ["#FFB878", "#FFDFB0"]].map(q => q.map(c => new THREE.Color(c)))); h.color.lerpColors(...W[0], k); h.groundColor.lerpColors(...W[1], k); s.color.lerpColors(...W[2], k); h.intensity = lerp(0.62, 1.5, k); s.intensity = lerp(0.42, 1.5, k); }
    /** … and along the room: it's where she'll be when it comes */
    along(i) { return this.K.room[2] - this.K.pass[clamp(i, 0, this.K.pass.length - 1)] * this.K.speed[2] - this.K.near; }
    update(dt, P) {
        street(0.35, this.z < this.K.room[2] + 5 && this.z > this.K.room[3] ? 0.30 : 0.80);          // (in there one hears it through the walls)
        dt = Math.min(dt, 0.05); this.time += dt; const I = this.in, jump = this.shown() || I.jump || !!(P && input.device !== "touch" && (P.confirm || P.interact || P.jump || P.up)), nudge = I.nudge, steer = Math.abs(input.moveX) > 0.12 ? input.moveX : 0; I.jump = false; I.nudge = 0;
        const [w, , z0, z1] = this.K.room, t = this.tk, S = this.K.speed, was = this.tx || 0; if (this.state === "run") { const v = this.z > 1.5 ? S[0] : this.z > z0 ? S[1] : t < this.K.pass[this.K.pass.length - 1] + 0.9 ? S[2] : S[3]; this.v = (this.v || v) + (v - (this.v || v)) * (1 - Math.exp(-dt * 7)); if (this.z < z0 && this.z > z1) { /* (on the wax the clock is the room's, not her feet's) */ } this.z -= v * dt; }
        // the table, whatever else there is, the tipping
        const A = this.at(t), next = this.K.pass.findIndex((p, i) => t < p + this.K.cross[i] / 2), s = next < 0 ? 0 : next % 2 ? 1 : -1, tip = next < 0 ? 0 : ease((t - (this.K.pass[next] - this.K.cross[next] / 2 - this.K.tips)) / this.K.tips); const lean = next < 0 ? 0 : -s * tip; this.roll += (lean - this.roll) * (1 - Math.exp(-dt * 3.2)); if (tip > 0.05 && next >= 0) this.once("tip" + next, () => { SND.tip(); SND.lamp(); }); this.tx = A.x; this.tn = A.n;
        const goal = this.along(next < 0 ? this.K.pass.length - 1 : next); if (this.tz === undefined || t < 0) this.tz = goal; this.tz += clamp(goal - this.tz, -3.2 * dt, 3.2 * dt); if (A.on) this.once("go" + A.n, () => { (this.K.slide || SND.slide)(A.n, s); rumble(0.25, 0.1, 500); });
        if (A.n >= 0 && !A.on) this.once("wall" + A.n, () => { (this.K.thud || SND.thud)(A.n); rumble(0.7, 0.4, 160); this.up = 1; this.swv += (A.n % 2 ? 1 : -1) * 3.2; if (this.mode === "ride") this.off(); });
        this.up = Math.max(0, this.up - dt * 2.3); const D = this.dishes; D.position.y = this.K.top + 0.16 * Math.abs(Math.sin(this.up * PI * 1.5)) * this.up; D.rotation.y = 0.05 * Math.sin(this.up * 9) * this.up; this.T.position.set(this.tx, 0, this.tz); this.T.rotation.z = -(this.tx - was) / Math.max(dt, 1e-3) * 0.010;
        this.swv += (-this.sway * 22 - this.swv * 1.6 + this.roll * 5) * dt; this.sway += this.swv * dt; this.lamps.forEach((o, i) => { o.rotation.z = -this.sway * 0.55 - this.roll * 0.10; o.rotation.x = -0.09 + 0.03 * Math.sin(this.time * 1.3 + i); });
        const slip = (i, z, o, h) => { const p = this.K.pass[i] - 0.25, c = this.K.cross[i] * 1.15, k = clamp((t - (p - c / 2)) / c), q = i % 2 ? 1 : -1; o.position.set(lerp(q, -q, k * k * (2.2 - 1.2 * k)) * (w - 0.5), 0, this.along(i) - z); o.rotation.z = k > 0 && k < 1 ? q * h * Math.sin(k * PI) : 0; if (k >= 1) this.once("slip" + i, () => { tone(80, 0.25, "sine", 0.3, 40); noise(0.12, 0.16, 500); }); }; this.slips(slip, dt);
        this.warms(); this.her(dt, t, A, { jump, steer, nudge }); this.folk(dt, A); this.outside(dt); talk.tick(dt); this.lens(dt);
    }
    /** What else goes from wall to wall, and when */
    slips(slip) { slip(1, 3.4, this.box, 0.05); slip(2, 3.2, this.ice, 0.10); }
    /** ✋ The first table that comes: up onto it. Whoever has done that once knows, and whoever doesn't goes under it */
    shown() {
        const q = this.sign || (this.sign = { hit: false }), hit = q.hit, t = this.tk, K = this.K, i = K.pass.findIndex((p, n) => t < p + K.cross[n] / 2), wait = i < 0 ? 9 : K.pass[i] - t, on = this.state === "run" && this.mode === "run" && !this.done_.leapt && i >= 0 && i < 2 && wait < 1.15 && wait > 0.25 - K.cross[i] / 2 && this.z > K.room[3] && this.z < K.room[2]; q.hit = false; if (on) { promptAt.q = q; promptAt(glyph("interact"), (this.sv || (this.sv = new V())).set(clamp(this.tx, -1.2, 1.2), K.top + 0.35, this.tz), this.cam, 0); this.asks = true; } else if (this.asks) { this.asks = false; if (promptAt.q === q) promptAt.q = null; HUD.prompt(""); } return hit;
    }
    // ── she ──
    her(dt, t, A, { jump, steer, nudge }) {
        const L = this.L, o = L.obj, [w, , z0, z1] = this.K.room, tx = this.tx, inside = this.z < z0 && this.z > z1; if (this.state === "there") { this.held += dt; void jump; }
        const most = this.z > z0 ? 0.55 : inside ? 1.5 : 0.7; this.aim = clamp(this.aim + nudge + steer * 3.4 * dt, -most, most); if (this.mode !== "ride" && this.mode !== "leap") this.x += (this.aim - this.x) * (1 - Math.exp(-dt * 8)); const near = Math.abs(tx - this.x), i = this.K.pass.findIndex((p, n) => t < p + this.K.cross[n] / 2), wait = i < 0 ? 9 : this.K.pass[i] - t, comes = i >= 0 && inside && wait < 0.95 && wait > -this.K.cross[i] / 2 + 0.25;
        if (this.mode === "run") {
            if (jump && comes) { this.done_.leapt = 1; this.mode = "leap"; this.k = 0; this.x0 = this.x; this.y0 = this.y; SND.jump(); L.pose("stand", 0.05); }
            else if (A.on && near < 1.55 && this.y < 0.35) this.meets(L);
            else if (A.on && near < 1.2) { this.mode = "ride"; this.lands(); } else if (jump && this.y <= 0) { this.vy = 4.7; SND.jump(); }
            if (this.mode === "run") { this.vy -= 15 * dt; this.y = Math.max(this.z < z1 - 2.6 ? -4 : 0, this.y + this.vy * dt); if (this.y <= 0 && this.z > z1 - 2.6) this.vy = 0; }
        } else if (this.mode === "leap") { this.k += dt / 0.42; const k = clamp(this.k); this.x = lerp(this.x0, tx, ease(k)); this.y = lerp(this.y0, this.K.top, k) + Math.sin(k * PI) * 0.85; if (k >= 1) { this.mode = "ride"; this.lands(); } }
        else if (this.mode === "ride") { this.x = tx + clamp(this.aim * 0.2, -0.25, 0.25); this.y = this.K.top; if (!A.on && this.up < 0.4 && this.k > 0.5) this.off(); this.k += dt; }
        else if (this.mode === "flat" && (!A.on || (near > 1.6 && this.flatT > 0.35))) { this.mode = "run"; L.pose("stand", 0.22); }
        this.flatT = this.mode === "flat" ? (this.flatT || 0) + dt : 0;
        const flat = this.lie = (this.lie || 0) + ((this.mode === "flat" ? 1 : 0) - (this.lie || 0)) * (1 - Math.exp(-dt * 13)), z = this.z - (this.mode === "ride" ? 1.15 : 0); this.dz = (this.dz || 0) + (z - this.z - (this.dz || 0)) * (1 - Math.exp(-dt * 9));
        o.rotation.set(0, PI - clamp((this.aim - this.x) * 0.5, -0.4, 0.4) - (this.mode === "ride" ? this.roll * 0.5 : 0), 0, "YXZ"); o.rotation.x = flat * 1.42; o.position.set(this.x, this.y + flat * 0.15, this.z + this.dz + flat * 0.75);
        const feet = this.mode === "run" && this.y <= 0 ? (this.z < z0 && this.z > z1 ? 6.0 : 6.4) : 0; L.update(dt, { walk: feet, mood: this.mode === "flat" ? "gasp" : this.mode === "ride" ? "laugh" : "calm" }); if (feet) { this.strideT += dt; if (this.strideT > 0.155) { this.strideT = 0; SND.step(); } }
        if (this.z < z1 - 2.7) this.once("off", () => { this.vy = 3.6; SND.jump(); L.pose("athomeSurf", 0.15); }); if (this.z < this.K.out && this.state === "run") { this.state = "there"; this.secs = this.time; SND.out(); const f = this.end; if (f) { this.end = null; f(); } }
    }
    /** It meets her, and she has done nothing: down on her stomach */
    meets(L) { this.mode = "flat"; this.log.push("under"); SND.belly(); L.pose("athomeFlat", 0.10); this.vy = 0; this.y = 0; this.greets(0.25); this.look = 1.5; }
    lands() { this.k = 0; this.y = this.K.top; this.vy = 0; this.log.push("over"); SND.land(); rumble(0.3, 0.3, 90); this.up = Math.max(this.up, 0.7); this.look = 1.7; this.L.pose("athomeSurf", 0.10); this.greets(0.35); }
    off() { if (this.mode !== "ride") return; this.mode = "run"; this.vy = 3.4; this.aim = clamp(this.x * 0.3, -1.2, 1.2); this.L.pose("stand", 0.15); }
    // ── six people at dinner. They eat; nothing changes that ──
    folk(dt, A) {
        const M = this.M, one = this.one || (this.one = new V(1, 1, 1)), at = this.eyes || (this.eyes = new V()), f = k => 1 - Math.exp(-dt * k); this.look = Math.max(0, this.look - dt); this.lk = (this.lk || 0) + ((this.look > 0.15 && this.look < 1.4 ? 1 : 0) - (this.lk || 0)) * f(9); this.toes = (this.toes || 0) + ((this.mode === "flat" ? 1 : 0) - (this.toes || 0)) * f(12);
        const b = (this.time / 1.5) % 1; this.bite = ease(b / 0.28) * (1 - ease((b - 0.5) / 0.28)); if (Math.floor(this.time / 1.5) !== this.lastBite) { this.lastBite = Math.floor(this.time / 1.5); if (this.z < 0 && this.z > this.K.room[3]) SND.fork(); }
        if (this.z > 14 && this.posed) return; this.posed = true;          /* (nobody sees them yet) */ this.L.B.head.getWorldPosition(at); const says = talk.speaking() === "man";
        this.six.forEach((p, i) => { p.look(this.lk > 0.5 ? at : null); p.update(dt, { talk: says && i === this.host }); const q = p.world().propR, k = p.obj.scale.y; this.forks.setMatrixAt(i, M.compose(new V().copy(q.p).multiplyScalar(k), q.q, one).premultiply(new THREE.Matrix4().makeRotationY(p.obj.rotation.y).setPosition(p.obj.position))); }); this.forks.instanceMatrix.needsUpdate = true; void A;
    }
    /** Once at a table, and somebody else than the last time */
    greets(d) { if (this.said) return; this.said = true; const i = (this.greeted = (this.greeted || 0) + 1) % MEN.length; this.host = MEN[i]; void talk.say("goodevening7" + ["", "b", "c"][i], d); }          // (each of them has a voice of his own)
    rolls(dt) { const M = this.M, Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new V(), one = new V(1, 1, 1), w = this.K.room[0] - 0.15; this.fruits.forEach((q, i) => { q.v += -this.roll * (7.5 + (i % 4) * 1.6) * dt; q.v *= Math.exp(-dt * 0.35); q.x += q.v * dt; if (Math.abs(q.x) > w) { if (Math.abs(q.v) > 1.2) tone(260 + i * 14, 0.05, "sine", 0.03, 150); q.x = clamp(q.x, -w, w); q.v *= -0.32; } q.r -= q.v * dt / 0.095; if (this.K.loose) Q.setFromEuler(E.set(0, i * 2.1 + q.r * 0.25, clamp(q.v * 0.12, -0.3, 0.3))); else Q.setFromEuler(E.set(0, 0, q.r)); this.fruit.setMatrixAt(i, M.compose(p.set(q.x, 0.095, q.z0), Q, one)); }); this.fruit.instanceMatrix.needsUpdate = true; }
    outside(dt) { this.rolls(dt); this.u += 2.2 * dt; this.town.offset.x = this.u * 0.06 % 1; this.pave.offset.y = (this.u / 6) % 1; }
    /** Behind her. It tips before the table goes, and that way: one sees why. Down with her when she's on her stomach, up when she stands on the table */
    lens(dt) {
        const w = isWide(), C = this.cam, [B, U, fov] = this.K.lens[+w], f = k => 1 - Math.exp(-dt * k); if (C.fov !== fov) { C.fov = fov; C.updateProjectionMatrix(); } const flat = this.mode === "flat", ride = this.mode === "ride" || this.mode === "leap"; this.cy += ((flat ? U * 0.42 : ride ? U + 0.55 : U) - this.cy) * f(flat ? 7 : 4); this.cb += ((flat ? B * 0.86 : B) - this.cb) * f(4); this.cx += (this.x * 0.55 - this.cx) * f(4);
        const drop = this.z < this.K.room[3] - 2.6 ? Math.min(0, this.y) * 0.3 : 0; C.position.set(this.cx, this.cy + drop, this.z + this.cb); const a = this.a || (this.a = new V()); a.set(this.cx * 1.05 + (ride ? this.x * 0.2 : 0), (flat ? 0.55 : 1.0) + drop * 2, this.z - 3.2); C.up.set(0, 1, 0); C.lookAt(a); this.tilt = this.calm ? 0 : this.roll * this.K.lean + (this.z > this.K.room[2] ? 1.2 * Math.sin(this.time * 1.1) : 0); C.rotateZ(this.tilt * RAD); C.updateMatrixWorld();
        const F_ = this.far; this.hill.position.set(C.position.x * 0.94, F_ * 0.34 * 0.8 + (this.cy) * 0.6 - 2.0, C.position.z - F_); this.hill.scale.setScalar(0.8); { const g = this.hill, D = 110, Y = 4.2, k = F_ / (D + this.cb), ux = C.position.x * (1 - k), uy = C.position.y + (Y - C.position.y) * k; this.H.set({ gone: this.K.dark, secs: this.time, post: [((ux - g.position.x) / 0.8 / (F_ * 5.6) + 0.5) * 2 - 0.5, (uy + 0.8 * k - g.position.y) / 0.8 / (F_ * 2.8) + 0.5] }); this.post.position.set(ux, uy, C.position.z - F_ * 0.96); this.post.scale.setScalar(k * 0.96); }
        { const q = this.L.B.head.getWorldPosition(a); this.min = Math.min(this.min, q.distanceTo(C.position) - 0.24); for (const p of this.six || [this.man]) this.min = Math.min(this.min, p.B.head.getWorldPosition(a).distanceTo(C.position) - 0.2); }
    }
    get stats() { return { state: this.state, secs: this.secs, log: this.log.join(" "), min: this.min }; }
    free() { if (this.there) { this.unkey(); if (promptAt.q === this.sign) promptAt.q = null; shuts(); talk.hush(); HUD.prompt(""); } this.L.free(); for (const p of this.six || [this.man]) p.obj.removeFromParent(); this.set.dispose(); }
}
