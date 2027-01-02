// features/athome/dinnercopy.js — 3.6 THE DINNER, the part without a picture: what Lulu does, and when each of two hundred people does it, too (dinner.js shows it; scripts/tests3d/homedinner.js plays it a few hundred times without a picture).
//     const C = new Copy({ seed, cross: 2 })      C.tap(id)  C.drag(x, y)  C.let()  C.tick(dt)      C.happened: what's to be heard and seen, in a row (whoever reads it empties it)
//     id: "napkin" | "fork" | "roll" | "spoon" | "shoe" · "lulu" (her nose) · "chair" (up, down) · "cloth" (under the table) · "" (beside everything: with the baton in her hand that's a beat)
//     C.now: a LOOK = { nap: 0 | 1 on her head | 2 before her face, nose: the spoon on it, does: what her hands do, at: "sit" | "chair" | "under" | "stand" | "rise" }
// THE DELAY   Nobody copies anybody but her: C.seen(p, t) is the look she had when what somebody at that distance sees now left her. p = { d: 0 (she) … 1 (the far wall), r, j: numbers of their own, first: seconds, the first time }.
//             The same with where she leans (C.lean(p, t)): pull her about, and it goes through the room like through water.
export const THINGS = ["napkin", "fork", "roll", "spoon", "shoe"];
/** one thing after the other, and then it's back on the table. In her hands (HAND) or on her */
export const USES = { napkin: ["head", "mask"], fork: ["comb", "baton"], roll: ["phone", "toss"], spoon: ["nose"], shoe: ["listens", "hat"] };
const HAND = { comb: 1, baton: 1, phone: 1, toss: 1, held: 1, listens: 1, hat: 1 };
/** two at once: something new. (fork and spoon isn't one: from a few tables away it can't be told from eating, nor can a fork behind an ear. Then the first one goes back) */
export const PAIRS = { "fork+roll": "dance", "fork+shoe": "violin", "roll+spoon": "egg", "roll+shoe": "calls", "shoe+spoon": "cobbler" };
const pair = (a, b) => [a, b].sort().join("+");
/** THE NUMBERS, in seconds. cross: how long it takes to the far wall. That's the joke. · bait, anyway: when something falls off the table, in a quiet moment, and without one · after: so long she may go on when everybody's back up and the gentleman has had his look, and only as long as there's something new (stale); all: and then it's late, whatever a hand does · hers: the same three once somebody has touched anything: whoever plays is never here longer than whoever only watches */
export const N = { cross: 2.0, lady: 0.95, gent: 1.75, rest: 2.5, first: 3.0, late: 1.1, alone: 1.9, heads: 3.4, empty: 6, by: 9, bait: 44, anyway: 6, baited: 7, waves: 3, knows: 20, after: 20, stale: 5, all: 98, hers: { bait: 30, anyway: 4, all: 79 } };
const REST = { nap: 0, nose: false, does: "", at: "sit" }, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), HZ = 60, LONG = 1024;
/** What she does by herself when nobody does anything */
const SELF = ["nose", "nose", "napkin", "spoon", "chair", "chair", "roll", "roll", "shoe", "fork"];

