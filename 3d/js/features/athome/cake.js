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
import { SPOT, WINDOW, darkens } from "./graycar.js";
import { curb } from "./curb.js";
import { corner } from "./corner.js";
import { touches, lens, shade, domelight, SKY } from "./sandwich.js";
import { carWindow } from "./carwindow.js";
import { leaves } from "./platzlines.js";
import "./halllines.js";
NEEDS.cake = ["night-out", "window-knock", "light-clunk", "sleeve", "dish-give", "crumb", "bite"];
const PI = Math.PI, V3 = THREE.Vector3, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = k => (k = cl(k), k * k * (3 - 2 * k)), tau = (dt, r) => 1 - Math.exp(-dt * r), both = f => ({ L: f(1), R: f(-1) });
/** In the car's own meters (front +z, the driver's door at +x, the house is over there as well). stands: Lulu, a good hand's breadth from the paint · half: that's how far it comes down · turns: of the crank, till then · alone: nobody knocks · cake: one piece, across, high, along */
export const CK = { time: 0.560, bright: { hemi: 1.15, sun: 0.75 }, lamp: 3.0, cut: -0.10, stands: [1.30, -0.24, 0.72], half: 0.5, turns: 3, secs: 2.7, alone: 6, cake: [0.070, 0.058, 0.090] };
/** The pictures, in the car's own meters: [upright, lying down] */
export const LENS = {
    street: [{ at: [1.55, 1.50, 4.9], to: [0.72, 1.00, 0.0], fov: 38 }, { at: [2.0, 1.45, 4.7], to: [0.62, 0.92, 0.0], fov: 25 }],
    glass: [{ at: [2.75, 1.215, 0.055], to: [0, 1.165, 0.055], fov: 46 }, { at: [2.40, 1.215, 0.055], to: [0, 1.165, 0.055], fov: 26 }],
    // over Lulu's shoulder, into the car
    over: [{ at: [2.22, 1.58, 0.52], to: [0.46, 1.12, 0.02], fov: 40 }, { at: [2.24, 1.56, 0.56], to: [0.52, 1.13, -0.10], fov: 27 }],
    two: [{ at: [2.85, 1.47, 2.62], to: [0.80, 1.13, -0.10], fov: 43 }, { at: [2.85, 1.44, 2.62], to: [0.78, 1.14, -0.10], fov: 25 }],
    // from the seat next to her: she, and up there the one window (k: what it looks at lies so far from her toward that)
    both: [{ at: [-0.56, 0.92, -0.36], fov: 87, k: 0.50 }, { at: [-0.64, 0.95, -0.04], fov: 54, k: 0.47 }],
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
/** up at the window, past the frame; what's left of the cake is in her hand */
const LOOKS = { ...LOW, spine: [0.10, 0.10, 0], chest: [0.08, 0.14, 0], neck: [-0.06, 0.06, 0], head: [-0.16, 0, 0], L: { ...WHEEL.eveCorner.L }, R: { h: [-0.075, 0.600, 0.215], e: [-1, -0.8, -0.2], f: [0.40, 0.55, 0.35], p: [0.60, 0.15, -0.55], g: 0.48, ix: 0.40, th: 0.62 } };
/** the ruler, straight across, before one eye: how long is it (she's turned to the window; Lulu holds the plate) */
const RULES = { ...WINDS, live: undefined, head: [0.10, 0.06, 0.10], L: { ...WHEEL.eveCorner.L }, R: { h: [0.165, 1.015, 0.320], e: [-0.6, -1, 0.2], f: [0.10, 0.98, 0.10], p: [0.99, -0.10, 0], g: 0.88, ix: 0.80, th: 0.8 } };
const EATS = { ...LOW, head: [0.03, 0, 0], L: { h: [0.105, 0.455, 0.165], e: [1, -0.3, -0.5], f: [-0.62, 0.05, 0.75], p: [0, 0.95, 0], g: 0.18, th: 0.3 }, R: { h: [-0.075, 0.600, 0.215], e: [-1, -0.8, -0.2], f: [0.40, 0.55, 0.35], p: [0.60, 0.15, -0.55], g: 0.48, ix: 0.40, th: 0.62 }, live(S, t, p) { const k = p.bites || 0; S.R.h[1] += 0.120 * k; S.R.h[2] -= 0.030 * k; S.R.h[0] += 0.020 * k; S.head[0] += 0.07 * k; } };
/** what's on it: chapter 4's cake, asphalt and a white line */
function piece(k, x0, x1) { const [w, h, l] = CK.cake, c = (x0 + x1) / 2 * w, b = (x1 - x0) * w; k.box(b, h - 0.010, l - 0.002, "#5B4038", c, (h - 0.010) / 2, 0); k.box(b, 0.010, l, "#50525C", c, h - 0.005, 0); k.box(b * 0.999, 0.003, 0.012, "#FBF7EC", c, h + 0.001, 0.026); }
class Cake {
    constructor(W, o) {
        o = { card: "5 · DOWN THE HALL", ...o };          // (the chapter begins here)
        this.o = o; this.t = 0; this.trash = []; const own = this.own = x => (this.trash.push(x), x); this.Z = waits(); this.M = mouth(); this.v = new V3(); this.q = new V3(); const eve = this.eve = new Evening(W, { time: CK.time, bright: CK.bright }), T = eve.town, root = this.root = new THREE.Group(); root.name = "smCake"; T.root.add(root); this.C = curb(root, own, gfx.tier === "low", (row, z) => row === 1 && z > 170); root.add(corner(own)); darkens(T, root, own); this.w = root.localToWorld(new V3(...WINDOW)); this.face = new THREE.Quaternion();
        const car = this.car = platzCar(), p = this.p = platz(), L = this.L = lulu(); settle(car); car.sky(SKY); this.shade = shade(own, car); car.obj.position.set(SPOT[0], 0.03, SPOT[1]); root.add(car.obj); this.lamp = domelight(car, CK.lamp); this.lamp.position.set(0.10, 1.34, 0.55); this.lamp.target.position.set(0.36, 0.80, -0.1); car.lights(0, 1); car.clock(11, 5); this.win = carWindow(car, 1);
        Object.assign(p.def.poses, { eveCut: WHEEL.eveCut, evePocket: WHEEL.evePocket, eveUp: WHEEL.eveUp, eveCloth: WHEEL.eveCloth, ckWinds: WINDS, ckTurned: TURNED, ckRules: RULES, ckLooks: LOOKS, ckPlate: PLATE, ckEats: EATS }); p.eve = { cloth: 0, takes: 0, l: 0, r: 0, cut: 0, away: 0, shut: 0, high: 0, go: 0, to: null }; p.in(car, "driver"); p.holds({ pen: 0, book: 0, rule: false }).coat(0); p.pose("eveCloth", 0); for (let i = 0; i < 4; i++) p.update(1 / 30, { sit: true }); this.cloth = spread(p); rolls(this.cloth)(1); { const lie = this.cloth.userData.height; let top = 0; for (let x = -0.09; x <= 0.09; x += 0.02) for (let z = 0.10; z <= 0.28; z += 0.02) top = Math.max(top, lie(x, z)); this.top = top + 0.012; } p.pose("wheel", 0); p.feel("level");
        // the plate and the two halves; `at`: where the plate is, in the car's meters
        const make = f => { const k = new Kit(); f(k); const g = k.build("Cake"); g.traverse(q => { if (q.geometry) { own(q.geometry); q.castShadow = true; } }); return g; }; this.plate = make(k => k.cyl(0.095, 0.085, 0.012, "#F7F3EA", 0, 0.006, 0, {}, 24)); this.halves = [make(k => piece(k, -0.5, CK.cut)), make(k => piece(k, CK.cut, 0.5))]; car.obj.add(this.plate, ...this.halves); this.at = new V3(); this.gap = 0; this.hers = 0; this.who = "lulu"; this.lean = 0; L.obj.position.set(SPOT[0] + CK.stands[0], 0.05, SPOT[1] + CK.stands[1]); L.obj.rotation.y = -PI / 2 + CK.stands[2]; root.add(L.obj); { const s = new THREE.Mesh(own(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-PI / 2)), this.shade.material); s.position.y = 0.012; s.renderOrder = 3; L.obj.add(s); }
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
    /** the nth bite: both of them (l: Lulu as well), and there's less of it */
    async bite(i, l) { const { Z, p, M, halves: [a, b] } = this; p.feel("soft"); await Z.over(0.45, k => { p.bites = ease(k); if (l) this.up_ = ease(k); }); M.play("bite", { vol: 0.2 }); a.scale.z = 1 - 0.27 * i; if (l) b.scale.z = 1 - 0.25 * i; await Z.over(0.45, k => { p.bites = 1 - ease(k); if (l) this.up_ = 1 - ease(k); }); }
    /** how much air there is between Lulu and the paint, in meters (the door is at 0.61) */
    get air() { let m = 9; for (const b of Object.values(this.L.B)) if (b && b.getWorldPosition) { this.car.obj.worldToLocal(b.getWorldPosition(this.v)); if (this.v.y > 0.3) m = Math.min(m, this.v.x - 0.61); } return m; }
    /** the plate goes from a to b; over: a little up on the way */
    goes(a, b, secs, over = 0, f = null) { return this.Z.over(secs, k => { const e = ease(k); this.at.lerpVectors(a, b, e); this.at.y += over * Math.sin(PI * e); if (f) f(e); }); }
    async plays(from) {
        const n = this, { Z, L, p, M, win, halves: [a, b] } = n, head = f => f.B.head, edge = () => new V3(0.64, win.edge() + 0.026, 0.175); n.at.copy(n.out); L.look(head(p)); p.look(n.c(0.33, 1.15, 9));
        if (!from) {
            // ✋ she knocks. (Platz looks straight ahead. She has known since the lobby door)
            await Z.wait(1.2); n.ask = true; const t0 = n.t; await Z.when(() => n.pressed || n.t - t0 > CK.alone); n.ask = false; if (!ok(n)) return; if (n.pressed) { await Z.over(0.4, k => { n.knock = ease(k); }); for (let i = 0; i < 3; i++) { M.play("window-knock", { vol: 0.5, take: 1 + i % 2 }); await Z.over(0.2, k => { n.tap = Math.sin(k * PI); }); } void Z.over(0.5, k => { n.knock = 1 - ease(k); }); await Z.wait(0.2); }
            p.feel("level"); p.look(head(L)); await Z.wait(0.5); n.shot = "glass"; await Z.wait(0.5);
            // the window, exactly halfway
            p.pose("ckWinds", 0.35); await Z.wait(0.35); for (let i = 0; i < CK.turns; i++) { M.play("light-clunk", { vol: 0.16, rate: 1.6 + 0.1 * i }); await Z.over(CK.secs / CK.turns, k => { const q = (i + ease(k)) / CK.turns; p.crank = q * CK.turns * 2 * PI; win.down(CK.half * q); }); } win.down(CK.half); M.play("light-clunk", { vol: 0.3, rate: 1.1 }); n.stopped = true; p.pose("ckTurned", 0.5); await Z.wait(1.4);
        } else { win.down(CK.half); p.pose("ckTurned", 0); p.look(head(L)); }
        if (!from || from === "half") {
            // the plate comes to the edge of the pane. She doesn't take it yet: the ruler, out of her pocket, and one eye shut
            n.shot = "over"; L.look(n.plate); L.feel("smile"); p.look(n.plate); await n.goes(n.at.clone(), edge(), 0.8, 0.03, e => { n.reach = e; }); await Z.wait(0.35); p.pose("evePocket", 0.3); await Z.wait(0.38); p.holds({ rule: true }); M.play("sleeve", { vol: 0.2 }); p.pose("ckRules", 0.4); p.feel("aim"); L.look(head(p)); n.rules = true; await Z.wait(1.7);
            // in it goes
            n.pull = true; p.feel("level"); await Z.wait(0.25); n.rules = false; n.who = "platz"; M.play("dish-give", { vol: 0.3 }); await n.goes(edge(), n.lap, 0.8, 0.06, e => { n.reach = 1 - ease(e * 1.6); }); n.pull = false;
        } else { n.who = "platz"; n.reach = 0; p.holds({ rule: true }); }
        n.at.copy(n.lap); if (from !== "eats") {
            // and cuts. One of the two is bigger
            p.pose("eveCut", from === "cut" ? 0 : 0.3); p.feel("busy"); p.look(b); n.shot = "lap"; await Z.wait(0.6); await Z.over(0.8, k => { p.eve.cut = k; }); M.play("crumb", { vol: 0.3 }); await Z.over(0.3, k => { n.gap = 0.012 * ease(k); }); await Z.wait(0.7);
        } p.holds({ rule: false }); p.eve.cut = 0; n.gap = 0.012; a.userData.gone = true; p.pose("ckEats", 0);
        // hers stays in; the other one goes out again, over the edge. Lulu sees which one it is
        n.shot = "over"; p.feel("level"); p.look(head(L)); L.look(n.plate); n.pull = true; await n.goes(n.lap, edge(), 0.9, 0.08, e => { n.reach = e; }); n.who = "lulu"; M.play("dish-give", { vol: 0.25 }); await Z.wait(0.3); n.pull = false; n.shot = "two"; await n.goes(edge(), n.out.clone(), 0.7, 0.02, e => { n.reach = 1 - e; }); L.look(b); L.feel("oh"); n.bigger = true; await Z.wait(0.9); L.look(head(p)); L.feel("smile"); await Z.wait(0.6);
        // they eat. Lulu's shoulder is on its way to the car. Platz only looks at it. It stops a hand's breadth from the paint, and goes home again
        await Z.over(0.4, k => { n.grab = ease(k); }); b.userData.gone = true; n.grab = 0; n.eats = true; await n.bite(1, true); void Z.over(0.8, k => { n.lean = ease(k); }); await Z.wait(0.55); p.look(L.B.handL); p.feel("level"); await Z.wait(0.8); n.closest = n.air; L.feel("oh"); await Z.over(0.35, k => { n.lean = 1 - ease(k); }); L.feel("smile"); p.look(head(L)); await n.bite(2, true);
        L.feel("calm"); await talk.say("emptyapartment", 0.2); p.feel("level"); await Z.wait(0.4); await talk.say("haveacar", 0.1); await Z.wait(0.3); await talk.say("justlook", 0.1); await n.bite(3, false); p.feel("think"); await Z.wait(0.3);
        // and she looks up at the one window with the lamp, for quite a while
        p.look(n.w); L.look(n.w); p.pose("ckLooks", 0.9); n.shot = "both"; await Z.wait(3.6); n.shot = "two"; p.look(head(L)); L.look(head(p)); p.pose("ckTurned", 0.5); p.feel("level"); await Z.wait(0.5); await talk.say("tuesdayfour", 0.1); n.nod_ = true; await Z.wait(1.3); if (!ok(n)) return; n.ended = true; leaves(n.o, 1.0);
    }
    tick(dt) {
        this.t += dt; if (!stage.world.run) talk.tick(dt); if (this.o.card) { if (!this.carded && this.t > 0.15) { this.carded = true; card.chapter(this.o.card); } card.tick(dt); } this.eve.quiet(); this.Z.tick(dt); if (N !== this) return; thumbs.pedals(false); thumbs.stick("off"); const { p, L, car, M, at } = this, sp = talk.speaking(); car.update(dt);
        // whose hands: palms under the rim, on the side each of them stands
        const H = (x, y, z, w, left) => { const q = this.c(x, y, z); return { x: q.x, y: q.y, z: q.z, w, left }; }, y = at.y - 0.004, mine = this.who === "lulu", kn = this.knock || 0, gives = h => { L.hand = h; L.reachOut(); }; L.hand = null; if (mine) gives(H(at.x + 0.055, y, at.z - 0.045, 1, true)); if (kn > 0) gives(H(0.665 + 0.05 * (1 - (this.tap || 0)), 1.23, 0.24, kn, false)); if (this.grab > 0) gives(H(lerp(CK.stands[0] - 0.10, at.x + 0.03, this.grab), at.y + 0.045, at.z + 0.10 * (1 - this.grab), this.grab, false));
        if (this.eats) { const u = this.up_ || 0, m = L.obj.localToWorld(this.v.set(-0.115 + 0.075 * u, 1.04 + 0.19 * u, 0.30 - 0.05 * u)); gives({ x: m.x, y: m.y, z: m.z, w: 1, left: false }); }
        this.held = (this.held || 0) + ((this.pull ? 1 : 0) - (this.held || 0)) * tau(dt, 12); p.hand = this.held > 0.02 ? H(at.x - 0.075, y, at.z + 0.02, this.held, true) : null;
        L.bend = S => { const g = this.reach || 0, l = this.lean || 0; S.chest[0] += 0.10 * g + 0.04 * kn; S.spine[0] += 0.06 * g; S.hips[0] -= 0.09 * l; S.spine[2] += 0.17 * l; S.chest[2] += 0.15 * l; S.head[2] -= 0.12 * l; }; L.update(dt, { talk: sp === "lulu" }); p.update(dt, { sit: true, talk: sp === "platz" }); if (mine && !this.reach) at.copy(this.out); this.holds(); M.to("night-out", 0.30, { tc: 1 }); M.tick();
        if (this.ask && !ctx.paused) { const P = input.pressed || {}; if (P.interact || P.confirm) { P.interact = P.confirm = false; this.pressed = true; } promptAt(glyph("interact"), this.c(0.62, 1.20, 0.25), ctx.camera, 0); this.asked = true; } else if (this.asked) { this.asked = false; HUD.prompt(""); }
    }
    look(dt, cam) {
        const w = +(innerWidth > innerHeight), v = this.v, q = this.q, n = this.shot; this.plate.visible = n !== "glass"; for (const h of this.halves) h.visible = this.plate.visible; this.L.obj.visible = n !== "glass" && n !== "lap"; if (this.near === undefined) this.near = cam.near; this.car.glazed(n === "street" || n === "glass"); this.lamp.intensity = CK.lamp * (n === "street" ? 0.55 : n === "lap" ? 0.42 : n === "both" ? 0.8 : 1); const near = n === "both" ? 0.5 : n === "lap" ? 0.08 : 0.3; if (cam.near !== near) { cam.near = near; cam.updateProjectionMatrix(); }
        if (n === "both") { const S = LENS.both[w], O = this.car.obj, h = this.p.B.head.getWorldPosition(new V3()), c = O.localToWorld(v.set(...S.at)).clone(), up = h.sub(c).normalize().multiplyScalar(1 - S.k).add(q.copy(this.w).sub(c).normalize().multiplyScalar(S.k)); O.worldToLocal(v.copy(c)); O.worldToLocal(q.copy(c).add(up)); lens(cam, O, v, q, S.fov); } else { const S = LENS[n][w]; v.set(...S.at); q.set(...S.to); lens(cam, this.car.obj, v, q, S.fov); }
        this.root.getWorldQuaternion(this.face).invert().multiply(cam.quaternion); this.C.tick(this.face, SPOT[0], SPOT[1], 0.8);
    }
    dispose() { this.finger(); if (this.o.card) card.clear(); if (this.near !== undefined) { ctx.camera.near = this.near; ctx.camera.updateProjectionMatrix(); } this.M.stop(0.6); free("cake"); this.win.free(); this.cloth.geometry.dispose(); for (const f of [this.L, this.p]) { f.bend = null; f.obj.removeFromParent(); if (f.own) f.own.dispose(); } this.car.dispose(); for (const x of this.trash) x.dispose(); this.root.removeFromParent(); this.eve.free(); HUD.prompt(""); }
}
hook("prerender", (dt, cam) => { if (N && ctx.state === "playing") N.look(ctx.paused ? 0 : dt, cam || ctx.camera); }, 50);
export const PLACES = { hmcake: { need, make(W) { N = new Cake(W, make.o || {}); return { T: N, tick: dt => N && N.tick(dt), controls(ctl) { Object.assign(ctl, { throttle: 0, brake: 1, hold: true, steer: 0, boost: false }); ctx.car.vx = ctx.car.vz = 0; }, dispose() { const n = N; N = null; if (n) n.dispose(); } }; } } }, make = { o: {} };
/** what the place opens with next: { then: when it's over (the picture is black, whoever comes next brings it back), from: where in it, card } */
export const opens = (o = {}) => { make.o = { ...o, from: o.from || (o.then ? "" : Q().get("from") || "") }; };
export async function enter(o = {}) { opens(o); stage.extend({ PLACES }); await stage.setup({ place: "hmcake", mirel: "none" }); ctx.cake = { get now() { return N; } }; }
