// features/athome/lasttold.js — 7.9 A, AFTER "told" (docs/next/home/cold.md; what it hangs in: lastpicture.js). Nobody says a word.
// On the shelf a plant as big as a clove, with a seat belt. She looks up. And now the lens does what it has never done: it comes in, past the lamp, turns round, and there's the fourth wall, and in it a big window. Down there, across the street, a small gray car with its light on.
// Four minutes past: it signals and goes. Dark, light, evening, and there it is again; and now Lulu's at the window, and she has stood the lamp next to her. ✋ The little chain: the light goes off and on, once. Down there somebody's face goes dark and light. Five past; it goes.
// Dark, light, evening. ✋ Off and on. And the car's door opens. Behind us the bell rings. ✋ She opens. Somebody small, with a pot.
import * as THREE from "three";
import { gfx } from "../../core/quality.js";
import { readyPlatz, thing, platz } from "../fivemin/platz.js";
import { readyCar } from "../fivemin/platzcar.js";
import { FarStreet } from "./farstreet.js";
import { V3, PI, cl, lerp, soft } from "./stays.js";
import { pot } from "./lobbythings.js";
import { Kit } from "../decor/props.js";
import { letsGo } from "./hand.js";
import { tone, noise } from "./sound.js";
/** Seconds. She looks up · in it goes · round it goes · the window · out through it, closer and closer
 *  the first evening, all of it: she in there, looking up · the clock · off she drives · a day.   The second: ✋ the lamp's chain, at most · it's dark · she sees it come on again · the clock · off, and a shorter day
 *  the third: ✋ the chain, at most · dark · she sees it · the door, one shoe on the road, the pot · the door's shut, the light's out · the window · round again · ✋ the door, at most · it opens · she'd nearly gone again · she comes in */
export const T = { up: 0.8, goes: 2.5, turn: 1.9, window: 0.8, near: 1.9, she: 2.3, clock: 1.6, off: 2.2, day: 2.2, chain: 3.2, out: 0.4, she2: 1.3, clock2: 0.8, off2: 0.8, day2: 1.6, chain2: 2.8, she3: 1.4, shoe: 2.0, shut: 1.5, dark: 0.5, back: 2.0, door: 5, opens: 1.2, nearly: 2.4, in: 2.2 };
const HANGS = 1.17, DOWN = -21, ACROSS = 78, FAR = 3.4 + ACROSS;
export const need = () => Promise.all([readyPlatz("all"), readyCar()]);
/** the sky over there, 0 night … 0.5 day … 1 evening */
const SKY = [[0, "#141C38", "#26305A", "#51486E"], [0.22, "#4A5684", "#C08E8E", "#F0B98A"], [0.45, "#7FB2DE", "#B4D3E8", "#E4EDEC"], [0.68, "#6E8AB8", "#E0A67E", "#F4C07E"], [1, "#141C38", "#26305A", "#51486E"]], DAY = [[0, 0], [0.22, 0.45], [0.45, 1], [0.68, 0.6], [1, 0]];
const between = (L, k) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < k) i++; return [L[i], L[i + 1], cl((k - L[i][0]) / (L[i + 1][0] - L[i][0]))]; };

