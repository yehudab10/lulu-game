// features/town — a tiny WebAudio synth for the town: goose honks, minivan horns (the
// two-tone "beep-BEEP" of a hundred carpools), the speed-bump THUNK, an e-bike bell.
// Own context (like hustle / banter); quiet while skipping or with Sound off.
import { ctx } from "../../core/ctx.js";
import { save3d } from "../../core/save.js";
import { sharedAudio, sharedOut } from "../../audio.js";

let ac = null, out = null;
function audio() {
    if (save3d.sound === false || ctx.skipping || ctx.TEST) return null;
    if (!ac) {
        const AC = sharedAudio();
        if (!AC) return null;
        ac = AC;
        out = ac.createGain();
        out.gain.value = 0.7;
        out.connect(sharedOut());
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    return ac.state === "running" ? ac : null;
}
window.addEventListener("pointerdown", () => audio(), { passive: true });
window.addEventListener("keydown", () => audio(), { passive: true });

function tone(f, dur, { type = "sine", vol = 0.12, at = 0, slide = 0, lp = 0 } = {}) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + at;
    const o = a.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (lp) { const f2 = a.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = lp; o.connect(f2); node = f2; }
    node.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.05);
}
/** vol: 0..1 by distance. */
export function goose(vol = 1) {
    const v = 0.1 * vol;
    tone(520, 0.16, { type: "sawtooth", vol: v, slide: 430, lp: 1400 });
    tone(540, 0.2, { type: "sawtooth", vol: v, at: 0.2, slide: 420, lp: 1300 });
}
export function minivanHorn(vol = 1) {
    tone(392, 0.18, { type: "square", vol: 0.05 * vol, lp: 1800 });
    tone(466, 0.32, { type: "square", vol: 0.05 * vol, at: 0.22, lp: 1800 });
}
export function thunk(power = 1) { tone(90, 0.16, { type: "sine", vol: 0.25 * Math.min(1, power), slide: 50 }); tone(140, 0.06, { type: "triangle", vol: 0.08 * power }); }
/** A little tune: [[freq Hz, beats], …] at `bpm` (a busker's guitar: a plucked triangle + its octave, softly). */
export function tune(notes, bpm = 120, vol = 1, at0 = 0) {
    const b = 60 / bpm;
    let at = at0;
    for (const [f, n] of notes) { if (f) { tone(f, Math.min(0.5, n * b * 0.9), { type: "triangle", vol: 0.06 * vol, at, lp: 2400 }); tone(f / 2, n * b * 0.8, { type: "sine", vol: 0.03 * vol, at }); } at += n * b; }
    return at - at0;
}
/** A clap (a short noise-ish burst). */
export function clap(vol = 1) { tone(1900, 0.05, { type: "square", vol: 0.03 * vol, slide: 600, lp: 3000 }); tone(320, 0.06, { type: "triangle", vol: 0.04 * vol, slide: 140 }); }
export function bell() { tone(1760, 0.18, { type: "triangle", vol: 0.05 }); tone(1760, 0.22, { type: "triangle", vol: 0.05, at: 0.12 }); }
export function ping() { tone(1318, 0.09, { type: "sine", vol: 0.06 }); tone(1760, 0.12, { type: "sine", vol: 0.05, at: 0.08 }); }
/** A pigeon's coo (vol: 0..1 by distance). */
export function coo(vol = 1) { tone(330, 0.22, { type: "sine", vol: 0.07 * vol, slide: 280, lp: 900 }); tone(300, 0.3, { type: "sine", vol: 0.06 * vol, at: 0.26, slide: 250, lp: 800 }); }
/** 🚋 The tram's bell (ding-ding) as it pulls away — ci/jerusalem's light rail. */
export function tramBell(vol = 1) { for (const at of [0, 0.22]) { tone(1318, 0.28, { type: "triangle", vol: 0.07 * vol, at }); tone(2637, 0.18, { type: "sine", vol: 0.025 * vol, at }); } }
/** The subway's door chime (ding… dong): stand clear of the closing doors, please. */
export function chime(vol = 1) { tone(988, 0.35, { type: "sine", vol: 0.06 * vol }); tone(784, 0.5, { type: "sine", vol: 0.06 * vol, at: 0.32 }); }
// a train going over: a looping band of low noise whose loudness follows the nearest train (0 = silent)
let rum = null;
export function rumble(vol) {
    const a = vol > 0.01 || rum ? audio() : null;
    if (!a) return;
    if (!rum) {
        const len = a.sampleRate * 2, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) { last = (last + (Math.random() * 2 - 1) * 0.08) * 0.985; d[i] = last * 4 * (1 + 0.35 * Math.sin(i / a.sampleRate * Math.PI * 2 * 6)); }
        const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
        const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 260;
        const g = a.createGain(); g.gain.value = 0;
        src.connect(lp); lp.connect(g); g.connect(out); src.start();
        rum = { src, g };
    }
    // (and it dies away by itself: nobody asks any more once she's through a door or the game is paused, and it went on at its last loudness)
    const t = a.currentTime, G = rum.g.gain; G.cancelScheduledValues(t); G.setTargetAtTime(Math.min(1, vol) * 0.5, t, 0.12); G.setTargetAtTime(0, t + 0.5, 0.15);
}
/** Noise through a band, swelling and falling (a train's doors, its air). */
function puff(dur, f0, f1, vol, at = 0, q = 0.9) {
    const a = audio(); if (!a) return;
    if (!nz) { nz = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + at, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = nz; s.loop = true; f.type = "bandpass"; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
let nz = null;
/** A train's doors: the air, the leaves sliding on their rail · and arriving (shut: rubber on rubber, open: a softer stop). */
export function doorsSlide(vol = 1, opening = true) { if (opening) puff(0.22, 3800, 1500, 0.06 * vol); puff(0.4, 520, opening ? 760 : 420, 0.1 * vol, opening ? 0.05 : 0); }
export function doorsStop(vol = 1, shut = true) { tone(shut ? 105 : 150, 0.13, { type: "sine", vol: (shut ? 0.17 : 0.09) * vol, slide: 60 }); puff(0.05, 900, 400, (shut ? 0.09 : 0.05) * vol); }
/** Wheels over a joint in the rail: two knocks, `gap` s apart. */
export function clack(vol = 1, gap = 0.16) { const w = 0.93 + Math.random() * 0.14; for (const [at, k] of [[0, 1], [gap, 0.8]]) { tone(118 * w, 0.09, { type: "sine", vol: 0.1 * vol * k, at, slide: 66 }); puff(0.035, 1250 * w, 700, 0.05 * vol * k, at, 1.4); } }
export function rumbleStop() { if (rum) { try { rum.src.stop(); } catch (e) { /* stopped */ } rum = null; } }
/** A bumped parked car's alarm: a few rising whoops (vol 0..1). */
export function alarm(vol = 1) {
    for (let k = 0; k < 4; k++) tone(620, 0.24, { type: "square", vol: 0.035 * vol, at: k * 0.28, slide: 1240, lp: 2200 });
}
