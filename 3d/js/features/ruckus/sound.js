// (every hit has a layer over 400 Hz: a phone's speaker plays nothing under ~350 — measure with scripts/looktest/ruckussounds.js)
// features/ruckus — the sounds of a cartoon fight (the tiny synth): a wind-up that climbs, a big round hit, a slide whistle, a landing, birds.
import { ctx } from "../../core/ctx.js";
import { tone, noise } from "../interiors/fx.js";
const S = {
    // tone(freq, secs, wave, vol, slideTo, when)
    windup(k) { tone(150 + k * 260, 0.09, "triangle", 0.05 + k * 0.04, 190 + k * 330); tone(450 + k * 520, 0.09, "triangle", 0.035 + k * 0.03, 570 + k * 660); },
    whoosh(p) { noise(0.16 + p * 0.1, 0.05 + p * 0.05, 900 + p * 900); tone(300, 0.14, "sine", 0.05, 900); },
    sock(p) { tone(190, 0.16, "sine", 0.22, 55); tone(760, 0.13, "triangle", 0.1 + p * 0.08, 260); noise(0.07, 0.24 + p * 0.1, 1500); if (p > 0.5) tone(95, 0.3, "sine", 0.2, 40, 0.01); },
    gong(p) { tone(520, 0.9, "triangle", 0.1 + p * 0.05, 500); tone(787, 0.7, "sine", 0.06, 770); tone(1310, 0.45, "sine", 0.04, 1290); tone(120, 0.2, "sine", 0.2, 50); },
    knock(p) { tone(980, 0.06, "triangle", 0.14, 620); tone(420, 0.07, "square", 0.08, 250); tone(210, 0.12, "triangle", 0.18, 90); if (p > 0.5) tone(330, 0.07, "square", 0.05, 200, 0.09); },
    fwump() { noise(0.24, 0.3, 620); tone(480, 0.16, "sine", 0.07, 240); tone(120, 0.2, "sine", 0.14, 55); },
    squeak() { tone(900, 0.13, "square", 0.08, 1800); tone(1600, 0.2, "square", 0.06, 620, 0.13); tone(140, 0.12, "sine", 0.16, 60); },
    slap() { noise(0.05, 0.2, 2600); noise(0.14, 0.07, 700); tone(260, 0.1, "sine", 0.12, 90); },
    thud() { tone(85, 0.34, "sine", 0.3, 34); tone(560, 0.2, "triangle", 0.19, 190); noise(0.12, 0.34, 700); },
    // the flight: up and over, as long as they're in the air
    whistle(t) { tone(620, t * 0.45, "sine", 0.07, 1150); tone(1150, t * 0.6, "sine", 0.07, 300, t * 0.42); },
    land(p) { tone(110, 0.18, "sine", 0.16 + p * 0.1, 45); tone(520, 0.13, "triangle", 0.07 + p * 0.07, 210); noise(0.14, 0.18 + p * 0.12, 800); },
    boing() { tone(510, 0.12, "triangle", 0.09, 1260); tone(900, 0.24, "triangle", 0.07, 480, 0.1); tone(170, 0.12, "triangle", 0.1, 420); tone(300, 0.2, "triangle", 0.07, 160, 0.1); },
    splat() { noise(0.2, 0.18, 800); tone(150, 0.22, "square", 0.07, 50); },
    peel() { tone(700, 0.5, "sine", 0.05, 180); },
    tweet(k) { const f = 2100 + (k % 3) * 330; tone(f, 0.07, "sine", 0.05, f + 500); tone(f + 200, 0.06, "sine", 0.04, f - 200, 0.09); },
    hiss() { noise(0.45, 0.16, 5200); noise(0.3, 0.1, 3000); tone(150, 0.12, "sine", 0.1, 70, 0.05); },
    smash() { noise(0.08, 0.24, 3600); noise(0.35, 0.12, 5200); for (let i = 0; i < 6; i++) tone(1500 + (i * 517) % 1700, 0.12, "triangle", 0.05, 900, 0.05 + i * 0.055); },
    crash() { noise(0.22, 0.2, 1500); tone(480, 0.2, "triangle", 0.12, 170); tone(80, 0.3, "sine", 0.26, 36); noise(0.2, 0.16, 700); for (let i = 0; i < 4; i++) { tone(140 - i * 14, 0.14, "sine", 0.14, 55, 0.12 + i * 0.13); noise(0.08, 0.09, 900); } },
    crack2() { noise(0.05, 0.24, 1900); tone(300, 0.1, "square", 0.09, 120); tone(180, 0.18, "triangle", 0.12, 70, 0.08); },
    clang() { tone(330, 0.4, "square", 0.06, 300); tone(517, 0.3, "triangle", 0.09, 490); noise(0.12, 0.15, 1400); for (let i = 0; i < 3; i++) tone(420 + i * 60, 0.1, "square", 0.04, 300, 0.2 + i * 0.14); },
    bell() { for (const w of [0, 0.28]) { tone(1180, 0.7, "triangle", 0.1, 1170, w); tone(2360, 0.35, "sine", 0.05, 2340, w); } },
    twang() { tone(980, 0.05, "square", 0.06, 1500); tone(620, 0.3, "triangle", 0.1, 380, 0.02); noise(0.06, 0.2, 2400); },
    foomp() { noise(0.16, 0.3, 700); tone(130, 0.3, "sine", 0.3, 48); tone(620, 0.16, "triangle", 0.16, 210); noise(0.3, 0.1, 2600); },
    sproing(k = 0) { for (let i = 0; i < 5; i++) tone(520 + i * 90 - k * 60, 0.09, "triangle", 0.09 - i * 0.013, 900 - i * 60, i * 0.075); },
    rattle() { noise(0.03, 0.1, 3400); tone(740 + Math.random() * 300, 0.04, "square", 0.04, 520); },
    fizzle() { noise(0.28, 0.12, 4200); tone(880, 0.32, "sine", 0.08, 240); },
    slip() { tone(700, 0.2, "sine", 0.1, 1900); noise(0.06, 0.08, 3000); },
    // somebody's whole piano, all at once: a rumble, wood, and every string it had
    piano() { tone(70, 0.5, "sine", 0.3, 34); noise(0.3, 0.3, 900); [262, 277, 392, 415, 523, 554, 784, 831, 1109].forEach((f, i) => tone(f, 1.3 - i * 0.07, "triangle", 0.07, f * 0.985, 0.02 + (i * 37 % 9) * 0.012)); for (let i = 0; i < 4; i++) tone(1200 - i * 170, 0.25, "triangle", 0.05, 0, 0.7 + i * 0.16); },
    pop() { tone(420, 0.09, "sine", 0.15, 980); },
    whistleFor() { tone(1500, 0.16, "sine", 0.07, 2300); tone(2300, 0.2, "sine", 0.07, 1400, 0.18); },
    crack() { noise(0.03, 0.2, 3200); noise(0.03, 0.16, 2600); tone(523, 0.12, "triangle", 0.08, 0, 0.15); tone(784, 0.25, "triangle", 0.08, 0, 0.27); },
};
/** Played (tests: counted). */
export const played = {};
export function snd(name, ...a) { if (ctx.skipping) return; played[name] = (played[name] || 0) + 1; try { S[name] && S[name](...a); } catch (e) { /* no audio yet */ } }
