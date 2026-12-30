// features/athome/towsound.js — WHAT THE COLUMN SOUNDS LIKE: every surface its own, a note for every roof, and the tune that comes of it; the hooks; what's on the way. The files: docs/next/five/sound/tow.py, whose they are: CREDITS.md there.
//   THE TUNE goes along with her, not she with it: eighths of BEAT seconds, and every landing is a "one". In step (she jumped herself) it goes on from roof to roof; out of step only the roof is heard. The longer in step, the more join in: the bass (3), the alarms behind her (5), and in the last third the man at the window up there with his trumpet.
import { NEEDS, TAKES, LOOPS, load, free, mouth } from "../fivemin/sound.js";
NEEDS.tow = ["tow-roof", "tow-hood", "tow-glass", "tow-cab", "tow-seat", "tow-mat", "tow-note", "tow-bass", "tow-beep", "tow-horn", "tow-clack", "tow-lift", "tow-wash", "tow-boing", "tow-mint", "tow-clap", "engine-idle", "sleeve", "leaves", "foil", "truck-beep"];
Object.assign(TAKES, { "tow-roof": 3, "tow-hood": 2, "tow-glass": 2, "tow-cab": 2, "tow-mat": 2, "tow-note": 4, "tow-horn": 4 }); Object.assign(LOOPS, { "tow-wash": 6, "tow-clap": 6 });
/** the four recorded notes · eighths · four bars, half-steps from G: hers, and the roots under it (his part is in tow.py › HORN) */
const AT = [55, 65, 72, 79], BEAT = 0.3, TUNE = [[0, 4, 7, 4, 9, 7, 4, 2], [4, 9, 4, 2, 6, 9, 6, 2], [0, 4, 7, 4, 12, 7, 4, 7], [6, 4, 2, 6, 7, 11, 7, 2]], ROOT = [[0, 7], [-3, 2], [0, -5], [2, -5]], FILE = { tail: "tow-hood", glass: "tow-glass", roof: "tow-roof", hood: "tow-hood", cab: "tow-cab", bonnet: "tow-hood", seat: "tow-seat", mattress: "tow-seat", road: "tow-seat" }, HOW = { tail: 1.12, bonnet: 0.86, road: 0.8 }, SIZE = { sedan: 1.14, wagon: 1, suv: 0.86, minivan: 0.76 };
export const fetches = () => load("tow"), rnd = (a, b) => a + Math.random() * (b - a);
export class Sound {
    constructor() { this.M = mouth(); this.i = 0; this.c = 0; this.log = []; }
    /** one note of the big instrument: m as on a piano */
    note(m, vol, o = {}) { let k = 0; for (let i = 1; i < 4; i++) if (Math.abs(AT[i] - m) < Math.abs(AT[k] - m)) k = i; this.M.play("tow-note", { take: k + 1, rate: 2 ** ((m - AT[k]) / 12), vol, ...o }); }
    get bar() { return Math.floor(this.i / 8) % 4; }
    beat(vol, streak, last) {
        const e = this.i % 8, b = this.bar; this.note(67 + TUNE[b][e], vol); if (streak >= 3 && e % 4 === 0) this.M.play("tow-bass", { rate: 2 ** ((43 + ROOT[b][e >> 2] - 48) / 12), vol: 0.5 }); if (streak >= 5 && e % 2) this.M.play("tow-beep", { rate: 2 ** ((79 + TUNE[b][e - 1] - 84) / 12), vol: 0.07, pan: e % 4 === 1 ? -0.6 : 0.6, hz: 2600 });
        if (last && streak >= 1 && e === 0) { this.M.play("tow-horn", { take: b + 1, vol: 0.55, pan: -0.25 }); this.horn = (this.horn || 0) + 1; }
    }
    /** once a frame, while she runs: air: she's in the air · last: the last third */
    tick(dt, { air = false, streak = 0, last = false } = {}) { this.c += dt; if (this.c < BEAT) return; this.c -= BEAT; this.i++; if (streak >= 1 && (!air || streak >= 2)) this.beat(air ? 0.22 : 0.34, streak, last); }
    /** She comes down on something */
    lands(p, T, a, own, streak, last) {
        const U = T && T.U, k = U && T.kind === "car" ? SIZE[U.id] * (U.what === "hers" ? 1.3 : 1) : 1; this.M.play(FILE[p] || "tow-roof", { vol: 0.85 * a, rate: k * (HOW[p] || 1) }); if (!U) return;
        if (this.c > BEAT / 2) this.i++; this.c = 0; if (own) this.beat(0.8, streak, last); else { this.note(67 + TUNE[this.bar][this.i % 8], 0.20); }
    }
    step(p, T) { const U = T && T.U; this.M.play(FILE[p] || "tow-roof", { vol: 0.13, rate: (U && T.kind === "car" ? SIZE[U.id] : 1) * (HOW[p] || 1) * rnd(1.10, 1.25), hz: 5000 }); }
    jump() { this.M.play("sleeve", { vol: 0.5, rate: rnd(1, 1.2) }); } hop() { this.M.play("sleeve", { vol: 0.28 }); }
    soft() { this.M.play("tow-mat", { vol: 1 }); } up() { this.M.play("tow-boing", { vol: 0.45, rate: 1.35 }); } boing() { this.M.play("tow-boing", { vol: 1 }); }
    leaves() { this.M.play("leaves", { vol: 0.8, secs: 0.7 }); } flap() { this.M.play("sleeve", { vol: 0.8, rate: 0.8 }); } mint() { this.M.play("tow-mint", { vol: 1 }); } foil() { this.M.play("foil", { vol: 0.9 }); } pat() { this.M.play("tow-hood", { vol: 0.6, rate: 1.3 }); this.M.play("tow-hood", { vol: 0.5, rate: 1.3, late: 0.22 }); this.M.play("truck-beep", { vol: 0.25, rate: 1.9, late: 0.45 }); }
    /** Forty hooks, at one moment; then forty noses */
    clack() { this.M.play("tow-clack", { vol: 1.25 }); } lift() { this.M.play("tow-lift", { vol: 0.8, rate: 0.9 }); }
    /** what goes on by itself: the motors, the car wash and the people at the windows, 0 … 1 */
    round(motor, wash, clap, hz) { this.M.to("engine-idle", motor * 0.30, { rate: 0.72, tc: 0.5, hz: 1400 }); this.M.to("tow-wash", wash * 0.9, { tc: 0.12, hz }); this.M.to("tow-clap", clap * 0.5, { tc: 0.5, wide: true }); this.M.tick(); }
    stop() { this.M.stop(0.5); free("tow"); }
}
