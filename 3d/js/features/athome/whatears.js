// features/athome/whatears.js — WHAT ONE HEARS IN 6.7 (chapter 6, "WHAT IS IT FOR?"): the board's hum, a telephone, a breath in it, somebody washing up, and three times slippers on the stairs until there's nothing left of them. Recordings; whatever doesn't come has something in its place.
//     const E = ears67()   E.rings(): one ring · E.picks(): it breaks off · E.breath(0 | 1): the line is open · E.hangs() · E.kitchen(0 … 1) · E.plate(i) · E.folds() · E.peg() · E.cloth() · E.pencil() · E.blow() · E.steps("two" | "leg" | "gus") · E.light(on) · E.plays(x, left): the houses answer; left 1 … 0: how many are still here (0: one tone) · E.tick(dt) · E.stop()
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
import { TUNE, BEAT } from "./leafears.js";
X.NEEDS.forwhat67 = ["board-hum", "ring-night", "hang-up", "platz-breath", "kitchen-far", "plate-soft", "chair-under", "slippers-down-two", "leg-down", "slippers-down-gus", "bulb-click"];
Object.assign(X.LOOPS, { "board-hum": 8, "platz-breath": 8, "kitchen-far": 12 }); Object.assign(X.TAKES, { "plate-soft": 5 });
/** how long each of them can be heard on the stairs (the files are longer: 16.1, 10.2 and 22.2 s; they're let go of a flight earlier, softly): the picture stays on the open door that long */
export const DOWN = { two: ["slippers-down-two", 10.5], leg: ["leg-down", 5.0], gus: ["slippers-down-gus", 10.5] };
const HUM = 0.42;
export function ears67() {
    void X.load("forwhat67"); const E = X.mouth(); let ring = null, down = null, open = false, wash = 0, hum = 1, last = 9; const or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; };
    return {
        rings() { ring = or("ring-night", { vol: 0.75 }, () => { for (let i = 0; i < 9; i++) tone(i % 2 ? 1320 : 1180, 0.09, "sine", 0.05, 0, i * 0.10); }); }, picks() { if (ring) ring.end(0.02); ring = null; noise(0.03, 0.12, 2200); tone(180, 0.05, "square", 0.04, 120); },
        /** her breath comes out of the telephone already: nothing's done to it here */ breath(k) { open = !!k; }, hangs() { or("hang-up", { vol: 0.8 }, () => { noise(0.03, 0.18, 1800); tone(150, 0.06, "square", 0.05, 90); }); },
        kitchen(k) { wash = k; }, plate(i = 0) { or("plate-soft", { take: 1 + i % 5, vol: 0.8 }, () => tone(900, 0.05, "sine", 0.05)); }, folds(late = 0) { or("chair-under", { vol: 0.35, rate: 1.25, late }, () => noise(0.12, 0.10, 700, late)); noise(0.025, 0.16, 1500, late + 0.34); tone(420, 0.03, "square", 0.03, 260, late + 0.34); },
        peg(i = 0) { tone(760 - 90 * i, 0.05, "sine", 0.07, 520 - 60 * i); noise(0.02, 0.07, 2600); }, cloth() { noise(0.16, 0.05, 3400); noise(0.14, 0.04, 3000, 0.30); }, pencil() { tone(1180, 0.03, "triangle", 0.06, 960); noise(0.02, 0.10, 2800); tone(1020, 0.02, "triangle", 0.03, 900, 0.09); noise(0.05, 0.035, 2000, 0.12); }, hat() { noise(0.10, 0.045, 1100); },
        blow() { noise(0.18, 0.05, 1200); noise(0.50, 0.11, 1700, 0.12); }, steps(w) { const [n, s] = DOWN[w], h = or(n, { vol: 0.9 }, () => { for (let i = 0; i < s / 0.62; i++) noise(0.05, 0.10 * (1 - i * 0.62 / s) ** 1.5, w === "leg" ? 900 : 420, i * 0.62); }); if (h) down = { h, t: s - 2.2 }; },
        /** the wooden leg on the floor, one step */ leg() { noise(0.035, 0.16, 900); tone(210, 0.05, "sine", 0.06, 150); },
        /** the light on the stairs, with a clock in it */ light(on) { or("bulb-click", { vol: on ? 0.35 : 0.5, rate: on ? 1.1 : 0.85 }, () => { noise(0.02, 0.14, 1600); tone(120, 0.04, "square", 0.03, 80); }); },
        plays(x = 0, left = 1) { if (last < 1.0) return false; last = 0; const V = 0.070 * (0.25 + 0.75 * left), up = x > 0.3 ? 5 : x < -0.3 ? -3 : 0; let w = 0; for (const [n, l] of left > 0.01 ? TUNE : [[0, 5]]) { const f = 523.25 * 2 ** ((n + up) / 12); tone(f, 0.34 * l, "triangle", V, f, w); tone(f * 3, 0.10, "sine", V * 0.23, f * 3, w); w += l * BEAT; } return true; },
        /** (the hum gives way a little while somebody's on the stairs) */ hums(k) { hum = k; },
        tick(dt) { last += dt; if (down && (down.t -= dt) <= 0) { down.h.end(2.0); down = null; } E.to("platz-breath", open ? 0.95 : 0, { tc: open ? 0.10 : 0.02 }); E.to("board-hum", HUM * hum, { tc: 0.8 }); E.to("kitchen-far", 0.30 * wash, { tc: 0.9 }); E.tick(); }, get playing() { return { ring: !!ring, line: open, wash }; }, stop() { E.stop(0.4); X.free("forwhat67"); },
    };
}
