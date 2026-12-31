// features/athome/cake.js — 5.1 A PIECE OF CAKE (season 2, chapter 5; docs/next/home/downthehall.md), place "hmcake": right after chapter 4, the gray car where she has parked it across from the house (graycar.js › SPOT), its little light on. By itself: storymode.html?storymode=1&try=cake (&from=half | cut | eats)
// ✋ once: she knocks. The window comes down, and stops exactly in the middle (carwindow.js). Everything after that goes through the upper half of it: a plate in, half a piece of cake out.
// Whoever doesn't knock: she has seen Lulu standing there the whole time.
// Nobody leans on the car. Lulu nearly does, once.
import * as THREE from "three";
import { ctx, hook } from "../../core/ctx.js";
import { input, glyph } from "../../input.js";
import { ensureModels } from "../../models.js";
import { gfx } from "../../core/quality.js";
import * as HUD from "../../hud.js";
import * as card from "../fivemin/card.js";
import * as stage from "../fivemin/stage.js";
import * as talk from "../fivemin/talk.js";
import * as thumbs from "../fivemin/thumbs.js";
import * as FOLK from "../fivemin/people.js";
import { promptAt } from "../fivemin/night.js";
import { waits } from "../fivemin/waits.js";
import { lulu } from "../fivemin/neighbors.js";
import { platz, readyPlatz, settle, spread } from "../fivemin/platz.js";
import { platzCar, readyCar } from "../fivemin/platzcar.js";
import { WHEEL } from "../fivemin/platzpark.js";
import { rolls } from "../fivemin/platzlunch.js";
import { NEEDS, load, free, mouth } from "../fivemin/sound.js";
import { Kit } from "../decor/props.js";
import { Evening } from "./evetown.js";
import { SPOT, WINDOW, LENS as FROM, darkens } from "./graycar.js";
import { curb } from "./curb.js";
import { corner } from "./corner.js";
import { touches, lens, shade, domelight, SKY } from "./sandwich.js";
import { carWindow } from "./carwindow.js";
import { leaves } from "./platzlines.js";
import "./halllines.js";
NEEDS.cake = ["night-out", "window-knock", "light-clunk", "sleeve", "dish-give", "crumb", "bite"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r), both = f => ({ L: f(1), R: f(-1) });
/** In the car's own meters (front +z, the driver's door at +x, the house is over there as well). stands: Lulu, a good hand's breadth from the paint · half: that's how far it comes down · turns: of the crank, till then · alone: nobody knocks · cake: one piece, across, high, along */
export const CK = { time: 0.560, bright: { hemi: 1.6, sun: 0.9 }, stands: [1.30, -0.24, 0.72], half: 0.5, turns: 3, secs: 2.7, alone: 6, cake: [0.070, 0.058, 0.090] };
/** The pictures, in the car's own meters: [upright, lying down] */
export const LENS = {
    street: [{ at: [1.55, 1.50, 4.9], to: [0.72, 1.00, 0.0], fov: 38 }, { at: [2.0, 1.45, 4.7], to: [0.62, 0.92, 0.0], fov: 25 }],
    glass: [{ at: [2.75, 1.215, 0.055], to: [0, 1.165, 0.055], fov: 46 }, { at: [2.40, 1.215, 0.055], to: [0, 1.165, 0.055], fov: 26 }],
    two: [{ at: [1.12, 1.50, 3.05], to: [0.66, 1.17, 0.00], fov: 42 }, { at: [1.12, 1.48, 3.05], to: [0.62, 1.13, 0.00], fov: 27 }],
    lap: [{ at: [0.24, 1.46, 1.02], to: [0.33, 0.78, 0.075], fov: 48 }, { at: [0.10, 1.46, 0.96], to: [0.33, 0.80, 0.06], fov: 34 }],
};
let N = null; export const now = () => N;
const Q = () => new URLSearchParams(location.search), ok = n => N === n;
export const need = () => Promise.all([ctx.town.load("midwood"), ensureModels(["town_lamp"]), FOLK.ready("lulu"), readyPlatz("all"), readyCar(), void load("cake")]);
const LOW = WHEEL.eveLamp;
/** her left hand winds, the rest of her looks straight at whoever's out there */
const CRANK = { x: 0.200, y: 0.500, z: 0.215, r: 0.045 }, WINDS = { ...LOW, spine: [-0.03, 0.22, 0], chest: [0.02, 0.32, 0], neck: [0, 0.16, 0], head: [0, 0.10, 0], R: WHEEL.eveCorner.L && { h: [-0.085, 0.405, 0.265], e: [-1, -0.1, -0.7], f: [0.45, -0.12, 0.85], p: [0.1, -1, -0.1], g: 0.22 }, L: { h: [CRANK.x, CRANK.y, CRANK.z], e: [0.6, -0.6, -0.7], f: [0.35, -0.10, 0.9], p: [0.95, 0, -0.3], g: 0.75, th: 0.6 }, live(S, t, p) { const a = p.crank || 0; S.L.h[1] += CRANK.r * Math.cos(a); S.L.h[2] += CRANK.r * Math.sin(a); } };
/** both hands under a plate; eats: something small, in her right hand */
const PLATE = { ...LOW, head: [0.10, 0, 0], ...both(g => ({ h: [g * 0.105, 0.455, 0.165], e: [g, -0.3, -0.5], f: [-0.62 * g, 0.05, 0.75], p: [0, 0.95, 0], g: 0.18, th: 0.3 })) };
/** as WINDS, and her hands in her lap: she waits, turned to whoever it is */
const TURNED = { ...WINDS, live: undefined, L: { ...WHEEL.eveCorner.L } };
const EATS = { ...LOW, head: [0.03, 0, 0], L: { h: [0.105, 0.455, 0.165], e: [1, -0.3, -0.5], f: [-0.62, 0.05, 0.75], p: [0, 0.95, 0], g: 0.18, th: 0.3 }, R: { h: [-0.075, 0.600, 0.215], e: [-1, -0.8, -0.2], f: [0.40, 0.55, 0.35], p: [0.60, 0.15, -0.55], g: 0.48, ix: 0.40, th: 0.62 }, live(S, t, p) { const k = p.bites || 0; S.R.h[1] += 0.120 * k; S.R.h[2] -= 0.030 * k; S.R.h[0] += 0.020 * k; S.head[0] += 0.07 * k; } };
/** what's on it: chapter 4's cake, asphalt and a white line */
function piece(k, x0, x1) { const [w, h, l] = CK.cake, c = (x0 + x1) / 2 * w, b = (x1 - x0) * w; k.box(b, h - 0.010, l - 0.002, "#5B4038", c, (h - 0.010) / 2, 0); k.box(b, 0.010, l, "#50525C", c, h - 0.005, 0); k.box(b * 0.999, 0.003, 0.012, "#FBF7EC", c, h + 0.001, 0.026); }
class Cake {
    constructor(W, o) {
        o = { card: "5 · DOWN THE HALL", ...o };          // (the chapter begins here)
        this.o = o; this.t = 0; this.trash = []; const own = this.own = x => (this.trash.push(x), x); this.Z = waits(); this.M = mouth(); this.v = new V3(); this.q = new V3(); const eve = this.eve = new Evening(W, { time: CK.time, bright: CK.bright }), T = eve.town, root = this.root = new THREE.Group(); root.name = "smCake"; T.root.add(root); this.C = curb(root, own, gfx.tier === "low", (row, z) => row === 1 && z > 170); root.add(corner(own)); darkens(T, root, own); this.w = root.localToWorld(new V3(...WINDOW)); this.face = new THREE.Quaternion();
        const car = this.car = platzCar(), p = this.p = platz(), L = this.L = lulu(); settle(car); car.sky(SKY); this.shade = shade(own, car); car.obj.position.set(SPOT[0], 0.03, SPOT[1]); root.add(car.obj); this.lamp = domelight(car, 1.25); this.lamp.position.set(0.10, 1.34, 0.55); this.lamp.target.position.set(0.36, 0.80, -0.1); car.lights(0, 1); car.clock(11, 5); this.win = carWindow(car, 1);
        Object.assign(p.def.poses, { eveCut: WHEEL.eveCut, evePocket: WHEEL.evePocket, eveUp: WHEEL.eveUp, eveCloth: WHEEL.eveCloth, ckWinds: WINDS, ckTurned: TURNED, ckPlate: PLATE, ckEats: EATS }); p.eve = { cloth: 0, takes: 0, l: 0, r: 0, cut: 0, away: 0, shut: 0, high: 0, go: 0, to: null }; p.in(car, "driver"); p.holds({ pen: 0, book: 0, rule: false }).coat(0); p.pose("eveCloth", 0); for (let i = 0; i < 4; i++) p.update(1 / 30, { sit: true }); this.cloth = spread(p); rolls(this.cloth)(1); { const lie = this.cloth.userData.height; let top = 0; for (let x = -0.09; x <= 0.09; x += 0.02) for (let z = 0.10; z <= 0.28; z += 0.02) top = Math.max(top, lie(x, z)); this.top = top + 0.012; } p.pose("wheel", 0); p.feel("level");
        // the plate and the two halves; `at`: where the plate is, in the car's meters
        const make = f => { const k = new Kit(); f(k); const g = k.build("Cake"); g.traverse(q => { if (q.geometry) { own(q.geometry); q.castShadow = true; } }); return g; }; this.plate = make(k => k.cyl(0.095, 0.085, 0.012, "#F7F3EA", 0, 0.006, 0, {}, 24)); this.halves = [make(k => piece(k, -0.5, 0)), make(k => piece(k, 0, 0.5))]; car.obj.add(this.plate, ...this.halves); this.at = new V3(); this.gap = 0; this.hers = 0; this.who = "lulu"; this.lean = 0; L.obj.position.set(SPOT[0] + CK.stands[0], 0.05, SPOT[1] + CK.stands[1]); L.obj.rotation.y = -PI / 2 + CK.stands[2]; root.add(L.obj); { const s = new THREE.Mesh(own(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-PI / 2)), this.shade.material); s.position.y = 0.012; s.renderOrder = 3; L.obj.add(s); }
        this.shot = "street"; eve.car({ x: SPOT[0], z: SPOT[1] + 9, h: 0 }); this.finger = touches(() => N === this && this.ask, () => { this.pressed = true; }); this.holds(0); void this.plays(o.from || "").catch(e => console.error("[cake]", e));
    }
    /** a point of the car's, in the world */
    c(x, y, z) { return this.car.obj.localToWorld(new V3(x, y, z)); }
    /** where a plate is that Lulu holds, before her; and one that lies on Platz's knees */
    get out() { const a = -PI / 2 + CK.stands[2]; return this.q.set(CK.stands[0] + 0.35 * Math.sin(a) + 0.03, 1.02, CK.stands[1] + 0.35 * Math.cos(a) + 0.02); }
    get lap() { return new V3(0.33, 0.275 + this.top, -0.10 + 0.195); }
    /** the plate and what's on it, and whose hands are at it */
    holds() {
        const { plate, halves: [a, b], at, p, L } = this; plate.position.copy(at); const y = at.y + 0.012, g = this.gap; for (const [h, s] of [[a, -1], [b, 1]]) if (!h.userData.gone) { h.position.set(at.x + s * g, y, at.z); h.rotation.set(0, 0, 0); }
        // (in a hand: between thumb and fingers, the cut side up to her)
        const inHand = (f, h, s) => { const H = f.B["hand" + s], q = H.getWorldPosition(new V3()); this.car.obj.worldToLocal(q); h.position.set(q.x - (f === L ? 0.050 : -0.030), q.y + 0.020, q.z + (f === L ? 0 : 0.055)); }; if (a.userData.gone) inHand(p, a, "R"); if (b.userData.gone) inHand(L, b, "R");
    }
    async plays(from) {
        const n = this, { Z, L, p, M, win } = n, head = f => f.B.head; n.at.copy(n.out); L.look(head(p)); p.look(n.c(0.33, 1.15, 9));
        if (!from) {
            // ✋ she knocks. (Platz looks straight ahead. She has known since the lobby door)
            await Z.wait(1.3); n.ask = true; const t0 = n.t; await Z.when(() => n.pressed || n.t - t0 > CK.alone); n.ask = false; if (!ok(n)) return; if (n.pressed) { await Z.over(0.45, k => { n.knock = ease(k); }); for (let i = 0; i < 3; i++) { M.play("window-knock", { vol: 0.5, take: 1 + i % 2 }); await Z.over(0.22, k => { n.tap = Math.sin(k * PI); }); } void Z.over(0.5, k => { n.knock = 1 - ease(k); }); await Z.wait(0.25); }
            p.feel("level"); p.look(head(L)); await Z.wait(0.55); n.shot = "glass"; await Z.wait(0.7);
            // the window, exactly halfway
            p.pose("ckWinds", 0.35); await Z.wait(0.4); for (let i = 0; i < CK.turns; i++) { M.play("light-clunk", { vol: 0.16, rate: 1.6 + 0.1 * i }); await Z.over(CK.secs / CK.turns, k => { const q = (i + ease(k)) / CK.turns; p.crank = q * CK.turns * 2 * PI; win.down(CK.half * q); }); } win.down(CK.half); M.play("light-clunk", { vol: 0.3, rate: 1.1 }); n.stopped = true; p.pose("ckTurned", 0.5); await Z.wait(1.6);
        } else { win.down(CK.half); p.pose("ckTurned", 0); p.look(head(L)); }
        n.shot = "two"; if (from !== "cut" && from !== "eats") {
            // the plate goes in over the edge
            L.look(n.plate); L.feel("smile"); p.look(n.plate); const a = n.at.clone(), over = new V3(0.62, win.edge() + 0.030, 0.055), lap = n.lap; await Z.over(0.9, k => { n.at.lerpVectors(a, over, ease(k)); n.reach = ease(k); }); n.pull = 1; await Z.wait(0.3); n.who = "platz"; M.play("dish-give", { vol: 0.3 }); await Z.over(0.9, k => { n.at.lerpVectors(over, lap, ease(k)); n.at.y += 0.06 * Math.sin(PI * ease(k)); n.reach = 1 - ease(k * 1.6); }); p.pose("ckPlate", 0.3); await Z.wait(0.5);
        } else n.who = "platz";
        n.at.copy(n.lap); L.look(head(p)); if (from !== "eats") {
            // the ruler
            p.pose("ckPlate", from ? 0 : 0.3); p.feel("aim"); p.look(n.halves[0]); n.shot = "lap"; await Z.wait(0.8); p.pose("evePocket", 0.35); await Z.wait(0.45); p.holds({ rule: true }); M.play("sleeve", { vol: 0.2 }); p.pose("eveCut", 0.45); p.feel("busy"); await Z.wait(0.9); await Z.over(0.8, k => { p.eve.cut = k; }); M.play("crumb", { vol: 0.3 }); await Z.over(0.3, k => { n.gap = 0.014 * ease(k); }); await Z.wait(0.6); p.pose("evePocket", 0.35); await Z.wait(0.4); p.holds({ rule: false }); p.pose("ckPlate", 0.35); await Z.wait(0.4); p.eve.cut = 0;
        } n.gap = 0.014; n.shot = "two"; n.done_ = true;
        // (from here on: in gray, not played yet)
        n.halves[0].userData.gone = true; p.pose("ckEats", 0.4); n.halves[1].userData.gone = true; n.eats = true; p.feel("soft"); p.look(null); await Z.wait(1.0);
        await talk.say("emptyapartment", 0.1); p.look(head(L)); p.feel("level"); await Z.wait(0.5); await talk.say("haveacar", 0.1); await Z.wait(0.4); await talk.say("justlook", 0.1); p.feel("think"); await Z.wait(0.5); p.look(n.w); await Z.wait(1.2); n.shot = "seat"; await Z.wait(2.6); n.shot = "two"; await Z.wait(0.5); p.look(head(L)); p.feel("level"); await talk.say("tuesdayfour", 0.2); await Z.wait(1.2); if (!ok(n)) return; n.ended = true; leaves(n.o, 1.0);
    }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); if (this.o.card) { if (!this.carded && this.t > 0.15) { this.carded = true; card.chapter(this.o.card); } card.tick(dt); } this.eve.quiet(); this.Z.tick(dt); if (N !== this) return; thumbs.pedals(false); thumbs.stick("off"); const { p, L, car, M, at } = this, sp = talk.speaking(); car.update(dt);
        // whose hands: palms under the rim, on the side each of them stands
        const H = (f, x, y, z, w, left) => { const q = this.c(x, y, z); return { x: q.x, y: q.y, z: q.z, w, left }; }, y = at.y - 0.004, mine = this.who === "lulu"; L.hand = null; if (mine) { L.hand = H(L, at.x + 0.055, y, at.z - 0.045, 1, true); L.reachOut(); } const kn = this.knock || 0; if (kn > 0 && !this.eats) { L.hand = H(L, 0.665 + 0.05 * (1 - (this.tap || 0)), 1.23, 0.24, kn, false); L.reachOut(); } if (this.eats) { L.hand = H(L, CK.stands[0] - 0.20, 1.20, CK.stands[1] + 0.06, 1, false); L.reachOut(); }
        p.hand = p.hand2 = null; if (this.pull && !mine && p.cur.name === "ckTurned") p.hand = H(p, at.x - 0.05, y, at.z + 0.03, 1, true); else if (this.pull && mine) p.hand = H(p, at.x - 0.075, y, at.z + 0.02, 1, true);
        L.bend = S => { S.chest[0] += 0.10 * (this.reach || 0) + 0.04 * kn; S.spine[0] += 0.06 * (this.reach || 0); }; L.update(dt, { talk: sp === "lulu" }); p.update(dt, { sit: true, talk: sp === "platz" }); if (mine && !this.reach) at.copy(this.out); this.holds(); M.to("night-out", 0.30, { tc: 1 }); M.tick();
        if (this.ask && !ctx.paused) { const P = input.pressed || {}; if (P.interact || P.confirm) { P.interact = P.confirm = false; this.pressed = true; } promptAt(glyph("interact"), this.c(0.62, 1.20, 0.25), ctx.camera, 0); this.asked = true; } else if (this.asked) { this.asked = false; HUD.prompt(""); }
    }
    look(dt, cam) {
        const w = +(innerWidth > innerHeight), v = this.v, q = this.q, n = this.shot; this.plate.visible = n !== "glass" && n !== "seat"; for (const h of this.halves) h.visible = this.plate.visible; this.L.obj.visible = n !== "glass" && n !== "lap" && n !== "seat"; this.p.obj.visible = n !== "seat"; if (this.near === undefined) this.near = cam.near; this.car.glazed(n !== "lap" && n !== "seat" && n !== "two"); const near = n === "lap" || n === "seat" ? 0.08 : 0.3; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
        if (n === "seat") { const S = FROM.seat[w]; this.car.obj.updateWorldMatrix(true, false); v.set(...S.at); this.car.obj.localToWorld(v); this.root.worldToLocal(v); q.set(WINDOW[0], WINDOW[1] + S.off[1], WINDOW[2] + S.off[0]); lens(cam, this.root, v, q, S.fov); } else { const S = LENS[n][w]; v.set(...S.at); q.set(...S.to); lens(cam, this.car.obj, v, q, S.fov); }
        this.root.getWorldQuaternion(this.face).invert().multiply(cam.quaternion); this.C.tick(this.face, SPOT[0], SPOT[1], 0.8);
    }
    dispose() { this.finger(); if (this.o.card) card.clear(); if (this.near !== undefined) { ctx.camera.near = this.near; ctx.camera.updateProjectionMatrix(); } this.M.stop(0.6); free("cake"); this.win.free(); this.cloth.geometry.dispose(); for (const f of [this.L, this.p]) { f.bend = null; f.obj.removeFromParent(); if (f.own) f.own.dispose(); } this.car.dispose(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
export const PLACES = { hmcake: { need, make(W) { N = new Cake(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
/** what the place opens with next: { then: when it's over (the picture is black, whoever comes next brings it back), from: where in it, card } */
export const opens = (o = {}) => { make.o = { ...o, from: o.from || (o.then ? "" : Q().get("from") || "") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "hmcake", mirel: "none" }); ctx.cake = { get now() { return N; } }; }
