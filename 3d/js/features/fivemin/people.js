// features/fivemin/people.js — THE PEOPLE OF STORY MODE. One function a person: `await ready("mirel")`, then
//   const m = mirel(); scene.add(m.obj); m.update(dt, { walk: metres a second, talk: true, sit: true });
//   m.pose("up"); m.feel("proud"); m.look(point | Object3D | null); m.act("laugh"); m.wear({ bag: false }); m.socket("handR").add(thing)
// She stands on y = 0 and looks along +z, as everybody in this game. How it works: acting.js. How they're made: 3d/blender/fivemin/.
// A pose, in her own metres (her left is +x): hips moved, turn / spine / chest / neck / head [nod, turn, tilt]; L, R: the wrist's place h, where the elbow points e, where the fingers point f,
// where the palm looks p, how far the hand is shut g (ix the first finger, th the thumb), `in`: "head" (it goes along with the head), free: swings when she walks; fL, fR: a foot [x, up, z, turned out, heel up].
// Lulu also: lulu({ outfit, hair, color }) (left out: as in the save) · l.drive(ctx.car), l.steer, l.leave() · l.hand / l.hand2 = { x, y, z, w: 0…1, left } in world metres · update's wind: metres a second from in front, or [x, y, z].
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { Folk, MOODS } from "./acting.js";
import { Story, preload } from "./lulu.js";
registerModels({ fiveMirel: "fivemin/mirel", fiveBubbe: "fivemin/bubbe", fiveLulu: "fivemin/lulu" });
const KEY = { mirel: "fiveMirel", bubbe: "fiveBubbe", lulu: "fiveLulu" };
export const ready = (...who) => { if (!who.length) who = Object.keys(KEY); return Promise.all([ensureModels(who.map(k => KEY[k])), who.includes("lulu") ? preload() : null]); };          // (Lulu: her clothes, too)
const sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = x => Math.min(1, Math.max(-1, x));

