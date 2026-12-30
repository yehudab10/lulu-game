// features/fivemin/men.js — WHO DRIVES CHAPTER 3 ALONG (3.2 to 3.6), and who shouts at the kitchen door. People.js hands them out.
//   getz(): stand · walk · run (one hand out to his truck) · door (a hand on a door that opens again) · box · tower · setdown (bent into the car: down on a seat 0.6 m high) · timer (he hands it over) · waveon · breath
//     .carry(thing): an Object3D whose ORIGIN IS THE MIDDLE OF ITS UNDERSIDE; it goes where his hands are, also from one pose to the next. .carry(null): he lets go, it stays a child of his where it was.
//   spot(): the man who holds the spot: stand, run, both with his arms straight out; .lean = -1 … 1: he tips like an airplane. update(dt, { walk, talk })
//   accordion(): stand · walk · sit, he plays in all of them. .squeeze = 0 (shut) … 1 (wide open), undefined: he plays by himself; .ride(car): the back seat, behind the driver · look(cake), feel("worried")
//   cook(), aprons(i), i = 0 … APRONS - 1: stand · walk · cheer · clap · carry (.carry(thing), as with Getz)          gent(i), i = 0 … 3: dark suits and hats for the front of the men's chain: what the ring's guests can do (wedding.js)
import * as THREE from "three";
import { Guest, guest, dances } from "./wedding.js";
import { models } from "../../models.js";
import { ctx } from "../../core/ctx.js";
const sin = Math.sin, PI = Math.PI, clamp = x => Math.min(1, Math.max(0, x)), at = { L: 1, R: -1 };
const D = dances({ x: 0.190, y: 1.284, h: 0.820, l: 0.420 }), both = f => ({ L: f("L", 1), R: f("R", -1) }), STEP = { stride: 0.70, lift: 0.040, bob: 0.014, sway: 0.016, roll: 0.040, wide: 0.060, out: 0.20, long: 0.35 };
/** from below, in both arms: y the hands' height, x how far apart, z how far in front */
const under = (x, y, z) => both((s, g) => ({ h: [g * x, y, z], e: [g, -0.5, -0.8], f: [-0.28 * g, 0.02, 0.95], p: [0.10 * g, 0.98, -0.02], g: 0.10, th: 0.1 }));
class Man extends Guest {
    carry(thing) { this.load = thing; if (thing) { this.obj.add(thing); this.after(0, {}); } return this; }
    after(dt, o) {
        super.after(dt, o); const l = this.load; if (l) { const W = this.world(), a = W.propL.p, b = W.propR.p, on = this.cur.under || 0; l.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.022, (a.z + b.z) / 2 + (this.off = (this.off === undefined || !dt) ? on : this.off + (on - this.off) * (1 - Math.exp(-dt * 8)))); l.rotation.set(0, 0, Math.atan2(a.y - b.y, a.x - b.x) * 0.7); }
        if (this.squeezes) { const q = this.sq_ || 0, b = this.B.acL, r = this.G.acL.rest; b.position.set(r.x + 0.030 + 0.200 * q, r.y - 0.012 * q, r.z - 0.050 * q); b.quaternion.setFromAxisAngle(this.ax || (this.ax = new THREE.Vector3(0.10, -0.35, -0.93).normalize()), 0.10 + 0.34 * q); }
    }
    update(dt, o) { if (this.squeezes) { const t = this.t, auto = 0.45 + 0.42 * sin(t * 2.6) + 0.10 * sin(t * 7.8), to = clamp(this.squeeze === undefined ? auto : this.squeeze); this.sq_ = dt && this.sq_ !== undefined ? this.sq_ + (to - this.sq_) * (1 - Math.exp(-dt * 20)) : to; } super.update(dt, o); }
}

