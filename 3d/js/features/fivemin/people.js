// features/fivemin/people.js — THE PEOPLE OF STORY MODE. One function a person: `await ready("mirel")`, then
//   const m = mirel(); scene.add(m.obj); m.update(dt, { walk: metres a second, talk: true, sit: true });
//   m.pose("up"); m.feel("proud"); m.look(point | Object3D | null); m.act("laugh"); m.wear({ bag: false }); m.socket("handR").add(thing)
// She stands on y = 0 and looks along +z, as everybody in this game. How it works: acting.js. How they're made: 3d/blender/fivemin/.
// A pose, in her own metres (her left is +x): hips moved, turn / spine / chest / neck / head [nod, turn, tilt]; L, R: the wrist's place h, where the elbow points e, where the fingers point f,
// where the palm looks p, how far the hand is shut g (ix the first finger, th the thumb), `in`: "head" (it goes along with the head), free: swings when she walks; fL, fR: a foot [x, up, z, turned out, heel up].
// Lulu also: lulu({ outfit, hair, color }) (left out: as in the save) · l.drive(ctx.car), l.steer, l.leave() · l.hand / l.hand2 = { x, y, z, w: 0…1, left } in world metres · update's wind: metres a second from in front, or [x, y, z].
import * as THREE from "three";
import { registerModels, ensureModels, models } from "../../models.js";
import { ctx } from "../../core/ctx.js";
import { gfx } from "../../core/quality.js";
import { dances } from "./wedding.js";
import { hands, acts4 } from "./laces.js";
import { bubbes, lulus } from "./nearear.js";
import { nights, able } from "./mirelnight.js";
import { Folk, MOODS, WAYS } from "./acting.js";
import { Story, preload } from "./lulu.js";
import { Haired } from "./hair.js";
import { inWater } from "./wading.js";
import { givesCoat, onKerb } from "./mustard.js";
import { mirels6, bubbes6, puts } from "./atdoor.js";
import { lamps, lampBearer } from "./carlamp.js";
export { fraidy, leibish, neighbor, NEIGHBORS } from "./street.js"; export { bathrobe } from "./bathrobe.js";
export { girls, mirel62, ettie62, skater, hurry, hatter, passer, PASSERS, skates, LIGHT62 } from "./sixtytwo.js";          // (1962)
export { malka } from "./malka.js"; export { coatSeat, coatHeld, coatArm, chocCoin } from "./coats.js"; export { coatOut } from "./mustard.js"; export { mirelShoes } from "./mirelnight.js";          // (chapter 3)
export { bride, aunt, knee, cousin, guest, GUESTS } from "./wedding.js";           // (chapter 3: the ring)
export { getz, spot, accordion, cook, aprons, APRONS, gent } from "./men.js";          // (chapter 3: what drives, and the kitchen)
export { laces } from "./laces.js"; export { earring, gem, bubCoat, intoCoat } from "./nearear.js"; export { openHand } from "./atdoor.js"; export { carLamp } from "./carlamp.js"; export { bunim, cushion } from "./bunim.js"; export { zaidy } from "./zaidy.js"; export { judge, feldstein } from "./townmen.js"; export { tuvia } from "./towman.js"; export { kaminer } from "./kaminer.js"; export { bagelman } from "./bagelman.js"; export { adler } from "./adler.js"; export { six } from "./six.js"; export { signman } from "./signman.js"; export { driver } from "./driver.js"; export { nurse } from "./nurse.js"; export { oldman } from "./oldman.js"; export { trolley, broom, ownChair, couchLeg, trumpet, ladder, screwdriver } from "./homethings.js";          // (chapters 4 to 6)
export { benchBubby, handbag, hydrant } from "./benchbubby.js";          // (Ocean Parkway)
registerModels({ fiveMirel: "fivemin/mirel", fiveBubbe: "fivemin/bubbe", fiveLulu: "fivemin/lulu", fiveIma: "fivemin/ima", fiveDina: "fivemin/dina", fiveFraidy: "fivemin/fraidy", fiveLeibish: "fivemin/leibish", fiveBathrobe: "fivemin/bathrobe", fiveNeighbors: "fivemin/neighbors", fiveMirel62: "fivemin/mirel62", fiveEttie62: "fivemin/ettie62", fiveFraidy62: "fivemin/fraidy62", fiveLeibish62: "fivemin/leibish62", fiveHatter: "fivemin/hatter", fivePassers: "fivemin/passers", fiveBenchBubby: "fivemin/benchbubby", fiveHydrant: "fivemin/hydrant", fiveCoatseat: "fivemin/coatseat", fiveCoatflat: "fivemin/coatflat", fiveCoatheld: "fivemin/coatheld", fiveMalka: "fivemin/malka", fiveBride: "fivemin/bride", fiveAunt: "fivemin/aunt", fiveKnee: "fivemin/knee", fiveGuests: "fivemin/guests", fiveMen: "fivemin/men", fiveGetz: "fivemin/getz", fiveBunim: "fivemin/bunim", fiveZaidy: "fivemin/zaidy", fiveJudge: "fivemin/judge", fiveFeldstein: "fivemin/feldstein", fiveTuvia: "fivemin/tuvia", fiveKaminer: "fivemin/kaminer", fiveBagelman: "fivemin/bagelman", fiveAdler: "fivemin/adler", fiveSix: "fivemin/six", fiveHomethings: "fivemin/homethings", fiveSignman: "fivemin/signman", fiveDriver: "fivemin/driver", fiveNurse: "fivemin/nurse", fiveOldman: "fivemin/oldman", fiveNearear: "fivemin/nearear", fiveNearhand: "fivemin/nearhand", fiveNearearlow: "fivemin/nearearlow", fiveNearhandlow: "fivemin/nearhandlow", fiveBubcoat: "fivemin/bubcoat", fiveCoatover: "fivemin/coatover", fiveMirelshoes: "fivemin/mirelshoes" });
const KEY = { mirel: "fiveMirel", bubbe: "fiveBubbe", lulu: "fiveLulu", ima: "fiveIma", dina: "fiveDina", fraidy: "fiveFraidy", leibish: "fiveLeibish", bathrobe: "fiveBathrobe", neighbor: "fiveNeighbors",
    mirel62: "fiveMirel62", ettie62: "fiveEttie62", girls: ["fiveMirel62", "fiveEttie62"], skater: "fiveFraidy62", skates: "fiveFraidy62", hurry: "fiveLeibish62", hatter: "fiveHatter", passer: "fivePassers", benchBubby: "fiveBenchBubby", handbag: "fiveBenchBubby", hydrant: "fiveHydrant", coatSeat: ["fiveCoatseat", "fiveCoatflat"], coatHeld: "fiveCoatheld", coatOut: "fiveCoatheld", chocCoin: [], malka: "fiveMalka", bride: "fiveBride", aunt: "fiveAunt", knee: "fiveKnee", cousin: "fiveGuests", guest: "fiveGuests", getz: "fiveGetz", spot: "fiveMen", accordion: "fiveMen", cook: "fiveGuests", aprons: ["fiveGuests", "fiveMen"], gent: "fiveMen", bunim: "fiveBunim", zaidy: "fiveZaidy", judge: "fiveJudge", feldstein: "fiveFeldstein", tuvia: "fiveTuvia", kaminer: "fiveKaminer", bagelman: "fiveBagelman", adler: ["fiveAdler", "fiveHomethings"], six: ["fiveSix", "fiveHomethings"], signman: ["fiveSignman", "fiveHomethings"], driver: "fiveDriver", nurse: "fiveNurse", oldman: "fiveOldman", homeThings: "fiveHomethings", cushion: [], earring: ["fiveNearear", "fiveNearhand"], gem: "fiveNearear", bubCoat: "fiveBubcoat", intoCoat: "fiveBubcoat", mirelShoes: ["fiveMirelshoes", "fiveCoatover"] };
/** (what a weak phone loads instead: gfx.tier low) */
const lighter = k => (gfx.tier === "low" && (k === "fiveNearear" || k === "fiveNearhand") ? k + "low" : k);
export const ready = (...who) => { if (!who.length) who = Object.keys(KEY); return Promise.all([ensureModels([...new Set(who.flatMap(k => KEY[k]).map(lighter))]), who.includes("lulu") ? preload() : null]); };          // (Lulu: her clothes, too · mirelShoes: also what m.sleeps() needs)
const sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = x => Math.min(1, Math.max(-1, x)), ease = k => (k = Math.max(0, clamp(k)), k * k * (3 - 2 * k));

