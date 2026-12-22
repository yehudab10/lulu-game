// features/pets/shapes.js — 🐾 what her pets LOOK like: the animal kit's species data (rig.js builds them; sizes in metres).
// A look is a set of overrides on its species. The farm's animals are the same kind of data, in features/farm.
//
// A "quad" (four legs):
//   body { len (hips → chest), rx, ry (half width / height), chest, rump (× the body's section), ruff, shell }
//   legs { len, r, paw, spread, thigh, shoulder, sock (0..1 where the paw colour starts), splay }
//   neck { len, r, pitch (0 = forward … 1.57 = straight up), up, fwd }
//   head { r: [x, y, z], muzzle { len, rx, ry, drop }, nose, eye, eyeX, eyeY, eyeZ, cheek, tuft,
//          ears { kind: "flop" | "up" | "long" | "round", len, w, at: [x, y, z] from the head's centre, out, lean } }
//   tail { len, r, tip, pitch, curl, fluff, kind: "pom" }
//   fur  { base, belly, chest, rump, legs, paws, neck, head, face, muzzle, jaw, nose, ears, earIn, tail, tailTip, eye, … }
//   gait { trot, run (m/s, at scale 1, where the gait changes), hop: true, swing, lift, stride: { walk, trot, run, hop } }
//   extra [ { type: "ell" | "cap" | "ring", bone, mirror?, c | a + b (from that bone's place), r | ra + rb, col } ]
// A "bird": body { r: [x, long, deep], tilt (0 = upright … 1.2 = a hen) }, legs, neck, head { r, eye, cheek }, beak
//   { kind: "hook" | "point" | "bill", len, r }, wings { len, w }, tail { len, w, pitch, fan, spread }, fur { … }.
// A "fish": body { r }, tail { len, h }, eye, fur { base, belly, fin, finTip }.
import { defineAnimal } from "./rig.js";

