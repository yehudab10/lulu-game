// features/athome/seaears.js — WHAT ONE HEARS IN 6.2: the table, the leaf's clack, the sea that comes and laps, the wheel, the bite, the cup and the bell. Recordings; whatever doesn't come has something in its place.
import * as X_ from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
import { BELL } from "./bowears.js";
X_.NEEDS.sea62 = ["table-opens", "leaf-clack", "sea-comes", "sea-laps", "wheel-stops", "corn-bite", "cup", "house-bell"];
/** where in "sea-comes" it reaches the curb, and where in "wheel-stops" it begins to rock and stands still, seconds */
export const COMES = 3.28, ROCKS = 3.4, STANDS = 4.55;
export function ears62() {
    void X_.load("sea62"); const E = X_.mouth(); let laps = null; const or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; };
    return {
        pulls() { or("table-opens", { vol: 0.9 }, () => noise(0.6, 0.16, 900)); }, clack() { or("leaf-clack", { vol: 1 }, () => { tone(1200, 0.03, "square", 0.05); noise(0.03, 0.3, 2600); }); },
        comes() { or("sea-comes", { vol: 0.7 }, () => noise(3, 0.06, 700)); }, laps(on, vol = 0.35) { if (on && !laps) laps = E.play("sea-laps", { vol }); else if (!on && laps) { laps.end(0.6); laps = null; } },
        wheel() { or("wheel-stops", { vol: 0.8 }, () => { for (let i = 0; i < 12; i++) tone(420, 0.04, "square", 0.02, 380, i * 0.24); }); }, bite() { or("corn-bite", { vol: 1 }, () => noise(0.12, 0.25, 3200)); },
        cup(up) { E.play("cup", { vol: up ? 0.35 : 0.7, rate: up ? 1.1 : 0.9 }); }, bell() { for (const w of [BELL.before, BELL.before + BELL.gap]) or("house-bell", { vol: BELL.vol, late: w }, () => tone(1480, 0.3, "sine", 0.1, 1476, w)); },
        tick() { E.tick(); }, stop() { E.stop(0.4); X_.free("sea62"); },
    };
}