// ───────────── MIREL, 83 ─────────────
// She stands as if somebody were about to take her picture: one foot in front, turned out (the ankles), the bag on her arm, her back a little round and her chin up all the same.
const BACK = { spine: [0.09, 0, 0], chest: [0.15, 0, 0], neck: [0.02, 0, 0], head: [-0.24, 0, 0] }, ON_ARM = { h: [0.185, 0.80, 0.185], e: [0.8, -0.5, -0.6], f: [-0.75, 0.05, 0.6], p: [-0.2, -0.95, -0.2], g: 0.35 }, FEET = { fL: [0.030, 0, 0.060, 0.50, 0], fR: [-0.050, 0, -0.025, -0.45, 0] };
const SEAT = { sit: true, hips: [0, -0.315, 0], spine: [0.05, 0, 0], chest: [0.10, 0, 0], neck: [0.02, 0, 0], head: [-0.17, 0, 0], fL: [0.045, 0, 0.315, 0.05, 0], fR: [-0.045, 0, 0.300, -0.05, 0], bag: [0, 0.725, 0.185, -0.08, 0, 0] }, ON_BAG = { L: { h: [0.105, 0.615, 0.165], e: [1, -0.4, -0.5], f: [-0.8, -0.25, 0.5], p: [-0.2, -0.9, -0.3], g: 0.3 }, R: { h: [-0.105, 0.625, 0.165], e: [-1, -0.4, -0.5], f: [0.8, -0.2, 0.5], p: [0.2, -0.9, -0.3], g: 0.3 } };
// (town_mw_bench: its seat is at 0.485; .obj stands on the ground under the middle of her half. OFF: how far in front of that she stands when she has got up)
const OFF = 0.300, BENCH = { sit: true, hips: [0, -0.138, -0.040], spine: [0.03, 0, 0], chest: [0.09, 0, 0], neck: [0.02, 0, 0], head: [-0.13, 0, 0], fL: [0.040, 0, 0.240, 0.10, 0], fR: [-0.044, 0, 0.225, -0.10, 0], bag: [0, 0.878, 0.172, -0.04, 0, 0] };
const FOLDED = { L: { h: [0.085, 0.778, 0.196], e: [1, -0.3, -0.5], f: [-0.88, -0.10, 0.42], p: [-0.10, -0.95, -0.25], g: 0.32 }, R: { h: [-0.075, 0.800, 0.211], e: [-1, -0.3, -0.5], f: [0.90, -0.12, 0.35], p: [0.10, -0.95, -0.25], g: 0.34 } };
const IN_LAP = { L: { h: [0.082, 0.640, 0.185], e: [1, -0.2, -0.6], f: [-0.82, -0.12, 0.50], p: [-0.10, -0.95, -0.25], g: 0.30 }, R: { h: [-0.075, 0.655, 0.200], e: [-1, -0.2, -0.6], f: [0.85, -0.14, 0.42], p: [0.10, -0.95, -0.25], g: 0.32 } }, BESIDE = { bag: [-0.268, 0.777, -0.020, 0, 0.12, 0] };
const MIREL = {
    name: "Mirel", still: "stand", seat: "sit", mood: "proud", eager: 1,
    // polite: a smile that isn't one, only the mouth does it. blank: nothing on her face at all
    moods: { polite: { smile: 0.62, press: 0.35, heavy: 0.16, browL: 0.30, browR: 0.30, head: [-0.03, 0, 0.03] }, blank: { heavy: 0.10, head: [0, 0, 0] }, nineteen: { smile: 1, open: 0.16, wide: 0.55, browL: 0.65, browR: 0.65, head: [-0.05, 0, 0.03] },
        // the door, four in the morning (6.9). Her face gives nothing away; what there is, is in the eyes
        up: { browL: 0.42, browR: 0.12, ache: 0.22, press: 0.25, head: [0.02, 0, 0] }, spot: { ache: 0.60, heavy: 0.05, open: 0.08, head: [0.02, 0, 0] },
        old: { half: 0.35, ache: 0.55, heavy: 0.22, squint: 0.12, well: 0.35, head: [0.02, 0, 0.07] }, sosay: { mad: 0.55, press: 0.75, squint: 0.15, browL: -0.15, browR: -0.15, head: [0.05, 0, 0] },
        // nothing: not a lid, not a breath, and the eyes stay on her as if she were a window
        only: { wide: 0.50, browL: -0.35, browR: -0.35, still: 1, eyes: [0, 0.05], head: [-0.01, 0, 0] },
        // rolls: still nothing; then it hurts, for half a second; and then she won't have it
        rolls: { wide: 0.35, browL: -0.30, browR: -0.30, still: 1, head: [0, 0, 0], then: [0.45, "rollshurt"] }, rollshurt: { ache: 1.35, squint: 0.20, frown: 0.10, well: 0.55, still: 1, head: [0.05, 0, 0.02], then: [0.70, "rollsno"] }, rollsno: { press: 0.90, mad: 0.30, browL: -0.25, browR: -0.25, well: 0.45, blinks: 1, head: [-0.03, 0, 0] },
        // past her, into the hall; her chin first. Then back to her, for the answer
        worthit: { heavy: 0.42, ache: 0.45, press: 0.15, head: [-0.17, -0.10, 0.13], then: [1.30, "worthwait"] }, worthwait: { heavy: 0.20, ache: 0.60, press: 0.35, blinks: 1, head: [-0.12, 0, 0.11] },
        wellgood: { ache: 1, chin: 0.90, well: 0.90, heavy: 0.16, head: [0.02, 0, 0], then: [0.90, "wellgood1"] }, wellgood1: { ache: 0.70, press: 0.60, chin: 0.45, well: 1, blinks: 1, head: [-0.05, 0, 0] },
        forgive: { ache: 0.25, browL: 0.10, browR: 0.10, press: 0.40, well: 0.75, still: 1, head: [-0.04, 0, 0] }, without: { ache: 0.40, heavy: 0.36, well: 0.55, head: [0.01, 0, 0.05] }, five: { half: 1, ache: 0.42, well: 0.60, squint: 0.08, head: [-0.02, 0, 0.04]} }, step: { stride: 0.46, lift: 0.035, bob: 0.008, sway: 0.016, roll: 0.035, wide: 0.026, out: 0.16, long: 0.35 },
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
        // which way: her whole arm, high enough to be seen over the seat from behind (wayword.js); her head goes along
        wayR: { ...SEAT, ...ON_BAG, spine: [0.02, -0.10, -0.12], head: [-0.04, -0.8, 0], R: { h: [-0.55, 1.35, 0], e: [-0.6, -0.6, -0.5], f: [-0.9, 0.4, 0], p: [0, -1, 0], g: 0.92, ix: 0, th: 0.6 }, live(S, t) { const k = Math.exp(-t * 1.3) * sin(t * 9); S.R.h[0] -= 0.05 * k; S.R.h[1] += 0.02 * k; } },
        wayL: { ...SEAT, ...ON_BAG, spine: [0.02, 0, 0.22], chest: [0.05, 0, 0.12], head: [-0.04, 0.8, 0.1], L: { h: [0.45, 1.45, 0], e: [1, -0.2, -0.4], f: [0.6, 0.8, 0], p: [0, -1, 0], g: 0.92, ix: 0, th: 0.6 }, live(S, t) { const k = Math.exp(-t * 1.3) * sin(t * 9); S.L.h[0] += 0.05 * k; S.L.h[1] += 0.02 * k; } },
        lookSit: { ...SEAT, ...ON_BAG, head: [0.02, -0.62, 0.05] },
        // the windshield from the inside, with her sleeve
        wipe: { ...SEAT, ...ON_BAG, spine: [0.14, 0, 0], chest: [0.16, 0.10, 0], R: { h: [-0.06, 0.84, 0.36], e: [-1, -0.6, -0.1], f: [0.1, 0.8, 0.5], p: [0, -0.4, 0.95], g: 0.7 }, live(S, t) { const a = t * 6.5; S.R.h[0] += 0.075 * cos(a); S.R.h[1] += 0.045 * sin(a); S.chest[1] += 0.05 * cos(a); } },
        // across to the wheel: long, short, short
        horn: { ...SEAT, ...ON_BAG, spine: [0.12, 0.10, -0.10], chest: [0.12, 0.25, -0.12], L: { h: [0.40, 0.70, 0.27], e: [0.4, -1, -0.3], f: [0.75, 0.1, 0.65], p: [0.2, -0.75, 0.6], g: 0.1 }, live(S, t) { const q = t % 2.6, on = q > 0.25 && q < 1.05 || q > 1.25 && q < 1.42 || q > 1.62 && q < 1.8; if (on) { S.L.h[1] -= 0.028; S.L.h[2] += 0.02; } } },
        // the little mirror in the visor
        mirror: { ...SEAT, ...ON_BAG, head: [-0.12, -0.10, 0.06], R: { in: "head", h: [-0.215, 1.27, 0.085], e: [-1, -0.6, 0.2], f: [0.25, 0.9, -0.1], p: [0.85, 0, -0.35], g: 0.25 }, live(S, t) { S.R.h[1] += 0.014 * Math.abs(sin(t * 3)); S.head[1] += 0.07 * sin(t * 1.5); } },
        clasp: { ...SEAT, ...ON_BAG, head: [0.20, 0, 0], chest: [0.17, 0, 0], R: { h: [-0.045, 0.645, 0.205], e: [-1, -0.5, -0.4], f: [0.65, -0.55, 0.4], p: [0.1, -0.8, -0.5], g: 0.6 }, live(S, t) { S.R.h[0] += 0.020 * cos(t * 9); S.R.h[2] += 0.012 * sin(t * 9); } },
        // ── a bench: both feet on the ground, her bag on her lap, her hands folded on it. She has time
        bench: { ...BENCH, ...FOLDED },
        // hours later, in the rain: very straight. The bag stands beside her
        benchRain: { ...BENCH, ...IN_LAP, ...BESIDE, spine: [-0.01, 0, 0], chest: [0.02, 0, 0], neck: [0, 0, 0], head: [-0.05, 0, 0], stiff: true },
        // the clasp, with her sleeve
        benchClasp: { ...BENCH, ...FOLDED, chest: [0.15, 0, 0], head: [0.17, 0, 0], L: { h: [0.112, 0.712, 0.196], e: [1, -0.3, -0.5], f: [-0.72, -0.30, 0.55], p: [-0.35, -0.75, -0.5], g: 0.4 }, R: { h: [-0.040, 0.796, 0.221], e: [-1, -0.4, -0.4], f: [0.70, -0.45, 0.45], p: [0.1, -0.8, -0.5], g: 0.65 }, live(S, t) { S.R.h[0] += 0.020 * cos(t * 9); S.R.h[2] += 0.010 * sin(t * 9); } },
        // a hand that's lying next to her: twice, and she leaves it there
        benchPat: { ...BENCH, ...IN_LAP, ...BESIDE, spine: [0.03, 0.08, -0.06], chest: [0.05, 0.10, -0.06], head: [-0.03, 0.10, 0], L: { h: [0.335, 0.640, 0.130], e: [0.8, 0.3, -1], f: [0.40, -0.14, 0.88], p: [0, -1, -0.15], g: 0.12 }, live(S, t) { const q = t < 1.5 ? Math.max(0, sin(t * 8.4)) : 0; S.L.h[1] += 0.040 * q; } },
        // something small, off her sleeve; she looks at it (benchCoin). She eats it (benchEat)
        benchTake: { ...BENCH, ...IN_LAP, ...BESIDE, head: [0.14, 0.24, 0], L: { h: [0.150, 0.740, 0.230], e: [1, -0.4, -0.5], f: [-0.70, 0.10, 0.70], p: [-0.25, -0.9, -0.2], g: 0.3 }, R: { h: [0.045, 0.835, 0.245], e: [-1, -0.7, -0.2], f: [0.80, -0.35, 0.30], p: [0.1, -0.7, -0.7], g: 0.85, ix: 0.60, th: 0.9 } },
        benchCoin: { ...BENCH, ...IN_LAP, ...BESIDE, head: [0.24, -0.12, 0.05], R: { h: [-0.080, 0.815, 0.300], e: [-1, -0.8, -0.1], f: [0.40, 0.75, 0.35], p: [0.45, 0.35, -0.80], g: 0.92, ix: 0.62, th: 1.15 }, live(S, t) { S.R.f[0] += 0.12 * sin(t * 1.7); S.R.h[1] += 0.004 * sin(t * 2.1); } },
        benchEat: { ...BENCH, ...IN_LAP, ...BESIDE, head: [-0.02, 0, 0.03], R: { in: "head", h: [-0.070, 1.066, 0.268], e: [-1, -0.8, 0], f: [0.62, 0.70, -0.20], p: [0.45, 0.10, -0.88], g: 0.92, ix: 0.62, th: 1.15 }, live(S, t) { const a = t > 0.9 ? ease((t - 0.9) / 0.5) : 0; S.R.h[1] -= 0.16 * a; S.R.h[2] += 0.01 * a; } },
        // crumbs, confetti, whatever it is: off with it
        benchBrush: { ...BENCH, ...IN_LAP, ...BESIDE, head: [0.17, 0, 0.02], R: { h: [0.015, 0.870, 0.200], e: [-1, -0.6, -0.2], f: [0.90, -0.25, 0.10], p: [0.05, -0.25, -0.97], g: 0.10 }, live(S, t) { const q = t % 0.62 / 0.62, k = q < 0.55 ? ease(q / 0.55) : 1 - ease((q - 0.55) / 0.45); S.R.h[1] -= 0.10 * k; S.R.h[0] -= 0.035 * k; S.R.h[2] += (q < 0.55 ? 0 : 0.022) * k + 0.018 * k; } },
        brush: { ...BACK, ...FEET, head: [0.12, 0, 0.02], L: ON_ARM, R: { h: [0.015, 0.870, 0.215], e: [-1, -0.6, -0.2], f: [0.90, -0.25, 0.10], p: [0.05, -0.25, -0.97], g: 0.10 }, live(S, t) { const q = t % 0.62 / 0.62, k = q < 0.55 ? ease(q / 0.55) : 1 - ease((q - 0.55) / 0.45); S.R.h[1] -= 0.10 * k; S.R.h[0] -= 0.035 * k; S.R.h[2] += (q < 0.55 ? 0 : 0.022) * k + 0.018 * k; } },
        // up from the bench: over her feet first, then the rest of her (.rise(), .settle())
        benchLean: { ...BENCH, ...IN_LAP, bag: "armL", hips: [0, -0.125, 0.045], spine: [0.24, 0, 0], chest: [0.22, 0, 0], head: [-0.34, 0, 0], L: { h: [0.150, 0.640, 0.225], e: [1, 0.2, -0.8], f: [-0.15, -0.55, 0.80], p: [0, -0.8, -0.6], g: 0.25 }, R: { h: [-0.240, 0.545, -0.010], e: [-0.8, 0.4, -1], f: [-0.10, -0.30, 0.95], p: [0, -1, -0.3], g: 0.15 } },
        benchUp: { ...BACK, stiff: true, hips: [0, -0.012, OFF - 0.012], fL: [0.045, 0, OFF + 0.020, 0.10, 0], fR: [-0.045, 0, OFF + 0.005, -0.10, 0], L: { ...ON_ARM, h: [0.185, 0.80, 0.185 + OFF] }, R: { h: [-0.215, 0.66, 0.02 + OFF], e: [-0.5, 0, -1], g: 0.3 } },
        // bent into a car: a belt, for somebody who isn't there. Both hands low in front, at the height of a seat
        buckle: { ...BACK, hips: [0, -0.060, -0.170], turn: [0.60, 0, 0], spine: [0.38, 0, 0], chest: [0.24, 0, 0], neck: [-0.05, 0, 0], head: [-0.46, 0, 0], fL: [0.060, 0, 0.040, 0.15, 0], fR: [-0.060, 0, -0.050, -0.25, 0], bag: "armL", L: { h: [0.070, 0.600, 0.420], e: [1, 0.1, -0.5], f: [-0.45, -0.35, 0.80], p: [-0.55, -0.50, -0.4], g: 0.55 }, R: { h: [-0.075, 0.610, 0.430], e: [-1, 0.1, -0.5], f: [0.50, -0.40, 0.75], p: [0.50, -0.55, -0.4], g: 0.60 }, live(S, t) { const q = t % 1.7, a = q < 0.9 ? 0 : ease((q - 0.9) / 0.18) * (1 - ease((q - 1.35) / 0.3)); S.R.h[0] += 0.045 * a; S.R.h[1] -= 0.020 * a; S.L.h[0] += 0.006 * sin(t * 5); S.head[1] += 0.05 * sin(t * 1.2); } },
        laughSit: { ...SEAT, ...ON_BAG, chest: [0.02, 0, 0], R: { in: "head", h: [-0.075, 1.085, 0.295], e: [-1, -0.8, 0], f: [0.90, 0.42, -0.05], p: [0.25, 0.05, -0.95], g: 0.12 }, live(S, t) { S.chest[0] += 0.035 * sin(t * 21) * Math.exp(-t * 0.8); } },
    },
    acts: { laugh: { pose: "laugh", face: "laugh", secs: 1.5, in: 0.22 }, laughSit: { pose: "laughSit", face: "laugh", secs: 1.5, in: 0.22 }, hair: { pose: "hair", face: "smile", secs: 2.4 }, hairSit: { pose: "mirror", face: "smile", secs: 2.6 }, wipe: { pose: "polish", face: "calm", secs: 2.4 }, wipeSit: { pose: "wipe", face: "angry", secs: 2.4 }, look: { pose: "look", face: "shut", secs: 2.2 }, lookSit: { pose: "lookSit", face: "shut", secs: 2.4 }, bow: { pose: "bow", secs: 0.9, in: 0.35 }, horn: { pose: "horn", face: "proud", secs: 2.6 }, knock: { pose: "knock", face: "shut", secs: 3 }, button: { pose: "button", face: "calm", secs: 2.6 }, stop: { pose: "stop", face: "proud", secs: 2.5 } },
};
Object.assign(MIREL.poses, givesCoat(MIREL.poses.stand));          // (6.8)
/** from standing in front of a bench to standing (or the other way round): the same picture, another place for .obj */
function shift(m, d) { const o = m.obj; o.position.x += sin(o.rotation.y) * d * o.scale.z; o.position.z += cos(o.rotation.y) * d * o.scale.z; if (d > 0) m.pose("stand", 0); else m.pose("benchUp", 0); m.update(0, {}); }
Object.assign(MIREL.poses, mirels6({ BACK, FEET, ON_ARM }), lamps({ BACK, FEET, ON_ARM, inWater }));
/** wear: { coat: false }: the sweater Bubbe knitted, over a black skirt · { bakery: true }: a bakery bag over her curls, tied under her chin · { shoes: false }: in her stockings (mirelShoes(): the two by themselves) · { bag } as ever.
 *  On a bench (town_mw_bench): the poses bench…; .rise(secs) up from it, .settle(secs) down on it · .sure(): the smile that isn't one, half a second too long, and then nothing */