// ───────────── GETZ ─────────────
const G0 = { spine: [0.02, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.090, 0, 0.030, 0.26, 0], fR: [-0.090, 0, -0.010, -0.28, 0] }, GS = both((s, g) => ({ h: [g * 0.318, 0.850, 0.070], e: [g * 0.8, 0, -1], g: 0.35, free: true })), puff = (S, t, a = 1) => { const b = sin(t * 5.6); S.chest[0] -= 0.030 * b * a; S.head[0] += 0.024 * b * a; for (const s of "LR") S[s].h[1] += 0.006 * b * a; };
const GETZ = {
    name: "Getz", style: { a: "#2f8a4c", b: "#7cc07a" }, still: "stand", seat: "stand", mood: "rush", eager: 1.6, swing: 0.4, step: { ...STEP, stride: 0.56, lift: 0.035, roll: 0.060, sway: 0.026, wide: 0.076, out: 0.28 },
    moods: { rush: { wide: 0.35, sad: 0.55, browL: 0.45, browR: 0.45, open: 0.10, head: [-0.02, 0, 0.02] }, glad: { smile: 0.9, sad: 0.25, browL: 0.6, browR: 0.6, squint: 0.2, head: [-0.05, 0, 0.05] }, careful: { mad: 0.25, squint: 0.35, press: 0.6, oo: 0.15, head: [0.02, 0, 0] } },
    poses: {
        stand: { ...G0, ...GS, live(S, t) { puff(S, t); } }, walk: { ...G0, ...GS },
        // after it, one hand out in front, as if it would wait
        run: { ...G0, stiff: true, spine: [0.06, 0.05, 0], chest: [0.04, 0.12, 0], neck: [-0.04, 0, 0], head: [-0.12, -0.14, 0], L: { ...GS.L, h: [0.300, 0.960, 0.080] }, R: { h: [-0.165, 1.270, 0.385], e: [-0.9, -1, -0.1], f: [0.05, 0.55, 0.85], p: [0.15, -0.80, 0.55], g: 0.08 }, live(S, t) { S.R.h[1] += 0.020 * sin(t * 13); S.R.f[1] += 0.22 * sin(t * 13); puff(S, t, 1.4); } },
        // he pushes it shut, and it comes back at him
        door: { ...G0, hips: [0, -0.030, 0.060], turn: [0.08, 0, 0], spine: [0.10, -0.06, 0], chest: [0.06, -0.12, 0], head: [-0.14, 0.10, 0.03], fL: [0.095, 0, 0.170, 0.20, 0], fR: [-0.095, 0, -0.200, -0.40, 0.15], L: { h: [0.170, 1.270, 0.430], e: [1, -0.8, -0.1], f: [0.05, 0.96, 0.15], p: [0, -0.15, 0.98], g: 0.04, th: 0.05 }, R: { ...GS.R, h: [-0.300, 0.930, 0.120] }, live(S, t) { const q = t % 2.2, back = q > 1.25 ? sin(clamp((q - 1.25) / 0.95) * PI) : 0, push = q < 0.4 ? sin(q / 0.4 * PI) : 0; S.L.h[2] -= 0.120 * back - 0.020 * push; S.hips[2] -= 0.045 * back - 0.015 * push; S.chest[0] -= 0.07 * back; S.spine[0] -= 0.05 * back; S.head[0] += 0.05 * back; } },
        box: { ...G0, under: 0.110, spine: [-0.04, 0, 0], chest: [-0.03, 0, 0], head: [0.02, 0, 0], ...under(0.150, 0.925, 0.300) },
        // it reaches above his nose: he leans back and looks past it
        tower: { ...G0, under: 0.150, stiff: true, hips: [0, -0.012, 0.030], turn: [-0.05, 0, 0], spine: [-0.06, 0, 0.09], chest: [-0.03, 0, 0.12], neck: [0.04, -0.10, 0.16], head: [0.05, 0.10, 0.24], fL: [0.110, 0, 0.040, 0.30, 0], fR: [-0.110, 0, 0.010, -0.30, 0], ...((u => { u.L.h[0] += 0.060; u.R.h[0] += 0.060; return u; })(under(0.140, 0.905, 0.300))), live(S, t) { const a = sin(t * 2.1) * 0.5 + sin(t * 3.7) * 0.5; S.turn[2] += 0.018 * a; S.hips[0] -= 0.012 * a; S.L.h[1] += 0.008 * a; S.R.h[1] -= 0.008 * a; } },
        setdown: { hips: [0, -0.200, -0.230], under: 0.185, turn: [0.64, 0, 0], spine: [0.38, 0, 0], chest: [0.20, 0, 0], neck: [-0.10, 0.05, 0.16], head: [-0.36, 0.30, 0.34], fL: [0.110, 0, 0.080, 0.24, 0], fR: [-0.110, 0, -0.120, -0.26, 0.10], ...under(0.140, 0.520, 0.560) },
        // "Five. Here, take the timer." (put it on socket("propR"))
        timer: { ...G0, spine: [0.06, 0.08, 0], chest: [0.06, 0.12, 0], head: [-0.05, -0.12, 0.05], fR: [-0.090, 0, 0.120, -0.16, 0], fL: [0.090, 0, -0.060, 0.30, 0], L: GS.L, R: { h: [-0.130, 1.075, 0.400], e: [-0.8, -1, -0.2], f: [0.10, 0.16, 0.98], p: [0.10, 0.98, -0.15], g: 0.40, th: 0.4 }, live(S, t) { puff(S, t, 0.7); S.R.h[2] += 0.018 * Math.max(0, sin(t * 6)); } },
        // go, go, go: the whole arm, round and round
        waveon: { ...G0, turn: [0, -0.20, 0], chest: [0.02, -0.18, 0], head: [-0.06, 0.24, 0.04], L: { ...GS.L }, R: { h: [-0.330, 1.330, 0.180], e: [-1, -0.7, -0.2], f: [0.30, 0.90, 0.25], p: [0.92, -0.30, 0.15], g: 0.05 }, live(S, t) { const a = t * 7.2; S.R.h[0] += 0.090 * Math.cos(a); S.R.h[1] += 0.110 * sin(a); S.R.f[0] += 0.55 * Math.cos(a + 0.6); S.chest[2] += 0.03 * sin(a); S.hips[0] += 0.010 * sin(a); } },
        // hands on his knees
        breath: { hips: [0, -0.140, -0.190], turn: [0.46, 0, 0], spine: [0.34, 0, 0], chest: [0.20, 0, 0], neck: [-0.08, 0, 0], head: [-0.58, 0, 0], fL: [0.130, 0, 0.09, 0.24, 0], fR: [-0.130, 0, 0.06, -0.24, 0], ...both((s, g) => ({ h: [g * 0.145, 0.560, 0.255], e: [g, 0.3, -0.6], f: [-0.10 * g, -0.72, 0.62], p: [-0.10 * g, -0.62, -0.76], g: 0.22 })), live(S, t) { puff(S, t * 1.25, 2); } },
    },
    acts: { waveon: { pose: "waveon", secs: 2.4, in: 0.25 }, timer: { pose: "timer", secs: 2.6, in: 0.3 }, breath: { pose: "breath", secs: 2.4, in: 0.4 } },
};
export const getz = () => new Man(models.fiveGetz, GETZ);

