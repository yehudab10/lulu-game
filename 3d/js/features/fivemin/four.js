// features/fivemin/four.js — THE FOUR and PLATZ, a first sketch (season 2): peg() · winston() · connie() · gus() · platz(). How they're made: 3d/blender/fivemin/four.py. Not used by anything in the game yet.
import { registerModels, ensureModels, models } from "../../models.js";
import { Folk } from "./acting.js";
const KEY = { peg: "fivePeg", winston: "fiveWinston", connie: "fiveConnie", gus: "fiveGus", platz: "fivePlatz" };
registerModels(Object.fromEntries(Object.entries(KEY).map(([k, m]) => [m, "fivemin/" + k])));
export const ready4 = (...who) => ensureModels((who.length ? who : Object.keys(KEY)).map(k => KEY[k]));
const STEP = { stride: 0.50, lift: 0.030, bob: 0.010, sway: 0.016, roll: 0.036, wide: 0.050, out: 0.18, long: 0.35 }, both = f => ({ L: f(1), R: f(-1) });
/** everybody's: standing, walking, sitting on a chair 0.47 high. o: the skeleton's numbers (four.py › bones_) */
const base = ({ hip, x, y, tall }) => { const st = both(g => ({ h: [g * (x + 0.085), hip + 0.03, 0.05], e: [g * 0.7, -0.1, -1], g: 0.28, free: true })), s0 = { sit: true, hips: [0, 0.545 - hip, 0], spine: [0.03, 0, 0], chest: [0.06, 0, 0], neck: [0.02, 0, 0], head: [-0.07, 0, 0], fL: [0.085, 0, 0.36 * tall, 0.14, 0], fR: [-0.085, 0, 0.33 * tall, -0.14, 0] }, lap = both(g => ({ h: [g * 0.10, 0.665, 0.26], e: [g, -0.2, -0.6], f: [-0.6 * g, -0.15, 0.7], p: [0, -1, -0.2], g: 0.3 }));
    return { stand: { spine: [0.03, 0, 0], chest: [0.05, 0, 0], head: [-0.06, 0, 0], fL: [0.075, 0, 0.02, 0.22, 0], fR: [-0.075, 0, -0.01, -0.24, 0], ...st }, walk: { spine: [0.04, 0, 0], ...st }, sit: { ...s0, ...lap } }; };
const mood = { warm: { smile: 0.95, squint: 0.22, browL: 0.35, browR: 0.35, head: [-0.02, 0, 0.06] }, brood: { press: 0.35, browL: 0.55, browR: 0.80, sad: 0.45, head: [-0.02, 0, 0] }, roar: { laugh: 1, smile: 0.4, squint: 0.75, browL: 0.55, browR: 0.55, head: [-0.10, 0, 0.05] }, hurt: { frown: 0.75, press: 0.25, sad: 0.85, browL: 0.25, browR: 0.25, head: [0.02, 0, -0.05] }, level: { press: 0.30, heavy: 0.16, browL: -0.12, browR: -0.12, head: [0, 0, 0] }, sure: { smile: 0.34, press: 0.20, heavy: 0.08, head: [0, 0, 0.02] }, aim: { press: 0.45, browL: 0.55, browR: 0.55, head: [0, 0, 0.05] } };
const def = (name, m, J, poses = {}) => ({ name, still: "stand", seat: "sit", mood: m, eager: 1, moods: mood, step: STEP, poses: { ...base(J), ...poses } });
const DEF = { peg: def("Peg", "warm", { hip: 0.655, x: 0.139, tall: 0.90 }), winston: def("Winston", "brood", { hip: 0.960, x: 0.188, tall: 1.25 }), connie: def("Connie", "roar", { hip: 0.780, x: 0.205, tall: 1 }), gus: def("Gus", "hurt", { hip: 0.735, x: 0.168, tall: 0.95 }), platz: def("Platz", "level", { hip: 0.735, x: 0.149, tall: 0.95 }) };
const make = k => () => new Folk(models[KEY[k]], DEF[k]);
export const peg = make("peg"), winston = make("winston"), connie = make("connie"), gus = make("gus"), platz = make("platz"), poses4 = DEF;
