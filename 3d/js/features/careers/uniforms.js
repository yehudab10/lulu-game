// features/careers/uniforms.js — what a uniform ADDS to her figure (golden rule 12: a uniform is drawn, not a recolour):
// the cop's cap + badge + shoulder radio + duty belt, the nurse's stethoscope + name badge + the red bag in her hand,
// the farmer's straw hat + the bib of her overalls + work gloves.
// Each is the `acc` piece of the role's uniform (roles/<id>.js › uniform, shape "career_<id>") and is built by clothes'
// own shape kit (clothes/wear.js › ACC_SHAPES: one merged, vertex-coloured mesh per limb) — so a friend who sees her
// outfit id draws exactly the same thing, nothing extra sent.
// Body-local metres: y up, she faces +z; an arm's parts hang from the shoulder (the hand is 0.44 m down).
import { ACC_SHAPES } from "../clothes/wear.js";

const GOLD = "#F2C230", DARK = "#15161C";

ACC_SHAPES.set("career_cop", (p, K) => {
    const c = p.color, body = [];
    // the cap: a band round her head, the soft crown above it, a stiff peak, the shield in front
    body.push(K.part(K.cyl(0.238, 0.232, 0.062, 20), K.shade(c, 0.7), { y: 1.748, z: -0.012 }));
    body.push(K.part(K.sph(1, 18, 10), c, { y: 1.80, z: -0.018, sx: 0.262, sy: 0.062, sz: 0.262 }));
    body.push(K.part(K.cyl(0.2, 0.2, 0.014, 18), DARK, { y: 1.722, z: 0.17, sx: 1, sz: 0.62, rx: 0.2 }));
    body.push(K.part(K.cyl(0.036, 0.03, 0.012, 6), GOLD, { y: 1.772, z: 0.232, rx: Math.PI / 2 }));
    // the badge on her chest (a shield: a disc and a point), the name bar under it
    body.push(K.part(K.cyl(0.03, 0.03, 0.012, 10), GOLD, { x: 0.085, y: 1.2, z: 0.166, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.0, 0.026, 0.03, 4), GOLD, { x: 0.085, y: 1.168, z: 0.166, rx: Math.PI, sz: 0.4 }));
    body.push(K.part(K.box(0.07, 0.014, 0.008), "#E8ECF4", { x: -0.085, y: 1.2, z: 0.166 }));
    // the radio on her left shoulder, its curly wire down to the belt
    body.push(K.part(K.box(0.05, 0.085, 0.034), DARK, { x: -0.15, y: 1.3, z: 0.1, rz: 0.2 }));
    body.push(K.part(K.cyl(0.005, 0.005, 0.07, 5), DARK, { x: -0.164, y: 1.37, z: 0.1 }));
    // the duty belt, its buckle, the notebook pouch
    body.push(K.part(K.tor(0.215, 0.022, Math.PI * 2, 6, 22), DARK, { y: 0.985, rx: Math.PI / 2, sz: 0.86 }));
    body.push(K.part(K.box(0.05, 0.04, 0.012), GOLD, { y: 0.985, z: 0.2 }));
    body.push(K.part(K.box(0.07, 0.085, 0.04), DARK, { x: 0.19, y: 0.95, z: 0.07 }));
    return { body };
});

ACC_SHAPES.set("career_nurse", (p, K) => {
    const c = p.color, body = [], armL = [];
    // the stethoscope round her neck: the tube, two ear pieces up, the silver disc on her chest
    body.push(K.part(K.tor(0.108, 0.012, Math.PI * 2, 6, 20), DARK, { y: 1.325, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.011, 0.011, 0.19, 6), DARK, { x: 0.05, y: 1.235, z: 0.128, rz: 0.2, rx: -0.16 }));
    body.push(K.part(K.cyl(0.011, 0.011, 0.19, 6), DARK, { x: -0.05, y: 1.235, z: 0.128, rz: -0.2, rx: -0.16 }));
    body.push(K.part(K.cyl(0.032, 0.032, 0.016, 12), "#CFD8DC", { y: 1.13, z: 0.168, rx: Math.PI / 2 }));
    // the name badge on a clip, a pen in the pocket
    body.push(K.part(K.box(0.062, 0.078, 0.008), "#FFFFFF", { x: 0.1, y: 1.15, z: 0.158 }));
    body.push(K.part(K.box(0.062, 0.02, 0.01), "#1E88E5", { x: 0.1, y: 1.178, z: 0.16 }));
    body.push(K.part(K.cyl(0.006, 0.006, 0.07, 5), "#1565C0", { x: -0.1, y: 1.2, z: 0.16 }));
    // the red bag in her left hand: the body, the handle, the white cross
    armL.push(K.part(K.box(0.1, 0.17, 0.26), c, { x: 0.07, y: -0.6, z: 0.02 }));
    armL.push(K.part(K.tor(0.055, 0.011, Math.PI, 5, 10), K.shade(c, 0.6), { x: 0.07, y: -0.515, z: 0.02, ry: Math.PI / 2 }));
    armL.push(K.part(K.box(0.012, 0.03, 0.1), "#FFFFFF", { x: 0.124, y: -0.6, z: 0.02 }));
    armL.push(K.part(K.box(0.012, 0.1, 0.03), "#FFFFFF", { x: 0.124, y: -0.6, z: 0.02 }));
    return { body, armL };
});