// ───────────── MIREL, 83 ─────────────
// She stands as if somebody were about to take her picture: one foot in front, turned out (the ankles), the bag on her arm, her back a little round and her chin up all the same.
const BACK = { spine: [0.09, 0, 0], chest: [0.15, 0, 0], neck: [0.02, 0, 0], head: [-0.24, 0, 0] }, ON_ARM = { h: [0.185, 0.80, 0.185], e: [0.8, -0.5, -0.6], f: [-0.75, 0.05, 0.6], p: [-0.2, -0.95, -0.2], g: 0.35 }, FEET = { fL: [0.030, 0, 0.060, 0.50, 0], fR: [-0.050, 0, -0.025, -0.45, 0] };
const SEAT = { sit: true, hips: [0, -0.315, 0], spine: [0.05, 0, 0], chest: [0.10, 0, 0], neck: [0.02, 0, 0], head: [-0.17, 0, 0], fL: [0.045, 0, 0.315, 0.05, 0], fR: [-0.045, 0, 0.300, -0.05, 0], bag: [0, 0.725, 0.185, -0.08, 0, 0] }, ON_BAG = { L: { h: [0.105, 0.615, 0.165], e: [1, -0.4, -0.5], f: [-0.8, -0.25, 0.5], p: [-0.2, -0.9, -0.3], g: 0.3 }, R: { h: [-0.105, 0.625, 0.165], e: [-1, -0.4, -0.5], f: [0.8, -0.2, 0.5], p: [0.2, -0.9, -0.3], g: 0.3 } };
const MIREL = {
    name: "Mirel", still: "stand", seat: "sit", mood: "proud", eager: 1, step: { stride: 0.46, lift: 0.035, bob: 0.008, sway: 0.016, roll: 0.035, wide: 0.026, out: 0.16 },
    poses: {
        stand: { ...BACK, ...FEET, turn: [0, 0.10, 0.02], hips: [-0.012, 0, 0], L: ON_ARM, R: { h: [-0.02, 0.815, 0.225], e: [-0.9, -0.5, -0.4], f: [0.85, -0.15, 0.25], p: [0.1, -0.8, -0.55], g: 0.35 } },
        // (on the white line, in the beam: one hand up, flat. It isn't a request.)
        stop: { ...BACK, ...FEET, turn: [0, 0, 0], L: ON_ARM, R: { h: [-0.17, 1.02, 0.29], e: [-1, -0.6, -0.3], f: [-0.05, 1, 0.05], p: [0, 0, 1], g: 0.04, th: 0.1 }, head: [-0.28, 0, 0] },
        walk: { ...BACK, L: ON_ARM, R: { h: [-0.215, 0.66, 0.02], e: [-0.5, 0, -1], g: 0.3, free: true } },
        // the bag on one hip, the other hand at her hair: is it still sitting?
        hair: { ...BACK, ...FEET, turn: [0, 0.16, 0.03], L: ON_ARM, R: { in: "head", h: [-0.215, 1.27, 0.075], e: [-1, -0.55, 0.1], f: [0.25, 0.9, -0.1], p: [0.85, 0, -0.35], g: 0.22 }, head: [-0.16, 0.12, -0.12], live(S, t) { S.R.h[1] += 0.013 * Math.abs(sin(t * 3.4)); S.head[1] += 0.05 * sin(t * 1.7); } },
        // rubbing something clean with her sleeve: a pair of spectacles, the clasp, a pane. It's never clean.
        polish: { ...BACK, ...FEET, spine: [0.12, 0, 0], chest: [0.2, 0, 0], head: [0.10, 0, 0], L: { h: [0.075, 0.86, 0.20], e: [0.9, -0.6, -0.3], f: [-0.75, 0.25, 0.6], p: [-0.3, 0.8, -0.4], g: 0.55 }, R: { h: [-0.065, 0.885, 0.235], e: [-0.9, -0.5, -0.3], f: [0.8, 0.1, 0.4], p: [0.2, -0.9, -0.2], g: 0.75 }, bag: "armL", live(S, t) { const a = t * 9; S.R.h[0] += 0.022 * cos(a); S.R.h[1] += 0.010 * sin(a); S.R.h[2] += 0.008 * sin(a * 0.5); } },
        // one short laugh, and her hand is over it already
        laugh: { ...BACK, ...FEET, spine: [0.02, 0, 0], chest: [0.05, 0, 0], L: ON_ARM, R: { in: "head", h: [-0.075, 1.085, 0.295], e: [-1, -0.8, 0], f: [0.90, 0.42, -0.05], p: [0.25, 0.05, -0.95], g: 0.12 }, live(S, t) { const k = Math.exp(-t * 0.8); S.chest[0] += 0.035 * sin(t * 21) * k; S.head[0] -= 0.05 * k; } },
        button: { ...BACK, ...FEET, chest: [0.17, 0, 0], head: [0.14, 0, 0], L: { h: [0.085, 0.865, 0.190], e: [1, -0.5, -0.2], f: [-0.75, 0.2, 0.35], p: [-0.35, 0, -0.95], g: 0.45, ix: 0.6 }, R: { h: [-0.055, 0.860, 0.205], e: [-1, -0.5, -0.2], f: [0.75, 0.2, 0.35], p: [0.35, 0, -0.95], g: 0.45, ix: 0.5 }, bag: "armL", live(S, t) { const d = -0.128 * Math.min(2, Math.floor(t / 0.75)); S.L.h[1] += d; S.R.h[1] += d + 0.010 * sin(t * 13); S.R.h[2] += 0.007 * sin(t * 13 + 1); S.head[0] -= d * 0.4; } },
        // up at the light, a hand over her eyes; she counts
        up: { ...BACK, ...FEET, spine: [0.02, 0, 0], chest: [0, 0, 0], neck: [-0.10, 0, 0], head: [-0.42, 0, 0], L: ON_ARM, R: { in: "head", h: [-0.175, 1.325, 0.215], e: [-1, -0.7, 0.1], f: [0.85, 0.20, 0.35], p: [0.1, -0.9, -0.2], g: 0.08 } },
        // she points with the bag
        point: { ...BACK, fL: [0.05, 0, 0.01, 0.3, 0], fR: [-0.045, 0, 0.09, -0.12, 0], spine: [0.10, 0.12, 0], chest: [0.12, 0.2, 0], L: { h: [0.195, 0.72, 0.09], e: [0.8, 0, -1], g: 0.6 }, R: { h: [-0.13, 0.94, 0.335], e: [-0.8, -0.6, 0], f: [0.05, 0.12, 1], p: [0.9, -0.1, 0], g: 0.95, th: 0.9 }, bag: "handR", live(S, t) { const k = Math.exp(-t * 2.2); S.R.h[1] += 0.06 * k * sin(t * 11); S.R.h[2] += 0.02 * k * sin(t * 11 + 1); } },
        wave: { ...BACK, ...FEET, L: ON_ARM, R: { h: [-0.235, 1.245, 0.12], e: [-1, -0.3, 0.1], f: [-0.10, 1, 0.05], p: [0, 0, 1], g: 0.06 }, live(S, t) { const a = sin(t * 7); S.R.h[0] += 0.045 * a; S.R.f[0] = -0.10 + 0.35 * a; } },
        look: { ...BACK, ...FEET, head: [0.10, -0.55, 0.05], L: ON_ARM, R: { h: [-0.02, 0.815, 0.225], e: [-0.9, -0.5, -0.4], f: [0.85, -0.15, 0.25], p: [0.1, -0.8, -0.55], g: 0.35 } },
        bow: { ...BACK, ...FEET, spine: [0.30, 0, 0], chest: [0.30, 0, 0], head: [-0.30, 0, 0], L: { ...ON_ARM, h: [0.17, 0.72, 0.27] }, R: { h: [-0.17, 0.72, 0.29], e: [-1, -0.3, -0.4], f: [0.2, -0.1, 1], p: [0.4, -0.9, 0], g: 0.3 } },
        // a knock that isn't one: the hand is up, and stays up
        knock: { ...BACK, ...FEET, L: ON_ARM, R: { h: [-0.19, 1.06, 0.255], e: [-1, -0.9, 0], f: [0.10, 0.85, 0.40], p: [0.25, -0.35, 0.85], g: 0.85, th: 0.6 }, head: [-0.12, 0, 0] },
        sit: { ...SEAT, ...ON_BAG },
        lookSit: { ...SEAT, ...ON_BAG, head: [0.02, -0.62, 0.05] },
        // the windshield from the inside, with her sleeve
        wipe: { ...SEAT, ...ON_BAG, spine: [0.14, 0, 0], chest: [0.16, 0.10, 0], R: { h: [-0.06, 0.84, 0.36], e: [-1, -0.6, -0.1], f: [0.1, 0.8, 0.5], p: [0, -0.4, 0.95], g: 0.7 }, live(S, t) { const a = t * 6.5; S.R.h[0] += 0.075 * cos(a); S.R.h[1] += 0.045 * sin(a); S.chest[1] += 0.05 * cos(a); } },
        // across to the wheel: long, short, short
        horn: { ...SEAT, ...ON_BAG, spine: [0.12, 0.10, -0.10], chest: [0.12, 0.25, -0.12], L: { h: [0.40, 0.70, 0.27], e: [0.4, -1, -0.3], f: [0.75, 0.1, 0.65], p: [0.2, -0.75, 0.6], g: 0.1 }, live(S, t) { const q = t % 2.6, on = q > 0.25 && q < 1.05 || q > 1.25 && q < 1.42 || q > 1.62 && q < 1.8; if (on) { S.L.h[1] -= 0.028; S.L.h[2] += 0.02; } } },
        // the little mirror in the visor
        mirror: { ...SEAT, ...ON_BAG, head: [-0.12, -0.10, 0.06], R: { in: "head", h: [-0.215, 1.27, 0.085], e: [-1, -0.6, 0.2], f: [0.25, 0.9, -0.1], p: [0.85, 0, -0.35], g: 0.25 }, live(S, t) { S.R.h[1] += 0.014 * Math.abs(sin(t * 3)); S.head[1] += 0.07 * sin(t * 1.5); } },
        clasp: { ...SEAT, ...ON_BAG, head: [0.20, 0, 0], chest: [0.17, 0, 0], R: { h: [-0.045, 0.645, 0.205], e: [-1, -0.5, -0.4], f: [0.65, -0.55, 0.4], p: [0.1, -0.8, -0.5], g: 0.6 }, live(S, t) { S.R.h[0] += 0.020 * cos(t * 9); S.R.h[2] += 0.012 * sin(t * 9); } },
        laughSit: { ...SEAT, ...ON_BAG, chest: [0.02, 0, 0], R: { in: "head", h: [-0.075, 1.085, 0.295], e: [-1, -0.8, 0], f: [0.90, 0.42, -0.05], p: [0.25, 0.05, -0.95], g: 0.12 }, live(S, t) { S.chest[0] += 0.035 * sin(t * 21) * Math.exp(-t * 0.8); } },
    },
    acts: { laugh: { pose: "laugh", face: "laugh", secs: 1.5, in: 0.22 }, laughSit: { pose: "laughSit", face: "laugh", secs: 1.5, in: 0.22 }, hair: { pose: "hair", face: "smile", secs: 2.4 }, hairSit: { pose: "mirror", face: "smile", secs: 2.6 }, wipe: { pose: "polish", face: "calm", secs: 2.4 }, wipeSit: { pose: "wipe", face: "angry", secs: 2.4 }, look: { pose: "look", face: "shut", secs: 2.2 }, lookSit: { pose: "lookSit", face: "shut", secs: 2.4 }, bow: { pose: "bow", secs: 0.9, in: 0.35 }, horn: { pose: "horn", face: "proud", secs: 2.6 }, knock: { pose: "knock", face: "shut", secs: 3 }, button: { pose: "button", face: "calm", secs: 2.6 }, stop: { pose: "stop", face: "proud", secs: 2.5 } },
};
export function mirel() { return new Folk(models.fiveMirel, MIREL); }

