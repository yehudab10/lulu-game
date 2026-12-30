// features/fivemin/wrote.js — WHAT'S WRITTEN, as numbers: no picture in here and no sound. u: metres along the road; v: metres across, the sea's side is plus.
// It stays in this story's save on this device (facts().wrote) and goes nowhere else: not to the relay, not into the regular game.
/** How long and how wide the sheet is (m; half: to the road's edge, out: as far as the cart gets) · metres from coin to coin · nearer than that to one that's there already, none is laid (0.8 of a coin) · how many are in the cart. */
export const SHEET = { len: 240, half: 7, out: 8.4, gap: 1.2, near: 0.72, cart: 480 };
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), hyp = Math.hypot;

// ── small in the save ──
// A coin is two letters: how far from the one before, in steps of 4 cm. A new stroke is "!" and four letters: where. A coin lies on the grid from the moment it's laid, so what comes out is what was there.
const STEP = 0.04, LO = 35, N = 91, chr = i => String.fromCharCode(i + LO < 92 ? i + LO : i + LO + 1), num = c => (c > 92 ? c - LO - 1 : c - LO), MID = 45, V0 = 10;
export class Ink {
    /** text: what's there already */
    constructor(text = "") { this.text = text || "a"; const L = read(this.text), l = L[L.length - 1]; this.n = L.length; this.a = l ? Math.round(l.u / STEP) : 0; this.b = l ? Math.round((l.v + V0) / STEP) : 0; }
    /** One more coin → where it really lies. */
    add(u, v, fresh = false) {
        const a = Math.round(cl(u, 0, SHEET.len + 20) / STEP), b = Math.round(cl(v + V0, 0, 2 * V0) / STEP), x = a - this.a + MID, y = b - this.b + MID;
        this.text += fresh || !this.n || x < 0 || y < 0 || x >= N || y >= N ? "!" + chr(Math.floor(a / N)) + chr(a % N) + chr(Math.floor(b / N)) + chr(b % N) : chr(x) + chr(y); this.a = a; this.b = b; this.n++; return { u: a * STEP, v: b * STEP - V0 };
    }
}
/** The text → the coins, in the order they were laid: [{ u, v, stroke }]. Half a text gives half the coins, nonsense none. */
export function read(text) {
    const L = []; if (typeof text !== "string" || text[0] !== "a") return L; let i = 1, a = 0, b = 0, s = -1; const at = k => { const q = num(text.charCodeAt(k)); return q >= 0 && q < N ? q : NaN; };
    while (i < text.length) { if (text[i] === "!") { a = at(i + 1) * N + at(i + 2); b = at(i + 3) * N + at(i + 4); i += 5; s++; } else { a += at(i) - MID; b += at(i + 1) - MID; i += 2; } if (!Number.isFinite(a + b) || s < 0 || L.length > 600) break; L.push({ u: a * STEP, v: b * STEP - V0, stroke: s }); }
    return L;
}
/** The note of a place: ten of them, from the land's edge up to the sea's. */
export const note = v => cl(Math.floor((v + SHEET.half) / (2 * SHEET.half) * 10), 0, 9);

// ── the pen ──
/** THE HAND. wet: how fast the line comes after the thumb (1/s): what's shaky is rounded off, and one doesn't feel it. back: she stays this far behind the thumb (m), so that she knows a corner before she's in it.
 *  How fast she lays: slow + backlog × eager, up to top; that far behind (m: from the second on, until the first): rush, half as fast again, so that the beat stays a beat. hop: how fast she runs to where the next stroke begins. corner: how sharp a bend gets a coin of its own (rad). */
