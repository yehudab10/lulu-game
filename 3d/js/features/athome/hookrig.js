// features/athome/hookrig.js — THE HOOK (chapter 1, 1.8): a cable on a crane's arm, what hangs on it, and what lies on the sidewalk. Numbers only, no three.js, so a test can play a thousand lifts in a second.
//     const R = new Rig({ pieces, on })      every step: R.steer(-1 … 1) or R.point(x) says where the arm should go; R.press() is the one button; R.step(dt)
// x: along the street, y: up, both in meters. What one sees is hook.js.
//     fish   the hook hangs over the sidewalk · drop → miss | grab (the cable tightens, the thing doesn't want to yet) · ride (up by itself, past the windows) · swing (before the open room) · in (it slides to its place) · back (down again)
// WHAT MAKES IT EASY AND NOT QUITE UNDER CONTROL: the arm obeys at once, what hangs on it comes after. It never takes anything away: a miss costs a second and the next one reaches a little farther; let go too early, and
// the hook simply doesn't open: the thing bumps the neighbor's windowsill and comes round again. Nothing falls, ever.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = k => (k = clamp(k), k * k * (3 - 2 * k));
export const RIG = {
    speed: 8.5, grip: 26, hang: 3.5,              // (the arm: as fast as this, and how briskly it gets there · how high the empty hook hangs)
    arm: 3.4, lag: 0.42,                          // (how long the piece of cable is that swings · how much of the arm's jerk goes into the swing)
    empty: { w: 9.5, c: 2.1 }, full: { w: 6.6, c: 0.20, m: 0.36 },          // (w: how quick it swings, c: how soon it's still, m: a heavy thing swings slower)
    down: 0.40, reach: 0.42, more: 0.22,          // (seconds for the fall · how far beside a thing the hook still gets it · that much farther after every miss)
    swing: 3.6, share: 0.82, still: 1.2, room: 3.1, sill: 0.4,  // (the farthest it swings when it gets up there; share: so far out of that it still goes in, for a couch as for a lamp: two moments out of three are right · the least it does · half the open room's width · how much of a thing may stick out and still be pulled in)
    street: 14.6, top: 28.5, alone: 10,             // (the sidewalk's ends · the room's floor: the tenth storey of fourteen · nobody does anything: Marisol's elbow)
};
export class Rig {
    constructor({ pieces, on = {}, x = 0, truck = 15, first = 24 }) { Object.assign(this, { on, x, v: 0, a: 0, w: 0, y: RIG.hang, phase: "fish", t: 0, pt: 0, idle: 0, want: 0, aim: null, go: 0, load: null, misses: 0, stat: { drop: 0, miss: 0, lift: 0, bump: 0, ate: 0, own: 0 } }); this.pieces = pieces.map(p => Object.assign({ m: 1, hx: 0.5, h: 1, at: "street" }, p)); this.truck = { every: truck, next: first, x: 30, on: truck > 0 }; this.bumped = 0; }
    /** where the hook is, along the street */
    get hx() { return this.x + RIG.arm * Math.sin(this.a); }
    get hv() { return this.v + RIG.arm * Math.cos(this.a) * this.w; }
    say(n, o) { if (this.on[n]) this.on[n](o); }
    to(p) { this.phase = p; this.pt = 0; this.say("phase", p); }
    steer(s) { if (this.sure) return; this.aim = null; this.go = 0; this.want = clamp(s, -1, 1); if (s) this.idle = 0; }
    /** The arm goes to x. go: and as soon as the hook hangs there, down with it */
    point(x, go = false, own = false) { if (this.sure && !own) return; this.want = 0; this.aim = x; this.go = go ? 1e-6 : 0; this.idle = 0; }
    get lift() { return this.phase === "fish" || this.phase === "back" && this.pt > 0.45; }
    /** How far to the side it may hang and still go in (the thing's middle, meters) */
    fits(p = this.load) { return p ? Math.max(0.9, RIG.room - p.hx + RIG.sill) + Math.min(0.9, this.bumped * 0.3) : 0; }
    press() {
        this.idle = 0; this.go = 0; if (this.phase === "fish") { this.want = 0; this.aim = null; this.stat.drop++; this.y0 = this.y; this.to("drop"); return true; }
        if (this.phase === "swing" && this.pt > 0.12) { if (Math.abs(this.lx) <= this.fits()) { this.into(); return true; } this.bump(); return false; } return false;
    }
    get lx() { return this.hx; }
    /** the one that's under the hook, or that it'd just about get */
    under(more = 0) { let b = null, d = 1e9; for (const p of this.pieces) if (p.at === "street") { const e = Math.max(0, Math.abs(p.x - this.hx) - p.hx); if (e < d) { d = e; b = p; } } return b && d <= RIG.reach + this.misses * RIG.more + more ? b : null; }
    into() { const p = this.load; this.stat.lift++; p.at = "in"; p.rx = this.hx; this.stay = p.stay || 0; p.rv = this.hv; this.load = null; this.bumped = 0; this.say("into", p); this.to("in"); }
    /** Not over the floor: the hook doesn't open. It bumps the sill beside the room and swings back. */
    bump() { if (this.bt > 0) return; this.bt = 0.5; this.stat.bump++; this.bumped++; const s = Math.sign(this.hx) || 1; this.w = -s * Math.max(0.55, Math.abs(this.w) * 0.75); this.say("bump", { p: this.load, side: s }); }
    step(dt) {
        this.t += dt; this.pt += dt; this.idle += dt; this.bt = Math.max(0, (this.bt || 0) - dt); const P = this.phase, L = this.load, top = P === "swing", end = top ? 4.2 : RIG.street;
        // the arm
        let want = 0; if (P === "drop" || P === "grab" || P === "miss" || P === "in") want = 0; else if (P === "ride") want = clamp((this.home - this.x) * 3.2, -9.5, 9.5) * soft((this.pt - this.lead) / 0.5); else if (this.aim != null) want = clamp((clamp(this.aim, -end, end) - this.x) * 5.5, -RIG.speed, RIG.speed) * (top ? 0.7 : 1); else want = this.want * RIG.speed * (top ? 0.55 : 1); if (this.x > end && want > 0 || this.x < -end && want < 0) want = 0;
        const ax = clamp((want - this.v) * 9, -RIG.grip, RIG.grip); this.v += ax * dt; this.x += this.v * dt;
        // what hangs on it
        const F = L ? RIG.full : RIG.empty, w = L ? F.w - F.m * L.m : F.w, c = P === "drop" || P === "grab" || P === "miss" ? 6 : top && this.bumped < 1 ? F.c : L ? F.c * 1.5 : F.c; this.w += (-w * Math.sin(this.a) - ax / RIG.arm * RIG.lag * Math.cos(this.a) - c * this.w) * dt; this.a = clamp(this.a + this.w * dt, -1.15, 1.15);
        if (P === "fish" || P === "back") {
            if (P === "back") { const k = soft(this.pt / this.fall); this.y = this.y0 + (RIG.hang - this.y0) * k; if (this.pt >= this.fall) this.to("fish"); }
            if (this.go > 0) { this.go += dt; const near = Math.abs(this.hx - clamp(this.aim, -end, end)); if (this.phase === "fish" && (near < 0.42 && Math.abs(this.hv) < 2.4 || this.go > 2.6)) this.press(); }
        } else if (P === "drop") {
            const p = this.under(), k = clamp(this.pt / RIG.down), low = p ? p.h * 0.92 : 0.35; this.y = this.y0 + (low - this.y0) * k * k; if (k >= 1) { if (p) { p.at = "hook"; this.load = p; p.off = clamp(this.hx - p.x, -p.hx * 0.7, p.hx * 0.7); p.px = p.x; this.misses = 0; this.strain = 0.30 + 0.09 * p.m; this.say("grab", p); this.to("grab"); } else { this.misses++; this.stat.miss++; this.say("miss", { x: this.hx }); this.to("miss"); } }
        } else if (P === "miss") { const k = soft((this.pt - 0.12) / 0.45); this.y = 0.35 + (RIG.hang - 0.35) * k; if (k >= 1) this.to("fish"); }
        else if (P === "grab") { if (this.pt >= this.strain) { this.y0 = L.h * 0.92; this.w += (this.hx >= L.x ? 1 : -1) * (0.35 + Math.abs(L.off) * 0.8); this.secs = L.secs || 2.4 + 0.13 * L.m; this.lead = 0.55; this.home = 0; this.say("lift", L); this.to("ride"); } }
        else if (P === "ride") { L.off *= Math.exp(-dt * 2.6); const k = this.pt / this.secs, q = clamp(k); this.y = this.y0 + (RIG.top + L.h + 0.55 - this.y0) * (q * q * (3 - 2 * q) * 0.85 + q * q * q * 0.15); if (k >= 1) { const W = Math.sqrt(w), amp = Math.hypot(RIG.arm * this.a, RIG.arm * this.w / W), s = Math.sign(this.w) || (this.hx >= 0 ? -1 : 1); const far = Math.min(1.05, Math.min(RIG.swing, this.fits() / RIG.share) / RIG.arm); if (Math.abs(this.a) < far) this.w = s * Math.sqrt(far * far - this.a ** 2) * W; this.want = 0; this.aim = null; this.to("swing"); } }
        else if (P === "swing") { const W = Math.sqrt(w), amp = RIG.arm * Math.hypot(this.a, this.w / W); if (amp < RIG.still && Math.abs(this.want) < 0.1) this.w *= 1 + dt * 0.6; if (this.shut && Math.abs(this.hx) < this.fits() * 0.8) this.into(); else if (this.idle > 7 && this.pt > 6 && Math.abs(this.hx) < this.fits() * 0.6) { this.stat.own++; this.into(); this.idle = 0; } }
        else if (P === "in") { if (this.pt > (this.stay || 0.95) && !this.hold && !this.shut) { this.stay = 0; this.y0 = this.y; this.fall = 1.45; this.to("back"); } }
        // nobody touches anything: Marisol's elbow is on the lever. (hold: she has the box at her knees · shut: she has put it down, that's all for today)
        if (P === "fish" && !this.shut && this.idle > RIG.alone && this.go <= 0) { const p = this.pieces.filter(p => p.at === "street" && !p.good).sort((a, b) => (a.first || 9) - (b.first || 9) || Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0]; if (p) { this.point(p.x, true); this.stat.own++; this.idle = RIG.alone - 3; } }
        this.eat(dt);
    }
    /** (Couch, bed, disco ball: `first`. Nobody ends up without those, so when it's one of their turns, somebody's elbow is on the lever and the hook comes down on it first) */
    /** The truck comes from the far corner, a little nearer each time, never back; every so often it has one. When there's nothing left but the lamp under the tree, it has reached the near corner, and that's the end: that one it doesn't eat. */
    eat(dt) { const T = this.truck; if (this.phase !== "fish") this.sure = false; if (!T.on) return; const l = this.pieces.filter(p => p.at === "street").sort((a, b) => b.x - a.x), p = l[0]; if (!p) { T.x += (RIG.street + 14 - T.x) * dt * 0.4; if (!T.out) { T.out = true; this.say("empty"); } return; } T.next -= dt; const to = p.x + p.hx + 2.6, near = clamp(1 - T.next / 7); const goal = Math.min(T.x, Math.max(to, to + 9 * (1 - near))); T.x += (goal - T.x) * (1 - Math.exp(-dt * 1.6)); if (p.first && T.next < 3.4) { T.next = Math.max(T.next, 0.4); if (this.phase === "fish" && this.go <= 0 && !this.shut && (this.idle > 1.2 || (T.waits = (T.waits || 0) + dt) > 5)) { this.stat.saved = (this.stat.saved || 0) + 1; this.point(p.x, true, true); if (T.waits > 5) { T.waits = 0; this.sure = true; /* (whoever only hammers: the arm goes there all the same, once) */ } } return; } if (T.next <= 0 && p.good) { if (!T.out && (this.phase === "fish" || this.phase === "miss") && this.go <= 0) { T.out = true; this.say("empty"); } return; } if (T.next <= 0) { if (this.phase === "drop" && this.under() === p) { T.next = 1; return; } p.at = "truck"; T.next = T.every; this.stat.ate++; this.say("eat", p); } }
    get left() { return this.pieces.filter(p => p.at === "street").length; }
}
/** What lies there, from the near corner to the far one, a step between them (stuff.js says how big they are); the good lamp by itself. p.secs: a ride that takes its time, p.stay: the hook waits up there so long. first: what nobody goes home without. */
export const STREET = [["goodlamp", -13.7], ["brass", -10.8], ["tub", -8.3], ["disco", -6.25], ["fish", -4.5], ["velvet", -1.4], ["barber", 1.9], ["carpet", 4.6], ["popcorn", 6.9], ["boat", 9.5], ["clock", 12.1]];
