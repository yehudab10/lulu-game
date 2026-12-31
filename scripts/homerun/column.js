// scripts/homerun/column.js — A JAM ON KINGS HIGHWAY: forty cars on the hook, nose up, two rows, each one behind its truck. What she runs over (footrun.js's tops), and what happens on it. No three.js: thumbs.mjs runs it, roofs.js draws it.
// One unit, back to front: the car (its trunk low, its hood high: a ramp), the truck's bed with a heap of floor mats (that's where one lands who misses), the cab, a gap. Every unit is equally long: that's the beat.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** Meters. rows: where · unit: how long car + truck + gap are · tilt: how far the nose is up (rad) · bed, cab, hood: [how long, how high] · tw: how wide a truck is, half · near: a truck with nothing on its hook has moved up so far · rules: the runner's */
export const CO = { rows: [-1.42, 1.42], unit: 11.6, tilt: 0.19, bed: [2.3, 1.05], cab: [1.7, 2.32], hood: [1.15, 1.5], tw: 1.02, near: 2.3, n: 20, axle: 1.44, rules: { speed: 6.3, hop: 4.3, jump: 7.6, most: 9.2, floor: 0.95, pull: 0.55, near: 4.4, side: 7.5, sit: 0.55, alone: 10 } };
/** What's special, unit by unit, one thing at a time: [row 0, row 1]. "" an ordinary one · bare: nothing on the hook (over to the other row, or into the mats) · mattress: on the roof (up, twice as high, over the next two) · open: a convertible (into the back seat, out over the front) · branch: a low one (she ducks by herself; whoever jumps has leaves in her hair) · hers: the pink one */
export const PLAN = [["", ""], ["", ""], ["bare", ""], ["", ""], ["", "mattress"], ["", ""], ["", "bare"], ["", ""], ["branch", ""], ["", "open"], ["", ""], ["mattress", ""], ["", ""], ["bare", ""], ["", "branch"], ["open", ""], ["", ""], ["mattress", "bare"], ["", ""], ["hers", ""]];
export const KINDS = ["sedan", "minivan", "suv", "sedan", "wagon", "minivan", "sedan", "suv", "wagon"];
/** How high a car is, from its trunk to its hood, standing level (carshape.js › SHAPES) */
function profile(s) { const van = s.zD < -s.L + 0.2, P = van ? [[-s.L, s.roof - 0.06], [s.zC, s.roof], [s.zB, s.roof], [s.zA, s.belt], [s.L, s.noseY - 0.1]] : [[-s.L, s.tailY - 0.06], [s.zD, s.tailY + 0.04], [s.zC, s.roof], [s.zB, s.roof], [s.zA, s.belt], [s.L, s.noseY - 0.1]]; return z => { let i = 1; while (i < P.length - 1 && P[i][0] < z) i++; const [a, b] = [P[i - 1], P[i]]; return lerp(a[1], b[1], cl((z - a[0]) / (b[0] - a[0]))); }; }
/** What's under her there: "tail" sheet metal, "glass", "roof", "hood" */
const partOf = (s, z) => s.zD < -s.L + 0.2 ? z < s.zB ? "roof" : z < s.zA ? "glass" : "hood" : z < s.zD ? "tail" : z < s.zC ? "glass" : z < s.zB ? "roof" : z < s.zA ? "glass" : "hood";
export function column(SHAPES, { rows = CO.rows, n = CO.n, plan = PLAN } = {}) {
    const units = [], tops = []; for (let r = 0; r < rows.length; r++) for (let i = 0; i < n; i++) {
        const what = (plan[i] || [])[r] || "", id = what === "open" || what === "mattress" ? "sedan" : KINDS[(i * 4 + r * 5) % 9], s = SHAPES[id], w0 = i * CO.unit + r * CO.unit * 0.5, x = rows[r], wall = r ? 1 : -1, h = profile(s), U = { i, r, x, w0, what, id, n: i * 2 + r, dip: 0, dv: 0 }; units.push(U);
        U.carW = w0 + s.L; U.lift = 0; const base = { x, vx: 0, vw: 0, wall, U }, sin = Math.sin(CO.tilt), y = z => h(z) * Math.cos(CO.tilt) + (z + CO.axle) * sin;
        if (what !== "bare") tops.push(U.car = { ...base, kind: "car", w: U.carW, hw: s.W, hl: s.L, y: (k, T) => y(-s.L + 2 * s.L * k) + (what === "mattress" && k > 0.28 && k < 0.66 ? 0.28 : 0) - (what === "open" && k > 0.2 && k < 0.62 ? 0.62 : 0) - U.dip, part: k => what === "mattress" && k > 0.26 && k < 0.68 ? "mattress" : what === "open" && k > 0.2 && k < 0.62 ? "seat" : partOf(s, -s.L + 2 * s.L * k) });
        const b0 = w0 + 2 * SHAPES.sedan.L + 0.12 - (what === "bare" ? CO.near : 0), c0 = b0 + CO.bed[0]; U.truckW = b0; U.cab = { ...base, kind: "cab", w: c0 + CO.cab[0] / 2, hw: CO.tw, hl: CO.cab[0] / 2, y: () => CO.cab[1] - U.dip, part: () => "cab", ledge: { d: CO.cab[1] - CO.bed[1] - 0.35, l: CO.bed[0] + (what === "bare" ? 0.6 : 0) } }; U.hood = { ...base, kind: "hood", w: c0 + CO.cab[0] + CO.hood[0] / 2, hw: CO.tw, hl: CO.hood[0] / 2, y: () => CO.hood[1] - U.dip, part: () => "bonnet" }; tops.push(U.cab, U.hood);
        U.end = c0 + CO.cab[0] + CO.hood[0];
    }
    return { units, tops, end: Math.max(...units.map(u => u.end)), first: Math.min(...units.filter(u => u.i === n - 1).map(u => u.end)) };
}
/** Around the runner: hands in, one row or the other, never in between, the mattress, the convertible, the branch. on(name, …): what the picture and the sounds hear */
export class Over {
    constructor(Runner, C, { on = () => {}, rules = {}, go = 0, road = null } = {}) {
        this.C = C; this.rows = C.rows || CO.rows; this.on = on; this.t = 0; this.go = go; this.step_ = 0; this.streak = 0; this.head = ""; this.headT = 0; this.miss = 0; this.done = false; this.press = 9; this.air = 0; this.road = road;
        const say = n => (...a) => this.told(n, ...a); this.r = new Runner({ tops: () => this.now, rules: { ...CO.rules, ...rules }, on: Object.fromEntries(["hop", "jump", "land", "soft", "up", "bump", "step"].map(n => [n, say(n)])) }); this.r.edge = () => this.edge(); this.look(); this.r.put(C.start || C.units[0].car, 0.1);
    }
    look() { const w = this.r ? this.r.w : 0; this.now = this.C.tops.filter(T => T.w > w - 9 && T.w < w + 26); if (this.road && this.C.end < w + 40) this.now.push(this.road); }
    part() { const T = this.r.on; return T && T.part ? T.part(cl((this.r.w - T.w + T.hl) / (2 * T.hl))) : T ? "road" : ""; }
    told(n, ...a) {
        const r = this.r; if (n === "land") { const T = a[0], v = a[1], own = a[2], p = this.part(); if (T.U) T.U.dv = Math.min(1.1, 0.25 + v * 0.1); if (v > 0.5) this.streak = own ? this.streak + 1 : 0; this.on("land", T, v, own, p, this.streak); if (p === "mattress") this.boing(T); return; }
        if (n === "soft") { this.miss++; this.streak = 0; this.head = "mat"; this.headT = 0; } this.on(n, ...a);
    }
    /** The mattress: twice as high, over the next two */
    boing(T) { const r = this.r, [like, most] = this.C.boing || [11.6, 13]; if (r.alone && !this.C.boing) return; const q = this.spot(r.x, 0.9, like, 9, most); r.leap(q ? q.vy : like, true); this.on("boing", T); }
    /** Where to come down in a row: of everything ahead the place that needs the jump most like `like`. t0: not before · → { vy, t, T } */
    spot(x, t0, like, least, most = this.r.R.most) {
        const r = this.r, K = r.R, me = K.speed + (r.on ? r.on.vw || 0 : r.vw - K.speed); let best = null; for (const T of this.now) { if (Math.abs(T.x - x) > T.hw + 0.05) continue; const go = Math.max(1, me - (T.vw || 0)), a = Math.max(T.w - T.hl + 0.35, r.w + go * t0), b = T.w + T.hl - 0.4; for (let w = a; w <= b; w += 0.25) { const t = (w - r.w) / go; if (t > 2.4) break; const y = T.y(cl((w - T.w + T.hl) / (2 * T.hl)), T), vy = (y - r.y + 0.5 * K.g * t * t) / t; if (vy < least || vy > most || vy - K.g * t > -1) continue; const cost = Math.abs(vy - like) + (T === r.on ? 1.2 : 0) + Math.max(0, 0.5 - (T.w + T.hl - w)); if (!best || cost < best.cost) best = { cost, vy, T, t }; } } return best;
    }
    /** At an edge, by herself: as far as it takes, but not over an empty hook (then it's just far enough for the mats) */
    edge() { const r = this.r, K = r.R, q = this.spot(r.aim ?? r.x, 0.34, K.hop, 3.2), far = q && q.vy > 7.1 && !r.alone && r.bad < 2; r.leap(!q || far ? 6.1 : q.vy, false); }
    /** Her own jump. It comes down on something. (Without this the best thumbs miss most: whoever jumps for fun flies past the cab into the next gap.) */
    jump() { const r = this.r, q = this.spot(r.aim ?? r.x, 0.5, r.R.jump, 4.4); r.leap(q ? q.vy : r.R.jump, true); this.on("own", q); }
    /** to the other row, in one leap that's exactly as high as it has to be */
    lane(d) {
        const r = this.r, R = this.rows, now = Math.abs(r.x - R[0]) < Math.abs(r.x - R[1]) ? 0 : 1, to = cl((this.want ?? now) + d, 0, 1); if (to === (this.want ?? now)) { this.on("nowhere", d); return; } this.want = to; if (r.on || r.air && !r.flying && this.air < 0.5 && r.y > 1.2) { r.aim = R[to]; this.side(R[to]); } else { r.aim = r.flying ? r.aim : R[to]; this.late = 0.45; }
    }
    side(x) { const r = this.r, K = r.R, q = this.spot(x, 0.16 + Math.max(0, Math.abs(x - r.x) - 0.5) / K.side, K.hop * 1.3, r.on ? 3.4 : -1); r.aim = x; r.leap(q ? q.vy : K.hop * 1.2, true); }
    update(dt, h) {
        this.t += dt; const r = this.r, R = this.rows; if (this.C.step) this.C.step(dt); else for (const T of this.C.tops) T.vw = this.go; if (this.go) for (const T of this.C.tops) T.w += this.go * dt; this.look(); if (h.lane) this.lane(h.lane);
        if (h.jump) this.press = 0; else this.press += dt; this.air = r.on ? 0 : (this.air || 0) + dt; if (this.press < 0.18 && !h.lane && !(this.late > 0) && (r.on || r.air && !r.flying && !r.own && this.air < 0.13)) { this.press = 9; this.jump(); }
        if (this.late > 0) { this.late -= dt; if (r.on && Math.abs(r.x - R[this.want]) > 0.7) { this.late = 0; r.aim = R[this.want]; this.side(R[this.want]); } }
        if (r.alone && r.on && r.on.U) { const row = r.x > 0 ? 1 : 0, B = this.C.units.find(U => U.r === row && U.what === "bare" && U.cab.w > r.w + 1 && U.cab.w < r.w + 11); if (B) { const k = r.idle; this.lane(row ? -1 : 1); r.idle = k; } }          // (nobody there: she finds the way round an empty hook herself)
        const before = r.on; r.update(dt, { steer: h.steer || 0, nudge: h.nudge || (h.lane || h.jump || h.held ? 1e-6 : 0), jump: false });
        if (r.sitting && r.seat.x !== undefined) { const c = R.reduce((a, b) => Math.abs(b - r.x) < Math.abs(a - r.x) ? b : a); r.x += (c - r.x) * (1 - Math.exp(-dt * 12)); r.aim = c; }          // (into the middle of the mats)
        // never in between: in the air, where she'd come down on nothing, the nearer row draws her
        if (!r.on && !r.sitting && !r.flying && r.aim != null) { const T = R.reduce((a, b) => Math.abs(b - r.aim) < Math.abs(a - r.aim) ? b : a), m = 0.62; r.aim = cl(r.aim, T - m, T + m); if (this.want == null) { /* free hand */ } }
        if (r.on && !this.late) this.want = Math.abs(r.x - R[0]) < Math.abs(r.x - R[1]) ? 0 : 1; if (r.on && r.on !== before) this.last = null; const p = this.part(); if (r.on && p !== this.last) { if (this.last != null) this.on("part", p, r.on); this.last = p; if (p === "mattress") this.boing(r.on); }
        for (const U of this.C.units) { if (U.dip || U.dv) { U.dv -= (150 * U.dip + 8 * U.dv) * dt; U.dip = cl(U.dip + U.dv * dt, -0.06, 0.12); } if (U.what === "branch" && !U.past && r.w > U.cab.w - 0.6) { U.past = true; if (Math.abs(r.x - U.x) < 1.2) { const hit = r.y > U.cab.y() + 0.35; this.on(hit ? "leaves" : "duck", U); if (hit) { this.head = "leaves"; this.headT = 0; } } } }
        this.duck = this.C.units.some(U => U.what === "branch" && Math.abs(r.x - U.x) < 1.2 && r.w > U.cab.w - 2.2 && r.w < U.cab.w + 0.6); this.headT += dt; if (this.head && this.headT > (this.head === "mat" ? 2.6 : 5)) { this.on("off", this.head); this.head = ""; }
    }
}
