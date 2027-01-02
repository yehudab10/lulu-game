// features/athome/linesim.js — 6.5, WHAT GOES ON OUT THERE (chapter 6, docs/next/home/yourturn.md): the hydrant that follows somebody, and the row of parked cars that's on the other side now. Numbers only: no picture, no sound; so it can be played by a thousand hands without a screen (node).
//     const C = new Corner(on)     on(what, x): "tk" (the bead on the table) · "card" (the strip on the table) · half a second later, out there: "hop" "spurt" "thump" "row" (the first is in the air) "land" (each of them, i) · "steps" "door" "bowl" "glad" · "honk" "sigh" "park" "out" "in" "brake" "tick"
//     C.flick(dir) · C.turn() · C.update(dt) · C.comes(): the car that honked turns up
//     C.man { x, z, h, y, look, sees, inside, bowl } · C.hyd { x, z, y, h, legs, tilt, sq } · C.row.side, C.row.at(i): each of the parked cars, C.row.card: the strip on the table, 0 … 1 · C.car { x, z, a, y, ... } · C.him { inside, x, z, h, lean, look, arm }
// THE HYDRANT goes where he goes. When he looks round it's a hydrant. It never does anything to him. · THE ROW hops over, one after the other, over whatever's in the road. · THE MAN IN THE CAR always wants the gap, wherever it is: nothing here is played off, he drives; so whoever turns the strip again and again makes him dance.
// The street's own meters (answers.js: DEEP): x to the right, z away from us is minus. Angles of the car: 0 looks to +x, PI/2 toward us.
export const HALF = 0.5, FAR = -1, NEAR = 1, PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = k => (k = cl(k), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), tau = (dt, r) => 1 - Math.exp(-dt * r);
/** the corner: the road (between its curbs), where the row stands on either side and where one drives then; the places along it, the gap's the middle one (right under the knot); the bakery's door, his own; how far away one's out of the picture (off: somebody on foot · far: a car) */
export const PLACE = { road: [-13.85, -10.35], row: { [FAR]: -13.10, [NEAR]: -11.10 }, lane: { [FAR]: -11.75, [NEAR]: -12.45 }, slots: [-6.6, -3.65, -0.7, 2.25, 5.2], bakery: 1.35, home: -3.95, walk: -14.75, wall: -16.5, out: 10.5, off: 7.4, far: 9.2 };
/** how fast: him on foot (a little faster every time he's looked round) · the car: along the road, in a turn; how tight it turns · the row: so long a hop takes, so much later the next one hops, how high (over the roof of whoever's in the way) */
export const PACE = { man: [1.15, 1.45, 1.85, 2.3], car: 3.4, turn: 2.6, round: 0.62, hop: 0.52, next: 0.075, high: 2.15 };
/** NO TWO PRESSES ALIKE. The row, every time in another order (so much later the next one hops): from the left, from the middle outward, from the right, from both ends to the middle. The hydrant: hops · turns a somersault · a hop with a spurt of water · hops, and once more by itself */
const ORDER = [i => i, i => Math.abs(i - 2) * 1.6, i => 4 - i, i => (2 - Math.abs(i - 2)) * 1.6], SOMERSAULT = 0.52;
/** how long he keeps the gap · how long he stands there once it's gone · how long he looks at what's beside his car: each of them longer than feels right, and nothing else moves then */
export const LONG = { keeps: 3.2, left: 2.6, looks: 3.4 };
const SLOT = 2.95, GAP = PLACE.slots[2], TURNS = 2.2;
export class Corner {
    constructor(on = () => {}) {
        this.on = on; this.t = 0; this.line = []; this.flicks = 0; this.turns = 0;
        this.man = { x: PLACE.bakery, z: PLACE.wall, h: 0, y: 0, v: 0, look: 0, sees: false, inside: true, bowl: false, st: "in", s: 0, calm: 0, jump: 9, ph: 0 };
        this.hyd = { x: PLACE.bakery + 1.25, z: PLACE.walk + 0.45, y: 0, h: 0, vy: 0, vx: 0, legs: 0, tilt: 0, sq: 0, spin: 0, ph: 0, on: false, v: 0, glad: 0, land: 9 };
        const me = this; this.row = { side: FAR, card: 0, to: FAR, k: PLACE.slots.map(() => 1), from: FAR, wait: 0, at(i) { const k = me.row.k[i], a = PLACE.row[me.row.from], b = PLACE.row[me.row.side], u = cl(k); return { x: PLACE.slots[i], z: mix(a, b, u), y: 4 * PACE.high * u * (1 - u), k: u, roll: (me.row.side - me.row.from) / 2 * u }; } };
        this.car = { x: PLACE.out + 3, z: PLACE.lane[FAR], a: PI, v: 0, y: 0, st: "away", s: 0, u: 0, tip: 0, blink: 0, spun: 0, slot: false, turn: 0, ph: 0 };
        this.him = { inside: true, x: 0, z: 0, h: 0, v: 0, lean: 0, look: 0, arm: 0, ph: 0, st: "", s: 0 }; this.took = 0;
    }
    later(f, s = HALF) { this.line.push([this.t + s, f]); }
    // ── the two things under her finger
    /** dir: which way it's flicked, -1 … 1 (0: just up) */
    flick(dir = 0) { this.flicks++; this.on("tk", dir); if (this.hush) this.hop_ = true; else this.later(() => this.hops(dir)); }
    /** the strip goes over like a card. Out there the row's on the other side half a second later, however fast one does it again */
    /** THE TWO BEST MOMENTS, once each whatever her hands do. The first time he stands in the gap himself the row waits until he's there, and until one's seen him standing in the empty road (so whoever drums on the strip doesn't drum it away); then it's had. And while he's looking at what's beside his car, it doesn't hop. What was asked for meanwhile happens afterwards */
    get waits() { const H = this.him; return !this.had && !H.inside && (H.st === "keeps" ? !H.got || H.s < 1.0 : H.st === "left"); }
    get hush() { const H = this.him; return !H.inside && (H.st === "looks" || H.st === "left" && !this.had); }
    /** it has to come to an end: he's in more of a hurry now, and so are the two who come along */
    hurries() { this.hurry = true; this.seen = false; if (this.car.st === "away") { this.car.called = true; this.car.s = Math.max(this.car.s, -0.2); }
        // (they'd be on their way for a while yet, or she's never flicked it at all: then they're simply out for a walk already, from wherever one sees them, or from the end of the street)
        const M = this.man, H = this.hyd; if (M.st === "strolls") return; if (M.inside || Math.abs(M.x) > 4.5) { M.x = -PLACE.off; M.z = PLACE.walk; H.x = M.x - 1.1; H.z = PLACE.walk + 0.12; H.y = H.vy = 0; } M.inside = M.bowl = false; M.look = 0; H.on = true; H.gone = false; this.friends = true; M.st = "strolls"; M.s = 0.1; M.rest = 0; M.goal = -2.9; }
    turn() { this.turns++; this.row.to = -this.row.to; const to = this.row.to; this.on("card", to); this.later(() => this.crosses(to)); }
    /** somebody else is looking out now: it stands at x, all by itself, and whoever it belongs to is a bit further on (the picture was somewhere else: nobody's seen it going there) */
    stands(x, man = -3.4) { const H = this.hyd, M = this.man; Object.assign(H, { x, y: 0, vy: 0, vx: 0, v: 0, on: true, z: PLACE.walk + 0.12, tilt: 0, legs: 0.55, h: 0, gone: false }); if (M.inside) return; M.x = x + man; if (M.st === "strolls") { M.goal = M.x; M.rest = 0; } else if (M.st !== "bowl" && M.st !== "brings") { M.st = "walk"; M.s = 0; } }
    comes() { if (this.car.st === "away" && !this.car.called) { this.car.called = true; this.enters(0.2); this.on("honk", 1); } }