export function mirel() {
    const m = new Folk(models.fiveMirel, MIREL), wear = m.wear.bind(m), update = m.update.bind(m), soaked = m.soaked.bind(m); let smile = 0, wet = false;
    m.wear = o => { const w = { ...m.on, ...o }; wear({ ...o, scarf: !!w.coat, sweater: !w.coat, hairB: !!w.hair && !w.bakery, bare: !w.shoes }); if (wet) soaked(wet, w.coat ? 0 : 0.62); return m; };
    m.soaked = (on = true) => { wet = on; return soaked(on, m.on.coat ? 0 : 0.62); };          // (the sweater, after hours in the rain: nearly black)
    m.closeup = (on = true) => { m.faceMesh.receiveShadow = !on; return m; };
    lampBearer(m); m.putsIn = b => puts(m, b);          // (6.9: the earring, into Bubbe's ear)
    const wait = secs => new Promise(res => { m.after_ = [secs, res]; });
    // (up: her .obj goes the 0.30 m forward with her at the end, down: at the start; what one sees stays where it is)
    m.rise = async (secs = 1.7) => { m.pose("benchLean", secs * 0.42); await wait(secs * 0.45); m.pose("benchUp", secs * 0.50); await wait(secs * 0.52); shift(m, OFF); return m; };
    m.settle = async (secs = 1.6, into = "bench") => { shift(m, -OFF); m.pose("benchLean", secs * 0.55); await wait(secs * 0.56); m.pose(into, secs * 0.42); await wait(secs * 0.44); return m; };
    // something small and flat between her thumb and her first finger (chocCoin()), for benchTake, benchCoin, benchEat. null: gone
    m.pinch = o => { if (m.held) m.held.removeFromParent(); m.held = o || null; if (o) { o.position.set(-0.0165, -0.0383, 0.004); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.766, -0.643, 0)); m.B.ixR2.add(o); } return m; };
    // "Hold my bag." It's off her arm, and an Object3D that hangs from its handles: lulu.carry(m.giveBag()). Back: m.wear({ bag: true })
    m.giveBag = () => { const o = new THREE.Group(); o.name = "MirelsBag"; o.add(m.loose("bag")); m.wear({ bag: false }); return o; };
    m.sure = () => { m.feel("polite"); smile = 1.9; return m; };
    m.update = (dt, o) => { if (smile > 0 && (smile -= dt) <= 0 && m.face_.name === "polite") m.feel("blank"); if (m.puts_) m.puts_.step(dt); update(dt, o); m.swingLamp(dt); const a = m.after_; if (a && (a[0] -= dt) <= 0) { m.after_ = null; a[1](); } };
    return able(m);          // (chapter 4: mirelnight.js)
}
Object.assign(MIREL.poses, nights(SEAT, ON_BAG));

// ── at the bench, when the whole wedding comes by (chapter 3): in the chain, and one round in the middle, as if she were nineteen. Her bag has Lulu by then (wear({ bag: false })).
{ const { chain, hop, holdout, dance, cheer, clap } = dances({ x: 0.128, y: 0.985, h: 0.715, l: 0.350 }); Object.assign(MIREL.poses, { chain, hop, holdout, cheer, clap, dance: { ...dance, head: [-0.16, 0, 0] },
    // both her hands held out, somebody has them (.hand, .hand2: the bride's); her feet go on dancing
    hands: { ...dance, chest: [-0.03, 0, 0], head: [-0.17, 0, 0], L: { h: [0.115, 0.925, 0.300], e: [1, -0.7, -0.3], f: [-0.05, 0.12, 0.98], p: [0, -0.98, 0.12], g: 0.30, th: 0.3 }, R: { h: [-0.115, 0.925, 0.300], e: [-1, -0.7, -0.3], f: [0.05, 0.12, 0.98], p: [0, -0.98, 0.12], g: 0.30, th: 0.3 }, live(S, t, p) { const l = [...S.L.f], r = [...S.R.f]; dance.live(S, t, p); S.L.f = l; S.R.f = r; S.head[1] -= 0.07 * sin(t * 3.2); } },
    // back on the bench, out of breath, a hand flat on her chest; she's still laughing. No bag: Lulu has it
    benchPuff: { ...BENCH, ...IN_LAP, spine: [-0.03, 0, 0], chest: [0.02, 0, 0], head: [-0.15, 0, 0.05], R: { h: [0.012, 0.812, 0.098], e: [-1, -0.8, 0.1], f: [0.93, 0.32, -0.04], p: [0.02, -0.10, -1], g: 0.05, th: 0.15 }, live(S, t) { const b = sin(t * 7.0), k = 0.35 + 0.65 * Math.exp(-t * 0.16); S.chest[0] -= 0.055 * b * k; S.head[0] += 0.040 * b * k; S.R.h[2] += 0.010 * b * k; S.R.h[1] += 0.006 * b * k; S.L.h[1] += 0.003 * b * k; } },
    // "Hold my bag." Out in front of her, both hands on its handles; then lulu.carry(m.giveBag())
    givebag: { ...BACK, ...FEET, spine: [0.13, 0, 0], chest: [0.15, 0, 0], head: [-0.24, 0, 0.03], bag: [0, 0.832, 0.322, 0, 0, 0], L: { h: [0.050, 0.850, 0.315], e: [1, -0.4, -0.4], f: [-0.72, -0.05, 0.62], p: [-0.30, -0.92, -0.2], g: 0.80, th: 0.7 }, R: { h: [-0.050, 0.850, 0.315], e: [-1, -0.4, -0.4], f: [0.72, -0.05, 0.62], p: [0.30, -0.92, -0.2], g: 0.80, th: 0.7 }, live(S, t) { const a = 0.010 * Math.max(0, sin(t * 4)); S.L.h[2] += a; S.R.h[2] += a; S.bag = [0, 0.832, 0.322 + a, 0, 0, 0]; } } });
    // a small arm goes up; the other hand stays where it was (benchRainWave: from benchRain, the bag beside her)
    const WAVE = { h: [-0.262, 1.055, 0.130], e: [-1, -0.6, 0], f: [-0.08, 1, 0.05], p: [0, 0, 1], g: 0.08 }, waves = (S, t) => { const a = sin(t * 7.5); S.R.h[0] += 0.030 * a; S.R.f[0] = -0.08 + 0.32 * a; }, P = MIREL.poses; P.benchWave = { ...P.bench, R: WAVE, live: waves }; P.benchRainWave = { ...P.benchRain, R: WAVE, live: waves }; }

