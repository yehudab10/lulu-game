// features/fivemin/platz.js — COMMISSIONER THEODORA PLATZ (season 2). platz() → p, a Folk (acting.js) like everybody else: p.obj, p.pose(name, secs), p.feel(mood), p.look(point), p.update(dt, { walk, talk, sit }). Made in 3d/blender/fivemin/platz.py. Not used by the game yet.
//   p.coat(0 … 3)     0 buttoned to the top · 1 the top button open · 2 the second one, too · 3 off: a green waistcoat and a white blouse. coat(3, true): it hangs over her left arm (readyPlatz("fold")). On the hook: thing("coat")
//   p.shoes(on)       off: the socks with the ducks. p.loose("shoes") = the pair, to put on the mat
//   p.holds({ pen: 0 | "cap" | "open", book: 0 | "shut" | "open", rule: bool })      in her hands; the ruler in her top pocket is there whenever it isn't in her hand
//   p.in(car, "driver" | "passenger")      into her car (platzcar.js); luluIn(lulu, car, seat) for Lulu
//   spread(p)        a checked cloth over her knees (or anybody's who sits), as she sits right now
//   p.baton = [across, up] (-1 … 1)      where the pen points in the pose "conduct"
//   thing(name) → a Mesh: blanket kettle plant belt glass book driver lunch signs coat fold. lunch(gap) → both halves, cut in the middle; cut(1) the second half taken away · pigeon() → { obj, look(point), peck(), update(dt) } · settle(car): everything on the back seat where it belongs
// (a pose with `down`: her eyes go down with it, without p.look)
// She never jokes and she's never sad: level, sure, and once in a while content. Moods: level · content · fond (of a sandwich) · aim (one eye shut, for the ruler) · shut (both) · write · oh (she hadn't considered it) · think (the pen stops) · busy (cloth, paper, ruler) · soft (she's chewing) · held (a smile she keeps to herself) · annoyed (very quietly: a brow, the lids, no more)
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { Folk, folkMaterial } from "./acting.js";
const V = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sin = Math.sin, cos = Math.cos, ease = k => (k = clamp(k), k * k * (3 - 2 * k)), up = s => s[0].toUpperCase() + s.slice(1);
const THINGS = ["blanket", "kettle", "plant", "belt", "glass", "book", "driver", "lunch", "signs", "coat", "fold"];
registerModels({ fivePlatz: "fivemin/platz", ...Object.fromEntries(THINGS.map(k => ["fivePlatz" + up(k), "fivemin/platz" + k])), fivePigeonLegs: "fivemin/pigeonlegs", fivePigeonBody: "fivemin/pigeonbody", fivePigeonHead: "fivemin/pigeonhead" });
/** readyPlatz() = her alone · readyPlatz("kettle", "pigeon", …) = and these · readyPlatz("all") */
export const readyPlatz = (...w) => ensureModels(["fivePlatz", ...(w[0] === "all" ? [...THINGS, "pigeon"] : w).flatMap(k => k === "pigeon" ? ["fivePigeonLegs", "fivePigeonBody", "fivePigeonHead"] : ["fivePlatz" + up(k)])]);