ACC_SHAPES.set("career_farmer", (p, K) => {
    const c = p.color, body = [], armR = [], armL = [];
    // the straw hat: a wide brim, a round crown, a red band
    body.push(K.part(K.cyl(0.4, 0.42, 0.018, 22), c, { y: 1.742, z: -0.01 }));
    body.push(K.part(K.sph(1, 16, 10), K.lift(c, 0.12), { y: 1.775, z: -0.015, sx: 0.238, sy: 0.125, sz: 0.238 }));
    body.push(K.part(K.cyl(0.24, 0.242, 0.04, 20), "#C0392B", { y: 1.765, z: -0.015 }));
    // the bib of her overalls over the plaid: the panel, two straps, two brass buttons
    body.push(K.part(K.box(0.2, 0.2, 0.012), "#3F5F8A", { y: 1.12, z: 0.163 }));
    for (const s of [-1, 1]) {
        body.push(K.part(K.box(0.034, 0.22, 0.012), "#3F5F8A", { x: s * 0.075, y: 1.29, z: 0.148, rx: -0.2 }));
        body.push(K.part(K.sph(0.014, 8, 6), "#E8C766", { x: s * 0.075, y: 1.205, z: 0.172 }));
    }
    // work gloves
    armR.push(K.part(K.sph(1, 10, 8), "#D9A441", { y: -0.455, sx: 0.07, sy: 0.085, sz: 0.07 }));
    armL.push(K.part(K.sph(1, 10, 8), "#D9A441", { y: -0.455, sx: 0.07, sy: 0.085, sz: 0.07 }));
    return { body, armR, armL };
});

ACC_SHAPES.set("career_clerk", (p, K) => {
    const c = p.color, body = [];
    // the lanyard: round her neck, two straps down to the badge (a photo, a blue bar), a clip
    body.push(K.part(K.tor(0.106, 0.01, Math.PI * 2, 5, 18), c, { y: 1.325, rx: Math.PI / 2 }));
    for (const s of [-1, 1]) body.push(K.part(K.box(0.014, 0.26, 0.008), c, { x: s * 0.035, y: 1.2, z: 0.15, rz: s * 0.14, rx: -0.16 }));
    body.push(K.part(K.box(0.085, 0.11, 0.008), "#FFFFFF", { y: 1.03, z: 0.178 }));
    body.push(K.part(K.box(0.04, 0.045, 0.01), "#D7B899", { x: -0.014, y: 1.045, z: 0.18 }));
    body.push(K.part(K.box(0.085, 0.022, 0.01), "#1565C0", { y: 0.985, z: 0.18 }));
    // the pencil behind her ear
    body.push(K.part(K.cyl(0.008, 0.008, 0.17, 6), "#FBC02D", { x: 0.2, y: 1.6, z: 0.05, rx: Math.PI / 2 - 0.25 }));
    body.push(K.part(K.cyl(0.0, 0.008, 0.024, 6), "#3E2723", { x: 0.2, y: 1.58, z: 0.14, rx: Math.PI / 2 - 0.25 }));
    // elbow patches on the cardigan
    return { body, armR: [K.part(K.sph(1, 8, 6), "#5D4037", { y: -0.24, z: -0.05, sx: 0.05, sy: 0.07, sz: 0.02 })], armL: [K.part(K.sph(1, 8, 6), "#5D4037", { y: -0.24, z: -0.05, sx: 0.05, sy: 0.07, sz: 0.02 })] };
});

