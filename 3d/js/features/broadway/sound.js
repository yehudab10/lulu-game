// features/broadway/sound.js — 🎻 WHAT THE PIT PLAYS: the two recordings (loaded when she walks in, never before), the synth's little band for
// everything between, the cast's babble (each voice its own), the noises, and the house laughing and clapping.
import * as A from "../../audio.js";
import { synth, tone, noise } from "../interiors/fx.js";
import { on } from "../../core/ctx.js";

/** In the iPhone app the two songs aren't in the download: they come from the site, when she's in her seat. */
const inApp = () => !!(typeof window !== "undefined" && window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
export const songUrl = f => (inApp() ? "https://lulu.boats/3d/" : "") + "assets/music/" + f + ".mp3";
export const preload = f => A.preloadMusic(songUrl(f));

const SCALE = [293.7, 311.1, 370, 392, 440, 466.2, 554.4, 587.3];        // D freygish: the scale of a complaint
/** One voice: a buzz through two mouth shapes. */
function syllable(s, when, f, v, vol) {
    const { ac, out } = s, t = ac.currentTime + when, d = v.d || 0.11, o = ac.createOscillator(), g = ac.createGain(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), m = ac.createGain();
    o.type = v.wave || "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (0.9 + Math.random() * 0.22), t + d);
    const V = [[700, 1200], [400, 2000], [500, 900], [350, 800], [600, 1700]][Math.floor(Math.random() * 5)]; f1.type = f2.type = "bandpass"; f1.Q.value = 5; f2.Q.value = 7; f1.frequency.value = V[0] * (v.size || 1); f2.frequency.value = V[1] * (v.size || 1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.018); g.gain.exponentialRampToValueAtTime(0.0001, t + d); m.gain.value = 0.7;
    o.connect(f1).connect(g); o.connect(f2).connect(m).connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
}
export function babble(text, voice, d) {
    const s = synth(); if (!s) return; const n = Math.max(1, (text.toLowerCase().match(/[aeiouy]+/g) || [1]).length), step = Math.min(0.2, d * 0.82 / n), up = /[?]\s*$/.test(text), loud = /!/.test(text);
    for (let i = 0; i < n; i++) if (i === 0 || i === n - 1 || Math.random() > 0.08) syllable(s, 0.04 + i * step, voice.f * (1 + 0.09 * Math.sin(i * 1.7) + (loud ? 0.1 : 0) + (up && i > n - 3 ? 0.25 : 0) - (!up && i === n - 1 ? 0.12 : 0)), voice, (voice.vol || 1) * (loud ? 0.5 : 0.36));
}
// ── the house: a clap is a click of noise; a hundred of them is applause (made once, played as wanted) ──
let clapB = null, laughB = null;
function buffers(ac) {
    const sr = ac.sampleRate, L = sr * 3; if (clapB && clapB.sampleRate === sr) return;
    clapB = ac.createBuffer(1, L, sr); let d = clapB.getChannelData(0); for (let k = 0; k < 420; k++) { const at = Math.floor(Math.random() * (L - 900)), a = 0.12 + Math.random() * 0.22, q = 0.985 + Math.random() * 0.01; let e = a, y = 0; for (let i = 0; i < 700; i++) { y = y * 0.35 + (Math.random() * 2 - 1) * 0.65; d[at + i] += y * e; e *= q; } }
    laughB = ac.createBuffer(1, L, sr); d = laughB.getChannelData(0); for (let k = 0; k < 34; k++) { const f = 130 + Math.random() * 230, st = Math.random() * 0.7, r = 4.6 + Math.random() * 2, n = 5 + Math.floor(Math.random() * 7), a = 0.035 + Math.random() * 0.035; for (let j = 0; j < n; j++) { const at = Math.floor((st + j / r) * sr), len = Math.floor(sr * 0.13); let ph = 0; for (let i = 0; i < len && at + i < L; i++) { const u = i / len, e = Math.sin(u * Math.PI) * (1 - j / n * 0.75); ph += f * (1 - 0.18 * u - j * 0.02) / sr; const w = ((ph % 1) * 2 - 1); d[at + i] += (w * 0.5 + (Math.random() * 2 - 1) * 0.55) * e * a; } } }
}
const LIVE = new Set();
/** The roomful is quiet: she is out of the door (it clapped on over the street, over the title). */
export function hush() { for (const { ac, b, g } of LIVE) try { const t = ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.12); b.stop(t + 0.7); } catch (e) { /* over */ } LIVE.clear(); }
on("state", ({ from, to }) => { if (LIVE.size && from === "interior" && to !== "interior") hush(); });
function crowd(kind, d, k) {
    const s = synth(); if (!s) return; const { ac, out } = s; buffers(ac); const b = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime; b.buffer = kind === "laugh" ? laughB : clapB; b.loop = kind !== "laugh"; f.type = "bandpass"; f.frequency.value = kind === "laugh" ? 900 : 1500; f.Q.value = 0.4;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.55 * k, t + (kind === "laugh" ? 0.12 : 0.6)); g.gain.setValueAtTime(0.55 * k, t + Math.max(0.7, d - 0.6)); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.7); b.connect(f).connect(g).connect(out); b.start(t); b.stop(t + d + 0.8); const c = { ac, b, g }; LIVE.add(c); b.onended = () => LIVE.delete(c);
}
export const SFX = {
    clank: () => { tone(196, 0.35, "square", 0.07, 180); tone(523, 0.22, "triangle", 0.1, 500); tone(1240, 0.12, "sine", 0.06); noise(0.06, 0.25, 2600); },
    hiss: d => { noise(d || 1.6, 0.16, 5200); noise((d || 1.6) * 0.8, 0.07, 2400); }, bang: () => { tone(88, 0.5, "sine", 0.4, 42); noise(0.25, 0.4, 320); tone(233, 0.4, "square", 0.05, 220); }, creak: () => { for (let i = 0; i < 6; i++) tone(170 + i * 22 + Math.random() * 20, 0.09, "sawtooth", 0.03, 0, i * 0.075); }, slam: () => { noise(0.12, 0.5, 260); tone(95, 0.18, "sine", 0.35, 50); },
    rimshot: () => { noise(0.07, 0.35, 1800); setTimeout(() => noise(0.07, 0.35, 1500), 140); setTimeout(() => { noise(0.5, 0.28, 6500); tone(120, 0.12, "sine", 0.3, 70); }, 330); }, roll: d => { const n = (d || 1.4) * 22; for (let i = 0; i < n; i++) setTimeout(() => noise(0.05, 0.05 + 0.13 * i / n, 1700), i * 45); }, cym: () => noise(0.9, 0.3, 6800), whoosh: () => { noise(0.5, 0.14, 700); }, rope: () => { for (let i = 0; i < 5; i++) tone(320 - i * 25, 0.05, "square", 0.025, 0, i * 0.12); },
    crash: () => { noise(0.5, 0.5, 900); [880, 1320, 1760, 660, 1100].forEach((f, i) => tone(f * (0.9 + Math.random() * 0.2), 0.5, "triangle", 0.09, 0, i * 0.07 + Math.random() * 0.05)); }, chomp: () => { noise(0.07, 0.35, 900); setTimeout(() => noise(0.08, 0.3, 700), 170); }, scream: d => { tone(880, d || 2.6, "sawtooth", 0.05, 1174); tone(886, d || 2.6, "triangle", 0.12, 1180); }, sting: () => { [146.8, 185, 220, 293.7].forEach(f => tone(f, 0.9, "sawtooth", 0.05)); tone(73, 0.9, "sine", 0.2); noise(0.4, 0.15, 5000); }, organ: () => { [146.8, 174.6, 220, 293.7, 440].forEach((f, i) => { tone(f, 1.8, "square", 0.03, 0, i * 0.02); tone(f * 2, 1.6, "sine", 0.05, 0, i * 0.02); }); },
    sneeze: () => { noise(0.25, 0.08, 2500); setTimeout(() => { noise(0.22, 0.5, 1900); tone(420, 0.16, "sawtooth", 0.07, 190); }, 430); }, squeak: () => { [2400, 2800, 2500].forEach((f, i) => tone(f, 0.05, "sine", 0.08, f * 1.2, i * 0.11)); },
    ring: () => { [659, 784, 988, 784, 659, 784, 988, 1319].forEach((f, i) => tone(f, 0.12, "square", 0.09, 0, i * 0.14)); }, crinkle: () => { for (let i = 0; i < 9; i++) setTimeout(() => noise(0.03 + Math.random() * 0.04, 0.22, 3200 + Math.random() * 3500), i * 60 + Math.random() * 50); }, shh: () => noise(0.7, 0.16, 6200), tap: () => { noise(0.025, 0.3, 3600); }, pop: () => tone(420, 0.09, "triangle", 0.16, 900), gong: () => { tone(110, 2.2, "sine", 0.25, 104); tone(277, 1.8, "triangle", 0.08, 270); }, wah: () => [392, 370, 349, 311].forEach((f, i) => tone(f, i === 3 ? 0.8 : 0.28, "sawtooth", 0.05, i === 3 ? 290 : f * 0.97, i * 0.3)), fork: () => tone(2300, 0.5, "sine", 0.08), gulp: () => { tone(210, 0.12, "sine", 0.2, 120); tone(260, 0.1, "sine", 0.15, 130, 0.14); }, door: () => { noise(0.09, 0.3, 500); tone(140, 0.1, "sine", 0.2, 90); },
};
/** The little band: which notes fall on beat n of a style. note(f, when in beats, length in beats, wave, loudness). */
export const STYLES = {
    overture(n, note) { const M = [4, 4, 5, 4, 3, 2, 3, null, 2, 2, 3, 2, 1, 0, 1, null, 4, 5, 6, 7, 6, 5, 4, null, 7, 4, 5, 2, 3, 1, 0, null], i = n % 32; note(n % 2 ? 220 : n % 4 ? 110 : 146.8, 0, 0.45, "triangle", 0.16); if (n % 2) { note(293.7, 0, 0.3, "square", 0.03); note(370, 0, 0.3, "square", 0.03); } if (M[i] != null) { note(SCALE[M[i]] * 2, 0, 0.8, "sawtooth", 0.05); if (i % 4 === 1) note(SCALE[Math.min(7, M[i] + 1)] * 2, 0.5, 0.4, "sawtooth", 0.045); } },
    tiptoe(n, note) { const M = [0, null, 2, null, 1, null, 3, 2]; note(n % 2 ? 0 : 73.4, 0, 0.3, "triangle", 0.2); if (M[n % 8] != null) note(SCALE[M[n % 8]], 0, 0.25, "square", 0.04); },
    bright(n, note) { const M = [0, 2, 4, 7, 6, 4, 5, 4, 3, 5, 4, 2, 3, 1, 0, null]; note(n % 2 ? 220 : 146.8, 0, 0.4, "triangle", 0.12); const m = M[n % 16]; if (m != null) note(SCALE[m] * 2, 0, 0.5, "triangle", 0.07); },
    doom(n, note) { if (n % 4 === 0) { note(73.4, 0, 3.6, "sawtooth", 0.05); note(110, 0, 3.6, "sawtooth", 0.03); } if (n % 4 === 2) note([146.8, 155.6, 185, 174.6][(n >> 2) % 4], 0, 1.6, "square", 0.035); },
    waltz(n, note) { note(n % 3 ? 220 : 110, 0, 0.5, "triangle", 0.13); const M = [4, null, 5, 6, null, 5, 4, 3, 2, 3, null, null, 2, null, 3, 4, null, 3, 2, 1, 0, 0, null, null]; const m = M[n % 24]; if (m != null) note(SCALE[m] * 2, 0, 0.9, "sine", 0.09); },
};
/** Everything one performance sounds like, told by the stage what t is. */
export class Pit {
    constructor(stage) { this.st = stage; this.song = null; this.next = -1; stage.on = (k, q) => this.cue(k, q); stage.hear = n => { if (SFX[n]) SFX[n](); }; this.synced = 0; this.quiet = 0; }
    cue(k, q) { try { if (k === "say" && !q.sung) { const c = this.st.S.cast[q.who]; if (c && c.voice) babble(q.text, c.voice, q.d); } else if (k === "snd") { const f = SFX[q.name]; if (f) f(q.arg); } else if (k === "aud" && q.kind !== "stand") { if (q.kind === "gasp") noise(0.5, 0.2, 1400); else crowd(q.kind, q.d, q.k); } } catch (e) { console.error("[broadway] sound", e); } }
    tick(t) {
        // the recording follows the clock (a phone that stalled is put back on the beat)
        const S = this.st.S; let s = null; for (const x of S.songs) if (t >= x.t0 && t < x.t1) s = x;
        if (s !== this.song) { this.song = s; this.next = -1; if (s) { A.setMusic(songUrl(s.file), { loop: false, once: true }); A.duckMusic(0.85); this.synced = -9; } else A.setMusic(null); }
        if (s) { const want = t - s.t0 + s.from, now = performance.now() / 1000; if (now - this.synced > 1.2) { const at = A.musicAt(); if (at != null && Math.abs(at - want) > 0.18) { A.musicSeek(want + 0.04); this.synced = now; } else if (at != null) this.synced = now - 0.8; } }
        let b = null; for (const x of S.bands) if (t >= x.t0 && t < x.t1) b = x; if (!b) { this.band = null; return; }
        const syn = synth(); if (!syn) return; const n = Math.floor((t - b.t0 + 0.12) * b.bpm / 60); if (this.band !== b) { this.band = b; this.next = n - 1; } if (n - this.next > 3) this.next = n - 1;
        while (this.next < n) { this.next++; const spb = 60 / b.bpm, w0 = Math.max(0, b.t0 + this.next * spb - t); STYLES[b.style](this.next, (f, w, l, type, v) => { if (f) tone(f, l * spb, type, v, 0, w0 + w * spb); }); }
    }
    stop() { if (this.song) A.setMusic(null); this.song = null; this.st.on = null; }
}
export const laughter = (d, k) => crowd("laugh", d, k);
export const applause = (d, k) => crowd("clap", d, k);
/** A roomful laughing for d seconds, k = how hard (0 … 1). */
export const crowdLive = () => LIVE.size;
export const crowdLaugh = (d, k) => crowd("laugh", d, k);
