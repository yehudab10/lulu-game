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
import * as A from "../../audio.js";
import { ctx } from "../../core/ctx.js";
import { toLocal } from "../town/plan.js";
import { Parts, mats } from "./geo.js";
import { solid } from "./index.js";

const STONE = ["#E4D5B5", "#DCCBA8", "#E9DCC0", "#D6C39C", "#E1D0AE"];
const DARK = "#3B2F25";
export const OC = {
    wallZ: 268, gateHalf: 2.3,
    plaza: { x: 21, z0: 352, z1: 377.5 },                     // the Kotel plaza (local): |x| < 21, z0..z1; the Wall at z1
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
    for (let i = 0; i <= n; i++) solid(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, r, kind);
}
/** An Old City house: a stone box with a little dome (and sometimes an arched window). */
function house(P, x, z, w, d, h, i) {
    P.box(w, h, d, x, h / 2, z, shade(i));
    if (i % 3 !== 1) P.sphere(Math.min(w, d) * 0.28, x + (i % 2 ? 0.6 : -0.6), h, z, "#EFE6D2", { sy: 0.55, seg: 8 });
    else P.box(w * 0.3, 1.1, d * 0.3, x, h + 0.55, z, shade(i + 2));
}
/** A simple standing figure (merged): coat colour, a white shirt band, a head, a hat or a scarf. */
function figure(P, x, z, coat, { hat = false, scarf = null } = {}) {
    P.cyl(0.22, 0.28, 1.15, x, 0.6, z, coat, 6);
    P.sphere(0.16, x, 1.38, z, "#E0B48C", { seg: 6 });
    if (hat) P.cyl(0.2, 0.2, 0.12, x, 1.56, z, "#111111", 8);
    if (scarf) P.sphere(0.18, x, 1.43, z + 0.03, scarf, { seg: 6, sy: 0.9 });
}

