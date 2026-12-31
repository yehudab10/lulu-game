// features/athome/lunch.js — 3.1 LUNCH (season 2, chapter 3, docs/next/home/up.md), in gray: storymode.html?storymode=1&athome=lunch
// City Hall. A hundred people on benches, a 37 over the window; and in front of all of them Mrs. Fein, who's trying to eat a sandwich, beside a switchboard on which everything blinks. Then she holds a plug out to Lulu.
// THE HANDS   one: ✋ take it. Whoever doesn't: she puts the headphones on Lulu's head herself. Either way the next picture is 3.2 (switchboard.js).
import * as THREE from "three";
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import { rumble } from "../../input.js";
import * as PP from "../fivemin/people.js";
import { Scene, V3, PI, lerp, soft } from "./walkin.js";
import { Indoors } from "./indoors.js";
import { Hall, needHall } from "./hallset.js";
import { Fein, needFein, phones, plug } from "./fein.js";
import * as SND from "./callsounds.js";
import * as card from "../fivemin/card.js";
import { tone, noise } from "./sound.js";
export const need = () => Promise.all([needHall(), needFein(), PP.ready("lulu")]);
export const open = async (o = {}) => { await need(); return new Lunch(o); };
/** seconds: nobody takes the plug */
export const T = { most: 8 };
export class Lunch extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#CDBFA2" }), own = this.own = x => { s.own(x); return x; }; this.L = { v: 0, x: 0, y: 0, z: 0, h: 0, way: [] }; s.keyLevel = 0.6;
        const H = this.H = new Hall(own, { low: !gfx.T.shadows }); s.add(H.g); H.lights(s); const F = this.F_ = new Fein(own); s.add(F.obj); F.obj.position.set(0.02, 0, -0.56);
        { const l = this.lulu = this.person("lulu", PP.lulu({}), s); l.f.wear({ bag: false, shades: false }); l.put(-0.46, 0.98, PI - 0.42); l.f.feel({ wide: 0.3, browL: 0.5, browR: 0.5, smile: 0.3 }); }
        this.set2 = phones(own, 0.272, 1.10); this.set2.visible = false; this.set2.scale.set(1, 1, 1.5); this.lulu.f.B.head.add(this.set2); this.cord = new THREE.Mesh(new THREE.BufferGeometry(), own(new THREE.MeshStandardMaterial({ color: "#B5483C", roughness: 0.7 }))); this.cord.visible = false; s.add(this.cord); this.taken = plug(own); this.taken.visible = false; this.taken.scale.setScalar(1.35); s.add(this.taken);
        this.shots(); this.finger(); this.use(s, null); this.go(() => this.plays());
    }
    shots() {
        this.SHOTS = {
            hall: { up: [0.16, 2.70, 4.90, 0.10, 1.62, -3.0, 52], wide: [0.10, 2.40, 4.30, 0.20, 1.62, -3.0, 40], to: { up: [0.16, 2.45, 4.10, 0.12, 1.58, -3.0, 52], wide: [0.10, 2.20, 3.60, 0.24, 1.56, -3.0, 40] }, sec: 6 },
            fein: { up: [0.12, 1.42, 1.22, 0.10, 1.24, -0.56, 47], wide: [-0.22, 1.40, 1.05, 0.26, 1.22, -0.56, 40] },
            her: { up: [0.26, 1.46, -0.42, -0.46, 1.44, 0.98, 44], wide: [0.42, 1.46, -0.55, -0.30, 1.40, 0.98, 38] },
        };
    }
    /** a finger on the plug, or anywhere near it */
    finger() { const el = document.getElementById("scene"), f = e => { const q = this.asks; if (!q || this.gone || e.target !== el) return; const [x, y] = this.px(q.where()); if (Math.hypot(x - e.clientX, y - e.clientY) < Math.min(innerWidth, innerHeight) * 0.30) q.hit = true; }; window.addEventListener("pointerdown", f); this.unhand = () => window.removeEventListener("pointerdown", f); }
    async line(id, who) { const F = this.F_; F.says = who === "fein"; await this.say(id); F.says = false; }
    async plays() {
        const F = this.F_, l = this.lulu.f, up = new V3(); this.cut("hall"); F.look(null); l.look(F.p.socket("head")); await this.wait(2.6);
        this.cut("fein"); await this.wait(0.35); F.look(l.B.head); F.at("holds"); F.feel({ press: 0.35, browL: 0.7, browR: 0.2, cheeks: 0.5 }); await this.line("wantcommish", "fein"); this.cut("her"); await this.line("whenisshe", "lulu"); this.cut("fein"); await this.line("aftermylunch", "fein");
        // it rings. She looks at her sandwich. She looks at Lulu
        this.loud = 1; SND.buzz(3); SND.buzz(17); await this.wait(0.45); F.look(F.lunch); F.feel({ sad: 0.4, browL: 0.8, browR: 0.8, press: 0.4 }); await this.wait(0.95); SND.buzz(9); F.look(l.B.head); F.feel({ smile: 0.35, browL: 0.9, browR: 0.3, squint: 0.15 }); await this.wait(0.5); F.at("offers"); await this.wait(0.35);
        const took = await this.hand(() => F.tip(up).add(new V3(0, 0.05, 0.02)), T.most);
        if (took) { this.took = true; noise(0.03, 0.14, 1900); tone(520, 0.07, "sine", 0.08, 700); rumble(0.3, 0.2, 60); F.at("eats"); F.look(F.lunch); F.feel({ smile: 0.8, glad: 0.5, squint: 0.4 }); await this.wait(0.7); }
        else { F.at("holds"); F.hears(0); noise(0.10, 0.10, 700); this.cut("her"); l.feel({ wide: 0.8, browL: 0.9, browR: 0.9, open: 0.2 }); this.set2.visible = true; await this.Z.over(0.55, k => { const s = soft(k); this.set2.position.set(0, lerp(0.46, 0.13, s), lerp(0.30, 0.075, s)); this.set2.rotation.x = 0.5 * (1 - s); }); noise(0.05, 0.22, 420); rumble(0.4, 0.3, 70); l.act("nod"); await this.wait(1.0); this.cut("fein"); F.at("eats"); F.look(F.lunch); F.feel({ smile: 0.8, glad: 0.5, squint: 0.4 }); await this.wait(0.9); }
        this.end();
    }
    end() { this.done = true; if (this.o.then) this.o.then(this); }
    every(dt) {
        if (this.o.card) { if (!this.carded && this.t > 0.15) { this.carded = true; card.chapter("3 · UP"); } card.tick(dt); }
        this.H.update(dt); this.F_.update(dt); if (this.t > (this.ring_ || 0)) { this.ring_ = this.t + (this.loud ? 0.35 : 0.9) + Math.random() * 0.5; SND.buzz(Math.floor(Math.random() * 36)); }
        // the cord, from the board into her hand
        const on = this.F_.plug.visible; this.cord.visible = on; if (on) { const a = this.F_.tip(new V3()), S = this.H.S, b = S.g.localToWorld(new V3(-S.w / 2 + 0.06, -S.h - 0.03, 0.10)), m = a.clone().add(b).multiplyScalar(0.5); m.y = Math.min(a.y, b.y) - 0.10; if (!this.was || this.was.distanceTo(a) > 0.002) { this.was = a.clone(); this.cord.geometry.dispose(); this.cord.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 20, 0.0055, 6); } }
    }
    away() { this.unhand(); if (this.o.card) card.clear(); this.cord.geometry.dispose(); this.H.free(); this.F_.free(); this.room.dispose(); }
}
for (const k of ["px", "ray"]) Lunch.prototype[k] = Indoors.prototype[k];
