// features/athome/four.js — TEST 4, THE TOWN THAT SLIDES: a dozen blocks on two lines come toward her, and she runs uphill over them (../fivemin/footrun.js). Up over a ribbon of road, once a look back from its crest,
// down onto a long straight street, and there, always the same size and then bigger and bigger, stands a post.
// NOTHING HERE IS A SLOPE. The ground is flat and the houses stand upright on it. What makes it a hill: the picture at the back is painted as one (blocks.js › hillPicture), the lens is a little off level (T4.tilt, never more than 4 degrees),
// and whatever hangs hangs askew. Whoever wants less motion (the device's setting, or &calm=1) gets a level lens and a cut instead of the turn; what hangs, hangs askew all the same.
// &way=tug, the second way: the town stands still, and every T4.tug[0] seconds somebody tugs at the cloth: all of it comes a yard toward her, at once, on a beat.
// &boxes=8 | 12 | 20 · &over=cars: the same runner over parked cars that stand still.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { input, rumble } from "../../input.js";
import * as HUD from "../../hud.js";
import * as F from "../fivemin/neighbors.js";
import * as PP from "../fivemin/people.js";
import { dressed } from "../fivemin/upstairs.js";
import { Roofs } from "./roofs.js";
import { Particles } from "../interiors/fx.js";
import { Runner, topY } from "../fivemin/footrun.js";
import { shape, block, hillPicture, paving } from "./blocks.js";
import { Hill } from "./hill.js";
import { isWide } from "./still.js";
import { tone, noise } from "./sound.js";
import { opens, shuts, heard, street, readySounds } from "./slidesound.js";
const V = THREE.Vector3, RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
/** Meters, seconds, degrees. slide: how fast the town comes toward her · drift: by how much the two lines differ · bow: after how many seconds of running the ribbon comes, if she never misses · back: how long one looks back, how long the turn takes · street: from the end of the ribbon to the post
 *  far: so far away the post is until the look back · tilt: off level at most; up: of it, always; sway: of it, slowly from side to side; steer: when one steers · hang: how askew things hang, to the side and toward us
 *  tug: how often, how far, how quickly · dip: per meter she's below the roofs, by how much the lens comes closer and goes higher (or the roof she jumped from hides her) · lens: behind her, above her feet, the field of view (top to bottom), upright / lying down */