// 🕹️ the arcade attendant (roles/attendant.js): a yellow visor with a little ticket on its brim + a name tag on her top
ACC_SHAPES.set("career_attendant", (p, K) => {
    const c = p.color, body = [];
    body.push(K.part(K.tor(0.118, 0.014, Math.PI * 2, 6, 20), c, { y: 1.69, rx: Math.PI / 2 }));
    body.push(K.part(K.box(0.2, 0.012, 0.09), c, { y: 1.69, z: 0.145, rx: 0.12 }));
    body.push(K.part(K.box(0.07, 0.008, 0.035), "#FF9F1C", { y: 1.7, z: 0.17, rx: 0.12 }));
    body.push(K.part(K.box(0.075, 0.04, 0.008), "#FFFFFF", { x: -0.07, y: 1.24, z: 0.152 }));
    body.push(K.part(K.box(0.075, 0.012, 0.009), "#AD1457", { x: -0.07, y: 1.255, z: 0.153 }));
    return { body, armR: [], armL: [] };
});

ACC_SHAPES.set("career_lawyer", (p, K) => {
    const c = p.color, body = [], armL = [];
    // the white collar + its two points over the blazer, the lapels, a gold pin
    body.push(K.part(K.tor(0.1, 0.022, Math.PI * 2, 6, 18), "#FFFFFF", { y: 1.335, rx: Math.PI / 2 }));
    for (const s of [-1, 1]) {
        body.push(K.part(K.box(0.05, 0.085, 0.012), "#FFFFFF", { x: s * 0.04, y: 1.275, z: 0.152, rz: s * 0.5, rx: -0.15 }));
        body.push(K.part(K.box(0.05, 0.24, 0.012), K.shade("#1F2A44", 0.72), { x: s * 0.085, y: 1.17, z: 0.158, rz: s * 0.22, rx: -0.08 }));
    }
    body.push(K.part(K.sph(0.013, 8, 6), "#F2C230", { x: 0.105, y: 1.22, z: 0.17 }));
    // the briefcase in her left hand: the body, the flap, the handle, two brass clasps
    armL.push(K.part(K.box(0.085, 0.24, 0.34), c, { x: 0.065, y: -0.62, z: 0.02 }));
    armL.push(K.part(K.box(0.09, 0.07, 0.345), K.shade(c, 0.78), { x: 0.065, y: -0.535, z: 0.02 }));
    armL.push(K.part(K.tor(0.05, 0.011, Math.PI, 5, 10), K.shade(c, 0.6), { x: 0.065, y: -0.495, z: 0.02, ry: Math.PI / 2 }));
    for (const z of [-0.09, 0.13]) armL.push(K.part(K.box(0.012, 0.03, 0.03), "#E8C766", { x: 0.112, y: -0.56, z }));
    return { body, armL };
});

// 👩‍⚖️ the judge of Night Court: the white band at her throat, the two-tier lace jabot under it, reading glasses on a gold
// chain against the black robe, a white cuff at each wrist.
ACC_SHAPES.set("career_judge", (p, K) => {
    const c = p.color, body = [], armL = [], armR = [];
    body.push(K.part(K.tor(0.102, 0.024, Math.PI * 2, 6, 18), c, { y: 1.338, rx: Math.PI / 2 }));
    // the jabot: two soft tiers, the lower one wider, each a little pleated (three flat folds)
    for (const [y, w, h, z] of [[1.262, 0.1, 0.085, 0.158], [1.19, 0.135, 0.095, 0.166]])
        for (const k of [-1, 0, 1]) body.push(K.part(K.box(w / 2.6, h, 0.014), k ? K.shade(c, 0.93) : c, { x: k * w / 3, y, z: z - Math.abs(k) * 0.006, rz: k * -0.12, rx: -0.12 }));
    // the chain (two short runs from the collar) and the glasses hanging at its end
    for (const s of [-1, 1]) body.push(K.part(K.cyl(0.004, 0.004, 0.2, 5), GOLD, { x: s * 0.075, y: 1.2, z: 0.17, rz: s * 0.42, rx: -0.1 }));
    for (const s of [-1, 1]) body.push(K.part(K.tor(0.024, 0.005, Math.PI * 2, 5, 12), GOLD, { x: s * 0.028, y: 1.095, z: 0.178 }));
    body.push(K.part(K.box(0.014, 0.005, 0.005), GOLD, { y: 1.1, z: 0.178 }));
    // cuffs
    armL.push(K.part(K.cyl(0.05, 0.052, 0.04, 10), c, { y: -0.4 }));
    armR.push(K.part(K.cyl(0.05, 0.052, 0.04, 10), c, { y: -0.4 }));
    return { body, armL, armR };
});

