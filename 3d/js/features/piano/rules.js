// features/piano/rules.js — 🎹 HOW A TUNE IS PLAYED (pure: no page, no sound; test `pianorules` runs it in node).
//   the keyboard   17 keys: C4 … E5 for the melody, C3 … E4 for the left hand (a friend beside her)
//   Run            one go at a tune. It begins on HER first right note. A tune she hasn't learned WAITS at every note until she finds it; one
//                  she knows goes on without her. press() judges a key, step() moves the time on and says what is due.
import { TUNES } from "./tunes.js";

const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const HI = 60, LOW = 48, KEYS = 17;
export const isBlack = m => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
/** The white keys' order: how many white keys lie below `m`, from `base` (a C). */
export function whiteAt(m, base) { let n = 0; for (let k = base; k < m; k++) if (!isBlack(k)) n++; return n; }
export const WHITES = 10;
export function midi(s) { const m = /^([A-G])(#|b)?(\d)$/.exec(s); return m ? PC[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12 : null; }
/** "E4:1 r:.5 …" → [{ n, t, d }] (t, d in beats). */
export function parse(str) {
    const out = []; let t = 0;
    for (const w of String(str).trim().split(/\s+/)) { const [a, b] = w.split(":"), d = +b; if (!(d > 0)) throw new Error("tune: " + w); if (a !== "r") { const n = midi(a); if (n == null) throw new Error("tune: " + w); out.push({ n, t, d }); } t += d; }
    out.len = t; return out;
}
const CH = { C: [48, 52, 55], Dm: [50, 53, 57], D: [50, 54, 57], Em: [52, 55, 59], E: [52, 56, 59], F: [53, 57, 60], G: [55, 59, 62], Am: [57, 60, 64] };
/** The left hand: { low: what a friend can play (one key at a time), pad: the soft chords that play by themselves }. */
export function leftHand(T) {
    const low = [], pad = [];
    if (T.low) { const L = parse(T.low); return { low: L, pad }; }
    T.chords.split(/\s+/).forEach((c, i) => {
        const [r, th, f] = CH[c], t = i * T.bar, put = (n, at, d) => low.push({ n, t: t + at, d }), soft = (at, d) => { for (const n of [r, th, f]) pad.push({ n: n + 12 > 71 ? n : n + 12, t: t + at, d }); };
        if (T.style === "march") { put(r, 0, 2); put(f, 2, 2); soft(1, 0.8); soft(3, 0.8); }
        else if (T.style === "waltz") { put(r, 0, 1); put(th, 1, 1); put(f, 2, 1); }
        else if (T.style === "ballad") { put(r, 0, 1); put(f, 1, 1); put(th, 2, 1); put(f, 3, 1); soft(0, 3.5); }
        else { put(r, 0, 1); put(f, 1, 1); soft(0.5, 0.4); soft(1.5, 0.4); }
    });
    return { low, pad };
}
/** 🎸 The guitar's eight chords (its pads, left to right), and when she strums them under a tune. */
export const STRUM = ["C", "G", "D", "Am", "Em", "E", "Dm", "F"];
export function strums(T) {
    const out = []; if (!T.chords) return out; const at = { march: [0, 2], waltz: [0], ballad: [0, 2], oompah: [0, 1] }[T.style];
    T.chords.split(/\s+/).forEach((c, i) => at.forEach((b, k) => out.push({ n: STRUM.indexOf(c), t: i * T.bar + b, d: ((at[k + 1] || T.bar) - b) * 0.9 }))); return out;
}
const SONGS = new Map();
/** A tune ready to play: { T, hi, low, pad, len, spb }. */
export function song(id) {
    let s = SONGS.get(id); if (s) return s;
    const T = TUNES.find(t => t.id === id); if (!T) return null;
    const hi = parse(T.notes), H = leftHand(T);
    s = { T, hi, low: H.low, pad: H.pad, strum: strums(T), len: hi.len, spb: 60 / T.bpm }; SONGS.set(id, s); return s;
}

/** How near in time (seconds) a note counts, and for how much. */
export const HIT = [[0.075, 1], [0.15, 0.75], [0.25, 0.45]];
export const WRONG = 0.12;          // (a key that wasn't asked for costs this much of a note)
export const STARS = [0.45, 0.7, 0.9];
export const starsOf = q => STARS.filter(x => q >= x).length;

export class Run {
    /** part "hi" | "low" | "strum" (the guitar: its notes are chords, 0 … 7) · wait: the tune waits for her · auto: it started by itself at a time both screens agree on (two at one piano) */
    constructor(id, { part = "hi", wait = false, auto = false } = {}) {
        const S = this.S = song(id); this.part = part; this.wait = wait; this.mine = S[part]; this.other = part === "hi" ? S.low : S.hi; this.pads = part === "strum" ? [] : S.pad;
        this.t = this.mine[0].t; this.going = false; this.done = false; this.i = 0; this.sum = 0; this.hits = 0; this.missed = 0; this.wrong = 0; this.tried = false; this.last = [];
        this.held = false; this.iO = 0; this.iP = 0; this.auto = auto;
        if (auto) { this.t = 0; this.going = true; } else { while (this.iO < this.other.length && this.other[this.iO].t < this.t - 1e-6) this.iO++; while (this.iP < this.pads.length && this.pads[this.iP].t < this.t - 1e-6) this.iP++; }
    }
    /** The note she is to play now (or next). */
    get due() { return this.mine[this.i] || null; }
    /** Is `key` that note? `loose` (a pad has seven buttons): the same name in any octave, a black key by its white neighbour below. */
    same(key, n, loose) { if (key === n) return true; if (!loose) return false; const a = key % 12, b = n % 12; return a === b || (isBlack(n) && (a + 1) % 12 === b); }
    /** She pressed `key` → { ok, off (s), worth, note } · { ok: false, wrong: true } · { ok: true, idle: true }: nothing was asked */
    press(key, loose = false) {
        if (this.done) return { ok: true, idle: true };
        const N = this.due; if (!N) return { ok: true, idle: true };
        const spb = this.S.spb, off = (this.t - N.t) * spb;
        if (!this.going) { if (this.same(key, N.n, loose)) { this.going = true; return this.score(N, 0); } return { ok: false, idle: true, wrong: true, before: true }; }
        const near = Math.abs(off) <= HIT[HIT.length - 1][0] || (this.wait && this.held);
        if (near && this.same(key, N.n, loose)) return this.score(N, this.wait && this.held ? 0 : off);
        if (this.wait && off < 0 && off > -0.7 && this.same(key, N.n, loose)) return this.score(N, HIT[1][0]);          // (learning it: a bit early is only eager)
        // (a little ahead of a note that is still coming, and the right one: early, not wrong)
        if (off < 0 && off > -0.4 && this.same(key, N.n, loose)) return this.score(N, HIT[2][0]);
        this.wrong++; this.tried = true; this.mark(0); return { ok: false, wrong: true };
    }
    score(N, off) {
        let worth = 0; for (const [s, w] of HIT) if (Math.abs(off) <= s + 1e-6) { worth = w; break; }
        if (this.wait && this.tried) worth = Math.min(worth, 0.5);          // (found it on the second try)
        this.tried = false; this.held = false; this.sum += worth; this.hits++; this.i++; this.mark(worth); return { ok: true, off, worth, note: N };
    }
    mark(w) { this.last.push(w); if (this.last.length > 6) this.last.shift(); }
    /** How it is going right now, 0 … 1 (the last few notes): what the room hears. */
    get now() { return this.last.length ? this.last.reduce((a, b) => a + b, 0) / this.last.length : 0.6; }
    /** The whole of it, 0 … 1. */
    get quality() { return Math.max(0, Math.min(1, (this.sum - this.wrong * WRONG) / this.mine.length)); }
    /** dt seconds on → { play: [the other hand's notes due], pad: [chords due], miss: n, end } */
    step(dt, out = { play: [], pad: [], miss: 0, end: false }) {
        out.play.length = out.pad.length = 0; out.miss = 0; out.end = false;
        if (!this.going || this.done) return out;
        const spb = this.S.spb, N = this.due; let t = this.t + dt / spb;
        this.held = false;
        if (this.wait && N && t >= N.t) { t = N.t; this.held = true; }
        this.t = t;
        if (!this.wait) while (this.due && (t - this.due.t) * spb > HIT[HIT.length - 1][0]) { this.i++; this.missed++; out.miss++; this.mark(0); }
        while (this.iO < this.other.length && this.other[this.iO].t <= t + 1e-6 && !(this.held && this.other[this.iO].t >= N.t - 1e-6)) out.play.push(this.other[this.iO++]);
        const P = this.pads; while (this.iP < P.length && P[this.iP].t <= t + 1e-6 && !(this.held && P[this.iP].t >= N.t - 1e-6)) out.pad.push(P[this.iP++]);
        if (!this.due && t >= this.S.len) { this.done = true; out.end = true; }
        return out;
    }
}

/** Free playing: is it music or a cat on the keys? Fed every press (its time in s) → "ok" | "nice" | "mash". */
export class Ear {
    constructor() { this.L = []; }
    hear(n, t) { this.L.push([n, t]); while (this.L.length > 24 || (this.L.length && t - this.L[0][1] > 5)) this.L.shift(); }
    judge(t) {
        const L = this.L.filter(x => t - x[1] < 4); if (L.length < 5) return "ok";
        let close = 0; for (let i = 1; i < L.length; i++) if (Math.abs(L[i][0] - L[i - 1][0]) <= 2 && L[i][1] - L[i - 1][1] < 0.06) close++;
        const rate = L.length / Math.max(0.5, t - L[0][1]); if (rate > 11 || close >= 4) return "mash";
        // (inside one major scale or its minor, and mostly by small steps: people hear a tune in it)
        let best = 0; for (let k = 0; k < 12; k++) { let c = 0; for (const [n] of L) if ([0, 2, 4, 5, 7, 9, 11].includes((n - k + 120) % 12)) c++; best = Math.max(best, c); }
        let steps = 0; for (let i = 1; i < L.length; i++) { const d = Math.abs(L[i][0] - L[i - 1][0]); if (d > 0 && d <= 5) steps++; }
        return best / L.length > 0.92 && steps / (L.length - 1) > 0.55 && L.length >= 7 ? "nice" : "ok";
    }
}

// ── the wire: the last notes she played, a few characters (a friend in the room hears them in the same rhythm) ──
const B = "0123456789abcdefghijklmnopqrstuvwxyz";
/** [[midi, ms], …] → a string: 1 character the note (from C3 on, 36 notes), 2 the time since the first (20 ms steps). */
export function pack(L) { if (!L.length) return ""; const t0 = L[0][1]; return L.map(([n, t]) => { const k = Math.max(0, Math.min(1295, Math.round((t - t0) / 20))); return B[Math.max(0, Math.min(35, n - LOW))] + B[(k / 36) | 0] + B[k % 36]; }).join(""); }
export function unpack(s, t0) { const out = []; for (let i = 0; i + 2 < s.length; i += 3) { const n = B.indexOf(s[i]), a = B.indexOf(s[i + 1]), b = B.indexOf(s[i + 2]); if (n < 0 || a < 0 || b < 0) return out; out.push([n + LOW, t0 + (a * 36 + b) * 20]); } return out; }
