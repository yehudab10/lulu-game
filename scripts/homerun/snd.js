// scripts/homerun/snd.js — every sound goes through these two, so that a recording can write down what was heard and when (window.__heard, if somebody has put one there).
import * as FX from "../../3d/js/features/interiors/fx.js";
const say = (...a) => { const H = window.__heard; if (H) H.push([window.__now ? window.__now() : 0, ...a]); };
export function tone(f, dur = 0.1, type = "sine", vol = 0.12, to = 0, when = 0) { say("t", f, dur, type, vol, to, when); FX.tone(f, dur, type, vol, to, when); }
export function noise(dur, vol, f, when = 0) { say("n", dur, vol, f, when); FX.noise(dur, vol, f, when); }
export const hz = (n, base = 196) => base * 2 ** (n / 12);