// 🧩 the behavior technician: a lanyard with her badge, the clipboard in her left hand (its clip, a sheet, the pen on a
// string), the toy bag on her shoulder.
ACC_SHAPES.set("career_bt", (p, K) => {
    const c = p.color, body = [], armL = [];
    // the lanyard: two runs from her neck to the badge, the badge with a photo square and a name bar
    for (const s of [-1, 1]) body.push(K.part(K.box(0.012, 0.25, 0.008), "#00897B", { x: s * 0.05, y: 1.2, z: 0.166, rz: s * 0.2, rx: -0.08 }));
    body.push(K.part(K.box(0.085, 0.11, 0.01), "#FFFFFF", { y: 1.05, z: 0.176 }));
    body.push(K.part(K.box(0.04, 0.04, 0.012), "#F2C9A6", { x: -0.014, y: 1.065, z: 0.178 }));
    body.push(K.part(K.box(0.065, 0.014, 0.012), "#00897B", { y: 1.015, z: 0.178 }));
    // the toy bag on her right shoulder: the strap across, the bag at her hip, a block and a wand poking out
    body.push(K.part(K.box(0.03, 0.56, 0.012), K.shade(c, 0.8), { x: 0.02, y: 1.13, z: 0.165, rz: 0.62 }));
    body.push(K.part(K.box(0.2, 0.2, 0.1), c, { x: -0.25, y: 0.88, z: 0.06 }));
    body.push(K.part(K.box(0.06, 0.06, 0.06), "#E63946", { x: -0.29, y: 1.0, z: 0.07 }));
    body.push(K.part(K.cyl(0.008, 0.008, 0.14, 5), "#F28482", { x: -0.21, y: 1.03, z: 0.08, rz: 0.2 }));
    // the clipboard in her left hand
    armL.push(K.part(K.box(0.02, 0.3, 0.22), "#8D6E4B", { x: 0.07, y: -0.5, z: 0.04 }));
    armL.push(K.part(K.box(0.008, 0.26, 0.19), "#FFFDF5", { x: 0.084, y: -0.505, z: 0.04 }));
    armL.push(K.part(K.box(0.02, 0.03, 0.09), "#B0B8C4", { x: 0.088, y: -0.37, z: 0.04 }));
    return { body, armL };
});

// 🎓 the BCBA: a lanyard with THREE badges fanned on it, a laminated card, the good clipboard (its clip shines).
ACC_SHAPES.set("career_bcba", (p, K) => {
    const c = p.color, body = [], armL = [];
    for (const s of [-1, 1]) body.push(K.part(K.box(0.012, 0.25, 0.008), c, { x: s * 0.05, y: 1.2, z: 0.166, rz: s * 0.2, rx: -0.08 }));
    [["#FFFFFF", -0.05, 0.16], ["#FFE082", 0, 0], ["#B3E5FC", 0.05, -0.16]].forEach(([col, x, rz], k) => body.push(K.part(K.box(0.07, 0.095, 0.008), col, { x, y: 1.05 - k * 0.004, z: 0.176 + k * 0.004, rz })));
    body.push(K.part(K.box(0.05, 0.012, 0.012), c, { y: 1.02, z: 0.19 }));
    armL.push(K.part(K.box(0.02, 0.32, 0.24), "#6E4F35", { x: 0.07, y: -0.5, z: 0.04 }));
    armL.push(K.part(K.box(0.008, 0.28, 0.2), "#FFFDF5", { x: 0.084, y: -0.505, z: 0.04 }));
    armL.push(K.part(K.box(0.022, 0.04, 0.11), "#E8ECF4", { x: 0.09, y: -0.36, z: 0.04 }));
    return { body, armL };
});

