// features/athome/whoears.js — WHAT ONE HEARS IN 7.1 (chapter 7, WHO'S THAT?): a step and a hop of hers, the eye's blink, the cups, slippers on the stairs, and at the end one knock, tiny, and one from overhead. Recordings; whatever doesn't come has something in its place.
//     const E = ears71()   E.step() · E.hops() · E.lands() · E.shuts(): hers · E.blinks(): the big one's · E.cup(k) · E.stairs(0 … 1): how near they are · E.falls() · E.thump(): far below · E.small() · E.big() · E.tick(dt) · E.stop()
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.who71 = ["slippers-1", "slippers-2", "slippers-3", "cup", "window-hum", "stop-thump", "window-knock-1", "broom-knock-3"];
export function ears71() {
    void X.load("who71"); const E = X.mouth(), or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; }; let near = 0, next = 0, i = 0; return {
        step() { or(`slippers-${1 + i++ % 3}`, { vol: 0.35 }, () => noise(0.05, 0.10, 420)); }, hops() { noise(0.06, 0.07, 700); }, lands() { noise(0.05, 0.16, 300); tone(110, 0.07, "sine", 0.12, 80); }, shuts() { tone(880, 0.03, "sine", 0.035, 760); },
        blinks() { noise(0.05, 0.10, 420); tone(150, 0.10, "sine", 0.10, 96); }, cup(k = 1) { or("cup", { vol: 0.22 * k, rate: 0.95 + 0.12 * Math.random() }, () => tone(1500 + 400 * Math.random(), 0.05, "sine", 0.03 * k)); },
        stairs(k) { near = k; }, falls() { noise(0.9, 0.05, 260); }, thump() { or("stop-thump", { vol: 0.35, hz: 500 }, () => tone(58, 0.35, "sine", 0.26, 40)); },
        small() { or("window-knock-1", { vol: 0.35, rate: 1.7 }, () => tone(720, 0.04, "triangle", 0.10, 620)); }, big() { or("broom-knock-3", { vol: 1, rate: 0.55 }, null); tone(64, 0.45, "sine", 0.34, 38); noise(0.30, 0.22, 240); },
        tick(dt) { E.to("window-hum", 0.12, { tc: 0.8 }); if (near > 0 && (next -= dt) <= 0) { next = 0.11 + 0.05 * Math.random(); or(`slippers-${1 + i++ % 3}`, { vol: 0.10 + 0.40 * near, rate: 0.9 + 0.25 * Math.random() }, () => noise(0.04, 0.04 + 0.08 * near, 380 + 160 * Math.random())); } E.tick(dt); }, stop() { E.stop(0.4); X.free("who71"); },
    };
}