    // ── the hydrant ──
    hops(dir) {
        const H = this.hyd, M = this.man, far = M.inside || M.st === "gone" ? 0 : cl((M.x - H.x) * 0.5, -1.1, 1.1); H.on = true; H.vy = H.y > 0.05 ? Math.min(2.6, Math.sqrt(26 * Math.max(0.02, 1.7 - H.y))) : 3.4; /* (it can be kept up in the air, but not sent up over the roofs) */ H.vx = dir ? dir * 1.5 : far; if (M.side && M.st === "strolls") H.vx = cl((GAP + 1.48 - H.x) * 1.6, -1.5, 1.5); /* (it's meant to stand beside the car now: whoever goes on flicking it would otherwise send it to him over and over, and nobody would ever look at it) */ if (Math.abs(H.x) > 3.6) H.vx = -Math.sign(H.x) * 2.6; /* (whoever flicks it out there where one doesn't see it gets it back) */ H.sq = -0.35; H.legs = Math.max(H.legs, 0.6); { const k = this.hopped = ((this.hopped ?? -1) + 1) % 4; if (k === 1) H.spin = (H.vx < 0 ? -1 : 1) * 2 * PI; H.more = k === 3; if (k === 2) this.on("spurt"); } this.on("hop"); if (M.st === "in") { M.st = "leaves"; M.s = 0; }
        // (he hears it: he jumps a little himself, and looks round. If he saw it, he hurries)
        else if (!M.inside && ["walk", "stops", "looks"].includes(M.st)) { if (M.st === "looks" && M.look > 0.6) { M.calm = Math.min(3, M.calm + 1); M.saw = true; } }
    }
    hydrant(dt) {
        const H = this.hyd, M = this.man; H.sq += (0 - H.sq) * tau(dt, 9); H.land += dt; H.glad = Math.max(0, H.glad - dt); if (H.spin) { const s = Math.sign(H.spin), r = Math.abs(H.spin) - 2 * PI / SOMERSAULT * dt; H.spin = r > 0 && (H.y > 0 || H.vy > 0) ? s * r : 0; }
        if (H.y > 0 || H.vy > 0) { H.vy -= 13 * dt; H.y += H.vy * dt; H.x += H.vx * dt; if (H.y <= 0) { H.y = 0; H.vy = H.vx = 0; H.sq = 0.45; H.land = 0; if (H.more) { H.more = false; H.vy = 2.3; } this.on("thump"); if (!M.inside && M.st !== "gone" && M.st !== "bowl" && M.st !== "strolls") { M.jump = 0; if (M.st === "walk" && Math.abs(M.x) < 4) { M.st = "stops"; M.s = 0; } } } H.tilt += (cl(H.vx * 0.12, -0.3, 0.3) - H.tilt) * tau(dt, 10); H.v = 0; return; }
        if (!H.on) { H.legs += (0 - H.legs) * tau(dt, 12); return; }
        // (whoever's looked at is a hydrant: no legs, quite straight, and it's always stood there)
        if (M.sees) { H.legs += (0 - H.legs) * tau(dt, 26); H.v = 0; H.tilt += (0 - H.tilt) * tau(dt, 26); return; }
        // where it wants to be: right behind him; at his door while he's inside; and beside him once they know each other
        let to = null, z = PLACE.walk + 0.12, top = 2.6; const way = Math.sin(M.h) >= 0 ? 1 : -1; if (M.st === "gone") { to = H.gone || H.x < -PLACE.off + 1.2 ? null : -PLACE.off; if (H.x < -PLACE.off + 1.4) H.gone = true; top = 1.9; } else if (M.inside && M.st !== "in" && M.st !== "leaves") { to = PLACE.home + 0.75; } else if (!M.inside && M.st !== "bowl") { const d = M.st === "strolls" ? 1.05 : 1.35; to = M.x - way * d; top = M.st === "strolls" ? 1.7 : 2.6; if (M.st === "leaves") to = null; } else if (M.st === "bowl") { to = PLACE.home + 0.62; }
        let v = 0; if (to != null) { const d = to - H.x; if (Math.abs(d) > 0.10) { v = cl(d * 2.2, -top, top); if (Math.abs(v) < 0.35) v = 0.35 * Math.sign(d); } } H.v += (v - H.v) * tau(dt, 9); const was = H.x; H.x += H.v * dt; if (to != null && (to - was) * (to - H.x) < 0) { H.x = to; H.v = 0; } H.z += (z - H.z) * tau(dt, 3);
        const goes = Math.abs(H.v) > 0.12; if (goes) { const p = H.ph; H.ph += Math.abs(H.v) * dt * 5.2; if (Math.floor(H.ph / PI) !== Math.floor(p / PI)) this.on("patter"); } H.legs += ((goes ? 1 : 0.55) - H.legs) * tau(dt, 14); H.tilt += ((goes ? Math.sign(H.v) * 0.14 : 0) - H.tilt) * tau(dt, 10); H.h += ((goes ? Math.sign(H.v) : 0) - H.h) * tau(dt, 8);
        if (H.glad > 0 && H.y <= 0) { H.glad -= 0; if (Math.floor(H.glad * 2.2) !== Math.floor((H.glad + dt) * 2.2)) { H.vy = 2.1; H.sq = -0.2; } }
    }

