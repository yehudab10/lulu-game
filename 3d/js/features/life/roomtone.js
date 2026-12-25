// features/life/roomtone.js — 🔈 A ROOM IS NEVER QUITE SILENT (ci/soundsync): the air in it, very low, by what kind of room it is (a fridge, an office's
// vents, a plane), and when it rains outside, the rain on its windows: the street's rain used to stop dead at every door. Made of noise and at most
// two soft tones; one small set of nodes while she is in a room, none anywhere else. A little nearer when no music plays. Quiet while the game is
// paused, a cutscene is skipped, with ⚙️ 🐦 Street sounds off, with Sound off (the shared bus).
import { ctx, hook } from "../../core/ctx.js";
import { audio, sharedAudio, sharedOut, musicSrc } from "../../audio.js";
import { soundsOn } from "./common.js";
import { current } from "../interiors/engine.js";
import { roomTone } from "../../score.js";

/** air = the noise's level, lp = how dull; hum = soft tones [Hz, level]; under = no window: no rain. (Levels are at the bus, before its volume.) */
export const TONES = {
    air: { air: 0.0065, lp: 420 },
    fridge: { air: 0.0055, lp: 380, hum: [[60, 0.0021], [120, 0.0013]] },
    vents: { air: 0.0095, lp: 620, hum: [[120, 0.0008]] },
    deep: { air: 0.0095, lp: 190, under: true },
    plane: { air: 0.0125, lp: 520, hum: [[86, 0.0024], [129, 0.001]], under: true },
};
const RAIN = 0.02;
export const RT = { room: null, kind: "", N: null, level: 0, rain: 0, made: 0, freed: 0 };
let brown = null;
function noise(a) {
    if (brown && brown.sampleRate === a.sampleRate) return brown;
    const n = a.sampleRate * 4, x = Math.round(a.sampleRate * 0.4), d0 = new Float32Array(n + x); let y = 0;
    for (let i = 0; i < d0.length; i++) { y = (y + (Math.random() * 2 - 1) * 0.12) * 0.97; d0[i] = y * 1.6; }
    brown = a.createBuffer(1, n, a.sampleRate); const d = brown.getChannelData(0); d.set(d0.subarray(0, n));
    for (let i = 0; i < x; i++) { const k = i / x; d[i] = d0[i] * Math.sqrt(k) + d0[n + i] * Math.sqrt(1 - k); }          // (no seam where it goes round)
    return brown;
}
function start(a, T) { const out = a.createGain(); out.gain.value = 0; out.connect(sharedOut()); RT.made++; return build(a, T, out); }
function build(a, T, out) {
    const src = a.createBufferSource(), lp = a.createBiquadFilter(), g = a.createGain(), stop = [src];
    src.buffer = noise(a); src.loop = true; lp.type = "lowpass"; lp.frequency.value = T.lp; g.gain.value = T.air; src.connect(lp).connect(g).connect(out); src.start(0, Math.random() * 3);
    for (const [f, v] of T.hum || []) { const o = a.createOscillator(), h = a.createGain(); o.frequency.value = f * (0.985 + Math.random() * 0.03); h.gain.value = v; o.connect(h).connect(out); o.start(); stop.push(o); }
    return { a, out, stop, rain: null };
}
/** The rain on the glass: the same noise, brighter, with a slow swell (made the first time it rains while she's in). */
function rainOf(N) {
    const { a, out } = N, s = a.createBufferSource(), hp = a.createBiquadFilter(), lp = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
    s.buffer = noise(a); s.loop = true; s.playbackRate.value = 1.7; hp.type = "highpass"; hp.frequency.value = 500; lp.type = "lowpass"; lp.frequency.value = 2600; g.gain.value = 0; lfo.frequency.value = 0.13; depth.gain.value = 0;
    s.connect(hp).connect(lp).connect(g).connect(out); lfo.connect(depth).connect(g.gain); s.start(0, Math.random() * 3); lfo.start(); N.stop.push(s, lfo); N.rain = { g, depth };
}
function end() {
    const N = RT.N; RT.N = null; RT.kind = ""; RT.level = RT.rain = 0; if (!N) return;
    const t = N.a.currentTime, last = N.stop[0]; N.out.gain.cancelScheduledValues(t); N.out.gain.setTargetAtTime(0, t, 0.09);
    last.onended = () => { try { N.out.disconnect(); } catch (e) { /* gone */ } RT.freed++; };
    for (const n of N.stop) { try { n.stop(t + 0.5); } catch (e) { /* over */ } }
}
function tick() {
    const R = ctx.view && !ctx.skipping ? current() : null, here = R && R.ready && R.set && ctx.view.scene === R.set.scene && ctx.enabled("life") && soundsOn() ? R : null;
    if (!here || here !== RT.room) { if (RT.N) end(); RT.room = here; if (!here) return; }
    if (!audio.ready) return;
    if (!RT.N) { const k = roomTone(R.def); if (!k) return; RT.kind = k; RT.N = start(sharedAudio(), TONES[k] || TONES.air); }
    const N = RT.N, T = TONES[RT.kind] || TONES.air, t = N.a.currentTime, A = ctx.atmos, wet = !T.under && A && A.weather === "rain" ? 1 : 0;
    const level = ctx.paused ? 0 : musicSrc() && audio.musicOn ? 0.7 : 1.15, rain = wet ? RAIN : 0;
    if (level !== RT.level) { RT.level = level; N.out.gain.setTargetAtTime(level, t, ctx.paused ? 0.06 : 0.5); }
    if (rain !== RT.rain) { RT.rain = rain; if (!N.rain) rainOf(N); N.rain.g.gain.setTargetAtTime(rain, t, 1.2); N.rain.depth.gain.setTargetAtTime(rain * 0.3, t, 1.2); }
}
hook("tick", () => { try { tick(); } catch (e) { if (!RT.err) { RT.err = 1; console.error("[life] room tone", e); } } });
export const roomToneInfo = () => ({ kind: RT.kind, level: RT.level, rain: RT.rain, on: !!RT.N, nodes: RT.N ? RT.N.stop.length : 0, made: RT.made, freed: RT.freed });
/** Tests: a room's air rendered alone (an OfflineAudioContext), as loud as it is heard with no music: its level in dB, 1 s in. */
export async function measureTone(kind, rain = false) {
    const sr = 24000, o = new OfflineAudioContext(1, sr * 3, sr), keep = brown; brown = null;
    const T = TONES[kind], out = o.createGain(); out.gain.value = 1.15; out.connect(o.destination);
    const N = build(o, T, out); if (rain) { rainOf(N); N.rain.g.gain.value = RAIN; }
    const d = (await o.startRendering()).getChannelData(0); brown = keep; let e = 0, m = 0; for (let i = sr; i < d.length; i++) { e += d[i] * d[i]; m = Math.max(m, Math.abs(d[i])); }
    return { kind, rain, db: +(10 * Math.log10(e / (d.length - sr))).toFixed(1), peak: +(20 * Math.log10(m)).toFixed(1) };
}