defineAnimal("dog", {
    plan: "quad",
    body: { len: 0.34, rx: 0.105, ry: 0.105, chest: 1.1, rump: 0.98 },
    legs: { len: 0.2, r: 0.03, paw: 0.04, thigh: 1.6, shoulder: 1.35, sock: 0.7 },
    neck: { len: 0.1, r: 0.07, pitch: 0.95 },
    head: { r: [0.095, 0.09, 0.1], muzzle: { len: 0.085, rx: 0.052, ry: 0.045, drop: -0.005 }, nose: 0.02, eye: 0.017, eyeX: 0.05, eyeY: 0.02, eyeZ: 0.082,
        ears: { kind: "flop", len: 0.11, w: 0.075, out: 0.3 } },
    tail: { len: 0.2, r: 0.028, tip: 0.014, pitch: 0.9, curl: 0.25 },
    fur: { base: "#C98A4B", belly: "#F1DDBB", muzzle: "#F1DDBB", paws: "#F1DDBB", ears: "#8E5A2C", tailTip: "#F1DDBB" },
    gait: { trot: 1.5, run: 3.4, swing: 0.42, lift: 0.8 },
    sitPitch: 0.7,
    looks: {
        // small + fluffy: a white cloud with a button nose
        fluffy: {
            scale: 0.92,
            body: { len: 0.23, rx: 0.105, ry: 0.105, chest: 1.12, rump: 1.08, ruff: 0.06 },
            legs: { len: 0.11, r: 0.033, paw: 0.04, thigh: 1.5, shoulder: 1.4, sock: 2, bend: 0.3 },
            neck: { len: 0.06, r: 0.078, pitch: 1.0 },
            head: { r: [0.1, 0.095, 0.098], muzzle: { len: 0.05, rx: 0.045, ry: 0.038, drop: -0.008 }, nose: 0.018, eye: 0.019, eyeX: 0.048, eyeY: 0.012, eyeZ: 0.083, cheek: 0.05, tuft: 0.055, lid: 0.3, lidTilt: 0.35,
                ears: { kind: "flop", len: 0.1, w: 0.085, out: 0.42, thick: 0.03 } },
            tail: { len: 0.13, r: 0.04, tip: 0.045, pitch: 1.25, curl: 0.55, fluff: 1.25 },
            fur: { base: "#F7F2E8", belly: "#FFFFFF", muzzle: "#FFFFFF", paws: "#F7F2E8", ears: "#EADFCB", tailTip: "#FFFFFF", cheek: "#FFFFFF", tuft: "#FFFFFF", ruff: "#FFFFFF" },
            gait: { trot: 0.9, run: 2.6, swing: 0.5, lift: 0.9 },
        },
        // big + goofy: golden, long legs, a big head, the tongue out
        goofy: {
            scale: 1.3,
            body: { len: 0.36, rx: 0.12, ry: 0.125, chest: 1.2, rump: 0.98, waist: 0.86, chestUp: -0.12 },
            legs: { len: 0.2, r: 0.04, paw: 0.056, thigh: 1.9, shoulder: 1.6, sock: 2, bend: 1 },
            neck: { len: 0.11, r: 0.085, pitch: 0.8 },
            head: { r: [0.1, 0.095, 0.105], muzzle: { len: 0.105, rx: 0.06, ry: 0.052, drop: -0.01 }, nose: 0.025, eye: 0.017, eyeX: 0.054, eyeY: 0.026, eyeZ: 0.085, lid: 0.5, lidTilt: 0.25, brow: 0.42, browIn: 0.5, browOut: -0.1,
                ears: { kind: "flop", len: 0.135, w: 0.09, out: 0.25, thick: 0.022 } },
            tail: { len: 0.3, r: 0.034, tip: 0.022, pitch: 0.55, curl: 0.2, fluff: 1.35 },
            fur: { base: "#E3A84C", belly: "#F6DDA6", muzzle: "#F3D69C", paws: "#E3A84C", ears: "#C98832", tailTip: "#F6DDA6", brow: "#C98832" },
            gait: { trot: 1.9, run: 4.2, swing: 0.44, lift: 0.8 },
        },
        // the one who waits for the train: a brown shaggy nobody with one ear up (features/animals/locals.js)
        shoko: {
            scale: 1.1,
            legs: { len: 0.2, r: 0.034, paw: 0.045, thigh: 1.7, shoulder: 1.45, sock: 0.75, bend: 0.8 },
            head: { r: [0.1, 0.095, 0.1], muzzle: { len: 0.09, rx: 0.055, ry: 0.048, drop: -0.008 }, nose: 0.023, eye: 0.019, eyeX: 0.052, eyeY: 0.02, eyeZ: 0.083, cheek: 0.045, tuft: 0.045, brow: 0.45, browIn: 0.55, browOut: -0.15,
                ears: { kind: "flop", len: 0.12, w: 0.085, out: 0.45, thick: 0.022 } },
            tail: { len: 0.26, r: 0.034, tip: 0.02, pitch: 0.8, curl: 0.4, fluff: 1.3 },
            fur: { base: "#6B4630", belly: "#EADBC3", muzzle: "#EADBC3", paws: "#EADBC3", ears: "#4A2E1E", tailTip: "#EADBC3", tuft: "#7C5439", cheek: "#7C5439", brow: "#EADBC3" },
        },
        // the long sausage: low, long, chestnut, ears like socks
        sausage: {
            scale: 0.95,
            body: { len: 0.46, rx: 0.088, ry: 0.088, chest: 1.12, rump: 1.0 },
            legs: { len: 0.085, r: 0.03, paw: 0.04, thigh: 1.45, shoulder: 1.35, sock: 0.6, bend: 0.4 },
            neck: { len: 0.1, r: 0.062, pitch: 0.95 },
            head: { r: [0.078, 0.074, 0.088], muzzle: { len: 0.105, rx: 0.04, ry: 0.036, drop: -0.006 }, nose: 0.017, eye: 0.014, eyeX: 0.04, eyeY: 0.02, eyeZ: 0.07, lid: 0.75, lidTilt: -0.3,
                ears: { kind: "flop", len: 0.13, w: 0.07, out: 0.2 } },
            tail: { len: 0.22, r: 0.02, tip: 0.008, pitch: 0.5, curl: 0.12 },
            fur: { base: "#8A4B2A", belly: "#B8763F", muzzle: "#B8763F", paws: "#B8763F", ears: "#6B3518", tailTip: "#8A4B2A" },
            gait: { trot: 0.8, run: 2.2, swing: 0.55, lift: 0.7 },
            sitPitch: 0.5,
        },
    },
});

