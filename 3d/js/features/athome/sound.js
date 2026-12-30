// features/athome/sound.js — the sounds here all go through these two, so that a recording can write down what was heard and when (window.__heard: a list, only if somebody has put one there).
import * as FX from "../interiors/fx.js";
const say = (...a) => { const H = typeof window !== "undefined" && window.__heard; if (H) H.push([window.__now ? window.__now() : 0, ...a]); };
export function tone(f, dur = 0.1, type = "sine", vol = 0.12, to = 0, when = 0) { say("t", f, dur, type, vol, to, when); FX.tone(f, dur, type, vol, to, when); }
export function noise(dur, vol, f, when = 0) { say("n", dur, vol, f, when); FX.noise(dur, vol, f, when); }
