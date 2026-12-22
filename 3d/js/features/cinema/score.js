// features/cinema/score.js — 🎹 WHAT A FILM SOUNDS LIKE: a small band in code (the tunes are ours), the voices (the theater's babble), the noises, the
// audience, and the projector's rattle under it all. The film tells it what t is; nothing here keeps its own time.
import { synth, tone, noise } from "../interiors/fx.js";
import { SFX, babble, applause, laughter } from "../broadway/sound.js";
const N = n => 220 * Math.pow(2, n / 12);        // half-steps from A3
/** A style: what falls on beat n. p(half-steps from A3, start in beats, length in beats, wave, loudness) */
const STYLES = {
    magic(n, p) { const M = [0, 7, 12, 11, 12, 14, 8, null, 5, 12, 11, 8, 7, 5, 4, null, 0, 7, 12, 14, 15, 17, 14, null, 12, 11, 8, 7, 8, 4, 0, null], m = M[n % 32], b = [0, 0, -4, -4, 5, 5, -5, -5][(n >> 2) % 8]; if (n % 4 === 0) p(b - 12, 0, 3.4, "triangle", 0.1); if (n % 2) p(b + (n % 4 === 1 ? 3 : 7), 0, 0.6, "sine", 0.05); if (m != null) { p(m + 12, 0, 1.1, "sine", 0.1); p(m + 24, 0.02, 0.7, "sine", 0.035); } },
    warm(n, p) { const C = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 2]][(n >> 2) % 4]; if (n % 4 === 0) for (const c of C) p(c - 12, 0, 3.8, "triangle", 0.045); p(C[n % 3], 0, 0.9, "sine", 0.05); const M = [16, null, 14, 12, null, 11, 12, null, 9, null, 12, 16, 14, null, null, null], m = M[n % 16]; if (m != null) p(m, 0, 1.5, "sine", 0.075); },
    tiptoe(n, p) { const M = [0, null, 3, null, 6, 5, 3, null, -1, null, 2, null, 5, 3, 2, null]; p(n % 2 ? -5 : -12, 0, 0.22, "triangle", 0.12); const m = M[n % 16]; if (m != null) p(m + 12, 0, 0.2, "square", 0.028); },
    doom(n, p) { const b = [0, 0, 1, -1][(n >> 2) % 4]; if (n % 4 === 0) { p(b - 24, 0, 3.9, "sawtooth", 0.05); p(b - 17, 0, 3.9, "sawtooth", 0.03); } if (n % 2 === 0) p(b - 12, 0, 0.4, "square", 0.03); if (n % 8 === 5) { p(13, 0, 0.5, "sawtooth", 0.03); p(12, 0.5, 1.6, "sawtooth", 0.03); } },
    march(n, p) { p(n % 2 ? -5 : -12, 0, 0.35, "triangle", 0.16); if (n % 2) { p(0, 0, 0.2, "square", 0.022); p(3, 0, 0.2, "square", 0.022); } p(48, 0, 0.05, "noise", 0.05); const M = [12, 12, 15, 12, 19, null, 15, null, 17, 17, 20, 17, 15, null, 14, null], m = M[n % 16]; if (m != null) p(m, 0, 0.7, "sawtooth", 0.04); },
    drums(n, p) { p(-24, 0, 0.5, "sine", 0.32); p(-24, 0.5, 0.3, "sine", n % 4 === 3 ? 0.3 : 0.12); if (n % 2) p(40, 0, 0.12, "noise", 0.12); if (n % 8 === 0) { p(-12, 0, 5, "sawtooth", 0.035); p(-5, 0, 5, "sawtooth", 0.025); } if (n % 8 === 6) p(1, 0, 1.4, "sawtooth", 0.028); },
    bossa(n, p) { const b = [0, 0, 5, 5, -2, -2, 3, -5][(n >> 2) % 8]; p(b - 12, 0, 0.6, "triangle", 0.15); p(b - 5, 0.5, 0.4, "triangle", 0.08); if (n % 2) { p(b + 3, 0, 0.25, "sine", 0.05); p(b + 10, 0, 0.25, "sine", 0.05); } p(50, 0.5, 0.05, "noise", 0.05); const M = [15, null, 14, 15, 17, null, 12, null, null, 10, 12, 15, 14, null, 10, null], m = M[n % 16]; if (m != null) p(m, n % 3 ? 0.25 : 0, 0.7, "sine", 0.075); },
    west(n, p) { if (n % 2 === 0) p(-24, 0, 1, "sine", 0.18); const M = [0, 5, 0, 5, 0, null, null, null, -4, null, -2, null, -7, null, null, null], m = M[n % 16]; if (m != null) p(m + 12, 0, m === 0 ? 0.3 : 1.2, "sine", 0.1); if (n % 4 === 2) p(-5, 0, 1.6, "sawtooth", 0.025); },
};
export class Score {
    constructor() { this.b = null; this.n = -1; this.vol = 1; }
    /** Hang it on a film: its cues come here. */
    hook(film) { this.film = film; film.on = (k, q) => this.cue(k, q); }
    cue(k, q) { try { if (this.mute) return; if (k === "say") { const c = this.film.F.cast[q.who] || this.film.F.voices && this.film.F.voices[q.who]; if (c && c.voice) babble(q.text, Object.assign({}, c.voice, { vol: (c.voice.vol || 1) * 1.1 * this.vol }), q.d); } else if (k === "snd") { const f = SFX[q.name] || MORE[q.name]; if (f) f(q.arg); } else if (k === "aud") { if (q.kind === "gasp") noise(0.5, 0.16, 1400); else if (q.kind === "laugh") laughter(q.d, q.k * 0.75); else applause(q.d, q.k * 0.6); } } catch (e) { console.error("[cinema] sound", e); } }
    tick(t) {
        const F = this.film && this.film.F; if (!F || this.mute) return; let b = null; for (const x of F.bands) if (t >= x.t0 && t < x.t1) b = x; if (!b) { this.b = null; return; } if (!synth()) return;
        const n = Math.floor((t - b.t0 + 0.14) * b.bpm / 60); if (this.b !== b) { this.b = b; this.n = n - 1; } if (n - this.n > 3 || n < this.n) this.n = n - 1; const spb = 60 / b.bpm;
        while (this.n < n) { this.n++; const w0 = Math.max(0, b.t0 + this.n * spb - t); STYLES[b.style](this.n, (h, w, l, type, v) => { v *= (b.vol || 1) * this.vol; if (type === "noise") { if (w0 + w * spb < 0.02) noise(l * spb, v, 5000); else setTimeout(() => noise(l * spb, v, 5000), (w0 + w * spb) * 1000); } else tone(N(h), l * spb, type, v, 0, w0 + w * spb); }); }
    }
    stop() { if (this.film) this.film.on = null; this.film = null; this.b = null; }
}
/** Noises only films make. */
const MORE = { horn: () => { tone(392, 0.7, "sawtooth", 0.09, 388); tone(494, 0.7, "sawtooth", 0.07, 490); }, phone: () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) tone(i % 2 ? 1300 : 1050, 0.05, "square", 0.05, 0, r * 0.7 + i * 0.05); }, rocket: d => { noise(d || 2.4, 0.4, 420); tone(60, d || 2.4, "sawtooth", 0.09, 190); }, boing: () => tone(150, 0.45, "sine", 0.25, 520), beep: () => tone(880, 0.12, "sine", 0.12), plop: () => { tone(300, 0.14, "sine", 0.22, 90); noise(0.1, 0.1, 900); }, boom: () => { tone(52, 1.4, "sine", 0.5, 30); noise(0.8, 0.35, 220); }, engine: () => { for (let i = 0; i < 10; i++) tone(70 + i * 6, 0.12, "sawtooth", 0.06, 90 + i * 6, i * 0.09); } };
export { SFX, MORE };
