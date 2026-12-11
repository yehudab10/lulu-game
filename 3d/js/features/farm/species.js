// features/farm/species.js — 🐐 the farm's animals as DATA on ci/pets' animal kit (features/pets/rig.js): every one of
// them is built + animated by that one kit — this file only says what a cow, a donkey, a goat, a sheep, a hen, a
// rooster, a chick, a duck and a goose LOOK like (the fields are the kit's: features/pets/shapes.js has the key).
// Sizes in metres. The barn cat is the kit's own "cat".
const DARK = "#2b2726", HOOF = "#3a3230", PINK = "#F2B8B0";

export function defineFarmSpecies(KIT) {
    const def = KIT.defineAnimal;

    // ── the cow: one enormous calm Holstein ──
    def("cow", {
        plan: "quad",
        body: { len: 1.2, rx: 0.36, ry: 0.4, chest: 1.04, rump: 1.02 },
        legs: { len: 0.6, r: 0.07, paw: 0.085, thigh: 1.75, shoulder: 1.5, sock: 0.86, spread: 0.21 },
        neck: { len: 0.36, r: 0.185, pitch: 0.42, up: 0.25 },
        head: { r: [0.165, 0.17, 0.2], muzzle: { len: 0.19, rx: 0.135, ry: 0.115, drop: -0.035 }, nose: 0, eye: 0.03, eyeX: 0.125, eyeY: 0.045, eyeZ: 0.1,
            ears: { kind: "flop", len: 0.2, w: 0.13, out: 1.25, at: [0.15, 0.06, -0.09], thick: 0.03 } },
        tail: { len: 0.8, r: 0.028, tip: 0.07, pitch: -1.35, curl: 0.0, up: 0.5, back: 0.9, tipAt: 0.2 },
        fur: { base: "#F7F4EE", belly: "#F7F4EE", muzzle: PINK, jaw: PINK, paws: HOOF, ears: DARK, earIn: PINK, tail: "#F7F4EE", tailTip: DARK, tongue: null, eye: "#1a1414" },
        gait: { trot: 2.4, run: 4.5, swing: 0.3, lift: 0.5 },
        eatReach: 1.95,          // (a long neck swings right down to the grass: no bow of the front legs)
        sitPitch: 0.4,
        extra: [
            // the patches (on the trunk's surface) + one over an eye
            { type: "ell", bone: "root", c: [0.2, 0.2, 0.12], r: [0.2, 0.24, 0.32], col: DARK, seg: "mid" },
            { type: "ell", bone: "root", c: [-0.23, 0.12, -0.2], r: [0.17, 0.26, 0.26], col: DARK, seg: "mid" },
            { type: "ell", bone: "hips", c: [0.14, 0.2, 0.02], r: [0.24, 0.24, 0.26], col: DARK, seg: "mid" },
            { type: "ell", bone: "chest", c: [-0.16, 0.16, 0.12], r: [0.22, 0.26, 0.2], col: DARK, seg: "mid" },
            { type: "ell", bone: "head", c: [0.085, 0.06, 0.04], r: [0.09, 0.1, 0.12], col: DARK, seg: "small" },
            // little horns, the udder, nostrils
            { type: "cap", bone: "head", mirror: true, a: [0.09, 0.13, -0.05], b: [0.19, 0.25, -0.04], ra: 0.034, rb: 0.012, col: "#E9DFC8", steps: 2 },
            { type: "ell", bone: "hips", c: [0, -0.4, 0.2], r: [0.15, 0.12, 0.2], col: PINK, seg: "mid" },
            { type: "ell", bone: "head", mirror: true, c: [0.05, -0.05, 0.37], r: [0.022, 0.016, 0.012], col: "#B9736E", seg: "small" },
        ],
    });

    // ── the donkey ──
    def("donkey", {
        plan: "quad",
        body: { len: 0.92, rx: 0.235, ry: 0.27, chest: 1.04, rump: 1.02 },
        legs: { len: 0.58, r: 0.046, paw: 0.058, thigh: 1.7, shoulder: 1.45, sock: 0.88, spread: 0.14 },
        neck: { len: 0.46, r: 0.125, pitch: 0.78, up: 0.3 },
        head: { r: [0.11, 0.12, 0.165], muzzle: { len: 0.2, rx: 0.085, ry: 0.08, drop: -0.02 }, nose: 0, eye: 0.026, eyeX: 0.088, eyeY: 0.04, eyeZ: 0.07,
            ears: { kind: "long", len: 0.32, w: 0.095, at: [0.065, 0.1, -0.06], lean: 0.3, thick: 0.03 } },
        tail: { len: 0.5, r: 0.022, tip: 0.055, pitch: -1.3, up: 0.4, back: 0.9, tipAt: 0.25 },
        fur: { base: "#938A7E", belly: "#EDE5D6", muzzle: "#F1EADC", jaw: "#F1EADC", paws: HOOF, ears: "#847B70", earIn: "#EAD9C6", tail: "#938A7E", tailTip: "#4a433c", tongue: null, legs: "#8a8176" },
        gait: { trot: 2.2, run: 4.6, swing: 0.36, lift: 0.6 },
        eatReach: 2.25,
        extra: [
            { type: "cap", bone: "neck", a: [0, 0.1, -0.12], b: [0, 0.36, 0.2], ra: 0.05, rb: 0.035, flat: 0.45, col: "#4a433c", steps: 2 },     // the mane
            { type: "ell", bone: "root", c: [0, 0.255, 0], r: [0.035, 0.03, 0.5], col: "#5a524a", seg: "small" },                                // the stripe down the back
            { type: "ell", bone: "head", mirror: true, c: [0.035, -0.03, 0.34], r: [0.016, 0.012, 0.01], col: "#6b5a52", seg: "small" },
        ],
    });

    // ── the goats (three looks; the kid is the same goat at 0.6) ──
    def("goat", {
        plan: "quad",
        body: { len: 0.52, rx: 0.155, ry: 0.185, chest: 1.04, rump: 1.0 },
        legs: { len: 0.36, r: 0.03, paw: 0.038, thigh: 1.7, shoulder: 1.35, sock: 0.84, spread: 0.09 },
        neck: { len: 0.2, r: 0.072, pitch: 1.08, up: 0.35 },
        head: { r: [0.075, 0.08, 0.1], muzzle: { len: 0.1, rx: 0.05, ry: 0.046, drop: -0.012 }, nose: 0.014, eye: 0.021, pupil: 0.9, eyeX: 0.062, eyeY: 0.024, eyeZ: 0.05,
            ears: { kind: "flop", len: 0.12, w: 0.06, out: 1.15, at: [0.068, 0.03, -0.05], thick: 0.016 } },
        tail: { len: 0.1, r: 0.028, tip: 0.018, pitch: 1.25, curl: 0.2 },
        fur: { base: "#F5F0E6", belly: "#FFFFFF", muzzle: "#FBF6EE", jaw: "#FBF6EE", paws: HOOF, ears: "#E7DCC8", earIn: PINK, nose: "#C99", iris: "#E0BE48", eye: "#201810", tongue: null },
        gait: { trot: 1.5, run: 3.4, swing: 0.46, lift: 0.9 },
        eatReach: 2.3,
        extra: [
            { type: "cap", bone: "head", mirror: true, a: [0.035, 0.07, -0.03], b: [0.06, 0.2, -0.12], ra: 0.02, rb: 0.007, col: "#CDBFA5", steps: 2 },    // horns, swept back
            { type: "cap", bone: "jaw", a: [0, -0.03, 0.02], b: [0, -0.13, 0.0], ra: 0.022, rb: 0.006, col: "beard", steps: 2 },                        // the beard
        ],
        looks: {
            white: { fur: { beard: "#EDE6D6" } },
            brown: { fur: { base: "#9B6B43", belly: "#E9D3B0", muzzle: "#F3E6CC", jaw: "#F3E6CC", ears: "#7A4F2E", legs: "#7A4F2E", tail: "#7A4F2E", beard: "#7A4F2E" } },
            patch: { fur: { base: "#F5F0E6", belly: "#FFFFFF", ears: "#4a4039", head: "#4a4039", face: "#F5F0E6", tail: "#4a4039", beard: "#4a4039" }, head: { faceSplit: 0.1 },
                extra: [
                    { type: "cap", bone: "head", mirror: true, a: [0.035, 0.07, -0.03], b: [0.06, 0.2, -0.12], ra: 0.02, rb: 0.007, col: "#CDBFA5", steps: 2 },
                    { type: "cap", bone: "jaw", a: [0, -0.03, 0.02], b: [0, -0.13, 0.0], ra: 0.022, rb: 0.006, col: "beard", steps: 2 },
                    { type: "ell", bone: "hips", c: [0.05, 0.06, 0.06], r: [0.13, 0.15, 0.16], col: "#4a4039", seg: "mid" },
                ] },
        },
    });

    // ── the sheep: a cloud on four dark legs ──
    const WOOL = "#F4EFE3", FACE = "#3b3632";
    def("sheep", {
        plan: "quad",
        body: { len: 0.58, rx: 0.235, ry: 0.245, chest: 1.06, rump: 1.06 },
        legs: { len: 0.3, r: 0.034, paw: 0.04, thigh: 1.5, shoulder: 1.35, sock: 2, spread: 0.12 },
        neck: { len: 0.1, r: 0.11, pitch: 0.85, up: 0.3 },
        head: { r: [0.085, 0.09, 0.105], muzzle: { len: 0.085, rx: 0.052, ry: 0.048, drop: -0.012 }, nose: 0.012, eye: 0.02, eyeX: 0.066, eyeY: 0.02, eyeZ: 0.062, tuft: 0.085,
            ears: { kind: "flop", len: 0.105, w: 0.055, out: 1.2, at: [0.078, 0.02, -0.04], thick: 0.016 } },
        tail: { len: 0.08, kind: "pom", pitch: 0.5 },
        fur: { base: WOOL, belly: "#EDE6D6", neck: WOOL, head: FACE, muzzle: FACE, jaw: FACE, ears: FACE, earIn: "#5a504a", legs: FACE, paws: DARK, tuft: WOOL, tail: WOOL, nose: "#1e1a1c", tongue: null },
        gait: { trot: 1.6, run: 3.2, swing: 0.4, lift: 0.7 },
        extra: [   // the wool: lumps all over
            { type: "ell", bone: "root", mirror: true, c: [0.17, 0.12, 0.08], r: [0.13, 0.15, 0.17], col: WOOL, seg: "mid" },
            { type: "ell", bone: "root", mirror: true, c: [0.16, 0.1, -0.2], r: [0.13, 0.15, 0.16], col: "#FBF7EE", seg: "mid" },
            { type: "ell", bone: "root", c: [0, 0.23, -0.05], r: [0.17, 0.1, 0.2], col: "#FBF7EE", seg: "mid" },
            { type: "ell", bone: "chest", c: [0, 0.1, 0.12], r: [0.19, 0.2, 0.14], col: WOOL, seg: "mid" },
            { type: "ell", bone: "chest", mirror: true, c: [0.15, -0.06, 0.06], r: [0.11, 0.13, 0.12], col: "#EFE8DA", seg: "mid" },
            { type: "ell", bone: "hips", c: [0, 0.12, -0.14], r: [0.19, 0.19, 0.14], col: WOOL, seg: "mid" },
            { type: "ell", bone: "hips", mirror: true, c: [0.15, -0.05, -0.04], r: [0.11, 0.14, 0.13], col: "#EFE8DA", seg: "mid" },
        ],
    });

    // ── the hens (four looks), the rooster, a chick ──
    const COMB = "#D0312D", BEAK = "#F2A516";
    const hen = {
        plan: "bird",
        body: { r: [0.105, 0.15, 0.115], tilt: 1.12, bellySplit: -0.3 },
        legs: { len: 0.1, r: 0.011, spread: 0.045, foot: 0.05, thigh: 1.9, z: -0.01 },
        neck: { len: 0.06, r: 0.05, pitch: 1.25 },
        head: { r: 0.052, eye: 0.0105, eyeX: 0.042, eyeY: 0.012, eyeZ: 0.022 },
        beak: { kind: "point", len: 0.042, r: 0.019, up: -0.004 },
        wings: { len: 0.17, w: 0.115, sweep: 0.1, thick: 0.02 },
        tail: { len: 0.14, w: 0.075, tipW: 0.6, pitch: 0.75, fan: 3, spread: 0.55 },
        fur: { base: "#FFF7E6", belly: "#FFFFFF", wing: "#F3E6CC", wingTip: "#E6D4B0", tail: "#EADBB8", tailTip: "#D9C8A0", beak: BEAK, beakLow: "#E0920F", feet: BEAK },
        peck: 0.95,
        extra: [
            { type: "ell", bone: "head", c: [0, 0.052, 0.012], r: [0.011, 0.022, 0.03], col: COMB, seg: "small" },
            { type: "ell", bone: "head", c: [0, 0.058, -0.012], r: [0.01, 0.018, 0.02], col: COMB, seg: "small" },
            { type: "ell", bone: "head", c: [0, -0.04, 0.045], r: [0.012, 0.02, 0.012], col: COMB, seg: "small" },      // the wattle
        ],
        looks: {
            white: {},
            red: { fur: { base: "#B5651D", belly: "#D08A45", wing: "#9C5216", wingTip: "#7A3F10", tail: "#6B360C", tailTip: "#3a2410" } },
            speck: { fur: { base: "#4a4a50", belly: "#8d8d92", wing: "#EDEDED", wingTip: "#3a3a40", tail: "#2f2f34", tailTip: "#1c1c20" } },
            buff: { fur: { base: "#E3B36A", belly: "#F1D29C", wing: "#D49E50", wingTip: "#B9853B", tail: "#B9853B", tailTip: "#8f6328" } },
        },
    };
    def("chicken", hen);
    def("rooster", Object.assign({}, hen, {
        scale: 1.18,
        tail: { len: 0.26, w: 0.07, tipW: 0.35, pitch: 1.0, fan: 5, spread: 0.7 },
        fur: { base: "#A6471C", belly: "#3a2a22", head: "#E3A84C", neck: "#E3A84C", wing: "#5a2a16", wingTip: "#1f4d3a", tail: "#1f4d3a", tailTip: "#12302a", beak: BEAK, beakLow: "#E0920F", feet: BEAK },
        extra: [
            { type: "ell", bone: "head", c: [0, 0.062, 0.02], r: [0.013, 0.036, 0.034], col: COMB, seg: "small" },
            { type: "ell", bone: "head", c: [0, 0.07, -0.012], r: [0.012, 0.034, 0.026], col: COMB, seg: "small" },
            { type: "ell", bone: "head", c: [0, 0.058, -0.036], r: [0.011, 0.024, 0.02], col: COMB, seg: "small" },
            { type: "ell", bone: "head", mirror: true, c: [0.012, -0.05, 0.045], r: [0.011, 0.03, 0.013], col: COMB, seg: "small" },
        ],
        looks: {},
    }));
    def("chick", {
        plan: "bird",
        body: { r: [0.045, 0.052, 0.05], tilt: 0.75 },
        legs: { len: 0.032, r: 0.006, spread: 0.02, foot: 0.022, thigh: 1.4 },
        neck: { len: 0.0, r: 0.03 },
        head: { r: 0.036, eye: 0.007, eyeX: 0.029, eyeY: 0.008, eyeZ: 0.018 },
        beak: { kind: "point", len: 0.018, r: 0.01 },
        wings: { len: 0.055, w: 0.04, sweep: 0.2, thick: 0.01 },
        tail: { len: 0.02, w: 0.02, pitch: 0.4, fan: 1 },
        fur: { base: "#FFE27A", belly: "#FFF2B8", wing: "#F6D258", tail: "#F6D258", beak: BEAK, feet: BEAK },
        peck: 0.9,
        gait: { hop: true, stride: { hop: 0.09 } },
    });

    // ── the ducks (three looks) and the goose ──
    def("duck", {
        plan: "bird",
        body: { r: [0.1, 0.165, 0.105], tilt: 1.3, bellySplit: -0.25 },
        legs: { len: 0.055, r: 0.011, spread: 0.045, foot: 0.055, thigh: 1.6, z: -0.03 },
        neck: { len: 0.07, r: 0.04, pitch: 1.3 },
        head: { r: 0.05, eye: 0.009, eyeX: 0.041, eyeY: 0.014, eyeZ: 0.02 },
        beak: { kind: "bill", len: 0.062, r: 0.03, up: -0.008 },
        wings: { len: 0.19, w: 0.105, sweep: 0.05, thick: 0.018 },
        tail: { len: 0.07, w: 0.07, tipW: 0.4, pitch: 0.35, fan: 3, spread: 0.5 },
        fur: { base: "#FFFDF5", belly: "#FFFFFF", wing: "#F3EEDF", tail: "#F3EEDF", beak: "#F2A516", beakLow: "#E0920F", feet: "#F28C16" },
        peck: 0.7,
        looks: {
            white: {},
            mallard: { fur: { base: "#9a8a76", belly: "#D9CDBB", head: "#1f6b45", neck: "#1f6b45", wing: "#7a6a58", wingTip: "#2f5f9a", tail: "#3a3530", tailTip: "#FFFFFF", beak: "#E3C23A", beakLow: "#C9A82A", feet: "#F28C16" } },
            brown: { fur: { base: "#8A6A48", belly: "#C9AE86", head: "#7A5A3A", wing: "#6B5035", wingTip: "#2f5f9a", tail: "#5a4530", beak: "#C98A2A", beakLow: "#A9721F", feet: "#F28C16" } },
        },
    });
    def("goose", {
        plan: "bird",
        body: { r: [0.14, 0.24, 0.15], tilt: 1.22, bellySplit: -0.25 },
        legs: { len: 0.13, r: 0.016, spread: 0.065, foot: 0.075, thigh: 1.7, z: -0.03 },
        neck: { len: 0.27, r: 0.04, pitch: 1.35 },
        head: { r: 0.055, eye: 0.0095, eyeX: 0.045, eyeY: 0.016, eyeZ: 0.02 },
        beak: { kind: "bill", len: 0.07, r: 0.028, up: -0.006 },
        wings: { len: 0.28, w: 0.15, sweep: 0.05, thick: 0.024 },
        tail: { len: 0.1, w: 0.09, tipW: 0.4, pitch: 0.4, fan: 3, spread: 0.5 },
        fur: { base: "#FFFFFF", belly: "#FFFFFF", wing: "#F1EEE6", wingTip: "#DEDAD0", tail: "#F1EEE6", beak: "#F28C16", beakLow: "#D9760F", feet: "#F28C16", eye: "#2a4a7a" },
        peck: 0.6,
    });
}