export function buildOldCity(group) {
    quietHook();          // (ctx.foot is there by now — at boot it may not be)
    const P = new Parts(), G = new Parts();
    const Z = OC.wallZ;
    // ── the walls: x −110 … 110 at Z, 12 m high, crenellations, towers every 44 m ──
    for (const [a, b] of [[-110, -7], [7, 110]]) {
        const w = b - a, c = (a + b) / 2;
        P.box(w, 12, 3, c, 6, Z, "#D9C7A0");
        P.box(w, 0.5, 3.4, c, 4, Z, "#CDB98F");                  // (a string course)
        for (let x = a + 0.5; x < b; x += 1.7) P.box(0.9, 1.1, 0.7, x, 12.55, Z - 1.15, "#D9C7A0");
        wallLine(a, Z, b, Z, 1.6, 1.4);
    }
    for (const x of [-96, -52, 52, 96]) { P.box(7, 15, 6, x, 7.5, Z - 0.5, "#D3C096"); for (let k = -3; k <= 3; k += 1.5) P.box(0.9, 1.1, 0.7, x + k, 15.55, Z - 3.6, "#D3C096"); }
    // ── Jaffa Gate: the gatehouse, its arch, the dark passage ──
    for (const s of [-1, 1]) P.box(4.6, 15, 6, s * (OC.gateHalf + 2.3), 7.5, Z, "#D6C39A");
    P.box(OC.gateHalf * 2 + 0.2, 8.2, 6, 0, 10.9, Z, "#D6C39A");
    P.arch(0, Z - 3.05, 0, OC.gateHalf, 6.8, 0.3, 0.55, "#C4AE84", 9);
    P.arch(0, Z + 3.05, 0, OC.gateHalf, 6.8, 0.3, 0.55, "#C4AE84", 9);
    for (let k = -6; k <= 6; k += 1.5) P.box(0.9, 1.1, 0.8, k, 15.55, Z - 3.2, "#D6C39A");
    for (const s of [-1, 1]) wallLine(s * (OC.gateHalf + 0.6), Z - 3, s * (OC.gateHalf + 0.6), Z + 3, 0.55, 1);
    // ── the Tower of David: the citadel beside the gate (+x), its slender tower — a silhouette, not a place ──
    P.box(20, 13, 22, 27, 6.5, Z + 4, "#CDB68B");
    P.box(9, 19, 9, 21, 9.5, Z - 5, "#C9B286");
    for (let k = -4; k <= 4; k += 1.6) P.box(0.9, 1.1, 0.7, 21 + k, 19.55, Z - 9.4, "#C9B286");
    P.cyl(1.5, 1.8, 14, 33, 20, Z + 9, "#D8C49C", 10); P.cyl(2.1, 2.1, 0.6, 33, 27.2, Z + 9, "#C4AE84", 10);
    P.cyl(1.2, 1.3, 4, 33, 29.5, Z + 9, "#D8C49C", 10); P.cone(1.3, 2.4, 33, 32.7, Z + 9, "#8A7A60", 10);
    P.box(24, 1.2, 3, 27, 0.6, Z - 8.5, "#7E8C5A");                       // (the old moat's green)
    wallLine(16.5, Z - 9.5, 16.5, Z + 16, 1.2, 1.4); wallLine(16.5, Z - 9.5, 38, Z - 9.5, 1.2, 1.4);
    // ── inside: the gate plaza (|x| < 14, Z + 3 … 288) ──
    const Z1 = 288, DS = 330, HU = 348;
    for (let z = Z + 4, i = 0; z < Z1; z += 6.5, i++) house(P, -18, z + 3, 8, 6, 7 + (i % 3), i);
    wallLine(-14, Z + 3, -14, Z1, 0.8); wallLine(14, Z + 3, 14, Z1, 0.8);
    // ── David St: a narrow lane (|x| < 2.6) under arches, shut shop doorways both sides, a stripe for every step ──
    for (const s of [-1, 1]) {
        P.box(11.4, 1, Z1 - Z - 3, s * 8.6, 0.5, (Z + 3 + Z1) / 2, shade(4));           // (the plaza's sides: low)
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
    // the lookout: a rail across the square's end, the steps down (|x| < 5 open)
    for (const s of [-1, 1]) { P.box(12, 1.1, 0.25, s * 11, 0.55, HU, "#BDA983"); wallLine(s * 5, HU, s * 17, HU, 0.4, 0.9, "rail"); }
    for (let k = 0; k < 4; k++) P.box(10, 0.05, 0.6, 0, 0.06, HU + 0.6 + k * 0.9, k % 2 ? "#D5C6A6" : "#C2B08A");
    for (const s of [-1, 1]) wallLine(s * 5.2, HU, s * 21.5, OC.plaza.z0, 0.6, 1.1);
    // ── the Kotel plaza (|x| < 21, z0 … z1) and the Wall ──
    const { z0, z1 } = OC.plaza, KX = OC.plaza.x;
    P.box(KX * 2, 0.02, z1 - z0 + 2, 0, 0.04, (z0 + z1) / 2, "#E8DEC8");
    for (const s of [-1, 1]) { house(P, s * (KX + 6), (z0 + z1) / 2, 12, z1 - z0 + 4, 11, s > 0 ? 6 : 7); wallLine(s * KX, z0, s * KX, z1 + 1, 0.8); }
    // the Wall: courses of great stones (the lowest the biggest), a little green in the joints, folded notes in the cracks
    const WZ = z1 + 1.6;
    for (let row = 0, y = 0; y < 19; row++) {
        const h = row < 7 ? 1.15 : 0.85;
        for (let x = -24 + (row % 2) * 1.3, i = 0; x < 24; i++) {
            const w = row < 7 ? 2.6 + ((i * 5 + row * 3) % 4) * 0.4 : 1.6 + ((i * 3 + row) % 3) * 0.4, ww = Math.min(w, 24 - x);
            P.box(ww - 0.06, h - 0.06, 2.4, x + ww / 2, y + h / 2, WZ, ["#D8CBAA", "#CFC09C", "#DDD1B3", "#C9B994", "#D3C5A3"][(i + row * 2) % 5]);
            if (row > 8 && (i * 7 + row) % 9 === 0) G.sphere(0.32, x + ww, y + h, WZ - 1.25, "#5E7F3E", { sy: 0.7, seg: 5 });
            if (row < 3 && (i * 5 + row) % 3 === 0) G.box(0.07, 0.05, 0.05, x + ww - 0.03, y + h - 0.02, WZ - 1.21, "#FFFFFF");
            x += ww;
        }
        y += h;
    }
    wallLine(-KX, z1, KX, z1, 0.6, 1);
    // the divider (men's section left, women's right) — a low screen, a few lamps; people praying at the Wall (still)
    P.box(0.12, 1.7, z1 - (z0 + 9), 3, 0.85, (z0 + 9 + z1) / 2, "#E9E3D6");
    wallLine(3, z0 + 9, 3, z1, 0.3, 0.8, "rail");
    for (const [x, z] of [[-14, z0 + 3], [14, z0 + 3], [-14, z0 + 15], [14, z0 + 15]]) { P.cyl(0.08, 0.1, 5, x, 2.5, z, "#3E3E3E", 5); G.box(0.5, 0.5, 0.5, x, 5.1, z, "#FFE7A8", { look: "glow" }); }
    for (let i = 0; i < 14; i++) {
        const men = i < 8, x = men ? -16 + i * 2.2 : 5 + (i - 8) * 2.4, z = z1 - 0.9 - ((i * 3) % 4) * 0.5;
        figure(G, x, z, men ? (i % 3 ? "#1C1C1C" : "#F2F2F2") : ["#1F5E8C", "#6D4C41", "#455A64", "#8D3B2E"][i % 4], men ? { hat: i % 2 === 0 } : { scarf: ["#E0E0E0", "#283593", "#5D4037"][i % 3] });
    }
    // ── the far landmarks: the windmill past the walls, the bridge of strings at the west end ──
    { const x = 150, z = 300;
        P.cyl(3, 4.2, 12, x, 6, z, "#E3D6BC", 10); P.cone(3.4, 3.2, x, 13.6, z, "#4E4A44", 10);
        for (let k = 0; k < 4; k++) P.box(0.7, 11, 0.2, x - 3.6, 12, z, "#5D4037", { rx: k * Math.PI / 4 + 0.3 }); }
    { const x = -30, z = -430;
        P.box(80, 1.2, 9, x + 10, 7, z, "#E9E9E9");
        P.box(2.2, 80, 2.2, x, 38, z, "#F5F5F5", { rz: -0.35 });
        for (let k = 0; k < 14; k++) { const t = 0.25 + k * 0.05, px = x - Math.sin(-0.35) * 80 * t, py = 78 * t, ex = x + 6 + k * 4.4, mx = (px + ex) / 2, my = (py + 7.6) / 2, L = Math.hypot(ex - px, py - 7.6);
            P.box(0.12, L, 0.12, mx, my, z, "#CFD8DC", { rz: Math.atan2(ex - px, py - 7.6) }); } }
    const meshes = [...P.build(group, mats()), ...G.build(group, mats())];
    return { meshes, tick, dispose };
}

// ── the quiet: in the plaza no ✋ (foot), a calmer camera (foot's F.hush), the music drops, one line of hers ──
function tick() {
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
let quietOn = false;
export function quietHook() { if (!quietOn && ctx.foot && ctx.foot.addQuiet) { quietOn = true; ctx.foot.addQuiet(p => atKotel(p.x, p.z)); } }
export const oldDebug = { OC, KS, atKotel };
