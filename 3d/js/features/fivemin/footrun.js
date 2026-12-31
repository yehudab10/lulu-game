// features/fivemin/footrun.js — SOMEBODY RUNS BY HERSELF over whatever is there, and one steers left and right and jumps. It knows no pictures and no sounds: whoever uses it gives it tops, and is told what happened (on).
//     const r = new Runner({ tops: () => [ top … ], on: { hop, jump, land, soft, up, bump, step } });      every frame: r.update(dt, { steer: -1 … 1, nudge: meters, jump: true })
//     top = { x, w, hw, hl, y, vx, vw, bumps: [{ x, w, r, h }], rail, wall, ledge }     w: how far along (she runs toward larger w) · hw, hl: half its width, half its length · y: how high, a number or (k, top) => number, k = 0 … 1 along it
//                                                                vx, vw: how fast it moves · bumps: what stands on it (in its own meters) · rail: nobody goes over its side · wall: -1 or 1, only not over this one (keep: so much of it is taken there) · ledge { d, l }: something soft at its near end, so far below it, so long
// NOBODY FALLS: whoever misses lands on something soft (on.soft: the picture shows it), sits for a moment, and is thrown up onto the next top.
// WHOEVER DOES NOTHING gets there, too: after R.alone seconds without a hand she finds the way herself and jumps as far as it takes. Before that she only hops: over what's near (R.near) always far enough, over a wide gap not (after two misses in a row, yes). WHOEVER ONLY HAMMERS OR HOLDS gets there, too, where R.help says so: after three misses in a row no hand counts for so many seconds, and she goes as if nobody were there.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Meters and seconds. speed: over what's under her · hop: by herself, at every edge · jump: with the button · side: how fast she goes sideways · early, late: a press this much before landing or after an edge still counts · pull: this much too low and she still gets up
 *  beat: seconds between two steps · aims: her own jump always comes down on something, wherever along the top the press came (spot) · near: a gap she gets over by herself, however high it is on the other side (0: none) · floor: lower than this she never comes (unless something to run on is down there) · sit: how long she sits on what caught her · alone: seconds without a hand
 *  Off unless somebody asks for it: help: see above · wide: never farther to the side than this, in the air either · deep: never lower than this under the top she came from, whatever the floor says, and what caught her goes along with the top it belongs to · peek: with deep, in a narrow gap: it lifts her until she is only so far under the roof behind her (or that hides her) */
