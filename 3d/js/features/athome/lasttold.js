// features/athome/lasttold.js — 7.9 A, AFTER "told" (docs/next/home/cold.md; what it hangs in: lastpicture.js). Nobody says a word.
// On the shelf a plant as big as a clove, with a seat belt. She looks up. And now the lens does what it has never done: it comes in, past the lamp, turns round, and there's the fourth wall, and in it a big window. Down there, across the street, a small gray car with its light on.
// Four minutes past: it signals and goes. Dark, light, evening, and there it is again. Five past. Dark, light, evening. Six past, and the light in it goes out. Behind us the bell rings. ✋ She opens. Somebody small, with a pot.
import * as THREE from "three";
import { gfx } from "../../core/quality.js";
import { readyPlatz, thing, platz } from "../fivemin/platz.js";
import { readyCar } from "../fivemin/platzcar.js";
import { FarStreet } from "./farstreet.js";
import { V3, PI, cl, lerp, soft } from "./stays.js";
import { pot } from "./lobbythings.js";
import { tone, noise } from "./sound.js";
/** Seconds: she looks up · in it goes · round it goes · the window · closer and closer · on the clock · off it drives · a day · the last look at the clock · the light's out · round again · ✋ the door, at most · it opens · she comes in */
export const T = { up: 1.0, goes: 3.6, turn: 3.0, window: 1.5, near: 2.2, clock: 1.7, off: 3.4, day: 3.0, last: 2.2, out: 1.4, back: 2.4, door: 5, opens: 1.3, in: 2.6 };
const DOWN = -21, ACROSS = 78, FAR = 3.4 + ACROSS;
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
    }
    /** where something small can stand and be seen */
    shelf() { const S = this.S, T = S.things.filter(q => q.body && !q.flat && q.box.max.y > 0.45 && q.box.max.y < 1.5 && !["lamp", "couch", "bed", "tub", "boat", "spin"].includes(q.kind)).sort((a, b) => Math.abs(a.p.x - S.mid) - Math.abs(b.p.x - S.mid))[0]; return T ? [T.p.x, T.box.max.y, T.p.z] : [S.stove.x + 0.62, S.stove.y, S.stove.z]; }
    street() {
        const S = this.S, own = S.R.own, F = this.F = new FarStreet(own, { low: gfx.tier === "low", across: ACROSS, dim: 0.42 }); F.E.skip("stays"); F.E.update(0.1); F.star.visible = true; F.g.position.set(S.win.x, DOWN, 3.4); S.set.add(F.g); F.g.visible = false; F.star.material.opacity = 1; F.star.scale.setScalar(3); const l = this.inCar = new THREE.PointLight("#FFB45C", 9, 2.6, 1.1); l.position.set(0, 1.12, 0.1); F.car.obj.add(l);
        const c = document.createElement("canvas"); c.width = 4; c.height = 128; this.c2 = c.getContext("2d"); const t = this.tex = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const m = this.sky = new THREE.Mesh(own(new THREE.PlaneGeometry(900, 260)), own(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, fog: false, toneMapped: false, depthWrite: false }))); m.position.set(0, 60, 300); m.rotation.y = PI; m.renderOrder = -1; m.visible = false; S.set.add(m);
        this.mats = new Map(); F.g.traverse(o => { if (o.isMesh && o.name !== "PlatzCar" && !o.isInstancedMesh && o.material.color && (o.parent.name === "Far" || o.material.name === "glow")) for (const q of [].concat(o.material)) if (!this.mats.has(q)) this.mats.set(q, q.color.clone()); });
        F.p.pose("wheel", 0); for (let i = 0; i < 10; i++) F.p.update(0.05, { sit: true }); this.lit(1); F.goes = false;
    }
    /** her light in there */
    lit(k) { const F = this.F; this.on_ = k; F.car.lights(this.drives ? 1 : 0, k); F.star.material.opacity = k; F.lit.material.opacity = 0.5 * k; this.inCar.intensity = 9 * k; if (F.E.lampAt) F.car.obj.traverse(o => { if (o.isSpotLight) o.intensity = k; }); }
    /** the hour, 0 … 1 (SKY): outside, and in her room */
    light(k) {
        this.hour = k; const x = this.c2, [a, b, q] = between(SKY, k), g = x.createLinearGradient(0, 0, 0, 128), c = new THREE.Color(), C = i => "#" + c.set(a[i]).lerp(new THREE.Color(b[i]), q).getHexString(); g.addColorStop(0, C(1)); g.addColorStop(0.55, C(2)); g.addColorStop(0.80, C(3)); g.addColorStop(1, C(3)); x.fillStyle = g; x.fillRect(0, 0, 4, 128); this.tex.needsUpdate = true;
        const [d0, d1, e] = between(DAY, k), d = this.day = lerp(d0[1], d1[1], e); for (const [m, col] of this.mats) m.color.copy(col).multiplyScalar(m.isMeshBasicMaterial ? 1 - 0.80 * d : 1 + 2.6 * d); this.S.dusk = d > 0.002 ? 1 - d * 0.95 : 1;
    }
    /** a day goes by: dark, light, evening. The gray car's gone when it gets light, and in the evening it's there */
    async days(secs) { this.gone = true; await this.S.Z.over(secs, k => { this.light(k); if (k > 0.74 && this.gone) this.comes(); }); this.light(1); }
    comes() { this.gone = false; this.k = 0; this.drives = false; this.park(0); this.F.car.obj.visible = this.F.p.obj.visible = true; this.lit(1); }
    /** it pulls out and goes, k metres along */
    park(m) { const F = this.F, o = F.E.obj; o.position.set(-m, -0.19, ACROSS - 2.4 * soft(m / 9)); o.rotation.y = -PI / 2 - 0.22 * Math.sin(PI * cl(m / 9)); for (const q of [F.star, F.lit]) q.position.x = -m; F.star.position.z = o.position.z - 0.9; F.lit.position.z = o.position.z; }
    async off(secs) { const S = this.S, F = this.F; F.car.blink = 1; this.drives = true; this.lit(1); this.ticks = true; await S.wait(1.0); this.ticks = false; await S.Z.over(secs - 1.0, k => { const m = 46 * k * k; F.car.roll = m; this.park(m); if (k > 0.45) F.car.blink = 0; }); F.car.blink = 0; }
    // ── the lens ──
    /** Where it stops inside: nothing tall next to it, and the window before it */
    spot() { const S = this.S, tall = S.things.filter(q => q.body && q.box.max.y > 1.35), x0 = S.win.x, me = S.life.p; let b = [x0, -0.6], d = 1e9; for (let u = -1.2; u <= 1.21; u += 0.2) for (let z = -1.8; z <= 0.3; z += 0.15) { if (Math.abs(x0 + u - me.x) < 1.0 && z < me.z + 0.6) continue;          /* (not with her head at the lower edge) */ if (tall.some(q => Math.hypot(q.p.x - x0 - u, q.p.z - z) < 0.55 + Math.max(q.box.max.x, q.box.max.z))) continue; const e = Math.abs(u) + Math.abs(z + 1.35); if (e < d) { d = e; b = [x0 + u, z]; } } return new V3(b[0], 1.98, b[1]); }
    car_() { return this.F.car.obj.getWorldPosition(new V3()).setY(DOWN + 0.6); }
    lens(p, to, fov) { this.S.eye(c => { c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(to); c.fov = fov; }); }
    async inside() {
        const S = this.S, F_ = this.F, A = S.stands, p0 = A.p.clone(), f0 = A.fov, a0 = new THREE.Euler().setFromQuaternion(A.q, "YXZ"), B = this.at = this.spot(), f1 = this.f1 = S.wide ? 50 : 64, down = -0.17, e = new THREE.Euler(0, 0, 0, "YXZ"); this.F.g.visible = this.sky.visible = true; S.front_[S.front_.length - 1].visible = true; let z = p0.z;
        { const x = B.x - S.win.x, w = S.win.w; this.pane = S.win.x + (x > 0 ? 1 : -1) * w / 8; F_.g.position.x = this.pane; this.zo = this.car_(); } const L = S.lamp_, way = L && L.p.x > B.x ? -1 : 1;
        // in it goes …
        const put = (c, u, r) => { const q = soft(u), h = soft(cl(u * 1.35)); c.position.set(lerp(p0.x, B.x, h), lerp(p0.y, B.y, q), lerp(p0.z, B.z, q)); e.set(lerp(lerp(a0.x, -0.10, q), down, soft(r)), a0.y * (1 - q) + way * PI * soft(r), 0); c.quaternion.setFromEuler(e); c.fov = lerp(f0, f1, q); z = c.position.z; }; let u = 0, r = 0; S.eye(c => put(c, u, r));
        const turn = async () => { await S.when(() => u > 0.55, T.goes); if (z < 2.5) S.wall(true); if (S.calm) { await S.when(() => u >= 1, T.goes); r = 1; return; } await S.Z.over(T.turn, k => { r = k; if (!S.walled && z < 2.5) S.wall(true); }); S.wall(true); };
        await Promise.all([S.Z.over(T.goes, k => { u = k; }), turn()]); S.wall(true);
    }
    /** through the glass, closer and closer: k 0 the whole window … 1 the car */
    zoom(k) { const S = this.S, q = soft(k), w = this.zo, p = new V3(lerp(this.at.x, this.pane, q), lerp(this.at.y, 1.72, q), lerp(this.at.z, 2.25, q)), to = new V3(this.at.x, this.at.y - Math.tan(0.17) * 80, this.at.z + 80).lerp(w, soft(cl(k * 1.4))); this.lens(p, to, Math.exp(lerp(Math.log(this.f1), Math.log(S.wide ? 7 : 10), q))); this.k_ = k; }
    async moves(to, secs) { const a = this.k_; await this.S.Z.over(secs, k => this.zoom(lerp(a, to, soft(k)))); }
    /** the clock in her dashboard */
    clock(m) { const S = this.S, C = this.F.car; C.clock(7, m); C.obj.updateWorldMatrix(true, true); const a = C.B.hourhand.getWorldPosition(new V3()), l = C.obj.worldToLocal(a.clone()), at = C.obj.localToWorld(l.clone().add(new V3(-0.03, 0.05, -0.27))); this.lens(at, a, S.wide ? 30 : 40); this.shown = m; }
    tock() { tone(1900, 0.03, "square", 0.02, 1500); noise(0.02, 0.05, 2600); }
    async plays() {
        const S = this.S, F = this.F; S.L.look(new V3(S.life.p.x, 1.6, 4)); S.L.feel && S.L.feel("calm"); await S.wait(T.up); await this.inside(); await S.wait(T.window); await S.Z.over(T.near, k => this.zoom(k));
        this.clock(3.9); await S.wait(0.6); this.clock(4); this.tock(); await S.wait(T.clock - 0.6); this.zoom(0.80); await this.off(T.off); void this.moves(0.42, 1.0); await this.days(T.day); await S.wait(0.2); await this.moves(0.92, 0.9);
        this.clock(4.9); await S.wait(0.6); this.clock(5); this.tock(); await S.wait(T.clock - 0.6); this.zoom(0.80); await this.off(T.off * 0.75); void this.moves(0.42, 0.8); await this.days(T.day * 0.8); await S.wait(0.2); await this.moves(0.92, 0.8);
        this.clock(5.9); await S.wait(0.6); this.clock(6); this.tock(); await S.wait(T.last - 0.6); this.zoom(0.80); await S.wait(0.7); this.lit(0); noise(0.04, 0.05, 700); await S.wait(T.out); this.out = true;
        // and behind us the bell
        S.bell(0.9); this.stands(); const home = this.home(), back = T.back; await S.Z.over(0.9, k => this.zoom(0.80 * (1 - k))); if (S.calm) this.lens(home.p, home.to, home.fov); else { const a = this.at, q0 = S.set.camera.quaternion.clone(), e0 = new THREE.Euler().setFromQuaternion(q0, "YXZ"), c = new THREE.PerspectiveCamera(); c.position.copy(home.p); c.lookAt(home.to); const e1 = new THREE.Euler().setFromQuaternion(c.quaternion, "YXZ"), e = new THREE.Euler(0, 0, 0, "YXZ"), y1 = e1.y + (e1.y < e0.y ? 2 * PI : 0), y = y1 - e0.y > 4.5 ? y1 - 2 * PI : y1; let k = 0; S.eye(m => { const q = soft(k); m.position.lerpVectors(a, home.p, q); m.quaternion.setFromEuler(e.set(lerp(e0.x, e1.x, q), lerp(e0.y, y, q), 0)); m.fov = lerp(this.f1, home.fov, q); }); await S.Z.over(back, u => { k = u; }); }
        F.g.visible = this.sky.visible = false; const knob = () => new V3(S.doorX + 0.39, 1.10, -2.66); S.L.look(knob()); await S.hand(knob, T.door);
        // she opens. Somebody small, with a pot
        this.hand = 0; await S.Z.over(0.4, k => { this.hand = soft(k); }); noise(0.06, 0.12, 900); tone(196, 0.07, "triangle", 0.10, 150); const p = this.P; this.pz = -3.62; this.here = true; p.look(S.L.B.head); await S.Z.over(T.opens, k => { S.opens(soft(k)); this.hand = 1 - soft(cl(k * 2.5 - 0.6)); }); this.hand = null; S.L.look(p.B.head); S.life.mood = "smile"; await S.wait(0.9); p.feel("content"); S.seen_(); const from = this.pz, to = -2.05; await S.Z.over((to - from) / 0.75, k => { this.pz = lerp(from, to, k); this.walk = k < 1 ? 0.75 : 0; }); this.walk = 0; await S.wait(1.2);
    }
    /** She's up and by the door before the lens has come round */
    stands() { const S = this.S, H = S.life, X = S.doorX; S.sat_ = null; S.pose_ = ""; Object.assign(H, { on_: null, next: null, path: [], phase: "still", sat: 0, leaving: false, lying: false, flat_: false, wait: 1e9 }); let b = [X + 0.84, -1.95], d = 1e9; for (let u = 0.72; u <= 1.25; u += 0.08) for (let z = -2.3; z <= -1.4; z += 0.1) { if (H.full(X + u, z, {})) continue; const e = Math.abs(u - 0.84) + Math.abs(z + 1.95); if (e < d) { d = e; b = [X + u, z]; } } H.p.x = b[0]; H.p.z = b[1]; H.h = Math.atan2(X - b[0], -2.75 - b[1]); S.L.pose("stand", 0); S.L.look(null); }
    /** from over by the window, back at her door: she on the right, the lamp wherever it is */
    home() { const S = this.S, X = S.doorX + 0.30, tall = S.things.filter(q => q.body && q.box.max.y > 0.95), w = S.wide; let b = null, d = 1e9; for (let u = -1.4; u <= 1.41; u += 0.2) for (let z = 0.7; z <= 2.3; z += 0.2) { const x = X + u; if (Math.abs(x - S.win.x) > 2.7) continue; let c = Math.abs(u + 0.4) * 0.6 + Math.abs(z - 1.7); for (let k = 0; k <= 0.9; k += 0.1) if (tall.some(q => Math.hypot(q.p.x - lerp(x, X, k), q.p.z - lerp(z, -2.5, k)) < 0.35 + Math.max(q.box.max.x, q.box.max.z) * 0.6)) c += 1; if (c < d) { d = c; b = [x, z]; } } return { p: new V3(b[0], 1.62, b[1]), to: new V3(X, 1.02, -2.5), fov: w ? 36 : 50 }; }
    /** Platz, the pot between her hands; Lulu's hand on the door */
    folk(dt) {
        const S = this.S, p = this.P, L = S.L; p.obj.visible = this.pot.visible = !!this.here; if (this.here) { p.obj.position.set(S.doorX - 0.02, 0.004, this.pz); p.obj.rotation.y = 0; p.obj.updateMatrixWorld(true); const v = p.obj.localToWorld(new V3(0, 0.70, 0.30)); this.pot.position.copy(v); this.pot.rotation.y = 0; for (const [k, g] of [["hand", 1], ["hand2", -1]]) { const h = p.obj.localToWorld(new V3(0.160 * g, 0.80, 0.29)); p[k] = { x: h.x, y: h.y, z: h.z, w: 1, left: g > 0, g: 0.4 }; } p.update(dt, { walk: this.walk || 0 }); }
        if (this.hand > 0) { const a = 1.75 * S.ajar_, x = S.doorX - 0.48 + 0.87 * Math.cos(a), z = -2.72 + 0.87 * Math.sin(a); L.hand = { x, y: 1.0, z: z + 0.10, w: this.hand, left: false }; L.reachOut(); }
    }
    every(dt) { this.t += dt; this.folk(dt); const F = this.F; if (F.g.visible) F.update(dt); if (this.ticks && (this.tk = (this.tk || 0) - dt) < 0) { this.tk = 0.42; tone(this.tq = this.tq === 900 ? 760 : 900, 0.02, "square", 0.012); } }
    away() { this.F.dispose(); this.P.obj.removeFromParent(); if (this.P.own) this.P.own.dispose(); }
}