export class Copy {
    constructor({ seed = 7, cross = N.cross } = {}) {
        let s = seed * 48271 % 2147483647 || 1; this.rnd = () => (s = s * 16807 % 2147483647) / 2147483647; this.cross = cross; this.t = 0; this.now = REST; this.log = [{ t: -99, look: REST, how: "wave" }]; this.happened = []; this.hands = []; this.idle = 0; this.phase = "play"; this.pt = 0; this.tried = new Set(); this.self = 0; this.n = 0; this.beats = []; this.pace = 0.5; this.gusts = []; this.X = new Float32Array(LONG); this.Y = new Float32Array(LONG); this.wrote = 0;
        this.x = this.y = this.vx = this.vy = 0; this.pull = null; this.stuck = null; this.unders = 0; this.gone = ""; this.copied = ""; this.one = 0; this.done = false; this.sways = 0; this.met = false; this.waves = []; this.auto = true; this.byHer = false; this.fresh = 0; this.kinds = 0;
    }
    says(is, o = {}) { this.happened.push({ is, t: this.t, ...o }); }
    phase_(p) { this.phase = p; this.pt = 0; this.says("phase", { phase: p }); }
    /** she does this now, and from here it goes through the room. how: "wave" | "first" | "up" (slowly, from under the tables) | "back" (from the far wall to her) */
    look(change, how = "wave", secs = 0) {
        const was = this.now, l = { ...was, ...change }; if (how === "wave" && !this.n) how = "first"; this.n++; const e = { t: this.t, look: l, how }; this.log.push(e); if (how === "first") this.slow = e; if (this.log.length > 60) this.log.splice(1, 1); this.now = l; this.one = secs; this.at1 = this.t; if (how === "wave" || how === "first") { const W = this.waves, a = this.gets(e, { d: 1, j: 1 }); if (!W.length || a - W[W.length - 1] >= this.cross) W.push(a); } this.says("look", { look: l, was, how }); return l;
    }
    // ── what somebody else sees ──
    after(e, p) { const W = this.cross, late = p.late ? N.late : 0; if (p.d <= 0) return 0; return e.how === "first" ? (p.first || N.rest + N.first * p.d + p.j * 0.4) + late : e.how === "up" ? (e.quick ? 0.4 + 1.5 * p.r : N.alone + N.heads * (0.25 * p.d + 0.75 * p.r)) + late : e.how === "back" ? W * (1 - p.d) + p.j * 0.1 : W * p.d + p.j * 0.16 + late; }
    /** when it gets to them. The first one goes slowly, and nothing overtakes it */
    gets(e, p) { const a = e.t + this.after(e, p), f = this.slow; return f && e !== f && e.how === "wave" && p.d > 0 ? Math.max(a, f.t + this.after(f, p) + Math.min(1.6, e.t - f.t)) : a; }
    /** → { look, t: how long ago it reached them, was: the one before it, e } */
    seen(p, t = this.t) { const L = this.log; for (let i = L.length - 1; i >= 0; i--) { const k = t - this.gets(L[i], p); if (k >= 0) return { look: L[i].look, t: k, was: i ? L[i - 1].look : REST, e: L[i] }; } return { look: REST, t: 99, was: REST, e: L[0] }; }
    /** where she leaned then → [to the side −1 … 1, up −1 … 1] */
    lean(p, t = this.t) { const i = Math.floor((t - this.cross * p.d - p.j * 0.06) * HZ); if (i < 0 || i < this.wrote - LONG + 2) return [0, 0]; const k = Math.min(i, this.wrote - 1) & (LONG - 1); return [this.X[k], this.Y[k]]; }
    /** the last beat that reached them → [seconds ago (9: long), its number] */
    beat(p, t = this.t) { const B = this.beats, q = t - this.cross * p.d; for (let i = B.length - 1; i >= 0; i--) if (B[i][0] <= q) return [q - B[i][0], B[i][1]]; return [9, 0]; }
    /** the gust that comes back from the far wall → seconds since it went over them, or −1 */
    gust(p, t = this.t) { for (const g of this.gusts) { const k = t - g - this.cross * (1 - p.d); if (k >= 0 && k < 1.2) return k; } return -1; }