const both = f => ({ L: f(1), R: f(-1) }), PEN = { g: 0.416, ix: 0.464, th: 0.673 };          // (thumb, first and middle finger on the pen: platz.py puts it there)
/** two feet side by side, on a line, always */
const FEET = { fL: [0.052, 0, 0, 0.10, 0], fR: [-0.052, 0, 0, -0.10, 0] }, UP = { stiff: true, spine: [0, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [-0.04, 0, 0], ...FEET };
const SIDES = both(g => ({ h: [g * 0.205, 0.690, 0.030], e: [g * 0.7, -0.1, -1], g: 0.30 })), REST = g => ({ h: [g * 0.205, 0.690, 0.030], e: [g * 0.7, -0.1, -1], g: 0.30 });
const FOLDED = { L: { h: [0.070, 0.775, 0.190], e: [1, -0.3, -0.5], f: [-0.72, -0.60, 0.30], p: [-0.40, 0.05, -0.90], g: 0.30, ix: 0.25, th: 0.30 }, R: { h: [-0.052, 0.780, 0.232], e: [-1, -0.3, -0.5], f: [0.80, -0.52, 0.10], p: [0.25, 0.10, -0.96], g: 0.55, ix: 0.50, th: 0.10 } };          // (one hand laid over the other)
const BEHIND = { L: { h: [0.060, 0.760, -0.215], e: [1, -0.1, -0.5], f: [-0.9, -0.2, -0.1], p: [0.1, 0, 1], g: 0.45 }, R: { h: [-0.055, 0.745, -0.230], e: [-1, -0.1, -0.5], f: [0.9, -0.2, -0.1], p: [-0.1, 0, 1], g: 0.45 } };
/** in the car: low, her legs out in front, her back straight all the same. (0 of .obj = the floor under her hips) */
const LOW = { sit: true, stiff: true, hips: [0, -0.485, 0], spine: [-0.03, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], fL: [0.075, -0.03, 0.50, 0.06, -0.25], fR: [-0.075, -0.03, 0.50, -0.06, -0.25] }, KNEES = both(g => ({ h: [g * 0.085, 0.405, 0.265], e: [g, -0.1, -0.7], f: [-0.45 * g, -0.12, 0.85], p: [-0.1 * g, -1, -0.1], g: 0.22 }));
/** on a chair 0.47 high */
const CHAIR = { sit: true, stiff: true, hips: [0, -0.190, 0], spine: [-0.01, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [-0.03, 0, 0], fL: [0.070, 0, 0.34, 0.08, 0], fR: [-0.070, 0, 0.34, -0.08, 0] }, LAP = both(g => ({ h: [g * 0.080, 0.690, 0.250], e: [g, -0.2, -0.6], f: [-0.55 * g, -0.15, 0.75], p: [0, -1, -0.2], g: 0.25 }));
/** the notebook flat on her left hand, the pen on the page (up: that far above it) */
const PAD = (y, z) => ({ h: [0.085, y, z], e: [0.8, -1, -0.3], f: [-0.86, 0.10, 0.50], p: [0, 0.90, -0.42], g: -0.013, ix: 0, th: -0.114 }), WR = (y, z, up = 0) => ({ L: PAD(y, z), R: { h: [-0.060 - 0.2 * up, y + 0.123 + up, z - 0.015 + 0.3 * up], e: [-1, -0.5, -0.4], f: [0.465, -0.641, 0.611], p: [0.640, -0.234, -0.732], ...PEN } }), scribble = (S, t) => { const q = t % 2.6; if (q < 1.9) { S.R.h[0] += 0.012 * sin(q * 1.6) - 0.004 + 0.004 * sin(t * 21); S.R.h[1] += 0.003 * sin(t * 27); } else S.R.h[1] += 0.016 * sin((q - 1.9) / 0.7 * Math.PI); };
const POSES = {
    stand: { ...UP, ...FOLDED }, sides: { ...UP, ...SIDES }, behind: { ...UP, ...BEHIND },
    walk: { spine: [0.02, 0, 0], chest: [0.02, 0, 0], ...both(g => ({ ...REST(g), free: true })) }, stroll: { spine: [0, 0, 0], chest: [0.01, 0, 0], ...BEHIND },
    sit: { ...CHAIR, ...LAP },
    // the raincoat, from the bottom up, all of it (4.6 s)
    button: { ...UP, ...FOLDED, live(S, t) { const k = clamp(t / 4.6), n = Math.floor(k * 7.99), q = k * 8 - n, y = 0.480 + 0.086 * n, d = 0.010 * sin(q * Math.PI * 2); S.chest[0] = 0.12 * (1 - k) + 0.02; S.head[0] = 0.34 * (1 - k) + 0.10 * (1 - ease(k * 2 - 1)) - 0.04; for (const [s, g] of [["L", 1], ["R", -1]]) S[s] = { h: [g * 0.062 + d * g * 0.4, y - 0.020 + (g > 0 ? d : -d), 0.262 - 0.045 * k], e: [g, -0.1 - 0.5 * k, -0.4], f: [-0.62 * g, 0.42, 0.10 - 0.35 * k], p: [-0.3 * g, 0.2, -0.95], g: 0.52, ix: 0.42, th: 0.7 }; } },
    // her watch: back with the sleeve, and a long look
    watch: { ...UP, head: [0.16, 0.12, 0], L: { h: [0.030, 0.985, 0.250], e: [1, -0.5, -0.2], f: [-0.95, 0.12, 0.10], p: [-0.10, -0.55, -0.80], g: 0.35 }, R: { h: [0.045, 0.965, 0.330], e: [-1, -0.4, 0], f: [0.80, 0.30, -0.35], p: [0.25, -0.1, -0.95], g: 0.45, ix: 0.30, th: 0.6 } },
    book: { ...UP, head: [0.02, 0, 0], ...WR(0.905, 0.235, 0.02) }, write: { ...UP, head: [0.24, 0.05, 0], down: 0.30, ...WR(0.905, 0.235), live: scribble },
    // the pen stops over the paper
    think: { ...UP, head: [-0.02, 0, 0], ...WR(0.905, 0.235, 0.045) },
    // everything stands still for one hand
    halt: { ...UP, L: REST(1), R: { h: [-0.200, 1.215, 0.285], e: [-0.6, -1, -0.1], f: [0, 1, 0.06], p: [0, 0.04, 1], g: 0.02, th: 0.1 } },
    // no higher than her shoulder, and there it stays
    greet: { ...UP, L: REST(1), R: { h: [-0.235, 1.020, 0.175], e: [-0.8, -1, -0.3], f: [0.05, 1, 0.12], p: [0.1, -0.05, 1], g: 0.10, th: 0.15 } },
    point: { ...UP, L: REST(1), R: { h: [-0.175, 1.120, 0.325], e: [-0.5, -1, -0.2], f: [-0.10, 0.05, 1], p: [0.9, -0.3, 0.1], g: 0.85, ix: 0.02, th: 0.55 } },
    // to Lulu, over a small distance: a hand to shake, or a pen
    give: { ...UP, L: REST(1), R: { h: [-0.075, 0.930, 0.330], e: [-0.8, -0.8, -0.3], f: [0.20, 0.10, 1], p: [0.95, 0.10, 0], ...PEN } }, shake: { ...UP, L: REST(1), R: { h: [-0.080, 0.880, 0.330], e: [-0.8, -0.8, -0.3], f: [0.12, 0.05, 1], p: [1, 0, -0.1], g: 0.30, th: 0.25 } },
    // her hand flat on a wall in front of her, where a door was
    wall: { ...UP, head: [-0.02, 0, 0], L: REST(1), R: { h: [-0.100, 1.150, 0.330], e: [-0.7, -1, -0.2], f: [0, 1, 0.05], p: [0, 0, 1], g: 0, th: 0.1 } },
    // the slope of a street, over the ruler, with one eye
    rule: { ...UP, chest: [0.02, -0.10, 0], head: [-0.05, 0.10, 0.06], L: REST(1), R: { h: [-0.080, 1.200, 0.345], e: [-1, -0.7, 0], f: [0.98, 0.10, 0.10], p: [0.10, 0.05, -0.99], g: 0.88, ix: 0.80, th: 0.8 } },
    // the avenue: raise the pen, hold it, let it fall; and wherever it goes
    conduct: { ...UP, L: { h: [0.130, 0.760, 0.140], e: [1, -0.2, -0.6], f: [-0.75, -0.1, 0.5], p: [-0.3, -0.2, -0.9], g: 0.35 }, R: { h: [-0.180, 1.200, 0.260], e: [-0.8, -1, -0.2], ...PEN }, live(S, t, p) { const [x, y] = p.baton || [0, 0.6]; S.chest[1] = -0.16 * x; S.chest[0] -= 0.05 * Math.max(0, y); S.R.h = [-0.205 + 0.190 * x, 1.120 + 0.200 * y, 0.290 - 0.040 * Math.abs(y)]; S.R.f = [0.15 + 0.5 * x, 0.30 + 0.75 * y, 0.75]; S.R.p = [0.75, -0.55, 0.15]; } },
    // ── in the car
    ride: { ...LOW, ...KNEES }, wheel: { ...LOW, live(S, t, p) { const a = clamp(p.steer || 0, -1, 1) * 0.9, r = p.rim; for (const [k, g] of [["L", 1], ["R", -1]]) { const q = (g > 0 ? 0.30 : Math.PI - 0.30) - a, x = 0.158 * cos(q), y = 0.158 * sin(q); S[k] = { h: [r.x + x + g * 0.014, r.y + y * 0.80 - 0.030, r.z + y * 0.60 - 0.058], e: [g, -0.75, -0.3], f: [-0.30 * g, 0.62, 0.70], p: [-0.55 * g, -0.45, 0.66], g: 0.80, th: 0.62 }; } } },
    carbook: { ...LOW, head: [0, 0, 0], ...WR(0.500, 0.250, 0.02) }, carthink: { ...LOW, head: [-0.02, 0, 0], ...WR(0.500, 0.250, 0.045) }, carwrite: { ...LOW, head: [0.26, 0.05, 0], down: 0.30, ...WR(0.500, 0.250), live: scribble },
    // she sits back, by about the width of a finger
    back: { ...LOW, hips: [0, -0.485, -0.012], spine: [-0.07, 0, 0], head: [-0.05, 0, 0], ...KNEES },
    // forward, and up at a window
    lookup: { ...LOW, spine: [0.16, 0, 0], chest: [0.12, 0, 0], neck: [-0.10, 0, 0], head: [-0.32, 0, 0], ...both(g => ({ h: [g * 0.075, 0.440, 0.330], e: [g, -0.2, -0.6], f: [-0.35 * g, 0, 0.9], p: [-0.1 * g, -1, 0], g: 0.25 })) },
    // the sandwich: measured, cut (the second half goes to somebody), eaten, looked at
    measure: { ...LOW, chest: [0.08, 0, 0], neck: [0.06, 0, 0], head: [0.18, 0, 0], down: 0.36, L: { h: [0.150, 0.440, 0.300], e: [1, -0.2, -0.5], f: [-0.72, -0.30, 0.45], p: [-0.35, -0.90, 0.1], g: 0.34, ix: 0.12, th: 0.45 }, R: { h: [-0.150, 0.440, 0.300], e: [-1, -0.2, -0.5], f: [0.72, -0.30, 0.45], p: [0.35, -0.90, 0.1], g: 0.34, ix: 0.12, th: 0.45 } },
    bite: { ...LOW, chest: [0.05, 0, 0], ...both(g => ({ h: [g * 0.062, 0.660, 0.250], e: [g, -0.8, -0.2], f: [-0.45 * g, 0.62, 0.10], p: [-0.75 * g, 0.1, -0.5], g: 0.42, th: 0.55 })), live(S, t) { const q = t % 5.2, k = q < 0.5 ? ease(q / 0.5) : q < 0.9 ? 1 : 1 - ease((q - 0.9) / 0.6); for (const g of ["L", "R"]) S[g].h[1] += 0.10 * k, S[g].h[2] -= 0.028 * k; S.head[0] += 0.10 * k; } },
    crumb: { ...LOW, chest: [0.03, 0.16, 0], L: { h: [0.110, 0.455, 0.290], e: [1, -0.2, -0.6], f: [-0.7, 0, 0.6], p: [0, 0.1, -1], g: 0.1 }, R: { h: [-0.075, 0.560, 0.380], e: [-1, -0.7, -0.2], f: [0.10, 0.05, 1], p: [0.5, -0.8, 0], g: 0.55, ix: 0.40, th: 0.7 } },
};
const MOODS = {
    level: { press: 0.20, heavy: 0.10, head: [0, 0, 0] }, content: { smile: 0.50, squint: 0.30, browL: 0.15, browR: 0.15, head: [0.01, 0, 0.05] }, shut: { blink: 1, smile: 0.26, browL: 0.10, browR: 0.10, head: [-0.02, 0, 0.03] },
    fond: { smile: 0.60, blink: 0.45, sad: 0.15, browL: 0.45, browR: 0.45, head: [0, 0, 0.04] },
    aim: { wink: 1, press: 0.35, browR: 0.45, browL: -0.45, head: [0, 0, 0.05] }, write: { press: 0.30, browL: 0.22, browR: 0.22, head: [0, 0, 0.02] }, think: { browL: 0.55, browR: 0.10, press: 0.45, squint: 0.12, head: [-0.02, 0, 0.06] }, annoyed: { heavy: 0.48, press: 0.60, mad: 0.28, browL: 0.55, frown: 0.22, head: [0.02, 0, -0.03] },
    // busy isn't annoyed: her brows lie level, her lids are only as low as her eyes · soft: she's chewing, and it's good · held: a smile she doesn't let out, for nobody but the pigeon
    busy: { sad: 0.95, wide: 0.42, smile: 0.24, browL: 0.12, browR: 0.22, head: [-0.05, 0, 0] }, soft: { smile: 0.46, sad: 0.50, squint: 0.16, browL: 0.24, browR: 0.46, head: [-0.02, 0, 0.04] }, held: { smile: 0.62, press: 0.55, sad: 0.44, squint: 0.24, browL: 0.34, browR: 0.54, head: [0, 0, 0.02] },
    oh: { wide: 0.45, browL: 0.65, browR: 0.65, oo: 0.12, head: [0, 0, 0.05] },
};
const STEP = { stride: 0.42, lift: 0.024, bob: 0.005, sway: 0.006, roll: 0.012, wide: 0.044, out: 0.10, long: 0.35 };
const _a = new V(), _b = new V();
class Platz extends Folk {
    constructor() { super(models.fivePlatz, { name: "Platz", still: "stand", seat: "sit", mood: "level", eager: 0.9, moods: MOODS, step: STEP, poses: Object.fromEntries(Object.entries(POSES).map(([k, p]) => [k, { ...p }])) }); this.has = {}; this.holds({}); }
    coat(n, carry = false) { this.undone = n; if (carry && !this.fold) { this.fold = thing("fold"); this.obj.add(this.fold); } if (this.fold) this.fold.visible = !!carry; return this.wear({ coat: n < 3, front0: n < 1, front1: n < 2, lapel1: n === 1, lapel2: n === 2, vest: n > 0, vestarms: n === 3, thighs: n === 3, scarf: n < 3, ruler: n < 3 && !this.has.rule }); }
    shoes(on = true) { return this.wear({ shoes: !!on, socks: !on }); }
    holds(o) { const h = Object.assign(this.has, o); return this.wear({ pen: !!h.pen, capon: h.pen === "cap", capoff: h.pen === "open", book: h.book === "open", shut: h.book === "shut", rule: !!h.rule, ruler: !(this.undone >= 3) && !h.rule }); }
    in(car, seat = "passenger") { this.obj.position.set(0, 0, 0); this.obj.rotation.set(0, 0, 0); car[seat].add(this.obj); this.rim = car.rim.clone().sub(new V().addVectors(car[seat].position, car.B.body.position)); this.pose(seat === "driver" ? "wheel" : "ride", 0); this.update(0, { sit: true }); return this; }
    update(dt, o) { this.lift = -(this.cur.down || 0); super.update(dt, o); if (this.fold && this.fold.visible) { const a = this.B.foreL, b = this.B.handL; this.obj.updateWorldMatrix(true, true); this.obj.worldToLocal(a.getWorldPosition(_a)); this.obj.worldToLocal(b.getWorldPosition(_b)); this.fold.position.lerpVectors(_a, _b, 0.45); const d = _b.sub(_a); this.fold.rotation.set(0, Math.atan2(-d.z, d.x) + (d.x < 0 ? Math.PI : 0), 0); this.fold.rotation.z = Math.atan2(d.y, Math.hypot(d.x, d.z)) * (d.x < 0 ? -0.7 : 0.7); } }
    get steer() { return this.steer_ || 0; } set steer(v) { this.steer_ = v; }
}
export const platz = () => new Platz();
/** Lulu in Platz's car: her own way of driving, only lower down */
export function luluIn(l, car, seat = "driver") {
    const D = l.def.poses, n = seat === "driver" ? "drive" : "platzride", low = { hips: [0, -0.605, 0], spine: [0.05, 0, 0], chest: [0.05, 0, 0], head: [-0.08, 0, 0], fL: [0.085, -0.02, 0.545, 0.05, -0.3], fR: [-0.085, -0.02, 0.545, -0.05, -0.3] };
    if (n === "drive") D.platzdrive = { ...D.drive, ...low }; else D.platzride = { sit: true, ...low, ...both(g => ({ h: [g * 0.10, 0.455, 0.290], e: [g, -0.2, -0.6], f: [-0.5 * g, 0, 0.8], p: [-0.1 * g, -1, 0], g: 0.25 })) };
    l.still_ = true; l.obj.position.set(0, 0, 0); l.obj.rotation.set(0, 0, 0); car[seat].add(l.obj); l.obj.scale.setScalar(0.94); if (l.B.hair) l.B.hair.scale.setScalar(0.88); l.rim = car.rim.clone().sub(new V().addVectors(car[seat].position, car.B.body.position)); l.pose(n === "drive" ? "platzdrive" : n, 0); l.update(0, { sit: true }); return l;
}

/** a checked cloth over somebody's knees, as she sits right now: spread(p) → a Mesh, already a child of p.obj. p: any of the story's people. colours: [white, red] */
export function spread(p, colours = ["#fffdf6", "#c9483c"], w = 0.46, d = 0.36, z0 = null, high = 0.20) {      // (high: how far above her hips a lap can still be: on a curb the knees are up)
    const m = p.bodyMesh, ix = m.geometry.index.array, C = 0.02, N = 34, x0 = -N * C / 2, H = new Float32Array(N * N).fill(-9), at = new Map(), v = new V(), inv = new THREE.Matrix4(); p.obj.updateWorldMatrix(true, true); p.obj.updateMatrixWorld(true); inv.copy(p.obj.matrixWorld)          /* (skin asks for the second one: in a car that isn't at 0 the cloth lay in the street) */.invert().multiply(m.matrixWorld);
    const P = i => { let q = at.get(i); if (!q) { m.getVertexPosition(i, v); v.applyMatrix4(inv); at.set(i, q = [v.x, v.y, v.z]); } return q; }, hips = p.def.poses[p.cur.name].hips[1] + p.at0.hips.y, top = hips + high; let front = -1;
    for (let i = 0; i < ix.length; i += 3) { const a = P(ix[i]), b = P(ix[i + 1]), c = P(ix[i + 2]); if (Math.max(a[1], b[1], c[1]) > top || Math.min(a[2], b[2], c[2]) < 0.02 || Math.max(a[1], b[1], c[1]) < hips - 0.12) continue; const n = Math.min(12, Math.ceil(Math.max(Math.hypot(a[0] - b[0], a[2] - b[2]), Math.hypot(a[0] - c[0], a[2] - c[2]), Math.hypot(c[0] - b[0], c[2] - b[2])) / C) + 1); for (let j = 0; j <= n; j++) for (let k = 0; k <= n - j; k++) { const u = j / n, q = k / n, r = 1 - u - q, x = Math.floor((a[0] * u + b[0] * q + c[0] * r - x0) / C), z = Math.floor((a[2] * u + b[2] * q + c[2] * r) / C), y = a[1] * u + b[1] * q + c[1] * r; if (x >= 0 && x < N && z >= 0 && z < N && y > H[z * N + x]) H[z * N + x] = y; } }
    // (it lies on what's highest round about, hangs where there's nothing under it, and is never pulled tight)
    const K = H.slice(); for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { let s = -9; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const X = x + a, Z = z + b; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const h = H[Z * N + X], r = Math.hypot(a, b) * C; if (h > -5) s = Math.max(s, h - r * (r > 0.03 ? 1.5 : 0.1) + (r > 0.03 ? 0.042 : 0)); } K[z * N + x] = s; }
    for (let t = 0; t < 2; t++) { const L = K.slice(); for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) { const q = z * N + x, m4 = (L[q - 1] + L[q + 1] + L[q - N] + L[q + N]) / 4; if (m4 > -4) K[q] = Math.max(L[q], m4); } }
    const h = (x, z) => { const a = clamp((x - x0) / C - 0.5, 0, N - 1.01), b = clamp(z / C - 0.5, 0, N - 1.01), i = Math.floor(a), j = Math.floor(b), u = a - i, q = b - j; return (K[j * N + i] * (1 - u) + K[j * N + i + 1] * u) * (1 - q) + (K[(j + 1) * N + i] * (1 - u) + K[(j + 1) * N + i + 1] * u) * q; };
    const nx = 22, nz = 17, z1 = z0 === null ? 0.10 : z0, g = new THREE.BufferGeometry(), pos = [], uv = [], id = [], floor = hips - 0.13;
    for (let j = 0; j <= nz; j++) { let z = z1 + d * j / nz; for (let i = 0; i <= nx; i++) { const x = (i / nx - 0.5) * w; pos.push(x, Math.max(floor - 0.02 * ((i + j) % 3), h(x, z)) + 0.008 + 0.0025 * sin(x * 41 + z * 23), z); uv.push((x + 1) * 2.1, 14.6 + j / nz * 0.8 * d / 0.36 * 0.36); } }
    // (what hangs is as long as what lies: pull each row in until its squares are square again)
    const at_ = (i, j) => (j * (nx + 1) + i) * 3, fixd = (a, b, l, ax) => { const dy = pos[b + 1] - pos[a + 1], q = Math.sqrt(Math.max(l * l * 0.12, l * l - dy * dy)); return ax ? q : q; };
    for (let j = 0; j <= nz; j++) for (const s of [1, -1]) for (let k = 1; k <= nx / 2; k++) { const a = at_(nx / 2 + s * (k - 1), j), b = at_(nx / 2 + s * k, j); pos[b] = pos[a] + s * fixd(a, b, w / nx, 1); }
    for (let i = 0; i <= nx; i++) for (let j = 1; j <= nz; j++) { const a = at_(i, j - 1), b = at_(i, j); pos[b + 2] = pos[a + 2] + fixd(a, b, d / nz); }
    for (let i = 0; i < pos.length; i += 3) pos[i + 1] = Math.max(pos[i + 1], h(pos[i], pos[i + 2]) + 0.008);          // (it has moved in: nothing underneath may look through)
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; id.push(a, c, b, b, c, e); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("stuff", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(0.62), 3)); g.setIndex(id); g.computeVertexNormals(); const o = new THREE.Mesh(g, cloth_(colours)); o.name = "Napkin"; o.castShadow = o.receiveShadow = true; o.userData.height = h; p.obj.add(o); return o;
}
const cl_ = new Map(), cloth_ = c => { const k = c.join(); if (!cl_.has(k)) { const m = folkMaterial({ a: c[0], b: c[1] }).clone(); m.onBeforeCompile = folkMaterial({ a: c[0], b: c[1] }).onBeforeCompile; m.customProgramCacheKey = folkMaterial({ a: c[0], b: c[1] }).customProgramCacheKey; m.side = THREE.DoubleSide; cl_.set(k, m); } return cl_.get(k); };

