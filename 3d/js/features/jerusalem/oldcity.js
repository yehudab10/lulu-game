// features/jerusalem/oldcity.js — 🧱 JAFFA GATE, THE WALLS, THE OLD CITY DOWN TO THE KOTEL (ci/jerusalem batch 3).
// Yaffo St ends at the walls (local z ≈ 268): crenellated, with towers, the Jaffa Gate arch in the middle and the Tower of
// David's citadel beside it. Through the gate: a small plaza, David St — a narrow covered lane of arches and shut shop
// doorways — the Jewish Quarter's square (the Hurva's white dome), a lookout, the steps down and the Kotel plaza.
// The far landmarks: the windmill (Mishkenot) past the walls, the bridge of strings at the city's west end.
// CODE-BUILT and merged (geo.js): ~3 draw calls for all of it; circle colliders along the walls and lanes.
//
// THE KOTEL (ISRAEL.md › Tone): a quiet place. NO ✋ at all there (foot's addQuiet), no jobs, pickups, rewards or jokes;
// the camera goes calm and wider (foot's F.hush), the music drops, and Lulu says one line of her own, once a visit.
// No other faith's holy places are made interactive (none are built as places).
import * as THREE from "three";
import * as A from "../../audio.js";
import { ctx } from "../../core/ctx.js";
import { toLocal, toWorld } from "../town/plan.js";
import { Parts, mats } from "./geo.js";
import { solid } from "./index.js";

const STONE = ["#E4D5B5", "#DCCBA8", "#E9DCC0", "#D6C39C", "#E1D0AE"];
const DARK = "#3B2F25";
export const OC = {
    wallZ: 268, gateHalf: 2.3,
    // the Kotel plaza (local): |x| < x, z0..z1; the Wall at z1 (ci/jlm3 landing 2: 76 × 48 m — it was 42 × 26); the low wall
    // across it at `part` (the prayer area beyond), the mechitza at x = `mechitza` (the men's section +x, on her left
    // facing the Wall; the women's −x)
    plaza: { x: 38, z0: 352, z1: 399.5 }, part: 382, mechitza: -8,
    lines: ["I'll just stand here a minute.", "Ima asked me to say a few words here for everyone. I'm saying them.", "It's so quiet. Even I'm quiet."],
};
const KS = { inside: false, said: false, music: false };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shade = i => STONE[((i * 7) >>> 0) % STONE.length];