// ── the city's own (features/animals/locals.js; not in the store) ──
defineAnimal("raccoon", {
    plan: "quad",
    body: { len: 0.27, rx: 0.13, ry: 0.13, chest: 0.98, rump: 1.2 },
    legs: { len: 0.12, r: 0.032, paw: 0.036, thigh: 1.7, shoulder: 1.35, sock: 0.55 },
    neck: { len: 0.05, r: 0.08, pitch: 0.95 },
    head: { r: [0.112, 0.092, 0.096], muzzle: { len: 0.075, rx: 0.042, ry: 0.036, drop: -0.022 }, nose: 0.019, eye: 0.021, eyeX: 0.05, eyeY: 0.012, eyeZ: 0.09, cheek: 0.052, lid: 0.45, lidTilt: 0.3, brow: 0.4, browIn: 0.35, browOut: -0.1,
        ears: { kind: "round", len: 0.055, w: 0.06, at: [0.068, 0.072, -0.01] } },
    tail: { len: 0.34, r: 0.05, tip: 0.035, pitch: 0.35, curl: 0.3, fluff: 1.5 },
    fur: { base: "#ACA8A3", belly: "#D8D3CA", muzzle: "#F4F0E8", jaw: "#F4F0E8", paws: "#2E2B2D", legs: "#7C7977", ears: "#8C8885", earIn: "#F4F0E8", tail: "#ACA8A3", tailTip: "#2E2B2D", cheek: "#F4F0E8", brow: "#F4F0E8", nose: "#1c1a1c" },
    gait: { trot: 1.2, run: 3, swing: 0.4, lift: 0.6 },
    sitPitch: 0.85,
    extra: [
        // the mask, and the rings round the tail
        { type: "ell", bone: "head", mirror: true, c: [0.052, 0.008, 0.066], r: [0.046, 0.031, 0.034], col: "#262327", seg: "mid" },
        { type: "ell", bone: "head", c: [0, 0.03, 0.082], r: [0.016, 0.045, 0.02], col: "#4A4648", seg: "small" },
        ...[0.05, 0.13, 0.21].map((z, i) => ({ type: "ell", bone: ["tail1", "tail1", "tail2"][i], c: [0, 0, i === 2 ? -0.05 : -z], r: [0.064, 0.064, 0.022], col: "#2E2B2D", seg: "small" })),
    ],
    looks: {},
});
defineAnimal("pigeon", {
    plan: "bird",
    body: { r: [0.075, 0.115, 0.08], tilt: 1.0, bellySplit: -0.3 },
    legs: { len: 0.055, r: 0.008, spread: 0.032, foot: 0.036, thigh: 1.5, z: 0.0 },
    neck: { len: 0.05, r: 0.04, pitch: 1.2 },
    head: { r: 0.042, eye: 0.0095, eyeX: 0.034, eyeY: 0.01, eyeZ: 0.018 },
    beak: { kind: "point", len: 0.032, r: 0.011, up: -0.004 },
    wings: { len: 0.17, w: 0.09, sweep: 0.2, thick: 0.014 },
    tail: { len: 0.11, w: 0.06, tipW: 0.8, pitch: -0.1, fan: 3, spread: 0.3 },
    fur: { base: "#8E99A8", belly: "#AEB7C2", neck: "#3F8F7A", head: "#5E6B80", wing: "#A9B3BF", wingMid: "#A9B3BF", wingTip: "#3E4652", wingEnd: "#3E4652", tail: "#6E7988", tailTip: "#30363F", beak: "#3A3A40", beakLow: "#3A3A40", feet: "#E0705E" },
    peck: 0.9,
    extra: [{ type: "ell", bone: "head", c: [0, 0.006, 0.04], r: [0.012, 0.008, 0.01], col: "#FFFFFF", seg: "small" }],
    looks: {},
});

