// features/piano/synth.js — 🔊 THE SOUND: a piano, a keyboard and a guitar made here (no files). Each is three notes drawn once by the browser's own
// offline renderer (off the main thread: no frame waits for it); every key is one of them played faster or slower. Until they are ready a key is
// the rooms' plain tone, so the first press always sounds. At most VOICES at once: the oldest goes.
import { synth, tone } from "../interiors/fx.js";

const BASE = [48, 60, 72], SEC = 2.6, VOICES = 26, SET = new Map(), V = [];
export const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function draw(kind, m, rate) {
    const oc = new OfflineAudioContext(1, Math.ceil(SEC * rate), rate), f = hz(m), end = SEC - 0.02;
    const part = (freq, amp, decay, type = "sine", at = 0.004) => { if (freq > rate * 0.42) return; const o = oc.createOscillator(), g = oc.createGain(); o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(amp, at); g.gain.exponentialRampToValueAtTime(amp * 0.0008, Math.min(end, decay)); o.connect(g).connect(oc.destination); o.start(0); o.stop(Math.min(end, decay)); };
    const knock = (amp, freq, len) => { const n = (rate * len) | 0, b = oc.createBuffer(1, n, rate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const s = oc.createBufferSource(), q = oc.createBiquadFilter(), g = oc.createGain(); s.buffer = b; q.type = "lowpass"; q.frequency.value = freq; g.gain.value = amp; s.connect(q).connect(g).connect(oc.destination); s.start(0); };
    if (kind === "keys") {          // (a wedding band's keyboard: a soft bell on a round body)
        part(f, 0.5, 2.4); part(f * 2, 0.12, 1.4); part(f * 4, 0.1, 0.5); part(f * 7.02, 0.05, 0.22); part(f * 1.003, 0.18, 2.2);
    } else if (kind === "guitar") {
        for (let k = 1; k <= 11; k++) part(f * k * Math.sqrt(1 + 0.00008 * k * k), 0.42 * Math.pow(k, -0.95) * Math.abs(Math.sin(k * Math.PI * 0.19)) * 1.5, 1.9 / Math.pow(k, 0.62), "sine", 0.002);
        knock(0.12, 1400, 0.03);
    } else {          // (a real string is a little sharp of the plain multiples, and there are two or three of them a note)
        const n = m < 55 ? 13 : m < 67 ? 10 : 7;
        for (let k = 1; k <= n; k++) { const s = Math.sqrt(1 + 0.00035 * k * k), a = 0.46 * Math.pow(k, -1.25) * (k === 7 ? 0.3 : 1), d = 2.5 / Math.pow(k, 0.55); part(f * k * s, a * 0.6, d); part(f * k * s * 1.0009, a * 0.4, d * 0.9); }
        knock(0.16, 900, 0.045);
    }
    return oc.startRendering();
}
/** Have an instrument drawn (asked when she sits down). */
export function ready(kind = "piano") {
    const A = synth(); if (!A || typeof OfflineAudioContext === "undefined") return null;
    let S = SET.get(kind); if (S) return S;
    S = { buf: [null, null, null] }; SET.set(kind, S);
    BASE.forEach((m, i) => { try { draw(kind, m, A.ac.sampleRate).then(b => { S.buf[i] = b; }, () => 0); } catch (e) { /* (an old browser: the plain tone stays) */ } });
    return S;
}
export const STATS = { n: 0, plain: 0 };
/** Note m → a handle for off(). vol ~0.5 · in: seconds from now · len: it is let go by itself after this long */
export function on(m, { vol = 0.5, kind = "piano", wait = 0, len = 0, bend = 1 } = {}) {
    STATS.n++;
    const A = synth(); if (!A) return null;
    const S = ready(kind), i = m < 54 ? 0 : m < 67 ? 1 : 2, buf = S && S.buf[i];
    if (!buf) { STATS.plain++; tone(hz(m), 0.6, "triangle", vol * 0.22, 0, wait); return null; }
    const t = A.ac.currentTime + Math.max(0, wait), s = A.ac.createBufferSource(), g = A.ac.createGain(); s.buffer = buf; s.playbackRate.value = Math.pow(2, (m - BASE[i]) / 12) * bend; g.gain.setValueAtTime(vol, t); s.connect(g).connect(A.out); s.start(t);
    const v = { s, g, t, m }; V.push(v); s.onended = () => { const k = V.indexOf(v); if (k >= 0) V.splice(k, 1); try { g.disconnect(); } catch (e) { /* */ } };
    if (len > 0) { g.gain.setTargetAtTime(0, t + len, 0.14); s.stop(t + len + 0.9); }
    if (V.length > VOICES) off(V[0], 0.03);
    return v;
}
/** 🎸 Chord k of rules.js › STRUM, string by string → a handle for off(). */
const VOICE = [[48, 52, 55, 60, 64], [43, 47, 50, 55, 59, 67], [50, 57, 62, 66], [45, 52, 57, 60, 64], [40, 47, 52, 55, 59, 64], [40, 47, 52, 56, 59, 64], [50, 57, 62, 65], [41, 48, 53, 57, 60, 65]];
export function strum(k, { vol = 0.5, wait = 0, len = 0 } = {}) { const L = VOICE[k]; return L ? L.map((m, i) => on(m, { vol: vol * (0.62 - i * 0.03), kind: "guitar", wait: wait + i * 0.017, len })) : null; }
export function off(v, k = 0.13) { if (Array.isArray(v)) { for (const x of v) off(x, k); return; } if (!v || v.gone) return; v.gone = true; const A = synth(); if (!A) return; try { const t = Math.max(A.ac.currentTime, v.t); v.g.gain.setTargetAtTime(0, t, k); v.s.stop(t + k * 6); } catch (e) { /* it had ended */ } }
export function quiet() { for (const v of V.slice()) off(v, 0.05); }