/** In the Kotel plaza (world x, z)? */
export function atKotel(x, z) {
    if (!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem")) return false;
    const l = toLocal(x, z);
    return Math.abs(l.x) < OC.plaza.x + 0.5 && l.z > OC.plaza.z0 && l.z < OC.plaza.z1 + 1;
}
/** A row of colliders from (x0, z0) to (x1, z1), every `step` m. */
function wallLine(x0, z0, x1, z1, r = 0.7, step = 1.1, kind = "wall") {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / step));
    for (let i = 0; i <= n; i++) solid(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r, kind, kind === "wall");      // (a wall stops the lens too, however thin)
}
/** An Old City house: a stone box with a little dome (and sometimes an arched window). */
function house(P, x, z, w, d, h, i) {
    P.box(w, h, d, x, h / 2, z, shade(i));
    if (i % 3 !== 1) P.sphere(Math.min(w, d) * 0.28, x + (i % 2 ? 0.6 : -0.6), h, z, "#EFE6D2", { sy: 0.55, seg: 8 });
    else P.box(w * 0.3, 1.1, d * 0.3, x, h + 0.55, z, shade(i + 2));
}
// 🕍 The people praying at the Wall are the crowd's own people now (ci/jlm3 landing 2: faces + hair like everyone in the
// city — people.js › kotel(), quiet: no ✋, no reactions, a slow sway as they pray).
export function buildOldCity(group) {
    lampHook();
    quietHook();          // (ctx.foot is there by now — at boot it may not be)
    const P = new Parts(), G = new Parts(), W = new Parts();
    const Z = OC.wallZ;
    // ── the walls: x −110 … 110 at Z, 12 m high, crenellations, towers every 44 m ──
    // (ci/jerusalem2: a battered base of bigger, darker stones; the crenellations one strip along the top)
    const merlons = (x0, x1, y, z, h = 1.4) => {
        P.box(x1 - x0, 0.55, 0.7, (x0 + x1) / 2, y + 0.27, z, "#D3C096");                   // (the parapet's base: one strip)
        for (let x = x0 + 0.5; x < x1 - 0.4; x += 1.8) P.box(1.0, h, 0.7, x, y + 0.55 + h / 2, z, "#D9C7A0");
    };
    for (const [a, b] of [[-110, -7], [7, 110]]) {
        const w = b - a, c = (a + b) / 2;
        P.box(w, 12, 3, c, 6, Z, "#D9C7A0");
        P.box(w, 3.2, 3.06, c, 4.6, Z, "#CDB78D");                // (the lower courses: darker, bigger stones…)
        for (const y of [3.1, 4.3, 5.5]) P.box(w, 0.07, 3.1, c, y, Z, "#AE9A74");                // (…their joints)
        for (let x = a + 1.1, i = 0; x < b; x += 2.4, i++) P.box(0.07, 1.2, 3.1, x, 3.7 + (i % 2) * 1.2, Z, "#B4A07A");
        P.box(w, 3.4, 1.7, c, 1.35, Z - 2.0, "#C7B087", { rx: 0.24 });                          // (the batter: a sloping base)
        merlons(a, b, 12, Z - 1.15);
        wallLine(a, Z, b, Z, 1.6, 1.4);
    }
    for (const x of [-96, -52, 52, 96]) { P.box(7, 15, 6, x, 7.5, Z - 0.5, "#D3C096"); P.box(7.4, 3.4, 1.4, x, 1.35, Z - 3.9, "#C7B087", { rx: 0.24 }); merlons(x - 3.5, x + 3.5, 15, Z - 3.15); }
    // ── Jaffa Gate: the gatehouse (its west tower taller than the wall + the gate), its arch, the dark passage ──
    for (const s of [-1, 1]) {
        const H = s < 0 ? 18.5 : 15.5, gx = s * (OC.gateHalf + 2.3);
        P.box(4.6, H, 6, gx, H / 2, Z, "#D6C39A");
        P.box(5.0, 3.4, 1.5, gx, 1.35, Z - 3.6, "#C7B087", { rx: 0.24 });
        merlons(gx - 2.3, gx + 2.3, H, Z - 2.75, 1.2);
        if (s < 0) { merlons(gx - 2.3, gx + 2.3, H, Z + 2.75, 1.2); P.box(1.0, 1.6, 0.3, gx, H - 3.5, Z - 3.05, "#3B2F25"); }   // (an arrow-slit window)
    }
    P.box(OC.gateHalf * 2 + 0.2, 8.7, 6, 0, 11.15, Z, "#D6C39A");
    merlons(-OC.gateHalf - 0.1, OC.gateHalf + 0.1, 15.5, Z - 2.75, 1.2);
    P.arch(0, Z - 3.05, 0, OC.gateHalf, 6.8, 0.3, 0.55, "#C4AE84", 9);
    P.arch(0, Z + 3.05, 0, OC.gateHalf, 6.8, 0.3, 0.55, "#C4AE84", 9);
    P.box(3.2, 0.9, 0.15, 0, 10.2, Z - 3.08, "#F0E8D6");             // (the inscription plaque over the arch)
    for (const s of [-1, 1]) wallLine(s * (OC.gateHalf + 0.6), Z - 3, s * (OC.gateHalf + 0.6), Z + 3, 0.55, 1);
    // (…and the two towers' own stone, front + back: between the passage and the city wall she — and the lens — went right in)
    for (const s of [-1, 1]) for (const dz of [-3.8, 2.2]) wallLine(s * (OC.gateHalf + 0.6), Z + dz, s * (OC.gateHalf + 4), Z + dz, 0.8, 1);
    // the plaza outside the gate: cypresses + olive trees, an Ottoman lamp
    for (const [x, z] of [[-15, 262.5], [-21, 262.8], [-34, 262.4], [-40, 262.8], [-60, 262.5], [44, 261.5], [62, 262.5]]) {
        P.cyl(0.13, 0.18, 1.4, x, 0.7, z, "#5D4A36", 5);
        G.sphere(0.95, x, 4.3, z, "#2F4A2A", { sy: 3.6, seg: 7 }); G.sphere(0.6, x + 0.15, 7.4, z, "#35532F", { sy: 2.4, seg: 6 });
        solid(x, z, 0.8, "tree");
    }
    for (const [x, z] of [[-27, 256], [-50, 255.5], [52, 255]]) {
        P.box(2.6, 0.5, 2.6, x, 0.25, z, "#CDBB98");
        P.cyl(0.18, 0.32, 1.7, x, 1.1, z, "#6D5A44", 6, { rz: 0.25 }); P.cyl(0.12, 0.16, 1.2, x + 0.4, 2.0, z, "#6D5A44", 5, { rz: -0.5 });
        G.sphere(1.7, x + 0.3, 3.0, z, "#8A9A66", { sy: 0.6, seg: 8 }); G.sphere(1.2, x - 0.8, 2.8, z + 0.6, "#94A372", { sy: 0.6, seg: 7 });
        solid(x, z, 1.5, "planter");
    }
    { const x = -6.5, z = 257;          // an Ottoman lamp: a stone foot, a fluted iron post, a six-sided lantern under its little dome
        P.cyl(0.55, 0.7, 0.7, x, 0.35, z, "#CDBB98", 6); P.cyl(0.11, 0.16, 3.6, x, 2.5, z, "#2E3B33", 8);
        P.cyl(0.26, 0.2, 0.18, x, 4.35, z, "#2E3B33", 6);
        G.cyl(0.3, 0.22, 0.8, x, 4.85, z, "#FFE3A0", 6, { look: "glow" });
        P.cyl(0.42, 0.42, 0.06, x, 5.28, z, "#2E3B33", 6); P.sphere(0.3, x, 5.36, z, "#2E3B33", { sy: 0.8, seg: 6 }); P.cone(0.06, 0.4, x, 5.8, z, "#C9A227", 5);
        solid(x, z, 0.6, "lamp"); }
    // ── the Tower of David: the citadel beside the gate (+x), its slender tower — a silhouette, not a place ──
    P.box(20, 13, 22, 27, 6.5, Z + 4, "#CDB68B");
    P.box(9, 19, 9, 21, 9.5, Z - 5, "#C9B286");
    for (let k = -4; k <= 4; k += 1.6) P.box(0.9, 1.1, 0.7, 21 + k, 19.55, Z - 9.4, "#C9B286");
    // (its minaret — THE silhouette: a slender round shaft, a balcony, a thinner top, a small cap; ci/jerusalem2)
    P.cyl(1.25, 1.5, 17, 33, 21.5, Z + 9, "#D8C49C", 12);
    P.cyl(1.95, 1.4, 0.7, 33, 30.2, Z + 9, "#C4AE84", 12); P.cyl(1.95, 1.95, 0.75, 33, 30.9, Z + 9, "#CDB98F", 12, { open: true });
    P.cyl(0.95, 1.05, 4.2, 33, 32.9, Z + 9, "#D8C49C", 12); P.cyl(1.25, 1.25, 0.3, 33, 35.1, Z + 9, "#C4AE84", 12);
    P.sphere(1.0, 33, 35.3, Z + 9, "#9C8B6C", { sy: 1.1, seg: 10 }); P.cone(0.1, 1.4, 33, 36.9, Z + 9, "#8A7A60", 5);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; P.box(0.25, 0.9, 0.08, 33 + Math.sin(a) * 1.27, 25.5, Z + 9 + Math.cos(a) * 1.27, "#3B2F25", { ry: a }); }
    P.box(24, 1.2, 3, 27, 0.6, Z - 8.5, "#7E8C5A");                       // (the old moat's green)
    wallLine(16.5, Z - 9.5, 16.5, Z + 16, 1.2, 1.4); wallLine(16.5, Z - 9.5, 38, Z - 9.5, 1.2, 1.4);
    // ── inside: the gate plaza (|x| < 14, Z + 3 … 288) ──
    const Z1 = 288, DS = 330, HU = 348;
    for (let z = Z + 4, i = 0; z < Z1; z += 6.5, i++) house(P, -18, z + 3, 8, 6, 7 + (i % 3), i);
    wallLine(-14, Z + 3, -14, Z1, 0.8); wallLine(14, Z + 3, 14, Z1, 0.8);
    // ── David St: a narrow lane (|x| < 2.6) under arches, shut shop doorways both sides, a stripe for every step ──
    for (const s of [-1, 1]) {
        P.box(11.4, 1, Z1 - Z - 3, s * 8.6, 0.5, (Z + 3 + Z1) / 2, shade(4));           // (the plaza's sides: low)
        wallLine(s * 3.5, Z + 3.6, s * 3.5, Z1, 0.6, 1, "ledge"); wallLine(s * 3.5, Z + 3.6, s * 14, Z + 3.6, 0.6, 1, "ledge");          // (…a step a metre high: she waded in it to her waist)
        for (let z = Z1, i = 0; z < DS; z += 4.2, i++) {
            house(P, s * 8.8, z + 2.1, 12, 4.2, 5.5 + (i % 3) * 0.9, i + (s > 0 ? 5 : 0));
            P.box(0.06, 2.4, 1.8, s * 2.79, 1.2, z + 2.1, DARK);                         // (a shop's dark doorway)
            P.arch(s * 2.77, z + 2.1, Math.PI / 2, 0.9, 2.4, 0.08, 0.2, "#C4AE84", 6);
            G.box(0.08, 1.2, 0.5, s * 2.74, 1.6, z + 1.4, ["#B71C1C", "#1565C0", "#F9A825", "#2E7D32", "#6A1B9A"][i % 5]);   // (scarves, a rug)
        }
        wallLine(s * 3.2, Z1, s * 3.2, DS, 0.6, 1);
    }
    for (let z = Z1 + 2; z < DS; z += 5) P.arch(0, z, 0, 2.8, 4.6, 0.6, 0.45, "#CDB98F", 9);
    for (let z = Z1 + 1; z < DS; z += 1.8) P.box(5.2, 0.015, 0.12, 0, 0.055, z, "#B8A580");
    for (const s of [-1, 1]) P.box(12, 4, 1, s * 8.6, 2, Z1, shade(2));
    // ── the Jewish Quarter's square (|x| < 16, DS … HU): the Hurva's white dome, trees, a lookout rail ──
    for (const s of [-1, 1]) { P.box(10, 4.2, 1, s * 8.6, 2.1, DS + 0.4, shade(3)); wallLine(s * 3.2, DS, s * 16.5, DS, 0.6, 1); }
    P.box(14, 13, 16, 25, 6.5, DS + 9, "#E7DCC5");
    P.cyl(6.2, 6.2, 3, 25, 14.5, DS + 9, "#EFE6D2", 18);
    P.sphere(6.2, 25, 16, DS + 9, "#F4EEE2", { sy: 0.85, seg: 16 });
    house(P, -25, DS + 5, 14, 9, 9, 3); house(P, -25, DS + 14, 14, 8, 7, 4);
    wallLine(-17, DS, -17, HU, 0.8); wallLine(17.5, DS, 17.5, HU, 0.8);
    for (const [x, z] of [[-10, DS + 6], [9, DS + 13], [-6, DS + 14]]) {
        P.box(1.8, 0.5, 1.8, x, 0.25, z, "#CDBB98"); P.cyl(0.1, 0.14, 1.8, x, 1.4, z, "#6D5A44", 5);
        G.sphere(1.3, x, 2.9, z, "#6F8F4E", { sy: 0.75 }); solid(x, z, 1.1, "planter");
    }
    // ── the lookout over the plaza + the broad stairs down (the Jewish Quarter's side: |x| < 10 open) ──
    for (const s of [-1, 1]) { P.box(7, 1.1, 0.25, s * 13.5, 0.55, HU, "#BDA983"); wallLine(s * 10, HU, s * 17, HU, 0.4, 0.9, "rail"); }
    for (let k = 0; k < 9; k++) {
        P.box(20, 0.05, 0.42, 0, 0.06, HU + 0.4 + k * 0.85, k % 2 ? "#D5C6A6" : "#C2B08A");
        P.box(20, 0.03, 0.06, 0, 0.075, HU + 0.62 + k * 0.85, "#A99674");                    // (each step's nose)
    }
    for (const s of [-1, 1]) {
        P.box(0.6, 1.0, 8, s * 10.3, 0.5, HU + 4, "#CDB98F");                                // (the stairs' side walls)
        // the retaining walls from the lookout out to the plaza's sides (a long diagonal of stone, a garden on top)
        const xa = s * 17, za = HU, xb = s * OC.plaza.x, zb = OC.plaza.z0 + 3, L = Math.hypot(xb - xa, zb - za), ry = Math.atan2(xb - xa, zb - za);
        P.box(0.9, 2.4, L, (xa + xb) / 2, 1.2, (za + zb) / 2, "#CDB78D", { ry });
        G.box(0.7, 0.5, L - 1, (xa + xb) / 2, 2.6, (za + zb) / 2, "#6F8F4E", { ry });
        wallLine(xa, za, xb, zb, 0.6, 1.1);
        wallLine(s * 10, HU, s * 10, HU + 8, 0.35, 1, "rail");
    }
    // ── the Kotel plaza (|x| < KX, z0 … z1): the upper plaza, the low stone wall with its openings, the prayer area at the Wall ──
    // (ci/jlm3 landing 2 — the owner: "could use more work and expansion to be prettier and more realistic": 76 × 48 m,
    //  it was 42 × 26; the men's section on the left as you face the Wall, the women's on the right, the mechitza between)
    const { z0, z1 } = OC.plaza, KX = OC.plaza.x, PZ = OC.part, MX = OC.mechitza;
    P.box(KX * 2, 0.02, z1 - z0 + 2, 0, 0.04, (z0 + z1) / 2, "#E8DEC8");
    for (let x = -KX + 3; x < KX; x += 3) P.box(0.05, 0.006, z1 - z0, x, 0.052, (z0 + z1) / 2, "#D3C6AB");       // (great slabs)
    for (let z = z0 + 3; z < z1; z += 3) P.box(KX * 2, 0.006, 0.05, 0, 0.052, z, "#D3C6AB");
    for (let k = 0; k < 3; k++) P.box(KX * 2 - 4, 0.03, 0.5, 0, 0.06, PZ - 5.5 + k * 1.6, "#D9CCB0");          // (the plaza's broad shallow steps down)
    // the low wall across the plaza (openings at the middle + either side)
    for (const [xa, xb] of [[-KX, -24], [-20, -3], [3, 20], [24, KX]]) {
        P.box(xb - xa, 1.0, 0.45, (xa + xb) / 2, 0.5, PZ, "#D9C9A6"); P.box(xb - xa + 0.1, 0.1, 0.6, (xa + xb) / 2, 1.04, PZ, "#C9B68F");
        wallLine(xa + 0.4, PZ, xb - 0.4, PZ, 0.35, 0.8, "rail");
    }
    // the north side (+x — on her left as she faces the Wall): a long stone arcade, its arches dark, the great arch by the Wall
    { const ax = KX + 5;
        P.box(10, 10.5, z1 - z0 - 2, ax, 5.25, (z0 + z1) / 2, "#DCCBA6");
        P.box(10.4, 0.5, z1 - z0 - 1.6, ax, 10.6, (z0 + z1) / 2, "#C9B48D");
        for (let z = z0 + 3, i = 0; z < z1 - 9; z += 4.6, i++) {
            P.box(0.08, 3.3, 3.0, KX - 0.02, 1.65, z, DARK);
            P.arch(KX - 0.03, z, Math.PI / 2, 1.5, 3.3, 0.12, 0.3, "#C4AE84", 7);
            P.box(0.08, 1.4, 0.9, KX - 0.02, 6.8, z, "#3F4A52"); P.arch(KX - 0.03, z, Math.PI / 2, 0.45, 7.5, 0.1, 0.16, "#C4AE84", 5);
        }
        P.box(0.1, 6.2, 7.5, KX - 0.03, 3.1, z1 - 4.6, DARK);                                  // (the great arch's dark hall)
        P.arch(KX - 0.05, z1 - 4.6, Math.PI / 2, 3.75, 6.2, 0.4, 0.7, "#C9B286", 11);
        wallLine(KX, z0, KX, z1 + 1, 0.8); }
    // the south side (−x): the Jewish Quarter's houses stepping up the hill, domes + a few cypresses
    for (let z = z0 + 1, i = 0; z < z1 - 2; z += 8, i++) house(P, -KX - 6 - (i % 2) * 3, z + 4, 12, 8, 9 + (5 - i) * 1.6, i + 2);
    for (const z of [z0 + 6, z0 + 22, z0 + 37]) { P.cyl(0.12, 0.16, 1.2, -KX - 0.8, 0.6, z, "#5D4A36", 5); G.sphere(0.8, -KX - 0.8, 3.8, z, "#2F4A2A", { sy: 3.4, seg: 7 }); }
    wallLine(-KX, z0, -KX, z1 + 1, 0.8);
    // the Wall: courses of great stones (the lowest the biggest), green in the upper joints, folded notes in the cracks
    const WZ = z1 + 1.6, WX = KX + 0.5;
    for (let row = 0, y = 0; y < 19; row++) {
        const h = row < 3 ? 1.4 : row < 7 ? 1.12 : row < 12 ? 0.88 : 0.72, wb = row < 3 ? 3.6 : row < 7 ? 2.6 : row < 12 ? 1.6 : 1.2;
        for (let x = -WX + (row % 2) * 1.3, i = 0; x < WX; i++) {
            const w = wb + ((i * 5 + row * 3) % 4) * (wb * 0.16), ww = Math.min(w, WX - x);
            W.box(ww - 0.06, h - 0.06, 2.4, x + ww / 2, y + h / 2, WZ, ["#D8CBAA", "#CFC09C", "#DDD1B3", "#C9B994", "#D3C5A3"][(i + row * 2) % 5]);
            if (row < 7) W.box(ww - 0.5, h - 0.5, 0.04, x + ww / 2, y + h / 2, WZ - 1.22, ["#DCD0B1", "#D2C4A2", "#E0D5B8"][(i + row) % 3]);   // (the drafted margin: each great stone's raised face)
            if (row > 6 && (i * 7 + row) % (row > 11 ? 6 : 9) === 0) {        // (caper + hyssop in the cracks: tufts that hang a little)
                const tx = x + ww, ty = y + h;
                W.sphere(0.32, tx, ty - 0.05, WZ - 1.3, "#5E7F3E", { sy: 0.75, seg: 5 }); W.sphere(0.22, tx + 0.24, ty - 0.27, WZ - 1.35, "#6F9148", { sy: 0.8, seg: 5 });
                W.sphere(0.17, tx - 0.2, ty - 0.32, WZ - 1.32, "#4F6E33", { seg: 5 });
            }
            if (row < 3 && (i * 5 + row) % 3 === 0) W.box(0.07, 0.05, 0.05, x + ww - 0.03, y + h - 0.02, WZ - 1.21, "#FFFFFF");
            x += ww;
        }
        y += h;
    }
    wallLine(-KX, z1, KX, z1, 0.6, 1);
    // the mechitza: a screen of light wooden panels on posts (men's section left of it, women's right)
    P.box(0.3, 0.25, z1 - PZ - 0.8, MX, 0.13, (PZ + z1) / 2, "#CDB98F");
    for (let z = PZ + 0.6; z < z1; z += 2) { P.box(0.12, 2.0, 0.12, MX, 1.0, z, "#8D6E4E"); P.box(0.06, 1.6, 1.85, MX, 1.05, z + 1, "#EDE5D3"); P.box(0.08, 0.08, 1.9, MX, 1.95, z + 1, "#8D6E4E"); }
    wallLine(MX, PZ + 0.5, MX, z1, 0.3, 0.8, "rail");
    // in the prayer area: book cabinets, tables, shtenders + white chairs where people left them (none of it a ✋)
    const furn = (xa, xb, n, seed) => {
        let r = seed; const R = () => ((r = (r * 16807) % 2147483647) / 2147483647);
        for (let k = 0; k < n; k++) {
            const x = xa + (k + 0.5) * (xb - xa) / n, z = PZ + 1.2;
            if (k % 2 === 0) { P.box(2.2, 1.7, 0.55, x, 0.85, z, "#5B3A29"); for (let sh = 0; sh < 3; sh++) G.box(2.0, 0.34, 0.05, x, 0.4 + sh * 0.48, z + 0.27, ["#7B1F1F", "#1F3B5C", "#2E4A3A"][(sh + k) % 3]); solid(x - 0.6, z, 0.5, "shelf"); solid(x + 0.6, z, 0.5, "shelf"); }
            else { P.box(2.4, 0.06, 0.9, x, 0.76, z + 0.2, "#F5F2EA"); P.box(2.45, 0.3, 0.92, x, 0.62, z + 0.2, "#EFEAE0"); for (const lx of [-1.05, 1.05]) P.box(0.06, 0.74, 0.06, x + lx, 0.37, z + 0.2, "#777"); solid(x, z + 0.2, 0.9, "table"); }
        }
        for (let k = 0; k < n * 3; k++) {
            const x = xa + 1 + R() * (xb - xa - 2), z = PZ + 4 + R() * (z1 - PZ - 7), ry = (R() - 0.5) * 0.6;
            if (k % 3 === 0) {          // a shtender: a post on a foot, a sloped desk
                P.box(0.5, 0.04, 0.4, x, 0.02, z, "#5B3A29"); P.box(0.07, 1.05, 0.07, x, 0.55, z, "#5B3A29");
                P.box(0.55, 0.04, 0.42, x, 1.12, z, "#6D4C33", { rx: -0.45, ry }); solid(x, z, 0.3, "stand");
            } else {                    // a white plastic chair
                const sx = Math.sin(ry), sz = Math.cos(ry);
                P.box(0.44, 0.05, 0.42, x, 0.45, z, "#F4F4F2", { ry }); P.box(0.44, 0.45, 0.05, x - sx * 0.2, 0.7, z - sz * 0.2, "#F4F4F2", { ry });
                for (const [l, m] of [[0.18, 0.17], [-0.18, 0.17], [0.18, -0.17], [-0.18, -0.17]]) P.box(0.04, 0.45, 0.04, x + l, 0.22, z + m, "#E6E6E2");
            }
        }
    };
    furn(MX + 2, KX - 2, 6, 11); furn(-KX + 2, MX - 2, 4, 23);
    // lamps along the low wall + round the plaza's sides: their lanterns warm at dusk + night
    for (const [x, z] of KW.lamps = [[-30, PZ - 1.2], [-12, PZ - 1.2], [12, PZ - 1.2], [30, PZ - 1.2], [-KX + 1.5, z0 + 8], [KX - 1.5, z0 + 8], [-KX + 1.5, z0 + 20], [KX - 1.5, z0 + 20]]) {
        P.cyl(0.32, 0.4, 0.5, x, 0.25, z, "#CDBB98", 6); P.cyl(0.08, 0.11, 5.2, x, 2.9, z, "#2E3B33", 6);
        G.cyl(0.26, 0.18, 0.62, x, 5.8, z, "#FFE3A0", 6, { look: "glow" }); P.sphere(0.26, x, 6.15, z, "#2E3B33", { sy: 0.7, seg: 6 });
        solid(x, z, 0.4, "lamp");
    }
    // ── the far landmarks: the windmill past the walls, the bridge of strings at the west end ──
    { const x = 150, z = 300;
        P.cyl(3, 4.2, 12, x, 6, z, "#E3D6BC", 10); P.cone(3.4, 3.2, x, 13.6, z, "#4E4A44", 10);
        for (let k = 0; k < 4; k++) P.box(0.7, 11, 0.2, x - 3.6, 12, z, "#5D4037", { rx: k * Math.PI / 4 + 0.3 });
        // (ci/jlm3 landing 2: Mishkenot's long row of houses below it — stone, a crenellated parapet, red-tiled roofs)
        P.box(64, 5.2, 8, x - 6, 2.6, z - 22, "#E6D8BB");
        for (let k = 0; k < 8; k++) { const rx = x - 34 + k * 8; P.box(7.6, 0.25, 4.6, rx, 5.9, z - 24.2, "#B5523B", { rx: 0.5 }); P.box(7.6, 0.25, 4.6, rx, 5.9, z - 19.8, "#A9472F", { rx: -0.5 }); P.box(1.4, 1.4, 0.3, rx, 4.0, z - 26.1, "#5E7F7A"); } }
    { const x = -30, z = -430;
        P.box(80, 1.2, 9, x + 10, 7, z, "#E9E9E9");
        P.box(2.2, 80, 2.2, x, 38, z, "#F5F5F5", { rz: -0.35 });
        for (let k = 0; k < 14; k++) { const t = 0.25 + k * 0.05, px = x - Math.sin(-0.35) * 80 * t, py = 78 * t, ex = x + 6 + k * 4.4, mx = (px + ex) / 2, my = (py + 7.6) / 2, L = Math.hypot(ex - px, py - 7.6);
            P.box(0.12, L, 0.12, mx, my, z, "#CFD8DC", { rz: Math.atan2(ex - px, py - 7.6) }); } }
    // (the Wall's stones: their own material — at dusk + night the floodlights warm them gold, as they are — tick(): the light is
    //  the stones' own colours turned up warm, not a glow painted over them — ci/glowup2: a flat glow hid every joint)
    if (!KW.mat) KW.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: new THREE.Color("#FFB45E"), emissiveIntensity: 0 });
    const meshes = [...P.build(group, mats(), { cell: 50 }), ...G.build(group, mats()), ...W.build(group, { solid: KW.mat }, { cell: 60 })];
    return { meshes, tick, dispose };
}

