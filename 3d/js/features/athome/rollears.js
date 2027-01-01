// features/athome/rollears.js — WHAT ONE HEARS IN 7.2: what she's done, the casters, twelve pairs of slippers (each for themselves · nearly · all in one step), the wall with the piano's chord. Recordings; whatever doesn't come has something in its place.
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.stophelping = ["room-rolls-1", "room-rolls-2", "slippers-bunch-1", "slippers-bunch-2", "slippers-bunch-3", "room-lands", "cups-in-air", "room-turns", "gale-crumb", "floor-jerks", "chair-out", "table-opens", "cup", "murmur-twenty"]; X.LOOPS["murmur-twenty"] = 14;
export function ears72() {
    void X.load("stophelping"); const E = X.mouth(), or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; }; let sorry = 0, left = -3; return {
        lamp() { noise(0.025, 0.14, 2600); noise(0.02, 0.10, 1700, 0.09); }, does(id) { if (id === "book") noise(0.10, 0.10, 900); else if (id === "shop") tone(520, 0.03, "triangle", 0.05, 480); else if (id === "knot") noise(0.12, 0.05, 1500); else if (id === "leaf") noise(0.05, 0.10, 500); }, blows() { noise(0.28, 0.07, 2200); }, chair() { or("chair-out", { vol: 0.5 }, () => noise(0.12, 0.12, 700)); },
        cause(id) { if (id === "book") or("cups-in-air", { vol: 1 }, () => tone(90, 0.12, "sine", 0.3, 60)); if (id === "shop") or("room-turns", { vol: 1 }, () => tone(80, 0.2, "sine", 0.3, 50)); if (id === "crumb") or("gale-crumb", { vol: 0.9 }, () => noise(1.2, 0.2, 700)); if (id === "leaf") or("floor-jerks", { vol: 1 }, () => noise(0.2, 0.3, 400)); },
        rolls(n, i) { or(`room-rolls-${i + 1}`, { vol: 0.7 }, () => noise(1.4, 0.10, 300)); or(`slippers-bunch-${Math.min(2, n) + 1}`, { vol: 0.95 }, () => { for (let k = 0; k < 8; k++) noise(0.04, 0.08, 500, 0.06 + 0.19 * k); }); }, lands(n, i) { or("room-lands", { vol: i ? 0.8 : 0.95, late: 0.08 }, () => tone(70, 0.15, "sine", 0.3, 50)); if (!i) { sorry = [0.55, 0.35, 0][Math.min(2, n)]; left = sorry ? 0.5 : -3; if (sorry) E.to("murmur-twenty", sorry, { tc: 0.06, hz: 2600 }); } },          // (they say sorry to each other: a murmur, half a second. The third time nobody says anything)
        tips() { or("table-opens", { vol: 0.35, rate: 1.4 }, () => noise(0.3, 0.1, 500)); }, down() { tone(95, 0.18, "sine", 0.30, 62); noise(0.06, 0.25, 420); E.play("cup", { vol: 0.5, late: 0.06 }); },
        tick(dt) { if (left > -3 && (left -= dt) <= 0) E.to("murmur-twenty", 0, { tc: 0.28 }); E.tick(dt); }, stop() { E.stop(0.4); X.free("stophelping"); },
    };
}
// ── 7.7: the lamp hums; the elevator comes up, floor by floor, and at each one more people get in, with more chairs; the telephone
X.NEEDS.clearatable = ["lamp-hum", "dial-tone", "dial-jumps", "floor-ding", "more-chairs", "chair-out"]; X.LOOPS["dial-tone"] = 4.4;          // (a loop without a length throws in every picture, and the scene stands still)
export function ears77() {
    void X.load("clearatable"); const E = X.mouth(), or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; }; let tone_ = 0; return {
        /** k 0 … 1: how near they are */
        floor(k) { or("dial-jumps", { vol: 0.7 }, () => tone(820, 0.03, "square", 0.05, 760)); or("floor-ding", { vol: 0.35 + 0.40 * k, late: 0.16 }, () => tone(1180, 0.5, "sine", 0.05 + 0.05 * k, 1170)); or("more-chairs", { vol: 0.25 + 0.65 * k, late: 0.55 }, () => { for (let i = 0; i < 4; i++) noise(0.05, 0.04 + 0.05 * k, 420 + 90 * i, 0.55 + 0.17 * i); }); },
        lifts() { noise(0.03, 0.12, 1600); tone_ = 1; }, hangs() { noise(0.04, 0.18, 900); tone_ = 0; }, turns() { tone_ = 0; for (let i = 0; i < 9; i++) noise(0.018, 0.07, 2100, i * 0.045); for (let i = 0; i < 9; i++) noise(0.014, 0.05, 2600, 0.52 + i * 0.075); },
        chair(k = 1) { or("chair-out", { vol: 0.35 * k }, () => noise(0.12, 0.12 * k, 700)); }, wood() { noise(0.03, 0.06, 700); }, house() { tone(520, 0.03, "triangle", 0.05, 480); }, paper() { noise(0.10, 0.05, 2400); }, opens() { noise(0.7, 0.10, 500); },
        tick(dt) { E.to("lamp-hum", 0.10, { tc: 0.6 }); E.to("dial-tone", tone_ ? 0.16 : 0, { tc: 0.03 }); E.tick(dt); }, stop() { E.stop(0.4); X.free("clearatable"); },
    };
}