// ───────────── the others: one body (men.py) ─────────────
const OFF = Object.fromEntries(["shirt", "rolled", "collar", "vest", "jacket", "bowtie", "tie", "apron", "accordion", "trousers", "laced", "short", "kippah", "fedora", "beard", "long"].map(k => [k, false]));
const make = (def, on, size = [1, 1, 1]) => { const p = new Man(models.fiveMen, def); p.wear({ ...OFF, trousers: true, laced: true, ...Object.fromEntries(on.map(k => [k, true])) }); p.obj.scale.set(...size); return p; };
const JOY = { laugh: { laugh: 1, glad: 0.5, browL: 0.7, browR: 0.7, head: [-0.05, 0, 0.04] }, smile: { smile: 0.95, squint: 0.15, browL: 0.35, browR: 0.35 } };

// ───────────── HE HOLDS IT FOR HIS BROTHER-IN-LAW ─────────────
// White sleeves out of a dark vest, straight out, the hands up: nobody parks here
const WINGS = both((s, g) => ({ h: [g * 0.606, 1.290, 0.030], e: [g * 0.2, -1, -0.2], f: [g * 0.42, 0.90, 0.05], p: [g * 0.88, -0.42, 0.18], g: 0.03, th: 0.02 })), tip = (S, t, p) => { const a = p.lean || 0, w = p.w || 0; S.turn[2] -= 0.05 * a; S.spine[2] -= 0.12 * a; S.chest[2] -= 0.16 * a; S.head[2] += 0.18 * a; S.chest[1] += 0.03 * sin(t * 1.3) * (1 - w); for (const s of "LR") { const g = at[s]; S[s].h[1] += -0.150 * a * g + 0.012 * sin(t * 1.9 + g) + 0.030 * sin((p.ph || 0) * 4 * PI) * w; } };
const S0 = { stiff: true, spine: [0, 0, 0], chest: [0.01, 0, 0], neck: [0.02, 0, 0], head: [-0.04, 0, 0], fL: [0.140, 0, 0.010, 0.30, 0], fR: [-0.140, 0, 0, -0.30, 0], ...WINGS, live: tip };
const SPOT = { name: "Spot", still: "stand", seat: "stand", mood: "firm", eager: 1.05, step: { ...STEP, lift: 0.055, wide: 0.085, roll: 0.055 }, style: { a: "#2a3350", d: "#2b2b33", hair: "#3a2a20" }, moods: { ...JOY, firm: { browL: 0.45, browR: 0.45, press: 0.30, wide: 0.10, head: [-0.03, 0, 0] }, sorry: { sad: 0.7, smile: 0.3, browL: 0.6, browR: 0.6, head: [0, 0, 0.09] } }, poses: { stand: S0, walk: { ...S0, spine: [0.03, 0, 0] }, run: { ...S0, spine: [0.03, 0, 0] }, wave: null } };
delete SPOT.poses.wave;
export const spot = () => make(SPOT, ["shirt", "collar", "vest", "short", "kippah", "beard"], [0.98, 0.99, 0.98]);

