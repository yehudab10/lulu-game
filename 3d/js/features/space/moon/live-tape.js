// features/space/moon/live-tape.js: 🎞️ her own walk, in a kilobyte. A few short clips of where she was and what she did, four times a second; the square plays them back once. Pure (tests import it in node).
//   A clip = one letter (what it is) + 7 letters a sample: x and z in tenths of a metre (two each), her height over the ground (eighths of a metre, she jumps 7.5), the way she looks, what she does. What isn't one of ours when it's read is thrown away.
import { TAPE } from "./live-data.js";
const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_", AT = new Map([...A].map((c, i) => [c, i])), TAU = Math.PI * 2;
/** What she can be doing (the wire's words, ci-moon.md › 3, and a wave); "" = standing, walking, in the air. */
export const ACTS = ["", "sit", "eat", "plant", "shake", "phone", "catch", "reach", "look", "wave"];
/** What a clip is about, the ones worth keeping first. */
export const KINDS = { s: "steps", f: "flag", j: "jump", p: "picnic", c: "chicken" };
const EDGE = 204.7, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), two = v => { const n = Math.round((clamp(v, -EDGE, EDGE) + 204.8) * 10); return A[n >> 6] + A[n & 63]; };
export const packSample = p => two(p.x) + two(p.z) + A[Math.round(clamp(p.y || 0, 0, 7.87) * 8)] + A[Math.round((((p.yaw || 0) % TAU + TAU) % TAU) / TAU * 64) & 63] + A[Math.max(0, ACTS.indexOf(p.act || ""))];
const unpackSample = s => { const n = [...s].map(c => AT.get(c)); return { x: ((n[0] << 6) + n[1]) / 10 - 204.8, z: ((n[2] << 6) + n[3]) / 10 - 204.8, y: n[4] / 8, yaw: n[5] / 64 * TAU, act: ACTS[n[6]] || "" }; };
/** [{ kind letter, s: [packed samples] }] → a string */
export const pack = clips => clips.slice(0, TAPE.clips).map(c => c.k + c.s.slice(0, TAPE.clip).join("")).join(".");
/** A string out of a save → [{ k, s: [{ x, y, z, yaw, act }], len (seconds) }] or null: whole clips only, nothing that jumps about. */
export function unpack(str) {
    if (typeof str !== "string" || !str || str.length > TAPE.max || !/^[A-Za-z0-9_.-]+$/.test(str)) return null;
    const out = []; for (const c of str.split(".").slice(0, TAPE.clips)) {
        const n = (c.length - 1) / 7; if (!KINDS[c[0]] || n % 1 || n < 8 || n > TAPE.clip) continue; const s = []; for (let i = 0; i < n; i++) s.push(unpackSample(c.slice(1 + i * 7, 8 + i * 7)));
        if (s.some((p, i) => i && Math.hypot(p.x - s[i - 1].x, p.z - s[i - 1].z) > 3)) continue; out.push({ k: c[0], s, len: (n - 1) / TAPE.hz });
    } return out.length ? out : null;
}
const cr = (a, b, c, d, u) => b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
/** Where she is t seconds into a clip (smooth between the samples) → out { x, y, z, yaw, act } */
export function at(clip, t, out = {}) {
    const S = clip.s, f = clamp(t * TAPE.hz, 0, S.length - 1), i = Math.min(S.length - 2, Math.floor(f)), u = f - i, a = S[Math.max(0, i - 1)], b = S[i], c = S[i + 1], d = S[Math.min(S.length - 1, i + 2)];
    out.x = cr(a.x, b.x, c.x, d.x, u); out.z = cr(a.z, b.z, c.z, d.z, u); out.y = b.y || c.y ? Math.max(0, cr(a.y, b.y, c.y, d.y, u)) : 0; out.yaw = b.yaw + (((c.yaw - b.yaw + Math.PI * 3) % TAU) - Math.PI) * u; out.act = (u < 0.5 ? b : c).act; return out;
}

/** Keeps the last seconds in mind and puts a clip aside when something was worth it. step(dt, { x, y, z, yaw }, act) every frame → true when there's a new clip. y = her height over the ground. */
export class Recorder {
    constructor(old = null) { this.ring = []; this.t = 0; this.n = 0; this.clips = new Map(); this.best = 0; this.top = 0; this.act = ""; this.wait = []; this.o = null; this.far = 0; if (old) for (const c of old) this.clips.set(c.k, { k: c.k, n: -10 + this.clips.size, s: c.s.map(packSample) }); }
    /** Something is worth a clip: it's cut `after` seconds from now, so there's a before and an after in it. */
    mark(k, after = 3) { if (!KINDS[k] || this.clips.has(k) && k !== "j" || this.wait.some(w => w.k === k)) return false; this.wait.push({ k, t: after }); return true; }
    step(dt, me, act = "") {
        if (!me || !Number.isFinite(me.x + me.z)) return false; const y = Math.max(0, me.y || 0);
        this.t += dt; if (this.t >= 1 / TAPE.hz) { this.t %= 1 / TAPE.hz; this.ring.push(packSample({ x: me.x, y, z: me.z, yaw: me.yaw, act })); if (this.ring.length > TAPE.clip) this.ring.shift(); this.n++; }
        // (another place all at once: what was before that is another story)
        const leap = this.o ? Math.hypot(me.x - this.o.x, me.z - this.o.z) : 0; if (leap > 3) this.ring.length = 0;
        else this.far += leap; this.o = { x: me.x, z: me.z };
        if (this.far > 1.5 && !this.clips.has("s")) this.mark("s", 5.5);
        if (y > 0.35) this.top = Math.max(this.top, y); else if (this.top) { if (this.top > Math.max(0.9, this.best + 0.15) && this.mark("j", 1.6)) this.best = this.top; this.top = 0; }
        // (what she does is there.js' own words: lunch is shake, sit, catch; the chicken is look, then reach)
        if (act !== this.act) { const was = this.act; this.act = act; if (act === "plant") this.mark("f", 4); else if (act === "catch" || act === "eat") this.mark("p", 4); else if (act === "reach" && was === "look") this.mark("c", 2.5); }
        let cut = false; for (const w of this.wait.slice()) if ((w.t -= dt) <= 0) { this.wait.splice(this.wait.indexOf(w), 1); if (this.ring.length >= 12) { this.clips.set(w.k, { k: w.k, n: this.n, s: this.ring.slice() }); cut = true; } } return cut;
    }
    /** What's kept, the best of it, in the order it happened. */
    str() { return pack([...this.clips.values()].sort((a, b) => Object.keys(KINDS).indexOf(a.k) - Object.keys(KINDS).indexOf(b.k)).slice(0, TAPE.clips).sort((a, b) => a.n - b.n)); }
}