    // ── her hands ──
    does() { const H = this.hands; if (!H.length) return ""; if (H.length === 1) return H[0][1]; return PAIRS[pair(H[0][0], H[1][0])]; }
    use(id) { const h = this.hands.find(q => q[0] === id), w = this.now; return h ? h[1] : id === "spoon" && w.nose ? "nose" : id === "napkin" && w.nap ? USES.napkin[w.nap - 1] : ""; }
    thing(id) {
        if (id === this.gone) return; const H = this.hands = this.hands.filter(q => q[0] === id || PAIRS[pair(q[0], id)]), U = USES[id], was = this.use(id), other = H.some(q => q[0] !== id), mine = H.some(q => q[0] === id); this.sways = 0;
        if (id === "napkin") { const n = (this.now.nap + 1) % 3; if (!n) { this.look({ nap: 0, does: this.does() }); return void this.sneeze(); } this.tried.add(U[n - 1]); return void this.look({ nap: n, does: this.does() }); }
        let next = U[U.indexOf(was) + 1] || ""; if (other) next = mine ? "" : U.find(u => HAND[u]) || "held";          // (something's in the other hand: then it's the two of them, and after that this one goes back)
        const ch = {}; if (id === "spoon") ch.nose = next === "nose"; this.hands = H.filter(q => q[0] !== id); if (HAND[next]) { this.hands.push([id, next]); if (this.hands.length > 2) this.hands.shift(); } if (this.hands.length === 1 && this.hands[0][1] === "held") this.hands = []; ch.does = this.does(); this.look(ch); if (ch.does === "baton") { this.beatAt = this.t + 0.7; this.pace = 0.5; } this.tried.add(ch.does || next);
    }
    sneeze() { this.tried.add("sneeze"); this.look({ does: "sneeze" }, "wave", 1.5); this.back = this.t + 0.75 + this.cross + 0.3; }
    empties(k = {}) { this.hands = []; this.sways = 0; return { does: "", nose: false, ...k }; }
    // ── the hand ──
    get plays() { return this.phase === "play" || this.phase === "bait"; }
    tap(id) {
        const P = this.phase; this.idle = 0; this.touched = true; this.auto = false; if (P === "gent") { if (this.pt > 0.8) this.looksAt(); else this.asks = true; return; } if (P === "empty") { if (this.pt > N.empty) this.comesUp(); else this.says("bump"); return; } if (P === "down") return this.says("bump"); if (!this.plays) return; if (this.now.at === "under") return this.surfaces();
        if (THINGS.includes(id)) return this.thing(id); if (id === "cloth") return this.under(); if (id === "chair") return this.climbs(); if (this.now.does === "baton") return this.strike(); if (id === "lulu") this.nose();
    }
    climbs() { this.tried.add("chair"); this.sways = 0; this.look({ at: this.now.at === "chair" ? "sit" : "chair", does: this.does() }); }
    nose() { this.nth = (this.nth || 0) + 1; if (this.nth % 3 === 0) return this.sneeze(); this.tried.add("nose"); this.look({ does: this.nth % 3 === 1 ? "noseR" : "noseL" }, "wave", 1.7); }
    strike(self = false) { if (!self) { const d = this.t - (this.struck || -9); if (d < 1.4) this.pace = cl(this.pace * 0.4 + d * 0.6, 0.13, 1.1); this.struck = this.t; this.byHand = (this.byHand || 0) + 1; } this.beatAt = this.t + this.pace; this.nb = (this.nb || 0) + 1; this.beats.push([this.t, this.nb]); if (this.beats.length > 80) this.beats.shift(); this.says("beat", { n: this.nb, self }); }
    /** the finger pulls her: x, y (up is +) from where it came down, 1: a hand's breadth */
    drag(x, y) {
        this.idle = 0; this.touched = true; this.auto = false; this.sways = 0; if (!this.pull) this.pull = { x: 0, y: 0 }; if (this.stuck) { if (y * this.stuck > 0.45) y = 0; else this.stuck = 0; } this.pull.x = cl(x, -1, 1); this.pull.y = cl(y, -1, 1); if (this.phase === "empty") { if (y > 0.8) this.tap("cloth"); return; } if (!this.plays) return; if (this.now.at === "under") { if (y > 0.5) { this.surfaces(); this.stuck = 1; } return; }
        if (y > 0.92 && this.now.at === "sit") { this.climbs(); this.stuck = 1; } else if (y < -0.92) { if (this.now.at === "chair") this.climbs(); else this.under(); this.stuck = -1; }          // (one pull, one step: the next one only after she's been let go)
    }
    let() { this.pull = null; this.stuck = 0; }

