// features/fivemin/band.js — THE BAND (chapter 3: the ring, "Four hundred"). Every new hand brings somebody in, always on the beat. The notes: tune.js; who plays them and how: docs/next/five/sound/band/. The other sounds of the chapter are in sound.js.
// All layers of a part begin at the same moment on the audio clock, and long before they're needed; from then on only their loudness changes. A picture that stutters can't pull them apart.
// Without sound (muted, not unlocked yet, nothing fetched) beat() goes on by itself, so the dance does too.
import { ctx } from "../../core/ctx.js";
import { io, OPEN, wedding, NEEDS, load as fetchRest, free as letGo } from "./sound.js";
import * as talk from "./talk.js";
import { BEAT, BAR } from "./tune.js";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * clamp(k), BARS = BEAT * BAR, UP = 1 / 0.55, PRE = 0.1, TAIL = 0.9, LAG = 1105 / 32000;
/** Who comes in at how many hands · where they stand, −1 left … 1 right · how finely their files are unpacked · wide: the same once more, over there, a moment later, so loud */
export const LAYERS = {
    feet: { n: 1, pan: 0, hz: 24000 }, "acc-chords": { n: 2, pan: -0.3, hz: 24000 }, "acc-tune": { n: 3, pan: -0.2, hz: 24000 }, clarinet: { n: 5, pan: 0.55, hz: 24000 }, fiddle: { n: 8, pan: -0.6, hz: 24000 }, bass: { n: 12, pan: 0.12, hz: 24000 },
    drum: { n: 50, pan: 0.05 }, brass: { n: 100, pan: 0.5, hz: 24000 }, high: { n: 200, pan: -0.7, wide: [0.6, 0.015, 0.55], hz: 24000 }, crowd: { n: 400, pan: -0.85, wide: [0.85, 0.023, 1] }, men: { n: Infinity, pan: 0, hz: 24000 }, boards: { n: Infinity, pan: 0, hz: 24000 },
};
/** On weak machines a layer goes again as soon as so many hold on: what one hears least of by then. */
const THIN = { high: 0, "acc-chords": 100, feet: 400 }, plays = (l, many) => !(ctx.gfx && ctx.gfx.tier === "low" && many >= (THIN[l] ?? Infinity));
/** On which beats of a part they shout: always where the tune holds its breath. */
const HEY = { A: [31], A2: [31], B: [31], C: [45] };
/** How many bars a part has, and in which order they come: A2 is A with the clarinet going its own way, C the verse that can be left out. */
export const PARTS = { A: 8, A2: 8, B: 8, C: 12 }, ORDER = ["A", "A2", "B", "B", "C"];
/** The ending: from its beginning to the long chord, to the last one, and until it's quiet (band.py › end writes them down). */
export const END = { home: 7.396, last: 9.946, secs: 10.446 };
const LONG = { ...PARTS, D: 4 };      // (D: four bars of feet on planks, over and over)
/** which file, and at which bar of the part it begins (the floor does the same all the time; four hundred only clap where the verse gets loud) */
const PIECES = (l, p) => (l === "feet" ? (p === "C" ? [["feet-B", 0], ["feet-B", 8]] : [["feet-B", 0]]) : l === "crowd" && p === "C" ? [["crowd-B", 8]] : l === "boards" ? [["boards-D", 0], ["boards-D", 4], ...(p === "C" ? [["boards-D", 8]] : [])] : l === "men" && p === "C" ? [] : [[`${l}-${p === "A2" && l !== "clarinet" ? "A" : p}`, 0]]);
const names = (l, p) => PIECES(l, p).map(q => q[0]), raws = new Map(), bufs = new Map(), going = new Map(); let wanted = false, asked = 0;
export const FILES = [...new Set(Object.keys(LAYERS).flatMap(l => Object.keys(PARTS).flatMap(p => names(l, p)))), "end"];
const layerOf = f => (f === "end" ? "end" : f.slice(0, f.lastIndexOf("-")));
/** Fetch everything (small), and unpack what the hall needs. The rest is unpacked when it's about to be needed. */
export async function load() { wanted = true; asked++; const rest = fetchRest("ring"); await Promise.all(FILES.map(async f => { if (!raws.has(f)) { raws.set(f, null); const b = await io.fetch(`ring/${f}`); if (b) raws.set(f, b); else raws.delete(f); } })); if (wanted) await Promise.all(FILES.filter(f => /-(A|A2|B)$/.test(f) && LAYERS[layerOf(f)].n <= 20).map(unpack)); await rest; }
export function free() { wanted = false; letGo("ring"); raws.clear(); bufs.clear(); going.clear(); }
export const mem = () => [...bufs.values()].reduce((s, b) => s + b.length * b.numberOfChannels * 4, 0);
function unpack(f) {
    if (bufs.has(f) || !raws.get(f)) return null; if (going.has(f)) return going.get(f); const C = window.OfflineAudioContext, hz = (LAYERS[layerOf(f)] || {}).hz || 32000; if (!C) return null;
    const p = new C(1, 1, hz).decodeAudioData(raws.get(f).slice(0)).then(b => { going.delete(f); if (wanted) bufs.set(f, b); }, () => { going.delete(f); }); going.set(f, p); return p;
}
/** A hall out of noise: s seconds until it's gone, nothing above hz. First the floor, the walls and the ceiling, one by one and different left and right; after 25 ms the rest. */
const FIRST = [[0.009, 0.013], [0.016, 0.021], [0.027, 0.024], [0.035, 0.041], [0.048, 0.044], [0.061, 0.067]];
function room(ac, s, hz, seed = 1) { const n = Math.round(ac.sampleRate * s), b = ac.createBuffer(2, n, ac.sampleRate); let r = seed; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0, z = 0; const k = 1 - Math.exp(-6.283 * hz / ac.sampleRate); for (let i = 0; i < n; i++) { r = (r * 16807) % 2147483647; const u = i / n; y += k * (r / 1073741823 - 1 - y); z += 0.02 * (y - z); d[i] = (y - z) * Math.pow(10, -3 * u) * Math.min(1, i / (0.025 * ac.sampleRate)); } FIRST.forEach((q, j) => { const at = Math.round(q[c] * ac.sampleRate), g = 0.55 * Math.pow(0.8, j) * (j % 2 ? -1 : 1); for (let i = 0; i < 24; i++) d[at + i] += g * Math.exp(-i / 5) * (1 - i / 24) * 0.5; }); } return b; }
/** What it's like in a place: how much of the room comes back · the walls across the street · the walls across the town · how much of the low end stays · nothing above · as a whole */
const PLACE = { hall: { room: 1.0, near: 0, far: 0, low: -1, top: 11000, all: 0.86 }, street: { room: 0.07, near: 0.26, far: 0.05, low: -1.5, top: 13000, all: 1.05 }, boards: { room: 0.05, near: 0.20, far: 0.08, low: 0, top: 13000, all: 1.05 }, roof: { room: 0, near: 0.04, far: 0.30, low: -6, top: 9000, all: 0.95 } };
const LOUD = 0.6;
/** The whole band leans in as there are more: from so many hands on, so loud. */
const FULL = [[400, 1.28], [200, 1.08], [100, 1], [50, 0.98], [0, 1]];
/** Everybody who's at it (sound.js › wedding), as long as the band plays: ears.js asks here. */
export let FOLK = null;
export function band() {
    let ac = null, N = null, T0 = 0, pos = 0, on = false, over = false, dead = false, hold = 0, many = 0, place = "hall", gone = 0, menK = 0, menPan = 0, ending = null, up = null, calls = [], F = wedding(), parts = [], next = 0, endNode = null, said = false;
    FOLK = F; const vol = {}; for (const l in LAYERS) vol[l] = 0;
    const open = () => { const s = io.get(); if (!s) { if (N) N.main.gain.setTargetAtTime(0, ac.currentTime, 0.05); N && (N.level = -1); return null; } if (!N) build(s); return ac; };
    function build(s) {
        ac = s.ac; const g = v => { const q = ac.createGain(); q.gain.value = v; return q; }, f = (type, hz, db = 0) => { const q = ac.createBiquadFilter(); q.type = type; q.frequency.value = hz; if (db) q.gain.value = db; q.Q.value = 0.5; return q; }, P = PLACE[place];
        const all = g(1), low = f("lowshelf", 160), top = f("lowpass", P.top), main = g(0), press = ac.createDynamicsCompressor(); low.gain.value = P.low; press.threshold.value = -7; press.knee.value = 8; press.ratio.value = 3; press.attack.value = 0.012; press.release.value = 0.22;
        const conv = ac.createConvolver(); conv.normalize = true; conv.buffer = room(ac, 1.8, 4600, 7); const wet = g(P.room); all.connect(conv).connect(wet).connect(low);
        const wall = (sec, hz, pan) => { const d = ac.createDelay(1), q = f("lowpass", hz), v = g(0), p = ac.createStereoPanner ? ac.createStereoPanner() : null; d.delayTime.value = sec; if (p) p.pan.value = pan; all.connect(d).connect(q).connect(v); (p ? v.connect(p) : v).connect(low); return v; };
        const near = [wall(0.061, 4200, -0.7), wall(0.087, 3600, 0.75)], far = [wall(0.19, 2600, 0.6), wall(0.33, 1900, -0.65)]; near.forEach(q => { q.gain.value = P.near; }); far.forEach(q => { q.gain.value = P.far; });
        all.connect(low); low.connect(top).connect(press).connect(main).connect(s.out); const L = {};
        for (const l in LAYERS) { const v = g(vol[l]), p = ac.createStereoPanner ? ac.createStereoPanner() : null, q = l === "men" ? f("lowpass", 1200) : null; if (p) { p.pan.value = LAYERS[l].pan; v.connect(p); } const o = p || v; if (q) o.connect(q).connect(all); else o.connect(all); const W = LAYERS[l].wide; if (W && p) { const d = ac.createDelay(0.1), w = g(W[2]), r = ac.createStereoPanner(); d.delayTime.value = W[1]; r.pan.value = W[0]; v.connect(d).connect(w).connect(r).connect(all); } L[l] = { v, p, q }; }
        N = { all, low, top, main, wet, near, far, L, level: -1 }; T0 = ac.currentTime - pos * BEAT;
    }
    const at = b => T0 + b * BEAT, line = (n, min = 0.05) => { const p = pos + min / BEAT; return Math.ceil(p / n - 1e-6) * n; };      // the next multiple of n beats
    const cut = (P, s = 0.03) => { for (const q of P.src) { try { q.stop(ac.currentTime + s); } catch (e) { /* over */ } } P.src = []; P.has = new Set(); };
    /** Everything of a part that is there and hasn't begun yet begins, at its place, also in the middle. */
    function attach(P) {
        for (const l in LAYERS) for (const [i, [f, bar]] of PIECES(l, P.p).entries()) {
            const id = `${l}${i}`, b = bufs.get(f); if (!b || P.has.has(id)) continue; P.has.add(id); const lag = b.duration > LONG[f.slice(f.lastIndexOf("-") + 1)] * BARS + PRE + TAIL + 0.03 ? LAG : 0, t = at(P.at + bar * BAR) - PRE, skip = Math.max(0, ac.currentTime + 0.02 - t), most = (PARTS[P.p] - bar) * BARS + PRE + TAIL; if (skip >= Math.min(b.duration, most) - 0.05) continue;
            const s = ac.createBufferSource(); s.buffer = b; s.connect(N.L[l].v); s.start(t + skip, lag + skip, Math.max(0.05, Math.min(b.duration - lag, most) - skip)); P.src.push(s); if (io.log) io.log.push([t + skip, `ring/${f}`, vol[l], P.at, skip]);
        }
    }
    function plan() {
        const now = pos; while (parts.length && parts[0].at + PARTS[parts[0].p] * BAR + 3 < now) parts.shift(); if (ending) return;
        let end = parts.length ? parts[parts.length - 1].at + PARTS[parts[parts.length - 1].p] * BAR : 0; if (end < now - 1) end = Math.ceil(now / BAR) * BAR;      // (it had slept: on again with the next bar)
        while (end < now + 12 / BEAT) { let p = ORDER[next++ % ORDER.length]; if (p === "C" && !me.verse) p = ORDER[next++ % ORDER.length]; parts.push({ p, at: end, src: [], has: new Set() }); end += PARTS[p] * BAR; }
        const need = new Set(ending ? ["end"] : []); for (const P of parts) for (const l in LAYERS) if (l === "men" ? menK > 0 || many >= 50 : l === "boards" ? many >= 50 : plays(l, many) && LAYERS[l].n <= Math.max(20, many * 4)) for (const f of names(l, P.p)) need.add(f);
        for (const f of bufs.keys()) if (!need.has(f)) bufs.delete(f); for (const f of need) if (!bufs.has(f)) unpack(f);      // only what plays now and what comes next lies there unpacked
    }
    const loud = (l, v, t, tc) => { if (Math.abs(vol[l] - v) < 0.004) return; vol[l] = v; if (N) N.L[l].v.gain.setTargetAtTime(v, Math.max(ac.currentTime, t), tc); };
    const want = l => (l === "men" ? 0.95 * menK * menK : l === "boards" ? +(place === "boards") : many >= LAYERS[l].n && plays(l, many) ? (l === "feet" && place === "roof" ? 0.5 : 1) : 0);
    function balance() { if (up || ending) return; for (const l in LAYERS) if (l !== "men") { const v = want(l); if (v !== vol[l]) loud(l, v, N ? at(line(LAYERS[l].n >= 50 && v && l !== "boards" ? BAR : 1)) - 0.012 : 0, v ? 0.02 : 0.25); } }
    /** The pause: everybody lets go; update() picks them up again at the same beat. (sound.js tells it too: behind the menu the street doesn't call update) */
    const hush = dt => { if (!N) return; if (!hold) N.main.gain.setTargetAtTime(0, ac.currentTime, 0.008); hold += dt + 1e-6; N.level = -1; for (const P of parts) cut(P, 0.05); if (endNode) { try { endNode.stop(ac.currentTime + 0.05); } catch (e) { /* over */ } endNode = null; } };
    const me = {
        /** the pause (sound.js › OPEN) */ rest(k) { if (k === 1 && on && !dead) hush(0); },
        /** false: from the next time on the verse is left out */ verse: true,
        start() { on = true; for (const k in NEEDS) if (!["ring", "park", "bench", "late"].includes(k)) letGo(k); /* (the dance goes on at the bench) */ if (!raws.size) load(); pos = -0.2 / BEAT; if (open()) { T0 = ac.currentTime + 0.2; } plan(); },
        /** Beats since the first "one", with fractions. The steps hang on this. */ beat: () => pos,
        /** seconds until the next multiple of n beats (4: the next "one") */ next: (n = 4) => (line(n, 0) - pos) * BEAT,
        /** how many hands hold on */ hands(n) { many = n; if (on) balance(); },
        /** "hall" "street" "boards" (up the planks: forty pairs of feet on hollow wood) "roof" */ at(p, s = 0.5) { if (!PLACE[p]) return; place = p; if (!N) return; const P = PLACE[p], t = ac.currentTime, k = s / 3; N.wet.gain.setTargetAtTime(P.room, t, k); N.near.forEach(q => q.gain.setTargetAtTime(P.near, t, k)); N.far.forEach(q => q.gain.setTargetAtTime(P.far, t, k)); N.low.gain.setTargetAtTime(P.low, t, k); N.level = -1; },
        /** 0: here … 1: too far to hear */ away(k) { gone = clamp(k); },
        /** the men's chain: how near, and on which side */ men(k, pan = 0) { menK = clamp(k); menPan = clamp(pan, -1, 1); },
        /** For one bar nothing but the clapping, and then all of it at once. → { in: seconds until all comes back } */
        lift() {
            if (up || ending) return { in: up ? (up.back - pos) * BEAT : 0 }; const a = line(BAR, 0.3), back = a + BAR; up = { a, back };
            if (N) for (const l in LAYERS) { const g = N.L[l].v.gain, v = want(l), claps = l === "feet" || l === "crowd"; if (!v) continue; g.setTargetAtTime(claps ? 1.5 : 0, at(a) - 0.01, 0.012); g.setTargetAtTime(v, at(l === "drum" ? back - 1 : back) - 0.015, 0.004); }
            calls.push(back - 1); return { in: (back - pos) * BEAT };
        },
        /** The real ending, from the next four-bar line on. → { in: seconds until it begins, home: until the long chord, last: until the last one, quiet: until nothing sounds any more } */
        finish() {
            if (!ending) { const a = line(4 * BAR, 0.7); ending = { at: a, end: a + (END.secs + 1.6) / BEAT }; unpack("end"); if (N) for (const l in LAYERS) if (vol[l]) N.L[l].v.gain.setTargetAtTime(0, at(a) - 0.02, 0.012); }
            const s = (ending.at - pos) * BEAT; return { in: s, home: s + END.home, last: s + END.last, quiet: s + END.secs + 1.6 };
        },
        /** true: the last chord is over, and nothing comes any more */ get over() { return over; }, /** stopped for good: whoever wants music needs another one */ get dead() { return dead; },
        update(dt) {
            if (dead || !on) return; F.update(dt, { place, many, gone, says: !!talk.speaking(), over: over || !!ending && pos > ending.at + (END.home - 1) / BEAT }); if (over) return; const a = open(), still = !!ctx.paused; if (still) return hush(dt); const asleep = !!N && ac.state !== "running" && !ac.startRendering; if (asleep) hush(0);      // (the sound was taken away, by a phone call say: the dance goes on, and the band is with it again afterwards)
            if (hold && !asleep) { hold = 0; if (N) T0 = ac.currentTime - pos * BEAT; }
            pos += dt / BEAT; if (N && !asleep) { const heard = (ac.currentTime - T0) / BEAT, d = heard - pos; pos += Math.abs(d) > 0.4 ? d : d * 0.15; }
            plan(); if (N && !asleep) { for (const P of parts) if (!ending || P.at < ending.at) attach(P); }
            if (many >= 6 && N) {      // hey!
                for (const P of parts) for (const b of HEY[P.p]) { const q = P.at + b; if (!P.has.has(q) && pos > q - 0.8) { P.has.add(q); if (pos < q - 0.3 && !(ending && q >= ending.at) && !(up && q > up.a - 1 && q < up.back)) F.hey(many, (q - pos) * BEAT, menK, menPan); } }
                calls = calls.filter(q => { if (pos > q - 0.8 && pos < q - 0.3) F.hey(Math.max(many, 200), (q - pos) * BEAT, 0, 0); return pos <= q - 0.8; });
            }
            if (up && pos >= up.back + 0.2) up = null; balance(); if (!up && !ending) { const m = want("men"); loud("men", m, 0, 0.12); }
            if (ending) {
                if (N && !asleep && !endNode && bufs.get("end") && pos < ending.end) { const b = bufs.get("end"), lag = b.duration > END.secs + PRE + TAIL + 0.03 ? LAG : 0, t = at(ending.at) - PRE, skip = Math.max(0, ac.currentTime + 0.02 - t); if (skip < b.duration - 0.1) { endNode = ac.createBufferSource(); endNode.buffer = b; const g = ac.createGain(); g.gain.value = many >= 200 ? 1 : many >= 50 ? 0.8 : 0.55; endNode.connect(g).connect(N.all); endNode.start(t + skip, lag + skip); if (io.log) io.log.push([t + skip, "ring/end", g.gain.value, ending.at]); } }
                if (pos > ending.at + 0.3) for (const P of parts) if (P.src.length && N) cut(P); if (pos >= ending.end) { over = true; return; }
            }
            if (!a) return; const M = N.L.men; if (M.p) M.p.pan.setTargetAtTime(menPan, a.currentTime, 0.1); M.q.frequency.setTargetAtTime(mix(700, 9000, menK), a.currentTime, 0.15);
            const says = !!talk.speaking(), v = LOUD * UP * PLACE[place].all * FULL.find(q => many >= q[0])[1] * (1 - gone) ** 2 * (says ? 0.5 : 1); if (Math.abs(v - N.level) > 0.004) { N.main.gain.setTargetAtTime(v, a.currentTime, says !== said ? 0.12 : 0.08); N.level = v; N.top.frequency.setTargetAtTime(mix(PLACE[place].top, 420, gone ** 0.6), a.currentTime, 0.15); said = says; }
        },
        stop(s = 0.4) { if (dead) return; dead = true; on = false; OPEN.delete(me); const was = asked; F.stop(s); if (FOLK === F) FOLK = null; if (N) { N.main.gain.setTargetAtTime(0, ac.currentTime, s / 3); const n = N, P = parts, e = endNode; setTimeout(() => { for (const p of P) for (const q of p.src) try { q.stop(); } catch (x) { /* over */ } if (e) try { e.stop(); } catch (x) { /* over */ } n.main.disconnect(); }, s * 2000); } bufs.clear(); setTimeout(() => { if (!FOLK && asked === was) free(); }, s * 2000 + 50); },
    };
    OPEN.add(me); return me;
}
