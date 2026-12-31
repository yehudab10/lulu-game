// features/athome/lift.js — 3.3, THE SECOND SMALL BUTTON (season 2, chapter 3; docs/next/home/up.md): storymode.html?storymode=1&athome=lift. Between eight.js and cards.js: the elevator (ride.js), and over the panel there are two of them now, the upper one lit. ✋ up she goes; the next picture is the card room.
import { makeSet } from "../../core/sets.js";
import { gfx } from "../../core/quality.js";
import * as PP from "../fivemin/people.js";
import * as X from "../fivemin/sound.js";
import { Ride, AT } from "./ride.js";
import { Scene, V3, wrap, tau } from "./walkin.js";
X.NEEDS.homelift = ["motor", "shutter-pull", "bulb-click", "lobby-air", "ding"];
export const need = () => Promise.all([PP.ready("lulu"), X.load("homelift")]);
export const open = async (o = {}) => { await need(); return new Lift(o); };
/** Seconds: how long one sees her before the buttons · going up, until the next picture */
export const T = { starts: 1.3, up: 2.6 };
export class Lift extends Scene {
    constructor(o) {
        super(o); const s = this.room = makeSet({ light: "indoor", shadows: gfx.T.shadows, sky: "#1c1512" }), own = x => { s.own(x); return x; }; s.keyLevel = 0; this.M = X.mouth(); const f = this.her = PP.lulu({}); f.wear({ bag: false, shades: false }); s.add(f.obj); this.folk.push({ key: "lulu", f, tick() { } });
        this.L = { x: AT.cab[0], z: AT.cab[1], h: AT.cab[2], to: AT.cab[2], v: 0 }; const R = this.ride = new Ride(this, own, { small: 2 }); s.add(R.obj); f.bend = f.bend || (() => { }); R.arm(f); this.use(s, null); f.feel({ smile: 0.15 }); const taps = e => R.tap(e); window.addEventListener("pointerdown", taps); this.unhand = () => window.removeEventListener("pointerdown", taps); this.go(() => this.plays());
    }
    /** (over the button, sideways beside it, not on it: that it's lit is what one's meant to see) */
    hand(where, most) { return super.hand(() => { const p = where().clone(); if (innerWidth >= innerHeight) p.addScaledVector(new V3().setFromMatrixColumn(this.set.camera.matrixWorld, 0), 0.24); else p.y += 0.135; return p; }, most); }
    async plays() { const R = this.ride; R.lights(true); await R.starts({ p: this.her }, T.starts); this.her.feel({ smile: 0.5, glad: 0.3 }); await this.wait(T.up); this.done = true; if (this.o.then) this.o.then(this); }
    every(dt) { const L = this.L, f = this.her; L.h += wrap(L.to - L.h) * tau(dt, 5); f.obj.position.set(L.x, 0, L.z); f.obj.rotation.y = L.h; f.update(dt, { walk: 0 }); this.ride.tick(dt); const M = this.M, h = this.ride.hum; M.to("motor", 0.30 * h, { rate: 0.72 + 0.28 * h, hz: 700, tc: 0.2 }); M.to("lobby-air", 0.8, { hz: 900, tc: 0.6 }); M.tick(); }
    away() { this.unhand(); this.M.stop(0.5); X.free("homelift"); this.room.dispose(); }
}