defineAnimal("cat", {
    plan: "quad",
    scale: 0.9,
    body: { len: 0.27, rx: 0.078, ry: 0.085, chest: 1.02, rump: 1.05 },
    legs: { len: 0.15, r: 0.024, paw: 0.03, thigh: 1.7, shoulder: 1.3, sock: 0.72 },
    neck: { len: 0.055, r: 0.058, pitch: 1.0 },
    head: { r: [0.088, 0.078, 0.08], muzzle: { len: 0.03, rx: 0.04, ry: 0.03, drop: -0.012 }, nose: 0.01, eye: 0.021, pupil: 0.4, eyeX: 0.043, eyeY: 0.012, eyeZ: 0.068, cheek: 0.036,
        ears: { kind: "up", len: 0.075, w: 0.07, at: [0.052, 0.05, -0.01], lean: 0.22 } },
    tail: { len: 0.34, r: 0.02, tip: 0.016, pitch: 1.15, curl: -0.35 },
    fur: { base: "#E8963C", belly: "#FBE9CF", muzzle: "#FFFFFF", paws: "#FFFFFF", ears: "#D97F26", tailTip: "#FFFFFF", cheek: "#FBE9CF", nose: "#E58A93", iris: "#8CC152", tongue: null },
    gait: { trot: 1.3, run: 3.2, swing: 0.4, lift: 0.7 },
    sitPitch: 0.8,
    looks: {
        tabby: {
            extra: [
                { type: "ell", bone: "chest", c: [0, 0.062, -0.05], r: [0.06, 0.03, 0.018], col: "#B5651D", seg: "small" },
                { type: "ell", bone: "hips", c: [0, 0.062, 0.1], r: [0.062, 0.03, 0.018], col: "#B5651D", seg: "small" },
                { type: "ell", bone: "hips", c: [0, 0.064, 0.03], r: [0.06, 0.03, 0.018], col: "#B5651D", seg: "small" },
                { type: "ell", bone: "head", c: [0, 0.066, 0.01], r: [0.014, 0.016, 0.04], col: "#B5651D", seg: "small" },
                { type: "ell", bone: "head", mirror: true, c: [0.03, 0.062, 0.005], r: [0.011, 0.014, 0.034], col: "#B5651D", seg: "small" },
            ],
        },
        grey: { fur: { base: "#8D96A3", belly: "#C5CBD3", muzzle: "#DDE1E6", paws: "#8D96A3", ears: "#7B8491", tailTip: "#6C7580", cheek: "#C5CBD3", nose: "#6B5560", iris: "#F0C232" } },
        white: { fur: { base: "#F6F1E7", belly: "#FFFFFF", muzzle: "#FFFFFF", paws: "#F6F1E7", ears: "#E9DFCF", tailTip: "#D98A4A", cheek: "#FFFFFF", nose: "#E58A93", iris: "#5AA6D6" }, extra: [{ type: "ell", bone: "head", c: [0.05, 0.045, 0.01], r: [0.04, 0.035, 0.05], col: "#D98A4A", seg: "small" }, { type: "ell", bone: "hips", c: [-0.03, 0.05, 0.05], r: [0.055, 0.045, 0.07], col: "#D98A4A", seg: "small" }] },
        tuxedo: {
            fur: { base: "#23222A", belly: "#FFFFFF", chest: "#FFFFFF", muzzle: "#FFFFFF", paws: "#FFFFFF", ears: "#23222A", tailTip: "#FFFFFF", cheek: "#FFFFFF", nose: "#E58A93", iris: "#F0C232", earIn: "#D8939A" },
        },
    },
});

