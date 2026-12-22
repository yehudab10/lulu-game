// 👂 RUCKUS's sounds without ears: every one rendered exactly as the synth plays it, then measured — its peak, how loud it is on good speakers and
// on a PHONE's (nothing under ~350 Hz comes out of one), how long, where its energy sits.   node scripts/looktest/ruckussounds.js
const fs = require("fs"), path = require("path"), SR = 24000;
const src = fs.readFileSync(path.join(__dirname, "../../3d/js/features/ruckus/sound.js"), "utf8"), body = src.slice(src.indexOf("const S = {") + 10, src.indexOf("\n};") + 2);
let buf; const add = (i, v) => { if (i >= 0 && i < buf.length) buf[i] += v; };
const wave = { sine: p => Math.sin(p), triangle: p => 2 / Math.PI * Math.asin(Math.sin(p)), square: p => (Math.sin(p) >= 0 ? 1 : -1), sawtooth: p => 2 * ((p / 6.28318) % 1) - 1 };
function tone(f, dur = 0.1, type = "sine", vol = 0.12, to = 0, when = 0) { let p = 0; const n = dur * SR | 0, t0 = when * SR | 0; for (let i = 0; i < n; i++) { const t = i / SR; p += 6.28318 * (to ? f * Math.pow(to / f, t / dur) : f) / SR; const g = t < 0.008 ? vol * t / 0.008 : vol * Math.pow(0.0001 / vol, (t - 0.008) / (dur - 0.008)); add(t0 + i, wave[type](p) * g); } }
function biquad(x, type, f, Q) { const w = 6.28318 * f / SR, a = Math.sin(w) / 2 / Q, c = Math.cos(w), a0 = 1 + a, b = type === "bp" ? [a, 0, -a] : [(1 + c) / 2, -(1 + c), (1 + c) / 2]; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return x.map(v => { const y = (b[0] * v + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - a) * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = y; return y; }); }
function noise(dur, vol, f) { const n = dur * SR | 0, x = Float32Array.from({ length: n }, (_, i) => (Math.random() * 2 - 1) * (1 - i / n)), y = biquad(x, "bp", Math.min(f, SR * 0.45), 0.8); for (let i = 0; i < n; i++) add(i, y[i] * vol); }
const S = new Function("tone", "noise", "return " + body)(tone, noise);
const db = v => (v > 1e-6 ? (20 * Math.log10(v)).toFixed(0).padStart(4) : " -inf"), loud = x => { let m = 0; const w = SR * 0.05 | 0; for (let i = 0; i + w <= x.length; i += w >> 1) { let e = 0; for (let k = 0; k < w; k++) e += x[i + k] ** 2; m = Math.max(m, Math.sqrt(e / w)); } return m; };
const bands = [[40, 160], [160, 400], [400, 1000], [1000, 2500], [2500, 6000]], glyph = " .:-=+*#%@";
function render(fn) { buf = new Float32Array(SR * 2); fn(); return buf; }
console.log("sound        peak  loud phone   ms   where it sits (40-160 | -400 | -1k | -2.5k | -6k Hz)");
const args = { windup: [0.5], sock: [0.9], gong: [0.9], knock: [0.9], whoosh: [0.7], whistle: [0.7], land: [0.8], tweet: [1] };
module.exports = {}; let quiet = [];
for (const k of [...Object.keys(S), "(coin)"]) {
    const x = render(() => (k === "(coin)" ? (tone(988, 0.08, "square", 0.07), tone(1319, 0.16, "square", 0.07, 0, 0.07)) : S[k](...(args[k] || [])))), ph = biquad(biquad(x, "hp", 350, 0.7), "hp", 350, 0.7);
    let end = 0; for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.004) end = i;
    const en = bands.map(([a, b]) => { let s = 0; const N = Math.min(end + 1, SR); for (let f = a; f < b; f += Math.max(15, (b - a) / 24)) { let re = 0, im = 0; for (let i = 0; i < N; i += 1) { const p = 6.28318 * f * i / SR; re += x[i] * Math.cos(p); im += x[i] * Math.sin(p); } s += re * re + im * im; } return Math.sqrt(s) * (b - a > 0 ? 1 : 0); }), mx = Math.max(...en);
    const L = loud(x), P = loud(ph); module.exports[k] = { loud: L, phone: P, peak: Math.max(...x.map(Math.abs)) }; if (P < 0.02 && k !== "(coin)") quiet.push(k);
    console.log(k.padEnd(12), db(Math.max(...x.map(Math.abs))), " " + db(L), " " + db(P), String(Math.round(end / SR * 1000)).padStart(5), "  ", en.map(v => glyph[Math.round(v / mx * 9)].repeat(6)).join("|"));
}
console.log("too quiet on a phone:", quiet.join(", ") || "none");
