// features/athome/slide.js — UPHILL (season 2, chapter 7; docs/next/home/cold.md 7.4): the town slides toward her, and she runs uphill over it (../fivemin/footrun.js). Two of the four stretches are here; between them is somebody's dinner (supper.js).
//     new Slide({ part: "roofs", end })      from roof to roof (roofs.js: what's on them); a lady hands her a roll in passing; then a house comes straight at her, with its door open
//     new Slide({ part: "avenue", end })     the bow, unrolled across the town: a ribbon of road with trees and cars on it, going up and down; from its crest, once, a look back. Then the long street: her own pots, and somebody who's getting bigger. The last yards (collar.js)
// NOTHING HERE IS A SLOPE. The ground is flat and the houses stand upright on it. What makes it a hill: the picture at the back is painted as one (hill.js), the lens is a little off level (T4.tilt, never more than 4 degrees),
// and whatever hangs hangs askew. Whoever wants less motion (the device's setting, or &calm=1) gets a level lens and a cut instead of the turn; what hangs, hangs askew all the same.
import { hangs } from "./hairspoon.js";
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble, glyph } from "../../input.js";
import { promptAt } from "../fivemin/night.js";
import * as HUD from "../../hud.js";
import * as F from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import { dressed } from "../fivemin/upstairs.js";
import { Roofs } from "./roofs.js";
import { Particles } from "../interiors/fx.js";
import { Runner, topY } from "../fivemin/footrun.js";
import { doorlight, shape, block, paving, front, inside, sketch, calmly } from "./slideshape.js";
import { T5 } from "./supper.js";
import { Collar, needCollar } from "./collar.js";
import { Treat } from "./roll.js";
import { pot } from "./lobbythings.js";
import { Hill } from "./hill.js";
import { Downhill, HILL7 } from "./downhill.js";
import { isWide } from "./still.js";
import { tone, noise } from "./sound.js";
import { opens, shuts, heard, street, readySounds } from "./slidesound.js";
/** where the light comes from, seen from her: from behind, over the edge. (A constant: it once shared its vector with the place of the ✋, and as soon as a sign came up the sun stood level in front of her, and everybody was black) */
const SUN = new THREE.Vector3(-13, 24, 22);
/** on the avenue it's night: from low behind her, so that it lies on the people and the houses and only brushes the stones */
const NIGHT = new THREE.Vector3(-13, 8, 24);
/** and for the last picture, where the lens looks back at the two of them: from over its shoulder, or both their faces are in the shade */
const FRONT = new THREE.Vector3(-9, 13, -25);
const V = THREE.Vector3, RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** Meters, seconds, degrees. slide: how fast the town comes toward her · drift: by how much the two lines differ · house: after how many seconds of running it comes, if she never misses · back: how long one looks back, how long the turn takes · high: from where, upright / lying down: behind her, above her, the field of view, how high the point is it looks at · town: how much lower the town lies then, and its edge · street: from the end of the ribbon to Ima
 *  far: so far away Ima is until the look back · tilt: off level at most; up: of it, always; sway: of it, slowly from side to side; steer: when one steers · hang: how askew things hang, to the side and toward us
 *  dip: per meter she's below the roofs, by how much the lens comes closer and goes higher (or the roof she jumped from hides her) · lens: behind her, above her feet, the field of view (top to bottom), upright / lying down */
