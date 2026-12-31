// features/athome/rollears.js — WHAT ONE HEARS IN 7.2: what she's done, the casters, twelve pairs of slippers (each for themselves · nearly · all in one step), the wall with the piano's chord. Recordings; whatever doesn't come has something in its place.
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.stophelping = ["room-rolls-1", "room-rolls-2", "slippers-bunch-1", "slippers-bunch-2", "slippers-bunch-3", "room-lands", "cups-in-air", "room-turns", "gale-crumb", "floor-jerks", "chair-out", "table-opens", "cup"];
export function ears72() {
    void X.load("stophelping"); const E = X.mouth(), or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; }; return {
        does(id) { if (id === "book") noise(0.10, 0.10, 900); else if (id === "shop") tone(520, 0.03, "triangle", 0.05, 480); else if (id === "knot") noise(0.12, 0.05, 1500); else if (id === "leaf") noise(0.05, 0.10, 500); }, blows() { noise(0.28, 0.07, 2200); }, chair() { or("chair-out", { vol: 0.5 }, () => noise(0.12, 0.12, 700)); },
        cause(id) { if (id === "book") or("cups-in-air", { vol: 1 }, () => tone(90, 0.12, "sine", 0.3, 60)); if (id === "shop") or("room-turns", { vol: 1 }, () => tone(80, 0.2, "sine", 0.3, 50)); if (id === "crumb") or("gale-crumb", { vol: 0.9 }, () => noise(1.2, 0.2, 700)); if (id === "leaf") or("floor-jerks", { vol: 1 }, () => noise(0.2, 0.3, 400)); },
        rolls(n, i) { or(`room-rolls-${i + 1}`, { vol: 0.7 }, () => noise(1.4, 0.10, 300)); or(`slippers-bunch-${Math.min(2, n) + 1}`, { vol: 0.95 }, () => { for (let k = 0; k < 8; k++) noise(0.04, 0.08, 500, 0.06 + 0.19 * k); }); }, lands(n, i) { or("room-lands", { vol: i ? 0.8 : 0.95, late: 0.08 }, () => tone(70, 0.15, "sine", 0.3, 50)); void n; },
        tips() { or("table-opens", { vol: 0.35, rate: 1.4 }, () => noise(0.3, 0.1, 500)); }, down() { tone(95, 0.18, "sine", 0.30, 62); noise(0.06, 0.25, 420); E.play("cup", { vol: 0.5, late: 0.06 }); },
        tick(dt) { E.tick(dt); }, stop() { E.stop(0.4); X.free("stophelping"); },
    };
}