export const T4 = {
    hush: 1.0, worse: [3, 42, 0.22],          // (before it begins: one second in which nothing moves and nothing is heard · from when to when it gets worse, and how bad it is at first: how far off level, how askew things hang, how loud it is. Never how fast)
    slide: 2.2, drift: 0.35, tug: [1.5, 0.92, 0.24], dip: [1.4, 0.45], bow: 34, back: 3, turn: 0.5, street: 50, far: 110, tilt: 4, up: 1.4, sway: 1.9, steer: 1.3, hang: [11, 8], lens: [[6.4, 3.3, 66], [6.2, 2.5, 46]],
    drag: 15, tap: [14, 0.30], flick: 34, end: 1.5,
};
/** What she runs over. lines: where the two lines are · kinds: W across, D along · list: [kind, gap before it, to the side, up], again and again, each line begins somewhere else in it */
const TOWN = {
    lines: [-2.95, 2.95], high: 7, slide: T4.slide, drift: T4.drift, float: 0.22, rules: { floor: 5.0, deep: 1.75, wide: 4.9, help: 4 },
    kinds: [{ W: 4.4, D: 8.4, wall: "#A89F96", seed: 1 }, { W: 4.2, D: 7.6, wall: "#9FA6A8", awning: "#5F8C86", seed: 4, bumps: [{ x: 0.95, w: 0.8, r: 0.45, h: 0.85 }], car: "#B98A86" }, { W: 4.8, D: 9.2, wall: "#B09C93", awning: "#C39A4E", seed: 7, bumps: [{ x: -1.2, w: -0.6, r: 0.45, h: 0.85 }], car: "#8D9A84" }],
    list: [[0, 2.3, 0, 0], [1, 2.6, 0.2, 0.3], [2, 2.2, -0.2, -0.2], [0, 4.9, 0.3, 0.2], [2, 2.4, 0, 0.5], [1, 2.8, -0.3, 0], [0, 2.4, 0, -0.4], [1, 5.3, 0.2, 0], [2, 2.6, 0.3, 0.4], [0, 2.3, -0.2, 0.1], [2, 4.7, 0, -0.3]], start: [0, 5], awning: { d: 2.55, l: 1.7 },
};
const roofOf = k => { const s = (a, b) => ease((k - a) / (b - a)); return 0.92 + 0.52 * s(0.16, 0.34) - 0.5 * s(0.62, 0.8); };
const CARS = {
    lines: [-1.12, 1.12], high: 0, slide: 0, drift: 0, float: 0, rules: { speed: 5.6, hop: 3.5, jump: 6.2, most: 7.6, floor: 0.45, pull: 0.5 }, y: roofOf,
    kinds: [{ W: 1.75, D: 4.3 }, { W: 1.75, D: 4.3 }, { W: 1.8, D: 4.3 }], list: [[0, 1.1, 0, 0], [1, 1.3, 0, 0], [2, 1.0, 0, 0], [0, 3.4, 0, 0], [1, 1.2, 0, 0], [2, 1.4, 0, 0], [1, 3.8, 0, 0]], start: [0, 3],
};
const carShape = c => shape([[0, 0.32, 0, 1.75, 0.6, 4.3, c], [0, 0.92, 0.1, 1.5, 0.5, 2.0, "#58626E"], [0, 1.40, 0.1, 1.42, 0.06, 1.7, c], ...[-1, 1].flatMap(s => [[s * 0.8, 0, 1.35, 0.2, 0.62, 0.62, "#38383A"], [s * 0.8, 0, -1.35, 0.2, 0.62, 0.62, "#38383A"], [s * 0.6, 0.6, 2.16, 0.3, 0.16, 0.04, "#E0584A", 1.6]])]);
/** Its sounds. Every roof has a note; whoever jumps in time plays the tune. */
const TUNE = [0, 4, 7, 9, 7, 4, 2, 5, 9, 11, 9, 5, 4, 7, 12, 11, 9, 7, 5, 2, 0], hz = n => 196 * 2 ** (n / 12);
const SND = {
    step: k => { tone([150, 190, 126][k] || 120, 0.05, "triangle", 0.07, [110, 140, 90][k] || 80); noise(0.03, 0.05, [700, 1100, 480][k] || 1800); }, land: (k, v) => { const a = clamp(v / 8, 0.35, 1); heard(["roof-tock-brick", "roof-tock-wood", "roof-tock-tin"][k], { vol: a, rate: 0.94 + 0.12 * Math.random() }, () => { tone([104, 132, 84][k], 0.18, "sine", 0.30 * a, 52); noise(0.08, 0.16 * a, 420); }); },
    note: (n, own) => { tone(hz(n), 0.42, "triangle", own ? 0.15 : 0.05); if (own) tone(hz(n) * 2, 0.30, "sine", 0.06); }, jump: () => { tone(300, 0.14, "triangle", 0.08, 620); noise(0.09, 0.05, 1500); }, hop: () => noise(0.05, 0.035, 1200),
    soft: () => heard("awning-catch", { vol: 0.9 }, () => { tone(210, 0.30, "sine", 0.22, 78); noise(0.16, 0.12, 300); }), up: () => heard("awning-throw", { vol: 0.9 }, () => { tone(110, 0.32, "sine", 0.22, 420); tone(220, 0.20, "triangle", 0.06, 700, 0.05); }), bump: () => { tone(420, 0.07, "square", 0.05, 240); noise(0.05, 0.12, 900); },
    rumble: (q, w = 1) => { tone(38 + q * 5, 0.9, "sine", 0.05 + 0.13 * w, 33); noise(0.8, 0.02 + 0.055 * w, 110); }, tug: () => { tone(74, 0.24, "sine", 0.34, 36); noise(0.12, 0.16, 260); tone(1900, 0.05, "triangle", 0.03, 1500, 0.06); tone(2300, 0.05, "triangle", 0.02, 1800, 0.12); }, creak: (w = 1) => heard("roof-creak", { vol: 0.30 + 0.45 * w, pan: Math.random() * 1.2 - 0.6 }, () => tone(92 - 14 * w, 0.5 + 0.3 * w, "triangle", 0.02 + 0.05 * w, 132 - 10 * w)), turn: () => heard("look-back", {}, () => { noise(0.6, 0.12, 500); tone(55, 2.6, "sine", 0.26, 41, 0.2); tone(82.5, 2.4, "sine", 0.10, 62, 0.25); }), off: () => heard("slide-off", {}, () => { tone(58, 1.6, "sine", 0.34, 34); noise(1.1, 0.12, 170); tone(116, 0.7, "sine", 0.10, 70); }), there: () => { tone(hz(0), 0.9, "triangle", 0.16); tone(hz(7), 0.9, "triangle", 0.10, 0, 0.09); tone(hz(12), 1.1, "triangle", 0.10, 0, 0.18); },
};
export const needFour = () => Promise.all([PP.ready("lulu", "passer"), readySounds("hillrun")]);
/** how long the ribbon is */
const BOW = 66;
export const calmly = () => { const q = new URLSearchParams(location.search).get("calm"); if (q !== null) return q !== "0"; try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

export class Four {
    constructor({ boxes = 0, over = "", way = "", calm = null } = {}) {
        this.tug = way === "tug" && over !== "cars"; this.mean = over === "cars" ? 0 : this.tug ? T4.tug[1] / T4.tug[0] : T4.slide; this.jerk = 0;
        const low = !gfx.T.shadows, G = this.G = over === "cars" ? CARS : TOWN; this.cars = G === CARS; this.n = [8, 12, 20].includes(boxes) ? boxes : low ? 8 : 12; this.calm = calm === null ? calmly() : calm; this.sky = "#7E93B8"; this.haze = "#D9AE96"; const H = this.H = over !== "cars" ? new Hill(x => (this.later || (this.later = [])).push(x) && x) : null; if (H) { this.sky = H.top; this.haze = H.fog; } this.half = Math.ceil(this.n / 2); this.pitch = G.kinds[0].D + 2.9; this.deep = (this.half - 1) * this.pitch + 4;
        const set = this.set = makeSet({ light: "dusk", sky: this.sky, shadows: !low }), R = this.R = { own: x => set.own(x), add: o => set.add(o) }, C = this.cam = set.camera; C.near = 0.2; C.far = 420; this.fog = set.scene.fog = new THREE.Fog(this.haze, this.deep * 0.45, this.deep * 1.12); set.hemi.color.set("#C9D0E8"); set.hemi.groundColor.set("#A08C80"); set.hemi.intensity = 1.5; set.sun.color.set("#FFC796"); set.sun.intensity = 2.3; if (!low) { const c = set.sun.shadow.camera; Object.assign(c, { left: -16, right: 16, top: 26, bottom: -16, near: 2, far: 90 }); c.updateProjectionMatrix(); }
        this.edge = { value: 0.3 }; for (const x of this.later || []) R.own(x); if (H) { this.light(false); }
        const gray = this.gray = R.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); if (H) gray.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor * (vColor.b > vColor.r ? vec3(0.30) * uEdge : vec3(0.30, 0.22, 0.12)) * step(1.3, max(vColor.r, vColor.b));").replace("void main() {", "uniform float uEdge;\nvoid main() {"); q.uniforms.uEdge = this.edge; };          /* (lit windows shine by themselves, and so do the edges of the roofs: cold, and the more the darker it gets. One always sees where the next one begins) */ const flat = o => R.own(new THREE.MeshBasicMaterial(o)), mesh = (g, m = gray) => { const o = new THREE.Mesh(R.own(g), m); o.frustumCulled = false; set.add(o); return o; }, many = (g, m, n) => { const o = new THREE.InstancedMesh(R.own(g), m, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); set.add(o); return o; };
        // the blocks, what hangs on them
        this.kinds = G.kinds.map((k, i) => { const m = many(this.cars ? carShape(["#A9B4BA", "#B98A86", "#C7B58C"][i]) : block(k), gray, this.n + 1); m.castShadow = m.receiveShadow = !low; return m; });
        // the paving, the painted hill, the ribbon
        const pt = this.pt_ = R.own(paving()); this.floorLen = this.deep + 26; pt.repeat.set(1, this.floorLen / 6); const pg = new THREE.PlaneGeometry(48, this.floorLen); pg.rotateX(-Math.PI / 2); this.floor = mesh(pg, R.own(new THREE.MeshStandardMaterial({ map: pt, roughness: 0.95 }))); this.floor.receiveShadow = !low;
        this.far = this.deep * 1.1; const B = this.far; const hg = new THREE.PlaneGeometry(B * 5.6, B * 2.8); { const u = hg.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2 - 0.5); }          // (twice as wide as it's painted: beside it, its edge goes on)
        this.hill = mesh(hg, H ? H.mat : flat({ map: R.own(hillPicture(this.sky, this.haze)), fog: false, depthWrite: false })); this.hill.renderOrder = -5;
        this.ribbon = mesh(this.road(), gray); this.ribbon.visible = false; this.ribbon.receiveShadow = !low;
        // the post; what comes rolling; what catches her; a soft spot under her
        this.post = mesh(shape([[0, 0, 0, 0.55, 1.35, 0.42, "#B4483E", 1.25], ["o", 0, 1.56, 0, 0.22, "#F5DEC2", 1.3], [0, 0, 0, 0.8, 0.12, 0.6, "#5C4A42"], [0.42, 0.85, 0.05, 0.36, 0.3, 0.36, "#E9E4DA", 1.3]]), R.own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, fog: false })));
        this.pots = many(shape([["c", 0, 0, 0, 0.42, 0.62, "#9DA6AC"], ["c", 0, 0.62, 0, 0.45, 0.06, "#7E878D"], [0.55, 0.36, 0, 0.3, 0.08, 0.12, "#4B4B4D"], [-0.55, 0.36, 0, 0.3, 0.08, 0.12, "#4B4B4D"]]), gray, 5); this.pots.count = 0; this.pot = [];
        this.chair = mesh(this.cars ? shape([0, 1, 2, 3].map(i => [(i % 2) * 0.12 - 0.06, -0.45 + i * 0.12, (i % 3) * 0.1 - 0.1, 1.9, 0.11, 1.5, ["#6A6F86", "#8A6F62", "#7C8570", "#94646A"][i]])) : shape([[0, -0.42, 0, 1.2, 0.42, 1.1, "#7E9A8A"], [0, -0.1, 0.56, 1.25, 0.6, 0.28, "#6F8B7B"], [-0.62, -0.42, 0, 0.26, 0.78, 1.1, "#6F8B7B"], [0.62, -0.42, 0, 0.26, 0.78, 1.1, "#6F8B7B"], [0, -4, 0, 1.6, 3.58, 1.5, "#66785C"]])); this.chair.visible = false;
        { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, "rgba(40,24,20,.6)"); q.addColorStop(1, "rgba(40,24,20,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const p = new THREE.PlaneGeometry(1.1, 1.1); p.rotateX(-Math.PI / 2); this.spot = mesh(p, flat({ map: R.own(new THREE.CanvasTexture(c)), transparent: true, depthWrite: false })); this.spot.renderOrder = 1; }
        this.behind(R, low, gray, flat); this.fx = new Particles(set); if (!this.cars) this.roofs_ = new Roofs({ many, gray, set, low, fx: this.fx, man: dressed(PP.passer(1), { a: "#8A9A6A", d: "#5A4E44", hair: "#D8D2C8" }, { fedora: false }) });
        // she
        const L = this.L = F.lulu(); set.add(L.obj); L.def = { ...L.def, step: { ...(L.def.step || { stride: 0.62, lift: 0.05, bob: 0.012, sway: 0.02, roll: 0.03 }), stride: 1.08, lift: 0.085, bob: 0.022 } }; const P0 = L.def.poses; P0.athomeAir = { ...P0.stand, stiff: true, live: S => { const k = this.airK || 0, q = this.foot || 1, up = clamp(k), dn = clamp(-k); S.turn = [0.10 + 0.10 * dn, 0, 0]; S.spine = [0.05, 0, 0]; S.head = [-0.10 - 0.12 * up, 0, 0]; const a = [0.075, 0.30 + 0.10 * up, 0.34, 0, -0.25], b = [-0.075, 0.26 - 0.14 * dn, -0.30 + 0.34 * dn, 0, 0.7 - 0.5 * dn]; S.fL = q > 0 ? a : [-b[0], ...b.slice(1)]; S.fR = q > 0 ? b : [-a[0], ...a.slice(1)]; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * (0.46 + 0.05 * dn), 1.16 + 0.24 * dn + 0.06 * up, 0.10 * g * q], e: [g, -0.6, -0.4], g: 0.12 }; } };
        this.best = 0; if (!this.cars) opens("hillrun"); this.keys(); this.begin(); this.update(0.001, null);
    }
    /** the ribbon of road: up, a crest, down to the street. k = 0 … 1 */
    static rise(k) { return 7 + 3.6 * ease(k / 0.24) - 10.6 * ease((k - 0.68) / 0.31); }
    road() {
        const P = [], K = [], I = [], C = new THREE.Color(), N = 64, X = [-3.4, -3.2, -2.3, -2.29, -0.08, -0.07, 0.07, 0.08, 2.29, 2.3, 3.2, 3.4], col = ["#8D877F", "#C9C2B6", "#C9C2B6", "#77777A", "#77777A", "#E8D9A8", "#E8D9A8", "#77777A", "#77777A", "#C9C2B6", "#C9C2B6", "#8D877F"]; for (let i = 0; i <= N; i++) { const k = i / N, y = Four.rise(k); X.forEach((x, j) => { P.push(x, y + (j === 0 || j === X.length - 1 ? -0.5 : 0) + Math.sin(k * 21 + x) * 0.03, -(k - 0.5) * BOW); C.set(col[j]); K.push(C.r, C.g, C.b); if (i && j) { const q = i * X.length + j, r = q - X.length; I.push(r - 1, r, q - 1, q - 1, r, q); } }); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
    }
    /** What one sees looking back: roofs going down, all of them sliding by one number, the edge with the ring, a lamp over it. A picture of its own, drawn only then. */
    behind(R, low, gray, flat) {
        const g = this.back = new THREE.Group(); g.visible = false; this.set.add(g); const n = this.roofsN = low ? 16 : 30, m = this.roofs = new THREE.InstancedMesh(R.own(shape([[0, -9, 0, 5.4, 9, 7.6, "#9A8F88"], [0, 0, 0, 5.8, 0.25, 8, "#B9AFA3"], [1.5, 0.2, 0, 0.8, 1, 0.8, "#8A6556"], ...[-1.7, 0, 1.7].flatMap(x => [[x, -2.4, -3.82, 0.95, 1.3, 0.06, "#FFD27A", 1.7], [x, -5.2, -3.82, 0.95, 1.3, 0.06, x ? "#FFD27A" : "#5B6472", x ? 1.7 : 1]]), ["o", -3.9, -5, -2, 1.5, "#66765E"]])), gray, n); m.frustumCulled = false; g.add(m); void flat;
        const add = (geo, mat = gray, o = g) => { const q = new THREE.Mesh(R.own(geo), mat); q.frustumCulled = false; o.add(q); return q; }, wood = R.own(new THREE.MeshStandardMaterial({ color: "#8A5530", roughness: 0.42, fog: false, emissive: "#4A2A14", emissiveIntensity: 0.55 }));
        add(new THREE.BoxGeometry(620, 46, 6), wood).position.set(0, -7, 158); add(new THREE.BoxGeometry(620, 2.2, 8), R.own(new THREE.MeshStandardMaterial({ color: "#C08A54", roughness: 0.35, fog: false, emissive: "#6A4020", emissiveIntensity: 0.6 }))).position.set(0, 16.4, 157.4);
        const ring = add(new THREE.RingGeometry(14.2, 16.4, 72, 1, 0.52, Math.PI * 2 - 0.30), R.own(new THREE.MeshBasicMaterial({ color: "#3B1F10", fog: false, transparent: true, opacity: 0.72, side: THREE.DoubleSide }))); ring.position.set(-9, 0.5, 154.8); ring.rotation.y = Math.PI;          // (the gap is where the cup has its chip)
        const S = add(new THREE.PlaneGeometry(260, 150), R.own(new THREE.MeshStandardMaterial({ color: "#6B6259", roughness: 1 }))); S.rotation.x = -Math.PI / 2 + 0.115; S.position.set(0, -10.5, 82);
        const l = this.lamp = new THREE.Group(); l.position.set(17, 92, 128); g.add(l); const Lm = R.own(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); add(shape([[0, -46, 0, 0.5, 46, 0.5, "#2B1C14"], ["c", 0, -52, 0, 6, 6, "#D98B4A", 1.2], ["c", 0, -54, 0, 13, 4, "#F0B26A", 1.35], ["c", 0, -54.6, 0, 11.6, 0.6, "#FFF3CF", 1.8], ...Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2; return [Math.cos(a) * 12.8, -57.6, Math.sin(a) * 12.8, 0.7, 3.8, 0.7, i % 2 ? "#E8C88E" : "#D9A867", 1.2]; })]), Lm, l);
        this.roofAt = Array.from({ length: n }, (_, i) => ({ x: [-13.5, -4.6, 4.8, 13.8, -23][i % 5] + ((i * 7) % 4) * 0.6, z: 14 + Math.floor(i / 5) * (120 / Math.ceil(n / 5)) + ((i * 5) % 7) * 0.7, y: ((i * 11) % 5) * 0.35 }));
    }
    // ── the lines ──
    begin() {
        const G = this.G; this.hush = this.cars ? 0 : T4.hush; this.early = false; this.run = null; if (this.roofs_) this.roofs_.begin(); this.t = 0; this.time = 0; this.state = "run"; this.u = 0; this.lines = [0, 1].map(s => ({ s, i: G.start[s], houses: [], v: this.tug ? 0 : -G.slide + (s ? -1 : 1) * G.drift })); this.bow = null; this.ground = null; this.pot = []; this.look = 0; this.looked = false; this.postW = null; this.tune = 0; this.mark = {}; this.miss = 0; this.held = 0; this.sway = 0; this.lean = 0; this.min = 9;
        for (const l of this.lines) { let w = l.s ? -6 : -10; for (let k = 0; k < this.half; k++) w = this.next(l, w).end; } const r = this.run = new Runner({ tops: () => this.tops, rules: G.rules, on: this.told() }); this.list(); r.put(this.lines[0].houses[0], 0.9); this.camW = r.w; this.camX = r.x * 0.7; this.camY = r.y; this.chairT = null; this.chair.visible = false; this.ribbon.visible = false; this.set.camera.fov = 0; this.L.pose("stand", 0);
    }
    next(l, end) {
        const G = this.G, [k, gap, dx, dy] = G.list[l.i++ % G.list.length], K = G.kinds[k], street = !!this.bow || this.done_ === 1; const h = l.pool && l.pool.pop() || {}; Object.assign(h, { k, line: l, i: l.i, hw: K.W / 2, hl: K.D / 2, x0: street ? Math.sign(G.lines[l.s]) * 9 : G.lines[l.s] + dx, y: G.y || G.high + dy, base: G.y ? 0 : G.high + dy, vw: l.v, vx: 0, bumps: K.bumps, ledge: G.awning, off: street, wall: l.s ? 1 : -1, ph: (l.i * 2.4) % 6.28 }); h.x = h.x0; h.w = end + (street ? 3 : gap) + K.D / 2; h.end = h.w + h.hl; if (this.roofs_) this.roofs_.give(h, (this.run && this.run.x > 0 ? 1 : 0) === l.s); l.houses.push(h); return h;
    }
    list() { this.tops = this.lines.flatMap(l => l.houses.filter(h => !h.off)); if (this.bow) this.tops.push(this.bow); if (this.ground) this.tops.push(this.ground); }
    /** How fast the town comes toward her now. The tug: a yard within a quarter of a second, and then nothing till the next beat */
    pull(dt) { if (!this.tug) return this.G.slide; const [every, far, secs] = T4.tug, at = t => Math.floor(t / every) + ease((t % every) / secs), v = dt > 0 ? (at(this.time) - at(Math.max(0, this.time - dt))) * far / dt : 0; if (this.time % every < dt) { this.jerk = 1; SND.tug(); rumble(0.35, 0.15, 90); } this.jerk *= Math.exp(-dt * 4.5); return v; }
    slide(dt) {
        const G = this.G, r = this.run, pull = this.pull(dt); this.u += pull * dt; if (this.bow) this.bow.vw = -pull; if (this.ground) this.ground.vw = -pull; for (const l of this.lines) {
            const v = this.tug ? -pull : this.bow ? -G.slide : -G.slide + (l.s ? -1 : 1) * G.drift * Math.sin(this.time * 0.21 + 0.6); l.v += (v - l.v) * (this.tug ? 1 : 1 - Math.exp(-dt * 1.5)); for (const h of l.houses) { h.vw = l.v; h.w += l.v * dt; const x = h.x0 + G.float * Math.sin(this.time * 0.8 + h.ph); h.vx = dt > 0 ? (x - h.x) / dt : 0; h.x = x; }
            while (l.houses[0].w + l.houses[0].hl < r.w - 11) { l.houses.shift(); const q = l.houses[l.houses.length - 1]; this.next(l, q.w + q.hl); }
        }
        // the ribbon comes when the two lines have got that far
        const front = Math.max(...this.lines.map(l => { const q = l.houses[l.houses.length - 1]; return q.w + q.hl; })); if (!this.bow && !this.cars && front + this.u > T4.bow * r.R.speed) { this.bow = { x: 0, hw: 3.2, hl: BOW / 2, w: front + 2.4 + BOW / 2, y: Four.rise, vx: 0, vw: -pull, rail: true, bow: true }; this.ribbon.visible = true; }
        if (this.bow) this.bow.w -= pull * dt; if (this.ground) this.ground.w -= pull * dt; this.list();
        const n = this.ground; if (n) { for (const p of this.pot) { p.w -= 4.6 * dt; p.x += Math.sin(this.time * 1.3 + p.ph) * 0.3 * dt; } n.bumps = this.state === "run" ? this.pot.map(p => ({ x: p.x - n.x, w: p.w - n.w, r: 0.45, h: 0.6 })) : []; }
        if (this.cars && this.postW === null) this.postW = 150;
    }
    told() {
        return {
            step: T => SND.step(T.bow || T.ground ? 3 : T.k), hop: () => { SND.hop(); this.air(); }, jump: () => { SND.jump(); rumble(0.1, 0.3, 60); this.air(); }, bump: () => { SND.bump(); rumble(0.3, 0.3, 80); this.air(); },
            land: (T, v, own) => {
                if (T.bow && this.postW === null) this.postW = this.run.w + BOW - BOW / this.run.R.speed * this.mean + T4.street; if (T.bow && !this.ground) { this.ground = { x: 0, w: T.w + BOW / 2 + 198, hw: 3.6, hl: 200, y: 0, vx: 0, vw: -this.G.slide, rail: true, ground: true, bumps: [] }; this.pot = [0, 1, 2, 3].map(i => ({ x: [0.3, -1.6, 1.5, -0.2][i], w: T.w + BOW / 2 + 34 + i * 17, ph: i * 2 })); }
                if (v > 0.5) { SND.land(T.k === undefined ? 1 : T.k, v); this.puff(v); rumble(clamp(v * 0.05), 0.1, 70); } if (!T.bow && !T.ground && v > 0.5) { SND.note(TUNE[this.tune % TUNE.length], own); this.tune = own || this.run.alone ? this.tune + 1 : this.tune; } this.L.pose("stand", 0.10); this.foot = -(this.foot || 1);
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
        dt = Math.min(dt, 0.05); this.t += dt; this.time += dt; const r = this.run, I = this.in, jump = I.jump || !!(P && input.device !== "touch" && (P.confirm || P.interact || P.jump || P.up)), nudge = I.nudge, steer = Math.abs(input.moveX) > 0.12 ? input.moveX : 0; I.jump = false; I.nudge = 0;
        // (the first step: everything holds its breath, and so does she. Whoever presses now has pressed)
        if (this.hush > 0) { this.hush -= dt; this.time -= dt; if (jump) this.early = true; if (this.hush <= 0) { SND.off(); rumble(0.5, 0.2, 260); if (this.early) this.in.jump = true; } this.steering = 0; if (!this.cars) street(0, this.hush > 0 ? 0 : 1); this.person(dt, true); this.draw(0); this.lens(dt); return; }
        { const [a, b, w0] = T4.worse; this.worse = this.cars ? 1 : w0 + (1 - w0) * ease((this.time - a) / (b - a)); }
        this.slide(dt); if (this.state === "run") { r.update(dt, { steer, nudge, jump }); const d = this.postW === null ? 1e3 : this.postW - r.w; r.speed = r.R.speed; if (this.ground && r.on === this.ground && d < 9) r.speed = lerp(this.mean + 1.6, r.R.speed, clamp((d - 2) / 7)); if (this.ground && d < 16 && r.aim !== null) { const m = 0.64 + Math.max(0, d - 2) * 0.32; r.aim = clamp(r.aim, -m, m); } if (d < T4.end && r.on) this.arrive(); } else { this.held += dt; r.w += (this.postW - T4.end - r.w) * (1 - Math.exp(-dt * 8)); r.x += (0.64 * this.side - r.x) * (1 - Math.exp(-dt * 4)); r.y = r.on ? topY(r.on, r.w) : r.y; if (this.held > 1.2 && jump) this.begin(); }
        this.steering = steer + clamp(r.vx / r.R.side, -1, 1) * 0.7; this.person(dt); this.draw(dt); this.lens(dt); this.fx.update(dt); this.beat(dt); if (!this.cars) street(this.worse || 0, this.look > 0 ? 0.33 : this.state === "there" ? 0.6 : 1);
    }
    arrive() { this.state = "there"; this.held = 0; this.side = this.run.x > 0 ? 1 : -1; this.secs = this.time; SND.there(); rumble(0.4, 0.4, 200); this.L.pose("stand", 0.15); }
    beat(dt) { if (this.cars || this.tug) return; const a = Math.floor(this.time / 0.75), b = Math.floor((this.time - dt) / 0.75); if (a !== b) { heard("slide-street", { vol: 0 }, () => SND.rumble(a % 3, this.worse)); if (a % (this.worse > 0.7 ? 4 : 7) === 3) SND.creak(this.worse); } }
    person(dt, still = false) {
        const r = this.run, o = this.L.obj; o.position.set(r.x, r.y, -r.w); const going = this.state === "run"; let a = Math.PI - clamp(r.vx / 9, -0.6, 0.6); if (!going) a = Math.PI + 0.25 * this.side; o.rotation.y += Math.atan2(Math.sin(a - o.rotation.y), Math.cos(a - o.rotation.y)) * (1 - Math.exp(-dt * 12)); this.airK = clamp(r.vy / 6, -1, 1); this.L.update(dt, { walk: still || r.sitting || r.air ? 0 : going ? r.speed * r.slow : this.mean, mood: r.sitting || still ? "gasp" : !going ? "laugh" : "calm" });
        const T = r.under(r.x, r.w, r.y + 0.1); this.spot.visible = !!T || r.sitting > 0; const y = T ? topY(T, r.w) : r.y; this.spot.position.set(r.x, y + 0.03, -r.w); this.spot.scale.setScalar(1 / (1 + (r.y - y) * 0.35));
        if (this.chairT) { this.chairAge += dt; const c = this.chairT; if (!r.sitting) { c.w += (c.vw || 0) * dt; } this.chair.position.set(c.x, c.y - 0.15 * Math.sin(clamp(this.chairAge / 0.42) * Math.PI) - 1.2 * (1 - ease(this.chairAge / 0.10)), -c.w); if (c.w < r.w - 9) { this.chairT = null; this.chair.visible = false; } }
    }
    draw(dt) {
        const M = this.M || (this.M = new THREE.Matrix4()), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new V(), s = new V(1, 1, 1), r = this.run, n = this.kinds.map(() => 0), w1 = Math.sin(this.time * 1.7), jk = this.jerk * Math.cos(this.time * 13) * 0.32, bad = this.worse ?? T4.worse[2], hx = (T4.hang[0] * bad + 3 * bad * w1) * RAD + jk, hz_ = T4.hang[1] * bad * RAD;
        for (const l of this.lines) for (const h of l.houses) { const m = this.kinds[h.k]; m.setMatrixAt(n[h.k]++, M.compose(p.set(h.x, h.base, -h.w), Q.identity(), s)); }
        this.kinds.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; }); if (this.roofs_) this.roofs_.update(dt, { lines: this.lines, run: r, time: this.time, worse: bad, hang: [hx, hz_] });
        if (this.bow) this.ribbon.position.z = -this.bow.w; if (this.bow && this.bow.w + BOW / 2 + 2 < r.w - 9) this.ribbon.visible = false; this.pots.count = this.pot.length; this.pot.forEach((q, i) => this.pots.setMatrixAt(i, M.compose(p.set(q.x, 0.42, -q.w), Q.setFromEuler(E.set(this.time * 9 + i, 0, Math.PI / 2, "ZXY")), s))); this.pots.instanceMatrix.needsUpdate = true;
        this.floor.position.set(0, -0.01, -(r.w + this.deep / 2 + 1)); this.pt_.offset.y = (((this.floor.position.z * -1 - this.floorLen / 2 + this.u) / 6) % 1 + 1) % 1; void dt;
    }
    /** The lens: behind her, a little above. Off level by T4.tilt at most, and not at all for whoever wants it calm. Once it looks back. */
    lens(dt) {
        const w = isWide(), r = this.run, C = this.cam, [back, up, fov] = T4.lens[+w], held = this.state === "there"; if (C.fov !== fov) { C.fov = fov; C.updateProjectionMatrix(); } if (this.bow && !this.looked && r.on === this.bow && r.w > this.bow.w - BOW / 2 + BOW * 0.22) { this.looked = true; this.look = 1e-6; SND.turn(); }
        let a = 0; if (this.look > 0) { this.look += dt; const t = this.look, T = this.calm ? 0.001 : T4.turn; a = t < T ? ease(t / T) : t < T + T4.back ? 1 : 1 - ease((t - T - T4.back) / T); if (t > 2 * T + T4.back) { this.look = 0; a = 0; } } this.a = a;
        const f = k => 1 - Math.exp(-dt * k); if (r.on) this.roof = r.y; const low = r.sitting || r.flying || r.y < this.roof - 1.2; this.camX += (r.x * (low ? 1 : w ? 0.75 : 0.86) - this.camX) * f(low ? 9 : 5);
        // (whoever misses is below the roofs: the lens stays up here, or the last roof would be in the way, and looks down to her)
        this.camY += ((low ? Math.max(r.y, this.roof - 0.4) : Math.max(r.y, 0)) - this.camY) * f(r.air ? 2.2 : 5); this.dip = (this.dip || 0) + ((low ? Math.max(0, this.camY - r.y) : 0) - (this.dip || 0)) * f(low ? 10 : 4); this.camW += (r.w - this.camW) * f(14); const close = held ? ease(this.held / 1.4) : 0, B = lerp(lerp(back, back * 0.62, close), w ? 4.6 : 5.0, a) - this.dip * T4.dip[0], U = lerp(lerp(up, 2.0, close), w ? 2.5 : 2.9, a) + this.dip * T4.dip[1], an = a * Math.PI, cx = lerp(this.camX, 0.32 * (this.side || 1), close);
        C.position.set(lerp(cx, r.x, a) + Math.sin(an) * B + a * 0.9, this.camY + U, -this.camW + Math.cos(an) * B); const A = this.A || (this.A = new V()); A.set(lerp(cx, r.x, a) + Math.sin(an) * -7 + a * 0.9, this.camY + lerp(lerp(0.9, 1.05, close), 0.6, a) - this.dip * (w ? 1.9 : 1.6), -this.camW - Math.cos(an) * (held ? 4 : 7 - (w ? this.dip * 1.7 : 0))); C.up.set(0, 1, 0); C.lookAt(A);
        this.sway += ((this.steering || 0) - this.sway) * f(3); const bad = this.worse ?? 0, roll = this.calm ? 0 : clamp((Math.sin(this.time * 0.55) * T4.sway + this.sway * T4.steer) * bad + a * 2.6, -T4.tilt + T4.up * 0.3, T4.tilt - T4.up * 0.3), pitch = this.calm ? 0 : T4.up * bad; this.off = Math.hypot(roll, pitch); C.rotateX(pitch * RAD); C.rotateZ(-roll * RAD); C.updateMatrixWorld();
        // front or back: two pictures, never both whole
        const b = a > 0.5; if (this.H) this.light(b); this.back.visible = a > 0.12; this.hill.visible = !b; this.set.scene.background.set(b ? "#33231B" : this.sky); this.fog.color.set(b ? "#5A4032" : this.haze); this.fog.near = b ? 40 : this.deep * 0.45; this.fog.far = b ? 330 : this.deep * 1.12; this.floor.visible = !b;
        this.hill.scale.setScalar(w ? 0.7 : 1); this.hill.position.set(C.position.x * 0.94, this.far * 0.34 * (w ? 0.7 : 1) + (this.camY + up) * 0.6, -this.camW - this.far); this.hill.rotation.z = this.calm ? 0.02 : 0.012 * Math.sin(this.time * 0.55);
        if (this.back.visible) { this.back.position.set(0, 3.2, -this.camW); const M = this.M, S = (this.tug ? this.u : this.time * T4.slide) % (120 / Math.ceil(this.roofsN / 5)); this.roofAt.forEach((o, i) => { const z = o.z + S; M.makeTranslation(o.x + (o.z < 34 ? Math.sign(o.x) * 5 : 0), 3.4 + o.y - z * 0.118, z); this.roofs.setMatrixAt(i, M); }); this.roofs.instanceMatrix.needsUpdate = true; this.lamp.rotation.z = (T4.hang[0] * 0.5 + 7 * Math.sin(this.time * 0.9)) * RAD; }
        // the post: far away it's always equally far; beyond the painted hill it's drawn before it, as small as it would be there
        const d = this.postW === null ? T4.far : Math.max(T4.end * 0.2, this.postW - r.w), D = this.postW === null ? T4.far : Math.min(T4.far, d), y = 15 * ease((D - 26) / 84), T = p => p.set(0, y, -(r.w + D)), P = T(this.pv || (this.pv = new V())), q = P.distanceTo(C.position), lim = this.far * 0.94, k = Math.min(1, lim / q); P.sub(C.position).multiplyScalar(k).add(C.position); this.post.position.copy(P); this.post.scale.setScalar(k); this.post.visible = !b; this.dist = D; this.post.rotation.y = 0; if (this.H) { const g = this.hill, u = this.hu || (this.hu = new V()), z = (g.position.z - C.position.z) / (P.z - C.position.z || -1); u.copy(P); u.y += 0.8 * k; u.sub(C.position).multiplyScalar(z).add(C.position).sub(g.position).divideScalar(g.scale.x); const pr = this.gone === undefined ? clamp((this.time - 4) / 50) : this.gone; this.edge.value = 0.35 + 0.65 * clamp(pr * 1.6); this.H.set({ gone: pr * 0.96, secs: this.time, post: [(u.x / (this.far * 5.6) + 0.5) * 2 - 0.5, u.y / (this.far * 2.8) + 0.5] }); } this.px = 1.75 * k / Math.max(0.1, P.distanceTo(C.position)) / (2 * Math.tan(fov * RAD / 2)) * innerHeight;
        const sun = this.set.sun; sun.target.position.set(r.x, r.y - 2, -r.w - 8); sun.position.copy(sun.target.position).add(this.sv || (this.sv = new V(-13, 24, 22))); sun.target.updateMatrixWorld(); { const h = this.L.B.head.getWorldPosition(A); this.min = Math.min(this.min, h.distanceTo(C.position) - 0.24); }
    }
    /** (evening; looking back it's lighter: there hangs the lamp) */
    light(b) { if (this.lit === b) return; this.lit = b; const { hemi: h, sun: s } = this.set; h.color.set(b ? "#C9D0E8" : "#7C82B8"); h.groundColor.set(b ? "#A08C80" : "#4A3A44"); h.intensity = b ? 1.5 : 1.15; s.color.set(b ? "#FFC796" : "#FFB878"); s.intensity = b ? 2.3 : 2.5; }
    get stats() { const r = this.run; return { state: this.state, secs: this.secs, miss: this.miss, count: r.count, d: this.postW === null ? null : this.postW - r.w, tilt: this.off, min: this.min, boxes: this.n }; }
    free() { this.unkey(); shuts(); HUD.prompt(""); this.L.free(); if (this.roofs_) this.roofs_.free(); this.set.dispose(); }
}
