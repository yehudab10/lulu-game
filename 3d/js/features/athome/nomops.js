// features/athome/nomops.js — 4.8 NO MOPS (season 2, chapter 4; docs/next/home/platz.md): storymode.html?storymode=1&athome=nomops (&from=rooms | window | still). Nobody says a word. The elevator stops at her own floor; at the end of the hall the door without a number stands open by a hand's breadth.
// ✋ in she goes: no mops. Three rooms, the big window. ✋ straight across, below: the light in the gray car. And then the picture everybody knows by now, from the same place, with nothing in it. ✋ she holds out both arms, as long as a couch. Black.
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { Kit } from "../decor/props.js";
import * as PP from "../fivemin/people.js";
import * as X from "../fivemin/sound.js";
import { readyPlatz } from "../fivemin/platz.js";
import { readyCar } from "../fivemin/platzcar.js";
import { ensureModels } from "../../models.js";
import { Bare, need as bareNeed } from "./bare.js";
import { FarStreet } from "./farstreet.js";
import { STILL, isWide } from "./still.js";
import { pic } from "./front.js";
import { V3, PI, cl, lerp, soft } from "./walkin.js";
import { dark } from "./closes.js";
import { tone, noise } from "./sound.js";
X.NEEDS.homenomops = ["ding", "shutter-pull", "door-opens", "lobby-step", "night-out"];
export const need = () => Promise.all([bareNeed(), PP.ready("lulu"), readyPlatz("all"), readyCar(), ensureModels(["homesKit"]), X.load("homenomops")]);
export const open = async (o = {}) => { await need(); return new NoMops(o); };
/** Seconds: ✋ the door, at most · in the rooms: nobody walks, then she goes to the window · walking about at most · ✋ at the window · how long the picture's empty · ✋ her arms */
export const T = { door: 6, idle: 3.5, most: 22, window: 5, empty: 2.2, arms: 5 };
const Q = new URLSearchParams(typeof location !== "undefined" ? location.search : ""), DOWN = -21, ACROSS = 78;
export class NoMops extends Bare {
    constructor(o) { super({ ...o, id: "midwood:9010:3" }); }
    /** What's below: the street at night, and one light. (Nobody's piece of furniture stands down there) */
    below(low) { const own = this.own; this.house = { g: new THREE.Group() }; const F = this.far = new FarStreet(own, { low, across: ACROSS, dim: 0.42 }); F.E.skip("stays"); F.E.update(0.1); F.star.visible = true; const wl = this.inCar = new THREE.PointLight("#FFB45C", 9, 2.6, 1.1); wl.position.set(0, 1.12, 0.1); F.car.obj.add(wl); F.g.position.set(0, DOWN, 3.4); this.room.add(F.g); this.flat.V.view.g.visible = false; this.U.uRest.value = 0.05; this.WX = 0; const sk = pic(16, 512, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "#141C38"); q.addColorStop(0.5, "#26305A"); q.addColorStop(1, "#51486E"); x.fillStyle = q; x.fillRect(0, 0, w, h); }); this.room.scene.background = own(sk);
        const c = this.crack = new THREE.Mesh(own(new THREE.PlaneGeometry(1.6, 2.2)), own(new THREE.MeshBasicMaterial({ color: "#F4F7FF", toneMapped: false }))); c.position.set(this.X + 0.2, 1.1, -2.35); c.rotation.y = PI; this.room.add(c); const l = this.spill = new THREE.PointLight("#CFDBFF", 16, 5, 1.4); l.position.set(this.X + 0.25, 1.0, -2.8); this.wedge(own); /* (seen from along the hall the gap itself is a line: what lies on the floor says that the door is open) */ this.room.scene.add(l); void makeSet; }
    /** what comes out through the gap: a strip on the hall's carpet, and a shine round the leaf's edge */
    wedge(own) {
        const t = own(pic(64, 128, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.moveTo(w * 0.34, h); x.lineTo(w * 0.66, h); x.lineTo(w, 0); x.lineTo(0, 0); x.fill(); })), r = own(pic(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.4, "rgba(255,255,255,.28)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, w, w); }));
        const mat = map => own(new THREE.MeshBasicMaterial({ map, color: "#D6E0FF", transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), f = new THREE.Mesh(own(new THREE.PlaneGeometry(1.35, 2.5)), mat(t)); f.material.color.set("#F1F4FF"); f.rotation.set(-PI / 2, 0, PI); f.position.set(this.X + 0.32, 0.02, -4.48); const s = new THREE.Mesh(own(new THREE.PlaneGeometry(0.75, 2.9)), mat(r)); s.position.set(this.X + 0.40, 1.05, -3.30); s.rotation.y = PI; s.material.opacity = 0.55; this.shine = [f, s]; for (const o of this.shine) this.room.add(o);
    }
    out() { const s = this.room; this.isOut = false; s.sun.color.set("#8FB0FF"); s.sun.intensity = 1.6; s.hemi.color.set("#8C9CCB"); s.hemi.groundColor.set("#4A4658"); this.hemi = s.hemi.intensity = 0.95; s.sun.castShadow = false; s.sun.position.set(-3, 19, 66); s.sun.target.position.set(0, 0, 0); s.sun.target.updateMatrixWorld(); s.keyLevel = 0; this.hl.color.set("#FFD9A0"); this.hl.intensity = 5.5; this.hl.position.x = this.X - 2.2; this.glow.color.set("#9FB0E6"); this.glow.position.set(0, 1.9, 0.4); this.glow.intensity = 2.2; this.snap = true; }
    people() {
        this.M = X.mouth(); const L = this.L = this.person("lulu", PP.lulu({}), this.room); L.f.wear({ bag: false, shades: false }); L.steps = () => this.M.play("lobby-step", { vol: this.inside ? 0.5 : 0.35, rate: 0.98, hz: 4200 }); this.solid = this.flat.walls.map(q => ({ ...q })); this.bounds = null; this.swing(0.24);
        const k = new Kit(); k.cyl(0.095, 0.085, 0.012, "#F7F3EA", 0, 0.006, 0, {}, 20); k.box(0.090, 0.050, 0.070, "#5B4038", 0, 0.037, 0); k.box(0.092, 0.010, 0.072, "#50525C", 0, 0.066, 0); k.box(0.012, 0.004, 0.060, "#FBF7EC", -0.028, 0.073, 0); const g = this.plate = k.build("Plate"); g.traverse(q => q.geometry && this.own(q.geometry)); this.room.add(g);
        const D = L.f.def.poses; D.measures = { ...D.stand, stiff: true, chest: [0.02, 0, 0], L: { h: [0.60, 1.10, 0.18], e: [0.4, -1, -0.2], f: [0.98, 0.05, 0.2], p: [0, 1, 0], g: 0.2 }, R: { h: [-0.60, 1.10, 0.18], e: [-0.4, -1, -0.2], f: [-0.35, 0.3, 0.9], p: [1, 0, 0], g: 0.05, th: 0.15 } };
        // (and no number on it)
        this.leaf.children.forEach(c => { if (c.isMesh && c.geometry.type === "PlaneGeometry") c.visible = false; });
    }
    shots() {
        const x = this.X; this.SHOTS = {
            hall: { up: [x - 1.55, 1.75, -5.72, x + 0.20, 1.02, -3.1, 62], wide: [x - 2.6, 1.80, -5.75, x + 0.25, 0.98, -3.2, 46], to: { up: [x - 1.35, 1.72, -5.66, x + 0.20, 1.02, -3.1, 60], wide: [x - 2.3, 1.75, -5.70, x + 0.25, 0.98, -3.2, 45] }, sec: 5 },
            rooms: { up: [1.55, 2.20, 2.45, -0.75, 0.72, -2.4, 62], wide: [2.55, 1.95, 2.45, -0.75, 0.80, -2.0, 50], about: ["L"] },
            window: { up: [this.WX + 0.45, 1.86, 0.75, this.WX - 0.15, 1.05, 3.6, 56], wide: [this.WX + 0.85, 1.80, 0.70, this.WX - 0.15, 1.15, 3.6, 44] },
            light: { up: [this.WX, 1.7, 3.0, this.WX, DOWN + 1, 3.4 + ACROSS, 13], wide: [this.WX, 1.7, 3.0, this.WX, DOWN + 1, 3.4 + ACROSS, 8], to: { up: [this.WX, 1.7, 3.0, this.WX, DOWN + 1, 3.4 + ACROSS, 9], wide: [this.WX, 1.7, 3.0, this.WX, DOWN + 1, 3.4 + ACROSS, 5.5] }, sec: 3 },
            // the still picture, to the centimeter
            still: { up: () => this.pic(STILL.up, this.half()), wide: () => this.pic(STILL.wide) },
            back: { up: [-0.35, 2.45, -2.50, 0.98, 1.05, 2.9, 64], wide: [-0.75, 2.42, -2.5, 0.25, 1.05, 2.8, 46], about: ["L"] },
        };
    }
    /** upright the still picture is one half of the room, in chapter 1 as well: there it begins with the half that has the door in it */
    half() { const m = -this.flat.plan.lx, s = STILL.up.step / 2; return Math.abs(m - s - this.X) < Math.abs(m + s - this.X) ? m - s : m + s; }
    pic(S, x = -this.flat.plan.lx) { const a = S.down * PI / 180; return [x, S.y, S.z, x, S.y - Math.sin(a) * 4, S.z - Math.cos(a) * 4, S.fov]; }
    async plays() {
        const { L } = this, from = this.o.from || Q.get("from") || "", leaf = () => new V3(this.X - 0.35, 1.12, -3.22); this.from = "door";
        if (!from) { L.put(this.X - 2.9, -4.7, PI / 2); this.cut("hall"); this.M.play("ding", { vol: 0.25 }); this.M.play("shutter-pull", { take: 1, vol: 0.25, rate: 0.7, hz: 1800 }); await this.wait(0.8); L.f.feel("calm"); L.f.look(leaf()); await L.go([[this.X - 0.25, -4.35]], 1.15, 0.05); await this.wait(0.5); await this.hand(leaf, T.door); L.hand = { x: this.X - 0.30, y: 1.10, z: -3.22, w: 1, left: false }; this.M.play("door-opens", { vol: 0.5, rate: 0.95 }); await this.Z.over(1.3, k => { this.swing(lerp(0.24, 1, soft(k))); if (k > 0.5) L.hand = null; }); L.hand = null; this.inside = true; const go = L.go([[this.X + 0.05, -3.45], [this.X, -2.2], [this.X + 0.70, -0.85]], 1.0); await this.when(() => L.z > -3.1, 4); this.cut("rooms"); this.crack.visible = false; this.spill.intensity = 0; for (const o of this.shine) o.visible = false; L.f.look(null); await go; await this.wait(1.2); } else { this.inside = true; this.crack.visible = false; this.spill.intensity = 0; for (const o of this.shine) o.visible = false; this.swing(1); L.put(this.X + 0.7, -0.85, 0); }
        this.bounds = this.flat.bounds; if (from !== "window" && from !== "still") { this.free = true; this.follow({ yaw: 0, over: from ? 0 : 0.01 }); this.idle = 0; const t0 = this.t; this.atWin = false; await this.when(() => { if (this.atWin || (L.z > 1.45 && Math.abs(L.x) < 2.7)) return true; if ((this.idle > T.idle || this.t - t0 > T.most) && !L.way.length) { this.free = false; L.go([...(L.x > 2.8 ? [[2.4, -0.62]] : L.x < -2.8 ? [[-2.4, -0.62]] : []), [this.WX, 1.9]], 1.15, 0); } return false; }, T.most + 20); this.free = false; await L.go([[this.WX - 0.2, 1.95]], 1.1, 0); } else L.put(this.WX - 0.2, 1.95, 0);
        // straight across, below
        if (from !== "still") { this.cut("window"); L.f.look(new V3(this.WX, DOWN, 3.4 + ACROSS)); await this.wait(0.7); await this.hand(() => new V3(this.WX - 0.25, 1.15, 2.8), T.window); this.cut("light"); await this.wait(3.4); this.cut("window"); await this.wait(0.8); }
        // and now everybody knows where this is
        L.f.obj.visible = this.plate.visible = false; this.still = true; for (const o of this.front_) o.visible = false; this.roof.visible = false; this.cut("still"); await this.wait(T.empty); L.f.obj.visible = this.plate.visible = true; L.f.look(null); const mid = isWide() ? -this.flat.plan.lx : this.half(); L.put(mid + 1.9, 1.5, -PI / 2); await L.go([[mid - 0.03, 0.15]], 1.15, 0); await this.wait(0.3); L.f.look(this.at(mid - 1.7, 0.8, -1.0)); L.f.feel("doubt"); await this.wait(0.8); await this.hand(() => new V3(L.x, 1.95, L.z), T.arms);
        L.pose("measures", 0.45); this.arms = true; noise(0.08, 0.05, 600); await this.wait(0.8); L.f.look(this.at(mid + 1.4, 1.0, 1.2)); await this.wait(0.8); L.f.look(this.at(L.x, 1.35, 4)); L.f.feel({ smile: 0.6, glad: 0.4, browL: 0.35, browR: 0.35 }); this.nods = 1; await this.wait(1.3);
        this.still = false; for (const o of this.front_) o.visible = o !== this.flat.V.view.g; this.roof.visible = true; L.put(isWide() ? 0.62 : 0.73, isWide() ? 1.05 : 1.5, PI); const hand = this.at(L.x + 1.5, 0.75, L.z + 0.4); /* (down along the couch that isn't there, as far as her hand; and back) */ L.f.look(hand); L.pose("measures", 0); this.cut("back"); await this.wait(1.7); L.f.look(this.at(L.x, 1.3, -3)); await this.wait(1.4); await this.Z.over(1.0, k => dark(k)); this.done = true; if (this.o.then) this.o.then(this);
    }
    at(x, y, z) { return new V3(x, y, z); }
    every(dt) {
        const L = this.L; this.U.uHer.value.set(L.x, L.z, L.f.obj.visible ? 1 : 0); this.room.hemi.intensity = this.hemi; this.spot = null; if (this.nods > 0) { this.nods = Math.max(0, this.nods - dt); L.bow = 0.05 * Math.max(0, Math.sin(this.nods * 14)); } this.far.update(dt);
        const q = L.f.obj.localToWorld(this.arms ? new V3(0.72, 1.135, 0.20) : new V3(0.09, 1.03, 0.28)); this.plate.position.lerp(q, this.t < 0.1 ? 1 : 1 - Math.exp(-dt * 22)); this.plate.rotation.y = L.h; if (!this.arms) { if (!L.hand) L.hand2 = { x: q.x + 0.06 * Math.cos(L.h), y: q.y, z: q.z - 0.06 * Math.sin(L.h), w: 1, left: true, g: 0.4 }; } else L.hand2 = null;
        const M = this.M; M.to("night-out", this.inside ? 0.22 : 0.05, { tc: 0.8 }); if ((this.mn = (this.mn || 0) - dt) < 0) { this.mn = 0.3 + 0.2 * Math.random(); noise(0.2, 0.010, 260); if (Math.random() < 0.12) tone(150 + 60 * Math.random(), 0.2, "sine", 0.012); } M.tick();
    }
    lens(dt) { super.lens(dt); this.flat.V.view.g.visible = false; const s = this.far.star, n = this.shot === "light"; s.scale.setScalar(n ? 2.0 : 3.0); s.material.opacity = n ? 0.45 : 1; }          // (the regular game's view turns itself on again)
    late() { }
    away() { dark(0); this.M.stop(0.5); X.free("homenomops"); this.far.dispose(); this.room.dispose(); }
}
void cl; void gfx;