// ───────────── BUBBE ─────────────
// Round and quick; her hands are never empty for long, and when somebody looks at her too closely one of them goes to her ear.
const R0 = { spine: [0.05, 0, 0], chest: [0.05, 0, 0], neck: [0.02, 0, 0], head: [-0.08, 0, 0], fL: [0.085, 0, 0.02, 0.28, 0], fR: [-0.085, 0, -0.005, -0.28, 0] }, BELLY = { L: { h: [0.095, 0.690, 0.245], e: [1, -0.3, -0.5], f: [-0.85, 0.15, 0.35], p: [-0.35, -0.1, -0.95], g: 0.35 }, R: { h: [-0.105, 0.705, 0.260], e: [-1, -0.3, -0.5], f: [0.85, 0.10, 0.30], p: [0.3, -0.1, -0.95], g: 0.3 } };
const DISH = { L: { h: [0.222, 0.712, 0.245], e: [1, -0.6, -0.5], f: [-0.25, -0.15, 0.95], p: [-0.85, 0.45, -0.15], g: 0.18, th: 0.5 }, R: { h: [-0.222, 0.712, 0.245], e: [-1, -0.6, -0.5], f: [0.25, -0.15, 0.95], p: [0.85, 0.45, -0.15], g: 0.18, th: 0.5 }, bag: [0, 0.690, 0.345] };
const B1 = { sit: true, hips: [0, -0.215, 0], spine: [0.04, 0, 0], chest: [0.05, 0, 0], head: [-0.07, 0, 0], fL: [0.092, 0, 0.268, 0.16, 0], fR: [-0.092, 0, 0.260, -0.16, 0] }, B2 = { L: { h: [0.080, 0.520, 0.262], e: [1, -0.3, -0.5], f: [-0.80, -0.10, 0.55], p: [-0.15, -0.95, -0.25], g: 0.3 }, R: { h: [-0.085, 0.530, 0.268], e: [-1, -0.3, -0.5], f: [0.80, -0.10, 0.55], p: [0.15, -0.95, -0.25], g: 0.3 } };
const BUBBE = {
    name: "Bubbe", still: "stand", seat: "sit", mood: "warm", eager: 1.25,
    // the door, four in the morning (6.9): she has stood behind it so often that she knows how it goes, and now it's true
    // (the names with a 1 come by themselves: then)
    moods: { caught: { wide: 0.62, ache: 0.95, browL: 0.55, browR: 0.55, open: 0.42, still: 1, head: [-0.09, 0, 0], then: [0.90, "caught1"] }, caught1: { wide: 0.45, ache: 1, press: 0.60, blinks: 1, head: [-0.03, 0, 0] },
        idiot: { ache: 0.95, press: 0.50, head: [0.04, 0, 0], then: [0.75, "idiot1"] }, idiot1: { ache: 1.15, press: 1.05, heavy: 0.12, eyes: [-0.34, -0.34], head: [0.09, -0.16, 0.05] },
        leftoff: { ache: 1.10, press: 0.20, frown: 0.12, heavy: 0.10, eyes: [-0.30, -0.36], head: [0.11, -0.14, 0.03], then: [1.40, "leftoff1"] }, leftoff1: { ache: 1.15, open: 0.10, wide: 0.15, eyes: [0, 0.18], blinks: 1, head: [0.10, 0, 0] },
        knees: { smile: 0.55, half: 0.25, ache: 0.55, heavy: 0.12, head: [0.02, 0, 0.11] },
        keys: { ache: 1.10, frown: 0.25, heavy: 0.20, eyes: [-0.12, -0.42], head: [0.13, -0.05, 0], then: [1.60, "keys1"] }, keys1: { ache: 1.20, frown: 0.12, chin: 0.45, well: 0.70, eyes: [0, 0.22], blinks: 1, head: [0.10, 0, 0] },
        no: { ache: 0.45, press: 0.62, wide: 0.05, head: [0, 0, 0] },
        noword: { ache: 1, open: 0.42, wide: 0.15, eyes: [0, 0.10], head: [0.05, 0, 0], then: [0.42, "noword1"] }, noword1: { ache: 1, press: 0.60, eyes: [0, -0.20], head: [0.09, 0, 0], then: [0.50, "noword2"] }, noword2: { ache: 1.10, open: 0.20, eyes: [0, 0.10], head: [0.12, 0, 0], then: [0.28, "asking"] },
        asking: { ache: 1.25, chin: 0.50, open: 0.10, well: 1, eyes: [0, 0.30], head: [0.17, 0, 0.03] }, yes: { ache: 0.75, press: 0.15, well: 1, eyes: [0, 0.24], still: 1, head: [0.13, 0, 0], then: [1.10, "yes1"] }, yes1: { ache: 0.80, press: 0.45, well: 1, blinks: 1, eyes: [0, 0.10], head: [0.05, 0, 0] },
        iknow: { ache: 0.80, press: 0.85, heavy: 0.30, well: 0.50, eyes: [0, -0.30], head: [0.13, 0, 0.02], then: [0.80, "iknow1"] }, iknow1: { ache: 0.90, press: 0.45, well: 0.80, eyes: [0, 0.16], head: [0.07, 0, 0] },
        cold: { ache: 0.95, open: 0.10, well: 0.90, eyes: [0, 0.10], head: [0.06, 0, 0.09] }, held: { flutter: 0.10, blink: 0.74, ache: 0.95, press: 0.20, well: 0.40, still: 1, head: [-0.13, 0, 0], then: [1.90, "held1"] }, held1: { flutter: 0.05, blink: 0.94, ache: 1.10, chin: 0.35, still: 1, head: [-0.13, 0, 0.03] },
        // the first real smile of the whole night: it's a second in coming
        soup: { ache: 0.95, chin: 0.30, well: 1, head: [0.04, 0, 0], then: [0.35, "soup1"] }, soup1: { smile: 1.20, ache: 0.30, well: 1, browL: 0.50, browR: 0.50, head: [-0.06, 0, 0.11]} }, step: { stride: 0.40, lift: 0.030, bob: 0.010, sway: 0.030, roll: 0.075, wide: 0.070, out: 0.22, long: 0.45 },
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
        // through the water: the coat held up out of it (`tuck`: how far her hand has pulled it)
        ...inWater("bubbe", { ...R0, spine: [0.06, 0, 0], chest: [0.04, 0, 0], head: [-0.09, 0, 0] }, { hs: 0.90, e: [0.8, 0.1, -1], f: [0.72, -0.68, 0.10], p: [-0.68, -0.72, 0] }, { h: [-0.222, 0.622, 0.200], e: [-1, 0.1, -0.7], f: [0.24, -0.92, 0.28], p: [0.62, -0.10, -0.78], g: 0.90, ix: 0.88, th: 0.75 }, { more: { tuck: [-0.012, 0.112, 0.046] }, busy: { h: [0.185, 0.600, 0.205], e: [1, 0, -0.7], f: [-0.24, -0.92, 0.28], p: [-0.62, -0.10, -0.78], g: 0.88, th: 0.7 } }),
        // in a kitchen chair: both feet just reach the floor, her hands on her apron
        sit: { ...R0, ...B1, ...B2 },
        earSit: { ...R0, ...B1, ...B2, head: [0.02, -0.16, 0.10], L: { in: "head", h: [0.250, 0.985, 0.088], e: [0.9, -0.8, 0.1], f: [-0.30, 0.92, -0.28], p: [-0.80, -0.35, -0.45], g: 0.45, ix: 0.34, th: 0.75 }, live(S, t) { S.L.h[2] += 0.004 * sin(t * 3.1); S.L.h[1] += 0.003 * sin(t * 2.3); } },
        phoneSit: { ...R0, ...B1, ...B2, head: [0.02, 0.04, -0.09], L: { in: "head", h: [0.232, 1.050, -0.010], e: [1, -0.9, -0.3], f: [-0.05, 0.42, 0.90], p: [-0.98, 0.1, -0.05], g: 0.62, th: 0.5 } },
        // soup
        stir: { ...R0, ...BELLY, chest: [0.12, 0, 0], head: [0.10, 0, 0], L: { h: [0.225, 0.665, 0.10], e: [1, 0.1, -0.5], f: [-0.6, -0.3, 0.6], p: [-0.7, 0.1, -0.7], g: 0.3 }, R: { h: [-0.13, 0.790, 0.290], e: [-1, -0.2, -0.4], f: [0.45, -0.2, 0.85], p: [0.85, 0.1, -0.45], g: 0.85, th: 0.7 }, live(S, t) { S.R.h[0] += 0.035 * cos(t * 3.4); S.R.h[2] += 0.035 * sin(t * 3.4); } },
    },
    acts: { earSit: { pose: "earSit", face: "shut", secs: 2.6, in: 0.55 }, ear: { pose: "ear", face: "shut", secs: 2.6, in: 0.55 }, wag: { pose: "wag", face: "doubt", secs: 2 }, shoo: { pose: "shoo", face: "warm", secs: 2.2 }, oy: { pose: "oy", face: "surprised", secs: 2 } },
};
Object.assign(BUBBE.poses, bubbes6({ R0, BELLY }));
/** wear: { house, indoors, apron } (as she comes) · coat: true, apron: false, indoors: false (out in the rain) · dish, umbrella, phone: with the poses dish / give, umbrella, phone */
export function bubbe() {
    const b = new Folk(models.fiveBubbe, BUBBE), wear = b.wear.bind(b); let label = null;
    b.wear = o => { const w = Object.assign({}, b.on, o); wear({ ...o, collar: !!w.indoors && !b.near, sleeveL: !!(w.inL ?? w.coat), sleeveR: !!(w.inR ?? w.coat), puffL: !!w.indoors && !(w.inL ?? w.coat), puffR: !!w.indoors && !(w.inR ?? w.coat), hair: !b.near, neck: !b.near, ears: !b.near, earringL: !b.near && w.earring !== false }); if (b.on.dish && !label) { label = kugelNote(0.150, 0.062); label.position.set(0, 0.0915, 0.020); label.rotation.set(-Math.PI / 2, 0, 0.09); b.socket("bag").add(label); } if (label) label.visible = !!b.on.dish; return b; };
    // (a face from very near: no shadow ON it. A lamp's shadow map is too coarse for that, its edge gets teeth)
    b.closeup = (on = true) => { b.faceMesh.receiveShadow = !on; return b; };
    b.outside = on => b.wear({ coat: on, apron: !on, indoors: !on });
    if (b.B.tuck) { const r = b.G.tuck.rest, at = [0, 0, 0]; b.after = dt => { const to = b.cur.tuck || [0, 0, 0], k = dt ? 1 - Math.exp(-dt * 9) : 1; for (let i = 0; i < 3; i++) at[i] += (to[i] - at[i]) * k; b.B.tuck.position.set(r.x + at[0], r.y + at[1], r.z + at[2]); }; b.after(0); } return b;
}
// ───────────── LULU ─────────────
// Quick and light on her feet, a little pigeon-toed; the head is always a bit ahead of the rest of her. When it gets serious she gets smaller, not bigger.
const L0 = { spine: [0.02, 0, 0], chest: [0.03, 0, 0], neck: [0.02, 0, 0], head: [-0.03, 0, 0], fL: [0.075, 0, 0.025, 0.10, 0], fR: [-0.080, 0, -0.015, -0.16, 0] }, SIDES = { L: { h: [0.272, 0.892, 0.045], e: [0.5, -0.1, -1], g: 0.28, free: true }, R: { h: [-0.272, 0.892, 0.045], e: [-0.5, -0.1, -1], g: 0.28, free: true } };
const L1 = { sit: true, hips: [0, -0.335, 0], spine: [0.03, 0, 0], chest: [0.04, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.075, 0, 0.375, 0.05, 0], fR: [-0.075, 0, 0.365, -0.05, 0] }, LAP = { L: { h: [0.110, 0.665, 0.245], e: [1, -0.2, -0.6], f: [-0.55, -0.15, 0.8], p: [-0.1, -1, -0.1], g: 0.25 }, R: { h: [-0.110, 0.665, 0.245], e: [-1, -0.2, -0.6], f: [0.55, -0.15, 0.8], p: [0.1, -1, -0.1], g: 0.25 } };
const LULU = {
    name: "Lulu", moods: { spent: { heavy: 0.55, sad: 1, frown: 0.30, open: 0.10, head: [0.10, 0, 0.05] }, strain: { blink: 0.80, squint: 0.6, mad: 1.1, ee: 1, sad: 0.1, head: [0.05, 0, 0.04] }, laugh: { laugh: 1, glad: 1, browL: 0.7, browR: 0.7, head: [-0.12, 0, 0.05] }, smile: { smile: 0.9, squint: 0.05, browL: 0.35, browR: 0.35 }, ashamed: { stray: 1, sad: 0.72, heavy: 0.26, press: 0.45, frown: 0.12, head: [0.09, 0.05, 0.03] } }, still: "stand", seat: "sit", mood: "calm", eager: 1.1, step: { stride: 0.62, lift: 0.045, bob: 0.013, sway: 0.016, roll: 0.032, wide: 0.050, out: 0.06, long: 0.35 },
    poses: {
        stand: { ...L0, ...SIDES, turn: [0, 0.05, 0.015], hips: [0.008, 0, 0] },
        walk: { ...L0, ...SIDES },
        wave: { ...L0, ...SIDES, head: [-0.05, 0, -0.08], R: { h: [-0.315, 1.420, 0.130], e: [-1, -0.6, 0.1], f: [-0.10, 1, 0.08], p: [0, 0, 1], g: 0.05 }, live(S, t) { const a = sin(t * 9); S.R.h[0] += 0.050 * a; S.R.f[0] = -0.10 + 0.4 * a; S.chest[2] -= 0.02 * a; } },
        // ── out in it: wet through, one in the morning. Everything hangs; she pulls her shoulders up and forgets them again
        tired: { ...L0, spine: [0.13, 0, 0.02], chest: [0.20, 0, 0], neck: [0.06, 0, 0], head: [0.04, 0.05, 0.08], hips: [0.015, -0.012, -0.015], fL: [0.060, 0, 0.030, 0.02, 0], fR: [-0.070, 0, -0.030, -0.20, 0], L: { h: [0.225, 0.860, 0.115], e: [0.6, 0, -1], g: 0.35 }, R: { h: [-0.235, 0.860, 0.100], e: [-0.6, 0, -1], g: 0.35 }, live(S, t) { const b = sin(t * 1.5); S.chest[0] += 0.025 * b; S.head[0] += 0.02 * b; const sh = Math.max(0, sin(t * 0.7 + 1)) ** 6 * sin(t * 46) * 0.006; S.L.h[0] += sh; S.R.h[0] -= sh; S.chest[1] += sh * 2; } },
        // arms round herself
        cold: { ...L0, spine: [0.08, 0, 0], chest: [0.16, 0, 0], head: [0.02, 0, 0.05], fL: [0.045, 0, 0.02, -0.12, 0], fR: [-0.050, 0, 0, 0.10, 0], L: { h: [-0.105, 1.120, 0.195], e: [1, -0.8, 0.1], f: [-1, 0.22, -0.10], p: [0, -0.1, -1], g: 0.18 }, R: { h: [0.115, 1.075, 0.225], e: [-1, -0.8, 0.1], f: [1, 0.22, -0.18], p: [0, -0.1, -1], g: 0.18 }, live(S, t) { const a = sin(t * 38) * 0.0035 * (0.4 + 0.6 * Math.max(0, sin(t * 1.3))); S.chest[1] += a * 3; S.head[2] += a * 2; S.L.h[1] += 0.010 * sin(t * 2.6); S.R.h[1] -= 0.010 * sin(t * 2.6); } },
        // hands on her knees: a hundred and ninety-nine steps
        breath: { ...L0, hips: [0, -0.150, -0.150], turn: [0.36, 0, 0], spine: [0.34, 0, 0], chest: [0.24, 0, 0], neck: [-0.10, 0, 0], head: [-0.42, 0, 0], fL: [0.110, 0, 0.09, 0.18, 0], fR: [-0.110, 0, 0.06, -0.18, 0], L: { h: [0.128, 0.580, 0.205], e: [1, 0.3, -0.6], f: [-0.10, -0.72, 0.62], p: [-0.10, -0.62, -0.76], g: 0.22 }, R: { h: [-0.128, 0.575, 0.195], e: [-1, 0.3, -0.6], f: [0.10, -0.72, 0.62], p: [0.10, -0.62, -0.76], g: 0.22 }, live(S, t) { const b = sin(t * 7.2); S.chest[0] -= 0.055 * b; S.spine[0] -= 0.03 * b; S.head[0] += 0.05 * b; S.hips[1] += 0.004 * b; } },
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
        // ── chapter 3. Somebody's coat by its shoulders, toward them (.carry(coatHeld()): it goes where her hands go)
        holdcoat: { ...L0, hips: [0, -0.012, -0.040], turn: [0.10, 0, 0], spine: [0.06, 0, 0], chest: [0.07, 0, 0], head: [-0.02, 0, 0.03], L: { h: [0.132, 1.030, 0.355], e: [1, -0.5, -0.5], f: [-0.10, 0.10, 0.98], p: [-0.35, -0.90, 0.05], g: 0.72, th: 0.7 }, R: { h: [-0.132, 1.030, 0.355], e: [-1, -0.5, -0.5], f: [0.10, 0.10, 0.98], p: [0.35, -0.90, 0.05], g: 0.72, th: 0.7 }, live(S, t) { const a = 0.006 * sin(t * 1.6); S.L.h[1] += a; S.R.h[1] += a; } },
        // that coat, folded once, over her left arm, which she keeps before her (coats.js › coatArm); the other one is free, also as she walks
        coatarm: { ...L0, ...SIDES, head: [0, 0, 0], L: { h: [0.030, 1.020, 0.262], e: [1, -0.5, -0.7], f: [-0.93, 0.05, 0.34], p: [0.20, 0.55, -0.80], g: 0.35, th: 0.3 } },
        // bent down, both arms round the shoulders of somebody who sits (they: 0.50 m in front of her, their shoulders at 0.95)
        wrap: { ...L0, hips: [0, -0.070, -0.160], turn: [0.40, 0, 0], spine: [0.16, 0, -0.05], chest: [0.12, 0, -0.07], neck: [-0.05, 0, 0], head: [-0.22, -0.22, 0.16], fL: [0.085, 0, 0.060, 0.10, 0], fR: [-0.085, 0, -0.080, -0.16, 0], L: { h: [0.235, 0.915, 0.500], e: [1, -0.2, -0.2], f: [-0.45, -0.10, 0.88], p: [-0.88, -0.10, -0.45], g: 0.12 }, R: { h: [-0.235, 0.905, 0.500], e: [-1, -0.2, -0.2], f: [0.45, -0.10, 0.88], p: [0.88, -0.10, -0.45], g: 0.12 }, live(S, t) { const a = 0.008 * sin(t * 1.3); S.L.h[1] += a; S.R.h[1] -= a; } },
        // down on her heels in front of a bench, her hands on her own knees
        crouch: { ...L0, stiff: true, hips: [0, -0.555, -0.070], turn: [0.16, 0, 0], spine: [0.14, 0, 0], chest: [0.08, 0, 0], neck: [-0.06, 0, 0], head: [-0.30, 0, 0.03], fL: [0.085, 0, 0.110, 0.12, 0.20], fR: [-0.085, 0, 0.000, -0.14, 0.50], L: { h: [0.120, 0.535, 0.300], e: [1, 0, -0.5], f: [-0.35, -0.45, 0.82], p: [-0.10, -0.88, -0.45], g: 0.22 }, R: { h: [-0.120, 0.520, 0.260], e: [-1, 0, -0.5], f: [0.35, -0.45, 0.82], p: [0.10, -0.88, -0.45], g: 0.22 } },
        // one hand on the upper edge of an open car door (0.95 m high, 0.36 m to her right, 0.28 m in front of her)
        holddoor: { ...L0, ...SIDES, turn: [0, -0.10, 0.015], hips: [0.012, 0, 0], chest: [0.04, -0.06, 0], R: { h: [-0.345, 1.005, 0.215], e: [-0.8, -0.2, -0.8], f: [-0.12, -0.32, 0.94], p: [0.05, -0.94, -0.32], g: 0.34, th: 0.3 } },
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
// ── the ring and the four hundred: she runs in front. Her left hand has somebody (.hand2 = { x, y, z, w, left: true }), her right one is up
{ const D = dances({ x: 0.220, y: 1.300, h: 0.800, l: 0.432 }), UP = { h: [-0.350, 1.600, 0.110], e: [-1, -0.5, -0.1], f: [-0.18, 1, 0.05], p: [0, 0, 1], g: 0.06 }; Object.assign(LULU.poses, {
    chain: { ...D.chain, spine: [0.02, 0.16, 0], chest: [0.00, 0.20, 0], neck: [-0.06, -0.06, 0], head: [-0.13, -0.14, 0.03], R: UP, L: { ...D.chain.L, h: [0.285, 1.085, -0.385] }, live(S, t, p) { D.chain.live(S, t, p); S.R.h[0] += 0.035 * sin(t * 9); S.R.f[0] += 0.22 * sin(t * 9); } },
    hop: { ...D.hop, spine: [0.02, 0.16, 0], chest: [0.00, 0.20, 0], R: UP, L: { ...D.chain.L, h: [0.285, 1.085, -0.385] } }, cheer: D.cheer, clap: D.clap, dance: D.dance,
    // "Come!" Her left hand out behind her, to whoever's next; she looks there
    holdout: { ...L0, ...SIDES, hips: [0.020, -0.012, 0], turn: [0, 0.14, 0.02], spine: [0.03, 0.18, -0.03], chest: [0.03, 0.22, -0.03], neck: [0.02, 0.20, 0], head: [-0.07, 0.42, 0.04], fL: [0.110, 0, -0.030, 0.55, 0], fR: [-0.085, 0, 0.070, 0.05, 0], L: { h: [0.530, 1.130, -0.190], e: [0.4, -1, 0.1], f: [0.85, 0.05, -0.50], p: [0.10, 0.96, 0.10], g: 0.10, th: 0.1 }, live(S, t) { const a = sin(t * 5.2); S.L.h[1] += 0.012 * a; S.L.g += 0.12 * Math.max(0, a); } },
    // somebody else's handbag, by its handles, a little away from her (.carry(mirel.giveBag())); holdbag: the same under another name
    bag: { ...L0, hips: [0, 0, -0.012], spine: [-0.02, 0, 0], chest: [0.02, 0, 0], neck: [0.05, 0, 0], head: [0.10, 0, 0.07], fL: [0.062, 0, 0.010, -0.10, 0], fR: [-0.062, 0, 0, 0.12, 0], L: { h: [0.052, 1.045, 0.300], e: [1, -0.3, -0.5], f: [-0.72, -0.05, 0.62], p: [-0.30, -0.92, -0.2], g: 0.82, th: 0.7 }, R: { h: [-0.052, 1.045, 0.300], e: [-1, -0.3, -0.5], f: [0.72, -0.05, 0.62], p: [0.30, -0.92, -0.2], g: 0.82, th: 0.7 }, live(S, t) { const q = t % 5, a = q > 3.2 && q < 4.3 ? sin((q - 3.2) / 1.1 * PI) : 0; S.head[0] -= 0.13 * a; S.head[1] += 0.45 * a; S.L.h[1] += 0.010 * a; S.R.h[1] += 0.010 * a; } },
}); LULU.poses.holdbag = LULU.poses.bag;
    // on the floor beside a couch, her back against it (.obj: where her back is), her knees up, her arms round them. She's very tired
    LULU.poses.floor = { ...L0, stiff: true, sit: true, knee: [0, 1, 0.5], hips: [0, -0.745, 0.135], turn: [-0.10, 0, 0], spine: [0.12, 0, 0.02], chest: [0.15, 0, 0.03], neck: [0.04, 0, 0.05], head: [0.04, 0.05, 0.13], fL: [0.075, 0, 0.610, 0.10, -0.12], fR: [-0.075, 0, 0.560, -0.08, -0.06], L: { h: [0.085, 0.395, 0.420], e: [1, 0.1, -0.4], f: [-0.93, -0.16, 0.30], p: [-0.12, -0.92, -0.35], g: 0.28, th: 0.2 }, R: { h: [-0.075, 0.420, 0.427], e: [-1, 0.1, -0.4], f: [0.94, -0.14, 0.28], p: [0.10, -0.94, -0.30], g: 0.24, th: 0.2 } };
    // at the wheel, and somebody on her right has something to do in her hair: she holds still, and helps a little
    { const D = LULU.poses.drive; LULU.poses.hairsit = { ...D, turn: [0.04, 0, 0.03], spine: [0.07, 0, 0.07], chest: [0.08, 0, 0.08], neck: [0.02, 0, 0.05], head: [-0.02, 0.03, 0.13] }; } Object.assign(LULU.poses, hands(L0, SIDES), onKerb); Object.assign(LULU.acts, acts4); Object.assign(LULU.poses, lulus(L0, L1, LAP, SIDES)); Object.assign(BUBBE.poses, bubbes({ R0, BELLY, B1, B2 })); }          // (chapter 4: laces.js)
/** She comes as the player has her (the regular save: clothes, jewelry, hairdo, hair colour). lulu({ outfit, hair, color }): as you say.
 *  .dress({ top: id … }) · .hairdo("bouncy") · update(dt, { wind: 6 }) or .wind = 6: metres a second from in front, or [x, y, z] · .drive(car): into the driver's seat, .steer = -1 … 1 · .hand = { x, y, z, w, left }: a hand to a point of the world (.hand2: the other one)
 *  .confetti(): thirteen pale bits in her hair, in whichever she wears; confetti(false): out · .carry(thing): an Object3D whose origin is the middle between her two hands, carry(null): put down (it stays where it was) */
export function lulu(o) { return new Story(models.fiveLulu, LULU, o); }

// ───────────── IMA ─────────────
// At the kitchen table: the chair's seat is at 0.46, the table top at 0.76 and its edge about 0.2 in front of her. She moves slowly and does the next thing; the towel stays on her shoulder.
const I0 = { spine: [0.05, 0, 0], chest: [0.06, 0, 0], neck: [0.03, 0, 0], head: [-0.05, 0, 0], fL: [0.085, 0, 0.015, 0.16, 0], fR: [-0.085, 0, -0.010, -0.16, 0] }, IS = { L: { h: [0.262, 0.890, 0.060], e: [0.6, -0.1, -1], g: 0.28, free: true }, R: { h: [-0.262, 0.890, 0.060], e: [-0.6, -0.1, -1], g: 0.28, free: true } };
const I1 = { sit: true, hips: [0, -0.255, 0], spine: [0.07, 0, 0], chest: [0.09, 0, 0], neck: [0.03, 0, 0], head: [-0.06, 0, 0], fL: [0.085, 0, 0.345, 0.08, 0], fR: [-0.085, 0, 0.330, -0.08, 0] }, ON_TABLE = { L: { h: [0.150, 0.800, 0.330], e: [1, -0.4, -0.3], f: [-0.80, -0.02, 0.6], p: [-0.05, -1, 0], g: 0.18 }, R: { h: [-0.165, 0.800, 0.320], e: [-1, -0.4, -0.3], f: [0.80, -0.02, 0.6], p: [0.05, -1, 0], g: 0.18 } };
const BOWL = { L: { h: [0.125, 1.020, 0.265], e: [1, -0.7, -0.5], f: [-0.62, 0.05, 0.78], p: [-0.62, 0.62, -0.45], g: 0.30, th: 0.2 }, R: { h: [-0.125, 1.020, 0.265], e: [-1, -0.7, -0.5], f: [0.62, 0.05, 0.78], p: [0.62, 0.62, -0.45], g: 0.30, th: 0.2 }, bag: [0, 1.030, 0.335] };
/** the same pose the other way round */
const mirror = p => { const v = a => a && [-a[0], a[1], a[2], ...a.slice(3)], r = a => a && [a[0], -a[1], -a[2]], f = a => a && [-a[0], a[1], a[2], -a[3], a[4]], h = a => a && Object.assign({}, a, { h: v(a.h), e: v(a.e) }, a.f ? { f: v(a.f), p: v(a.p) } : 0); return Object.assign({}, p, { hips: v(p.hips), turn: r(p.turn), spine: r(p.spine), chest: r(p.chest), neck: r(p.neck), head: r(p.head), L: h(p.R), R: h(p.L), fL: f(p.fR), fR: f(p.fL) }); };
// asleep on her arm: her face to her left (asleepR: to her right). A back that goes up and down is all there is to see
const ASLEEP = { ...I1, stiff: true, table: 0.775, turn: [0.15, 0, 0], spine: [0.33, 0, 0], chest: [0.38, 0, 0], neck: [0.30, 0, 0], head: [-0.488, 1.513, 0.334], L: { h: [0.235, 0.800, 0.520], e: [1, -0.3, 0], f: [-0.62, -0.02, 0.78], p: [0, -1, 0], g: 0.25 }, R: { h: [-0.020, 0.803, 0.480], e: [-1, -0.4, 0], f: [0.86, -0.02, 0.50], p: [0, -1, 0], g: 0.20 }, live(S, t) { const b = sin(t * 1.15); S.chest[0] -= 0.020 * b; S.spine[0] -= 0.012 * b; S.neck[0] += 0.028 * b; } };
const IMA = {
    name: "Ima", still: "stand", seat: "sit", mood: "calm", eager: 0.8, style: { hair: "#4a2d26", a: "#d98412", b: "#f7bd3c" }, step: { stride: 0.52, lift: 0.030, bob: 0.009, sway: 0.020, roll: 0.040, wide: 0.058, out: 0.14, long: 0.35 },
    moods: { asleep: { blink: 1, sad: 0.35, open: 0.10 }, half: { heavy: 0.92, sad: 0.55, browL: 0.55, browR: 0.30, open: 0.06, head: [0.04, 0, 0.05] }, calm: { sad: 0.22, heavy: 0.10 }, warm: { smile: 0.62, sad: 0.45, squint: 0.10, head: [0.02, 0, 0.07] }, worried: { sad: 0.95, wide: 0.35, browL: 0.25, browR: 0.25, press: 0.35, head: [0.04, 0, 0.05] }, laugh: { laugh: 0.8, glad: 1, browL: 0.5, browR: 0.5, head: [-0.05, 0, 0.05] } },
    poses: {
        stand: { ...I0, ...IS }, walk: { ...I0, ...IS },
        asleep: ASLEEP, asleepR: mirror(ASLEEP),
        // "I was resting." Up on one arm, the other hand looks for her eyes
        half: { ...I1, table: 0.775, turn: [0.10, 0, 0], spine: [0.12, 0, 0.06], chest: [0.16, 0.05, 0.05], neck: [0.05, 0, 0], head: [0.02, 0.18, 0.16], L: { h: [0.165, 0.800, 0.400], e: [1, -0.4, 0], f: [-0.88, -0.03, 0.45], p: [-0.03, -1, 0], g: 0.22 }, R: { in: "head", h: [-0.170, 1.500, 0.235], e: [-1, -0.8, 0.1], f: [0.80, 0.58, -0.05], p: [0.20, 0.05, -0.97], g: 0.55, ix: 0.40 }, live(S, t) { const k = Math.max(0, 1 - t / 5); S.R.h[0] += 0.014 * sin(t * 6) * k; S.R.h[1] += 0.008 * cos(t * 6) * k; S.head[0] += 0.05 * Math.max(0, sin(t * 0.9)) ** 3; } },
        sit: { ...I1, ...ON_TABLE },
        // her chin on her hand, listening to what isn't being said
        listen: { ...I1, ...ON_TABLE, turn: [0.08, 0, 0], spine: [0.10, 0, 0], chest: [0.12, 0, 0.04], head: [-0.04, 0, 0.12], R: { in: "head", h: [-0.110, 1.335, 0.165], e: [-1, -1, 0.4], f: [-0.25, 0.92, 0.05], p: [0.50, 0.30, -0.80], g: 0.55 } },
        // at the stove: round and round. She talks over her shoulder
        stir: { ...I0, spine: [0.07, 0, 0], chest: [0.12, 0, 0], head: [0.14, 0, 0], L: { h: [0.235, 0.985, 0.200], e: [1, -0.1, -0.7], f: [0.15, -0.45, 0.88], p: [0, -0.9, -0.4], g: 0.15 }, R: { h: [-0.105, 1.190, 0.285], e: [-1, -0.5, -0.3], f: [0.55, -0.20, 0.80], p: [0.80, -0.10, -0.55], g: 0.90, th: 0.8 }, live(S, t) { S.R.h[0] += 0.045 * cos(t * 2.7); S.R.h[2] += 0.040 * sin(t * 2.7); S.chest[1] += 0.03 * cos(t * 2.7); } },
        // two hands under a full bowl; she watches the soup, not the floor
        bowl: { ...I0, ...BOWL, chest: [0.09, 0, 0], head: [0.13, 0, 0] },
        serve: { ...I0, ...BOWL, turn: [0.30, 0, 0], hips: [0, -0.03, -0.09], spine: [0.24, 0, 0], chest: [0.20, 0, 0], head: [-0.24, 0, 0], L: { ...BOWL.L, h: [0.118, 0.835, 0.490] }, R: { ...BOWL.R, h: [-0.118, 0.835, 0.490] }, bag: [0, 0.800, 0.545] },
        // "Give me the coat, it's soaking."
        coat: { ...I0, spine: [0.08, 0, 0], chest: [0.09, 0, 0], head: [-0.04, 0, 0.05], L: { h: [0.185, 1.075, 0.330], e: [1, -1, -0.3], f: [-0.10, 0.10, 0.99], p: [-0.30, 0.94, 0], g: 0.12 }, R: { h: [-0.185, 1.075, 0.330], e: [-1, -1, -0.3], f: [0.10, 0.10, 0.99], p: [0.30, 0.94, 0], g: 0.12 }, live(S, t) { const a = Math.max(0, sin(t * 4.2)) * 0.022; S.L.h[1] += a; S.R.h[1] += a; } },
        // "Sit, sit." Two pats in the air, over a chair
        sitsit: { ...I0, ...IS, turn: [0, 0.10, 0], spine: [0.08, 0, 0], chest: [0.08, 0.05, 0], head: [-0.02, 0, 0.06], R: { h: [-0.235, 1.010, 0.300], e: [-1, -0.4, -0.5], f: [-0.10, 0.02, 1], p: [0, -1, 0], g: 0.10 }, live(S, t) { S.R.h[1] -= 0.045 * Math.max(0, sin(t * 5.5)); } },
        // the back of her hand against a wet cheek
        cheek: { ...I0, ...IS, spine: [0.15, 0, 0], head: [-0.02, 0, 0.10], R: { h: [-0.140, 1.330, 0.385], e: [-1, -0.8, 0], f: [0.15, 0.62, 0.77], p: [0.50, 0.40, -0.75], g: 0.18 } },
        // drying her hands on the towel, though they're dry
        dry: { ...I0, chest: [0.10, 0, 0], head: [0.03, 0, 0.04], L: { h: [0.070, 1.005, 0.235], e: [1, -0.5, -0.3], f: [-0.70, 0.35, 0.62], p: [-0.25, -0.05, -0.95], g: 0.55 }, R: { h: [-0.055, 1.020, 0.260], e: [-1, -0.5, -0.3], f: [0.75, 0.30, 0.58], p: [0.20, -0.10, -0.95], g: 0.55 }, live(S, t) { const a = t * 6; S.R.h[0] += 0.022 * cos(a); S.R.h[1] += 0.014 * sin(a); S.L.h[0] -= 0.016 * cos(a + 1); } },
    },
    acts: { sitsit: { pose: "sitsit", face: "warm", secs: 1.8 }, coat: { pose: "coat", face: "worried", secs: 2.4 }, cheek: { pose: "cheek", face: "worried", secs: 2.2, in: 0.5 }, dry: { pose: "dry", secs: 2.4 }, serve: { pose: "serve", face: "warm", secs: 1.6, in: 0.5 }, half: { pose: "half", face: "half", secs: 4, in: 0.9 }, halfSit: { pose: "half", face: "half", secs: 4, in: 0.9 } },
};
/** wear: { towel } (as she comes) · bowl: with the poses bowl / serve · ladle: with stir · asleep: .pose("asleep", 0).feel("asleep"); waking: .pose("half", 1.2).feel("half") */
export function ima() { return new Haired(models.fiveIma, IMA, { k: 150, d: 8, fall: 0.72, soft: 0.8 }); }

// ───────────── DINA, 5 ─────────────
// Nothing about her is ever quite still, except when she wants something: then she's a post.
const D0 = { spine: [-0.02, 0, 0], chest: [-0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.060, 0, 0.015, 0.05, 0], fR: [-0.060, 0, -0.005, -0.05, 0] }, DS = { L: { h: [0.205, 0.600, 0.030], e: [0.7, 0, -1], g: 0.22, free: true }, R: { h: [-0.205, 0.600, 0.030], e: [-0.7, 0, -1], g: 0.22, free: true } };
const D1 = { sit: true, hips: [0, -0.155, 0], spine: [0.02, 0, 0], chest: [0.02, 0, 0], neck: [0.02, 0, 0], head: [-0.05, 0, 0], fL: [0.062, 0.040, 0.275, 0.08, 0.10], fR: [-0.062, 0.040, 0.275, -0.08, 0.10], bag: [0, 0.462, 0.256] }, KICK = (S, t) => { if (S.fL[1] < 0.03) return; S.fL[2] += 0.05 * sin(t * 3.1); S.fR[2] += 0.05 * sin(t * 3.1 + 2.6); }, SEATED = { L: { h: [0.150, 0.500, 0.060], e: [0.8, 0.2, -1], f: [0.10, -0.55, 0.80], p: [0, -0.9, -0.5], g: 0.3 }, R: { h: [-0.150, 0.500, 0.060], e: [-0.8, 0.2, -1], f: [-0.10, -0.55, 0.80], p: [0, -0.9, -0.5], g: 0.3 } };
const DISHD = { L: { h: [0.198, 0.505, 0.165], e: [1, -0.1, -0.7], f: [-0.10, -0.05, 1], p: [-0.95, 0.10, -0.1], g: 0.30, th: 0.1 }, R: { h: [-0.198, 0.505, 0.165], e: [-1, -0.1, -0.7], f: [0.10, -0.05, 1], p: [0.95, 0.10, -0.1], g: 0.30, th: 0.1 }, bag: [0, 0.462, 0.256] };
const UPR = { h: [-0.215, 0.800, 0.235], e: [-0.8, -1, -0.2], f: [0.02, 1, -0.05], p: [0.08, 0.05, 1], g: 0.03, th: 0.20 };
const DINA = {
    name: "Dina", still: "stand", seat: "sit", mood: "calm", eager: 1.2, style: { hair: "" }, step: { stride: 0.42, lift: 0.045, bob: 0.016, sway: 0.014, roll: 0.040, wide: 0.045, out: 0.02, long: 0.40 },
    moods: { want: { mad: 0.45, wide: 0.35, browL: 0.35, browR: 0.35, press: 1, frown: 0.30, head: [0.08, 0, 0.04] }, please: { sad: 0.95, wide: 0.6, browL: 0.4, browR: 0.4, smile: 0.15, head: [0.06, 0, 0.12] }, ow: { sad: 1, squint: 0.55, ee: 0.75, frown: 0.80, browL: 0.3, browR: 0.3, head: [-0.05, 0, 0] }, smile: { smile: 0.95, browL: 0.35, browR: 0.35 }, laugh: { laugh: 1, glad: 1, browL: 0.6, browR: 0.6, head: [-0.12, 0, 0.05] }, doubt: { browL: 1, mad: 0.25, smirk: 0.5, squint: 0.12, heavy: 0.10, head: [0.02, 0.05, 0.13] }, sulk: { mad: 0.9, frown: 0.9, press: 0.5, heavy: 0.15, head: [0.12, 0, 0] } },
    poses: {
        stand: { ...D0, ...DS, live(S, t) { const a = sin(t * 1.9); S.turn[1] += 0.10 * a; S.chest[1] += 0.10 * a; S.head[1] -= 0.12 * a; S.L.h[2] += 0.03 * a; S.R.h[2] -= 0.03 * a; } },
        walk: { ...D0, ...DS },
        wave: { ...D0, ...DS, R: { h: [-0.300, 1.040, 0.090], e: [-1, -0.3, 0.1], f: [-0.10, 1, 0.05], p: [0, 0, 1], g: 0.02 }, live(S, t) { const a = sin(t * 12); S.R.h[0] += 0.050 * a; S.R.f[0] = -0.1 + 0.5 * a; S.hips[1] += 0.012 * Math.abs(sin(t * 6)); S.chest[2] += 0.05 * a; } },
        // ── in the back of the car (ride(car)); feet that don't reach the floor
        sit: { ...D1, ...SEATED, live: KICK },
        dish: { ...D1, ...DISHD, live: KICK },
        // "It goes around. Look. It's a bagel." (wear phone)
        show: { ...D1, ...DISHD, spine: [0.05, 0, 0], chest: [0.05, 0.14, 0], R: UPR, live(S, t) { S.R.h[0] += 0.010 * sin(t * 2.3); S.R.h[1] += 0.010 * sin(t * 3.1); S.R.p[0] = 0.08 + 0.12 * sin(t * 1.7); } },
        // looking at it herself, her nose nearly on it
        map: { ...D1, ...DISHD, chest: [0.12, 0, 0], head: [0.16, -0.10, 0.05], R: { h: [-0.100, 0.690, 0.225], e: [-1, -0.8, -0.2], f: [0.42, 0.72, 0.50], p: [0.10, 0.50, -0.85], g: 0.03, th: 0.20 } },
        // ── "Ow. Ow. I have it. Ow." One hand under it, the other in the air, and round again; off her knees, over the seat backs, where one sees it
        ow: { ...D1, ...DISHD, spine: [-0.04, 0, 0], chest: [-0.04, 0, 0], live(S, t, p) { const w = t * 7.5, q = Math.max(0, Math.exp(-t * 0.10)), a = Math.max(0, sin(w)) * q, b = Math.max(0, -sin(w)) * q, j = Math.abs(sin(w)) * 0.050 * q; const up = 0.15 * ease(t / 0.35) * q; S.L.h[1] += up; S.R.h[1] += up; S.bag = [0, 0.475 + up + j, 0.256, 0.10 * sin(w * 0.5) * q, 0, 0.13 * sin(w) * q]; S.L.h[1] += j + 0.115 * a + 0.024 * sin(w) * q; S.L.h[0] += 0.060 * a; S.R.h[1] += j + 0.115 * b - 0.024 * sin(w) * q; S.R.h[0] -= 0.060 * b; S.L.g = 0.30 - 0.28 * a; S.R.g = 0.30 - 0.28 * b; S.hips[1] += j * 0.35; S.fL[2] += 0.05 * a; S.fL[1] += 0.05 * a; S.fR[1] += 0.05 * b; S.head[2] += 0.07 * sin(w * 0.5); const m = p.face_; if (m.name === "ow") { const o = Math.sin(w * 0.5) > 0.1; m.mood.oo = o ? 0.95 : 0; m.mood.ee = o ? 0 : 0.75; m.mood.frown = o ? 0 : 0.80; m.mood.squint = o ? 0 : 0.55; } } },
        // ── what she wants, she wants: both hands on the back of the seat in front, her chin over it
        want: { ...D1, turn: [0.14, 0, 0], spine: [0.30, 0, 0], chest: [0.16, 0, 0], neck: [-0.05, 0, 0], head: [-0.26, 0, 0], stiff: true, L: { h: [0.195, 0.625, 0.365], e: [1, -0.5, -0.4], f: [-0.10, 0.05, 1], p: [0, -1, 0.05], g: 0.60, th: 0.3 }, R: { h: [-0.195, 0.625, 0.365], e: [-1, -0.5, -0.4], f: [0.10, 0.05, 1], p: [0, -1, 0.05], g: 0.60, th: 0.3 } },
        // the same on her feet: she has hold of somebody's sleeve, and pulls
        tug: { ...D0, turn: [0, 0.12, 0], spine: [-0.05, 0, 0], head: [-0.24, 0, 0.08], L: DS.L, R: { h: [-0.070, 0.855, 0.250], e: [-1, -0.8, 0], f: [0.10, 0.55, 0.80], p: [0.30, -0.80, 0.45], g: 0.92, th: 0.8 }, live(S, t) { const q = t % 1.6, a = q < 0.5 ? Math.abs(sin(q * 12.6)) : 0; S.R.h[1] -= 0.035 * a; S.R.h[2] -= 0.030 * a; S.chest[0] -= 0.05 * a; } },
        // out of the window: "Can I have your earrings?"
        lean: { ...D1, turn: [0.16, 0, 0], spine: [0.24, 0, 0], chest: [0.10, 0, 0], head: [-0.26, 0, 0.10], L: { h: [0.090, 0.610, 0.255], e: [1, -0.4, -0.3], f: [-0.45, -0.10, 0.88], p: [0, -1, -0.1], g: 0.35 }, R: { h: [-0.110, 0.860, 0.290], e: [-1, -0.8, 0], f: [0.05, 0.62, 0.78], p: [0.35, -0.70, 0.45], g: 0.85, ix: 0.0, th: 0.6 }, live(S, t) { S.R.h[1] += 0.012 * sin(t * 5); } },
        point: { ...D1, ...SEATED, chest: [0.04, -0.20, 0], R: { h: [-0.265, 0.800, 0.170], e: [-0.6, -1, -0.3], f: [-0.55, 0.12, 0.82], p: [0.2, -0.95, 0], g: 0.92, ix: 0, th: 0.7 }, live(S, t) { S.R.h[1] += 0.016 * Math.abs(sin(t * 6)); S.R.h[2] += 0.012 * Math.abs(sin(t * 6)); } },
        // between the seats to the horn, because nobody else does it: over the driver's arm, not through it
        honk: { ...D1, stiff: true, hips: [-0.100, -0.080, 1.000], turn: [0.90, 0.30, -0.15], spine: [0.10, 0.10, 0], chest: [0.08, 0.10, 0], neck: [-0.10, 0, 0], head: [-0.72, 0.10, 0], fL: [0.060, 0.060, 0.560, 0.08, 0.95], fR: [-0.050, 0.060, 0.500, -0.08, 0.95], bag: [0, 0.330, 0.130], L: { h: [0.335, 0.400, 1.240], e: [-0.1, 1, 0], f: [0.12, -0.45, 0.88], p: [0, -0.88, -0.45], g: 0.05 }, R: { h: [-0.260, 0.280, 1.060], e: [-1, 0, -0.3], f: [0.1, 0, 1], p: [0, -1, 0], g: 0.25 }, live(S, t) { const k = Math.min(1, Math.max(0, 1 - t / 0.42) + Math.max(0, (t - 1.05) / 0.2)); S.L.h[1] += 0.22 * k + 0.02 * Math.max(0, sin(t * 9)); S.L.h[2] -= 0.06 * k; } },
        // "Do it again!"
        cheer: { ...D1, L: { h: [0.262, 0.985, 0.055], e: [1, -0.2, 0.1], f: [0.10, 1, 0], p: [0, 0, 1], g: 0.05 }, R: { h: [-0.262, 0.985, 0.055], e: [-1, -0.2, 0.1], f: [-0.10, 1, 0], p: [0, 0, 1], g: 0.05 }, live(S, t) { const a = Math.abs(sin(t * 7)); S.hips[1] += 0.045 * a; for (const s of "LR") S[s].h[1] += 0.05 * a; S.head[2] += 0.08 * sin(t * 7); KICK(S, t * 2); } },
        sulk: { ...D1, chest: [0.09, 0, 0], head: [0.05, 0.22, 0], stiff: true, L: { h: [-0.075, 0.635, 0.150], e: [1, -0.7, 0], f: [-0.97, 0.16, 0.05], p: [0, 0, -1], g: 0.4 }, R: { h: [0.080, 0.610, 0.172], e: [-1, -0.7, 0], f: [0.97, 0.16, -0.05], p: [0, 0, -1], g: 0.4 } },
    },
    acts: { waveSit: { pose: "cheer", face: "smile", secs: 1.6 }, wave: { pose: "wave", face: "smile", secs: 1.8 }, cheer: { pose: "cheerUp", face: "laugh", secs: 1.8, in: 0.2 }, cheerSit: { pose: "cheer", face: "laugh", secs: 1.8, in: 0.2 }, show: { pose: "showUp", secs: 3 }, showSit: { pose: "show", secs: 3 }, point: { pose: "pointUp", face: "surprised", secs: 1.8 }, pointSit: { pose: "point", face: "surprised", secs: 1.8 }, honkSit: { pose: "honk", face: "want", secs: 1.3, in: 0.3 }, owSit: { pose: "ow", face: "ow", secs: 5, in: 0.1 }, tug: { pose: "tug", face: "want", secs: 3 } },
};
// the same on her feet
for (const n of ["dish", "show", "cheer", "point"]) { const p = DINA.poses[n], up = h => Object.assign({}, h, { h: [h.h[0], h.h[1] + 0.155, h.h[2]] }), q = DINA.poses[n + "Up"] = { ...p, ...D0, hips: [0, 0, 0], chest: p.chest, L: up(p.L), R: up(p.R) }; delete q.sit; if (p.bag) q.bag = [p.bag[0], p.bag[1] + 0.155, p.bag[2]]; }
/** Everything she does sitting, she can do standing: dishUp, showUp, cheerUp, pointUp. wear: phone (with show, map) · dish: the full one in its foil, empty: the one she brings back (with dish, show, map, ow) · .ride(car): between the seats of the game's car, behind them */
export function dina() {
    const d = new Haired(models.fiveDina, DINA, { k: 95, d: 4.6, fall: 0.62, soft: 1.15 }), wear = d.wear.bind(d); let label = null;
    d.wear = o => { wear(o); if (d.on.dish && !label) { label = kugelNote(0.150, 0.062); label.position.set(0, 0.0915, 0.020); label.rotation.set(-Math.PI / 2, 0, 0.09); d.socket("bag").add(label); } if (label) label.visible = !!d.on.dish; return d; };
    d.ride = (car = ctx.car) => { d.still_ = true; d.obj.position.set(...RIDE); d.obj.rotation.set(0, 0, 0); (car.driver.parent || car.driver).add(d.obj); d.pose("sit", 0); d.update(0, { sit: true }); return d; }; return d;
}
const RIDE = [0, 0.72, -1.12];
/** The label on the kugel, w × h metres, in Bubbe's own hand (assets/fivemin/kugel.jpg; the back of ticket 37 is in the same one, and one is meant to know it again) */
export function kugelNote(w, h) {
    const c = document.createElement("canvas"); c.width = 512; c.height = Math.round(512 * h / w); const g = c.getContext("2d"); g.fillStyle = "#f1e6c4"; g.fillRect(0, 0, c.width, c.height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const i = new Image(); i.onload = () => { g.drawImage(i, 0, 0, c.width, c.height); t.needsUpdate = true; }; i.onerror = () => { g.fillStyle = "#23408f"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 96px 'Bradley Hand','Segoe Print',Fredoka,cursive"; g.fillText("KUGEL", c.width / 2, c.height * 0.32); g.font = "600 62px 'Bradley Hand','Segoe Print',Fredoka,cursive"; g.fillText("since 1962", c.width / 2, c.height * 0.75); t.needsUpdate = true; }; i.src = new URL("../../../assets/fivemin/kugel.jpg", import.meta.url).href;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.receiveShadow = true; return m;
}
/** Everybody there is, by the name of their function. */
export const ALL = Object.keys(KEY).filter(k => !["earring", "intoCoat", "coatOut", "homeThings"].includes(k));          // (those need somebody: b, l, m)
export { MOODS, WAYS };