    // ── under the table, and what follows ──
    /** she has seen it happen: so many waves, one she could tell from the other, have got to the far wall, or enough time has gone by */
    get knows() { return this.t > N.knows || this.waves.filter(a => a <= this.t).length >= N.waves; }
    under() { if (!this.unders && !this.knows) { this.tried.add("lift"); this.look({ does: "lift", at: "sit" }, "wave", 1.6); return; } /* (nobody knows yet that everybody copies her: she lifts the cloth, everybody lifts theirs, and it falls back) */ this.unders++; this.gone = ""; this.tried.add("under"); this.look(this.empties({ at: "under" })); this.dive = this.t; if (this.unders === 1) this.phase_("down"); }
    /** …after the first time: down and straight up again is one dip that runs through the room; whoever stays down has an empty room again */
    surfaces() { this.idle = 0; if (this.t - this.dive < this.cross + 0.6) return void this.look({ at: "sit" }); this.look({ at: "sit" }, "up"); this.log[this.log.length - 1].quick = true; this.says("up", { first: false }); }
    comesUp() { this.look({ at: "stand" }, "up"); this.says("up", { first: true }); this.phase_("alone"); }
    looksAt() { this.asks = false; this.look({ does: "stare" }); this.phase_("stare"); }
    tick(dt) {
        const t = this.t += dt, P = this.phase, tx = this.pull ? this.pull.x : 0, ty = this.pull ? this.pull.y : 0, up = this.now.at === "chair"; this.pt += dt; if (!this.pull) this.idle += dt;
        for (const [k, v, to] of [["x", "vx", tx], ["y", "vy", ty]]) { this[v] += ((to - this[k]) * (this.pull ? 190 : 90) - this[v] * (this.pull ? 20 : 7)) * dt; this[k] += this[v] * dt; }          // (let go, she swings back and past it)
        const own = this.sways ? 0.8 * Math.sin((t - this.sways) * 2.4) * cl((t - this.sways) / 2) : up && !this.pull ? 0.16 * Math.sin(t * 2.1) : 0; for (const to = Math.floor(t * HZ); this.wrote <= to; this.wrote++) { this.X[this.wrote & (LONG - 1)] = this.x + own; this.Y[this.wrote & (LONG - 1)] = this.y; }
        if (this.one && t - this.at1 > this.one) { this.one = 0; if (this.plays) this.look({ does: this.does() }); }
        if (this.back && t > this.back) { this.back = 0; if (this.plays) { this.gusts.push(t); if (this.gusts.length > 4) this.gusts.shift(); this.says("gust"); if (this.now.nap) { const l = { ...this.now, nap: 0 }; this.log.push({ t, look: l, how: "back" }); this.now = l; } } }
        if (this.now.does === "baton" && t > this.beatAt && this.plays) this.strike(true);
        const yawns = () => { this.look(this.empties({ does: "yawn", at: "sit" }), "wave", 3.2); this.phase_("yawn"); };
        const Q = this.touched ? N.hers : N, late = t > Q.all || this.pt > N.after && t - this.fresh > N.stale; if (this.plays && this.now.at === "under") { if (this.met && late) yawns(); else if (this.idle > 4.5) this.surfaces(); }
        else if (this.plays) {
            if (P === "play" && !this.unders && (this.now.at === "sit" && !this.one && t > Q.bait || t > Q.bait + Q.anyway)) /* (a quiet moment for it; and whoever never leaves one gets it anyway) */ { const id = this.gone = this.use("roll") ? "spoon" : "roll"; this.hands = this.hands.filter(q => q[0] !== id); this.look({ does: this.does(), at: "sit", ...(id === "spoon" ? { nose: false } : {}) }); this.says("falls", { id }); this.phase_("bait"); }
            else if (P === "bait" && this.pt > N.baited && (this.idle > 0.6 || this.pt > N.baited + 5)) this.under();
            else if (this.met) { if (this.idle > 7 || late) yawns(); }
            else if (P === "play" && this.idle > 5.0) this.bySelf();
        } else if (P === "down") { if (this.pt > this.cross + N.late + 0.35) this.phase_("empty"); } else if (P === "empty") { if (this.pt > N.by) this.comesUp(); }
        else if (P === "alone") { if (this.pt > N.alone) this.phase_("heads"); } else if (P === "heads") { if (this.pt > N.heads + N.late + 0.5) this.phase_("gent"); }
        else if (P === "gent") { if (this.pt > 6.5 || this.asks && this.pt > 0.8) this.looksAt(); } else if (P === "stare") { if (this.pt > this.cross + 1.3) this.phase_("gives"); } else if (P === "gives") { if (this.pt > 5.2) { this.met = true; this.idle = 0; this.phase_("play"); this.look({ does: "dessert", at: "sit" }, "wave", 3.4); } }
        else if (P === "yawn") { if (this.pt > 3.0 && !this.up2) { this.up2 = true; this.one = 0; this.look({ does: "", nap: 0, at: "rise" }); this.phase_("leaves"); } } else if (P === "leaves" && this.pt > 6.5 && !this.done) { this.done = true; this.says("done"); }
        if (this.tried.size !== this.kinds) { this.kinds = this.tried.size; this.fresh = t; } const w = this.now; if (this.plays && !(this.auto && this.byHer) && !["yawn", "dessert", "stare", "lift", "still"].includes(w.does)) { const c = w.does || (w.nose ? "nose" : w.nap ? "napkin" : ""); if (c) { this.copied = c; if (this.touched && !this.auto) this.byHer = true; } }          // (what stays written down: the last thing they did after her, and rather one the player chose than one she did by herself)
    }
    bySelf() { this.auto = true; const id = SELF[this.self++ % SELF.length]; this.idle = 0; this.sways = 0; if (id === "nose") return this.nose(); if (id === "chair") { this.climbs(); if (this.now.at === "chair") this.sways = this.t; return; } this.thing(id); }
}
