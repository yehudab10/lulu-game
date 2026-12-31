// features/athome/eight.js — 3.3, THE BEGINNING (season 2, chapter 3; docs/next/home/up.md): storymode.html?storymode=1&athome=eight. The still picture, evening, Lulu on the couch. Across the street there's a shop, CLOCKS, OPEN ALL NIGHT (across.js), and it strikes eight: all of it, three hundred at once. Everything in her room rattles. One is late.
// Then lift.js: the elevator. Nothing to do here but touch things, as in any of her evenings. All its numbers are T.
import { rumble } from "../../input.js";
import { Stays } from "./stays.js";
import { hers } from "./chapter.js";
import { Across } from "./across.js";
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.homeeight = ["room-night", "clock", "clock-hands", "timer-ring", "ring-night"];
/** Seconds: she sits · the shop, a minute before · it strikes · her room, all of it rattling · quiet · the late one, and after it */
export const T = { sits: 1.9, before: 1.5, strikes: 2.1, room: 2.5, quiet: 1.0, late: 1.4 };
export const need = () => Promise.all([import("./settle.js"), X.load("homeeight")]);
export const open = o => hers({ ...o, make: Eight });
export class Eight extends Stays {
    constructor(o) { super({ ...o, hour: 0.86 }); }
    sets() { const D = this.L.def.poses, ear = g => ({ in: "head", h: [g * 0.250, 1.480, 0.030], e: [g, -0.9, 0.1], f: [-g * 0.12, 0.86, -0.2], p: [-g, 0.05, 0], g: 0.12, th: 0.3 }); for (const k of ["sit", "legs"]) D[k + "ears"] = { ...(D[k] || D.sit), head: [0.10, 0, 0], L: ear(1), R: ear(-1) }; /* (both hands over her ears) */ this.shows(20, 0); this.A = new Across(); this.A.hand(1); this.sits(); this.ear = X.mouth(); this.loud = 0; this.bell = 0; }
    script() {
        return async () => {
            const L = this.L; await this.wait(T.sits); this.looks(this.A); await this.wait(T.before); this.ear.play("clock-hands", { vol: 0.5 }); this.A.hand(0); await this.wait(0.35); this.loud = 1; rumble(0.7, 0.8, 900); await this.wait(T.strikes);
            this.looks(null); this.life.mood = "surprised"; L.pose((this.life.legs ? "legs" : "sit") + "ears", 0.22); rumble(0.6, 0.7, 1400); await this.wait(T.room); this.loud = 0; this.life.mood = "calm"; L.pose((this.life.legs ? "legs" : "sit"), 0.5); await this.wait(T.quiet);
            // (one is late)
            for (let i = 0; i < 3; i++) this.ding(2050, 0.10, i * 0.11); await this.wait(T.late); this.ends();
        };
    }
    ding(f, v, late = 0) { tone(f, 0.22, "sine", v, f * 0.995, late); tone(f * 2.76, 0.10, "sine", v * 0.4, f * 2.74, late); }
    every(dt) {
        const m = this.ear, k = this.loud, near = this.seen ? 1 : 0.55; m.tick(); m.to("room-night", 0.35, { tc: 0.6 }); m.to("clock", this.seen ? 0.25 : 0.06, { tc: 0.3 }); this.A.rings(k); if (k) {
            // three hundred of them: little hammers, each at its own pitch, and a few that can be told apart
            this.bell -= dt; if (this.bell <= 0) { this.bell = 0.045; for (let i = 0; i < 3; i++) this.ding(900 + 2300 * Math.random(), 0.030 * near, Math.random() * 0.045); noise(0.03, 0.035 * near, 5200); } if (!this.rung) { this.rung = true; for (const [r, p, l] of [[1, -0.5, 0], [1.31, 0.5, 0.05], [0.78, 0.1, 0.02], [1.62, -0.2, 0.09]]) m.play("timer-ring", { vol: 0.34, rate: r, pan: p, late: l, secs: T.strikes + T.room - 0.2 }); }
            // and everything she owns dances on the spot
            if (!this.seen) { const c = this.set.camera; c.position.y += 0.006 * Math.sin(this.t * 73); c.position.x += 0.004 * Math.sin(this.t * 61); c.updateMatrixWorld(); for (const T_ of this.things) { if (T_.wall) { T_.swing.v += (Math.random() - 0.5) * 0.9; continue; } if (T_.hang) { T_.sw.vx += (Math.random() - 0.5) * 0.5; continue; } if (T_.roll || T_.person) continue; if ((T_.y || 0) <= 0.0011 && Math.random() < dt * 11) { T_.quiet = true; T_.vy = (T_.person || T_ === this.life.on_ ? 0.25 : 0.50) + 0.32 * Math.random(); T_.y = 0.001; T_.wob = 0.022; T_.ph = 0; if (Math.random() < 0.35) tone(140 + 200 * Math.random(), 0.03, "triangle", 0.03, 120); } } }
        }
    }
    away() { this.ear && this.ear.stop(); this.A && this.A.free(); X.free("homeeight"); }
}