    // ── the man with the bag ──
    walker(dt) {
        const M = this.man, H = this.hyd; M.s += dt; M.jump += dt; M.sees = false; let to = null, v = 0; const go = (x, z, top) => { const dx = x - M.x, dz = z - M.z, d = Math.hypot(dx, dz), s = Math.min(d, top * dt); if (d > 1e-3) { M.x += dx / d * s; M.z += dz / d * s; to = Math.atan2(dx, dz); } v = top; return d - s < 0.02; }, next = st => { M.st = st; M.s = 0; }, turn = (a, r = 9) => { M.h += wrap(a - M.h) * tau(dt, r); }, LEFT = -PI / 2;
        if (M.st === "leaves") { if (M.s > 0.35) { if (M.inside) { M.inside = false; this.on("door"); } if (go(PLACE.bakery, PLACE.walk, 1.5)) next("walk"); } }
        else if (M.st === "walk") {
            // (every few steps he hears something. The first time he only stops)
            go(-PLACE.off, PLACE.walk, PACE.man[M.calm]); if (M.round && M.x < PLACE.home + 0.06) { M.x = PLACE.home; next("door"); } else if (!M.round && M.x < -PLACE.off + 0.6) { next("gone"); H.gone = false; } else if (M.s > (M.calm ? 2.0 : 1.6) && Math.abs(M.x) < 4 && Math.abs(H.x - M.x) < 3 && !(M.round && M.x < PLACE.home + 1.5)) next("stops");
        } else if (M.st === "stops") { if (M.s > (M.calm ? 0.16 : 0.42)) next("looks"); }
        else if (M.st === "looks") { M.look = ease(M.s / 0.20); M.sees = M.look > 0.35; if (M.s > (M.saw ? 0.55 : 1.05 + 0.25 * (M.calm === 0))) { M.look = 0; M.calm = Math.min(3, M.calm + 1); M.saw = false; next("walk"); } }
        // round the block, and by the time he's back at his own door it's a short way
        else if (M.st === "gone") { M.x = -PLACE.off; if (M.s > 0.9) { M.x = PLACE.off; H.x = PLACE.off + 1.7; H.gone = false; M.round = true; next("walk"); M.s = 0.8; } }
        else if (M.st === "door") { turn(PI, 14); if (M.s > 0.22 && go(PLACE.home, PLACE.wall, 2.2)) { M.inside = true; this.on("door"); next("home"); } }
        else if (M.st === "home") { if (M.s > 3.0) { M.inside = false; M.bowl = true; this.on("door"); next("brings"); } }
        else if (M.st === "brings") { if (go(PLACE.home - 0.15, PLACE.walk - 0.25, 0.9)) { next("bowl"); this.on("bowl"); H.glad = 3.2; } }
        else if (M.st === "bowl") { turn(PI / 2); if (M.s > 3.6) { M.bowl = false; this.friends = true; next("strolls"); M.goal = 2.7; } }
        // and that's how it stays: they go for a walk
        else if (M.st === "strolls") { if (this.car.st === "out" && this.done && this.row.side === FAR && !this.seen) { M.goal = GAP + 1.48 + 1.05; M.rest = 0; this.seen = true; } if (this.car.st === "away") this.seen = false; const stays = this.hurry && this.car.st === "out" && this.done && this.row.side === FAR; if (!stays) M.side = 0; else { M.side = M.side || (M.x > GAP + 1.48 ? -1 : 1); M.goal = GAP + 1.48 + 1.05 * M.side; } /* (and there they stay until he has looked: the hydrant right beside the car, whichever side they've come from) */ const g = M.goal; if (Math.abs(g - M.x) > 0.05 && M.s > 0) go(g, PLACE.walk, this.hurry && this.seen ? 1.75 : 0.95); else if (!M.rest) { M.rest = M.s; } else if (M.s - M.rest > 2.4 && !stays) { M.rest = 0; M.goal = g > 1.5 ? -2.9 : 2.7; } }
        if (to != null) turn(to); else if (M.st === "strolls") turn(this.watches ? 0 : 0.2, 5); void LEFT; M.v += (v - M.v) * tau(dt, 12); if (v) { const p = M.ph; M.ph += v * dt * 3.4; if (Math.floor(M.ph / PI) !== Math.floor(p / PI) && !M.inside) this.on("steps"); }
        M.y = M.jump < 0.3 ? 0.34 * Math.sin(M.jump / 0.3 * PI) : 0;
    }

