// A VOICE MOVES THE MOUTH. How loud it is opens the jaw, the text says which shape the lips take; where the voice pauses, the mouth closes and the text waits.
//   const curve = loudness(audioBuffer);                                    // once a line, or made ahead and kept as numbers 0…1, 50 a second
//   oro.say("I heard.", { curve, time: () => ctx.currentTime - startedAt });    // time = where the sound really is: the mouth can't run ahead of it
//   oro.say(null, { level: () => 0…1 });  …  oro.hush();                       // no text, only a live level (breath, singing, somebody far off)
export const HZ = 50;
/** an AudioBuffer (or { sampleRate, getChannelData }) → loudness 0…1, HZ times a second; 1 = as loud as this line gets, silence is 0 */
export function loudness(buf, hz = HZ) {
    const d = buf.getChannelData(0), n = buf.sampleRate / hz, N = Math.max(1, Math.ceil(d.length / n)), v = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0, c = 0; for (let j = Math.floor(i * n), e = Math.min(d.length, Math.floor((i + 1) * n)); j < e; j++, c++) s += d[j] * d[j]; v[i] = Math.sqrt(s / Math.max(1, c)); }
    const o = [...v].sort((a, b) => a - b), top = o[Math.floor(N * .95)] || 1e-6, low = Math.min(o[Math.floor(N * .10)] || 0, top * .12); return v.map(x => Math.max(0, Math.min(1, (x - low) / (top - low))));
}
const GATE = .07;
/** where in the text the voice is at every step: only sounding time counts */
export function track(curve) { let s = 0; const at = new Float32Array(curve.length + 1); for (let i = 0; i < curve.length; i++) { if (curve[i] > GATE) s++; at[i + 1] = s; } const all = s || 1; return at.map(x => x / all); }
/** one moment of a spoken line: → { k: loudness now, at: 0…1 through the text or null, over } */
export function hear(o, t) {
    if (o.level) return { k: Math.max(0, Math.min(1, +o.level() || 0)), at: null, over: false };
    const hz = o.hz || HZ, c = o.curve, x = Math.max(0, t * hz), i = Math.min(c.length - 1, Math.floor(x)), f = Math.min(1, x - i), b = c[Math.min(c.length - 1, i + 1)]; o.track = o.track || track(c); return { k: x >= c.length ? 0 : c[i] + (b - c[i]) * f, at: o.track[i] + (o.track[i + 1] - o.track[i]) * f, over: x >= c.length };
}
export const open = k => k <= GATE ? 0 : Math.pow((k - GATE) / (1 - GATE), .75);