ACC_SHAPES.set("career_mafia", (p, K) => {
    const c = p.color, body = [], armR = [], armL = [];
    // the sunglasses (two dark lenses, a gold bridge) — indoors too: it's a look
    for (const s of [-1, 1]) body.push(K.part(K.box(0.078, 0.042, 0.012), DARK, { x: s * 0.058, y: 1.612, z: 0.214 }));
    body.push(K.part(K.box(0.04, 0.008, 0.01), GOLD, { y: 1.622, z: 0.218 }));
    for (const s of [-1, 1]) body.push(K.part(K.box(0.008, 0.008, 0.16), DARK, { x: s * 0.1, y: 1.62, z: 0.14 }));
    // the gold chain over the zip, a herring charm on it
    body.push(K.part(K.tor(0.112, 0.011, Math.PI * 2, 6, 20), GOLD, { y: 1.3, z: 0.02, rx: Math.PI / 2 - 0.35 }));
    body.push(K.part(K.sph(1, 10, 6), GOLD, { y: 1.205, z: 0.168, sx: 0.032, sy: 0.014, sz: 0.01 }));
    // the zip up the front of the top and the white stripe down each sleeve
    body.push(K.part(K.box(0.012, 0.3, 0.008), K.lift(c, 0.35), { y: 1.12, z: 0.164 }));
    armR.push(K.part(K.box(0.014, 0.38, 0.014), "#FAFAFA", { x: -0.052, y: -0.2 }));
    armL.push(K.part(K.box(0.014, 0.38, 0.014), "#FAFAFA", { x: 0.052, y: -0.2 }));
    return { body, armR, armL };
});

ACC_SHAPES.set("career_guru", (p, K) => {
    const c = p.color, body = [];
    // the headset: a band over her head, an ear cup, the thin boom round to her mouth, its little foam mic
    body.push(K.part(K.tor(0.235, 0.012, Math.PI, 6, 16), c, { y: 1.62, rz: 0, ry: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.05, 0.05, 0.03, 10), c, { x: 0.232, y: 1.6, rz: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.006, 0.006, 0.2, 5), c, { x: 0.19, y: 1.55, z: 0.1, rx: Math.PI / 2, ry: -0.5 }));
    body.push(K.part(K.sph(0.024, 8, 6), "#111111", { x: 0.1, y: 1.535, z: 0.19 }));
    // the name tag: HELLO, I'M THRIVING (a white card, a red top band)
    body.push(K.part(K.box(0.1, 0.06, 0.008), "#FFFFFF", { x: 0.09, y: 1.18, z: 0.163 }));
    body.push(K.part(K.box(0.1, 0.018, 0.01), "#E53935", { x: 0.09, y: 1.2, z: 0.165 }));
    return { body };
});

ACC_SHAPES.set("career_advisor", (p, K) => {
    const c = p.color, body = [], armL = [];
    // the red folder under her left arm (BRIEFING in gold on its front), a town-seal pin on her lapel
    armL.push(K.part(K.box(0.03, 0.3, 0.23), c, { x: 0.07, y: -0.3, z: 0.04 }));
    armL.push(K.part(K.box(0.034, 0.04, 0.16), GOLD, { x: 0.07, y: -0.24, z: 0.04 }));
    body.push(K.part(K.cyl(0.022, 0.022, 0.01, 10), GOLD, { x: -0.09, y: 1.24, z: 0.165, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.012, 0.012, 0.012, 8), "#8D6E63", { x: -0.09, y: 1.24, z: 0.17, rx: Math.PI / 2 }));
    return { body, armL };
});

ACC_SHAPES.set("career_reporter", (p, K) => {
    const c = p.color, body = [];
    // the camera on its strap: the strap round her neck, the body, the lens, the flash
    body.push(K.part(K.tor(0.11, 0.008, Math.PI * 2, 5, 18), DARK, { y: 1.3, z: 0.02, rx: Math.PI / 2 - 0.45 }));
    body.push(K.part(K.box(0.14, 0.09, 0.06), DARK, { y: 1.12, z: 0.19 }));
    body.push(K.part(K.cyl(0.032, 0.036, 0.05, 12), "#37474F", { y: 1.12, z: 0.235, rx: Math.PI / 2 }));
    body.push(K.part(K.cyl(0.022, 0.022, 0.012, 10), "#90CAF9", { y: 1.12, z: 0.262, rx: Math.PI / 2 }));
    body.push(K.part(K.box(0.035, 0.02, 0.02), "#ECEFF1", { x: 0.045, y: 1.172, z: 0.2 }));
    // the press pass clipped to her collar: PRESS on a white card, a band in her colour
    body.push(K.part(K.box(0.08, 0.055, 0.008), "#FFFFFF", { x: -0.1, y: 1.3, z: 0.15, rx: -0.2 }));
    body.push(K.part(K.box(0.08, 0.016, 0.01), c, { x: -0.1, y: 1.32, z: 0.152, rx: -0.2 }));
    return { body };
});
