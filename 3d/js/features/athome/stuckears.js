// features/athome/stuckears.js — WHAT ONE HEARS IN 6.9 (chapter 6, "IT'S STUCK"), on top of 6.8's own (the wind over the long street, the fan, the houses' tune). Recordings; whatever doesn't come has something in its place.
//     const E = ears69()   E.tugs(k): she pulls, that hard · E.pot() · E.picks(): at the knot · E.lifts(), E.dials(i), E.below(): it rings, five floors down, and nobody comes · E.hangs() · E.cuts() · E.plate() · E.fork() · E.towel() · E.peg() · E.pats() · E.light() · E.slip() · E.tick() · E.stop()
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.stuck69 = ["creak", "string-tug", "ring-night", "hang-up", "plate-soft", "towel", "pat", "bulb-click", "slippers", "kitchen-far"]; X.LOOPS["kitchen-far"] = 12; Object.assign(X.TAKES, { "plate-soft": 5 });
export function ears69() {
    void X.load("stuck69"); const E = X.mouth(); let far = null, wash = 1; const or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; };
    return {
        tugs(k) { or("creak", { vol: 0.35 + 0.35 * k, rate: 0.80 + 0.12 * k }, () => noise(0.20, 0.12, 700)); noise(0.10, 0.10 + 0.10 * k, 420, 0.05); tone(96, 0.12, "sine", 0.10 + 0.08 * k, 78, 0.04); }, pot() { or("string-tug", { vol: 0.5, rate: 1.3 }, () => noise(0.05, 0.08, 1500)); tone(620, 0.05, "sine", 0.05, 600, 0.10); }, picks() { noise(0.04, 0.05, 2600); noise(0.03, 0.04, 2200, 0.13); },
        lifts() { or("hang-up", { vol: 0.5, rate: 1.2 }, () => noise(0.03, 0.12, 2200)); }, /** the dial goes round, and comes back by itself */ dials(i = 0) { for (let k = 0; k < 4; k++) noise(0.012, 0.09, 2300, k * 0.045); for (let k = 0; k < 6 + i; k++) { noise(0.010, 0.05, 1500, 0.24 + k * 0.040); tone(880, 0.010, "square", 0.012, 860, 0.24 + k * 0.040); } },
        below() { far = or("ring-night", { vol: 0.30, hz: 620 }, () => { for (let i = 0; i < 9; i++) tone(i % 2 ? 1320 : 1180, 0.09, "sine", 0.012, 0, i * 0.10); }); }, hangs() { if (far) far.end(0.5); far = null; or("hang-up", { vol: 0.7 }, () => { noise(0.03, 0.18, 1800); tone(150, 0.06, "square", 0.05, 90); }); },
        cuts() { noise(0.10, 0.045, 1300); tone(1500, 0.02, "sine", 0.05, 1450, 0.34); }, plate() { or("plate-soft", { take: 2, vol: 0.8 }, () => tone(900, 0.05, "sine", 0.05)); }, fork() { tone(2350, 0.05, "sine", 0.045, 2320); tone(3120, 0.04, "sine", 0.020, 3100, 0.01); }, towel() { or("towel", { vol: 0.6 }, () => noise(0.18, 0.06, 1500)); }, peg() { tone(760, 0.05, "sine", 0.07, 520); noise(0.02, 0.07, 2600); },
        pats() { or("pat", { vol: 0.6 }, () => { for (const w of [0, 0.32]) noise(0.05, 0.10, 500, w); }); }, light() { or("bulb-click", { vol: 0.35, rate: 1.1 }, () => { noise(0.02, 0.14, 1600); }); }, steps() { or("slippers", { vol: 0.5 }, () => { for (let i = 0; i < 5; i++) noise(0.05, 0.07, 420, i * 0.5); }); }, slip() { noise(0.12, 0.10, 640); tone(140, 0.06, "sine", 0.10, 100, 0.12); },
        /** she's washing up: until she comes to the door */ kitchen(k) { wash = k; }, tick() { E.to("kitchen-far", 0.30 * wash, { tc: 0.7 }); E.tick(); }, stop() { E.stop(0.4); X.free("stuck69"); },
    };
}
