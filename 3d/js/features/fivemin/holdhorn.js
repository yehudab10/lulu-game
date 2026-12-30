// features/fivemin/holdhorn.js — FORTY HORNS, EACH ANOTHER ONE (chapter 5, 5.7): long, short, short, very small, over a lot of water. horn(i | "his", pan)
// Two reeds a third or so apart, as cars had them, dull with distance, and the far shore says it once more. His is the one everybody in Midwood knows: A flat (sound.js › tune).
import { sharedAudio, sharedOut } from "../../audio.js";
const TWO = [1.26, 1.2, 1.335, 1.25, 1.19, 1.5, 1.26], KIND = ["sawtooth", "square", "triangle", "sawtooth"];
export function horn(i, pan = 0.3) {
    const a = sharedAudio(); if (!a) return; const his = i === "his", n = his ? 0 : i, f0 = his ? 415.3 : 262 * Math.pow(2, ((n * 5) % 17) / 12), r = his ? 1.26 : TWO[n % TWO.length], t0 = a.currentTime + 0.02, u = his ? 0.62 : 0.40 + (n * 3 % 5) * 0.045;
    const low = a.createBiquadFilter(), g = a.createGain(), out = a.createGain(), P = a.createStereoPanner ? a.createStereoPanner() : null, d = a.createDelay(1), dg = a.createGain(), dl = a.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = his ? 1500 : 850 + (n * 37 % 6) * 90; low.Q.value = 0.6; out.gain.value = his ? 0.085 : 0.034; d.delayTime.value = 0.31 + (n % 4) * 0.03; dg.gain.value = 0.34; dl.type = "lowpass"; dl.frequency.value = 520; g.gain.value = 0;
    const end = t0 + u * 2.9, O = [f0, f0 * r].map((f, k) => { const o = a.createOscillator(); o.type = his ? "sawtooth" : KIND[n % KIND.length]; o.frequency.value = f; o.detune.value = k * 7; o.connect(low); o.start(t0); o.stop(end + 0.1); return o; });
    for (const [at, len] of [[0, u], [u * 1.28, u * 0.36], [u * 1.92, u * 0.42]]) { g.gain.setValueAtTime(0.0001, t0 + at); g.gain.linearRampToValueAtTime(1, t0 + at + 0.025); g.gain.setValueAtTime(1, t0 + at + len - 0.03); g.gain.linearRampToValueAtTime(0.0001, t0 + at + len); }
    low.connect(g); g.connect(out); g.connect(d); d.connect(dl); dl.connect(dg); dg.connect(out); if (P) { P.pan.value = pan; out.connect(P); P.connect(sharedOut()); } else out.connect(sharedOut()); O[0].onended = () => setTimeout(() => out.disconnect(), 900);
}