defineAnimal("rabbit", {
    plan: "quad",
    scale: 0.9,
    body: { len: 0.17, rx: 0.085, ry: 0.092, chest: 0.98, rump: 1.2 },
    legs: { len: 0.07, r: 0.024, paw: 0.03, thigh: 2.2, shoulder: 1.3, sock: 2, bend: 0.5 },
    neck: { len: 0.04, r: 0.06, pitch: 0.9, up: 0.3 },
    head: { r: [0.072, 0.07, 0.078], muzzle: { len: 0.03, rx: 0.04, ry: 0.032, drop: -0.012 }, nose: 0.01, eye: 0.016, eyeX: 0.05, eyeY: 0.012, eyeZ: 0.05, cheek: 0.034,
        ears: { kind: "long", len: 0.15, w: 0.05, at: [0.03, 0.055, -0.02], lean: 0.12 } },
    tail: { len: 0.055, kind: "pom", pitch: 0.6, up: 0.1, back: 0.8 },
    fur: { base: "#D9CDBE", belly: "#FFFFFF", muzzle: "#FFFFFF", paws: "#FFFFFF", ears: "#C9B9A6", tail: "#FFFFFF", cheek: "#F3ECE3", nose: "#E58A93", tongue: null },
    gait: { hop: true, stride: { hop: 0.42 } },
    sitPitch: 0.75,
    looks: {
        lop: {
            head: { ears: { kind: "flop", len: 0.14, w: 0.06, out: 0.18, at: [0.058, 0.035, -0.015], thick: 0.02 } },
            fur: { base: "#B98B5E", belly: "#F4E6D3", muzzle: "#F4E6D3", paws: "#F4E6D3", ears: "#8F6238", tail: "#FFFFFF", cheek: "#D9B58C" },
        },
    },
});

defineAnimal("hamster", {
    plan: "quad",
    body: { len: 0.045, rx: 0.036, ry: 0.036, chest: 1.02, rump: 1.12 },
    legs: { len: 0.016, r: 0.008, paw: 0.01, thigh: 1.6, shoulder: 1.3, sock: 0.3, bend: 0 },
    neck: { len: 0.004, r: 0.03, pitch: 0.5, up: 0.15, fwd: 0.35 },
    head: { r: [0.033, 0.03, 0.032], muzzle: { len: 0.012, rx: 0.016, ry: 0.012, drop: -0.004 }, nose: 0.0045, eye: 0.0062, eyeX: 0.02, eyeY: 0.008, eyeZ: 0.024, cheek: 0.018,
        ears: { kind: "round", len: 0.02, w: 0.022, at: [0.02, 0.022, -0.008] } },
    tail: { len: 0.012, kind: "pom", pitch: 0.3, up: 0, back: 0.9 },
    fur: { base: "#E3A857", belly: "#FFF6E6", muzzle: "#FFF6E6", paws: "#F4B8B0", ears: "#C98B42", tail: "#F4B8B0", cheek: "#FFF6E6", nose: "#E58A93", tongue: null },
    gait: { run: 0.25, swing: 0.6, lift: 0.5 },
    sitPitch: 0.7,
    looks: { golden: {} },
});

// (a mouse in a shop, for her cat to see out: features/animals)
defineAnimal("mouse", {
    plan: "quad",
    body: { len: 0.05, rx: 0.026, ry: 0.027, chest: 0.95, rump: 1.2 },
    legs: { len: 0.016, r: 0.006, paw: 0.008, thigh: 1.6, shoulder: 1.3, sock: 0.3, bend: 0 },
    neck: { len: 0.004, r: 0.02, pitch: 0.4, up: 0.15, fwd: 0.35 },
    head: { r: [0.023, 0.022, 0.028], muzzle: { len: 0.018, rx: 0.011, ry: 0.009, drop: -0.004 }, nose: 0.005, eye: 0.0055, eyeX: 0.015, eyeY: 0.008, eyeZ: 0.018,
        ears: { kind: "round", len: 0.03, w: 0.032, at: [0.017, 0.018, -0.008] } },
    tail: { len: 0.1, r: 0.0045, tip: 0.002, pitch: 0.2, curl: 0.5 },
    fur: { base: "#9AA0A8", belly: "#E9E6E0", muzzle: "#C9C6C4", paws: "#F4B8B0", ears: "#8A9098", earIn: "#F4B8B0", tail: "#F0A9A2", nose: "#E58A93", tongue: null },
    gait: { run: 0.25, swing: 0.7, lift: 0.5 },
    looks: { grey: {} },
});