export class Ending {
    constructor(S) { this.S = S; this.t = 0; this.hand = null; this.pz = -3.6; }
    sets() {
        const S = this.S, own = S.R.own; S.sits(); S.L.pose("sit" + S.pose_, 0); this.street(); this.light(1);
        const g = this.sprig = new THREE.Group(), a = thing("plant"), b = thing("belt"); g.add(a, b); g.scale.setScalar(0.62); S.set.add(g); const at = this.shelf(); g.position.set(...at); g.rotation.y = 0.2;
        const p = this.P = platz(); S.set.add(p.obj); p.obj.visible = false; p.coat(0); p.holds({ pen: 0, book: 0, rule: false }); this.pot = pot(own); S.set.add(this.pot); this.pot.visible = false;
        // (the lamp's chain is here from the beginning: what's made in the middle of it all makes it stand still)
        const k = new Kit(); k.cyl(0.0045, 0.0045, 0.24, "#D9B25C", 0, 0.12, 0, { m: "shiny" }, 6); k.ball(0.022, "#D9B25C", 0, 0, 0, { m: "shiny" }); const c = this.chain = k.build("Chain", { shadow: false }); c.traverse(o => o.geometry && own(o.geometry)); c.visible = false; S.set.add(c);
    }
    /** where something small can stand and be seen */
    shelf() { const S = this.S, T = S.things.filter(q => q.body && !q.flat && q.box.max.y > 0.45 && q.box.max.y < 1.5 && !["lamp", "couch", "bed", "tub", "boat", "spin"].includes(q.kind)).sort((a, b) => Math.abs(a.p.x - S.mid) - Math.abs(b.p.x - S.mid))[0]; return T ? [T.p.x, T.box.max.y, T.p.z] : [S.stove.x + 0.62, S.stove.y, S.stove.z]; }
    street() {
        const S = this.S, own = S.R.own, F = this.F = new FarStreet(own, { low: gfx.tier === "low", across: ACROSS, dim: 0.95 }); F.E.skip("stays"); F.E.update(0.1); F.star.visible = true; F.g.position.set(S.win.x, DOWN, 3.4); S.set.add(F.g); F.g.visible = false; F.star.material.opacity = 1; F.star.scale.setScalar(3); const l = this.inCar = new THREE.PointLight("#FFB45C", 9, 2.6, 1.1); l.position.set(0, 1.12, 0.1);
        // (the car's lamps are always there, at nothing if need be: one lamp more or less in a picture, and the graphics card has to build everything anew; that's two seconds of standing still. So they hang beside the car, not in it, and stay when it goes)
        const G = this.lamps_ = new THREE.Group(); G.matrixAutoUpdate = false; S.set.add(G); G.add(l); const spots = []; F.car.obj.traverse(o => { if (o.isSpotLight) spots.push(o); }); for (const o of spots) G.add(o, o.target); this.spots = spots;
        const c = document.createElement("canvas"); c.width = 4; c.height = 128; this.c2 = c.getContext("2d"); const t = this.tex = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = this.sky = new THREE.Mesh(own(new THREE.PlaneGeometry(900, 260)), own(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false, toneMapped: false, depthWrite: false }))); m.position.set(0, 60, 300); m.rotation.y = PI; m.renderOrder = -1; m.visible = false; S.set.add(m);
        this.mats = new Map(); F.g.traverse(o => { if (o.isMesh && o.name !== "PlatzCar" && !o.isInstancedMesh && o.material.color && (o.parent.name === "Far" || o.material.name === "glow")) for (const q of [].concat(o.material)) if (!this.mats.has(q)) this.mats.set(q, q.color.clone()); });
        const D = F.p.def.poses, low = { ...D.ride }; for (const o of [F.E.cloth, F.E.pack]) o.visible = false; F.car.driver.traverse(o => { if (o !== F.car.driver && o.parent === F.car.driver && o !== F.p.obj) o.visible = false; });
        // on her lap, between her and the wheel, the pot. (lastOut: one leg goes out of the door, k = p.leg)
        const q = this.potC = pot(own); q.scale.setScalar(0.84); F.car.driver.add(q); D.lastPot = { ...low, chest: [0.02, 0.22, 0], live() { } }; D.lastOut = { ...low, chest: [0.04, 0.45, 0], live(S_, t, p) { const k = soft(p.leg || 0); S_.fL = [lerp(0.075, 0.62, k), lerp(-0.03, -0.265, k) + 0.14 * Math.sin(k * PI), lerp(0.50, 0.24, k), lerp(0.06, 0.9, k), 0]; } }; this.wetroad();
        F.p.pose("lastPot", 0); this.grip = 1; for (let i = 0; i < 10; i++) F.p.update(0.05, { sit: true }); this.lit(1); F.goes = false; F.car.clock(7, 4); this.park(0);
    }
    /** It has rained: under every lamp and every window over there a long streak of light lies on the road */
    wetroad() {
        const F = this.F, own = this.S.R.own, c = document.createElement("canvas"); c.width = 1024; c.height = 256; const x = c.getContext("2d"), X = 70, R = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), streak = (u, w, col, a, len) => { const px = (u + X) / (2 * X) * 1024, pw = w / (2 * X) * 1024, g = x.createLinearGradient(0, 256, 0, 256 - 256 * len); g.addColorStop(0, col); g.addColorStop(1, "#000"); x.globalAlpha = a; x.fillStyle = g; for (let i = 0; i < 5; i++) { const k = 1 - i / 5; x.globalAlpha = a * 0.3; x.fillRect(px - pw * k / 2, 256 - 256 * len, pw * k, 256 * len); } };
        x.fillStyle = "#000"; x.fillRect(0, 0, 1024, 256); x.globalCompositeOperation = "lighter"; const sheen = x.createLinearGradient(0, 0, 0, 256); sheen.addColorStop(0, "#0C1226"); sheen.addColorStop(1, "#2B3350"); x.fillStyle = sheen; x.fillRect(0, 0, 1024, 256); for (let u = -X + 7; u < X; u += 14) streak(u, 2.6, "#E0A050", 0.9, 0.85); for (let i = 0; i < 46; i++) streak(-X + R() * 2 * X, 0.7 + R() * 0.8, "#A06A30", 0.5, 0.3 + 0.45 * R());
        const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = this.wet = new THREE.Mesh(own(new THREE.PlaneGeometry(2 * X, 30).rotateX(-PI / 2)), own(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); m.rotation.y = PI; m.scale.x = -1; m.material.side = THREE.DoubleSide; m.position.set(0, -0.15, ACROSS - 13.8); F.g.add(m);
    }
    /** her light in there */
    lit(k) { const F = this.F; this.on_ = k; F.car.lights(this.drives ? 1 : 0, k); F.star.material.opacity = k; F.star.visible = !this.close; F.lit.material.opacity = 0.5 * k; this.inCar.intensity = 9 * k; this.lamps(k); }
    /** the hour, 0 … 1 (SKY): outside, and in her room */
    light(k) {
        this.hour = k; const x = this.c2, [a, b, q] = between(SKY, k), g = x.createLinearGradient(0, 0, 0, 128), c = new THREE.Color(), C = i => "#" + c.set(a[i]).lerp(new THREE.Color(b[i]), q).getHexString(); g.addColorStop(0, C(1)); g.addColorStop(0.55, C(2)); g.addColorStop(0.80, C(3)); g.addColorStop(1, C(3)); x.fillStyle = g; x.fillRect(0, 0, 4, 128); this.tex.needsUpdate = true;
        const [d0, d1, e] = between(DAY, k), d = this.day = lerp(d0[1], d1[1], e); for (const [m, col] of this.mats) m.color.copy(col).multiplyScalar(m.isMeshBasicMaterial ? 1 - 0.80 * d : 1 + 0.7 * d); if (this.wet) this.wet.material.opacity = 1 - 0.85 * d; if (this.night) this.night.set(b[2]).lerp(c.set(a[2]), 1 - q); this.S.dusk = d > 0.002 ? 1 - d * 0.95 : 1;
    }
    /** a day goes by: dark, light, evening. The gray car's gone when it gets light, and in the evening it's there */
    async days(secs, then) { this.gone = true; await this.S.Z.over(secs, k => { this.light(k); if (k > 0.74 && this.gone) { this.comes(); if (then) then(); } }); this.light(1); }
    comes() { this.gone = false; this.k = 0; this.drives = false; this.park(0); this.F.car.obj.visible = true; this.lit(1); }
    /** it pulls out and goes, k metres along */
    park(m) { const F = this.F, o = F.E.obj; o.position.set(m, -0.19, ACROSS - 2.4 * soft(m / 9)); o.rotation.y = PI / 2 + 0.22 * Math.sin(PI * cl(m / 9)); for (const q of [F.star, F.lit]) q.position.x = m; F.star.position.z = o.position.z - 0.9; F.lit.position.z = o.position.z; F.car.steer = m > 0 && m < 9 ? Math.cos(PI * m / 9) * 0.5 : 0; F.p.steer = -F.car.steer; }
    /** she signals, and drives out of the picture; the wet road stays */
    async off(secs, waits, far = false) { const S = this.S, F = this.F, p = F.p; this.grip = 0; p.pose("wheel", waits > 0.3 ? 0.3 : 0); p.look(this.of(0.4, 1.0, 14)); p.feel("level"); F.car.blink = 1; this.drives = true; this.lit(1); this.ticks = true; await S.wait(waits); this.ticks = false; noise(0.7, 0.05, 260); await S.Z.over(secs - waits, k => { const m = (far ? 26 : 8) * k * k; F.car.roll = m; this.park(m); }); F.car.blink = 0; F.car.obj.visible = false; F.lit.material.opacity = 0; this.inCar.intensity = 0; this.lamps(0); }
    // ── down there, close ──
    /** a point of the car's own metres (x > 0 her side, z to the front), as it stands in its spot, in the world */
    of(x, y, z) { return new V3(this.pane + z, DOWN - 0.19 + y, FAR - x); }
    /** out of the room: its own night behind everything, a street lamp next to the car (the hall's light, so that there's never one more than before) */
    near(at, to, fov) { const S = this.S; if (!this.close) { this.close = true; const l = S.hallLight, s = S.set.scene; this.was = { b: s.background, p: l.position.clone(), d: l.distance }; this.night = this.night || new THREE.Color(); this.night.set("#26305A"); s.background = this.night; l.position.copy(this.of(2.6, 3.4, 1.6)); l.distance = 11; l.intensity = 16; } this.F.star.visible = false; this.lens(this.of(...at), this.of(...to), fov); }
    far() { if (!this.close) return; const S = this.S, l = S.hallLight, w = this.was; this.close = false; S.set.scene.background = w.b; l.position.copy(w.p); l.distance = w.d; l.intensity = 0; this.F.star.visible = true; }
    /** she's in there. She looks up at the window, the pot on her lap */
    she(mood) { const p = this.F.p, w = this.S.wide; this.lit(1); this.grip = 1; p.pose("lastPot", 0); p.feel(mood); p.look(new V3(this.S.win.x, 1.7, 3)); this.near(w ? [2.30, 1.98, 1.02] : [2.42, 2.04, 1.06], w ? [0.44, 0.96, 0.08] : [0.44, 0.95, 0.10], w ? 30 : 42); }
    /** The clock in her dashboard, the wheel, her hand on it */
    clock(m) { const S = this.S, F = this.F, C = F.car; F.p.pose("wheel", 0); F.p.look(null); this.grip = 0; C.clock(7, m); C.obj.updateWorldMatrix(true, true); const l = C.obj.worldToLocal(C.B.hourhand.getWorldPosition(new V3())); this.dial = l; this.near([l.x - 0.14, l.y + 0.27, l.z - 0.88], [l.x + (S.wide ? 0.09 : 0.13), l.y - 0.02, l.z], S.wide ? 34 : 58); this.inCar.intensity = 1.2; this.lamps(0.35); this.shown = m; }
    /** The third time: the door, one shoe on the road, the pot; and the door's shut, and there's no light in it any more */
    async gets_() {
        const S = this.S, F = this.F, p = F.p, w = S.wide; this.near(w ? [2.25, 0.62, -0.85] : [2.5, 0.72, -1.0], [0.80, w ? 0.36 : 0.40, 0.22], w ? 34 : 46); p.pose("lastOut", 0); p.leg = 0; this.lift = 0; p.wear({ thighs: true }); F.car.to("doorL", 1, 0.55); noise(0.05, 0.14, 800); tone(150, 0.06, "triangle", 0.08, 110); await S.wait(0.35); await S.Z.over(0.55, k => { p.leg = k; }); noise(0.03, 0.12, 520); tone(240, 0.03, "triangle", 0.05, 160); this.stepped = true; await S.wait(0.2); await S.Z.over(0.6, k => { this.lift = soft(k); }); await S.wait(T.shoe - 1.7);
        // she's out
        this.near(w ? [3.6, 1.20, 1.75] : [4.0, 1.25, 1.9], w ? [0.95, 0.82, -0.45] : [1.05, 0.80, -0.78], w ? 30 : 42); F.p.obj.visible = this.potC.visible = false; const o = this.of(1.20, 0, -0.98); this.where = { x: o.x, y: o.y, z: o.z, ry: PI }; this.P.pose("stand", 0); this.P.feel("level"); this.P.look(new V3(S.win.x, 1.7, 3)); F.car.open.doorL = 0.75; F.car.to("doorL", 0, 0.38); await S.wait(0.38); noise(0.05, 0.22, 380); tone(110, 0.07, "triangle", 0.14, 70); await S.wait(0.25); this.lit(0); noise(0.02, 0.05, 1500); await S.wait(T.shut - 0.63); this.where = null;
    }
    // ── the lens ──
    /** Where it stops inside: nothing tall next to it, and the window before it */
    spot() { const S = this.S, tall = S.things.filter(q => q.body && q.box.max.y > 1.35), x0 = S.win.x, me = S.life.p; let b = [x0, -0.6], d = 1e9; for (let u = -1.2; u <= 1.21; u += 0.2) for (let z = -1.8; z <= 0.3; z += 0.15) { if (Math.abs(x0 + u - me.x) < 1.0 && z < me.z + 0.6) continue;          /* (not with her head at the lower edge) */ if (tall.some(q => Math.hypot(q.p.x - x0 - u, q.p.z - z) < 0.55 + Math.max(q.box.max.x, q.box.max.z))) continue; const e = Math.abs(u) + Math.abs(z + 1.35); if (e < d) { d = e; b = [x0 + u, z]; } } return new V3(b[0], 1.98, b[1]); }
    car_() { return this.F.car.obj.getWorldPosition(new V3()).setY(DOWN + 0.6); }
    lens(p, to, fov) { this.S.eye(c => { c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(to); c.fov = fov; }); }
    async inside() {
        const S = this.S, F_ = this.F, A = S.stands, p0 = A.p.clone(), f0 = A.fov, a0 = new THREE.Euler().setFromQuaternion(A.q, "YXZ"), B = this.at = this.spot(), f1 = this.f1 = S.wide ? 50 : 64, down = -0.17, e = new THREE.Euler(0, 0, 0, "YXZ"); this.F.g.visible = this.sky.visible = true; S.front_[S.front_.length - 1].visible = true; let z = p0.z;
        { const x = B.x - S.win.x, w = S.win.w; this.pane = S.win.x + (x > 0 ? 1 : -1) * w / 8; F_.g.position.x = this.pane; this.zo = this.car_(); } const L = S.lamp_, way = L && L.p.x > B.x ? -1 : 1;
        // in it goes, and past the lamp round to the window
        const yl = (() => { if (L) { const y = Math.atan2(B.x - L.p.x, lerp(p0.z, B.z, 0.7) - L.p.z); if (y * way > 0.5 && y * way < 2.6) return y; } return way * PI / 2; })(), yaw = r => { const a = a0.y, b = yl, c = way * PI; return r < 0.5 ? lerp(a, b, (2 * r) ** 1.4) : lerp(c, b, (2 - 2 * r) ** 1.4); }, put = (c, u, r) => { const q = soft(u), h = soft(cl(u * 1.35)); c.position.set(lerp(p0.x, B.x, h), lerp(p0.y, B.y, q), lerp(p0.z, B.z, q)); const d = Math.sin(PI * r); e.set(lerp(lerp(a0.x, -0.10, q), down, soft(r)) - 0.10 * d, yaw(r), 0); c.quaternion.setFromEuler(e); c.fov = lerp(f0, f1, q); z = c.position.z; }; let u = 0, r = 0; S.eye(c => put(c, u, r));
        const turn = async () => { await S.when(() => u > 0.24, T.goes); if (S.calm) { await S.when(() => u >= 1, T.goes); r = 1; return; } await S.Z.over(T.turn, k => { r = k; if (!S.walled && z < 2.5) S.wall(true); }); S.wall(true); };
        await Promise.all([S.Z.over(T.goes, k => { u = k; }), turn()]); S.wall(true);
    }
    /** through the glass, closer and closer: k 0 the whole window … 1 the car */
    zoom(k) { const S = this.S, q = soft(k), w = this.zo, p = new V3(lerp(this.at.x, this.pane, soft(cl(k * 1.5))), lerp(this.at.y, 1.92, q), lerp(this.at.z, 3.7, q)), to = new V3(this.at.x, this.at.y - Math.tan(0.17) * 80, this.at.z + 80).lerp(w, soft(cl(k * 1.4))); this.lens(p, to, Math.exp(lerp(Math.log(this.f1), Math.log(S.wide ? 8 : 11), q))); this.k_ = k; }
    async moves(to, secs) { const a = this.k_; await this.S.Z.over(secs, k => this.zoom(lerp(a, to, soft(k)))); }
    /** the little lamp over the mirror (platzpark.js) */
    lamps(k) { for (const o of this.spots) o.intensity = k; }
    tock() { tone(1900, 0.03, "square", 0.02, 1500); noise(0.02, 0.05, 2600); }
    /** a day goes by outside her window */
    async day_(secs, then) { this.far(); this.zoom(0.42); await this.days(secs, then); }
    // ── the lamp ──
    /** She has carried it over to the window: it, and she beside it, and between the two of them, far down, the gray car. (Whoever has no lamp that stands on the floor has the disco ball: that hangs there then) */
    brings() {
        const S = this.S, T = this.lamp = [S.lamp_, ...S.lampsOf()].find(q => q && q.kind === "lamp" && q.body && q.it.how === "floor") || S.lamp_, x = this.pane, z = S.win.z - 0.42, at = { x: x + 0.34, z }; this.beside = [x - 0.36, z - 0.12];
        if (T) { const b = T.body; this.was_ = { x: T.p.x, z: T.p.z, on: T.on }; if (b) { b.x = at.x; b.z = at.z; b.vx = b.vz = 0; } T.p.x = at.x; T.p.z = at.z; if (T.aim) { T.aim.x = at.x; T.aim.z = at.z; } T.on = true; }
        const c = this.chain; c.position.set(at.x - 0.13, HANGS, at.z - 0.10); this.inset = true; c.scale.y = T && T.kind !== "lamp" ? 1.80 : 1;          /* (the ball hangs higher than a lamp's shade) */ this.pull = 0;
        // (what stands in the way of this one picture isn't in it)
        this.hid = S.things.filter(q => q !== T && q.g.visible && !q.flat && !q.wall && (Math.abs(q.p.x - x) < 0.55 + Math.max(q.box.max.x, q.box.max.z) && q.p.z > -2.6 && (q.box.max.y > 1.0 || q.hang) || Math.hypot(q.p.x - x, q.p.z - z) < 0.75 + Math.max(q.box.max.x, q.box.max.z)));
    }
    /** the picture of it: over her shoulder and down */
    atlamp() {
        const S = this.S, H = S.life, w = S.wide; if (!this.inset) this.brings(); S.sat_ = null; S.pose_ = ""; Object.assign(H, { on_: null, next: null, path: [], phase: "still", sat: 0, leaving: false, lying: false, flat_: false, wait: 1e9 }); H.p.x = this.beside[0]; H.p.z = this.beside[1]; H.h = 0.25; S.L.pose("stand", 0); S.L.look(this.car_()); S.life.mood = "calm"; for (const q of this.hid) q.g.visible = false; this.inroom = true; this.pull = 0; this.F.star.visible = true;
        const at = new V3(this.pane, 2.15, S.win.z - 4.9); this.lens(at, new V3(this.pane, w ? 1.22 : 1.08, S.win.z), w ? 24 : 33); this.F.star.scale.setScalar(5.5);
    }
    /** ✋ The chain: off. (On it goes again in the next picture, which is the one from down there.) Whoever does nothing: she does it herself */
    async pulls(most, day) {
        const S = this.S, c = this.chain, hit = S.hand(() => c.getWorldPosition(new V3()), most); void S.Z.over(0.35, k => { this.tug = soft(k); }); S.L.look(c.position.clone()); await hit; await day; await S.Z.over(0.10, k => { this.pull = k; }); this.switch_(false); this.pulled = (this.pulled || 0) + 1; S.L.look(this.car_()); await S.wait(T.out); this.tug = 0; S.L.hand = null; this.inroom = false; this.F.star.scale.setScalar(3); for (const q of this.hid) q.g.visible = true;
    }
    switch_(on) { const T = this.lamp; if (T) T.on = on; this.dim = on ? 1 : 0; tone(on ? 1250 : 900, 0.025, "square", 0.05); noise(0.02, 0.08, 2600); }
    /** an evening with the lamp in it: the day goes by, and the last bit of it is already the room */
    async signs(day, most) { let go; const there = new Promise(q => { go = q; }), d = this.day_(day, () => { this.atlamp(); go(); }); await there; await this.pulls(most, d); }
    /** down there: her face is dark, and then it isn't */
    async sees(mood, secs) { this.face = 0; this.she("think"); await this.S.wait(0.34); this.switch_(true); await this.S.Z.over(0.12, k => { this.face = k; }); this.F.p.feel("oh"); await this.S.wait(0.55); this.F.p.feel(mood); await this.S.wait(secs - 1.01); this.face = null; }
    /** the lamp's back where it stood */
    puts() { const T = this.lamp, w = this.was_; if (!this.inset) return; this.put_ = true; if (this.ball) this.ball.emissiveIntensity = 0.22; this.chain.visible = false; this.S.L.obj.visible = true; if (T && w) { T.g.visible = true; if (T.body) { T.body.x = w.x; T.body.z = w.z; } T.p.x = w.x; T.p.z = w.z; if (T.aim) { T.aim.x = w.x; T.aim.z = w.z; } T.on = w.on; } this.dim = 1; }
    async plays() {
        const S = this.S, F = this.F; S.L.look(new V3(S.life.p.x, 1.6, 4)); S.L.feel && S.L.feel("calm"); await S.wait(T.up); await this.inside(); await S.wait(T.window); await S.Z.over(T.near, k => this.zoom(k));
        // the first evening: she looks up at the window, she looks at the clock, she goes
        this.she("think"); await S.wait(T.she); this.clock(3.9); await S.wait(0.7); this.clock(4); this.tock(); await S.wait(T.clock - 0.7); this.far(); this.zoom(1); await this.off(T.off, 0.8, true);
        // the second: the lamp, off and on. She sees it. But it's five past
        await this.signs(T.day, T.chain); await this.sees("level", T.she2); this.clock(5); this.tock(); await S.wait(T.clock2); this.she("level"); await this.off(T.off2, 0.1);
        // the third: off and on. She doesn't look at the clock any more
        await this.signs(T.day2, T.chain2); await this.sees("held", T.she3); await this.gets_(); this.far(); F.star.visible = false; this.zoom(1); await S.wait(T.dark); this.out = true;
        // and behind us the bell
        S.bell(0.9); this.puts(); this.stands(); const home = this.home(), back = T.back; await S.Z.over(0.7, k => this.zoom(1 - k)); if (S.calm) this.lens(home.p, home.to, home.fov); else { const a = this.at, q0 = S.set.camera.quaternion.clone(), e0 = new THREE.Euler().setFromQuaternion(q0, "YXZ"), c = new THREE.PerspectiveCamera(); c.position.copy(home.p); c.lookAt(home.to); const e1 = new THREE.Euler().setFromQuaternion(c.quaternion, "YXZ"), e = new THREE.Euler(0, 0, 0, "YXZ"), y1 = e1.y + (e1.y < e0.y ? 2 * PI : 0), y = y1 - e0.y > 4.5 ? y1 - 2 * PI : y1; let k = 0; S.eye(m => { const q = soft(k); m.position.lerpVectors(a, home.p, q); m.quaternion.setFromEuler(e.set(lerp(e0.x, e1.x, q), lerp(e0.y, y, q), 0)); m.fov = lerp(this.f1, home.fov, q); }); await S.Z.over(back, u => { k = u; }); }
        this.lens(home.p, home.to, home.fov); F.g.visible = this.sky.visible = false; const knob = () => new V3(S.doorX + 0.39, 1.10, -2.66); S.L.look(knob()); await S.hand(knob, T.door);
        // she opens. Somebody small, with a pot
        this.hand = 0; await S.Z.over(0.4, k => { this.hand = soft(k); }); noise(0.06, 0.12, 900); tone(196, 0.07, "triangle", 0.10, 150); const p = this.P; this.pz = -3.62; this.here = true; this.ry = 1.25; p.look(null); p.feel("level"); await S.Z.over(T.opens, k => { S.opens(soft(k)); S.hallLight.position.z = -3.19; this.hand = 1 - soft(cl(k * 2.5 - 0.6)); }); this.hand = null; S.L.look(p.B.head); S.life.mood = "calm";
        const push = (a, b, secs) => S.Z.over(secs, k => { const q = lerp(a, b, soft(k)); this.lens(home.p, home.to.clone().add(new V3(-0.14 * q, 0.05 * q, 0)), home.fov * (1 - 0.22 * q)); }); void push(0, 1, 1.6);
        // (she has never rung a bell before. She'd nearly gone again: she turns back, she sets the pot straight, and only then she looks up)
        p.look(S.L.B.head); p.feel("oh"); await S.wait(0.25); await S.Z.over(0.55, k => { this.ry = 1.25 * (1 - soft(k)); }); await S.wait(0.2); S.life.mood = "smile"; p.feel("busy"); p.look(this.pot); await S.Z.over(0.7, k => { this.turnd = 0.5 * soft(k); }); noise(0.03, 0.05, 1700); await S.wait(0.1); p.look(S.L.B.head); p.feel("held"); await S.wait(T.nearly - 1.8); p.feel("content"); S.seen_(); const from = this.pz, to = -2.05; void push(1, 0.35, T.in); const l = S.hallLight, z0 = l.position.z; void S.Z.over(T.in, k => { const q = soft(k); l.position.z = lerp(z0, -1.85, q); l.position.x = S.doorX + lerp(0.35, -0.50, q); l.intensity = lerp(7, 5, q); }); await S.Z.over((to - from) / 0.75, k => { this.pz = lerp(from, to, k); this.walk = k < 1 ? 0.75 : 0; }); this.walk = 0; await S.wait(1.2);
    }
    /** She's up and by the door before the lens has come round */
    stands() { const S = this.S, H = S.life, X = S.doorX; S.sat_ = null; S.pose_ = ""; Object.assign(H, { on_: null, next: null, path: [], phase: "still", sat: 0, leaving: false, lying: false, flat_: false, wait: 1e9 }); let b = [X + 0.84, -1.95], d = 1e9; for (let u = 0.72; u <= 1.25; u += 0.08) for (let z = -2.3; z <= -1.4; z += 0.1) { if (H.full(X + u, z, {})) continue; const e = Math.abs(u - 0.84) + Math.abs(z + 1.95); if (e < d) { d = e; b = [X + u, z]; } } H.p.x = b[0]; H.p.z = b[1]; H.h = Math.atan2(X - b[0], -2.75 - b[1]); S.L.pose("stand", 0); S.L.look(null); }
    /** from over by the window, back at her door: she on the right, the lamp wherever it is */
    home() { const S = this.S, X = S.doorX + 0.30, tall = S.things.filter(q => q.body && q.box.max.y > 0.95), w = S.wide; let b = null, d = 1e9; for (let u = -1.4; u <= 1.41; u += 0.2) for (let z = 0.7; z <= 2.3; z += 0.2) { const x = X + u; if (Math.abs(x - S.win.x) > 2.7) continue; let c = Math.abs(u + 0.4) * 0.6 + Math.abs(z - 1.7); for (let k = 0; k <= 0.9; k += 0.1) if (tall.some(q => Math.hypot(q.p.x - lerp(x, X, k), q.p.z - lerp(z, -2.5, k)) < 0.35 + Math.max(q.box.max.x, q.box.max.z) * 0.6)) c += 1; if (c < d) { d = c; b = [x, z]; } } return { p: new V3(b[0], 1.62, b[1]), to: new V3(X, 1.02, -2.5), fov: w ? 36 : 50 }; }
    /** Platz, the pot between her hands; Lulu's hand on the door */
    folk(dt) {
        const S = this.S, p = this.P, L = S.L, W = this.where || this.here && { x: S.doorX - 0.02, y: 0.004, z: this.pz, ry: this.ry || 0 }; p.obj.visible = this.pot.visible = !!W; if (W) { p.obj.position.set(W.x, W.y, W.z); p.obj.rotation.y = W.ry; p.obj.updateMatrixWorld(true); const a = this.turnd || 0; this.pot.position.copy(p.obj.localToWorld(new V3(0, 0.70, 0.30))); this.pot.rotation.y = W.ry - 0.5 + a; this.holds(p, this.pot, 0.160, 0.10, a * 0.5); p.update(dt, { walk: this.walk || 0 }); }
        if (this.hand > 0) { const a = 1.75 * S.ajar_, x = S.doorX - 0.48 + 0.87 * Math.cos(a), z = -2.72 + 0.87 * Math.sin(a); L.hand = { x, y: 1.0, z: z + 0.10, w: this.hand, left: false }; L.reachOut(); }
        // (at the window: her left hand on the chain, the elbow low)
        if (this.inset) this.chain.position.y = HANGS - 0.055 * (this.pull || 0); if (this.inroom && this.tug > 0) { const c = this.chain.position; L.hand = { x: c.x - 0.02, y: c.y, z: c.z - 0.03, w: this.tug, left: true }; L.reachOut(); }
        if (this.inset && !this.put_) { S.L.obj.visible = !!this.inroom; if (this.lamp) this.lamp.g.visible = !!this.inroom; this.chain.visible = !!this.inroom; }          /* (in the pictures of the street nobody stands before the lens) */
        if (this.inroom) { const d = this.dim == null ? 1 : this.dim, T = this.lamp, good = T && T.kind === "lamp"; this.dk = (this.dk ?? 1) + (d - (this.dk ?? 1)) * (1 - Math.exp(-dt * 22)); S.set.hemi.intensity *= lerp(0.45, 1, this.dk); S.set.sun.intensity *= lerp(0.5, 1, this.dk); if (T) for (const l of S.lights) if (good && Math.abs(l.position.x - T.p.x) < 0.3) l.position.z = T.p.z - 0.40;
            // (the ball has no light of its own: here it gets a warm one, and shines)
            if (T && !good) { const l = S.lights[0]; l.color.set("#FFD0A0"); l.position.set(T.p.x, 1.45, T.p.z - 0.45); l.intensity = 7 * this.dk; if (T.piece) T.piece.obj.traverse(o => { if (o.material && o.material.emissive && o.material.metalness > 0.5) { this.ball = o.material; o.material.emissiveIntensity = lerp(0.05, 0.9, this.dk); } }); }
        }
        // her lamp, as it falls on a face down there
        if (this.close && this.face != null) S.hallLight.intensity = lerp(1.5, 26, this.face);
    }
    /** both palms on it, left and right */
    holds(p, pot, r, y, a = 0) { p.obj.updateWorldMatrix(true, false); const m = p.obj.worldToLocal(pot.getWorldPosition(new V3())); for (const [k, g] of [["hand", 1], ["hand2", -1]]) { const h = p.obj.localToWorld(new V3(m.x + r * g * Math.cos(a), m.y + y, m.z - r * g * Math.sin(a))); p[k] = { x: h.x, y: h.y, z: h.z, w: 1, left: g > 0, g: 0.4 }; } }
    /** she in the car */
    inCar_(dt) { const F = this.F, p = F.p, q = this.potC, k = this.lift || 0; if (!this.close || !p.obj.visible) return; q.position.set(lerp(0, 0.62, k), lerp(0.53, 0.62, k), lerp(0.165, 0.20, k)); if (this.grip) this.holds(p, q, 0.135, 0.08); else p.hand = p.hand2 = null; p.update(dt, { sit: true }); }
    every(dt) { this.t += dt; this.inCar_(dt); this.F.car.obj.updateWorldMatrix(true, false); this.lamps_.matrix.copy(this.F.car.obj.matrixWorld); this.folk(dt); const F = this.F; if (F.g.visible) F.update(dt); if (this.ticks && (this.tk = (this.tk || 0) - dt) < 0) { this.tk = 0.42; tone(this.tq = this.tq === 900 ? 760 : 900, 0.02, "square", 0.012); } }
    away() { letsGo(this.P); letsGo(this.F.p);          /* (their bones' pictures, and the bodies that are only theirs; the parked cars' shape) */ this.F.cars.geometry.dispose(); this.F.dispose(); }
}