export const HAND = { wet: 38, back: 1, slow: 2.6, eager: 1.5, top: 9.5, rush: 14.25, far: [4, 11], hop: 22, acc: 46, corner: 0.9 };
export class Pen {
    /** has: the coins that lie there already */
    constructor(o = {}) { this.has = (o.has || []).map(c => [c.u, c.v]); this.path = []; this.i = 0; this.u = o.u ?? 4; this.v = o.v ?? 0; this.h = o.h || 0; this.speed = 0; this.left = o.left ?? SHEET.cart; this.down = false; this.last = null; this.gold = false; this.dist = 0; }
    /** The thumb is down, at a place on the road. */
    press(u, v) { this.down = true; this.raw = [u, v]; this.f = [u, v]; this.put(u, v, { start: true }); }
    /** dt: seconds since the last one */
    move(u, v, dt) { if (!this.down) return; const [a, b] = this.raw, n = Math.min(60, Math.max(1, Math.ceil(hyp(u - a, v - b) / 0.1))), d = Math.max(0.001, dt) / n; for (let k = 1; k <= n; k++) { this.raw = [a + (u - a) * k / n, b + (v - b) * k / n]; this.soft(d); } }      // (a quick thumb is seen every half metre: in between it's drawn, too)
    soft(dt) { const k = 1 - Math.exp(-dt * HAND.wet), [u, v] = this.raw, f = this.f; f[0] += (u - f[0]) * k; f[1] += (v - f[1]) * k; const l = this.path[this.path.length - 1]; if (hyp(f[0] - l.u, f[1] - l.v) > 0.11) this.put(f[0], f[1]); }
    lift() { if (!this.down) return; const l = this.path[this.path.length - 1], [u, v] = this.raw, d = hyp(u - l.u, v - l.v); if (d > 0.05) for (let k = 1, n = Math.ceil(d / 0.12); k <= n; k++) this.put(l.u + (u - l.u) * k / n, l.v + (v - l.v) * k / n); this.path[this.path.length - 1].end = true; this.down = false; }
    /** A second finger came: that wasn't meant as writing. */
    undo() { if (!this.down) return; let k = this.path.length - 1; while (k > 0 && !this.path[k].start) k--; if (k >= this.i) { this.path.length = k; this.down = false; } else this.lift(); }
    put(u, v, o = {}) { const p = Object.assign({ u: cl(u, 0.6, SHEET.len - 0.6), v: cl(v, -SHEET.out, SHEET.out), s: 0 }, o), l = this.path[this.path.length - 1]; if (l && !o.start) { p.s = l.s + hyp(p.u - l.u, p.v - l.v); if (p.s === l.s) return; } else p.s = l ? l.s + 1 : 0; this.path.push(p); }
    /** How far the gold is behind the thumb (m). */
    get behind() { const l = this.path[this.path.length - 1]; if (!l || this.i >= this.path.length) return 0; const p = this.path[this.i]; return l.s - p.s + hyp(p.u - this.u, p.v - this.v); }
    get idle() { return this.i >= this.path.length && !this.down; }
    /** How sharply the line turns at node i, looked at half a metre to both sides. */
    turn(i) { const P = this.path, c = P[i]; if (c.w != null) return c.w; let a = i, b = i; while (a > 0 && !P[a].start && c.s - P[a].s < 0.55) a--; while (b < P.length - 1 && !P[b].end && P[b].s - c.s < 0.55) b++; if (c.s - P[a].s < 0.3 || P[b].s - c.s < 0.3) return 0; const x = Math.atan2(c.v - P[a].v, c.u - P[a].u), y = Math.atan2(P[b].v - c.v, P[b].u - c.u); const w = Math.abs(Math.atan2(Math.sin(y - x), Math.cos(y - x))); return b === P.length - 1 && !P[b].end ? w : c.w = w; }
    /** Is node j the point of a corner? */
    bend(j) { const P = this.path, p = P[j]; if (p.start || p.end || this.turn(j) < HAND.corner) return false; const m = this.turn(j); for (let k = j - 5; k <= j + 5; k++) if (k !== j && k > this.path.from && P[k] && Math.abs(P[k].s - p.s) < 0.45 && !P[k].start && (this.turn(k) > m || this.turn(k) === m && k < j)) return false; return true; }
    /** One frame. lay(u, v, fresh, late): a coin, `late` seconds into this frame; it answers where the coin really lies. */
    tick(dt, lay) {
        if (this.down) this.soft(dt); const P = this.path; P.from = 0; const B = Math.max(0, this.behind - (this.down ? HAND.back : 0)), p0 = P[this.i], fly = !!p0 && !!p0.start; this.fast = B > HAND.far[this.fast ? 0 : 1]; const want = !p0 ? 0 : fly ? HAND.hop : B <= 0 ? 0 : this.fast ? HAND.rush : Math.min(HAND.top, HAND.slow + B * HAND.eager);
        this.speed += cl(want - this.speed, -HAND.acc * 1.6 * dt, HAND.acc * dt); this.gold = !!p0 && !fly; const all = p0 ? Math.min(this.speed * dt, fly ? 99 : B) : 0, sp = Math.max(0.5, this.speed); let go = all;
        while (this.i < P.length) {
            const p = P[this.i], du = p.u - this.u, dv = p.v - this.v, d = hyp(du, dv), s = Math.min(d, go, 0.08), t = Math.min(dt, (all - go) / sp); if (d > 0.005 && go <= 1e-6) break;
            if (d > 1e-6) { this.u += du / d * s; this.v += dv / d * s; if (s > 0) this.h = Math.atan2(dv, du); } go -= s; this.dist += s; const there = d - s <= 0.005;
            if (p.start) { if (there) { this.coin(p.u, p.v, true, t, lay); this.i++; } continue; }
            const L = this.last, q = L ? hyp(this.u - L.u, this.v - L.v) : 9, tip = there && (p.end || this.bend(this.i)); if (tip ? q > SHEET.near : q >= SHEET.gap && !this.ahead()) this.coin(this.u, this.v, false, t, lay);
            if (there) this.i++;
        }
        if (this.idle && P.length > 3000) { this.path = []; this.i = 0; }
    }
/** Does a corner or the end of the stroke come so soon that the next coin belongs there? */
    ahead() { const P = this.path, p = P[this.i], s0 = p.s - hyp(p.u - this.u, p.v - this.v); for (let j = this.i; j < P.length && !P[j].start && P[j].s - s0 < SHEET.near; j++) if (P[j].end || this.bend(j)) return true; return false; }
    /** One coin; where one lies already it's as good as written: that one rings (this.again(i, late)), and nothing leaves the cart. */
    coin(u, v, fresh, late, lay) {
        if (this.left <= 0) return; this.fresh ||= fresh; let i = -1, d = SHEET.near; for (let k = 0; k < this.has.length; k++) { const w = hyp(this.has[k][0] - u, this.has[k][1] - v); if (w < d) { d = w; i = k; } } if (i >= 0) { this.last = { u, v }; if (this.again) this.again(i, late); return; }
        this.left--; this.last = lay(u, v, this.fresh, late) || { u, v }; this.fresh = false; this.has.push([this.last.u, this.last.v]);
    }
}