// ───────────── THE ACCORDION ─────────────
const plays = (S, t, p) => { const q = p.sq_ || 0; S.L.h[0] += 0.200 * q; S.L.h[1] -= 0.055 * q; S.L.h[2] -= 0.075 * q; const k = sin(t * 9.4) + sin(t * 14.1); S.R.h[1] += 0.030 * sin(t * 3.1) + 0.010 * k; S.R.g += 0.10 * sin(t * 18.8); S.R.ix = 0.22 + 0.20 * sin(t * 12.6); S.head[2] += 0.05 * sin(t * 2.6); S.chest[2] += 0.025 * sin(t * 2.6); };
const KEYS = { R: { in: "chest", h: [-0.226, 1.065, 0.408], e: [-1, -0.6, -0.1], f: [0.80, 0.42, -0.10], p: [0.05, 0.02, -0.99], g: 0.22, th: 0.2 }, L: { in: "chest", h: [0.205, 1.045, 0.215], e: [1, -0.7, -0.3], f: [0.02, 0.22, 0.97], p: [-0.98, -0.05, 0.05], g: 0.30, th: 0.2 }, live: plays }, A0 = { spine: [-0.03, 0, 0], chest: [-0.03, 0, 0], neck: [0.05, 0, 0], head: [0.02, 0, 0], fL: [0.075, 0, 0.040, 0.22, 0], fR: [-0.075, 0, -0.010, -0.24, 0] };
const ACCORDION = { name: "Accordion", still: "stand", seat: "sit", mood: "smile", eager: 0.9, step: { ...STEP, stride: 0.60 }, style: { a: "#23262f", d: "#23262f", hair: "#8b8178" }, moods: { ...JOY, worried: { sad: 0.85, wide: 0.45, browL: 0.5, browR: 0.5, ee: 0.25, head: [0.02, 0, -0.03] } }, poses: { stand: { ...A0, ...KEYS }, walk: { ...A0, ...KEYS }, sit: { ...D.sit, spine: [-0.03, 0, 0], chest: [-0.02, 0, 0], ...KEYS } } };
export function accordion() {
    const p = make(ACCORDION, ["shirt", "collar", "vest", "bowtie", "fedora", "long", "short", "accordion"], [0.95, 0.98, 0.95]); p.squeezes = true; p.update(0, {});
    p.ride = (car = ctx.car) => { p.still_ = true; p.pose("sit", 0); p.obj.position.set(0.38, 1.01 - 0.550 * 0.98, -1.03); p.obj.rotation.set(0, 0, 0); (car.driver.parent || car.driver).add(p.obj); p.update(0, { sit: true }); return p; };
    p.leave = () => { p.still_ = false; p.obj.removeFromParent(); p.pose("stand", 0); return p; }; return p;
}