export const R = { speed: 6.4, g: 17, hop: 4.7, jump: 8.3, most: 9.4, side: 6, early: 0.18, late: 0.13, pull: 0.6, floor: 2.0, sit: 0.42, alone: 6, near: 0, aims: false, beat: 0.155, help: 0, wide: 0, deep: 0, peek: 0.75 };
export const topY = (T, w) => typeof T.y === "function" ? T.y(clamp((w - T.w + T.hl) / (2 * T.hl)), T) : T.y;
export class Runner {
    constructor({ tops, on = {}, rules = {} }) { this.R = { ...R, ...rules }; this.tops = tops; this.say = (n, ...a) => { this.count[n] = (this.count[n] || 0) + 1; if (on[n]) on[n](...a); }; this.count = {}; this.x = this.y = this.w = 0; this.vx = this.vy = 0; this.vw = 0; this.on = null; this.aim = null; this.idle = 0; this.press = 9; this.off = 9; this.sitting = 0; this.trip = 0; this.stride = 0; this.bad = 0; this.own = false; this.speed = this.R.speed; this.slow = 1; }
    put(T, k = 0.3) { this.on = T; this.x = T.x; this.w = T.w - T.hl + 2 * T.hl * k; this.y = topY(T, this.w); this.vy = 0; this.aim = T.x; return this; }
    get alone() { return this.idle > this.R.alone; }
    get air() { return !this.on && !this.sitting; }
    /** the highest top under this place */
    under(x, w, y = 1e9, slack = 0.12) { let b = null, by = -1e9; for (const T of this.tops()) { if (Math.abs(x - T.x) > T.hw + slack || Math.abs(w - T.w) > T.hl + slack) continue; const h = topY(T, w); if (h <= y && h > by) { b = T; by = h; } } return b; }
    /** Where one would go from here: the next tops ahead, the nearest first; how far away (along), how far to the side */
    ahead(from = this.on, x = this.x, w = this.w) { const L = []; for (const T of this.tops()) { if (T === from || T.w + T.hl < w + 1.2) continue; const g = Math.max(0, T.w - T.hl - w), s = Math.max(0, Math.abs(T.x - x) - T.hw + 0.5); if (g > 9 || s > 5 || s > 0.1 && T.w + T.hl < w + 3.4) continue;          // (beside her and nearly over: no use)
            L.push({ T, g, s, cost: g + s * 1.7 + Math.max(0, topY(T, T.w - T.hl) - this.y) * 0.6 }); } return L.sort((a, b) => a.cost - b.cost); }
    /** How hard to jump to come down on T: → { vy, t } */
    needs(T, g, s = 0, vw = this.vw) { const t = Math.max(0.42, s > 0.1 ? 0.12 + s / (this.R.side * 0.75) : 0, (g + 1.1) / Math.max(1.5, vw - (T.vw || 0))), dy = topY(T, T.w - T.hl + 1) - this.y; return { t, vy: (dy + 0.5 * this.R.g * t * t) / t }; }
    /** Where to come down, at x: of all there is ahead the place that needs the jump most like `like`; not before t0, no harder than most, no softer than least: → { vy, t, T } or null */
    spot(x, t0 = 0.5, like = this.R.jump, least = this.R.hop, most = this.R.most) {
        const K = this.R, me = this.on ? this.speed * this.slow + (this.on.vw || 0) : this.vw; let best = null; for (const T of this.tops()) { if (Math.abs(T.x - x) > T.hw + 0.05) continue; const go = Math.max(1, me - (T.vw || 0)), b = T.w + T.hl - 0.4; for (let w = Math.max(T.w - T.hl + 0.35, this.w + go * t0); w <= b; w += 0.25) { const t = (w - this.w) / go; if (t > 2.4) break; const vy = (topY(T, w) - this.y + 0.5 * K.g * t * t) / t; if (vy < least || vy > most || vy - K.g * t > -1) continue; const cost = Math.abs(vy - like) + (T === this.on ? 1.2 : 0) + Math.max(0, 0.5 - (T.w + T.hl - w)); if (!best || cost < best.cost) best = { cost, vy, T, t }; } } return best;
    }
    /** How hard her own jump is */
    get hard() { const q = this.R.aims && this.spot(this.aim ?? this.x); return q ? q.vy : this.R.jump; }
    leap(vy, own) { this.vy = vy; this.from = this.on; this.on = null; this.own = own; this.off = own ? 9 : 0; this.press = 9; this.say(own ? "jump" : "hop", vy); }
    /** At an edge. She always hops; when nobody's there to do it, as far as it takes. */
    edge() { const next = this.ahead()[0]; let vy = this.R.hop; if (next) { const q = this.needs(next.T, next.g, next.s); if (this.alone || this.bad >= 2 || next.g < this.R.near) { vy = clamp(q.vy, this.R.hop * 0.8, this.R.most); if (this.alone) this.aim = this.into(next.T, this.x); } } this.leap(vy, false); }
    into(T, x) { const m = Math.max(0, T.hw - 0.7); return clamp(x, T.x - m, T.x + m); }
    /** Nobody steers: to the next top, round what stands in the way */
    self() {
        const T = this.on; if (!T) return; const n = this.ahead(T), left = T.w + T.hl - this.w; let q = n[0]; if (q && q.g > 6.4) q = n.find(o => o.g < 6.4 && o.s < 3.6) || q; let x = this.into(T, this.x); if (q && left < 3.4) x = q.s > 0.1 && q.g <= left + 0.5 ? this.into(q.T, this.x) : clamp(this.into(q.T, this.x), T.x - T.hw + 0.3, T.x + T.hw - 0.3); for (const b of T.bumps || []) { const d = T.w + b.w - this.w; if (d > -0.6 && d < 4.5 && Math.abs(T.x + b.x - x) < b.r + 0.45) { const a = T.x + b.x + b.r + 0.6, c = T.x + b.x - b.r - 0.6; x = a > T.x + T.hw - 0.3 || (c > T.x - T.hw + 0.3 && Math.abs(c - this.x) < Math.abs(a - this.x)) ? c : a; } } this.aim = x;
    }
    caught(T) { if (++this.bad >= 3 && this.R.help) this.helped = this.R.help; this.on = null; this.sitting = 1e-6; this.seat = T; this.vy = 0; this.say("soft", T); }
    update(dt, { steer = 0, nudge = 0, jump = false } = {}) {
        const K = this.R; if (this.helped > 0) { this.helped -= dt; steer = nudge = 0; jump = false; this.idle = Math.max(this.idle, K.alone + 0.01); } this.idle = Math.abs(steer) > 0.1 || nudge || jump ? 0 : this.idle + dt; this.press = jump ? 0 : this.press + dt; this.off += dt; this.slow += (1 - this.slow) * (1 - Math.exp(-dt * 2.2));
        // sitting on what caught her: she goes where it goes; then it throws her
        if (this.sitting) {
            const T = this.seat; if (K.deep && T.of) T.vw = T.of.vw || 0; this.sitting += dt; { const d = T.to ? T.to * Math.min(1, dt * 9) : 0; if (d) T.to -= d; this.w += (T.vw || 0) * dt + d; } if (T.rise > 0) { const q = Math.min(T.rise, dt * 7); T.rise -= q; T.y += q; } this.x += (T.vx || 0) * dt; T.x = this.x; T.w = this.w; this.y = topY(T, this.w); if (this.sitting < K.sit) return; this.sitting = 0; const n = this.ahead(T).filter(o => topY(o.T, o.T.w) > this.y + 0.3)[0] || this.ahead(T)[0]; if (!n) { this.vy = K.jump; this.vw = K.speed * 0.6; this.say("up"); return; }
            const N = n.T, to = Math.max(this.w + 0.6, N.w - N.hl + 1.3), dy = topY(N, to) - this.y, vy = Math.sqrt(2 * K.g * Math.max(1.6, dy + 1.5)), t = (vy + Math.sqrt(Math.max(0, vy * vy - 2 * K.g * dy))) / K.g; this.vy = vy; this.vw = (to - this.w) / t + (N.vw || 0); this.aim = this.into(N, this.x); this.fly = (this.aim - this.x) / t + (N.vx || 0); this.flying = true; this.off = 9; this.say("up", N); return;
        }
        if (this.alone) this.self(); else { if (this.aim == null) this.aim = this.x; this.aim += nudge + steer * K.side * dt; this.aim = clamp(this.aim, this.x - 5.8, this.x + 5.8); }
        if (K.wide) { this.aim = clamp(this.aim, -K.wide, K.wide); this.x = clamp(this.x, -K.wide, K.wide); }
        const T = this.on; { const W = T || this.from; if (W && W.wall && !this.flying) { const e = W.x + W.wall * (W.hw - 0.35 - (W.keep || 0)); this.aim = W.wall > 0 ? Math.min(this.aim, e) : Math.max(this.aim, e); } }          // (outward there's nothing to run to)
        if (T && T.rail) this.aim = clamp(this.aim, T.x - T.hw + 0.4, T.x + T.hw - 0.4); if (T) this.aim += (T.vx || 0) * dt;
        const want = this.flying ? this.fly : clamp((this.aim - this.x) * 9, -K.side, K.side); this.vx += (want - this.vx) * (1 - Math.exp(-dt * (T ? 16 : 9))); this.x += (this.vx + (T ? T.vx || 0 : 0)) * dt;
        if (T) {
            this.vw = this.speed * this.slow + (T.vw || 0); this.w += this.vw * dt; const h = topY(T, this.w); this.vy = 0; this.y = h; this.stride += this.speed * this.slow * dt; if (this.stride > this.R.speed * this.R.beat) { this.stride = 0; this.say("step", T); }
            for (const b of T.bumps || []) if (Math.abs(T.x + b.x - this.x) < b.r + 0.2 && T.w + b.w - b.r - 0.35 < this.w && T.w + b.w > this.w) { this.slow = 0.55; this.leap(Math.sqrt(2 * K.g * (b.h + 0.45)), false); this.say("bump", b); return; }
            if (this.press < K.early) return this.leap(this.hard, true); const over = this.w > T.w + T.hl - 0.12, side = Math.abs(this.x - T.x) > T.hw + 0.05; if (over || side) { const S = this.under(this.x, this.w + 0.1, this.y + 0.35, 0); if (S && S !== T && topY(S, this.w) > this.y - 0.5) { this.on = S; this.say("land", S, 0, false); } else this.edge(); }
            return;
        }
        // in the air
        if (this.press < K.early && this.off < K.late && !this.own) return this.leap(this.hard, true);
        const y0 = this.y; this.vy -= K.g * dt; this.y += this.vy * dt; let dw = this.vw * dt;
        for (const N of this.tops()) { if (this.flying || N === this.from && this.vy > 0) continue; if (Math.abs(this.x - N.x) > N.hw + 0.1) continue; const front = N.w - N.hl, h = topY(N, front); if (this.w <= front + 0.05 + Math.max(0, -(N.vw || 0)) * dt * 1.5 && this.w + dw > front && this.y < h) { if (this.y > h - K.pull) { this.y = h; this.vy = Math.max(0, this.vy); } else { dw = Math.min(dw, front - 0.3 - this.w); this.vw = Math.min(this.vw, (N.vw || 0) + 0.2); } } }          // (just too low: she still gets up. Much too low: down the front, onto the ledge)
        this.w += dw; if (this.vy <= 0) {
            const N = this.under(this.x, this.w, Math.max(y0, this.y) + K.pull * 0.5); if (N && topY(N, this.w) >= this.y) { this.y = topY(N, this.w); const v = -this.vy; this.on = N; const was = this.flying; this.flying = false; this.vy = 0; if (this.aim != null && !this.alone) this.aim = clamp(this.aim, this.x - 1.2, this.x + 1.2); this.say("land", N, v, this.own); this.own = false; if (!was) this.bad = 0; return; }
            for (const S of this.tops()) if (S.ledge && Math.abs(this.x - S.x) < S.hw + 0.3 && this.w > S.w - S.hl - S.ledge.l - 0.9 && this.w < S.w - S.hl + 0.1 && this.y <= topY(S, S.w - S.hl) - S.ledge.d) { this.flying = false; const y = topY(S, S.w - S.hl) - S.ledge.d; return this.caught({ x: S.x, w: this.w, hw: 1, hl: 1, y, vx: S.vx, vw: S.vw, of: S, to: S.w - S.hl - S.ledge.l * 0.55 - this.w }); }
            const low = K.deep && this.from && this.from.hl < 9 ? Math.max(K.floor, topY(this.from, this.from.w) - K.deep) : K.floor; if (this.y < low && !this.under(this.x, this.w, this.y)) {
                this.flying = false; let near = null, d = 1e9, F = 1e9, B = -1e9, over = -1e9; for (const S of this.tops()) { const q = S.w - S.hl; if (q > this.w && Math.abs(S.x - this.x) < S.hw + 0.5) F = Math.min(F, q); if (q < this.w && Math.abs(S.x - this.x) < S.hw + 0.6 && S.w + S.hl > B) { B = S.w + S.hl; over = topY(S, B); } const e = Math.abs(S.w - this.w); if (e < d) { d = e; near = S; } }
                const seat = { x: this.x, w: this.w, hw: 1, hl: 1, y: low, vx: 0, vw: near ? near.vw || 0 : 0, loose: true, to: F < 9e8 ? clamp(F - 2.4 - this.w, 0, 2.5) : 0 }; if (K.deep) Object.assign(seat, { of: near, rise: F - B < 4.4 ? Math.max(0, over - K.peek - low) : 0, to: clamp(Math.min(F - 1.3, Math.max(B + 2.2, F < 9e8 ? F - 1.3 : -1e9)) - this.w, 0, 3.6) });          /* (deep: away from the wall behind her) */ this.y = low; this.caught(seat);
            }
        }
    }
}
