// features/athome/towline.js — THE COLUMN ON OCEAN PARKWAY (season 2, chapter 2: 2.3 and 2.4): forty cars on forty hooks, where they stand, and what happens to somebody who runs over them. No three.js in here and no page: a sim can play it.
//   Way: a line along the street, w meters from its tail, x meters to the right → the town's own meters. Straight down the Parkway, a left at Kings Highway, and on.
//   column(SHAPES) → { units, tops, end }: two rows, one and a half meters to either side, and the minivan by itself in front of both
//   IT ROLLS: everything about her and the forty cars is counted along the column (w); the street is counted from its own beginning (s = w + how far the column has rolled). What stands in the street (STREET) comes toward them
//   Over: around the runner (../fivemin/footrun.js): touch = jump, a push to a side = the other row, the mattress, the convertible, the branch, a miss. on(name, …) is what the picture and the sounds hear
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
/** Meters. rows: where · unit: car + truck + gap · tilt: how far up the noses are (rad), axle: what they turn about · bed, cab, hood: [how long, how high] · tw: half a truck's width · near: a truck with nothing on its hook stands so much closer · hop: by herself she gets up to the first of these, what needs more than the second she only tries when she's alone · go: how fast the column rolls · rules: the runner's (footrun.js) */
export const CO = { rows: [-1.5, 1.5], unit: 12.8, tilt: 0.19, axle: 1.44, bed: [2.3, 1.05], cab: [1.7, 2.32], hood: [1.15, 1.5], tw: 1.02, near: 2.3, hop: [5.0, 6.6], go: 2.9,
    rules: { speed: 3.2, g: 9.5, hop: 3.3, jump: 6.1, most: 7.6, floor: 0.5, pull: 0.55, near: 4.4, side: 6, sit: 0.6, alone: 10, aims: true, beat: 0.3 } };
/** How long she stays where there's something: [at least, until she goes on by herself], seconds */
export const STAY = { open: [0.7, 1.9], roof: [1.5, 2.9], hers: [0.5, 1.15], wash: [99, 99] };
/** One thing at a time, seldom two: [left row, right row]. "" an ordinary car · bare: nothing on the hook (over to the other row, or into the mats) · mattress · open: a convertible · roof: its sunroof is just opening · hers: the pink one · none: not there (the minivan stands in front of both).  The empty hooks say which row she's in, so nearly everybody gets nearly everything */
export const PLAN = [["", ""], ["", ""], ["bare", ""], ["", ""], ["", "open"], ["", ""], ["", "bare"], ["", ""], ["mattress", ""], ["", ""], ["", ""], ["roof", ""], ["bare", ""], ["", ""], ["", "mattress"], ["", ""], ["", "hers"], ["open", "bare"], ["", ""], ["", "none"]];
/** What stands in the street, meters from where she started: low branches (over both rows) · the car wash at the corner, still running: from, how long · the red light at Coney Island Avenue: there the front of the column stops */
export const STREET = { branch: [112, 196, 336], wash: [256, 15], stop: 548 };
/** The run begins after a cut. At the curb there are forty, and they stay forty; on the road nobody counts them, and these four rows, where there's nothing but roofs, aren't there · at: how far the column has rolled by then (the red light doesn't move) */
export const RUN = { off: [3, 5, 7, 15], at: 66 };
const KINDS = ["sedan", "minivan", "suv", "sedan", "wagon", "minivan", "sedan", "suv", "wagon"];

