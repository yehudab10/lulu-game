// features/athome/leafears.js — WHAT ONE HEARS IN 6.8 (chapter 6, ONE MORE LEAF): the bell every four seconds, the table, the clack that cuts the bell off, and then a warm wind and a slow fan. Recordings; whatever doesn't come has something in its place.
//     const E = ears68()   E.bell(), E.cut(): it's caught, right now · E.pulls() · E.clack() · E.wind(0 … 1) · E.bite() · E.puts(): the plate · E.feet() · E.tune(x: −1 … 1): what the houses play, begun wherever one touches them · E.tick() · E.stop()
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.leaf68 = ["bell-two", "table-opens", "leaf-clack", "long-street", "bite", "cup", "plate-soft"]; X.LOOPS["long-street"] = 12; Object.assign(X.TAKES, { "plate-soft": 5 });
/** the wind never gets any louder and nothing in it changes: also not when the street outside gets too long */
const WIND = 0.6;
/** the houses' tune: half tones above C5 and how long each lasts (in eighths of 0.21 s) */
export const TUNE = [[4, 1], [7, 1], [9, 2], [7, 1], [4, 1], [5, 2], [2, 1], [5, 1], [7, 2], [4, 1], [2, 1], [0, 3]], BEAT = 0.21;
export function ears68() {
    void X.load("leaf68"); const E = X.mouth(); let ring = null, on = 0, last = 9; const or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; };
    return {
        bell() { ring = or("bell-two", { vol: 0.8 }, () => { for (const w of [0, 0.55]) { tone(1480, 0.30, "sine", 0.10, 1476, w); tone(2230, 0.22, "sine", 0.05, 2226, w); } }); }, cut() { if (ring) ring.end(0.03); ring = null; },
        pulls() { or("table-opens", { vol: 0.9 }, () => noise(0.6, 0.16, 900)); }, clack() { or("leaf-clack", { vol: 1 }, () => { tone(1200, 0.03, "square", 0.05); noise(0.03, 0.3, 2600); }); },
        wind(k) { on = k; }, bite() { or("bite", { vol: 0.8 }, () => noise(0.12, 0.2, 2600)); }, puts() { or("plate-soft", { vol: 0.6 }, () => tone(900, 0.05, "sine", 0.05)); }, feet() { noise(0.05, 0.12, 380); noise(0.05, 0.10, 380, 0.22); },
        tune(x = 0) { if (last < 1.2) return false; last = 0; let w = 0; for (const [n, l] of TUNE) { const f = 523.25 * 2 ** ((n + (x > 0.3 ? 5 : x < -0.3 ? -3 : 0)) / 12); tone(f, 0.34 * l, "triangle", 0.070, f, w); tone(f * 3, 0.10, "sine", 0.016, f * 3, w); w += l * BEAT; } return true; },
        tick(dt) { last += dt; E.to("long-street", WIND * on, { tc: 0.8 }); E.tick(); }, get wind_() { return on * WIND; }, stop() { E.stop(0.5); X.free("leaf68"); },
    };
}
