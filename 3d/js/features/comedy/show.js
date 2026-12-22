// features/comedy/show.js — 🕰️ THE EVENING (pure): one long timetable made of data.js, that goes round and round on the world's clock: the MC, a comic's six jokes, one
// heckle, the next one, … and the open mic. Which second of it is on is the same for everybody in the room, so nothing is ever sent.
import { COMICS, MC, STYLE, HERS, HECKLE } from "./data.js";

/** How long a line takes to say. */
export const dur = s => Math.max(1.7, 0.75 + s.length * 0.062);
export const hash = (n, k = 0) => { let h = Math.imul(n + 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(k + 77, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
/** Round r of the evening: [{ t, d, who, text, k (say | punch | shout | back | clap | open), laugh }] + its length. The order moves on by one each time, so she
 *  doesn't always walk in on parking. */
export function evening(r) {
    const L = []; let t = 0; const add = (who, text, k = "say", laugh = 0, gap = 0.25) => { const d = dur(text); L.push({ t, d, who, text, k, laugh }); t += d + gap + (laugh ? 1.1 + laugh * 1.5 : 0); };
    add("mc", MC.hello[r % MC.hello.length], "punch", 0.45);
    COMICS.forEach((_, i) => {
        const ix = (i + r) % COMICS.length, c = COMICS[ix]; add("mc", c.intro, "say", 0, 0.2); L.push({ t, d: 2.4, who: c.id, text: "", k: "clap", laugh: 0 }); t += 2.6;
        const hk = 1 + Math.floor(hash(r, i) * 3), hw = c.hk[Math.floor(hash(r, i + 9) * c.hk.length)];
        c.set.forEach((j, n) => { const say = j.slice(0, -1), w = j[j.length - 1]; say.forEach((s, m) => add(c.id, s, m === say.length - 1 ? "punch" : "say", m === say.length - 1 ? w : 0, m === say.length - 2 ? 0.7 : 0.25)); if (n === hk) { add("crowd", hw[0], "shout", 0, 0.4); add(c.id, hw[1], "back", 0.85); } });
        L.push({ t, d: 2.6, who: c.id, text: "", k: "clap", laugh: 0 }); t += 2.8; add("mc", MC.next[ix], "punch", 0.4);
    });
    add("mc", MC.open[r % MC.open.length], "punch", 0.35); L.push({ t, d: 16, who: "mc", text: "", k: "open", laugh: 0 }); t += 16;
    return { L, len: t, r };
}
const cache = new Map(); const get = r => { if (!cache.has(r)) { if (cache.size > 6) cache.clear(); cache.set(r, evening(r)); } return cache.get(r); };
/** (every round is about as long as the others, but not quite: the grid is the longest one + a breath) */
export const ROUND = Math.ceil(Math.max(...[0, 1, 2, 3, 4, 5].map(r => evening(r).len)) + 4);
/** What's on at second s: { q (the line, or null), u (seconds into it), laugh (0 … 1 now), clap, on (whose turn: a comic's id | "mc"), r } */
export function at(s) {
    const r = Math.floor(s / ROUND), t = s - r * ROUND, E = get(((r % 30) + 30) % 30); let i = -1; for (let k = 0; k < E.L.length && E.L[k].t <= t; k++) i = k; const q = i >= 0 ? E.L[i] : null; if (!q) return { q: null, u: 0, laugh: 0, clap: 0, on: "mc", r, i };
    const u = t - q.t, after = u - q.d, laugh = q.laugh && after > -0.15 ? q.laugh * Math.max(0, Math.min(1, (after + 0.15) / 0.2)) * Math.max(0, 1 - Math.max(0, after - 0.5) / (0.8 + q.laugh * 1.3)) : 0; let on = q.who; for (let k = i; on === "crowd" && k >= 0; k--) if (E.L[k].who !== "crowd") on = E.L[k].who;
    return { q: q.text && u < q.d + 0.35 ? q : null, now: q, u, laugh, clap: q.k === "clap" ? Math.min(1, u * 2) * Math.max(0, Math.min(1, (q.d - u) * 1.5)) : 0, open: q.k === "open", on, r, i };
}

// ── her own five minutes ──
/** Who's in tonight: one of STYLE, by the round. */
export const houseAt = r => STYLE[Math.floor(hash(r, 41) * 3)];
/** Four premises she hasn't worn out + one heckler: the chart play.js (broadway) plays. used = { premise: times today } · r(k) = dice. A joke = pick the punch (the clock jumps
 *  on when she has), then hold your breath: the note is the pause. */
export function chart(used, r, first = 1.2) {
    const P = HERS.map((_, i) => i).sort((a, b) => (used[a] || 0) - (used[b] || 0) || r(a) - r(b)).slice(0, 4), M = []; let T = first; const mix = k => [0, 1, 2].sort((a, b) => r(k * 3 + a + 20) - r(k * 3 + b + 20));
    P.forEach((p, n) => {
        const o = mix(n), set = dur(HERS[p][0]); M.push({ k: "wrong", joke: p, t0: T + set * 0.8, t: T + set * 0.8 + 6.5, say: T, text: HERS[p][0], opts: o.map(i => HERS[p][1 + i]), style: o.map(i => STYLE[i]) }); T += set * 0.8 + 6.5; M.push({ k: "note", lane: 1, joke: p, t: T + 1.5 }); T += 1.5 + 6;
        if (n === 1) { const h = Math.floor(r(90) * HECKLE.length), q = mix(9); M.push({ k: "wrong", heckle: h, t0: T, t: T + 6, text: HECKLE[h][0], opts: q.map(i => HECKLE[h][1 + i]), style: q.map(i => STYLE[i]) }); T += 6 + 4; }
    });
    return { M, len: T + 0.5 };
}
/** A joke's laugh, 0 … 1: the right punch for this house, the pause, and whether they've heard it today. */
export const laughOf = (right, pause, times) => Math.max(0, Math.min(1, (right === true ? 0.62 : right ? 0.26 : 0) + (pause === true ? 0.38 : pause ? 0.26 : 0))) * Math.pow(0.75, times);
/** How it went. laughs = four numbers (+ the heckler's). */
export function verdict(laughs, off) { const m = laughs.length ? laughs.reduce((a, b) => a + b, 0) / Math.max(4, laughs.length) : 0; return { k: m, q: off || m < 0.24 ? "die" : m < 0.5 ? "poor" : m < 0.8 ? "good" : "kill" }; }
/** What the others in the room are told, in the eight bits a room has: 0 = nothing · 128 + joke × 4 + how it went (0 … 3); joke = premise × 3 + ending, 31 = none yet. */
export const pack = (joke, l) => 128 + (joke == null ? 31 : joke) * 4 + Math.max(0, Math.min(3, Math.round((l || 0) * 3)));
export const unpack = v => (v & 128 ? { joke: ((v >> 2) & 31) === 31 ? null : (v >> 2) & 31, laugh: (v & 3) / 3 } : null);