defineAnimal("turtle", {
    plan: "quad",
    body: { len: 0.1, rx: 0.06, ry: 0.03, sit: 0.5, chest: 0.6, rump: 0.6,
        shell: { w: 1.25, h: 1.55, l: 0.98, spots: [[0, 0, 0.022], [0.45, 0.35, 0.017], [-0.45, 0.35, 0.017], [0.45, -0.35, 0.017], [-0.45, -0.35, 0.017], [0, 0.62, 0.014], [0, -0.62, 0.014]] } },
    legs: { len: 0.022, r: 0.014, paw: 0.017, thigh: 1.1, shoulder: 1.1, sock: 2, bend: 0, spread: 0.062, splay: 0.012, frontZ: 0.005, backZ: -0.005 },
    neck: { len: 0.035, r: 0.016, pitch: 0.35, up: 0, fwd: 0.2 },
    head: { r: [0.021, 0.019, 0.024], nose: 0, eye: 0.0045, eyeX: 0.015, eyeY: 0.006, eyeZ: 0.016 },
    tail: { len: 0.025, r: 0.007, tip: 0.002, pitch: -0.2, up: -0.3, back: 0.9 },
    fur: { base: "#7FA650", belly: "#E3D48C", legs: "#7FA650", paws: "#6E9443", head: "#8DB45B", shell: "#5B7A3A", shellRim: "#7B5B34", shellSpot: "#8A9E46", tongue: null },
    gait: { swing: 0.35, lift: 0.4, stride: { walk: 0.05 } },
    eatReach: 0.5,
    looks: { box: {} },
});

defineAnimal("parrot", {
    plan: "bird",
    body: { r: [0.06, 0.09, 0.062], tilt: 0.28 },
    legs: { len: 0.03, r: 0.007, spread: 0.028, foot: 0.026, thigh: 1.5, z: 0.01 },
    neck: { len: 0.0, r: 0.04 },
    head: { r: 0.056, eye: 0.0072, ring: 0.75, brow: 0.5, browIn: 0.15, browOut: 0.35, deep: 1.05, eyeX: 0.05, eyeY: 0.014, eyeZ: 0.026, fwd: 0.012 },
    beak: { kind: "hook", len: 0.042, r: 0.021, up: 0.002 },
    wings: { len: 0.13, w: 0.085, sweep: 0.3, thick: 0.012 },
    tail: { len: 0.16, w: 0.04, tipW: 0.2, pitch: -1.15, fan: 3, spread: 0.32 },
    fur: { base: "#3FA63A", belly: "#8CCB3F", head: "#F2D22E", eyeRing: "#FFFFFF", brow: "#D9A514", wing: "#2F8F3A", wingMid: "#27803A", wingTip: "#1F5FBF", wingEnd: "#D7332E", tail: "#D7332E", tailTip: "#1F5FBF",
        beak: "#F3D9A2", beakTip: "#5A4A3A", beakLow: "#4A3D30", feet: "#8C8C96" },
    gait: { hop: true, stride: { hop: 0.12 } },
    peck: 0.8,
    looks: { green: {} },
});

defineAnimal("goldfish", {
    plan: "fish",
    body: { r: [0.016, 0.022, 0.034] },
    tail: { len: 0.03, h: 0.026 },
    eye: 0.0062,
    fur: { base: "#F58A1F", belly: "#FFD9A0", fin: "#F9A63A", finTip: "#FFE3B8" },
    looks: { gold: {} },
});
