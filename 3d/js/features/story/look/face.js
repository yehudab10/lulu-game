// THE FACE. Small moves of the skin that add up; a mood is only a mix of them. The eyes come first: they jump, the lids go with them, the head follows later.
import { hear, open, HZ } from "./voice.js";
import * as THREE from "three";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), rnd = (a, b) => a + Math.random() * (b - a);
export const MOODS = {
    // tilt / nod: what the head does with it (radians); gulp: swallows now and then; away: the eyes leave. The mouth does the least: a feeling sits in the lids, the cheeks and the inner ends of the brows.
    calm: { smileL: .05, smileR: .04, lids: .10 }, listening: { browUp: .20, lids: .04, tilt: .06 }, tired: { lids: .28, browIn: .25, downL: .06, downR: .08, nod: .08 }, tender: { smileL: .20, smileR: .16, squint: .42, browIn: .38, lids: .14, tilt: .10 },
    afraid: { browIn: .9, browUp: .45, wide: .75, part: .55, jaw: .06, wide_: .12, nod: -.05 }, hiding: { browIn: .16, press: .35, lids: .04, blinks: 2.2, darts: 2, gulp: 1, nod: .03 },
    almostLaughing: { smileL: .36, smileR: .28, squint: .95, press: .38, browUp: .32, lids: .10, sneer: .12, nod: .07, tilt: .05 }, laughing: { smileL: .62, smileR: .58, squint: 1, jaw: .34, part: .5, browUp: .25, nod: -.10 }, lying: { smileL: .24, smileR: .05, browUp: .45, press: .15, blinks: .5, away: 1, gulp: .6, tilt: -.06 },
    grief: { browIn: .85, lids: .12, downL: .16, downR: .12, press: .18, squint: .18, blinks: .6, gone: 1, gulp: 1, nod: .11 }, angry: { browDown: .9, press: .45, sneer: .25, squint: .35, nod: .05 }, stubborn: { browDown: .42, press: .55, downL: .10, downR: .10, nod: -.04 }, asking: { browUp: .6, browIn: .35, part: .4, jaw: .04, tilt: .08 }, shut: { lids: .14, press: .42, browDown: .18, downL: .10, downR: .10, nod: .06 }, asleep: { asleep: 1, smileL: .06, part: .06 }, happy: { smileL: .52, smileR: .50, squint: .85, browUp: .15, part: .2, nod: -.03 },
};
// what the mouth does for a letter: [how long, moves]
const V = { a: [.12, { jaw: .52, lower: .1 }], e: [.10, { jaw: .28, wide_: .35, lower: .12 }], i: [.09, { jaw: .16, wide_: .55, upper: .1 }], o: [.12, { jaw: .38, pucker: .62 }], u: [.11, { jaw: .16, pucker: .9 }], m: [.07, { press: .75 }], f: [.07, { lower: -.4, upper: .28, jaw: .05 }], l: [.06, { jaw: .22, upper: .1 }], s: [.06, { wide_: .28, jaw: .06, lower: .15, upper: .08 }], r: [.06, { jaw: .14, pucker: .35 }], t: [.05, { jaw: .10, upper: .05 }], _: [.10, {}] };
const LET = { a: "a", e: "e", i: "i", y: "i", o: "o", u: "u", w: "u", m: "m", b: "m", p: "m", f: "f", v: "f", l: "l", n: "l", s: "s", z: "s", c: "s", x: "s", j: "s", r: "r", t: "t", d: "t", k: "t", g: "t", q: "t", h: "_" };
export class Face {
    constructor(p) {
        this.p = p; const g = p.g, m = p.meta; this.pos = g.attributes.pos4; this.dn = g.attributes.dn4; this.uv = g.attributes.uv; this.base = this.pos.array.slice(); this.w = {}; for (const k in p.mv) this.w[k] = 0; this.last = {}; this.sum = new Float32Array(m.n * 3); this.sumN = new Float32Array(m.n * 3); const S = new Set(); for (const k in p.mv) for (const i of p.mv[k].i) S.add(i); this.touch = Uint16Array.from(S); this.mood = {}; this.moodW = {}; this.fx = {}; this.blinkT = rnd(1, 4); this.blink = 0; this.eye = { x: 0, y: 0, tx: 0, ty: 0 }; this.dart = 1; this.say_ = null; this.energy = 0; this.cur = {};
        const Q = m.q; this.balls = ["L", "R"].map((s, k) => { const [a, n] = m.parts["eye" + s], c = [m.eye[0] * (k ? -1 : 1) + m.J.eye[0], m.eye[1] + m.J.eye[1], m.eye[2] + m.J.eye[2]], d = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) d[i * 3 + j] = (this.base[(a + i) * 4 + j] / Q - c[j]) / m.eyeR; return { a, n, d }; }); const r = m.rects.eye; this.er = [.5 + (r[0] + 3) / 2048, (r[1] + 3) / 1024, (r[2] - r[0] - 6) / 2048, (r[3] - r[1] - 6) / 1024];
        // the picture is painted on first by a full update
        this.lids = ["L", "R"].map(s => { const on = m.lash[s]; return on.map(i => [this.base[i * 4] / Q, this.base[i * 4 + 1] / Q]); }); this.dirty = true;
        // eyes that open less to begin with (years, heavy lids) need less of everything that narrows them
        const top = Math.max(...m.lash.L.map(i => this.base[i * 4 + 1] / Q)) - m.eye[1] - m.J.eye[1]; this.open = m.mh ? clamp((top - .12) / .42, .30, 1) : 1;
    }
    feel(mix) { this.mood = {}; for (const k in mix) { const M = MOODS[k]; for (const q in M) this.mood[q] = (this.mood[q] || 0) + M[q] * mix[k]; } }
    /** eyes toward a point (person's head space: radians right / up) */
    look(x, y) { this.eye.tx = clamp(x, -.62, .62); this.eye.ty = clamp(y, -.42, .24); }
    /** voice: nothing (the letters give the time) or what voice.js says: { curve, time } | { level } */
    say(text, voice = null) { const L = [], t = (text || "").toLowerCase(); for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === t[i - 1]) continue; if (c === "t" && t[i + 1] === "h") { L.push([.07, { jaw: .12, upper: .08 }]); i++; } else if (LET[c]) L.push(V[LET[c]]); else if (c === " ") L.push([.035, {}]); else if (",;:".includes(c)) L.push([.22, {}]); else if (".?!…".includes(c)) L.push([.42, {}]); } const all = L.reduce((s, l) => s + l[0], 0); this.say_ = { L, i: 0, t: 0, voice, all }; return voice && voice.curve ? voice.curve.length / (voice.hz || HZ) : voice ? Infinity : all; }
    hush() { this.say_ = null; }
    /** the shape of the lips from the text, how far they open from the voice */
    voiced(s, dt) {
        s.t += dt; const h = hear(s.voice, s.voice.time ? s.voice.time() : s.t); if (h.over) { this.say_ = null; return {}; } s.k = (s.k || 0) + (h.k - (s.k || 0)) * (1 - Math.exp(-dt * (h.k > (s.k || 0) ? 34 : 15))); const k = open(s.k), v = {}; if (k < .01) return { press: .06 };
        let sh = {}; if (h.at !== null && s.L.length) { let t = h.at * s.all, i = 0; while (i < s.L.length - 1 && t > s.L[i][0]) t -= s.L[i++][0]; sh = s.L[i][1]; const n = s.L[i + 1], f = clamp(t / s.L[i][0]); if (n) { sh = { ...sh }; for (const q in sh) sh[q] *= 1 - .4 * f; for (const q in n[1]) sh[q] = (sh[q] || 0) + n[1][q] * .4 * f; } } else { const a = Math.sin(s.t * 9.1) + Math.sin(s.t * 5.3 + 1); sh = a > 0 ? { wide_: .16 * a } : { pucker: -.18 * a }; }
        for (const q in sh) if (q !== "jaw") v[q] = sh[q] * Math.min(1, .35 + k); const shut = (sh.press || 0) > .3 ? .25 : 1; v.jaw = shut * k * (.20 + .75 * (sh.jaw ?? .25)) * 1.05; return v;
    }
    get talking() { return !!this.say_; }
    update(dt) {
        const w = {}, M = this.moodW, k = 1 - Math.exp(-dt * 4.5); for (const q of new Set([...Object.keys(M), ...Object.keys(this.mood)])) { M[q] = (M[q] || 0) + ((this.mood[q] || 0) - (M[q] || 0)) * k; if (this.w[q] !== undefined) w[q] = M[q]; }
        // speech: the next shape is already on its way
        let vis = {}; if (this.say_ && this.say_.voice) vis = this.voiced(this.say_, dt); else if (this.say_) { const s = this.say_; s.t += dt; while (s.i < s.L.length && s.t > s.L[s.i][0]) { s.t -= s.L[s.i][0]; s.i++; } if (s.i >= s.L.length) this.say_ = null; else { vis = { ...s.L[s.i][1] }; const n = s.L[s.i + 1]; if (n) for (const q in n[1]) vis[q] = (vis[q] || 0) * .65 + n[1][q] * .35; } } const kv = 1 - Math.exp(-dt * 20); for (const q of new Set([...Object.keys(this.fx), ...Object.keys(vis)])) { this.fx[q] = (this.fx[q] || 0) + ((vis[q] || 0) - (this.fx[q] || 0)) * kv; w[q] = (w[q] || 0) + this.fx[q] * .85; } this.energy += ((this.say_ ? 1 : 0) - this.energy) * k; if (this.say_) w.press = Math.max((M.press || 0) * .4, this.fx.press || 0);
        // eyes: hold, then jump
        const e = this.eye; this.dart -= dt * (1 + (M.darts || 0)); if (this.dart < 0) { this.dart = rnd(.5, 2.2); const a = .03 + .05 * (M.darts || 0) + (M.away ? .0 : 0); e.jx = rnd(-a, a); e.jy = rnd(-a, a) * .6; if (M.gone > .3) { e.jx = .10 * (Math.random() < .5 ? -1 : 1) - .06; e.jy = -.13 * M.gone; this.dart = rnd(1.8, 4); } if (M.away > .5 && Math.random() < .6) { e.jx = .34 * (Math.random() < .5 ? -1 : 1); e.jy = -.16; } } const ke = 1 - Math.exp(-dt * 38), ox = e.x; e.x += (e.tx + (e.jx || 0) - e.x) * ke; e.y += (e.ty + (e.jy || 0) - e.y) * ke;
        this.blinkT -= dt * Math.max(.2, 1 + (M.blinks ? M.blinks - 1 : 0)); if (this.blinkT < 0 || (Math.abs(e.x - ox) > .16 && this.blink <= 0 && Math.random() < .3)) { this.blinkT = rnd(1.8, 5.5); this.blink = 1; } let b = 0; if (this.blink > 0) { this.blink -= dt / .19; const t = 1 - this.blink; b = t < .35 ? t / .35 : 1 - clamp((t - .35) / .65); }
        if (M.gulp) { this.gulpT = (this.gulpT ?? rnd(1, 3)) - dt * M.gulp; if (this.gulpT < 0) this.gulpT = rnd(4, 8); if (this.gulpT < .55) { const g = Math.sin((1 - this.gulpT / .55) * Math.PI); w.swallow = g; w.press = Math.max(w.press || 0, .45 * g); } }
        if (w.squint) w.squint *= this.open; const lid = clamp((M.lids || 0) * this.open + clamp(-e.y, 0, 1) * .85 - clamp(e.y, 0, 1) * .25, 0, .9), B = Math.max(b * b * (3 - 2 * b), lid, M.asleep || 0); w.blinkL = B; w.blinkR = Math.max(b, lid * .96, M.asleep || 0); w.wide = (w.wide || 0) + clamp(e.y) * .5; w.wide *= 1 - B; if (this.still) Object.assign(w, this.still); if (this.w.shut !== undefined) { this.sh = (this.sh || 0) + ((this.shut || 0) - (this.sh || 0)) * (1 - Math.exp(-dt * 5)); w.shut = this.sh; }
        let ch = this.dirty; for (const q in this.w) { const v = w[q] || 0; if (Math.abs(v - this.w[q]) > .004 || (v === 0 && this.w[q] !== 0)) { this.w[q] = v; ch = true; } } const moved = Math.abs(e.x - (this.ex ?? 9)) + Math.abs(e.y - (this.ey ?? 9)) > .003; if (ch) this.bend(); if (ch || moved) this.eyes(); this.dirty = false;
    }
    bend() {
        const { sum, sumN, touch, base } = this, mv = this.p.mv, P = this.pos.array, D = this.dn.array; for (const i of touch) { const j = i * 3; sum[j] = sum[j + 1] = sum[j + 2] = sumN[j] = sumN[j + 1] = sumN[j + 2] = 0; }
        for (const k in this.w) { const w = this.w[k]; if (!w) continue; const { i: I, d } = mv[k]; for (let n = 0, o = 0; n < I.length; n++, o += 6) { const j = I[n] * 3; sum[j] += d[o] * w; sum[j + 1] += d[o + 1] * w; sum[j + 2] += d[o + 2] * w; sumN[j] += d[o + 3] * w; sumN[j + 1] += d[o + 4] * w; sumN[j + 2] += d[o + 5] * w; } }
        for (const i of touch) { const j = i * 3, o = i * 4; for (let a = 0; a < 3; a++) { P[o + a] = base[o + a] + sum[j + a]; D[o + a] = clamp(sumN[j + a], -127, 127); } }
        if (!this.p.meta.mh) for (const [s, k] of [["lashL", "L"], ["lashR", "R"]]) { const [a] = this.p.meta.parts[s], on = this.p.meta.lash[k]; for (let n = 0; n < 11; n++) for (const r of [0, 11]) for (let c = 0; c < 3; c++) P[(a + n + r) * 4 + c] = base[(a + n + r) * 4 + c] + sum[on[n] * 3 + c]; }
        this.pos.needsUpdate = this.dn.needsUpdate = true;
    }
    eyes() {
        const U = this.uv.array, D = this.dn.array, e = this.eye, [u0, v0, du, dv] = this.er, m = this.p.meta, Q = m.q; this.ex = e.x; this.ey = e.y; const cy = Math.cos(e.x), sy = Math.sin(e.x), cx = Math.cos(e.y), sx = Math.sin(e.y);
        this.balls.forEach((b, q) => { const on = m.lash[q ? "R" : "L"], cxE = m.eye[0] * (q ? -1 : 1), top = on.map(i => [this.pos.array[i * 4] / Q - cxE, this.pos.array[i * 4 + 1] / Q - m.eye[1] - m.J.eye[1]]); for (let i = 0; i < b.n; i++) { const x = b.d[i * 3], y = b.d[i * 3 + 1], z = b.d[i * 3 + 2], x1 = x * cy - z * sy, z1 = x * sy + z * cy, y1 = y * cx - z1 * sx, o = (b.a + i); U[o * 2] = clamp(u0 + du * (.5 + x1 * .5)) * 65535; U[o * 2 + 1] = clamp(v0 + dv * (.5 - y1 * .5)) * 65535; const X = x * m.eyeR; let ty = 9, bd = 9; for (const t of top) { const d = Math.abs(t[0] - X); if (d < bd) { bd = d; ty = t[1]; } } const s = 1 - clamp((ty - y * m.eyeR) / .62), side = clamp((Math.abs(X) - .75) / .8); D[o * 4 + 3] = 127 * clamp(s * s * .85 + side * .55 + .10); } }); this.uv.needsUpdate = this.dn.needsUpdate = true;
    }
}
