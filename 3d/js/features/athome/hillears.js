// features/athome/hillears.js — WHAT ONE HEARS IN 6.4: the book under the cloth, a hill, and then a table that answers: two chords out of a row of houses, a murmur from a window, washing in the wind, a tick per tree and per lamp. Recordings; whatever doesn't come has something in its place.
import * as X_ from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
import { BELL } from "./bowears.js";
Object.assign(X_.TAKES, { "card-turn": 3, "plate-soft": 5, "come-in": 3 }); Object.assign(X_.LOOPS, { "sea-laps": 9 }); X_.NEEDS.hill64 = ["paper", "card-turn", "sleeve", "house-lift", "receiver-hello-1", "receiver-hello-2", "hang-up", "houses-chord-1", "houses-chord-2", "washing-snap", "come-in", "leaves", "house-bell", "goodnights-room", "foil", "plate-soft", "cup", "ball-wall", "sea-laps"];
/** blossom goes up the scale under the finger, lamps go down it */
const UP = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5], DOWN = [987.8, 880, 784, 659.3, 587.3, 523.3, 440, 392];
export function ears64() {
    void X_.load("hill64"); const E = X_.mouth(); let nu = 0, nd = 0; const or = (n, o, f) => { const h = E.play(n, o); if (!h && f) f(); return h; };
    return {
        page() { or("card-turn", { vol: 0.5, rate: 0.8 }, () => noise(0.10, 0.08, 2600)); }, sighs() { noise(0.55, 0.05, 900); }, shut() { or("paper", { vol: 0.8, rate: 0.8 }, () => noise(0.12, 0.2, 700)); tone(120, 0.12, "sine", 0.16, 70); }, lifts() { or("sleeve", { vol: 0.5 }, () => noise(0.2, 0.08, 1200)); },
        slides(k) { noise(0.06, 0.05 + 0.10 * k, 520); }, hill() { or("house-lift", { vol: 0.7, rate: 0.85 }, () => tone(60, 1.2, "sine", 0.2, 95)); }, balls() { for (let i = 0; i < 6; i++) or("ball-wall", { vol: 0.28, rate: 1.1 + 0.12 * i, late: 0.25 + 0.31 * i }, () => tone(300 - i * 20, 0.05, "sine", 0.08, 200, 0.25 + 0.31 * i)); }, bark(i = 0) { for (const l of [0, 0.19]) { tone(430 + 90 * i, 0.075, "sawtooth", 0.035, 250 + 60 * i, l); noise(0.05, 0.05, 900, l); } },
        hello(i) { or("receiver-hello-" + i, { vol: 0.55 }); }, hangs() { or("hang-up", { vol: 0.8 }, () => tone(900, 0.05, "square", 0.05)); },
        chord(i) { or("houses-chord-" + i, { vol: 0.95 }, () => { for (const f of i === 1 ? [196, 247, 294] : [220, 277, 330]) tone(f, 1.1, "sawtooth", 0.03, f); }); }, comein() { or("come-in", { vol: 1.2 }); }, snap() { or("washing-snap", { vol: 0.8 }, () => noise(0.12, 0.2, 1500)); }, wind(k) { noise(0.12, 0.04 + 0.07 * k, 520); },
        tree(i) { tone(UP[(i ?? nu++) % 8], 0.16, "sine", 0.07); noise(0.02, 0.03, 4200); }, falls() { or("leaves", { vol: 0.35, secs: 1.2 }); }, lamp(i) { tone(DOWN[(i ?? nd++) % 8], 0.22, "triangle", 0.06); }, starts() { nu = nd = 0; },
        pulls(k) { tone(170 + 200 * k, 0.05, "sawtooth", 0.05, 190 + 220 * k); }, pops() { noise(0.10, 0.2, 1100); tone(392, 0.12, "triangle", 0.10, 784); tone(784, 0.3, "triangle", 0.06, 0, 0.10); },
        bell() { for (const w of [BELL.before, BELL.before + BELL.gap]) or("house-bell", { vol: BELL.vol, late: w }, () => tone(1480, 0.3, "sine", 0.1, 1476, w)); }, plates() { or("plate-soft", { vol: 0.7 }); or("plate-soft", { vol: 0.6, late: 0.5 }); }, foil() { or("foil", { vol: 0.7 }, () => noise(0.3, 0.08, 5000)); }, nights() { or("goodnights-room", { vol: 0.85 }); },
        sea(k) { E.to("sea-laps", 0.18 * k); }, tick() { E.tick(); }, stop() { E.stop(0.4); X_.free("hill64"); },
    };
}