// ───────────── BUBBE ─────────────
// Round and quick; her hands are never empty for long, and when somebody looks at her too closely one of them goes to her ear.
const R0 = { spine: [0.05, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.08, 0, 0], fL: [0.085, 0, 0.02, 0.28, 0], fR: [-0.085, 0, -0.005, -0.28, 0] }, BELLY = { L: { h: [0.095, 0.690, 0.245], e: [1, -0.3, -0.5], f: [-0.85, 0.15, 0.35], p: [-0.35, -0.1, -0.95], g: 0.35 }, R: { h: [-0.105, 0.705, 0.260], e: [-1, -0.3, -0.5], f: [0.85, 0.10, 0.30], p: [0.3, -0.1, -0.95], g: 0.3 } };
const DISH = { L: { h: [0.222, 0.712, 0.245], e: [1, -0.6, -0.5], f: [-0.25, -0.15, 0.95], p: [-0.85, 0.45, -0.15], g: 0.18, th: 0.5 }, R: { h: [-0.222, 0.712, 0.245], e: [-1, -0.6, -0.5], f: [0.25, -0.15, 0.95], p: [0.85, 0.45, -0.15], g: 0.18, th: 0.5 }, bag: [0, 0.690, 0.345] };
const B1 = { sit: true, hips: [0, -0.215, 0], spine: [0.04, 0, 0], chest: [0.05, 0, 0], head: [-0.07, 0, 0], fL: [0.092, 0, 0.268, 0.16, 0], fR: [-0.092, 0, 0.260, -0.16, 0] }, B2 = { L: { h: [0.080, 0.520, 0.262], e: [1, -0.3, -0.5], f: [-0.80, -0.10, 0.55], p: [-0.15, -0.95, -0.25], g: 0.3 }, R: { h: [-0.085, 0.530, 0.268], e: [-1, -0.3, -0.5], f: [0.80, -0.10, 0.55], p: [0.15, -0.95, -0.25], g: 0.3 } };
const BUBBE = {
    name: "Bubbe", still: "stand", seat: "sit", mood: "warm", eager: 1.25, step: { stride: 0.40, lift: 0.030, bob: 0.010, sway: 0.030, roll: 0.075, wide: 0.070, out: 0.22 },
    poses: {
        stand: { ...R0, ...BELLY },
        // the window, both arms out: come here, take, sit, eat
        arms: { ...R0, spine: [0.10, 0, 0], chest: [0.08, 0, 0], L: { h: [0.345, 0.900, 0.215], e: [0.6, -1, -0.5], f: [0.40, 0.35, 0.85], p: [-0.55, 0.80, 0.1], g: 0.10 }, R: { h: [-0.345, 0.900, 0.215], e: [-0.6, -1, -0.5], f: [-0.40, 0.35, 0.85], p: [0.55, 0.80, 0.1], g: 0.10 }, live(S, t) { const a = Math.max(0, sin(t * 5.2)) * 0.028; for (const s of "LR") { S[s].h[1] += a; S[s].h[2] -= a * 0.8; } S.head[2] += 0.05 * sin(t * 2.6); } },
        walk: { ...R0, L: { h: [0.255, 0.640, 0.09], e: [0.7, 0.1, -1], g: 0.45, free: true }, R: { h: [-0.255, 0.640, 0.09], e: [-0.7, 0.1, -1], g: 0.45, free: true } },
        wave: { ...R0, ...BELLY, R: { h: [-0.285, 1.110, 0.125], e: [-1, -0.4, 0.1], f: [-0.15, 1, 0.1], p: [0, 0, 1], g: 0.05 }, live(S, t) { const a = sin(t * 9); S.R.h[0] += 0.05 * a; S.R.f[0] = -0.15 + 0.4 * a; S.chest[2] += 0.03 * a; } },
        dish: { ...R0, ...DISH, chest: [0, 0, 0] },
        // here, take
        give: { ...R0, spine: [0.16, 0, 0], chest: [0.14, 0, 0], head: [-0.22, 0, 0], L: { ...DISH.L, h: [0.222, 0.775, 0.345] }, R: { ...DISH.R, h: [-0.222, 0.775, 0.345] }, bag: [0, 0.755, 0.445, 0.30], live(S, t) { const a = 0.012 * sin(t * 4); S.bag = [0, 0.755, 0.445 + a, 0.30]; S.L.h[2] += a; S.R.h[2] += a; } },
        // "These aren't mine, sweetheart."
        ear: { ...R0, ...BELLY, head: [0.02, -0.16, 0.10], L: { in: "head", h: [0.250, 0.985, 0.088], e: [0.9, -0.8, 0.1], f: [-0.30, 0.92, -0.28], p: [-0.80, -0.35, -0.45], g: 0.45, ix: 0.34, th: 0.75 }, live(S, t) { S.L.h[2] += 0.004 * sin(t * 3.1); S.L.h[1] += 0.003 * sin(t * 2.3); } },
        // an umbrella over something that isn't her
        umbrella: { ...R0, spine: [0.07, -0.10, -0.06], chest: [0.05, -0.08, -0.06], R: { h: [-0.345, 0.890, 0.215], e: [-0.6, -1, -0.4], f: [-0.45, 0.10, 0.88], p: [0.88, 0.05, 0.45], g: 0.85, th: 0.8 }, L: { h: [0.055, 0.860, 0.215], e: [1, -0.7, -0.3], f: [-0.60, 0.65, 0.25], p: [-0.35, -0.1, -0.95], g: 0.7 }, live(S, t) { S.R.h[0] += 0.012 * sin(t * 2.1); S.R.h[1] += 0.008 * sin(t * 3.7); S.chest[2] += 0.02 * sin(t * 1.3); } },
        phone: { ...R0, ...BELLY, head: [0.02, 0.04, -0.09], L: { in: "head", h: [0.232, 1.050, -0.010], e: [1, -0.9, -0.3], f: [-0.05, 0.42, 0.90], p: [-0.98, 0.1, -0.05], g: 0.62, th: 0.5 } },
        // one finger: you're listening?
        wag: { ...R0, ...BELLY, R: { h: [-0.250, 0.965, 0.215], e: [-1, -0.9, -0.1], f: [0.05, 0.98, 0.18], p: [0.30, -0.2, 0.93], g: 0.95, ix: 0.02, th: 0.8 }, live(S, t) { S.R.h[0] += 0.014 * sin(t * 8); S.R.f[0] = 0.05 + 0.22 * sin(t * 8); } },
        // go, go home
        shoo: { ...R0, ...BELLY, spine: [0.09, 0, 0], L: { h: [0.165, 0.80, 0.29], e: [1, -0.6, -0.4], f: [0, 0.2, 1], p: [0, -0.95, 0.2], g: 0.1 }, R: { h: [-0.165, 0.80, 0.29], e: [-1, -0.6, -0.4], f: [0, 0.2, 1], p: [0, -0.95, 0.2], g: 0.1 }, live(S, t) { const a = sin(t * 7); for (const s of "LR") { S[s].f = [0, 0.05 + 0.75 * a, 1 - 0.3 * Math.abs(a)]; S[s].p = [0, -1 + 0.3 * Math.abs(a), 0.05 + 0.75 * a]; } } },
        // both hands on her cheeks
        oy: { ...R0, head: [0.03, 0, 0.06], L: { in: "head", h: [0.165, 0.975, 0.215], e: [0.9, -0.9, 0], f: [-0.02, 0.96, -0.25], p: [-0.88, 0, -0.48], g: 0.08 }, R: { in: "head", h: [-0.165, 0.975, 0.215], e: [-0.9, -0.9, 0], f: [0.02, 0.96, -0.25], p: [0.88, 0, -0.48], g: 0.08 }, live(S, t) { S.head[2] += 0.07 * sin(t * 2.4); } },
        // two fingers in the blind
        blind: { ...R0, ...BELLY, spine: [0.12, 0, 0], chest: [0.08, 0, 0], head: [-0.04, 0, 0.06], R: { h: [-0.085, 1.075, 0.330], e: [-0.8, -1, 0], f: [0.55, 0.20, 0.80], p: [0.25, -0.95, 0.05], g: 0.9, ix: 0.06, th: 0.25 } },
        // in a kitchen chair: both feet just reach the floor, her hands on her apron
        sit: { ...R0, ...B1, ...B2 },
        earSit: { ...R0, ...B1, ...B2, head: [0.02, -0.16, 0.10], L: { in: "head", h: [0.250, 0.985, 0.088], e: [0.9, -0.8, 0.1], f: [-0.30, 0.92, -0.28], p: [-0.80, -0.35, -0.45], g: 0.45, ix: 0.34, th: 0.75 }, live(S, t) { S.L.h[2] += 0.004 * sin(t * 3.1); S.L.h[1] += 0.003 * sin(t * 2.3); } },
        phoneSit: { ...R0, ...B1, ...B2, head: [0.02, 0.04, -0.09], L: { in: "head", h: [0.232, 1.050, -0.010], e: [1, -0.9, -0.3], f: [-0.05, 0.42, 0.90], p: [-0.98, 0.1, -0.05], g: 0.62, th: 0.5 } },
        // soup
        stir: { ...R0, ...BELLY, chest: [0.12, 0, 0], head: [0.10, 0, 0], L: { h: [0.225, 0.665, 0.10], e: [1, 0.1, -0.5], f: [-0.6, -0.3, 0.6], p: [-0.7, 0.1, -0.7], g: 0.3 }, R: { h: [-0.13, 0.790, 0.290], e: [-1, -0.2, -0.4], f: [0.45, -0.2, 0.85], p: [0.85, 0.1, -0.45], g: 0.85, th: 0.7 }, live(S, t) { S.R.h[0] += 0.035 * cos(t * 3.4); S.R.h[2] += 0.035 * sin(t * 3.4); } },
    },
    acts: { earSit: { pose: "earSit", face: "shut", secs: 2.6, in: 0.55 }, ear: { pose: "ear", face: "shut", secs: 2.6, in: 0.55 }, wag: { pose: "wag", face: "doubt", secs: 2 }, shoo: { pose: "shoo", face: "warm", secs: 2.2 }, oy: { pose: "oy", face: "surprised", secs: 2 } },
};
/** wear: { house, indoors, apron } (as she comes) · coat: true, apron: false, indoors: false (out in the rain) · dish, umbrella, phone: with the poses dish / give, umbrella, phone */
export function bubbe() {
    const b = new Folk(models.fiveBubbe, BUBBE), wear = b.wear.bind(b); let label = null;
    b.wear = o => { wear(o); if (b.on.dish && !label) { label = note(0.150, 0.062, ["KUGEL", "since 1962"]); label.position.set(0, 0.0915, 0.020); label.rotation.set(-Math.PI / 2, 0, 0.09); b.socket("bag").add(label); } if (label) label.visible = !!b.on.dish; return b; };
    b.outside = on => b.wear({ coat: on, apron: !on, indoors: !on }); return b;
}
// ───────────── LULU ─────────────
// Quick and light on her feet, a little pigeon-toed; the head is always a bit ahead of the rest of her. When it gets serious she gets smaller, not bigger.
const L0 = { spine: [0.02, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.03, 0, 0], fL: [0.075, 0, 0.025, 0.10, 0], fR: [-0.080, 0, -0.015, -0.16, 0] }, SIDES = { L: { h: [0.272, 0.892, 0.045], e: [0.5, -0.1, -1], g: 0.28, free: true }, R: { h: [-0.272, 0.892, 0.045], e: [-0.5, -0.1, -1], g: 0.28, free: true } };
const L1 = { sit: true, hips: [0, -0.335, 0], spine: [0.03, 0, 0], chest: [0.04, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.075, 0, 0.375, 0.05, 0], fR: [-0.075, 0, 0.365, -0.05, 0] }, LAP = { L: { h: [0.110, 0.665, 0.245], e: [1, -0.2, -0.6], f: [-0.55, -0.15, 0.8], p: [-0.1, -1, -0.1], g: 0.25 }, R: { h: [-0.110, 0.665, 0.245], e: [-1, -0.2, -0.6], f: [0.55, -0.15, 0.8], p: [0.1, -1, -0.1], g: 0.25 } };
const LULU = {
    name: "Lulu", moods: { spent: { heavy: 0.55, sad: 1, frown: 0.30, open: 0.10, head: [0.10, 0, 0.05] }, strain: { blink: 0.80, squint: 0.6, mad: 1.1, ee: 1, sad: 0.1, head: [0.05, 0, 0.04] }, laugh: { laugh: 1, squint: 0.55, browL: 0.7, browR: 0.7, head: [-0.12, 0, 0.05] }, smile: { smile: 0.9, squint: 0.05, browL: 0.35, browR: 0.35 } }, still: "stand", seat: "sit", mood: "calm", eager: 1.1, step: { stride: 0.62, lift: 0.045, bob: 0.013, sway: 0.016, roll: 0.032, wide: 0.050, out: 0.06 },
    poses: {
        stand: { ...L0, ...SIDES, turn: [0, 0.05, 0.015], hips: [0.008, 0, 0] },
        walk: { ...L0, ...SIDES },
        wave: { ...L0, ...SIDES, head: [-0.05, 0, -0.08], R: { h: [-0.315, 1.420, 0.130], e: [-1, -0.6, 0.1], f: [-0.10, 1, 0.08], p: [0, 0, 1], g: 0.05 }, live(S, t) { const a = sin(t * 9); S.R.h[0] += 0.050 * a; S.R.f[0] = -0.10 + 0.4 * a; S.chest[2] -= 0.02 * a; } },
        // ── out in it: wet through, one in the morning. Everything hangs; she pulls her shoulders up and forgets them again
        tired: { ...L0, spine: [0.13, 0, 0.02], chest: [0.20, 0, 0], neck: [0.06, 0, 0], head: [0.04, 0.05, 0.08], hips: [0.015, -0.012, -0.015], fL: [0.060, 0, 0.030, 0.02, 0], fR: [-0.070, 0, -0.030, -0.20, 0], L: { h: [0.225, 0.860, 0.115], e: [0.6, 0, -1], g: 0.35 }, R: { h: [-0.235, 0.860, 0.100], e: [-0.6, 0, -1], g: 0.35 }, live(S, t) { const b = sin(t * 1.5); S.chest[0] += 0.025 * b; S.head[0] += 0.02 * b; const sh = Math.max(0, sin(t * 0.7 + 1)) ** 6 * sin(t * 46) * 0.006; S.L.h[0] += sh; S.R.h[0] -= sh; S.chest[1] += sh * 2; } },
        // arms round herself
        cold: { ...L0, spine: [0.08, 0, 0], chest: [0.16, 0, 0], head: [0.02, 0, 0.05], fL: [0.045, 0, 0.02, -0.12, 0], fR: [-0.050, 0, 0, 0.10, 0], L: { h: [-0.105, 1.120, 0.195], e: [1, -0.8, 0.1], f: [-1, 0.22, -0.10], p: [0, -0.1, -1], g: 0.18 }, R: { h: [0.115, 1.075, 0.225], e: [-1, -0.8, 0.1], f: [1, 0.22, -0.18], p: [0, -0.1, -1], g: 0.18 }, live(S, t) { const a = sin(t * 38) * 0.0035 * (0.4 + 0.6 * Math.max(0, sin(t * 1.3))); S.chest[1] += a * 3; S.head[2] += a * 2; S.L.h[1] += 0.010 * sin(t * 2.6); S.R.h[1] -= 0.010 * sin(t * 2.6); } },
        // hands on her knees: a hundred and ninety-nine steps
        breath: { ...L0, hips: [0, -0.085, -0.130], turn: [0.36, 0, 0], spine: [0.34, 0, 0], chest: [0.24, 0, 0], neck: [-0.10, 0, 0], head: [-0.42, 0, 0], fL: [0.110, 0, 0.09, 0.18, 0], fR: [-0.110, 0, 0.06, -0.18, 0], L: { h: [0.130, 0.570, 0.265], e: [1, 0.3, -0.6], f: [-0.10, -0.85, 0.45], p: [-0.15, -0.35, -0.92], g: 0.25 }, R: { h: [-0.130, 0.565, 0.250], e: [-1, 0.3, -0.6], f: [0.10, -0.85, 0.45], p: [0.15, -0.35, -0.92], g: 0.25 }, live(S, t) { const b = sin(t * 7.2); S.chest[0] -= 0.055 * b; S.spine[0] -= 0.03 * b; S.head[0] += 0.05 * b; S.hips[1] += 0.004 * b; } },
        // ── the stairs: one hand on the wall, the other holds her own collar; she looks before she steps
        stairs: { ...L0, turn: [0, 0.30, 0], hips: [-0.02, -0.030, -0.03], spine: [-0.04, 0, 0.03], chest: [0.05, 0.05, 0.04], neck: [0.06, 0, 0], head: [0.10, -0.32, -0.03], fL: [0.070, 0, 0.115, 0.22, 0], fR: [-0.070, 0, -0.070, -0.10, 0], R: { h: [-0.400, 1.180, 0.130], e: [-0.4, -1, -0.3], f: [-0.30, 0.85, 0.40], p: [-0.95, -0.25, 0.1], g: 0.02, th: 0.05 }, L: { h: [0.045, 1.235, 0.185], e: [1, -0.9, 0], f: [-0.85, 0.40, -0.10], p: [-0.1, 0, -1], g: 0.75 }, live(S, t) { const b = sin(t * 5.4); S.chest[0] -= 0.018 * b; S.L.h[1] += 0.003 * b; S.head[1] += 0.10 * sin(t * 0.9); S.R.h[1] += 0.004 * sin(t * 31); S.L.h[0] += 0.0015 * sin(t * 43); } },
        // ── the rope, both hands, all of her behind it. hand over hand while she pulls
        rope: { ...L0, hips: [0, -0.110, -0.165], turn: [-0.18, 0, 0], spine: [-0.10, 0, 0], chest: [0.04, 0, 0], neck: [0.12, 0, 0], head: [0.20, 0, 0.03], fL: [0.105, 0, 0.255, 0.22, -0.10], fR: [-0.110, 0, 0.055, -0.38, 0], L: { h: [0.035, 1.055, 0.335], e: [1, -0.7, -0.4], f: [-0.75, 0.15, 0.62], p: [-0.35, -0.85, -0.2], g: 0.95, th: 0.9 }, R: { h: [-0.030, 1.075, 0.215], e: [-1, -0.5, -0.5], f: [0.72, 0.12, 0.62], p: [0.30, -0.88, -0.2], g: 0.95, th: 0.9 }, live(S, t) { const q = t % 1.5 / 1.5, a = q < 0.62 ? q / 0.62 : 1 - (q - 0.62) / 0.38, k = a * a * (3 - 2 * a), tr = 0.0035 * sin(t * 51) * k; S.hips[2] -= 0.045 * k; S.turn[0] -= 0.07 * k; S.chest[0] -= 0.05 * k; S.L.h[2] -= 0.055 * k; S.R.h[2] -= 0.055 * k; S.L.h[1] += tr; S.R.h[1] += tr; S.head[2] += 0.04 * k + tr * 2; } },
        // up a hanging rope (a bell pull): one hand high, one low
        pull: { ...L0, hips: [0, -0.02, 0], spine: [-0.03, 0, 0], chest: [-0.05, 0, 0], head: [-0.22, 0, 0], L: { h: [0.030, 1.560, 0.285], e: [1, -0.8, 0.2], f: [-0.55, 0.75, 0.2], p: [-0.35, 0, -0.93], g: 0.95, th: 0.9 }, R: { h: [-0.025, 1.360, 0.285], e: [-1, -0.7, 0.2], f: [0.65, 0.60, 0.2], p: [0.35, 0, -0.93], g: 0.95, th: 0.9 }, live(S, t) { const q = t % 1.3 / 1.3, a = q < 0.55 ? q / 0.55 : 1 - (q - 0.55) / 0.45, k = a * a * (3 - 2 * a); S.L.h[1] -= 0.26 * k; S.R.h[1] -= 0.26 * k; S.hips[1] -= 0.10 * k; S.chest[0] += 0.13 * k; S.spine[0] += 0.08 * k; S.head[0] += 0.16 * k; } },
        // ── the lamp: two flat hands, her shoulder behind them, one foot far back
        push: { ...L0, hips: [0, -0.095, 0.020], turn: [0.36, 0, 0], spine: [0.10, 0, 0], chest: [0.05, 0, 0], neck: [-0.05, 0, 0], head: [-0.20, 0.10, 0.10], fL: [0.075, 0, 0.115, 0.05, 0], fR: [-0.085, 0, -0.435, -0.18, 0.50], L: { h: [0.150, 1.120, 0.655], e: [1, -0.9, -0.1], f: [0.05, 0.95, 0.30], p: [0, -0.28, 0.95], g: 0.02, th: 0.05 }, R: { h: [-0.150, 1.095, 0.655], e: [-1, -0.9, -0.1], f: [-0.05, 0.95, 0.30], p: [0, -0.28, 0.95], g: 0.02, th: 0.05 }, live(S, t) { const k = 0.5 + 0.5 * sin(t * 2.6), tr = 0.0028 * sin(t * 49) * k; S.hips[2] += 0.030 * k; S.turn[0] += 0.03 * k; S.chest[0] += 0.04 * k; S.head[0] += 0.10 * k; S.hips[1] += tr; S.chest[1] += tr * 2; } },
        // ── laughing: she folds up, one hand on her stomach
        laugh: { ...L0, ...SIDES, spine: [0.06, 0, 0], chest: [0.05, 0, 0], head: [-0.20, 0, 0.08], L: { h: [0.045, 1.010, 0.205], e: [1, -0.6, -0.1], f: [-0.95, -0.10, 0.05], p: [-0.05, 0, -1], g: 0.15 }, R: { h: [-0.250, 0.905, 0.110], e: [-0.7, 0, -1], g: 0.4 }, live(S, t) { const k = 0.35 + 0.65 * Math.exp(-(t % 2.6) * 0.9), a = Math.abs(sin(t * 10.5)); S.chest[0] += 0.10 * k * (1 - a); S.spine[0] += 0.07 * k; S.hips[1] -= 0.014 * k * a; S.head[0] += 0.10 * k * (1 - a) - 0.06; S.L.h[1] -= 0.010 * a * k; } },
        // ── she understands something, and doesn't say it. (Almost nothing moves. That's the point.)
        knows: { ...L0, stiff: true, turn: [0, 0, 0], hips: [0, 0, 0], chest: [0.02, 0, 0], head: [-0.01, 0, 0.02], fL: [0.060, 0, 0.005, 0.06, 0], fR: [-0.060, 0, 0, -0.06, 0], L: { h: [0.262, 0.888, 0.050], e: [0.5, 0, -1], g: 0.22 }, R: { h: [-0.105, 1.085, 0.205], e: [-1, -0.7, -0.1], f: [0.72, 0.60, 0.10], p: [0.15, 0.1, -0.98], g: 0.42, ix: 0.32 }, live(S, t) { const k = Math.min(1, t / 3.2), q = k * k * (3 - 2 * k); S.R.h[1] -= 0.075 * q; S.R.h[0] -= 0.02 * q; S.head[0] += 0.03 * q; } },
        // a hand over her mouth
        gasp: { ...L0, ...SIDES, spine: [-0.04, 0, 0], chest: [-0.02, 0, 0], R: { in: "head", h: [-0.095, 1.405, 0.285], e: [-1, -0.9, 0], f: [0.85, 0.52, -0.05], p: [0.20, 0.02, -0.97], g: 0.10 }, L: { h: [0.255, 0.940, 0.125], e: [0.8, 0, -1], f: [0.3, -0.7, 0.6], p: [-0.5, -0.7, -0.3], g: 0.05 } },
        reach: { ...L0, ...SIDES, spine: [0.09, 0.10, 0], chest: [0.08, 0.14, 0], R: { h: [-0.120, 1.150, 0.400], e: [-1, -0.9, 0], f: [0.05, 0.10, 1], p: [0.35, -0.93, 0], g: 0.15 } },
        // something in both hands in front of her: a dish, a bulb, a shoebox
        hold: { ...L0, L: { h: [0.150, 1.000, 0.270], e: [1, -0.6, -0.5], f: [-0.45, -0.05, 0.88], p: [-0.80, 0.55, -0.2], g: 0.25, th: 0.4 }, R: { h: [-0.150, 1.000, 0.270], e: [-1, -0.6, -0.5], f: [0.45, -0.05, 0.88], p: [0.80, 0.55, -0.2], g: 0.25, th: 0.4 } },
        // a flashlight, a lamp: up beside her
        light: { ...L0, ...SIDES, R: { h: [-0.235, 1.175, 0.285], e: [-0.8, -1, -0.2], f: [0.10, 0.12, 0.98], p: [0.95, -0.1, -0.1], g: 0.95, th: 0.9 }, live(S, t) { S.R.h[1] += 0.006 * sin(t * 1.9); } },
        phone: { ...L0, ...SIDES, head: [0, 0.03, -0.10], R: { in: "head", h: [-0.245, 1.480, 0.045], e: [-1, -0.9, -0.1], f: [0.08, 0.72, 0.62], p: [0.97, 0.05, -0.1], g: 0.60, th: 0.5 } },
        shrug: { ...L0, head: [-0.06, 0, 0.13], L: { h: [0.330, 1.065, 0.180], e: [0.5, -1, -0.4], f: [0.75, 0.10, 0.62], p: [0.15, 0.95, 0.15], g: 0.12 }, R: { h: [-0.330, 1.065, 0.180], e: [-0.5, -1, -0.4], f: [-0.75, 0.10, 0.62], p: [-0.15, 0.95, 0.15], g: 0.12 } },
        // the rain out of her eyes
        wipe: { ...L0, ...SIDES, head: [0.08, 0, 0], R: { in: "head", h: [-0.175, 1.575, 0.250], e: [-1, -0.7, 0.2], f: [0.90, 0.30, 0.1], p: [0.1, 0.05, -1], g: 0.25 }, live(S, t) { S.R.h[0] += 0.09 * sin(t * 4.5); } },
        // up at something very big
        up: { ...L0, ...SIDES, spine: [-0.05, 0, 0], chest: [-0.09, 0, 0], neck: [-0.10, 0, 0], head: [-0.36, 0, 0], L: { h: [0.262, 0.905, 0.075], e: [0.6, 0, -1], g: 0.12 } },
        sit: { ...L1, ...LAP },
        // at the wheel (her neck goes where the car wants it: lulu.js › drive)
        drive: { ...L1, hips: [0, -0.275, 0], turn: [0.04, 0, 0], spine: [0.07, 0, 0], chest: [0.08, 0, 0], head: [-0.16, 0, 0], fL: [0.075, 0.06, 0.50, 0.05, -0.2], fR: [-0.075, 0.06, 0.50, -0.05, -0.2], L: { h: [0.150, 0.985, 0.405], e: [1, -1, -0.2], f: [-0.35, 0.55, 0.75], p: [-0.35, -0.65, 0.65], g: 0.85, th: 0.7 }, R: { h: [-0.150, 0.985, 0.405], e: [-1, -1, -0.2], f: [0.35, 0.55, 0.75], p: [0.35, -0.65, 0.65], g: 0.85, th: 0.7 }, live(S, t, p) { const a = clamp(p.steer || 0) * 0.9 + 0.03 * sin(t * 1.3), r = p.rim; for (const [k, g] of [["L", 1], ["R", -1]]) { const q = (g > 0 ? 0.62 : PI - 0.62) - a, x = 0.185 * cos(q), y = 0.185 * sin(q); if (r) { S[k].h[0] = r.x + x + g * 0.012; S[k].h[1] = r.y + y * 0.94 - 0.048; S[k].h[2] = r.z - y * 0.34 - 0.050; } } } },
        // on the edge of the bed, before she's awake
        edge: { ...L1, spine: [0.16, 0, 0], chest: [0.20, 0, 0], head: [0.12, 0, 0.08], L: { h: [0.215, 0.560, 0.080], e: [0.7, 0.2, -1], f: [0.4, -0.55, 0.7], p: [0, -1, -0.3], g: 0.2 }, R: { in: "head", h: [-0.095, 1.590, 0.255], e: [-1, -0.7, 0.2], f: [0.80, 0.55, 0], p: [0.15, 0, -1], g: 0.7 }, live(S, t) { S.R.h[0] += 0.016 * sin(t * 6); S.R.h[1] += 0.010 * cos(t * 6); } },
        // flat on her back or on her side (turn .obj; the bed holds her)
        sleep: { ...L0, stiff: true, spine: [0, 0, 0], chest: [0, 0, 0], head: [0.05, 0.25, 0.05], fL: [0.060, 0, 0.02, 0.1, 0.45], fR: [-0.060, 0, 0, -0.1, 0.45], L: { h: [0.055, 1.035, 0.200], e: [1, -0.3, -0.2], f: [-0.95, 0.10, 0.05], p: [-0.05, 0, -1], g: 0.25 }, R: { h: [-0.275, 0.900, 0.060], e: [-0.6, 0, -1], g: 0.35 } },
        laughSit: { ...L1, ...LAP, live(S, t) { const k = 0.35 + 0.65 * Math.exp(-(t % 2.4) * 0.9), a = Math.abs(sin(t * 10.5)); S.chest[0] += 0.12 * k * (1 - a); S.head[0] += 0.10 * k * (1 - a) - 0.16; } },
        phoneSit: { ...L1, ...LAP, head: [0, 0.03, -0.10], R: { in: "head", h: [-0.245, 1.480, 0.045], e: [-1, -0.9, -0.1], f: [0.08, 0.72, 0.62], p: [0.97, 0.05, -0.1], g: 0.60, th: 0.5 } },
    },
    acts: { laugh: { pose: "laugh", face: "laugh", secs: 2.4, in: 0.25 }, laughSit: { pose: "laughSit", face: "laugh", secs: 2.2, in: 0.25 }, gasp: { pose: "gasp", face: "surprised", secs: 1.6, in: 0.18 }, reach: { pose: "reach", secs: 1.2 }, shrug: { pose: "shrug", face: "doubt", secs: 1.5 }, wipe: { pose: "wipe", face: "spent", secs: 1.5 }, knows: { pose: "knows", face: "knows", secs: 5, in: 0.9 }, wave: { pose: "wave", face: "smile", secs: 1.8 } },
};
/** She comes as the player has her (the regular save: clothes, jewelry, hairdo, hair colour). lulu({ outfit, hair, color }): as you say.
 *  .dress({ top: id … }) · .hairdo("bouncy") · update(dt, { wind: 6 }) or .wind = 6: metres a second from in front, or [x, y, z] · .drive(car): into the driver's seat, .steer = -1 … 1 · .hand = { x, y, z, w, left }: a hand to a point of the world (.hand2: the other one) */
export function lulu(o) { return new Story(models.fiveLulu, LULU, o); }

/** A strip of masking tape, written on by hand. */
function note(w, h, lines) {
    const c = document.createElement("canvas"); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext("2d"); g.fillStyle = "#f1e6c4"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#1f3f8a"; g.textAlign = "center"; g.textBaseline = "middle"; g.translate(c.width / 2, c.height / 2); g.rotate(-0.02); g.font = "700 48px 'Bradley Hand','Segoe Print','Comic Sans MS',Fredoka,cursive"; g.fillText(lines[0], 0, -c.height * 0.20); g.font = "600 31px 'Bradley Hand','Segoe Print','Comic Sans MS',Fredoka,cursive"; g.fillText(lines[1], 0, c.height * 0.24);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.receiveShadow = true; return m;
}
/** Everybody there is, by the name of their function. */
export const ALL = Object.keys(KEY);
export { MOODS };
