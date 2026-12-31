// features/athome/bowears.js — WHAT ONE HEARS AFTER THE BOW (6.3). Recordings where there are any; what isn't there yet (roar-twenty, snort-lulu, goodnights-room, house-bell) has something in its place.
// BELL: two short ones, from very far down, and nobody turns round for them. The roar has a mouth of its own, and goes down a little around both (dips), so little that one doesn't notice: only the bell is clearer.
import * as X_ from "../fivemin/sound.js";
import { tone } from "./sound.js";
/** (on their way: "roar-twenty", "snort-lulu", "goodnights-room", "house-bell". As soon as one of these files is here, its name goes to the front of this list, and that's all) */
X_.NEEDS.bow63 = ["good-nights", "laugh", "up-laugh-lulu", "cup", "chair-out", "leaves"];
/** seconds between the two rings · how loud · DIP: how far down the roar goes for them (0 … 1), from when before the first to when after the second */
export const BELL = { gap: 0.55, vol: 0.8, dip: 0.55, before: 0.12, after: 0.45 };
export function ears63() {
    void X_.load("bow63"); const E = X_.mouth(), R = X_.mouth(); let t = 0, at = -9, run = []; const or = (n, o, f) => { const h = E.play(n, o); if (h) run.push(h); else if (f) f(); return h; };
    return {
        /** the big bow has pulled itself tight, far away */ tied() { E.play("leaves", { vol: 0.5, late: 0.6 }); },
        snort() { or("snort-lulu", { vol: 1 }, () => or("up-laugh-lulu", { vol: 0.9 })); },
        roars() { const h = R.play("roar-twenty", { vol: 1 }); if (h) run.push(h); else for (let i = 0; i < 8; i++) { const q = R.play("laugh", { vol: (i < 4 ? 0.62 : 0.34), late: i < 4 ? 0.03 * i : 1.35 + 0.22 * (i - 4), pan: [-0.6, 0.5, -0.15, 0.2][i % 4], rate: 0.9 + 0.07 * (i % 4) }); if (q) run.push(q); } for (let i = 0; i < 3; i++) E.play("cup", { vol: 0.35, rate: 1.1 + 0.12 * i, late: 0.10 + 0.13 * i }); },
        bell() { at = t; for (const w of [0, BELL.gap]) or("house-bell", { vol: BELL.vol, late: w }, () => { tone(1480, 0.30, "sine", 0.10, 1476, w); tone(2230, 0.22, "sine", 0.05, 2226, w); tone(740, 0.26, "sine", 0.03, 0, w); }); },
        plate() { E.play("chair-out", { vol: 0.6 }); E.play("cup", { vol: 0.8, late: 0.45, rate: 0.85 }); }, nights() { or("goodnights-room", { vol: 0.9 }, () => or("good-nights", { vol: 0.5, secs: 2.6 })); },
        hush() { for (const h of run) h.end(0.15); run = []; at = -9; },
        tick(dt) { t += dt; const d = t - at, on = d > -BELL.before && d < BELL.gap + BELL.after; E.tick(); R.tick(on ? BELL.dip : 1); }, stop() { E.stop(0.4); R.stop(0.4); X_.free("bow63"); }, get dipped() { return t - at < BELL.gap + BELL.after; },
    };
}