    // ── the row ──
    crosses(to) {
        const R = this.row; if (this.waits) { this.wish = true; return; } if (to === R.side) return; R.side = to; R.k = R.k.map((k, i) => (k < 1 ? 1 - k : 0) - 0); R.wait = 0; R.go = PLACE.slots.map((_, i) => ORDER[this.took % 4](i) * PACE.next); R.from = -to; this.on("row"); const C = this.car; this.took++;
        this.stare = 0; if (C.st === "drive") { C.st = "sees"; C.s = 0; } else if (C.st === "beside" || C.st === "back" || C.st === "parked") { this.on("brake"); C.st = "stare"; C.s = 0; C.was = C.st; }
        C.blink = 0; const now = this.t; this.fast = (this.fast || []).filter(t => now - t < 4.2); this.fast.push(now);
    }
    rows(dt) { const R = this.row; if (!R.go) return; let all = true; R.k = R.k.map((k, i) => { if (k >= 1) return 1; all = false; if ((R.go[i] -= dt) > 0) return k; const n = Math.min(1, k + dt / PACE.hop); if (n >= 1) this.on("land", i); return n; }); if (all) R.go = null; }

    // ── the car that honked ──
    enters(s = 1.4) { const C = this.car; C.st = "away"; C.s = -s; }
    /** where he has to stand before he can back in, with the row on this side */
    get mark() { const s = this.row.side; return { dir: s, x: GAP + s * SLOT, z: PLACE.lane[s], a: s > 0 ? 0 : PI }; }
    /** the way into the gap, 0 … 1, backwards: [x, z, angle] */
    way(u) { const m = this.mark, s = this.row.side, f = v => { const k = ease(cl((v - 0.12) / 0.76)); return [mix(m.x, GAP, ease(v) * 0.55 + v * 0.45), mix(m.z, PLACE.row[s], k)]; }, [x, z] = f(u), [x0, z0] = f(Math.max(0, u - 0.03)), [x1, z1] = f(Math.min(1, u + 0.03)), a = Math.atan2(-(z1 - z0), -(x1 - x0)); return [x, z, a]; }
    drives(dt) {
        const C = this.car, H = this.him, m = this.mark; C.s += dt; C.ph += dt; C.y += (0 - C.y) * tau(dt, 14); C.tip += (0 - C.tip) * tau(dt, 8); let lean = 0, look = 0, arm = 0; const put = q => { C.x = q[0]; C.z = q[1]; C.a = q[2]; };
        const toGap = () => wrap(Math.atan2(PLACE.row[this.row.side] - C.z, GAP - C.x || 1e-3) - C.a), next = st => { C.st = st; C.s = 0; };
        if (C.st === "away") { if (!C.called) return; if (C.s >= 0) { C.x = -m.dir * PLACE.far; C.fresh = true; C.z = m.z; C.a = m.a; C.v = PACE.car; C.spun = 0; next("drive"); } }
        else if (C.st === "drive" || C.st === "sees") {
            // he drives: toward a point on the lane, a little ahead of him in the direction one drives there now
            // (whoever's only just arriving comes in first, on the lane he's on, and briskly: whoever turns the strip again and again would otherwise send him round out there, where nobody sees it)
            if (Math.abs(C.x) < PLACE.slots[3] + 1.0) C.fresh = false; else if (Math.abs(C.x) > 4.1 && C.called && (this.fast || []).filter(t => this.t - t < 4.2).length > 1) C.fresh = true; /* (and while the strip's going over and over he doesn't leave: he'd miss it, and so would she) */ const out = C.fresh, way = out ? -Math.sign(C.x) : m.dir, ahead = out ? 9 : (m.x - C.x) * m.dir, ok = Math.abs(wrap(C.a - (way > 0 ? 0 : PI))); const top = PACE.car * (this.hurry ? 1.35 : 1); let want = out ? PACE.car * 1.7 : top; if (C.st === "sees") { want = 0.5; look = toGap(); lean = 0.5; if (C.s > 0.28) { C.seen = (C.seen || 0) + 1; if (!this.had && !this.hurry && C.seen > 3 && Math.abs(C.x) < 3.4) { C.v = 0; next("left"); Object.assign(H, { inside: false, x: C.x, z: C.z + 0.85, h: 0, st: "keeps", s: 0, got: false, took0: this.took }); this.on("out"); return; } next("drive"); } }
            if (ahead > -0.15 || ok > 0.6) want = Math.min(want, Math.sqrt(2 * 4.2 * Math.max(0, ahead + 0.02)) + (ok > 0.5 ? PACE.turn : 0.25)); if (ok > 0.4) want = Math.min(want, PACE.turn); C.v += (want - C.v) * tau(dt, 7);
            const cx = C.x + way * 1.5, a = Math.atan2(PLACE.lane[way] - C.z, cx - C.x); let d = wrap(a - C.a); if (Math.abs(d) > 1.2 && d < 0) d += 2 * PI;          // (always round the same way: that's the side where the row isn't, from whichever lane; and whoever turns the strip fast makes him waltz)
            const r = C.v / PACE.round, turn = cl(d * 5, -r, r); C.a = wrap(C.a + turn * dt); C.turn += (turn - C.turn) * tau(dt, 8); C.spun += Math.abs(turn) * dt; if (Math.abs(turn) < 0.5) C.spun = Math.max(0, C.spun - dt * 1.2); C.x += Math.cos(C.a) * C.v * dt; C.z = cl(C.z + Math.sin(C.a) * C.v * dt, PLACE.road[0] - 0.25, PLACE.road[1] + 0.25); C.blink = way; if (Math.abs(ahead) < 5) look = look || toGap() * 0.7;
            // (three times round without getting anywhere, and the world goes on turning a little longer than he does)
            if (C.spun > TURNS * 2 * PI && this.fast && this.fast.length > 3) { C.spun = 0; next("dizzy"); this.on("sigh"); }
            else if (!out && Math.abs(ahead) < 0.14 && ok < 0.22 && Math.abs(C.z - m.z) < 0.16) { C.v = 0; next("beside"); this.on("brake"); C.from = [C.x, C.z, C.a]; }
            else if (Math.abs(C.x) > PLACE.far + 0.3) { this.enters(0.8); }
        } else if (C.st === "beside") { const k = ease(C.s / 0.25), q = this.way(0); put([mix(C.from[0], q[0], k), mix(C.from[1], q[1], k), C.from[2] + wrap(q[2] - C.from[2]) * k]); look = toGap(); lean = 0.25; C.blink = m.dir; if (C.s > 0.55) { next("back"); C.u = 0; } }
        else if (C.st === "back") { C.u = Math.min(1, C.u + dt / (2.1 + 0.6 * (C.u > 0.7))); put(this.way(C.u)); look = wrap(PI - 0.4 * m.dir); lean = 0.45; C.blink = m.dir; if (Math.floor(C.u * 5) !== Math.floor((C.u - dt / 2.4) * 5)) this.on("tick"); if (C.u >= 1) { next("parked"); this.on("park"); C.blink = 0; C.tip = 0.03; } }
        // he's in. He looks at it from inside for a while; then he gets out, and from now on the car's one of the row
        else if (C.st === "parked") { lean = C.s > 0.4 && C.s < 1.1 ? 0.6 : 0; look = C.s < 1.1 ? 0.6 * Math.sin(C.s * 5) : 0; if (C.s > 1.3) { C.slot = true; next("out"); Object.assign(H, { inside: false, x: GAP + 0.15, z: PLACE.lane[this.row.side] - 0.05 * this.row.side, h: 0, st: "glad", s: 0, side: this.row.side, s0: null }); this.on("out"); } }
        // the street beside him is empty. He looks one way, the other way, and then across
        else if (C.st === "stare") { C.v = 0; const u = C.s; lean = ease((u - 0.25) / 0.3); look = u < 0.35 ? toGap() * 0 : u < 0.75 ? -1.2 : u < 1.15 ? 1.2 : toGap(); arm = u > 1.15 ? 1 : 0; if (u > 1.0 && !C.said) { C.said = true; this.on("honk", 0); C.y = 0.10; } if (u > 1.55) { C.said = false; C.stared = (C.stared || 0) + 1; if (!this.had && !this.hurry || C.stared > 3 && this.fast && this.fast.length > 1) { C.stared = 0; next("left"); Object.assign(H, { inside: false, x: C.x, z: C.z + 0.85, h: 0, st: "keeps", s: 0, got: false, took0: this.took }); this.on("out"); } else next("drive"); } }
        else if (C.st === "dizzy") { C.v = 0; C.tip = 0.10 * Math.sin(C.s * 7) * cl(1 - C.s / 1.6); lean = 0.5; look = C.s * 6; if (C.s > 1.5) { next("left"); Object.assign(H, { inside: false, x: C.x, z: C.z + 0.85, h: 0, st: "keeps", s: 0, got: false, took0: this.took }); this.on("out"); } }
        else if (C.st === "out") { const q = this.row.at(2), s = this.row.side; C.x = GAP; C.z = q.z; C.y = q.y; C.a = s > 0 ? (C.slotA ?? (C.slotA = 0)) : (C.slotA ?? (C.slotA = PI)); }
        H.lean += (lean - H.lean) * tau(dt, 12); H.look += wrap(look - H.look) * tau(dt, 13); H.arm += (arm - H.arm) * tau(dt, 14); if (C.st !== "out") C.slotA = undefined;
        if (!H.inside) this.afoot(dt);
    }
    /** he's got out: to be pleased with it · or to stand in the gap himself, so that it doesn't get away (one does that here) */
    afoot(dt) {
        const H = this.him, C = this.car, R = this.row, s = R.side; H.s += dt; let v = 0; const go = (x, z, top) => { const dx = x - H.x, dz = z - H.z, d = Math.hypot(dx, dz), q = Math.min(d, top * dt); if (d > 1e-3) { H.x += dx / d * q; H.z += dz / d * q; if (d > 0.05) H.h += wrap(Math.atan2(dx, dz) - H.h) * tau(dt, 10); } v = d > 0.05 ? top : 0; return d - q < 0.03; }, face = a => { H.h += wrap(a - H.h) * tau(dt, 9); }, getsIn = () => { H.inside = true; H.st = ""; this.on("in"); }, side = PLACE.lane[s] - 0.05 * s;
        if (H.st === "glad") {
            // (the row's gone over: his car's in it. He's still got the key in his hand)
            const there = R.k[2] >= 1; H.duck = R.k[2] < 1 ? 1 : 0; if (H.side !== s) { H.side = s; H.s0 = H.s; } if (H.s0 != null) { face(s > 0 ? 0 : PI); this.done = false; if (H.s - H.s0 > 0.5 && there && go(GAP + 0.15, side, 1.2)) { H.s0 = null; H.chased = (H.chased || 0) + 1; H.s = 0; if (H.chased >= 3) { getsIn(); C.st = "rides"; C.s = 0; } } }
            else { face(s > 0 ? 0.25 : PI - 0.25); this.done = H.s > 1.2; const Y = this.hyd; if (this.friends && H.s > 1.4) this.watches = true;
                // THE LAST THING: somebody comes along for a walk, stops to have a look at how nicely he's parked; and beside him stops what's with him
                if (!this.notyet && H.s > 1.6 && s < 0 && Y.on && Math.abs(Y.x - C.x) < 1.8 && Math.abs(Y.v) < 0.1 && this.man.st === "strolls" && this.man.rest) { H.st = "looks"; H.s = 0; } }
        } else if (H.st === "looks") { face(PI * 0.66); /* (at it, once, long) */ this.calm = H.s > 0.4; if (H.s > LONG.looks) { getsIn(); this.on("sigh"); C.slot = false; C.st = "leaves"; C.s = 0; this.jokes = (this.jokes || 0) + 1; } }
        else if (H.st === "keeps") {
            // in the gap, with his arms crossed: it's his. The gap goes; and he's left standing in the road, for quite a while (and nothing else moves then)
            const q = R.at(2); if (this.had && this.took - H.took0 > 4 && R.k[2] >= 1) { H.st = "back"; /* (over his head and back again, and again: he gives in. For now) */ } else if (!H.got) { if (go(GAP, q.z, 2.2) && R.k[2] >= 1) { H.got = true; H.s = 0; H.side = s; } } else { face(0); if (H.side !== s) { H.st = "left"; H.s = 0; H.k = 0; } else { this.calm = H.s > 0.5; if (H.s > (this.had || this.hurry ? LONG.keeps : 6)) H.st = "back"; /* (nobody's taken it away from him: then he goes and gets his car) */ } }
        } else if (H.st === "left") { // (it's come back to him before he's understood that it was gone)
            if (R.k[2] < 1) H.s = 0; else if (this.had && this.took - H.took0 > 4) { H.st = "back"; H.fall = 0; } else if (H.side === s) { H.st = "keeps"; H.s = 0; } else { this.calm = true; H.fall = ease((H.s - LONG.left * 0.5) / 0.5); /* (then his arms come down) */ if (H.s > LONG.left) { this.had = true; H.st = "back"; H.fall = 0; } }
        } else if (H.st === "back") { H.got = false; H.y = 0; if (go(C.x, C.z + 0.85, 2.6)) { getsIn(); C.st = "drive"; C.s = 0; } }
        H.v = v; if (v) H.ph += v * dt * 3.4;
    }
    /** sitting in it, looking straight ahead, going wherever the row goes · and out of the gap, because of who's standing there now */
    sits(dt) {
        const C = this.car, H = this.him; if (C.st === "rides") { const q = this.row.at(2); C.x = GAP; C.z = q.z; C.y = q.y; H.look += (0 - H.look) * tau(dt, 8); H.lean += (0 - H.lean) * tau(dt, 8); if (q.k < 1) C.s = 0; else C.s += dt; H.arm += ((q.k < 1 ? 1 : 0) - H.arm) * tau(dt, 12); if (C.s > (this.hurry ? 1.2 : 5)) { C.st = "parked"; C.s = 0; H.chased = 0; } }
        if (C.st === "leaves") { C.s += dt; const m = this.mark; C.u = Math.max(0, 1 - Math.max(0, C.s - 0.5) / 1.5); const q = this.way(C.u); C.x = q[0]; C.z = q[1]; C.a = q[2]; C.blink = -m.dir; if (C.u <= 0) { C.v = 1.5; C.st = "goes"; this.watches = false; } }
        if (C.st === "goes") { const m = this.mark; C.v += (PACE.car - C.v) * tau(dt, 2); C.blink = 0; C.x += Math.cos(C.a) * C.v * dt; C.a += wrap((Math.cos(C.a) > 0 ? 0 : PI) - C.a) * tau(dt, 4); void m; if (Math.abs(C.x) > PLACE.far + 0.3) this.enters(1.2); }
    }
    update(dt) {
        dt = Math.min(dt, 0.05); this.t += dt; const due = this.line.filter(l => l[0] <= this.t); if (due.length) { this.line = this.line.filter(l => l[0] > this.t); due.forEach(l => l[1]()); }
        if (this.wish && !this.waits) { this.wish = false; this.row.to = -this.row.side; this.crosses(this.row.to); } if (this.hop_ && !this.hush) { this.hop_ = false; this.hops(0); }
        const R = this.row; R.card += cl(R.to - R.card, -dt / 0.09, dt / 0.09); const calm = this.calm && this.hyd.y <= 0 && this.hyd.vy <= 0; this.calm = false; if (calm) { this.man.v *= Math.exp(-dt * 14); this.hyd.v *= Math.exp(-dt * 14); this.hyd.legs += (0.55 - this.hyd.legs) * tau(dt, 14); } else { this.walker(dt); this.hydrant(dt); } this.still = calm; this.rows(dt); this.drives(dt); this.sits(dt); return this;
    }
}