// ── the quiet: in the plaza no ✋ (foot), a calmer camera (foot's F.hush), the music drops, one line of hers ──
const KW = { mat: null, lamps: [] };
function tick() {
    if (KW.mat) { const nt = ctx.atmos ? +ctx.atmos.night || 0 : 0; KW.mat.color.setRGB(1 + nt * 4.4, 1 + nt * 2.7, 1 + nt * 0.35); KW.mat.emissiveIntensity = nt * 0.05; }
    const F = ctx.foot && ctx.foot.active ? ctx.foot.pos : null;
    const inside = !!(F && ctx.state === "footRun" && atKotel(F.x, F.z));
    if (inside && !KS.inside) {
        if (!KS.music) { KS.music = true; A.duckMusic(0.04); }
        if (!KS.said && ctx.foot.say && ctx.foot.obj) { KS.said = true; setTimeout(() => { if (KS.inside && ctx.foot && ctx.foot.obj) ctx.foot.say(ctx.foot.obj, pick(OC.lines), 4); }, 2500); }
    }
    if (!inside && KS.inside) { if (KS.music) { KS.music = false; A.duckMusic(0.32); } KS.said = false; }
    KS.inside = inside;
}
function dispose() { if (KS.music) A.duckMusic(0.32); Object.assign(KS, { inside: false, said: false, music: false }); }
// (the plaza's lanterns light the paving round them, and the floodlit Wall lights the stones at its foot — atmos' own pools)
let lampsOn = false, lampList = null;
function lampHook() {
    if (lampsOn || !(ctx.atmos && ctx.atmos.addLamps)) return;
    lampsOn = true;
    ctx.atmos.addLamps(() => {
        if (!(ctx.town && ctx.town.active && ctx.town.id === "jerusalem")) return null;
        if (!lampList) {
            lampList = [...KW.lamps, [-6.5, 257]].map(([x, z]) => { const w = toWorld(x, z, {}); return { x: w.x, y: z < 300 ? 4.9 : 5.8, z: w.z, r: 7, k: 0.34 }; });
            for (let x = -OC.plaza.x + 5; x < OC.plaza.x; x += 7) { const w = toWorld(x, OC.plaza.z1 - 2.5, {}); lampList.push({ x: w.x, y: 0, z: w.z, r: 8, k: 0.3, glow: 0 }); }
        }
        return lampList;
    });
}
let quietOn = false;
export function quietHook() { if (!quietOn && ctx.foot && ctx.foot.addQuiet) { quietOn = true; ctx.foot.addQuiet(p => atKotel(p.x, p.z)); } }
export const oldDebug = { OC, KS, KW, atKotel };
