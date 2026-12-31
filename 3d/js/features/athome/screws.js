// features/athome/screws.js — 4.6 FOUR SCREWS (season 2, chapter 4; docs/next/home/platz.md): storymode.html?storymode=1&athome=screws (&drive=street: the other way to see the car go round). First light, the sign from chapter 1, and two heads tilted the same way.
// Platz feels in one pocket after another; the screwdriver. She holds the ladder. ✋ One. Two. Three. Four. The sign goes where the others are. ✋ her hand. And then she drives round the block and parks in the same spot.
// Nobody has to be quick, and nobody can be stuck: every ✋ has its own end (T), whatever the thumb does meanwhile. Whoever never touches the first screw sees Platz do three of them, and the last one's Lulu's all the same.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { ensureModels } from "../../models.js";
import { rumble } from "../../input.js";
import { Kit } from "../decor/props.js";
import * as PP from "../fivemin/people.js";
import * as X from "../fivemin/sound.js";
import { platz, readyPlatz, settle } from "../fivemin/platz.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { platzDoes, THINGS } from "../fivemin/platzacts.js";
import { RUNG, LEAN, WIDE } from "../fivemin/homethings.js";
import { Scene, V3, PI, cl, lerp, soft, tau } from "./walkin.js";
import { Front, pic } from "./front.js";
import { Evening, blue } from "./outside.js";
import { Sign, POST, FOOT, PLATE } from "./sign.js";
import { dark } from "./closes.js";
import { tone, noise } from "./sound.js";
X.NEEDS.homescrews = ["engine-idle", "tires-dry", "engine-off", "brake-soft", "door-opens", "light-clunk", "sleeve"];
export const need = () => Promise.all([PP.ready("lulu", "signman"), ensureModels(["lulu"]), readyPlatz("all"), readyCar(), X.load("homescrews")]);
export const open = async (o = {}) => { await need(); return new Screws(o); };
/** Seconds: ✋ the first screw, at most (then Platz does it) · each of the others · ✋ her hand · the trunk, so long that one can count · once round the block */
export const T = { first: 8, next: 6, shake: 5, trunk: 3.6, round: 13 };
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), RY = RUNG * Math.cos(LEAN), RZ = RUNG * Math.sin(LEAN), AT = 3, Y = new V3(0, 1, 0), F = new V3(0, 0.12, 0.99).normalize(), LONG = 0.196;
/** first light: gray above, and a warm line over the roofs */
const dawn = () => pic(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#6E86AE"); g.addColorStop(0.45, "#A9B4C6"); g.addColorStop(0.70, "#E8CDB4"); g.addColorStop(1, "#F2B98C"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
/** the signs in the trunk lie like a hand of cards: number i, from the left (in the car's own metres). The new one is the last on the right */
const LIES = 0.86, fan = (i, up = 0) => { const a = (i - 3.9) * 0.140, R = 0.52, u = R * (Math.cos(a) - 1), n = 0.010 * i + up; return { a, at: new V3(0.05 - R * Math.sin(a), 0.60 + u * Math.cos(LIES) + n * Math.sin(LIES), -1.17 + u * Math.sin(LIES) - n * Math.cos(LIES)) }; };
/** the four, from the plate's middle, in the order they come out: after the third it hangs by the last one */
const FOUR = [[0.17, 0.27], [-0.17, -0.27], [0.17, -0.27], [-0.17, 0.27]], HANGS = -Math.atan2(0.17, 0.27);
/** where her car stands, and once round the block: always to the right */
const SPOT = [6.0, 10.3], ROAD = -0.19, WAY = [[6, 10.3], [7.2, 10.45], [9.6, 11.6], [12.5, 12.9], [17, 13.2], [24, 13.2], [28.4, 14.6], [29.4, 17.2], [28.0, 20.0], [24, 21.0], [12, 21.0], [0, 21.0], [-13, 21.0], [-17.6, 20.0], [-19.2, 17.2], [-17.8, 14.4], [-13, 13.2], [-5, 13.1], [0.4, 12.6], [3.4, 11.3], [5.0, 10.5], [6.0, 10.3]];

export class Screws extends Scene {
    constructor(o) {
        super(o); const s = this.street = makeSet({ light: "night", shadows: gfx.T.shadows }), own = this.own = x => { s.own(x); return x; }; s.camera.far = 400; blue(s, 1.5); s.hemi.color.set("#C9D3E6"); s.hemi.groundColor.set("#9A8C86"); s.hemi.intensity = 1.9; s.sun.color.set("#FFD0A0"); s.sun.position.set(16, 9, 14); s.sun.target.position.set(2, 0, 6.5); s.sun.target.updateMatrixWorld(); s.sun.intensity = 2.1; Object.assign(s.sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 1, far: 45 }); s.sun.shadow.camera.updateProjectionMatrix();
        const fr = this.front = new Front(own, s, { low: gfx.tier === "low" }), E = this.evening = new Evening(fr); fr.opens(0); E.paint(0.12); E.far.visible = false; fr.glass.color.set("#6F86A4"); s.scene.background = own(dawn()); this.free1(fr); this.beyond(); Sign.prototype.post.call(this); this.askew = 0; this.plate.rotation.z = 0; this.screws(); this.M = X.mouth();
        this.lad = PP.ladder(); this.lad.position.set(FOOT[0], 0, FOOT[1]); this.lad.visible = false; /* (till she puts it up it's on the car) */ s.scene.add(this.lad); const L = this.L = this.person("lulu", PP.lulu({}), s); L.f.wear({ bag: false, shades: false }); L.steps = () => noise(0.05, 0.06, 420);
        // (her hands do what platzacts.js says; for everything else here she's one of the people of the scene)
        const pf = platz(), D = this.D = platzDoes(pf), up = pf.update.bind(pf); let deep = false; pf.update = (dt, w) => { if (deep) return up(dt, w); deep = true; D.update(dt * (this.slow ?? 1), w); deep = false; }; const P = this.P = this.person("platz", pf, s); P.steps = () => noise(0.05, 0.05, 520); D.on = (w, i) => this.hears(w, i);
        const c = this.car = platzCar(); this.things = settle(c); this.pile(c); c.sky({ top: "#8FA3BE", low: "#E8C9A8", ground: "#4b4a4c", gloss: 0.9 }); c.obj.position.set(SPOT[0], ROAD, SPOT[1]); c.obj.rotation.y = PI / 2; s.scene.add(c.obj); this.curve = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => new V3(x, 0, z)), false, "centripetal"); this.len = this.curve.getLength();
        for (const p of this.folk) p.f.obj.traverse(q => { if (q.isMesh) q.castShadow = true; }); this.poses(); L.put(1.36, 5.9, 0); P.put(2.12, 5.9, 0); L.pose("tilt", 0); this.shots(); this.taps(); this.use(s, null); this.go(() => this.plays());
    }
    /** her spot, where one of the neighbors stands otherwise, and a little air before it */
    free1(fr) { const c = fr.cars, m = new THREE.Matrix4(), p = new V3(); for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, m); p.setFromMatrixPosition(m); if (Math.abs(p.x - 5.1) < 0.8) { m.scale(new V3(0, 0, 0)); c.setMatrixAt(i, m); } else if (p.x > 9 && p.x < 12) { m.setPosition(p.x + 1.3, p.y, p.z); c.setMatrixAt(i, m); } } c.instanceMatrix.needsUpdate = true; }
    /** across the street: the mall's trees, the other row of cars, houses. In gray */
    beyond() { const k = new Kit(), C = ["#8E7466", "#A08570", "#7C6A64", "#9A7B66"]; for (let i = 0; i < 9; i++) { const x = -44 + i * 11, h = 14 + (i * 7 % 5) * 2.4; k.box(10.6, h, 6, C[i % 4], x, h / 2, 48); for (let y = 2.6; y < h - 1.5; y += 3) for (let j = -1; j < 2; j++) k.box(1.3, 1.5, 0.1, (i * 3 + j + (y | 0)) % 5 ? "#6E7F96" : "#F2C27A", x + j * 3.1, y, 44.95, (i * 3 + j + (y | 0)) % 5 ? {} : { m: "glow" }); } for (let i = 0; i < 9; i++) { const x = -38 + i * 9.4; k.cyl(0.14, 0.22, 3.4, "#6A4B38", x, 1.7, 27); k.ball(1.9, "#86894A", x, 4.6, 27, {}, 9); k.ball(1.3, "#94923E", x + 1.2, 4.0, 26.6, {}, 9); } const g = k.build("Over", { shadow: false }); g.traverse(o => o.geometry && this.own(o.geometry)); this.street.add(g); }
    /** All of them, each a different one: one can count them */
    pile(c) {
        this.things.signs.visible = false; const T = [["NO", "PARKING"], ["NO", "STANDING"], ["NO", "TURNS"], ["NOT", "HERE"], ["NO", "BIKES"], ["ONE", "HOUR"], ["NO", "HORNS"], ["NO", "BALL"]], g = this.own(new THREE.BoxGeometry(0.26, 0.34, 0.007)), side = this.own(new THREE.MeshStandardMaterial({ color: "#B9BDC2", roughness: 0.5 }));
        this.signs = T.map(([a, b], i) => { const t = this.own(pic(192, 256, (x, w, h) => { x.fillStyle = "#F7F5EE"; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = ["#C4242B", "#1F6B45", "#C4242B", "#24519A"][i % 4]; x.lineWidth = 9; x.strokeRect(12, 12, w - 24, h - 24); x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 62px 'Arial Narrow', Arial, sans-serif"; x.fillText(a, w / 2, 50); x.font = "700 44px 'Arial Narrow', Arial, sans-serif"; x.save(); x.translate(w / 2, 150); x.scale(Math.min(1, 150 / x.measureText(b).width), 1); x.fillText(b, 0, 0); x.restore(); })), m = new THREE.Mesh(g, [side, side, side, side, side, this.own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }))]); m.castShadow = true; const q = fan(i); m.position.copy(q.at).sub(c.B.body.position); m.rotation.set(LIES, 0, q.a); c.B.body.add(m); return m; });
    }
    screws() { const k = new Kit(); k.cyl(0.020, 0.020, 0.012, "#7B8087", 0, 0, 0, { rx: PI / 2, m: "shiny" }, 12); k.box(0.030, 0.005, 0.004, "#3E4247", 0, 0, -0.007); const g = k.build("Screw"); g.traverse(o => o.geometry && this.own(o.geometry)); this.four = FOUR.map(([x, y]) => { const m = g.clone(true); m.position.set(x, y, -0.012); this.plate.add(m); return m; }); this.out = 0; this.swing = { a: 0, v: 0, to: 0 }; }
    poses() {
        const D = this.L.f.def.poses, both = f => ({ L: f(1), R: f(-1) }); D.tilt = { ...D.stand, head: [-0.12, 0, 0.21] }; D.rung = { ...D.stand, stiff: true, hips: [0, 0, 0], fL: [0.07, 0, 0, 0.06, 0], fR: [-0.07, 0, 0, -0.06, 0] };
        D.holds4 = { ...D.stand, stiff: true, spine: [-0.03, 0, 0], ...both(g => ({ h: [g * 0.235, 1.02, 0.235], e: [g, -0.8, -0.3], f: [-0.15 * g, 0.35, 0.9], p: [-0.95 * g, 0, -0.1], g: 0.7, th: 0.6 })) };
        const P = this.P.f.def.poses, st = P.stand; P.pocket1 = { ...st, stiff: true, head: [0.16, -0.10, 0], R: { h: [-0.150, 0.800, 0.150], e: [-1, -0.2, -0.6], f: [0.15, -0.85, 0.2], p: [0.9, 0, -0.2], g: 0.4, th: 0.5 } }; P.pocket2 = { ...st, stiff: true, head: [0.16, 0.10, 0], L: { h: [0.150, 0.800, 0.150], e: [1, -0.2, -0.6], f: [-0.15, -0.85, 0.2], p: [-0.9, 0, -0.2], g: 0.4, th: 0.5 } };
        P.finds1 = { ...st, stiff: true, head: [0.12, -0.12, 0.03], R: { h: [-0.120, 1.030, 0.300], e: [-1, -0.8, -0.2], f: [0.35, 0.30, 0.85], p: [0.4, 0.75, -0.4], g: 0.35, ix: 0.3, th: 0.5 } }; P.finds2 = { ...st, stiff: true, head: [0.12, 0.12, -0.03], L: { h: [0.120, 1.030, 0.300], e: [1, -0.8, -0.2], f: [-0.35, 0.30, 0.85], p: [-0.4, 0.75, -0.4], g: 0.35, ix: 0.3, th: 0.5 } };
        // what's in a commissioner's pockets
        const k = (n, f) => { const q = new Kit(); f(q); const g = q.build(n); g.traverse(o => o.geometry && this.own(o.geometry)); return g; };
        this.pocket = [k("Tape", q => { q.cyl(0.034, 0.034, 0.026, "#D9B23A", 0, 0.03, 0.02, { rx: PI / 2 }, 16); q.box(0.012, 0.004, 0.05, "#F4F0E2", 0.03, 0.002, 0.03); }), k("Whistle", q => { q.cyl(0.017, 0.017, 0.022, "#C9CED4", 0, 0.03, 0.02, { rx: PI / 2, m: "shiny" }, 14); q.box(0.040, 0.013, 0.018, "#C9CED4", 0.026, 0.041, 0.02, { m: "shiny" }); }), k("Ruler2", q => { q.box(0.030, 0.190, 0.004, "#E3C27A", 0, 0.10, 0.02); for (let i = 0; i < 12; i++) q.box(i % 3 ? 0.007 : 0.013, 0.0016, 0.0050, "#4A3A28", 0.010, 0.02 + i * 0.0142, 0.02); })];
    }
    shots() {
        const [px, py, pz] = PLATE, r = 1.03, face = () => this.L; this.SHOTS = {
            tilt: { up: [1.72, 1.50, 2.75, 1.74, 1.62, 7.9, 46], wide: [1.74, 1.50, 3.2, 1.74, 1.74, 7.9, 34], to: { up: [1.72, 1.50, 3.05, 1.74, 1.64, 7.9, 46], wide: [1.74, 1.50, 3.5, 1.74, 1.76, 7.9, 34] }, sec: 6 },
            two: { up: [1.74, 1.42, 8.65, 1.74, 1.28, 5.9, 56], wide: [1.10, 1.45, 8.55, 1.78, 1.40, 5.9, 38], about: ["L", "P"] },
            pockets: { up: [1.30, 1.42, 7.35, 2.26, 1.10, 5.9, 50], wide: [1.10, 1.42, 7.35, 2.10, 1.20, 5.9, 38], about: ["P"] },
            works: { up: [px - 0.38, py + 0.10, pz - 1.42, px + 0.12, py - 0.10, pz, 58], wide: [px - 0.64, py + 0.10, pz - 1.34, px + 0.12, py - 0.02, pz, 44] },
            below: { up: [1.25, 1.02, 5.25, 2.30, 1.62, 7.4, 60], wide: [0.55, 1.00, 5.05, 2.10, 1.62, 7.4, 44] },
            arms: { up: [px + 2.15, py + 0.22, 7.95, px + 0.02, py - 0.10, 7.22, 52], wide: [px + 1.95, py + 0.20, 7.85, px + 0.05, py + 0.02, 7.10, 40], about: ["L"] },
            trunk: { up: [3.62, 1.84, 9.24, 4.66, 0.42, 10.33, 44], wide: [3.20, 1.66, 9.42, 4.60, 0.50, 10.30, 36] },
            shake: { up: [3.70, 1.36, 8.62, 3.73, 1.14, 6.6, 50], wide: [3.10, 1.36, 8.45, 3.80, 1.22, 6.6, 38], about: ["L", "P"] },
            face: { up: [3.72, 1.52, 8.62, 3.44, 1.34, 6.6, 42], wide: [4.15, 1.46, 8.55, 3.60, 1.42, 6.6, 34], about: ["L"], r },
            street: { up: [2.72, 1.72, 4.65, 5.6, 0.95, 13, 58], wide: [2.55, 1.72, 4.60, 6.2, 1.05, 14, 44] },
            there: { up: [4.55, 1.70, 4.60, 5.15, 0.78, 10.3, 58], wide: [2.45, 1.70, 4.55, 5.5, 0.95, 10.3, 42] },
        }; void face;
    }
    /** a finger right on the plate counts, too: touched or drawn round a screw */
    taps() { const el = document.getElementById("scene"), v = new V3(), near = e => { if (!this.asks || !this.screw) return; const r = el.getBoundingClientRect(); this.screw.getWorldPosition(v).project(this.set.camera); if (Math.hypot((v.x + 1) / 2 * r.width - (e.clientX - r.left), (1 - v.y) / 2 * r.height - (e.clientY - r.top)) < Math.max(70, r.height * 0.14)) this.asks.hit = true; }; el.addEventListener("pointerdown", near); this.untap = () => el.removeEventListener("pointerdown", near); }
    hears(w, i) { const p = (n, vol, o) => this.M.play(n, { vol, ...o }); if (w === "screw") this.turns(i); if (w === "lays") { noise(0.06, 0.28, 2600); tone(620, 0.25, "triangle", 0.10, 380); tone(930, 0.18, "triangle", 0.05, 700); } if (w === "shake") p("sleeve", 0.3); }
    turns(i) { if (i === 1) { tone(1350, 0.30, "sawtooth", 0.022, 1750); tone(1500, 0.22, "sawtooth", 0.016, 1200, 0.32); } else { noise(0.03, 0.10, 3000); noise(0.03, 0.10, 3000, 0.30); } rumble(0.25, 0.2, 70); }
    // ── one screw. She turns it out, and it's in her palm
    async turn(i, secs = 1.0) { const s = this.four[i]; this.driving = { i, w: 0, r: 0 }; const d = this.driving; await this.Z.over(0.22, k => { d.w = soft(k); }); this.turns(i); await this.Z.over(secs, k => { const u = k * 2, n = Math.floor(u); d.r = (n + soft((u - n) * 1.4)) * PI / 2; s.position.z = -0.012 - 0.030 * k; s.rotation.z = d.r; }); this.gone(i); await this.Z.over(0.25, k => { d.w = 1 - 0.5 * soft(k); }); }
    gone(i) { this.four[i].visible = false; this.out = i + 1; tone(2300, 0.07, "triangle", 0.06, 2000); tone(1900, 0.06, "triangle", 0.04, 1700, 0.09); const w = this.swing; if (i === 0) w.v = 0.25; if (i === 1) { w.to = -0.07; w.v = -0.5; } if (i === 2) { w.to = HANGS; w.v = -1.2; noise(0.05, 0.2, 1500); tone(480, 0.4, "triangle", 0.06, 420); rumble(0.4, 0.3, 90); } }
    ladder(p, on) { const L = p; if (on) { L.put(FOOT[0], FOOT[1] + AT * RZ - 0.055, 0, AT * RY + 0.012); L.on = true; } else L.on = false; }
    async plays() {
        const { L, P, D } = this, eye = new V3(...PLATE), side = [new V3(FOOT[0] + 0.19, 1.16, FOOT[1] + 0.06 + 1.16 * Math.tan(LEAN)), new V3(FOOT[0] + 0.19, 0.86, FOOT[1] + 0.06 + 0.86 * Math.tan(LEAN))]; this.sideAt = side;
        // two heads, the same way
        this.cut("tilt"); L.f.look(eye); D.does("tilts", { look: eye }); await this.wait(2.0); this.cut("two"); L.f.feel("doubt"); await this.wait(0.5); await this.say("whatfor3"); await this.wait(0.7);
        // one pocket after another
        L.put(1.18, 5.9, 0); P.put(2.30, 5.9, 0); this.cut("pockets"); L.pose("stand", 0.4); L.turn = PI / 2; L.f.look(P.f.B.head); P.turn = -PI / 2 + 0.55; D.free(); for (const [i, n] of [[0, 1], [1, 2], [2, 1]]) { const f = P.f, g = this.pocket[i], a = n === 1 ? "R" : "L"; f.look(null); f.pose("pocket" + n, 0.28); await this.wait(0.42); f.socket("prop" + a).add(g); f.pose("finds" + n, 0.25); this.M.play("sleeve", { vol: 0.25 }); await this.wait(0.62); f.pose("pocket" + n, 0.22); await this.wait(0.24); g.removeFromParent(); }
        P.turn = -PI / 2; const mid = new V3(1.80, 1.02, 5.98); void D.does("offers", { what: "driver", to: mid, look: L.f.B.head }); P.f.feel("content"); L.f.look(mid); await this.wait(0.9); await this.Z.over(0.4, k => { L.hand = { x: mid.x - 0.02, y: mid.y, z: mid.z, w: soft(k), g: 0.6, left: false }; }); const drv = this.driver = D.gives(this.street.scene); D.free(); await this.wait(0.25); L.hand = null; drv.visible = false;
        // up she goes. The other one holds the ladder
        this.ladder(L, true); L.pose("rung", 0); L.f.feel("calm"); L.f.look(eye); P.put(FOOT[0] + 0.62, FOOT[1] + 0.22, -PI / 2); D.does("ladder", { at: side, look: L.f.B.head }); this.lad.visible = true; drv.visible = true; this.driving = { i: 0, w: 0.5, r: 0 }; this.cut("works"); await this.wait(0.7);
        let i = 0; if (!(await this.asks4(0, T.first))) { await this.platzDoesIt(); i = 3; } else { await this.turn(0); i = 1; }
        for (; i < 4; i++) { if (i === 2) { this.cut("below"); P.f.feel("aim"); await this.wait(1.2); this.cut("works"); } await this.asks4(i, T.next); await this.turn(i, i === 3 ? 0.7 : 1.0); }
        // it's off
        this.driving = null; drv.visible = false; L.pose("holds4", 0.3); this.arms = 0; await this.Z.over(0.45, k => { this.arms = soft(k); }); noise(0.04, 0.12, 900); this.cut("arms"); L.f.look(P.f.B.head); L.f.feel({ smile: 0.55, glad: 0.35, browL: 0.3, browR: 0.3 }); await this.wait(1.5);
        // to the others
        const c = this.car; this.arms = null; this.ladder(L, false); L.put(3.2, 7.4, PI / 2 - 0.35); L.pose("stand", 0); this.lad.visible = false; D.free(); P.put(3.74, SPOT[1], PI / 2, ROAD); c.trunk(1).update(0); const pl = this.plate, last = fan(8, 0.02), on = c.obj.localToWorld(last.at); pl.position.set(4.05, 0.82, SPOT[1]); pl.rotation.set(0, -PI / 2, 0); pl.scale.setScalar(0.62); pl.rotation.set(0, PI / 2, 0); D.does("takesoff", { sign: pl, wide: 0.30 }); D.stop(); L.f.look(on); this.cut("trunk"); await this.wait(0.8); await D.does("lays", { on, into: c.B.body, wide: 0.30, turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(LIES, 0, last.a)) }); await this.wait(T.trunk - 1.4); c.to("trunk", 0, 0.45); await this.wait(0.45); noise(0.09, 0.3, 320); rumble(0.4, 0.4, 90); await this.wait(0.35);
        // good morning
        L.put(3.40, 6.6, PI / 2); P.put(4.06, 6.6, -PI / 2); L.f.look(P.f.B.head); L.f.feel("smile"); this.cut("shake"); const done = D.does("shake", { lulu: L.f }); this.shaking = true; await this.wait(0.60); this.slow = 0; const w8 = this.hand(() => new V3(3.80, 1.02, 6.62), T.shake); await w8; await this.Z.over(0.3, k => { this.gives = soft(k); }); this.slow = 1; await this.wait(0.5); const said = this.say("goodmorning4"); await done; this.shaking = false; L.hand = null; await said; await this.wait(0.3);
        await this.round();
        await this.Z.over(1.0, k => dark(k)); this.done = true; if (this.o.then) this.o.then(this);
    }
    asks4(i, most) { this.screw = this.four[i]; return this.hand(() => { const p = this.four[i].getWorldPosition(new V3()); p.y += 0.02; return p; }, most); }
    /** Nobody has touched it: they change places */
    async platzDoesIt() {
        const { L, P, D } = this; this.driving = null; this.driver.removeFromParent(); this.ladder(L, false); L.put(FOOT[0] + 0.62, FOOT[1] + 0.20, -PI / 2); L.pose("stand", 0); L.f.look(P.f.B.head); L.hand = { ...this.sideAt[0], w: 1, left: false, g: 0.8 }; L.hand2 = { ...this.sideAt[1], w: 1, left: true, g: 0.8 }; this.ladder(P, true); D.free(); const pts = [0, 1, 2].map(i => this.four[i].getWorldPosition(new V3())); this.four.slice(0, 3).forEach((s, i) => { pts[i].z -= 0.012; void s; }); D.on = (w, i) => { this.hears(w, i); if (w === "screw") void this.wait(1.0).then(() => this.gone(i)); }; this.cut("works"); await D.does("screws", { at: pts, keep: true }); await this.wait(0.4); D.on = (w, i) => this.hears(w, i);
        L.hand = L.hand2 = null; D.free(); this.ladder(P, false); P.put(FOOT[0] + 0.62, FOOT[1] + 0.22, -PI / 2); D.does("ladder", { at: this.sideAt, look: L.f.B.head }); this.ladder(L, true); L.pose("rung", 0); L.f.look(new V3(...PLATE)); this.street.scene.add(this.driver); this.driver.visible = true; this.driving = { i: 3, w: 0.5, r: 0 }; this.cut("works");
    }
    // ── round the block. She looks after it, and it comes from the other side
    async round() {
        const { L, P, D, car: c } = this, street = (this.o.drive || Q.get("drive")) === "street"; D.free(); P.f.in(c, "driver"); P.set = false; P.f.pose("wheel", 0); this.inside = true; L.put(3.44, 6.6, 0.45); L.f.feel("smile"); this.s = 0; this.v = 0; const at = new V3(); L.f.look(at); this.eyes = at; at.copy(c.obj.position); this.cut(street ? "street" : "face"); this.M.play("door-opens", { vol: 0.3, rate: 1.2 }); c.lights(0.5, 0); this.engine = 1; c.blink = -1; await this.wait(1.3);
        this.rolls = true; const n = this.len; await this.when(() => this.s > 14, 8); c.blink = 0; await this.when(() => this.s > 17, 6); c.blink = -1; await this.when(() => this.s > 36, 8); c.blink = 0; if (!street) L.f.feel("doubt"); await this.when(() => this.s > n * 0.60, 8); c.blink = -1; L.f.feel("surprised"); await this.when(() => this.s > n * 0.80, 8); c.blink = 1; if (!street) { await this.when(() => this.s > n - 11, 8); L.f.feel({ smile: 0.4, glad: 0.3 }); this.cut("there"); } await this.when(() => this.s >= n - 0.02, 14); this.rolls = false; await this.wait(0.45); c.blink = 0; await this.wait(0.35); this.engine = 0; c.lights(0, 0); this.M.play("engine-off", { vol: 0.5 }); await this.wait(0.7); if (!street) this.cut("face"); this.eyes = null; L.f.look(c.obj.localToWorld(new V3(0.3, 1.1, 0))); L.f.feel({ smile: 0.8, glad: 0.5 }); await this.wait(2.2);
    }
    every(dt) {
        // the plate: straight, a little crooked, by one corner, in her arms
        const p = this.plate, w = this.swing; if (p.parent === this.street.scene || p.parent && p.parent.type === "Scene") { if (this.arms == null && this.out < 4) { w.v += ((w.to - w.a) * 46 - w.v * 2.4) * dt; w.a += w.v * dt; const [x, y] = this.out >= 2 ? FOUR[3] : [0, 0], c = Math.cos(w.a), s = Math.sin(w.a); p.rotation.z = w.a; p.position.set(PLATE[0] + x - (x * c - y * s), PLATE[1] + y - (x * s + y * c), PLATE[2]); } else if (this.arms != null) { if (!this.a0) this.a0 = { p: p.position.clone(), r: p.rotation.z }; const L = this.L, k = this.arms; p.position.lerpVectors(this.a0.p, new V3(L.x, L.y + 1.06, L.z + 0.30), k); p.rotation.set(-0.12 * k, 0, this.a0.r * (1 - k)); } }
        // the screwdriver, and her hand on it; the other one's on the rail
        const d = this.driving, L = this.L; if (d && this.driver) { const s = this.plate.localToWorld(new V3(...FOUR[d.i], -0.030)); s.addScaledVector(F, -0.10 * (1 - d.w)); if (!this.tip) this.tip = s.clone(); this.tip.lerp(s, tau(dt, 11)); this.driver.quaternion.setFromUnitVectors(Y, F).premultiply(new THREE.Quaternion().setFromAxisAngle(F, d.r)); this.driver.position.copy(this.tip).addScaledVector(F, -LONG); const h = this.tip.clone().addScaledVector(F, -LONG + 0.02); L.hand = { x: h.x, y: h.y, z: h.z, w: 1, g: 0.8, left: false }; L.hand2 = { x: FOOT[0] + WIDE, y: L.y + 1.02, z: FOOT[1] + 0.06 + (L.y + 1.02) * Math.tan(LEAN), w: 1, g: 0.8, left: true }; } else if (L.on || this.was) { L.hand = L.hand2 = null; } this.was = !!d;
        if (this.shaking) { const h = this.L.f.hand; if (h) this.keep = { ...h }; const k = this.gives || 0; this.L.hand = this.keep ? { ...this.keep, w: this.keep.w * k } : null; }
        const c = this.car; if (this.rolls) { const n = this.len, s = this.s, U = 9.6, slow = x => cl(Math.abs(x) / 9), bend = Math.min(1, 0.55 + 0.45 * Math.min(slow(s - 30), slow(s - n * 0.62))); const to = Math.min(U * bend, 1.6 + s * 0.9, 0.30 + Math.sqrt(Math.max(0, 2 * 2.4 * (n - s)))); this.v += cl(to - this.v, -9 * dt, 4.5 * dt); this.s = Math.min(n, s + this.v * dt); const u = this.s / n, q = this.curve.getPointAt(u), t = this.curve.getTangentAt(u), h = Math.atan2(t.x, t.z), was = c.obj.rotation.y; c.obj.position.set(q.x, ROAD, q.z); c.obj.rotation.y = this.s >= n - 0.02 ? PI / 2 : h; c.steer = lerp(c.steer, cl(Math.atan2(Math.sin(h - was), Math.cos(h - was)) / (dt || 1) / Math.max(1, this.v) * 3.2, -1, 1), tau(dt, 8)); c.roll += this.v * dt; c.speed = this.v / 18; } c.update(dt); if (this.inside) { this.P.f.steer = c.steer; this.P.f.update(dt, { sit: true }); } if (this.eyes) this.eyes.copy(c.obj.position).setY(1.0);
        const on = c.blink && c.t % 0.84 < 0.42; if (on !== this.tick_) { this.tick_ = on; if (c.blink) tone(on ? 1250 : 980, 0.03, "square", 0.018); } const far = cl(1.25 - c.obj.position.distanceTo(this.set.camera.position) / 34, 0.10, 1), e = this.engine || 0, M = this.M; M.to("engine-idle", 0.38 * e * far, { rate: 0.95 + 0.06 * this.v, tc: 0.12, hz: 700 + 2600 * far }); M.to("tires-dry", 0.05 * (this.v || 0) * far * e, { tc: 0.15, hz: 3000 }); M.tick();
    }
    away() { dark(0); this.untap(); this.M.stop(0.5); X.free("homescrews"); this.P.f.obj.removeFromParent(); this.car.dispose(); this.street.dispose(); }
}
void THINGS;