/** Where the column goes, in the town's own meters (towns/midwood.js: Ocean Pkwy x = -250, Kings Hwy a slanting line). z: where she started, in front of her house · x: the middle between their two rows, on the lanes that go south · hwy: a point of Kings Highway's middle, and the way they turn: right, to where the shops are · lane: how far right of its middle they run then (left of it: they swing wide, or the inner row would go over the mall) · r: how wide the bend is */
export const WAY = { z: 194, x: -247.4, hwy: [-250, -205], to: [1, 0.222], lane: -4.2, r: 18 };
export class Way {
    constructor() {
        const l = Math.hypot(...WAY.to), [ux, uz] = WAY.to.map(q => q / l), px = WAY.hwy[0] - uz * WAY.lane, pz = WAY.hwy[1] + ux * WAY.lane, k = (WAY.x - px) / ux, cz = pz + uz * k; this.turn = Math.acos(-uz); const T = WAY.r * Math.tan(this.turn / 2); this.d = Math.sign(ux);
        this.z1 = cz + T; this.arc = WAY.r * this.turn; this.z0 = WAY.z; this.s = this.z0 - this.z1; this.ux = ux; this.uz = uz; this.cx = WAY.x + this.d * WAY.r; this.cz = this.z1; this.ex = WAY.x + ux * T; this.ez = cz + uz * T;
    }
    /** → { x, z, h }: h as three.js turns things that look along +z */
    at(w, x = 0, o = {}) {
        let px, pz, dx, dz; const a = w - this.s; if (a < 0) { px = WAY.x; pz = this.z0 - w; dx = 0; dz = -1; } else if (a < this.arc) { const q = a / WAY.r; dx = this.d * Math.sin(q); dz = -Math.cos(q); px = WAY.x + this.d * WAY.r * (1 - Math.cos(q)); pz = this.z1 - WAY.r * Math.sin(q); } else { dx = this.ux; dz = this.uz; px = this.ex + dx * (a - this.arc); pz = this.ez + dz * (a - this.arc); }
        o.x = px - dz * x; o.z = pz + dx * x; o.h = Math.atan2(dx, dz); return o;
    }
}

/** How high a car is, from its trunk to its nose, standing level (../town/carshape.js › SHAPES) */
function profile(s) { const van = s.zD < -s.L + 0.2, P = van ? [[-s.L, s.roof - 0.06], [s.zC, s.roof], [s.zB, s.roof], [s.zA, s.belt], [s.L, s.noseY - 0.1]] : [[-s.L, s.tailY - 0.06], [s.zD, s.tailY + 0.04], [s.zC, s.roof], [s.zB, s.roof], [s.zA, s.belt], [s.L, s.noseY - 0.1]]; return z => { let i = 1; while (i < P.length - 1 && P[i][0] < z) i++; const [a, b] = [P[i - 1], P[i]]; return lerp(a[1], b[1], cl((z - a[0]) / (b[0] - a[0]))); }; }
const partOf = (s, z) => s.zD < -s.L + 0.2 ? z < s.zB ? "roof" : z < s.zA ? "glass" : "hood" : z < s.zD ? "tail" : z < s.zC ? "glass" : z < s.zB ? "roof" : z < s.zA ? "glass" : "hood";
/** off: these rows aren't there, and those behind them have closed up */
export function column(SHAPES, off = []) {
    const plan = PLAN.filter((q, i) => !off.includes(i)), n = plan.length;
    const units = [], tops = [], sin = Math.sin(CO.tilt), cos = Math.cos(CO.tilt);
    const put = (i, r, x, w0, what) => {
        const van = what === "van", id = van ? "minivan" : what === "open" || what === "mattress" || what === "hers" || what === "roof" ? "sedan" : KINDS[(i * 4 + r * 5) % 9], s = SHAPES[id], h = profile(s), U = { i, r, x, w0, what, id, n: i * 2 + r, dip: 0, dv: 0 }, wall = van ? 0 : r ? 1 : -1, base = { x, vx: 0, vw: 0, wall, U }, y = z => h(z) * cos + (z + CO.axle) * sin; units.push(U); U.carW = w0 + s.L; U.half = s.L;
        if (what !== "bare") tops.push(U.car = { ...base, kind: "car", w: U.carW, hw: van ? 2.4 : s.W, hl: s.L, y: k => y(-s.L + 2 * s.L * k) + (what === "mattress" && k > 0.28 && k < 0.66 ? 0.28 : 0) - (what === "open" && k > 0.2 && k < 0.62 ? 0.62 : 0) - U.dip, part: k => what === "mattress" && k > 0.26 && k < 0.68 ? "mattress" : what === "open" && k > 0.2 && k < 0.62 ? "seat" : partOf(s, -s.L + 2 * s.L * k) });
        const b0 = w0 + 2 * SHAPES.sedan.L + (van ? 0.45 : 0.12) - (what === "bare" ? CO.near : 0), c0 = b0 + CO.bed[0]; U.truckW = b0; U.cab = { ...base, kind: "cab", w: c0 + CO.cab[0] / 2, hw: CO.tw, hl: CO.cab[0] / 2, y: () => CO.cab[1] - U.dip, part: () => "cab", ledge: { d: CO.cab[1] - CO.bed[1] - 0.35, l: CO.bed[0] + (what === "bare" ? 0.6 : 0) } }; U.end = c0 + CO.cab[0] + CO.hood[0]; if (van) return U;
        tops.push(U.cab, { ...base, kind: "hood", w: c0 + CO.cab[0] + CO.hood[0] / 2, hw: CO.tw, hl: CO.hood[0] / 2, y: () => CO.hood[1] - U.dip, part: () => "bonnet" }); return U;
    };
    for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const what = plan[i][r]; if (what !== "none") put(i, r, CO.rows[r], (i + r * 0.5) * CO.unit, what); }
    const van = put(n, 0, 0, Math.max(...units.map(u => u.end)) + 0.9, "van"); return { units, tops, van, end: van.end };
}