export const T4 = {
    hush: 1.0, worse: [3, 31, 0.22],          // (before it begins: one second in which nothing moves and nothing is heard · from when to when it gets worse, and how bad it is at first: how far off level, how askew things hang, how loud it is. Never how fast)
    slide: 2.2, drift: 0.35, dip: [1.4, 0.45], house: 22, back: 3, turn: 0.5, high: [[17, 16, 66, -4.5], [17, 12, 56, -3.5]], town: [9, 13], street: 50, far: 110, pots: [44, 92, 128, 158], tilt: 4, up: 1.4, sway: 1.9, steer: 1.3, hang: [11, 8], lens: [[6.4, 3.3, 66], [6.2, 2.5, 46]],
    drag: 15, tap: [14, 0.30], flick: 34, end: 7.0, dark: [0.76, 0.94], shows: [5, 7, 6.5], good: 1.5, /* (on the roofs; after so many seconds; on the avenue, where there's less to do anyway) */ idle: [0.66, 3.2, 0.84], rolls: [14, 2],          // (dark: how far up the lights have gone out, on the ribbon and at the end · shows: the ✋ at the edge of a roof, until she has jumped so many times herself, over so many gaps at most, and from how far away · good: whoever jumps from roof to roof herself lands running: so much faster for a moment; idle: whoever does nothing at all only jogs, after so many seconds · rolls: the ✋ on a pot that comes, from how far away, and on how many of them at most, if she doesn't jump)
};
/** THE RIBBON: its length, meters; its crest; where it comes down; what stands on it: [how far along, which side, its color] */
const BOW = { long: 130, crest: 71, down: 105, cars: [[19, 1, "#C9A25E"], [33, -1, "#A9BCC4"], [45, 1, "#C08A80"], [58, -1, "#8FA38C"], [101, -1, "#C9A25E"]] };
/** What she runs over. lines: where the two lines are · kinds: W across, D along · list: [kind, gap before it, to the side, up], again and again, each line begins somewhere else in it */
const TOWN = {
    lines: [-2.95, 2.95], high: 7, slide: T4.slide, drift: T4.drift, float: 0.22, rules: { floor: 5.0, deep: 1.75, wide: 4.9, help: 4 },
    kinds: [{ W: 4.4, D: 8.4, wall: "#A89F96", seed: 1 }, { W: 4.2, D: 7.6, wall: "#9FA6A8", awning: "#5F8C86", seed: 4, bumps: [{ x: 0.95, w: 0.8, r: 0.45, h: 0.85 }], car: "#B98A86" }, { W: 4.8, D: 9.2, wall: "#B09C93", awning: "#C39A4E", seed: 7, bumps: [{ x: -1.2, w: -0.6, r: 0.45, h: 0.85 }], car: "#8D9A84" }],
    list: [[0, 2.3, 0, 0], [1, 2.6, 0.2, 0.3], [2, 2.2, -0.2, -0.2], [0, 4.9, 0.3, 0.2], [2, 2.4, 0, 0.5], [1, 2.8, -0.3, 0], [0, 2.4, 0, -0.4], [1, 5.3, 0.2, 0], [2, 2.6, 0.3, 0.4], [0, 2.3, -0.2, 0.1], [2, 4.7, 0, -0.3]], start: [0, 5], awning: { d: 2.55, l: 1.7 },
};
/** Its sounds. Every roof has a note; whoever jumps in time plays the tune. */
const TUNE = [0, 4, 7, 9, 7, 4, 2, 5, 9, 11, 9, 5, 4, 7, 12, 11, 9, 7, 5, 2, 0], hz = n => 196 * 2 ** (n / 12);
const SND = {
    step: k => { tone([150, 190, 126][k] || 120, 0.05, "triangle", 0.07, [110, 140, 90][k] || 80); noise(0.03, 0.05, [700, 1100, 480][k] || 1800); }, land: (k, v) => { const a = clamp(v / 8, 0.35, 1); heard(["roof-tock-brick", "roof-tock-wood", "roof-tock-tin"][k], { vol: a, rate: 0.94 + 0.12 * Math.random() }, () => { tone([104, 132, 84][k], 0.18, "sine", 0.30 * a, 52); noise(0.08, 0.16 * a, 420); }); },
    note: (n, own) => { tone(hz(n), 0.42, "triangle", own ? 0.15 : 0.05); if (own) tone(hz(n) * 2, 0.30, "sine", 0.06); }, jump: () => { tone(300, 0.14, "triangle", 0.08, 620); noise(0.09, 0.05, 1500); }, hop: () => noise(0.05, 0.035, 1200),
    soft: () => heard("awning-catch", { vol: 0.9 }, () => { tone(210, 0.30, "sine", 0.22, 78); noise(0.16, 0.12, 300); }), up: () => heard("awning-throw", { vol: 0.9 }, () => { tone(110, 0.32, "sine", 0.22, 420); tone(220, 0.20, "triangle", 0.06, 700, 0.05); }), bump: () => { tone(420, 0.07, "square", 0.05, 240); noise(0.05, 0.12, 900); },
    rumble: (q, w = 1) => { tone(38 + q * 5, 0.9, "sine", 0.05 + 0.13 * w, 33); noise(0.8, 0.02 + 0.055 * w, 110); }, creak: (w = 1) => heard("roof-creak", { vol: 0.30 + 0.45 * w, pan: Math.random() * 1.2 - 0.6 }, () => tone(92 - 14 * w, 0.5 + 0.3 * w, "triangle", 0.02 + 0.05 * w, 132 - 10 * w)), turn: () => heard("look-back", {}, () => { noise(0.6, 0.12, 500); tone(55, 2.6, "sine", 0.26, 41, 0.2); tone(82.5, 2.4, "sine", 0.10, 62, 0.25); }), off: () => heard("slide-off", {}, () => { tone(58, 1.6, "sine", 0.34, 34); noise(1.1, 0.12, 170); tone(116, 0.7, "sine", 0.10, 70); }), there: () => { tone(hz(0), 0.9, "triangle", 0.16); tone(hz(7), 0.9, "triangle", 0.10, 0, 0.09); tone(hz(12), 1.1, "triangle", 0.10, 0, 0.18); },
};
export const needSlide = () => Promise.all([PP.ready("lulu", "passer", "guest"), needCollar(), readySounds("hillrun")]);
const carShape = () => shape([[0, 0.32, 0, 1.75, 0.6, 4.3, "#FFFFFF"], [0, 0.92, 0.1, 1.5, 0.5, 2.0, "#58626E"], [0, 1.40, 0.1, 1.42, 0.06, 1.7, "#FFFFFF"], ...[-1, 1].flatMap(s => [[s * 0.8, 0, 1.35, 0.2, 0.62, 0.62, "#38383A"], [s * 0.8, 0, -1.35, 0.2, 0.62, 0.62, "#38383A"], [s * 0.6, 0.6, 2.16, 0.3, 0.16, 0.04, "#E0584A", 1.9]])]);
export class Slide {
    constructor(o = {}) { this.o = o; const job = this.makes(o); if (o.held) this.making = job; else { while (!job.next().done); this.starts(); } }
    /** (made in pieces while 7.3 or the supper is still playing: chapter.js › early. What one hears, the keys and the signs only come with starts) */
    starts() { if (this.o.end) this.end = this.o.end; this.o.held = false; this.there = true; opens("hillrun"); this.keys(); this.update(0.001, null); }
    *makes({ part = "roofs", boxes = 0, calm = null, end = null } = {}) {
        this.part = part; this.av = part === "avenue"; this.end = end; this.mean = T4.slide;
        const low = !gfx.T.shadows, G = this.G = TOWN; this.n = [8, 12, 20].includes(boxes) ? boxes : low ? 8 : 12; this.calm = calm === null ? calmly() : calm; const H = this.H = new Hill(x => (this.later || (this.later = [])).push(x) && x); this.sky = H.top; this.haze = H.fog; this.half = Math.ceil(this.n / 2); this.pitch = G.kinds[0].D + 2.9; this.deep = (this.half - 1) * this.pitch + 4;
        const set = this.set = makeSet({ light: "dusk", sky: this.sky, shadows: !low }), R = this.R = { own: x => set.own(x), add: o => set.add(o) }, C = this.cam = set.camera; C.near = 0.2; C.far = 420; this.fog = set.scene.fog = new THREE.Fog(this.haze, this.deep * 0.45, this.deep * 1.12); set.hemi.color.set("#C9D0E8"); set.hemi.groundColor.set("#A08C80"); set.hemi.intensity = 1.5; set.sun.color.set("#FFC796"); set.sun.intensity = 2.3; if (!low) { const c = set.sun.shadow.camera; Object.assign(c, { left: -16, right: 16, top: 26, bottom: -16, near: 2, far: 90 }); c.updateProjectionMatrix(); }
        yield "hard"; this.edge = { value: 0.3 }; for (const x of this.later || []) R.own(x); this.light(false);
        const dull = own => { const m = R.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor * (vColor.b > vColor.r ? vec3(0.30) * uEdge : vec3(0.30, 0.22, 0.12)) * step(1.3, max(vColor.r, vColor.b));").replace("#include <fog_fragment>", "#ifdef USE_FOG\ngl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, uOwn.y > 0.0 ? smoothstep(uOwn.x, uOwn.y, vFogDepth) : smoothstep(fogNear, fogFar, vFogDepth));\n#endif").replace("void main() {", "uniform float uEdge;\nuniform vec2 uOwn;\nvoid main() {"); q.uniforms.uEdge = this.edge; q.uniforms.uOwn = own; }; return m; }, gray = this.gray = dull({ value: new THREE.Vector2() });          /* (lit windows shine by themselves, and so do the edges of the roofs: cold, and the more the darker it gets. One always sees where the next one begins) */ const flat = o => R.own(new THREE.MeshBasicMaterial(o)), mesh = (g, m = gray) => { const o = new THREE.Mesh(R.own(g), m); o.frustumCulled = false; set.add(o); return o; }, many = (g, m, n) => { const o = new THREE.InstancedMesh(R.own(g), m, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); set.add(o); return o; };
        // the blocks, what hangs on them
        this.kinds = G.kinds.map((k, i) => { const m = many(block(k), gray, this.n + 1); void i; m.castShadow = m.receiveShadow = !low; return m; });
        yield "hard";
        // the paving, the painted hill, the ribbon
        const pt = this.pt_ = R.own(paving()); this.floorLen = this.deep + 26; pt.repeat.set(1, this.floorLen / 6); const pg = new THREE.PlaneGeometry(48, this.floorLen); pg.rotateX(-Math.PI / 2); this.floor = mesh(pg, R.own(new THREE.MeshStandardMaterial({ map: pt, roughness: 0.95 }))); this.floor.receiveShadow = !low;
        this.far = this.deep * 1.1; const B = this.far; const hg = new THREE.PlaneGeometry(B * 5.6, B * 2.8); { const u = hg.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2 - 0.5); }          // (twice as wide as it's painted: beside it, its edge goes on)
        this.hill = mesh(hg, H.mat); this.hill.renderOrder = -5;
        // the ribbon, its trees, its cars; or the house that comes, and the bit of sidewalk it has brought along
        if (this.av) {
            this.ribbon = mesh(this.road(), gray); this.ribbon.receiveShadow = !low; this.treesN = low ? 16 : 26; this.trees = many(shape([[0, -0.2, 0, 0.2, 2.2, 0.2, "#6A5444"], ["o", 0, 2.75, 0, 0.95, "#7C8C5E"], ["o", 0.15, 3.45, 0.1, 0.62, "#8C9A66"], [0, -0.02, 0, 0.9, 0.08, 0.9, "#5C5048"]]), gray, this.treesN); this.trees.castShadow = !low;
            const m = this.autos = many(carShape(), gray, BOW.cars.length), c = new THREE.Color(); BOW.cars.forEach((q, i) => m.setColorAt(i, c.set(q[2]))); m.castShadow = !low;
        } else {
            const L = 12.4, W = [...front(T5), ...inside(T5)]; W.push([0, -0.32, L / 2, 6.7, 0.3, L, "#A79F94"], [0, -0.335, L / 2, 7.4, 0.3, L, "#66785C"], [0, -9, L / 2, 7.3, 8.66, L - 0.2, "#8E8078"], [0, -0.09, L + 0.02, 7.5, 0.09, 0.05, "#A9C6F2", 3.4]); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) W.push([s * 3.45, -0.05, 2.1 + i * 2.25, 0.62, 0.72, 1.7, i % 2 ? "#66785C" : "#728466"]); } for (let i = 1; i < 8; i++) W.push([0, -0.018, i * 1.55, 6.5, 0.02, 0.05, "#8B8378"]);
            const g = this.door = mesh(shape(W), dull(this.clear = { value: new THREE.Vector2() })); /* (the house she's running to has a haze of its own, and the same shader) */ g.visible = false; g.receiveShadow = !low; g.add(doorlight(R.own)); /* (from the kitchen, through the open door, on the last of the roofs) */ this.treat = new Treat({ mesh, gray, set, low });
        }
        yield "hard";
        // Ima as one sees her from far away; what comes rolling: they're her own, from her stove; what catches her; a soft spot under her
        this.post = mesh(sketch(), R.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, fog: false })));
        this.pots = this.av ? T4.pots.map(() => { const o = pot(x => R.own(x)); o.traverse(q => { if (!q.isMesh) return; q.frustumCulled = false; const m = q.material = R.own(q.material.clone()); if (m.emissive) m.emissive.set("#39454C"); }); o.visible = false; set.add(o); return o; }) : [];
        this.chair = mesh(shape([[0, -0.42, 0, 1.2, 0.42, 1.1, "#7E9A8A"], [0, -0.1, 0.56, 1.25, 0.6, 0.28, "#6F8B7B"], [-0.62, -0.42, 0, 0.26, 0.78, 1.1, "#6F8B7B"], [0.62, -0.42, 0, 0.26, 0.78, 1.1, "#6F8B7B"], [0, -4, 0, 1.6, 3.58, 1.5, "#66785C"]])); this.chair.visible = false;
        { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, "rgba(40,24,20,.6)"); q.addColorStop(1, "rgba(40,24,20,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const p = new THREE.PlaneGeometry(1.1, 1.1); p.rotateX(-Math.PI / 2); this.spot = mesh(p, flat({ map: R.own(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false })); this.spot.renderOrder = 1; }
        yield "hard"; this.behind(R, low); yield "hard"; this.fx = new Particles(set); if (!this.av) this.roofs_ = new Roofs({ many, gray, set, low, fx: this.fx, man: dressed(PP.passer(1), { a: "#8A9A6A", d: "#5A4E44", hair: "#D8D2C8" }, { fedora: false }) });
        // she
        yield "hard"; const L = this.L = F.lulu(); set.add(L.obj); hangs(L); L.def = { ...L.def, step: { ...(L.def.step || { stride: 0.62, lift: 0.05, bob: 0.012, sway: 0.02, roll: 0.03 }), stride: 1.08, lift: 0.085, bob: 0.022 } }; const P0 = L.def.poses; P0.athomeAir = { ...P0.stand, stiff: true, live: S => { const k = this.airK || 0, q = this.foot || 1, up = clamp(k), dn = clamp(-k); S.turn = [0.10 + 0.10 * dn, 0, 0]; S.spine = [0.05, 0, 0]; S.head = [-0.10 - 0.12 * up, 0, 0]; if (this.has) return void Object.assign(S, HOLD, { fL: [0.075, 0.30, 0.20, 0, -0.2], fR: [-0.075, 0.22, -0.26, 0, 0.6] }); const a = [0.075, 0.30 + 0.10 * up, 0.34, 0, -0.25], b = [-0.075, 0.26 - 0.14 * dn, -0.30 + 0.34 * dn, 0, 0.7 - 0.5 * dn]; S.fL = q > 0 ? a : [-b[0], ...b.slice(1)]; S.fR = q > 0 ? b : [-a[0], ...a.slice(1)]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * (0.46 + 0.05 * dn), 1.16 + 0.24 * dn + 0.06 * up, 0.10 * g * q], e: [g, -0.6, -0.4], g: 0.12 }; } };
        const HOLD = { L: { h: [0.50, 0.94, 0.14], e: [0.9, 0.3, -0.8], f: [-0.35, -0.55, 0.6], p: [-0.95, -0.1, -0.2], g: 0.35, th: 0.2 } }; P0.athomePot = { ...P0.stand, spine: [0.02, 0, -0.05], ...HOLD }; if (this.av) this.collar = new Collar(this, { mesh, gray, R, low }); yield "hard"; this.begin();
    }
    /** THE RIBBON OF ROAD, s meters along it: over the roofs, waves that run through it as through a carpet somebody's shaking out, a crest, down to the street */
    ride(s, t = this.time) { return 7 * (1 - ease((s - BOW.down) / 25)) + 4.2 * Math.exp(-(((s - BOW.crest) / 17) ** 2)) + 0.85 * ease(s / 14) * (1 - ease((s - BOW.down + 12) / 14)) * Math.sin(s * 0.21 - t * 1.25); }
    road() {
        const P = [], K = [], I = [], C = new THREE.Color(), N = this.roadN = 75, X = this.roadX = [-4.7, -4.65, -3.4, -3.39, -2.75, -2.74, -0.07, -0.06, 0.06, 0.07, 2.74, 2.75, 3.39, 3.4, 4.65, 4.7], c = ["#6A5A50", "#75866A", "#75866A", "#C9C2B6", "#C9C2B6", "#77777A", "#77777A", "#E8D9A8", "#E8D9A8", "#77777A", "#77777A", "#C9C2B6", "#C9C2B6", "#75866A", "#75866A", "#6A5A50"]; for (let i = 0; i <= N; i++) X.forEach((x, j) => { P.push(x, 0, -(i / N - 0.5) * BOW.long); C.set(c[j]); K.push(C.r, C.g, C.b); if (i && j) { const q = i * X.length + j, r = q - X.length; I.push(r - 1, r, q - 1, q - 1, r, q); } });
        const g = new THREE.BufferGeometry(); for (const [n, a] of [["position", P], ["normal", P.map((_, i) => +(i % 3 === 1))], ["color", K]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 3)); g.attributes.position.setUsage(THREE.DynamicDrawUsage); g.attributes.normal.setUsage(THREE.DynamicDrawUsage); g.setIndex(I); return g;
    }
    /** It's never still, and whatever stands on it goes along */
    shake() {
        const g = this.ribbon.geometry, p = g.attributes.position, n = g.attributes.normal, X = this.roadX.length, N = this.roadN, w0 = this.bow.w - BOW.long / 2, at = s => this.ride(s), dip = s => (at(s + 0.4) - at(s - 0.4)) / 0.8; for (let i = 0; i <= N; i++) { const s = i / N * BOW.long, y = at(s), d = dip(s), l = Math.hypot(1, d); for (let j = 0; j < X; j++) { const q = i * X + j; p.array[q * 3 + 1] = y - (j === 0 || j === X - 1 ? 0.55 : j < 3 || j > X - 4 ? 0.10 : 0); n.array[q * 3 + 1] = 1 / l; n.array[q * 3 + 2] = d / l; } } p.needsUpdate = n.needsUpdate = true; this.ribbon.position.z = -this.bow.w;
        const M = this.M, Q = new THREE.Quaternion(), E = new THREE.Euler(), v = new V(), one = new V(1, 1, 1); for (let i = 0; i < this.treesN; i++) { const s = (i + 0.7) * BOW.long / this.treesN, y = at(s) - 0.10; this.trees.setMatrixAt(i, M.compose(v.set((i % 2 ? 1 : -1) * 4.15, y, -(w0 + s)), Q.setFromEuler(E.set(Math.atan(dip(s)) * 0.5, i * 1.7, 0.05 * Math.sin(this.time * 1.4 + i))), one)); } this.trees.instanceMatrix.needsUpdate = true;
        this.cars.forEach((c, i) => this.autos.setMatrixAt(i, M.compose(v.set(c.x, at(c.s) - (c.sag || 0), -c.w), Q.setFromEuler(E.set(Math.atan(dip(c.s)), 0, (c.sag || 0) * -0.4 * c.wall)), one))); this.autos.instanceMatrix.needsUpdate = true;
    }
    /** What one sees looking back: the town, tilted, down to the edge (downhill.js). Drawn only then; whoever stands on the street has it going down behind them */
    behind(R, low) { const D = this.hill7 = new Downhill({ own: x => R.own(x), low, street: this.av ? R.own(new THREE.MeshStandardMaterial({ map: this.pt_, roughness: 1 })) : null }); this.back = D.g; D.g.visible = false; this.set.add(D.g); this.down = D.street; }
    // ── the lines ──
    begin() {
        const G = this.G; this.hush = this.av ? 0 : T4.hush; this.early = false; this.run = null; if (this.roofs_) this.roofs_.begin(); this.t = 0; this.time = 0; this.state = "run"; this.u = 0; this.lines = [0, 1].map(s => ({ s, i: G.start[s], houses: [], v: -G.slide + (s ? -1 : 1) * G.drift })); this.bow = null; this.ground = null; this.yard = null; this.cameAt = null; this.cars = []; this.pot = []; this.has = null; this.look = 0; this.looked = false; this.postW = null; this.tune = 0; this.miss = 0; this.sway = 0; this.min = 9; this.a = 0; this.far_ = 0;
        if (this.av) {          // (she comes down from the last house's fire escape, onto the near end of it)
            const L = BOW.long; this.bow = { x: 0, w: L / 2 - 5, hw: 3.2, hl: L / 2, y: k => this.ride(k * L), vx: 0, vw: -G.slide, rail: true, bow: true }; this.ground = { x: 0, w: L - 7 + 200, hw: 3.6, hl: 200, y: 0, vx: 0, vw: -G.slide, rail: true, ground: true, bumps: [] };
            this.cars = BOW.cars.map(([s_, d]) => ({ x: d * 1.85, hw: 0.88, hl: 2.05, s: s_, car: true, wall: d, vx: 0, vw: -G.slide, w: 0, y: k => this.ride(s_ + (k - 0.5) * 4.1) + 1.40 })); this.bow.bumps = this.cars.map(c => ({ x: c.x, w: c.s - L / 2 - 2.05 + 0.85, r: 0.85, h: 1.0 })); this.postW = (L - 5) * (G.rules.speed || 6.4) ** -1 * (6.4 - G.slide) + T4.street; this.pot = T4.pots.map((d, i) => ({ w: L + d, x: [0.4, -0.9, 1.1, -0.3][i], ph: i * 2, r: 0 })); this.pots.forEach(o => { o.visible = false; });
        }
        if (this.treat) this.treat.begin(); if (this.collar) this.collar.begin(); for (const l of this.lines) { let w = l.s ? -6 : -10; for (let k = 0; k < this.half; k++) w = this.next(l, w).end; } const r = this.run = new Runner({ tops: () => this.tops, rules: { ...G.rules, wide: this.av ? 2.75 : G.rules.wide }, on: this.told() }); this.settle(); this.list(); if (this.av) { r.put(this.bow, 0.03); r.w = 0; r.from = this.bow; r.on = null; r.y += 2.8; r.vy = -1.5; r.vw = r.R.speed - G.slide; } else r.put(this.lines[0].houses[0], 0.9); this.camW = r.w; this.camX = r.x * 0.7; this.camY = r.y; this.chairT = null; this.chair.visible = false; if (this.door) this.door.visible = false; this.set.camera.fov = 0; this.L.obj.rotation.set(0, Math.PI, 0); this.did = this.gaps = 0; this.jumped = false; this.tapped = -9; this.edge_ = null; this.L.pose(this.av ? "athomeAir" : "stand", 0); this.post.visible = true;
    }
    next(l, end) {
        const G = this.G, [k, gap, dx, dy] = G.list[l.i++ % G.list.length], K = G.kinds[k], street = !!(this.bow || this.yard); const h = l.pool && l.pool.pop() || {}; Object.assign(h, { k, line: l, i: l.i, hw: K.W / 2, hl: K.D / 2, x0: street ? Math.sign(G.lines[l.s]) * 9 : G.lines[l.s] + dx, y: G.y || G.high + dy, base: G.y ? 0 : G.high + dy, vw: l.v, vx: 0, bumps: K.bumps, ledge: G.awning, off: street, wall: l.s ? 1 : -1, ph: (l.i * 2.4) % 6.28 }); h.x = h.x0; h.w = end + (street ? 3 : gap) + K.D / 2; if (this.bow && h.w < this.bow.w + BOW.long / 2 - 4) h.x = h.x0 = Math.sign(h.x0) * 7.9; h.end = h.w + h.hl; if (this.roofs_) this.roofs_.give(h, (this.run && this.run.x > 0 ? 1 : 0) === l.s); l.houses.push(h); return h;
    }
    list() { this.tops = this.lines.flatMap(l => l.houses.filter(h => !h.off)); for (const q of [this.bow, this.ground, this.yard]) if (q) this.tops.push(q); this.tops.push(...this.cars); }
    settle() { for (const c of this.cars) c.w = this.bow.w - BOW.long / 2 + c.s; }
    slide(dt) {
        const G = this.G, r = this.run, pull = G.slide; this.u += pull * dt; for (const l of this.lines) {
            const v = this.bow ? -G.slide : -G.slide + (l.s ? -1 : 1) * G.drift * Math.sin(this.time * 0.21 + 0.6); l.v += (v - l.v) * (1 - Math.exp(-dt * 1.5)); for (const h of l.houses) { h.vw = l.v; h.w += l.v * dt; const x = h.x0 + G.float * Math.sin(this.time * 0.8 + h.ph); h.vx = dt > 0 ? (x - h.x) / dt : 0; h.x = x; }
            while (l.houses[0].w + l.houses[0].hl < r.w - 11) { l.houses.shift(); const q = l.houses[l.houses.length - 1]; this.next(l, q.w + q.hl); }
        }
        // the house comes when the two lines have got that far
        if (!this.av && !this.yard) { const front = Math.max(...this.lines.map(l => { const q = l.houses[l.houses.length - 1]; return q.w + q.hl; })); if (front + this.u > T4.house * r.R.speed) { this.yard = { x: 0, hw: 3.3, hl: 6.2, w: front + 2.6 + 6.2, y: G.high, vx: 0, vw: -pull, rail: true, yard: true }; this.door.visible = true; } }
        for (const q of [this.bow, this.ground, this.yard]) if (q) q.w -= pull * dt; if (this.yard) this.door.position.set(0, G.high, -(this.yard.w + 6.2)); this.settle(); this.list();
        for (const p of this.pot) { if (p.held) continue; p.w -= (pull + 4.2) * dt; const d = p.w - r.w; if (d < 16 && d > 7) p.x += clamp(r.x - p.x, -0.9, 0.9) * dt; p.x += Math.sin(this.time * 1.3 + p.ph) * 0.12 * dt; if (this.state === "run" && r.on === this.ground && d < 1.05 && d > -0.2 && Math.abs(p.x - r.x) < 0.62 && !this.has) this.take(p); else if (!p.by && d < 0.2) { p.by = true; if (r.air && Math.abs(p.x - r.x) < 1.2) heard("pot-bounce", { vol: 0.5, take: 2 }); } }
        if (this.ground) this.ground.bumps = this.state === "run" && this.has ? this.pot.filter(p => !p.held && Math.abs(p.w - r.w) < 6).map(p => ({ x: p.x, w: p.w - this.ground.w, r: 0.40, h: 0.5 })) : [];
    }
    /** She has caught one. It's hers, after all */
    take(p) { p.held = true; this.has = p; this.L.pose("athomePot", 0.18); heard("pot-bounce", { vol: 0.9, take: 1 }); rumble(0.3, 0.2, 90); }
    told() {
        return {
            step: T => SND.step(T.car ? 2 : T.k === undefined ? 3 : T.k), hop: () => { SND.hop(); this.air(); }, jump: () => { this.did = (this.did || 0) + 1; if (this.run.from === this.ground) this.jumped = true; SND.jump(); rumble(0.1, 0.3, 60); this.air(); }, bump: () => { SND.bump(); rumble(0.3, 0.3, 80); this.air(); },
            land: (T, v, own) => {
                if (T.car) { const c = T; c.sag = 0.12; } if (own && v > 0.5 && T.line && T !== this.run.from && !this.run.R.aims) this.run.slow = Math.max(this.run.slow, T4.good);
                if (v > 0.5) { SND.land(T.k === undefined ? 1 : T.k, v); this.puff(v); rumble(clamp(v * 0.05), 0.1, 70); } if (!T.bow && !T.ground && !T.car && !T.yard && v > 0.5) { SND.note(TUNE[this.tune % TUNE.length], own); this.tune = own || this.run.alone ? this.tune + 1 : this.tune; } this.L.pose(this.has ? "athomePot" : "stand", 0.10); this.foot = -(this.foot || 1);
            },
            soft: T => { this.miss++; SND.soft(); rumble(0.4, 0.2, 140); this.L.pose("crouch", 0.10); if (T.loose) { this.chairT = T; this.chair.visible = true; this.chairAge = 0; } }, up: () => { SND.up(); this.air(); },
        };
    }
    air() { this.L.pose("athomeAir", 0.12); }
    puff(v) { const r = this.run; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; this.fx.emit(r.x + Math.cos(a) * 0.25, r.y + 0.06, -r.w + Math.sin(a) * 0.25, Math.cos(a) * 1.2, 0.3 + Math.random() * 0.5 + v * 0.03, Math.sin(a) * 1.2 + 1, 0.05 + Math.random() * 0.05, 0.4, "#EFE0CC", 2); } }
    // ── a finger, a mouse, a stick, keys ──
    /** Dragging anywhere takes her left and right (as far as the finger goes, and there she stays: nothing is held) · a tap, or a flick upward: she jumps */
    keys() {
        const el = document.getElementById("scene"); this.in = { nudge: 0, jump: false }; let D = null; const d = e => { if (D) return; D = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), far: 0 }; try { el.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } }, m = e => { if (!D || D.id !== e.pointerId) return; this.in.nudge += (e.clientX - D.x) * T4.drag / Math.min(innerWidth, innerHeight); D.x = e.clientX; D.y = e.clientY; D.far = Math.max(D.far, Math.hypot(D.x - D.x0, D.y - D.y0)); if (!D.up && D.y - D.y0 < -T4.flick && Math.abs(D.y - D.y0) > Math.abs(D.x - D.x0)) { D.up = true; this.in.jump = true; } }, u = e => { if (!D || D.id !== e.pointerId) return; if (!D.up && D.far < T4.tap[0] && (performance.now() - D.t) / 1000 < T4.tap[1]) this.in.jump = true; D = null; };
        for (const [n, f] of [["pointerdown", d], ["pointermove", m], ["pointerup", u], ["pointercancel", u]]) el.addEventListener(n, f); this.unkey = () => { for (const [n, f] of [["pointerdown", d], ["pointermove", m], ["pointerup", u], ["pointercancel", u]]) el.removeEventListener(n, f); };
    }
    update(dt, P) {
        dt = Math.min(dt, 0.05); this.t += dt; this.time += dt; const r = this.run, I = this.in, jump = this.shown(r) || I.jump || !!(P && input.device !== "touch" && (P.confirm || P.interact || P.jump || P.up)), nudge = I.nudge, steer = Math.abs(input.moveX) > 0.12 ? input.moveX : 0; I.jump = false; I.nudge = 0;
        // (the first step: everything holds its breath, and so does she. Whoever presses now has pressed)
        if (this.hush > 0) { this.hush -= dt; this.time -= dt; if (jump) this.early = true; if (this.hush <= 0) { SND.off(); rumble(0.5, 0.2, 260); if (this.early) this.in.jump = true; } this.steering = 0; street(0, this.hush > 0 ? 0 : 1); this.person(dt, true); this.draw(0); this.lens(dt); return; }
        { const [a, b, w0] = T4.worse; this.worse = this.av ? 0.82 + 0.18 * ease(this.time / 30) : w0 + (0.82 - w0) * ease((this.time - a) / (b - a)); } for (const c of this.cars) if (c.sag) c.sag *= Math.exp(-dt * 5);
        this.slide(dt); if (this.state === "run") {
            // (beside a car nobody walks into it)
            if (r.on === this.bow && this.bow) for (const c of this.cars) if (r.w > c.w - 2.4 && r.w < c.w + 2.3) { const e = c.x - c.wall * 1.24; r.aim = c.wall > 0 ? Math.min(r.aim ?? r.x, e) : Math.max(r.aim ?? r.x, e); }
            if (this.yard && this.yard.w - 6.2 - r.w < 9) r.R.wide = Math.max(2.9, r.R.wide - dt * 4);
            if (jump) { r.R.aims = this.time - (this.tapped ?? -9) < 0.8; this.tapped = this.time; } /* (whoever hammers away comes down on something) */ if (r.idle > T4.idle[1] && r.on) r.slow = Math.min(r.slow, this.av ? T4.idle[2] : T4.idle[0]); r.update(dt, { steer, nudge, jump }); if (this.yard && r.w > this.yard.w - 6.4) { const m = 0.40 + 0.38 * Math.max(0, this.yard.w + 6.2 - r.w - 3.2); r.aim = clamp(r.aim ?? r.x, -m, m); r.x += (clamp(r.x, -m, m) - r.x) * (1 - Math.exp(-dt * 10)); }          // (the door is in the middle)
            if (this.treat) this.treat.update(dt, this); if (this.yard && r.w > this.yard.w + 6.2 - 2.6) this.arrive(); else if (this.postW !== null && this.postW - r.w < T4.end && r.on === this.ground) { this.state = "slips"; if (this.has) { const p = this.has; p.held = false; p.gone = true; p.w = r.w + 0.4; p.x = r.x + 0.2; this.has = null; } this.collar.starts(); }
        } else if (this.state === "slips") { this.collar.update(dt, jump); if (this.collar.over) this.arrive(); }
        this.steering = steer + clamp(r.vx / r.R.side, -1, 1) * 0.7; if (this.state !== "slips" && !this.collar?.on) this.person(dt); this.draw(dt); this.lens(dt); this.fx.update(dt); this.beat(dt); street(this.worse || 0, this.collar?.on ? this.collar.loud : this.look > 0 ? 0.33 : this.yard && r.on === this.yard ? 0.75 : 1);
    }
    /** ✋ The first jumps: the sign stands at the far edge of the roof she's on and comes toward her, until she has done it a few times. Whoever doesn't want to isn't asked for long (T4.shows). → whether a finger was right on it */
    shown(r) {
        const q = this.sign || (this.sign = { hit: false }), hit = q.hit, T = r.on, [most, gaps, far] = T4.shows; q.hit = false; let to = null; if (!this.av && !(this.hush > 0) && this.state === "run" && T && T.line && this.did < most && this.gaps <= gaps) { const left = T.w + T.hl - r.w, n = r.ahead(T)[0]; if (left < far && n && n.T.line && n.g > 0.8) { to = T; if (this.edge_ !== T) { this.edge_ = T; this.gaps++; } } }
        let pot = null; if (this.av && this.state === "run" && r.on === this.ground && !this.has && !this.jumped) { const [from, many] = T4.rolls; pot = this.pot.find(p => !p.held && !p.gone && p.w - r.w < from && p.w - r.w > 0.4) || null; if (pot && pot !== this.edge_) { this.edge_ = pot; this.gaps++; } if (this.gaps > many) pot = null; }
        if (pot) { const v = this.signAt || (this.signAt = new V()); v.set(pot.x, 0.8, -pot.w); promptAt.q = q; promptAt(glyph("interact"), v, this.cam, 0); this.asks = true; } else if (to && this.gaps <= gaps) { const v = this.signAt || (this.signAt = new V()); v.set(clamp(r.x, T.x - T.hw + 0.5, T.x + T.hw - 0.5), T.y + 0.55, -(T.w + T.hl - 0.3)); promptAt.q = q; promptAt(glyph("interact"), v, this.cam, 0); this.asks = true; } else if (this.asks) { this.asks = false; if (promptAt.q === q) promptAt.q = null; HUD.prompt(""); } return hit;
    }
    /** That's it, for this stretch: whoever comes next takes it from here */
    arrive() { if (this.state === "there") return; this.state = "there"; this.secs = this.time; const f = this.end; if (f) { this.end = null; f(); } }
    beat(dt) { const a = Math.floor(this.time / 0.75), b = Math.floor((this.time - dt) / 0.75); if (a !== b) { heard("slide-street", { vol: 0 }, () => SND.rumble(a % 3, this.worse)); if (a % (this.worse > 0.7 ? 4 : 7) === 3) SND.creak(this.worse); } }
    person(dt, still = false) {
        const r = this.run, o = this.L.obj; o.position.set(r.x, r.y, -r.w); const going = true, a = Math.PI - clamp(r.vx / 9, -0.6, 0.6); o.rotation.y += Math.atan2(Math.sin(a - o.rotation.y), Math.cos(a - o.rotation.y)) * (1 - Math.exp(-dt * 12)); this.airK = clamp(r.vy / 6, -1, 1); this.L.update(dt, { walk: still || r.sitting || r.air ? 0 : going ? r.speed * r.slow : this.mean, mood: r.sitting || still ? "gasp" : !going ? "laugh" : "calm" });
        const T = r.under(r.x, r.w, r.y + 0.1); this.spot.visible = !!T || r.sitting > 0; const y = T ? topY(T, r.w) : r.y; this.spot.position.set(r.x, y + 0.03, -r.w); this.spot.scale.setScalar(1 / (1 + (r.y - y) * 0.35));
        if (this.chairT) { this.chairAge += dt; const c = this.chairT; if (!r.sitting) { c.w += (c.vw || 0) * dt; } this.chair.position.set(c.x, c.y - 0.15 * Math.sin(clamp(this.chairAge / 0.42) * Math.PI) - 1.2 * (1 - ease(this.chairAge / 0.10)), -c.w); if (c.w < r.w - 9) { this.chairT = null; this.chair.visible = false; } }
    }
    draw(dt) {
        const M = this.M || (this.M = new THREE.Matrix4()), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new V(), s = new V(1, 1, 1), r = this.run, n = this.kinds.map(() => 0), w1 = Math.sin(this.time * 1.7), bad = this.worse ?? T4.worse[2], hx = (T4.hang[0] * bad + 3 * bad * w1) * RAD, hz_ = T4.hang[1] * bad * RAD;
        for (const l of this.lines) for (const h of l.houses) { const m = this.kinds[h.k]; m.setMatrixAt(n[h.k]++, M.compose(p.set(h.x, h.base, -h.w), Q.identity(), s)); }
        this.kinds.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; }); if (this.roofs_) this.roofs_.update(dt, { lines: this.lines, run: r, time: this.time, worse: bad, hang: [hx, hz_] });
        if (this.bow) { const on = this.bow.w + BOW.long / 2 + 2 > r.w - 9; this.ribbon.visible = this.trees.visible = this.autos.visible = on; if (on) this.shake(); }
        // (they roll on their sides, a little askew; one that's caught is under her arm)
        this.pot.forEach((q, i) => { const o = this.pots[i]; o.visible = q.w < r.w + this.deep && q.w > r.w - 9 || !!q.held; if (q.held) { if (o.parent !== this.L.obj) this.L.obj.add(o); const k = 1 / this.L.obj.scale.y; o.scale.setScalar(1.35 * k); o.position.set(0.34 * k, (0.80 + 0.02 * Math.sin(this.time * 20)) * k, 0.03 * k); o.rotation.set(0.08, 0.5, -0.16); return; } if (o.parent === this.L.obj) this.set.add(o); o.scale.setScalar(2.1); q.r += dt * 6; o.position.set(q.x, 0.30, -q.w); o.rotation.set(q.r, 0.35 * Math.sin(this.time * 2 + i), Math.PI / 2, "YXZ"); });
        this.floor.position.set(0, -0.01, -(r.w + this.deep / 2 + 1)); this.pt_.offset.y = (((this.floor.position.z * -1 - this.floorLen / 2 + this.u) / 6) % 1 + 1) % 1; void dt;
    }
    /** The lens: behind her, a little above. Off level by T4.tilt at most, and not at all for whoever wants it calm. Once it looks back. */
    lens(dt) {
        const w = isWide(), r = this.run, C = this.cam, [back, up, fov0] = T4.lens[+w], by = this.collar && this.collar.on, near = this.yard ? ease(1 - (this.yard.w + 6.2 - r.w - 2.6) / 11) : 0, [B1, U1, F1] = T5.lens[+w], fov = by ? this.collar.fov(w) : lerp(lerp(fov0, F1, near), T4.high[+w][2], this.a || 0); if (C.fov !== fov) { C.fov = fov; C.updateProjectionMatrix(); } if (this.bow && !this.looked && r.w > this.bow.w - BOW.long / 2 + BOW.crest - 2) { this.looked = true; this.look = 1e-6; SND.turn(); }
        let a = 0; if (this.look > 0) { this.look += dt; const t = this.look, T = this.calm ? 0.001 : T4.turn; a = t < T ? ease(t / T) : t < T + T4.back ? 1 : 1 - ease((t - T - T4.back) / T); if (t > 2 * T + T4.back) { this.look = 0; a = 0; } } this.a = a;
        const f = k => 1 - Math.exp(-dt * k); if (r.on) this.roof = r.y; const low = r.sitting || r.flying || r.y < this.roof - 1.2; this.camX += (r.x * (low ? 1 : w ? 0.75 : 0.86) - this.camX) * f(low ? 9 : 5);
        // (whoever misses is below the roofs: the lens stays up here, or the last roof would be in the way, and looks down to her)
        this.camY += ((low ? Math.max(r.y, this.roof - 0.4) : Math.max(r.y, 0)) - this.camY) * f(r.air ? 2.2 : 5); this.dip = (this.dip || 0) + ((low ? Math.max(0, this.camY - r.y) : 0) - (this.dip || 0)) * f(low ? 10 : 4); this.camW += (r.w - this.camW) * f(14); const B = lerp(lerp(back, B1, near), T4.high[+w][0], a) - this.dip * T4.dip[0], U = lerp(lerp(up, U1, near), T4.high[+w][1], a) + this.dip * T4.dip[1], an = a * Math.PI, cx = lerp(this.camX, r.x * 0.55, near);          // (at the house's door it stands where it will stand in there: supper.js)
        if (by) this.collar.cam(C, dt, w); else { C.position.set(lerp(cx, r.x, a) + Math.sin(an) * B + a * 0.9, this.camY + U, -this.camW + Math.cos(an) * B); const A = this.A || (this.A = new V()); A.set(lerp(cx, r.x, a) + Math.sin(an) * -7 + a * 0.9, this.camY + lerp(lerp(0.9, 1.0, near), T4.high[+w][3], a) - this.dip * (w ? 1.9 : 1.6), -this.camW - Math.cos(an) * (lerp(lerp(7, 3.2, near), 46, a) - (w ? this.dip * 1.7 : 0))); C.up.set(0, 1, 0); C.lookAt(A); } const A = this.A;
        this.sway += ((this.steering || 0) - this.sway) * f(3); const bad = this.worse ?? 0, roll = this.calm ? 0 : clamp((Math.sin(this.time * 0.55) * T4.sway + this.sway * T4.steer) * bad + a * 3.4, -T4.tilt + T4.up * 0.3, T4.tilt - T4.up * 0.3), pitch = this.calm ? 0 : T4.up * bad; this.off = Math.hypot(roll, pitch); C.rotateX(pitch * RAD); C.rotateZ(-roll * RAD); C.updateMatrixWorld();
        // front or back: two pictures, never both whole
        const b = by ? this.collar.back : a > 0.5; this.light(b); this.back.visible = by ? b : a > 0.12; this.hill.visible = !b; this.set.scene.background.set(b ? HILL7.sky : this.sky); this.fog.color.set(b ? HILL7.haze : this.haze); this.fog.near = b ? HILL7.fog[0] : this.deep * 0.45; this.fog.far = b ? HILL7.fog[1] : this.deep * 1.12; this.floor.visible = !b;
        // (a short street ends in haze sooner. The house comes out of it all the same, as early as at the end of a long one)
        if (this.clear) { const k = b || !this.yard ? 0 : ease((this.time - (this.cameAt ??= this.time)) / 0.9), D = Math.max(this.deep, 5 * this.pitch + 4); this.clear.value.set(lerp(this.fog.near, D * 0.45, k), lerp(this.fog.far, D * 1.12, k)); }
        this.hill.scale.setScalar(w ? 0.7 : 1); this.hill.position.set(C.position.x * 0.94, this.far * 0.34 * (w ? 0.7 : 1) + (this.camY + up) * 0.6, -this.camW - this.far); this.hill.rotation.z = this.calm ? 0.02 : 0.012 * Math.sin(this.time * 0.55);
        if (this.back.visible) { if (by) this.back.position.set(0, 0.9, -this.collar.feet); else this.back.position.set(0, 3.2 + this.camY - 7, -this.camW); if (this.down) { this.down.visible = !!by; this.pt_.offset.y = -(this.u / 6) % 1; } this.hill7.update(this.time, { slid: this.time * T4.slide, ...(by ? { lamp: [17, w ? 84 : 92] } : { below: T4.town[0], rim: T4.town[1], near: -30, size: 1.5, lamp: w ? [26, 104] : [7, 106] }) }); this.back.rotation.z = by || this.calm ? 0 : -0.035; }
        // the post: far away it's always equally far; beyond the painted hill it's drawn before it, as small as it would be there
        const d = this.postW === null ? T4.far : Math.max(1, this.postW - r.w), D = this.postW === null ? T4.far : Math.min(T4.far, d), y = 15 * ease((D - 26) / 84), T = p => p.set(0, y, -(r.w + D)), P = T(this.pv || (this.pv = new V())), q = P.distanceTo(C.position), lim = this.far * 0.94, k = Math.min(1, lim / q); P.sub(C.position).multiplyScalar(k).add(C.position); this.post.position.copy(P); this.post.scale.setScalar(k); if (this.collar) this.collar.shows(D < 34, b); this.post.visible = !b && !(this.collar && D < 34); this.dist = D; { const g = this.hill, u = this.hu || (this.hu = new V()), z = (g.position.z - C.position.z) / (P.z - C.position.z || -1); u.copy(P); u.y += 0.8 * k; u.sub(C.position).multiplyScalar(z).add(C.position).sub(g.position).divideScalar(g.scale.x); const pr = this.av ? lerp(...T4.dark, ease(this.time / 44)) : clamp((this.time - 4) / 50); this.edge.value = 0.35 + 0.65 * clamp(pr * 1.6); this.H.set({ gone: this.av ? pr : pr * 0.96, secs: this.time, post: [(u.x / (this.far * 5.6) + 0.5) * 2 - 0.5, u.y / (this.far * 2.8) + 0.5] }); } this.px = 1.75 * k / Math.max(0.1, P.distanceTo(C.position)) / (2 * Math.tan(fov * RAD / 2)) * innerHeight;
        const sun = this.set.sun; sun.target.position.set(r.x, r.y - 2, -r.w - 8); sun.position.copy(sun.target.position).add(this.collar && this.collar.back ? FRONT : this.av ? NIGHT : SUN); sun.target.updateMatrixWorld(); { const h = this.L.B.head.getWorldPosition(A); this.min = Math.min(this.min, h.distanceTo(C.position) - 0.24); }
    }
    /** (evening; looking back it's lighter: there hangs the lamp) */
    light(b) { if (this.lit === b) return; this.lit = b; const { hemi: h, sun: s } = this.set; h.color.set(b ? "#C9D0E8" : "#7C82B8"); h.groundColor.set(b ? "#A08C80" : "#4A3A44"); h.intensity = b ? 1.5 : 1.15; const n = this.av; s.color.set(b ? "#FFC796" : n ? "#DCCBE0" : "#FFB878"); s.intensity = b ? 2.3 : n ? 1.9 : 2.5; }
    get stats() { const r = this.run; return { state: this.state, secs: this.secs, miss: this.miss, count: r.count, d: this.postW === null ? null : this.postW - r.w, tilt: this.off, min: this.min, boxes: this.n }; }
    free() { if (this.there) { this.unkey(); if (promptAt.q === this.sign) promptAt.q = null; shuts(); } if (this.collar) this.collar.free(); if (this.treat) this.treat.free(); HUD.prompt(""); this.L.free(); if (this.roofs_) this.roofs_.free(); this.set.dispose(); }
}
