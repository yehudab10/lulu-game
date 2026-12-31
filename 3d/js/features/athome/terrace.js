// features/athome/terrace.js — 4.7 THE TERRACE (season 2, chapter 4; docs/next/home/platz.md): storymode.html?storymode=1&athome=terrace (&from=party | hedge | down). The third small button; the doors open, and there's the sky.
// Everybody's here, and everybody turns round. ✋ walk: they step aside, somebody puts a glass in her hand, somebody else a better one. At the hedge: ✋ the pen, no higher than the rim of her glass, and far below ONE parked car gives a start. ✋ look down: a small gray car with its light on. Two cloths, two halves. ✋ a plate.
// Nobody has to walk: friendliness carries her over there. Whoever walks and walks and comes nowhere is carried, too (T.most), and every ✋ ends by itself.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { rumble } from "../../input.js";
import { Kit } from "../decor/props.js";
import * as PP from "../fivemin/people.js";
import * as X from "../fivemin/sound.js";
import { crowd, readyCrowd } from "../fivemin/crowd.js";
import { peg, ready4 } from "../fivemin/four.js";
import { readyPlatz } from "../fivemin/platz.js";
import { readyCar } from "../fivemin/platzcar.js";
import { THINGS } from "../fivemin/platzacts.js";
import { Ride } from "./ride.js";
import { Fein, needFein } from "./fein.js";
import { FarStreet } from "./farstreet.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { isWide } from "./still.js";
import { dark } from "./closes.js";
import { tone, noise } from "./sound.js";
X.NEEDS.hometerrace = ["motor", "shutter-pull", "bulb-click", "ding", "lobby-step", "sleeve", "night-out", "pat"];
export const need = () => Promise.all([PP.ready("lulu", "kaminer", "six"), needFein(), readyCrowd(), ready4("peg"), readyPlatz("all"), readyCar(), X.load("hometerrace")]);
export const open = async (o = {}) => { await need(); return new Terrace(o); };
/** Seconds: alone in the cab · going up · nobody walks: so long, then they carry her along · walking about, at most, whatever the thumb does · ✋ the pen, ✋ down, ✋ the plate: at most · how long one looks: from far, and through the windshield */
export const T = { starts: 1.2, up: 2.2, idle: 4, most: 26, pen: 6, look: 6, plate: 6, far: 2.4, near: 7.2 };
/** the hedge she comes to; how high it is; where she stops; how far down the street is; where Peg stands */
const HEDGE = -13, HIGH = 1.06, SHE = [0.15, HEDGE + 0.92], DOWN = -45, PEG = [-0.60, HEDGE + 0.98], W = 6.9;
/** what she looks like when she only wants to try something */
const CURIOUS = { wide: 0.85, sad: 0.60, browL: 0.75, browR: 0.75, open: 0.16, smile: 0.12, head: [0.17, 0, 0.05] };
/** the cake; Mrs. Fein behind it; the man from six at its corner; the chair Kaminer sleeps on */
const CAKE = [1.95, -4.7], FEIN = [2.15, -5.55], SIX = [0.92, -5.75], CHAIR = [-1.35, -7.6];
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
export class Terrace extends Scene {
    constructor(o) {
        super(o); const low = gfx.tier === "low", s = this.room = makeSet({ light: "night", shadows: gfx.T.shadows, sky: "#39406A" }), own = this.own = x => { s.own(x); return x; }; s.camera.far = 420; s.keyLevel = 0; s.hemi.color.set("#A9B4E6"); s.hemi.groundColor.set("#8A6A58"); s.hemi.intensity = 1.35; s.sun.color.set("#FFC890"); s.sun.intensity = 1.5; s.sun.position.set(5, 11, 3); s.sun.target.position.set(0, 0, -6); s.sun.target.updateMatrixWorld(); Object.assign(s.sun.shadow.camera, { left: -10, right: 10, top: 12, bottom: -12, near: 1, far: 34 }); s.sun.shadow.camera.updateProjectionMatrix(); this.sky(s);
        this.M = X.mouth(); this.house(own); const F = this.far = new FarStreet(own, { low, across: 45 }); this.PZ = { f: F.p }; F.g.rotation.y = PI; F.g.position.set(0, DOWN, HEDGE - 0.6); s.add(F.g);
        this.lamps = [-2, -6.5, -11].map((z, i) => { const l = new THREE.PointLight("#FFBE74", 15, 11, 1.4); l.position.set(i % 2 ? 2 : -2, 3.0, z); s.scene.add(l); return l; });
        const C = this.C = crowd({ n: low ? 78 : 190, area: [-W + 0.4, W - 0.4, HEDGE + 0.75, 1.7], things: this.things, seed: 31, shadow: !low }); s.add(C.obj); C.push = [];
        const L = this.L = this.person("lulu", PP.lulu({}), s); L.f.wear({ bag: false, shades: false }); L.steps = () => this.M.play("lobby-step", { vol: 0.30, rate: 1.1, hz: 3800 }); const p = this.P = this.person("peg", peg(), s); p.put(PEG[0] - 5, PEG[1], PI); this.house8(own, s);
        const R = this.ride = new Ride(this, own, { small: 3 }); s.add(R.obj); L.f.bend = L.f.bend || (() => { }); R.arm(L.f); const taps = e => R.tap(e); window.addEventListener("pointerdown", taps); this.unhand = () => window.removeEventListener("pointerdown", taps); this.glassy(); this.poses(); this.shots(); this.use(s, l => ({ x0: -W + 0.5, x1: W - 0.5, z0: HEDGE - 1.2, z1: 2.4 })); this.bounds = { x0: -W + 0.5, x1: W - 0.5, z0: SHE[1], z1: 2.3 }; this.go(() => this.plays());
    }
    sky(s) { const c = document.createElement("canvas"); c.width = 8; c.height = 256; const x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#1C2350"); g.addColorStop(0.45, "#4B4B80"); g.addColorStop(0.62, "#A0708A"); g.addColorStop(0.72, "#D99A78"); g.addColorStop(1, "#3A3550"); x.fillStyle = g; x.fillRect(0, 0, 8, 256); const t = this.own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(this.own(new THREE.SphereGeometry(300, 24, 16)), this.own(new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false }))); m.position.y = -20; s.scene.add(m); }
    /** the roof, the hedge, the elevator's little house, lanterns on strings, the cake */
    house(own) {
        const k = new Kit(), D = 2.8; for (let i = 0; i < 9; i++) k.box(2 * W, 0.10, 1.96, i % 2 ? "#8C7462" : "#947C69", 0, -0.05, D - 0.98 - i * 1.98); k.box(2 * W + 0.6, 0.5, 0.75, "#6E5A4C", 0, -0.2, HEDGE);
        for (let x = -W; x <= W; x += 0.42) for (const [y, r] of [[0.34, 0.33], [0.78, 0.31]]) k.ball(r, (x * 100 | 0) % 3 ? "#3F5A34" : "#4B683A", x, y - (HIGH < 1.1 ? 0.03 : 0), HEDGE + 0.02, {}, 7); k.box(2 * W, 0.62, 0.50, "#3A5230", 0, 0.62, HEDGE); for (const s of [-1, 1]) { k.box(0.4, 1.0, D - HEDGE, "#7A6455", s * (W + 0.2), 0.5, (D + HEDGE) / 2); k.box(0.5, 0.08, D - HEDGE, "#A08C78", s * (W + 0.2), 1.03, (D + HEDGE) / 2); }
        for (const s of [-1, 1]) k.box(W - 0.62, 3.2, 0.16, "#8E7362", s * (W + 0.62) / 2, 1.6, D + 0.08); k.box(1.3, 1.05, 0.16, "#8E7362", 0, 2.68, D + 0.08); k.box(2 * W, 0.14, 0.7, "#B9A48C", 0, 3.24, D);
        for (let i = 0; i < 6; i++) { const z = 1.2 - i * 2.6; for (let j = 0; j < 9; j++) { const u = j / 8, x = lerp(-W, W, u), y = 3.55 - Math.sin(u * PI) * 0.62; k.ball(0.105, ["#FFD79A", "#FFC078", "#FFE8BC"][(i + j) % 3], x, y, z, { m: "glow" }, 9); if (j < 8) { const v = (j + 1) / 8, x2 = lerp(-W, W, v), y2 = 3.55 - Math.sin(v * PI) * 0.62; k.box(Math.hypot(x2 - x, y2 - y), 0.012, 0.012, "#2A2430", (x + x2) / 2, (y + y2) / 2 + 0.11, z, { rz: Math.atan2(y2 - y, x2 - x) }); } } for (const s of [-1, 1]) k.cyl(0.04, 0.05, 3.7, "#3A3038", s * W, 1.85, z); }
        // (a cake like a parking spot: asphalt, three white lines, and a sign that has nothing on it)
        const cx = CAKE[0], cz = CAKE[1]; k.box(1.7, 0.06, 1.0, "#F4EDE0", cx, 0.80, cz); for (const [a, b] of [[-0.75, -0.4], [0.75, -0.4], [-0.75, 0.4], [0.75, 0.4]]) k.cyl(0.03, 0.03, 0.8, "#C9BBA4", cx + a, 0.4, cz + b); k.box(1.24, 0.18, 0.66, "#5B4038", cx, 0.92, cz); k.box(1.26, 0.03, 0.68, "#50525C", cx, 1.02, cz); for (const [a, b, u, v] of [[-0.56, 0, 0.05, 0.58], [0.56, 0, 0.05, 0.58], [0, -0.28, 1.12, 0.05]]) k.box(u, 0.02, v, "#FBF7EC", cx + a, 1.043, cz + b); for (const [x, z] of [CHAIR, [FEIN[0], FEIN[1] - 0.05]]) { k.box(0.46, 0.045, 0.44, "#7A4E34", x, 0.455, z); k.box(0.46, 0.50, 0.04, "#7A4E34", x, 0.76, z - 0.22); for (const a of [-0.2, 0.2]) for (const b of [-0.19, 0.19]) k.box(0.04, 0.45, 0.04, "#5E3B28", x + a, 0.225, z + b); }
        // (nobody stands where one looks at the cake from, or at whoever sits)
        this.things = [{ x: cx, z: cz, w: 1.8, d: 1.1 }, { x: FEIN[0], z: FEIN[1], r: 0.6 }, { x: cx - 0.5, z: cz + 1.1, r: 0.85 }, { x: SIX[0], z: SIX[1], r: 0.42 }, { x: CHAIR[0], z: CHAIR[1] + 0.2, r: 0.62 }, { x: CHAIR[0] + 0.35, z: CHAIR[1] + 1.1, r: 0.7 }]; this.solid = [{ x0: cx - 0.86, x1: cx + 0.86, z0: FEIN[1] - 0.3, z1: cz + 0.5 }, { x0: CHAIR[0] - 0.3, x1: CHAIR[0] + 0.3, z0: CHAIR[1] - 0.3, z1: CHAIR[1] + 0.6 }, { x0: SIX[0] - 0.2, x1: SIX[0] + 0.2, z0: SIX[1] - 0.2, z1: SIX[1] + 0.2 }]; const t2 = [-3.6, -8.4]; k.cyl(0.5, 0.5, 0.05, "#F4EDE0", t2[0], 0.76, t2[1], {}, 18); k.cyl(0.05, 0.05, 0.75, "#C9BBA4", t2[0], 0.38, t2[1]); this.things.push({ x: t2[0], z: t2[1], r: 0.55 });
        const g = k.build("Terrace", { shadow: true }); g.traverse(o => o.geometry && own(o.geometry)); this.room.add(g);
    }
    /** who was at the dinner: Mrs. Fein, who has her lunch here as well, a whole plate of it; Kaminer, asleep; the man from six and his leg */
    house8(own, s) {
        const F = this.fein = new Fein(own); F.hears(0).at("eats"); F.obj.position.set(FEIN[0], 0, FEIN[1]); s.add(F.obj); const K = this.kam = PP.kaminer(); K.obj.position.set(CHAIR[0], 0, CHAIR[1]); K.obj.rotation.y = 0.35; K.tilt = 1; K.pose("asleep", 0); K.feel("asleep"); s.add(K.obj); const M = this.six = PP.six(); M.obj.position.set(SIX[0], 0, SIX[1]); M.obj.rotation.y = -0.35; M.pose("stand", 0); s.add(M.obj);
        const k = new Kit(), y = 0.835, z = CAKE[1] - 0.36; k.cyl(0.17, 0.15, 0.016, "#F7F3EA", FEIN[0] - 0.02, y, z, {}, 24); for (const [a, b, c, w] of [[-0.07, 0.02, "#F3E3C2", 0.10], [0.045, -0.055, "#F3E3C2", 0.10]]) { k.box(w, 0.018, 0.085, c, FEIN[0] + a, y + 0.018, z + b); k.box(w, 0.014, 0.085, "#F2D564", FEIN[0] + a, y + 0.034, z + b); k.box(w, 0.018, 0.085, c, FEIN[0] + a, y + 0.050, z + b); } k.ball(0.030, "#7FA84A", FEIN[0] + 0.07, y + 0.03, z + 0.06, {}, 8); k.ball(0.026, "#D9523C", FEIN[0] - 0.05, y + 0.03, z - 0.08, {}, 8); const g = k.build("Lunch"); g.traverse(o => o.geometry && own(o.geometry)); s.add(g);
    }
    glassy() {
        const make = (n, f) => { const k = new Kit(); f(k); const g = k.build(n); g.traverse(o => o.geometry && this.own(o.geometry)); g.visible = false; this.room.add(g); return g; }, cup = (c, tall) => k => { k.cyl(0.030, 0.026, 0.095 * tall, c, 0, 0.048 * tall, 0, {}, 12); k.cyl(0.031, 0.031, 0.006, "#F2F6F8", 0, 0.097 * tall, 0, { m: "shiny" }, 12); };
        this.glasses = [make("Glass1", cup("#C9D4DC", 0.8)), make("Glass2", k => { cup("#F0A23C", 1.25)(k); k.cyl(0.005, 0.005, 0.12, "#E2483C", 0.012, 0.15, 0, { rz: -0.25 }); k.ball(0.022, "#F3C94A", -0.026, 0.128, 0, {}, 8); })]; this.pen = THINGS.pen(); this.pen.scale.setScalar(1.7); this.pen.visible = false; this.room.add(this.pen);
        const cake = k => { k.cyl(0.095, 0.085, 0.012, "#F7F3EA", 0, 0.006, 0, {}, 20); k.box(0.090, 0.050, 0.070, "#5B4038", 0, 0.037, 0); k.box(0.092, 0.010, 0.072, "#50525C", 0, 0.066, 0); k.box(0.012, 0.004, 0.060, "#FBF7EC", -0.028, 0.073, 0); }; this.plates = [make("Plate1", cake), make("Plate2", cake)];
    }
    poses() { const D = this.L.f.def.poses; void D; }
    shots() {
        const [x, z] = SHE; this.SHOTS.sky = { up: [0.50, 1.72, 4.55, -0.05, 1.72, -2, 62], wide: [0.55, 1.78, 4.5, 0, 1.62, -2, 46], to: { up: [0.44, 1.76, 4.0, -0.05, 1.60, -2, 62], wide: [0.50, 1.80, 4.0, 0, 1.55, -2, 46] }, sec: 4 };
        Object.assign(this.SHOTS, {
            hedge: { up: [x + 0.45, 1.72, HEDGE - 1.10, x + 0.10, 1.20, z, 56], wide: [x + 0.70, 1.72, HEDGE - 1.10, x - 0.10, 1.24, z, 44], about: ["L"] },
            scared: { up: [2, 3, HEDGE - 0.9, -8.8, DOWN + 0.4, HEDGE - 45.6, 14], wide: [2, 3, HEDGE - 0.9, -10.6, DOWN + 0.4, HEDGE - 45.6, 9] },
            // over her shoulder and down: this is where the gray car is
            city: { up: [x + 0.32, 4.8, z + 1.40, x + 0.32, 0.8, z - 2.30, 62], wide: [x + 0.62, 4.8, z + 1.40, x + 0.62, 0.8, z - 2.30, 50], to: { up: [x + 0.32, 4.7, z + 1.20, x + 0.32, 0.7, z - 2.50, 57], wide: [x + 0.62, 4.7, z + 1.20, x + 0.62, 0.7, z - 2.50, 46] }, sec: 5 },
            far: { up: [0, 1.5, HEDGE - 0.9, 0, DOWN + 0.6, HEDGE - 45.6, 13], wide: [0, 1.5, HEDGE - 0.9, 0, DOWN + 0.6, HEDGE - 45.6, 8.5], to: { up: [0, 1.5, HEDGE - 0.9, 0, DOWN + 0.6, HEDGE - 45.6, 9], wide: [0, 1.5, HEDGE - 0.9, 0, DOWN + 0.6, HEDGE - 45.6, 5.5] }, sec: 2.4 },
            seat: { about: ["PZ"], up: () => { const n = this.far.near(false); return [...n.at.toArray(), ...n.to.toArray(), n.fov]; }, wide: () => { const n = this.far.near(true); return [...n.at.toArray(), ...n.to.toArray(), n.fov]; } },
            pair: { up: [x - 0.26, 1.66, HEDGE - 1.35, x - 0.30, 1.26, z, 61], wide: [x - 0.10, 1.60, HEDGE - 1.45, x - 0.46, 1.18, z, 44], about: ["L", "P"] },
        });
    }
    here(p, a, b, c) { return p.f.obj.localToWorld(new V3(a, b, c)); }
    async plays() {
        const { L, P, C, ride: R } = this, from = this.o.from || Q.get("from") || ""; const head = () => this.here(L, 0, 1.5, 0);
        if (!from) { R.lights(true); L.put(0.02, 4.10, PI); L.stop(); await R.starts({ p: L.f }, T.starts); await this.wait(T.up); R.arrives(); this.M.play("ding", { vol: 0.3 }); R.lights(false); L.f.look(new V3(0, 2.6, -6)); await this.wait(0.5); C.first(head(), [0.8, 0.6]); const d = R.doors(1); await this.wait(0.5); L.f.feel("awe"); this.cut("sky"); await d; await this.wait(0.6); C.all(head(), 1.1); this.turned = true; this.raise(); await this.wait(1.0); L.f.feel({ smile: 0.6, glad: 0.4, browL: 0.4, browR: 0.4 }); await L.go([[0, 2.3]], 1.1, PI); this.lands = true; } else { L.put(0, 2.2, PI); R.shown = false; C.first(head(), [0.8, 0.6]); C.all(head(), 0.1); this.turned = true; this.raise(); this.lands = true; }
        if (from === "hedge" || from === "down") { L.put(...SHE, PI); this.drink(0); this.drink(1); } else await this.walks();
        // at the hedge. There's a pen in her pocket
        this.free = false; await L.go([SHE], 1.0, PI); L.f.look(null); if (!this.has) { this.drink(0); this.drink(1); } this.party = 0.35; this.spread(0, 90); if (from !== "down") { this.cut("hedge"); L.f.feel({ smile: 0.45, glad: 0.2, browL: 0.5, browR: 0.25 }); await this.wait(0.8); this.penIn = 1; this.M.play("sleeve", { vol: 0.25 }); await this.Z.over(0.5, k => { this.up = 0.35 * soft(k); }); L.f.look(this.here(L, -0.46, 1.34, 0.62)); L.f.feel(CURIOUS); await this.wait(0.9); await this.hand(() => this.here(L, -0.30, 0.86, 0.26), T.pen); L.f.look(new V3(-10, DOWN, HEDGE - 45)); L.f.feel({ smile: 0.35, smirk: 0.4, browL: 0.5, browR: 0.1 }); await this.Z.over(0.45, k => { this.up = lerp(0.35, 1, soft(k)); }); await this.wait(0.25); this.cut("scared"); await this.wait(0.55); this.far.starts(); tone(210, 0.10, "square", 0.03, 180); noise(0.06, 0.10, 900); rumble(0.3, 0.2, 60); await this.wait(1.35); this.far.beam.visible = false; this.cut("hedge"); L.f.feel("surprised"); L.f.look(null); await this.Z.over(0.22, k => { this.up = 1 - k; }); this.penIn = 0; this.pen.visible = false; await this.wait(0.5); L.f.look(this.here(L, 0.9, 1.4, -0.3)); await this.wait(0.55); L.f.look(this.here(L, -0.9, 1.4, -0.3)); L.f.feel({ smile: 0.2, press: 0.3, browL: 0.7, browR: 0.7, wide: 0.2 }); await this.wait(0.7); }
        // and down there
        L.f.look(null); L.f.feel("calm"); this.far.star.visible = true; this.spread(0, 90); this.cut("city"); this.party = 0.18; await this.wait(1.3); await this.hand(() => this.far.g.localToWorld(new V3(0, 0, this.far.Z - 9)), T.look); this.far.star.visible = false; this.party = 0.06; this.far.from("unwrap"); this.cut("far"); await this.wait(T.far); this.far.car.glazed(false); this.cut("seat"); await this.when(() => this.far.E.t > this.far.E.at.up + 1.3, T.near + 4); await this.wait(0.7);
        // somebody has come to stand beside her
        this.far.car.glazed(true); P.put(...PEG, PI); const sp = new V3(0, -13, HEDGE - 45.6);          // (a good way over it: with lids that low anybody looks cross)
         P.f.look(sp); L.f.look(sp); this.pegs = 2; C.push = this.pushes(); C.update(0.02); this.spread(0, 90); this.cut("pair"); L.f.feel({ smile: 0.2, glad: 0.1, browL: 0.35, browR: 0.35 }); await this.wait(1.0); await this.say("wheresleep"); await this.wait(1.6); P.f.look(L.f.B.head); L.f.look(this.plates[1].position); this.held = true; await this.hand(() => this.plates[1].position.clone().setY(this.plates[1].position.y + 0.16), T.plate); await this.Z.over(0.5, k => { this.takes = soft(k); }); this.M.play("pat", { vol: 0.3 }); L.f.look(P.f.B.head); await this.wait(0.2); await this.say("takeherapiece"); await this.wait(0.5); L.f.look(this.plates[1].position); await this.wait(0.9); L.f.look(sp); L.f.feel("smile"); await this.wait(1.5);
        await this.Z.over(0.9, k => dark(k)); this.done = true; if (this.o.then) this.o.then(this);
    }
    /** where nobody is to stand: round her, before her, between her and the lens, round Peg */
    pushes() { const L = this.L; const cam = this.c, back = this.shot === "follow" || this.shot === "city", way = back ? [0.25, 0.5, 0.75, 1, 1.2].map(k => ({ x: lerp(L.x, cam.x, k), z: lerp(L.z, cam.z, k), r: 0.42 + 0.35 * k })) : []; return this.lands ? [{ x: L.x, z: L.z, r: 0.42 }, ...way, ...(L.v > 0.2 ? [{ x: L.x + Math.sin(L.h) * 0.75, z: L.z + Math.cos(L.h) * 0.75, r: 0.55 }] : []), ...(this.F && this.F.to_ ? [0.35, 0.55, 0.75].map(k => ({ x: lerp(cam.x, this.F.to_[0], k), z: lerp(cam.z, this.F.to_[1], k), r: 0.34 })) : []), ...(this.P.z < 0 && this.pegs ? [{ x: this.P.x, z: this.P.z, r: 0.35 }, { x: (L.x + this.P.x) / 2, z: L.z + 0.05, r: 0.45 }] : [])] : []; }
    /** Whoever steps aside for her doesn't step into anybody else (n: so many times at once, behind a cut) */
    spread(dt, n = 1) { const L = this.L, l = this.C.people.filter(p => !p.seat && Math.hypot(p.x - L.x, p.z - L.z) < 4.2), m = n > 1 ? 0.5 : Math.min(0.5, dt * 6), a = this.C.area, out = p => { for (const o of this.C.push) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz) || 0.01, w = o.r + 0.24; if (d < w) { const k = (w - d) / d * Math.min(1, 2 * m); p.x = cl(p.x + dx * k, a[0], a[1]); p.z = cl(p.z + dz * k, a[2], a[3]); } } }; while (n-- > 0) { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const p = l[i], q = l[j], dx = q.x - p.x || 0.01 * (i % 3 - 1), dz = q.z - p.z || 0.01, d = Math.hypot(dx, dz), w = 0.50; if (d >= w) continue; const k = (w - d) / d * 0.5 * m; p.x = cl(p.x - dx * k, a[0], a[1]); p.z = cl(p.z - dz * k, a[2], a[3]); q.x = cl(q.x + dx * k, a[0], a[1]); q.z = cl(q.z + dz * k, a[2], a[3]); } l.forEach(out); } }
    raise() { this.C.set("all", { gape: p => 0.08 + 0.12 * p.mind, armR: p => (p.mind > 0.80 ? 2.55 : p.mind > 0.55 ? 0.75 : 0), armL: 0, lean: 0 }); }
    async walks() {
        const L = this.L, end = () => L.z < HEDGE + 2.0; this.bounds.z0 = SHE[1]; this.free = true; this.follow({ yaw: PI, over: 0.9, d: 3.0, h: 2.05, fov: [58, 46] }); const t0 = this.t; await this.when(() => { if (end()) return true; if ((this.idle > T.idle || this.t - t0 > T.most) && !L.way.length) { this.free = false; const w = [[0.15, -1.5], [-0.05, -4.2], [0.05, -6.8], [0, -9.5], [0.1, HEDGE + 1.9]].filter(q => q[1] < L.z - 0.3); this.carried = true; L.go(w, 1.25); } return false; }, T.most + 25);
    }
    drink(i) { const g = this.glasses; if (i) g[0].visible = false; g[i].visible = true; this.has = g[i]; tone(1900 + 500 * i, 0.22, "sine", 0.05); tone(2900 + 400 * i, 0.16, "sine", 0.025, 0, 0.03); this.sip = this.t; if (!this.L.f.hush) this.L.f.feel({ smile: 0.6, glad: 0.35 }); }
    every(dt) {
        const { L, C, ride: R } = this; if (typeof L.to === "number" && L.to !== this.to0) { this.to0 = L.to; L.turn = L.to; } if (this.lands && L.z < 2.2) { if (R.shown && L.z < -2.5) { R.shown = false; R.cab.open(0); } } R.tick(dt);
        if (this.turned && C.seen) C.here(this.here(L, 0, 1.45, 0)) && (C.seen.p = C.here(this.here(L, 0, 1.45, 0))); C.push = this.pushes(); C.update(dt); this.spread(dt);
        if (this.lands && !this.has && L.z < -2.6) this.drink(0); if (this.has === this.glasses[0] && L.z < -6.2) this.drink(1);
        // her left hand has the glass, the right one a pen; and after a while a plate
        L.hand = L.hand2 = null; if (this.has) { const g = this.has, q = this.here(L, 0.155, this.party != null ? 1.12 : 1.04, 0.285); g.position.copy(q); g.rotation.y = L.h; if (!this.takes) L.hand2 = { x: q.x + Math.cos(L.h) * 0.045, y: q.y + 0.04, z: q.z - Math.sin(L.h) * 0.045, w: 1, left: true, g: 0.55 }; else { L.hand2 = { x: q.x + Math.cos(L.h) * 0.045, y: q.y + 0.04, z: q.z - Math.sin(L.h) * 0.045, w: 1, left: true, g: 0.55 }; } }
        if (this.penIn) { const u = this.up || 0, q = this.here(L, lerp(-0.26, -0.20, u), lerp(0.92, 1.30, u), lerp(0.16, 0.34, u)); this.pen.visible = u > 0.2; this.pen.position.copy(q); this.pen.rotation.set(-0.15, L.h, 0.45); L.hand = { x: q.x, y: q.y - 0.03, z: q.z, w: 1, left: false, g: 0.6 }; }
        const P = this.P; if (this.pegs) { const [a, b] = this.plates, k = this.takes || 0; a.visible = b.visible = true; a.position.copy(this.here(P, 0.15, 0.93, 0.25)); const from = this.here(P, -0.20, 0.93 + (this.held ? 0.13 : 0), 0.27), to = this.here(L, -0.075, 1.07, 0.31); b.position.lerpVectors(from, to, k); P.hand2 = { ...a.position.clone(), x: a.position.x, y: a.position.y, z: a.position.z, w: 1, left: true, g: 0.4 }; P.hand = k < 0.7 ? { x: b.position.x, y: b.position.y, z: b.position.z, w: 1 - k, left: false, g: 0.4 } : null; if (k > 0) L.hand = { x: b.position.x - 0.05 * Math.cos(L.h), y: b.position.y, z: b.position.z + 0.05 * Math.sin(L.h), w: cl(k * 1.6), left: false, g: 0.4 }; }
        this.fein.update(dt); this.kam.update(dt, {}); this.six.update(dt, {}); if (this.free || this.carried) { const o = [[this.six, SIX], [this.fein.obj, FEIN], [this.kam, CHAIR]].map(([f, q]) => ({ q, d: Math.hypot(L.x - q[0], L.z - q[1]), a: q[1] < L.z - 0.2 })).filter(o => o.a && o.d < 3).sort((a, b) => a.d - b.d)[0]; if (o !== this.eyes_ && (!o || !this.eyes_ || o.q !== this.eyes_.q)) L.f.look(o ? new V3(o.q[0], 1.1, o.q[1]) : null); this.eyes_ = o; }
        // upright the picture is narrow: it comes round a little, to the table and then to the chair, while she passes them
        if (this.F) { const z = L.z, o = isWide() ? 0 : z < -0.9 && z > -4.3 ? 1 : z < -4.9 && z > -7.9 ? 2 : 0; this.F.to_ = o ? (o === 1 ? CAKE : CHAIR) : null; this.F.by = (this.F.by || 0) + ([0, -0.42, 0.38][o] - (this.F.by || 0)) * tau(dt, 1.8); }
        this.far.update(dt); const M = this.M, h = R.hum; M.to("motor", 0.30 * h, { rate: 0.72 + 0.28 * h, hz: 700, tc: 0.2 }); M.to("night-out", this.lands ? 0.4 : 0, { tc: 0.8 }); this.murmurs(dt); M.tick();
    }
    /** (in gray: two hundred people are a soft noise that goes away behind her) */
    murmurs(dt) { const v = this.lands ? (this.party ?? cl(1 - (2 - this.L.z) / 24, 0.45, 1)) : 0; this.pv = lerp(this.pv || 0, v, tau(dt, 1.5)); if (this.pv > 0.02 && (this.mn = (this.mn || 0) - dt) < 0) { this.mn = 0.16 + 0.12 * Math.random(); noise(0.16, 0.035 * this.pv, 500 + 700 * Math.random()); if (Math.random() < 0.2) tone(300 + 260 * Math.random(), 0.12, "triangle", 0.012 * this.pv, 260); } }
    away() { dark(0); this.unhand(); this.M.stop(0.5); X.free("hometerrace"); this.far.dispose(); this.C.dispose(); this.room.dispose(); }
}
void isWide;