// ───────────── THE KITCHEN ─────────────
const CARRY = { ...D.stand, under: 0.080, spine: [-0.03, 0, 0], chest: [-0.02, 0, 0], ...under(0.150, 0.960, 0.300) }, KITCHEN = (name, style, quick = 1.2) => ({ name, still: "stand", seat: "sit", mood: "smile", eager: quick, step: STEP, style, moods: JOY, poses: { ...D, carry: CARRY } });
// (0, 2, 4 are women: the ring's body with an apron)
const HERS = [["slim", "snood", "apronS", "sneakers"], ["two", "scarf", "apron", "sneakers"], ["slim", "bun", "apronS", "sneakers"]], HIS = [["rolled", "collar", "apron", "short", "kippah", "beard"], ["rolled", "collar", "apron", "short", "kippah"], ["rolled", "collar", "apron", "short", "kippah", "long"]];
const LOOK = [{ a: "#5d8fb8", d: "#c8503f", hair: "#6b3f24", size: [1.05, 0.93, 1.05] }, { d: "#2f3440", hair: "#2c211b", size: [0.96, 0.97, 0.96] }, { a: "#6a5a86", d: "#d9a441", hair: "#4a3426", skin: "#f3dccb", size: [1.0, 0.97, 1.0] }, { d: "#4a4a52", hair: "#a0622f", skin: "#fff0e6", size: [0.92, 0.93, 0.92] }, { a: "#4f8a6e", hair: "#33241d", size: [0.95, 0.99, 0.95] }, { d: "#3b3430", hair: "#6a625c", size: [1.08, 0.96, 1.12] }];
export const APRONS = LOOK.length;
const hers = (p, style) => { p.carry = Man.prototype.carry; const after = p.after; p.after = function (dt, o) { after.call(this, dt, o); if (this.load) Man.prototype.after.call(this, 0, o); }; p.def = { ...p.def, poses: { ...p.def.poses, carry: CARRY } }; return p; };
export const aprons = (i = 0) => { i %= APRONS; const { size, ...style } = LOOK[i]; if (i % 2) return make(KITCHEN("Apron" + i, style), HIS[(i - 1) / 2], size); const p = guest(7, style); p.wear({ ...NONE, ...Object.fromEntries(HERS[i / 2].map(k => [k, true])) }); p.looks(i / 2).obj.scale.set(...size); return hers(p); };
const NONE = Object.fromEntries(["full", "two", "slim", "band", "collar", "pearls", "sneakers", "pumps", "long", "bun", "bob", "curly", "scarf", "snood", "apron", "apronS"].map(k => [k, false]));
/** the one who sees her first: a head taller and wider than the rest of the kitchen, a red scarf */
export const cook = () => { const p = guest(3, { a: "#4f86a8", d: "#c8362f", hair: "#4a3426", skin: "#fbe6da" }); p.wear({ ...NONE, full: true, scarf: true, apron: true, sneakers: true }); p.looks(1).obj.scale.set(1.20, 0.99, 1.22); p.obj.name = "Cook"; return hers(p); };

// ───────────── IN FRONT OF THE MEN'S CHAIN ─────────────
const GENTS = [[["jacket", "shirt", "collar", "tie", "fedora", "short", "beard"], { a: "#20232c", d: "#20232c", hair: "#3a2a20" }, [1, 1, 1]], [["jacket", "shirt", "collar", "tie", "fedora", "short", "long"], { a: "#2a2c36", d: "#2a2c36", hair: "#b0aaa2", skin: "#fff0ea" }, [1.10, 0.96, 1.14]], [["jacket", "shirt", "collar", "tie", "fedora", "short"], { a: "#1c2438", d: "#1c2438", hair: "#7a4a2a" }, [0.92, 0.98, 0.92]], [["shirt", "collar", "vest", "tie", "fedora", "short", "beard"], { a: "#23262f", d: "#23262f", hair: "#a0622f", skin: "#fbe6d8" }, [1.04, 1.03, 1.02]]];
const gents = GENTS.map(([, style], i) => ({ name: "Gent" + i, still: "stand", seat: "sit", mood: "laugh", eager: 1, step: { ...STEP, lift: 0.05 + 0.01 * i }, style, moods: JOY, poses: D }));
export const gent = (i = 0) => { i %= 4; return make(gents[i], GENTS[i][0], GENTS[i][2]); };
