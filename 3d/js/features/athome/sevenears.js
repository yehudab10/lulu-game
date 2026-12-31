// features/athome/sevenears.js — WHAT ONE HEARS OVER THE ROOFS (chapter 6, 6.6 SEVEN O'CLOCK). Recordings; whatever doesn't come has something in its place.
// THE TRUMPET is the clock of this scene: one round, 16 seconds, a breath, and from the beginning. Every time exactly the same, with the same slip in the middle; it doesn't wait for anybody and nobody hurries it. Nothing gets out of tune or slower. That it begins again is all there is.
//     const E = ears66()   E.at(t, dt, inside: 0 … 1)  t: seconds since it was wound, every frame · E.blows(t): 1 he's playing … 0 he has let it sink (for the picture) · E.rounds: how often it has begun · E.bell() · E.hears("window" | "grating" | "tomato" | "blind") · E.again() · E.stop()
import * as X from "../fivemin/sound.js";
import { tone, noise } from "./sound.js";
X.NEEDS.seven66 = ["roof-trumpet", "roof-party", "sill-window", "grating-sit", "peel-tomato", "blind", "bell-two"]; X.LOOPS["roof-party"] = 8;
/** seconds: when he begins · one round · in it: the slip (from, to), the last note's end, and when he lifts it again */
export const PIECE = { from: 6, round: 16, slip: [8.32, 8.75], ends: 14.3, lifts: 15.5 };
/** how loud: the trumpet, everybody · INSIDE: through the wall, that much of it · how far down both go while the bell rings */
const VOL = { trumpet: 0.75, party: 0.5 }, INSIDE = 0.34, DIP = 0.45, BELL = 1.7;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** where in the piece he is at t; before the first round it's less than 0 */
export const inPiece = t => t < PIECE.from ? t - PIECE.from : (t - PIECE.from) % PIECE.round;
export const roundAt = t => t < PIECE.from ? 0 : Math.floor((t - PIECE.from) / PIECE.round) + 1;
export function blows(t) { const q = inPiece(t), [a, b] = PIECE.slip; if (q < 0) return cl(1 + q / 0.4); if (q >= PIECE.ends) return Math.max(1 - cl((q - PIECE.ends) / 0.45), cl((q - PIECE.lifts) / 0.45)); return 1 - 0.45 * (cl((q - a) / 0.10) - cl((q - b) / 0.18)); }
export function ears66() {
    void X.load("seven66"); const E = X.mouth(), T = X.mouth(); let n = 0, now = null, rang = 9; const or = (name, o, f) => E.play(name, o) || f();
    const hush = s => { if (now) now.end(s); now = null; };
    return {
        blows, get rounds() { return n; },
        at(t, dt, inside = 0) { rang += dt; const r = roundAt(t); if (r !== n) { if (r > n) { hush(0.05); now = T.play("roof-trumpet", { vol: VOL.trumpet, pan: -0.15, hz: inside > 0.5 ? 1500 : 16000 }); } n = r; } const k = cl((t - 4.2) / 7); E.to("roof-party", VOL.party * k * (1 - (1 - INSIDE) * inside) * (rang < BELL ? DIP : 1), { hz: inside > 0.5 ? 900 : 9000, tc: 0.3 }); E.tick(); T.tick((1 - (1 - INSIDE) * inside) * (rang < BELL ? DIP : 1)); },
        /** nothing's been wound, or it's been undone */ quiet() { if (n || now) { hush(0.3); n = 0; } E.to("roof-party", 0, { tc: 0.2 }); E.tick(); T.tick(); },
        bell() { rang = 0; or("bell-two", { vol: 0.8 }, () => { for (const w of [0, 0.55]) { tone(1480, 0.30, "sine", 0.10, 1476, w); tone(2230, 0.22, "sine", 0.05, 2226, w); } }); },
        hears(w) { if (w === "window") or("sill-window", { vol: 0.8 }, () => { noise(0.05, 0.10, 900); tone(196, 0.12, "sine", 0.05, 180); }); if (w === "grating") or("grating-sit", { vol: 0.8 }, () => { noise(0.05, 0.10, 2600); tone(523, 0.20, "triangle", 0.035, 519); }); if (w === "tomato") or("peel-tomato", { vol: 0.8 }, () => noise(0.02, 0.06, 1200)); if (w === "blind") or("blind", { vol: 0.85 }, () => { noise(0.45, 0.10, 1700); noise(0.04, 0.16, 500, 0.6); }); },
        stop() { E.stop(0.5); T.stop(0.5); X.free("seven66"); },
    };
}