// ───────────── her things ─────────────
function mesh(src, name, style = 0) { let g; src.traverse(o => { if (o.isMesh) g = o.geometry; }); if (!g.attributes.stuff) { g.setAttribute("stuff", g.attributes.uv); g.deleteAttribute("uv"); } g.userData.kept = true; const m = new THREE.Mesh(g, folkMaterial(style)); m.name = name; m.castShadow = m.receiveShadow = true; return m; }
export const thing = (name, style) => mesh(models["fivePlatz" + up(name)], "Platz" + up(name), style || (name === "belt" ? { d: "#ffffff" } : 0));
/** the whole sandwich, cut in the middle: { obj, cut(gap in metres), half: [hers, the other one] } */
export function lunch(gap = 0.004) { const obj = new THREE.Group(), a = thing("lunch"), b = thing("lunch"); obj.name = "Lunch"; b.rotation.y = Math.PI; obj.add(a, b); const L = { obj, half: [a, b], cut(g) { a.position.x = -g / 2; b.position.x = g / 2; return L; } }; return L.cut(gap); }
/** what stands on the back seat, and the glass between the seats: { blanket, kettle, plant, belt, glass, book, signs } */
export function settle(car) {
    const T = {}, put = (n, to, x, y, z, ry = 0) => { const m = T[n] = thing(n); m.position.set(x, y, z); m.rotation.y = ry; to.add(m); return m; }, B = car.back;
    put("blanket", B, 0.355, 0, -0.030); put("kettle", B, 0.045, 0, -0.010, 0.5); put("plant", B, -0.330, 0, 0.010); put("belt", B, -0.330, 0.004, 0.010); const b = car.B.body, w = (m, x, y, z) => m.position.set(x, y, z).sub(b.position); w(put("glass", b, 0, 0, 0), 0, 0.262, 0.115); w(put("book", b, 0, 0, 0, 0), -0.05, 0.934, 0.640); w(put("signs", b, 0, 0, 0), 0, 0.506, -1.285); return T;
}
/** the pigeon: it nods when it walks, looks at crumbs, and at her. peck() · look(point) · update(dt, { walk }) */
export function pigeon() {
    const obj = new THREE.Group(), b = mesh(models.fivePigeonBody, "PigeonBody"), h = mesh(models.fivePigeonHead, "PigeonHead"), l = mesh(models.fivePigeonLegs, "PigeonLegs"), n = new THREE.Group(), q = new THREE.Group(); obj.name = "Pigeon"; n.add(h); q.position.y = 0.06; b.position.y = -0.06; q.add(b, n); obj.add(l, q); let t = 9 * Math.random(), pk = 0, at = null, yaw = 0, pit = 0, want = [0, 0], next = 0; const v = new V();
    const P = { obj, peck(times = 2) { pk = times * 0.42; return P; }, look(p) { at = p; return P; }, update(dt, o = {}) {
        t += dt; next -= dt; if (next <= 0) { next = 0.35 + 1.5 * Math.random(); want = [(Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.4]; }          // (in jerks, as they do)
        let [y, p] = want; if (at) { obj.updateWorldMatrix(true, false); obj.worldToLocal(v.copy(at.isObject3D ? at.getWorldPosition(v) : at)); v.y -= 0.152; v.z -= 0.068; y = clamp(Math.atan2(v.x, v.z), -2, 2); p = clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.9, 0.9); y += want[0] * 0.15; } const k = dt ? 1 - Math.exp(-dt * 26) : 1; yaw += (y - yaw) * k; pit += (p - pit) * k;
        let d = 0; if (pk > 0) { pk -= dt; d = Math.abs(sin(pk / 0.42 * Math.PI)); } const w = o.walk ? (t * 3.4) % 1 : 0; q.rotation.x = d * 0.80; n.position.set(0, 0.092 - 0.012 * d, 0.068 + 0.020 * d + (o.walk ? 0.016 * (w < 0.3 ? w / 0.3 : 1 - (w - 0.3) / 0.7) : 0)); n.rotation.set(pit * (1 - d) + d * 0.75, yaw * (1 - d), 0, "YXZ"); return P; } }; return P.update(0);
}
