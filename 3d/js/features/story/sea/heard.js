// features/story/sea/heard.js — WHAT ONE HEARS AT THE SEA (docs/story/sound/SEA.md: every file, how loud, when). The picture leads: nothing here runs by a clock of its own; what is loud hangs on the second T of `opening` (rise.js), on how deep she stands, on where she walks.
// Three pictures have no music: the dark behind them, the people in the glass, the quiet. Nothing may seem to be a voice, from above least of all: what is deep here has no pitch, no slide and no beat of a word.
//   SCORE[scene](q) → { loops: { name: [volume, top in Hz] }, now: [[name, volume, pan], …] }   sums only; q = what the picture says (look, below)
// What the picture says is G.sea (rise.js, walls.js). makeHeard(sound): .step(dt, G) once a frame · .cue("roar" | "drums") = now (else the trial does it by itself) · .end()
import { back, bottom, thin, DEEP, UNDER } from "./way.js";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), run = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
/** a line through points: [[t, v], …] */
const line = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) return mix(L[i - 1][1], L[i][1], run(t, L[i - 1][0], L[i][0])); return L.at(-1)[1]; };
const takes = (n, k) => Array.from({ length: k }, (_, i) => `${n}-${i + 1}`);
/** what goes round, and after how many seconds. Each file has a third of a second of itself before and behind the round, so that it has no seam even where a browser doesn't take off the silence an .mp3 begins with */
export const LOOPS = { "sea-wind": 11, "sea-waves": 10, "sea-chin": 9, "sea-drain": 6.5, "sea-deep": 9, "sea-tear": 7, "sea-steps": 10, "sea-murmur": 8, "sea-beyond": 8, "sea-under": 8, "sea-quiet": 10.5, "timbrel-one": 4.8, "timbrel-tens": 4.8, "timbrel-hundreds": 9.6 };
const IN = 0.17;
/** the kinds with several takes (chapter.sounds) */
export const sounds = Object.fromEntries([["breath-in", 3], ["breath-out", 3], ["wade", 5], ["wade-deep", 4], ["swell", 2], ["drops", 4], ["course", 3], ["drip-wide", 4], ["donkey-steps", 2], ["donkey-nose", 3], ["drip-under", 3], ["groan", 3], ["thunder-far", 2], ["flap", 3]].map(([n, k]) => [n, takes(n, k)]));
/** feet: hard wet ground between the walls; mud is for the first steps (script, 6) */
export const steps = { hard: takes("step-hard", 5), mud: takes("step-mud", 4) }, floors = { way: ["hard"] };
/** what each scene fetches */
export const NEEDS = {
    dark: ["sea-wind", "sea-waves", "sea-murmur", "flap"],
    opening: ["sea-wind", "sea-waves", "sea-chin", "sea-drain", "sea-deep", "sea-tear", "sea-steps", "sea-murmur", "sea-beyond", "breath-in", "breath-out", "wade", "wade-deep", "swell", "drops", "course", "drip-wide", "donkey-nose"],
    walls: ["sea-wind", "sea-steps", "sea-murmur", "sea-beyond", "sea-under", "drip-wide", "donkey-steps", "donkey-nose"],
    vault: ["sea-wind", "sea-steps", "sea-murmur", "sea-beyond", "sea-under", "drip-under", "groan", "donkey-nose", "thunder-far", "roar"],
    morning: ["sea-quiet", "timbrel-one", "timbrel-tens", "timbrel-hundreds", "men-breath"],
};
/** now and then: one of that kind after a to b seconds, at some side */
const every = (q, k, a, b, vol, spread = 0.6) => { const o = q.due[k]; if (o === undefined) { q.due[k] = q.t + mix(a, b, q.rnd()) * 0.6; return null; } if (q.t < o) return null; q.due[k] = q.t + mix(a, b, q.rnd()); return [k, vol, (q.rnd() * 2 - 1) * spread]; };
/** the clock has just gone past this second */
const at = (q, T) => q.T0 < T && q.T >= T && q.T0 > 0;
/** between the walls and on under the water: v = 0 open sky … 1 under the vault */
function way(q) {
    const v = run(q.s, UNDER - 6, UNDER + 12), close = clamp((5 - thin(q.s)) / 4) * (1 - v), N = [], hushed = q.after === null ? 1 : line(q.after, [[0, 1], [3, 0.55], [9, 0.10], [17, 0.10], [24, 0.6]]);
    if (v < 0.5) N.push(every(q, "drip-wide", 5, 12, 0.5), every(q, "donkey-steps", 12, 22, 0.45, 0.8), every(q, "donkey-nose", 13, 27, 0.4, 0.8)); else N.push(every(q, "drip-under", 3.5, 9, 0.5), every(q, "groan", 8, 16, 0.75 * hushed, 0.5), every(q, "donkey-nose", 16, 30, 0.3, 0.8));
    return { loops: { "sea-steps": [mix(0.62, 0.78, v) * hushed, mix(6000, 1300, v)], "sea-murmur": [mix(0.34, 0.24, v) * hushed, mix(3000, 750, v)], "sea-beyond": [0.24 + 0.62 * close - 0.24 * v, 1200], "sea-wind": [0.20 * (1 - v), 800], "sea-under": [0.8 * v * mix(0.25, 1, hushed), 2000] }, now: N };
}
export const SCORE = {
    /** the wind, for hours; and the shouting that stops, row by row, till everybody looks the same way */
    dark: q => ({ loops: { "sea-wind": [0.62 * q.gust, 6000], "sea-waves": [0.24, 1500], "sea-murmur": [line(q.t, [[0, 0.75], [5, 0.7], [16, 0.07]]), 3000] }, now: [every(q, "flap", 4, 10, 0.4)] }),
    opening(q) {
        const { T, t } = q, d = clamp(q.depth / DEEP), ear = run(d, 0.72, 0.97), /* (it goes quiet first: so the rise needn't be loud) */ shut = run(T, 7.5, 16), N = [], b = q.b;
        const L = {
            /* the wind: loud on the shore; at the chin the water is louder; the walls shut it out; and much later one hears it again, a long way up */
            "sea-wind": [T > 26 ? 0.045 + 0.13 * run(T, 34, 40) : 0.50 * q.gust * mix(1, 0.42, ear) * (1 - shut), T > 26 ? 800 : mix(mix(6000, 1500, ear), 260, shut)],
            "sea-waves": [(T > 0 ? 0.42 * (1 - run(T, 6, 12.5)) : mix(0.34, 0.42, d)) * mix(1, 0.6, ear), T > 6 ? mix(4500, 700, run(T, 6, 12)) : 4500],
            "sea-chin": [0.72 * ear * (1 - run(T, 6.2, 9)), 5000], "sea-murmur": [T > 30 ? 0.26 * run(T, 38, 44) : 0.5 * (1 - run(q.s, -13, -5)) * (T > 0 ? 0 : 1), 2600],
            /* down: it draws back, on both sides and out along the way, and goes on doing it */
            "sea-drain": [line(T, [[5.8, 0], [8.2, 0.50], [11, 0.54], [14, 0.32], [18, 0.10], [21, 0]]), line(T, [[7, 4200], [12, 2300], [19, 600]])],
            /* up: twenty seconds of something that has nearly no sound, only weight; what else there is gets duller under it */
            "sea-deep": [line(T, [[10.5, 0], [14, 0.17], [18.5, 0.42], [23.5, 0.68], [26.2, 0.52], [29.6, 0]]), line(T, [[11, 420], [23, 1500], [28, 500]]), mix(0.86, 1.02, run(T, 11, 24))], "sea-tear": [line(T, [[10.5, 0], [14, 0.12], [18.5, 0.42], [23.5, 1.05], [26, 0.62], [29.6, 0]]), line(T, [[11, 700], [23.5, 3200], [28, 500]])],
            /* and the people, when they can walk again: first ours, then through the wall the others */
            "sea-steps": [0.60 * run(T, 34.6, 40), 5000], "sea-beyond": [0.42 * run(T, 36.5, 42), 1200],
        };
        // her breath: the deeper, the nearer and the quicker; with the one more step she takes it and holds it. She lets it go when the water is at her belt
        if (T <= 0 && d > 0.5 && t > b.next) { b.out = !b.out; b.next = t + (b.out ? mix(1.9, 1.35, ear) : mix(1.5, 1.1, ear)); N.push([b.out ? "breath-out" : "breath-in", mix(0.18, 1, ear) * (b.out ? 0.9 : 1), 0]); }
        if (at(q, 4.72) && !(b.out === false && b.next - t > 0.5)) N.push(["breath-in", 1.15, 0]); if (at(q, 9.4)) N.push(["breath-out", 1.0, 0]); if (at(q, 14.2)) N.push(["breath-in", 0.45, 0]); if (at(q, 16.0)) N.push(["breath-out", 0.35, 0]);
        // legs in the water, hers first; and somebody else's, round about
        if (T < 9) { for (const [k, w, p] of [["her", 0.62, 0], ["grandpa", 0.36, -0.35], ["uri", 0.34, 0.5]]) { const o = q.who[k]; if (o === undefined) continue; const l = q.legs[k] || (q.legs[k] = { s: o, d: 0.3 }); l.d += Math.abs(o - l.s); l.s = o; if (l.d > 0.62) { l.d = 0; const z = DEEP - bottom(o); if (z > 0.06) N.push(z < 0.5 ? ["wade", w * mix(0.5, 1, clamp(z * 3)), p] : ["wade-deep", w * mix(1, 0.45, clamp((z - 0.8) * 2)), p]); } } if (T <= 0 && q.s > -9) N.push(every(q, "wade-deep", 2.2, 5, 0.16, 0.9)); }
        // a swell comes over her
        if (T < 5.5 && q.swell.high > 0.05 && q.swell.off < 3.4 && q.swell.off > -2 && !q.b.wave) { q.b.wave = true; N.push(["swell", mix(0.30, 0.8, d), 0.2]); } if (q.swell.high < 0.02) q.b.wave = false;
        // out of a thousand sleeves
        if (T > 7.6 && T < 27 && q.rnd() < q.dt * line(T, [[7.6, 1], [10, 6], [14, 3.5], [20, 1.1], [27, 0.2]])) N.push(["drops", line(T, [[8, 0.75], [20, 0.4], [27, 0.2]]) * mix(0.35, 1, q.rnd() ** 2), q.rnd() * 1.6 - 0.8]);
        // course by course it sets
        [[19.4, 0.40, -0.5], [21.5, 0.55, 0.5], [23.3, 0.70, -0.35], [24.9, 0.62, 0.45], [26.4, 0.45, -0.6], [27.9, 0.28, 0.6]].forEach(([a, v, p]) => { if (at(q, a)) N.push(["course", v, p]); });
        // and then it's done, and quieter than before, but not dead: air, a long way up. One drop, and how long it goes on; and somebody breathes again
        if (at(q, 31.6)) N.push(["drip-wide", 0.62, 0.4]); if (at(q, 33.2)) N.push(["breath-out", 0.34, 0]); if (at(q, 35.0)) N.push(["drip-wide", 0.40, -0.55]); if (T > 36) N.push(every(q, "drip-wide", 4, 9, 0.4)); if (at(q, 39.5)) N.push(["donkey-nose", 0.5, 0.45]);
        return { loops: L, now: N };
    },
    walls: way,
    /** (in the trial the end of 9 is in here too: thunder behind them, then the one roar, then nothing. Nobody screams) */
    vault(q) { const o = way(q), p = q.b.s0 ?? q.s; q.b.s0 = q.s; for (const [s, n, v] of [[UNDER + 19, "thunder-far", 0.6], [UNDER + 28, "thunder-far", 0.8], [UNDER + 35, "roar", 0.85]]) if (p < s && q.s >= s) { o.now.push([n, v, 0]); if (n === "roar") q.b.roar = q.t; } return o; },
    /** flat water; a beach full of people and no sound of them. When they have looked along the shore (morning.js › see), after a while a drum out of a bundle, and hundreds; then they stop, and a great many men draw breath. BLACK seconds after the first drum it ought to be black, before the first word */
    morning(q) {
        const t = q.t, D = q.b.drums ?? 1e9, on = t > D - 1 && t < D + 21.6; if (q.t0 < D + 22.3 && t >= D + 22.3) return { loops: {}, now: [["men-breath", 1, 0]] };
        return { loops: { "sea-quiet": [0.85 * run(t, 0.4, 3) * (1 - run(t, D + 8, D + 14)), 9000], ...(on ? { "timbrel-one": [t < D ? 0.0001 : 0.62 * (1 - run(t, D + 9, D + 15)), 9000], "timbrel-tens": [Math.max(0.0001, 0.62 * run(t, D + 5.5, D + 11) * (1 - run(t, D + 15, D + 20))), 6000], "timbrel-hundreds": [Math.max(0.0001, 0.95 * run(t, D + 10, D + 18)), mix(2000, 9000, run(t, D + 10, D + 17))] } : {}) }, now: [] };
    },
};
export const BLACK = 24.75;
/** the scenes with what is fetched for them, and without the wind that is made in code */
export const heard = S => Object.fromEntries(Object.entries(S).map(([k, s]) => [k, NEEDS[k] ? { ...s, bed: null, sounds: [...(s.sounds || []), ...NEEDS[k]] } : s]));
export function makeHeard(sound, rnd = Math.random) {
    const on = new Map(); let scene = null, q = null, wait = 0, cued = null;
    /** a round that has begun: { s, g, f } or null while its file isn't there, or before the first touch */
    const begin = name => { const h = sound.one(name, 0); if (!h || !h.s) return null; h.s.loop = true; h.s.loopStart = IN; h.s.loopEnd = IN + LOOPS[name]; const f = h.ac.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 0.5; f.frequency.value = 9000; h.s.disconnect(); h.s.connect(f); f.connect(h.g); return { ...h, f, v: 0, hz: 9000, r: 1, idle: 0 }; };
    const drop = (h, secs) => { try { h.g.gain.setTargetAtTime(0, h.ac.currentTime, secs / 4); h.s.stop(h.ac.currentTime + secs); } catch (e) { /* over already */ } };
    return {
        get playing() { return [...on.keys()]; }, get volumes() { return Object.fromEntries([...on].map(([k, h]) => [k, +h.v.toFixed(3)])); },
        step(dt, G) {
            const id = G.sceneIs; if (!dt || !SCORE[id]) return;
            if (scene !== id) { scene = id; q = { t: 0, T: 0, due: {}, legs: {}, b: { next: 0, out: true, roar: null, drums: null }, rnd, g: rnd() * 40 }; }
            const A = G.sea || {}, x = f => f && back(f.x, f.z)[0], s = A.along ?? x(G.her); q.t0 = q.t; q.t += dt; q.T0 = q.T; q.T = id === "opening" ? A.T || 0 : 0; q.dt = dt; q.s = id === "opening" ? x(G.her) : s; q.depth = A.deep || 0; q.swell = A.swell || { high: 0, off: 99 }; q.who = { her: x(G.her), grandpa: x(G.folk.get("grandpa")), uri: x(G.folk.get("uri")) };
            if (cued) { q.b[cued] = q.t + (cued === "drums" ? 1.2 : 0); if (cued === "roar") sound.one("roar", 0.85, 0); cued = null; } if (id === "morning" && q.b.drums == null) { const l = G.her.look_ != null; if (q.b.saw && !l) q.b.drums = q.t + 4.6; q.b.saw = l; } q.after = q.b.roar === null ? null : q.t - q.b.roar;
            /* gusts: two slow waves that never meet twice at the same place */ q.g += dt; q.gust = 1 + 0.22 * Math.sin(q.g * 0.41) + 0.16 * Math.sin(q.g * 0.93 + 1.3) + 0.08 * Math.sin(q.g * 2.17);
            const { loops, now } = SCORE[id](q), low = sound.speaking ? 0.63 : 1; for (const n of now) if (n && n[1] > 0.02) sound.one(n[0], n[1] * low, n[2]);
            if ((wait -= dt) > 0) return; wait = 0.08; for (const name of new Set([...on.keys(), ...Object.keys(loops)])) {
                const [v0 = 0, hz = 9000, r = 1] = loops[name] || [], v = v0 * low; let h = on.get(name); if (!h) { if (v <= 0) continue; h = begin(name); if (!h) continue; on.set(name, h); }
                const t = h.ac.currentTime, tc = loops[name] ? 0.18 : 0.10; if (Math.abs(v - h.v) > 0.004 * (1 + h.v) || (!v && h.v)) h.g.gain.setTargetAtTime(h.v = v, t, tc); if (Math.abs(hz / h.hz - 1) > 0.02) h.f.frequency.setTargetAtTime(h.hz = hz, t, 0.15); if (Math.abs(r - h.r) > 0.004) h.s.playbackRate.setTargetAtTime(h.r = r, t, 0.2);
                h.idle = v > 0 ? 0 : h.idle + 0.08; if (h.idle > 1.5) { drop(h, 0.3); on.delete(name); }
            }
        },
        cue(what) { cued = what; },
        end() { for (const h of on.values()) drop(h, 0.4); on.clear(); scene = null; },
    };
}