export class Over {
    constructor(Runner, C, { on = () => {}, lead = null, rolled = 0 } = {}) {
        this.C = C; this.rows = CO.rows; this.on = on; this.t = 0; this.streak = 0; this.head = ""; this.headT = 0; this.miss = 0; this.press = 9; this.air = 0; this.lead = lead; this.there = false; this.roll = rolled; this.go = 0; this.hold = null; this.seen = new Set();
        const say = n => (...a) => this.told(n, ...a); this.r = new Runner({ tops: () => this.now, rules: CO.rules, on: Object.fromEntries(["hop", "jump", "land", "soft", "up", "bump", "step"].map(n => [n, say(n)])) }); this.r.edge = () => this.edge(); this.look(); this.r.put(lead || C.units[0].car, 0.1);
    }
    look() { const w = this.r ? this.r.w : 0; this.now = this.C.tops.filter(T => T.w > w - 9 && T.w < w + 26); if (this.lead && w < 9) this.now.push(this.lead); }
    part() { const T = this.r.on; return T && T.part ? T.part(cl((this.r.w - T.w + T.hl) / (2 * T.hl))) : T ? "road" : ""; }
    told(n, ...a) {
        const r = this.r; if (n === "land") { const [T, v, own] = a, p = this.part(); if (T.U) T.U.dv = Math.min(1.1, 0.25 + v * 0.1); if (v > 0.5) this.streak = own ? this.streak + 1 : 0; if (T.U && T.U.what === "van") this.there = true; this.on("land", T, v, own, p, this.streak); if (p === "mattress") this.boing(T); return; }
        if (n === "soft") { this.miss++; this.streak = 0; this.head = "mat"; this.headT = 0; } this.on(n, ...a);
    }
    /** The mattress: twice as high, over the next two */
    boing(T) { const r = this.r; if (r.alone) return; r.slow = 2.1; const q = r.spot(r.x, 1.1, 9.6, 7.8, 11); r.vw = r.speed * r.slow; r.leap(q ? q.vy : 9.4, true); this.on("boing", T); }
    /** Something she stays for a moment: she rides along, lower or not (deep). Whoever touches goes on sooner */
    stay(kind, T, deep = 0) { this.hold = { kind, T, deep, t: 0 }; this.seen.add(T); this.press = 9; this.on("stay", kind, T); }
    stays(dt, h) {
        const H = this.hold, r = this.r, [a, b] = STAY[H.kind]; H.t += dt; r.idle = h.lane || h.jump || h.held ? 0 : r.idle + dt; H.k = Math.min(1, H.t / 0.28); r.y = H.T.y(cl((r.w - H.T.w + H.T.hl) / (2 * H.T.hl))) - H.deep * H.k; r.vy = 0; const wet = H.kind === "wash"; if (wet && this.roll + r.w < STREET.wash[0] + STREET.wash[1]) return;
        if (wet || H.t > b || H.t > a && (h.jump || h.lane)) { this.hold = null; this.on("go", H.kind, H.T); if (!wet && H.kind !== "hers") { r.y += H.deep; if (h.lane) this.lane(h.lane); if (r.on) this.climb(); } else if (h.lane) this.lane(h.lane); }
    }
    /** At an edge, by herself: as far as it takes, but not over an empty hook (then just far enough for the mats) */
    edge() { const r = this.r, U = r.on && r.on.U, q = (U && U.what === "bare" ? this.find : r.spot).call(U && U.what === "bare" ? this : r, r.aim ?? r.x, 0.34, r.R.hop, r.R.hop * 0.75, U && U.what === "bare" ? CO.hop[1] - 0.1 : r.R.most), far = q && q.vy > CO.hop[1] && !r.alone && r.bad < 2; this.goes(q); r.leap(!q || far ? CO.hop[0] : q.vy, false); }
    /** The next one is the minivan? */
    goes(q) { this.home = !!q && !!q.T.U && q.T.U.what === "van"; }
    /** spot(), and if there's nothing to come down on: a bit faster, a bit slower. She sees where she's going */
    find(...a) { const r = this.r, v = r.on ? r.speed : Math.max(r.speed * 0.6, r.vw); let q = null; for (const k of [1, 1.3, 0.75, 1.6]) { r.slow = r.on ? k : 1; r.vw = v * k; if ((q = r.spot(...a))) return q; } r.slow = 1; r.vw = v; return q; }
    jump() { const r = this.r, q = this.find(r.aim ?? r.x, 0.62, r.R.jump, 3.6); this.goes(q); r.leap(q ? q.vy : r.R.jump, true); }
    /** to the other row, in one leap that's exactly as high as it has to be */
    lane(d) {
        const r = this.r, R = this.rows, now = r.x < 0 ? 0 : 1, to = cl((this.want ?? now) + d, 0, 1); if (to === (this.want ?? now)) { this.on("nowhere", d); return; } this.want = to; if (r.on || r.air && !r.flying && this.air < 0.5 && r.y > 1.2) { r.aim = R[to]; this.side(R[to]); } else { r.aim = r.flying ? r.aim : R[to]; this.late = 0.45; }
    }
    side(x) { const r = this.r, K = r.R, q = this.find(x, 0.16 + Math.max(0, Math.abs(x - r.x) - 0.5) / K.side, K.hop * 1.35, r.on ? 1.6 : -1); r.aim = x; this.goes(q); r.leap(q ? q.vy : K.hop * 1.2, true); }
    update(dt, h) {
        this.t += dt; const r = this.r, R = this.rows; this.look(); this.rolls(dt); if (this.hold) { if (h.lane) this.want = undefined; this.stays(dt, h); this.shake(dt); return; } if (this.there) { h = {}; const V = this.C.van.car; r.speed = Math.max(0, Math.min(r.speed - dt * 5, (V.w + V.hl - 0.9 - r.w) * 5)); r.idle = 0; if (r.on) r.aim = 0; } if (h.lane) this.lane(h.lane);
        if (h.jump) this.press = 0; else this.press += dt; this.air = r.on ? 0 : (this.air || 0) + dt; if (this.press < 0.18 && !h.lane && !(this.late > 0) && (r.on || r.air && !r.flying && !r.own && this.air < 0.13)) { this.press = 9; this.jump(); }
        if (this.late > 0) { this.late -= dt; if (r.on && Math.abs(r.x - R[this.want]) > 0.7) { this.late = 0; r.aim = R[this.want]; this.side(R[this.want]); } }
        if (r.alone && r.on && r.on.U) { const row = r.x > 0 ? 1 : 0, B = this.C.units.find(U => U.r === row && U.what === "bare" && U.cab.w > r.w + 1 && U.cab.w < r.w + 11); if (B) { const k = r.idle; this.lane(row ? -1 : 1); r.idle = k; } }          // (nobody there: she finds the way round an empty hook herself)
        const before = r.on; r.update(dt, { nudge: h.lane || h.jump || h.held || this.there ? 1e-6 : 0, jump: false });
        if (r.sitting && r.seat.x !== undefined) { const c = r.x < 0 ? R[0] : R[1]; r.x += (c - r.x) * (1 - Math.exp(-dt * 12)); r.aim = c; }          // (into the middle of the mats)
        // never in between: in the air, where she'd come down on nothing, the nearer row draws her. In front of both there's only the minivan
        if (!r.on && !r.sitting && !r.flying && r.aim != null && this.home) r.aim = 0; else if (!r.on && !r.sitting && !r.flying && r.aim != null) { const T = r.aim < 0 ? R[0] : R[1]; r.aim = cl(r.aim, T - 0.62, T + 0.62); }
        if (r.on && !this.late) this.want = r.x < 0 ? 0 : 1; if (r.on && r.on !== before) this.last = null; const p = this.part(); if (r.on && p !== this.last) { if (this.last != null) this.on("part", p, r.on); this.last = p; if (p === "mattress") this.boing(r.on); }
        this.shake(dt); this.meets();
const S = r.w + this.roll; this.duck = STREET.branch.some(b => S > b - 2.2 && S < b + 0.7); this.headT += dt; if (this.head && this.headT > (this.head === "mat" ? 2.6 : 5)) { this.on("off", this.head); this.head = ""; }
    }
    /** Cars give a little under her */
    shake(dt) { for (const U of this.C.units) if (U.dip || U.dv) { U.dv -= (150 * U.dip + 8 * U.dv) * dt; U.dip = cl(U.dip + U.dv * dt, -0.06, 0.12); } }
    /** The column: away from the curb, a slow trot, and so that its front comes to the red light about when she does */
    rolls(dt) {
        const r = this.r, left = STREET.stop - this.C.end - this.roll; let to = CO.go; if (this.there) to = left > 0 ? Math.min(this.go, Math.sqrt(2.4 * left) + 0.04) : 0; else if (r.w > 60) to = cl(left / Math.max(3, (this.C.van.w0 + 2 - r.w) / (r.speed * 0.86) + 2), 2.2, 3.7); const d = to - this.go; this.go += cl(d, -dt * (this.there ? 2.6 : 0.5), dt * 1.3); if (this.there && this.go < 0.05) this.go = 0; this.roll += this.go * dt;
    }
    /** Out of a car again: a small one, as far as it's easy */
    climb() { const r = this.r, q = r.spot(r.x, 0.3, 4.2, 2.4, 7.2); this.goes(q); r.leap(q ? q.vy : 5, true); }
    /** What stands in the street, and what's on the roofs */
    meets() {
        const r = this.r, S = r.w + this.roll, T = r.on; STREET.branch.forEach((b, i) => { if (S > b - 0.3 && !this.seen.has(i)) { this.seen.add(i); const hit = !T && r.own; this.on(hit ? "leaves" : "duck", i); if (hit) { this.head = "leaves"; this.headT = 0; } } });
        if (!T || !T.U || r.sitting || this.there) return; const [w0, wl] = STREET.wash; if (S > w0 && S < w0 + wl - 3) { if (this.head) { this.on("off", this.head); this.head = ""; } this.stay("wash", T); return; }
        if (T.kind !== "car" || this.seen.has(T)) return; const k = (r.w - T.w + T.hl) / (2 * T.hl), q = T.U.what; if (q === "roof" && k > 0.46 && k < 0.62) this.stay("roof", T, 0.62); else if (q === "open" && k > 0.27 && k < 0.6) this.stay("open", T, 0.12); else if (q === "hers" && k > 0.45 && k < 0.7) this.stay("hers", T);
    }
}
