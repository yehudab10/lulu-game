// features/jerusalem/look.js — 🏛️ WHAT MAKES IT READ AS JERUSALEM (ci/jlm3 landing 2 — the owner, 2026-12-06: "the entire
// city could use more work"). The town engine draws the streets, the stone houses and the tram; this adds the city's
// own street furniture + the hills round it, CODE-BUILT and merged (geo.js: 2 draw calls for all of it):
//   YAFFO ST     Jerusalem stone underfoot in a pattern (slab joints, a darker band every 12 m, a basalt kerb line), the
//                tram's catenary (a pole between the tracks every 30 m, its arm, the contact + messenger wires over each
//                track), street trees in iron grates and stone planters of rosemary + bougainvillea between them
//   BEN YEHUDA   the strings of bulbs criss-crossing over the walking street (they glow at dusk + night)
//   THE SKYLINE  the city beyond the streets she walks: a sea of pale stone blocks with flat roofs + solar tanks out to
//                the hills, the Old City's houses + domes inside the walls, and the Judean hills all round — terraced,
//                olive groves, neighbourhoods stepping up them (its own mesh, casts no shadow: 1 more draw call)
// Nothing here is a ✋ or a pickup; the trees + planters + poles are solid (colliders). Notes: 3d/docs/next/ci-jlm3.md.
import { ctx } from "../../core/ctx.js";
import { Patches } from "../town/spill.js";
import { PL } from "../town/plan.js";
import { Parts, mats, facing, sift, thin } from "./geo.js";
import { solid } from "./index.js";

const SEEN = [-165, 175, -350, 440];      // (where she, or the lens behind her, can be)
export const LK = { stats: null, planters: [] };       // (planters: where Yaffo's stand, local [x, z] — the little snowmen of ilstreet/snow.js sit on them)
const LEAF = ["#5E7D3A", "#6B8A44", "#557236", "#73914C"];
const FLOWER = ["#C2185B", "#D81B60", "#AD1457", "#F06292", "#FFFFFF"];

export function buildLook(group) {
    const P = new Parts(), G = new Parts(), L = new Patches();
    const n = { paving: 0, poles: 0, wires: 0, trees: 0, planters: 0, lights: 0, hills: 0, homes: 0, blocks: 0, oldcity: 0 };
    const Y = PL.byName && PL.byName["Yaffo St"], RL = PL.def && PL.def.rail;
    LK.planters = []; if (Y && RL) yaffo(P, G, Y, RL, n);
    const B = PL.byName && PL.byName["Ben Yehuda St"];
    if (B) { benYehuda(P, G, B, n); L.strip(B.a0 + 4, B.c, B.a1 - 4, B.c, 7.5, { k: 0.6 }); }
    // (the far city in four quarters round the town's middle: what's behind the camera is culled — 4 draws, ~half the
    //  triangles drawn from anywhere in the streets)
    const FS = [0, 1, 2, 3].map(() => new Parts()), sec = (x, z) => FS[(x < 0 ? 0 : 1) + (z < 60 ? 0 : 2)];
    const F = { box: (...a) => sec(a[3], a[5]).box(...a), sphere: (...a) => sec(a[1], a[3]).sphere(...a), cyl: (...a) => sec(a[3], a[5]).cyl(...a) };
    beyond(F, n);
    // (the terraces behind the corner of Strauss + HaNevi'im: she walked round the last house and into them)
    for (const [x0, z0, x1, z1] of [[122, -121.6, 156, -121.6], [156, -121.6, 156, -152]]) { const m = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6); for (let i = 0; i <= m; i++) solid(x0 + (x1 - x0) * i / m, z0 + (z1 - z0) * i / m, 1.1, "wall"); }
    hills(F, n);
    LK.stats = { n, tris: Math.round(P.tris + G.tris), far: Math.round(FS.reduce((s, p) => s + p.tris, 0)) };
    for (const p of FS) for (const k in p.lists) p.lists[k] = p.lists[k].map(g => facing(g, SEEN)).filter(g => g.attributes.position.count);      // (the far side of a far house)
    const far = FS.flatMap(p => p.build(group, mats(), { cell: 260 }));
    for (const m of far) { m.castShadow = false; m.receiveShadow = false; m.name = "Jlm_beyond"; }
    // (the strings over Ben Yehuda: their own glow, brighter as it gets dark, and their light on the stones below)
    const glow = mats().glow.clone();
    const meshes = [...P.build(group, mats(), { cell: 60 }), ...G.build(group, Object.assign({}, mats(), { glow })), ...far];
    const spill = L.build(group);
    return { meshes, tick() { const nt = (ctx.atmos && +ctx.atmos.night) || 0; glow.emissiveIntensity = 0.35 + nt * 1.5; if (spill) spill.userData.night(nt); }, dispose() { glow.dispose(); if (spill) spill.material.dispose(); } };
}

/** Yaffo St (ns: local x across, z along). */
function yaffo(P, G, Y, RL, n) {
    const x0 = Y.c, curb = Y.outer, walk = Y.walk, TW = RL.trackway || { half: 4.4, cross: [] };
    const cross = (TW.cross || []).map(c => Array.isArray(c) ? c : [c, 10]);
    const atCross = (z, pad = 0) => cross.some(([cz, w]) => Math.abs(z - cz) < w + pad);
    const atStop = (z, pad = 16) => (RL.stations || []).some(s => Math.abs(z - s.z) < pad);
    const z0 = Y.a0 + 2, z1 = Math.min(Y.a1 - 2, (RL.z1 || 220) + 24);
    // ── the paving: pale slabs (joints every 2 m), a band of rosier stone every 12 m, the basalt kerb line ──
    for (const s of [-1, 1]) {
        const xa = x0 + s * (TW.half + 0.3), xb = x0 + s * (walk - 0.1), xm = (xa + xb) / 2, w = Math.abs(xb - xa);
        for (let z = z0; z < z1; z += 2) { P.box(w, 0.006, 0.05, xm, 0.047, z, "#B9AC93"); n.paving++; }
        for (let z = z0 + 6; z < z1; z += 12) { P.box(w, 0.008, 1.0, xm, 0.046, z, "#CDB89C"); n.paving++; }
        for (let z = z0; z < z1; z += 24) { const zb = Math.min(z1, z + 24); if (!atCross((z + zb) / 2, 2)) P.box(0.38, 0.01, zb - z, x0 + s * curb, 0.048, (z + zb) / 2, "#6F6B65"); }
        // (a slab line along the trackway's edge + the shop fronts' edge)
        P.box(0.05, 0.006, z1 - z0, x0 + s * (TW.half + 1.6), 0.047, (z0 + z1) / 2, "#B9AC93");
        P.box(0.05, 0.006, z1 - z0, x0 + s * (walk - 1.6), 0.047, (z0 + z1) / 2, "#B9AC93");
    }
    // the trackway: setts' joints across it (the basalt band reads as stone, not tarmac)
    for (let z = z0; z < z1; z += 1.4) if (!atStop(z, 15)) { P.box(TW.half * 2 - 0.3, 0.006, 0.04, x0, 0.044, z, "#77706A"); n.paving++; }
    // ── the catenary: a pole between the tracks, its arm out over both, the wires ──
    const tracks = (RL.tracks || [-2.7, 2.7]).map(t => x0 + t), wz0 = RL.z0 - 4, wz1 = RL.z1 + 6;
    const at = [];
    for (let z = RL.z0 + 6; z <= RL.z1 - 4; z += 22) if (!atStop(z, 16) && !atCross(z, 1)) at.push(z);
    for (const s of RL.stations || []) for (const dz of [-12.5, 12.5]) if (!atCross(s.z + dz, 1) && s.z + dz < RL.z1 + 4) at.push(s.z + dz);   // (on the island, past the shelter)
    for (const z of at) {
        P.cyl(0.3, 0.34, 0.35, x0, 0.18, z, "#8C857A", 8);
        thin(P.cyl(0.13, 0.17, 6.5, x0, 3.4, z, "#55605A", 8));
        P.box(Math.abs(tracks[1] - tracks[0]) + 1.0, 0.12, 0.12, x0, 6.35, z, "#55605A");
        for (const tx of tracks) { P.box(0.04, 0.12, 0.6, tx, 6.25, z, "#3B3F3C", { rx: 0.0 }); P.box(0.05, 0.75, 0.05, tx, 5.95, z, "#3B3F3C"); P.box(1.62, 0.06, 0.06, x0 + Math.sign(tx - x0) * 0.8, 5.92, z, "#55605A", { rz: Math.sign(tx - x0) * 0.52 }); }      // (the brace, from the pole up to its arm)
        P.cyl(0.18, 0.18, 0.12, x0, 6.65, z, "#3B3F3C", 8);
        solid(x0, z, 0.25, "pole");
        n.poles++;
    }
    for (const tx of tracks) {
        P.box(0.035, 0.035, wz1 - wz0, tx, 5.55, (wz0 + wz1) / 2, "#2B2B2B");          // (the contact wire)
        P.box(0.03, 0.03, wz1 - wz0, tx, 6.18, (wz0 + wz1) / 2, "#3A3A3A");            // (the messenger wire above it)
        for (let z = wz0 + 3; z < wz1; z += 6) P.box(0.015, 0.62, 0.015, tx, 5.86, z, "#3A3A3A");
        n.wires += 2;
    }
    // ── street trees in iron grates + stone planters between them, in the band between the trackway and the kerb ──
    const tx = TW.half + 2.0;
    for (const s of [-1, 1]) for (let z = z0 + 8 + (s > 0 ? 8 : 0), k = 0; z < z1 - 6; z += 16, k++) {
        if (atCross(z, 3)) continue;
        const x = x0 + s * tx;
        if (k % 2 === 0) {
            P.box(1.5, 0.02, 1.5, x, 0.055, z, "#3A3936");
            for (let g = -0.6; g <= 0.6; g += 0.3) P.box(0.04, 0.025, 1.5, x + g, 0.06, z, "#2A2A28");
            thin(P.cyl(0.11, 0.16, 3.6, x, 1.8, z, "#6B5A45", 6), P.cyl(0.06, 0.08, 1.2, x + 0.3, 3.6, z + 0.1, "#6B5A45", 5, { rz: -0.5 }));
            const c = LEAF[(k + (s > 0 ? 1 : 0)) % LEAF.length];
            thin(P.sphere(1.45, x, 4.75, z, c, { sy: 0.72, seg: 8 }),
                P.sphere(1.0, x + 0.7, 5.05, z + 0.4, LEAF[(k + 2) % LEAF.length], { sy: 0.7, seg: 7 }),
                P.sphere(0.95, x - 0.6, 5.15, z - 0.5, LEAF[(k + 3) % LEAF.length], { sy: 0.7, seg: 7 }));
            solid(x, z, 0.4, "trunk");      // (a "trunk", not a "tree": its leaves are high over her camera — foot/jump.js camClip pulls the lens in only for a "tree"'s crown)
            n.trees++;
        } else {
            P.box(1.7, 0.62, 1.7, x, 0.31, z, "#D6C3A0");
            P.box(1.85, 0.1, 1.85, x, 0.66, z, "#C4AE88");
            P.box(1.5, 0.05, 1.5, x, 0.69, z, "#5A4632");
            P.sphere(0.55, x - 0.3, 0.95, z - 0.25, "#6E8B5A", { sy: 0.8, seg: 6 }); P.sphere(0.5, x + 0.35, 0.92, z + 0.3, "#7C9A62", { sy: 0.8, seg: 6 });
            for (let f = 0; f < 6; f++) G.sphere(0.16, x - 0.55 + (f % 3) * 0.55, 1.18 + (f % 2) * 0.12, z - 0.4 + Math.floor(f / 3) * 0.8, FLOWER[(f + k) % FLOWER.length], { seg: 5 });
            solid(x, z, 0.78, "planter");     // (< 0.8: low — the camera passes over it)
            n.planters++; LK.planters.push([x, z]);
        }
    }
}

/** Ben Yehuda (ew: local x along it, z across): strings of bulbs criss-crossing over it, front to front. */
function benYehuda(P, G, B, n) {
    const zf = B.front - 0.1, a0 = B.a0 + 10, a1 = B.a1 - 6;
    for (let x = a0, k = 0; x < a1; x += 9, k++) {
        const xa = x, xb = x + 6;                        // (a string crosses on a slant: from one front to the other)
        const za = k % 2 ? -zf : zf, zb = -za, segs = 14;
        for (const [ax, az] of [[xa, za], [xb, zb]]) P.box(0.08, 0.08, 0.5, ax, 6.4, az - Math.sign(az) * 0.25, "#2E2E2E");
        let px = xa, pz = za, py = 6.4;
        for (let i = 1; i <= segs; i++) {
            const f = i / segs, x2 = xa + (xb - xa) * f, z2 = za + (zb - za) * f, y2 = 6.4 - Math.sin(f * Math.PI) * 0.9;
            const L = Math.hypot(x2 - px, y2 - py, z2 - pz);
            const g = P.box(0.02, 0.02, L, (px + x2) / 2, (py + y2) / 2, (pz + z2) / 2, "#2A2A2A", { ry: Math.atan2(x2 - px, z2 - pz), rx: -Math.asin((y2 - py) / L) });
            void g;
            G.sphere(0.075, x2, y2 - 0.1, z2, i % 4 === 0 ? "#FFD27F" : "#FFF1C4", { seg: 5, look: "glow" });
            n.lights++;
            px = x2; pz = z2; py = y2;
        }
    }
}

const STONE = ["#E6D8BB", "#DCCCAA", "#EFE5D1", "#E2D2B2", "#D8C6A2", "#EADFC8"];
const inBox = (x, z, b) => x > b[0] && x < b[1] && z > b[2] && z < b[3];
/** The city beyond the streets she walks (local metres): stone ground out to the hills, blocks of flats, the Old City. */
function beyond(F, n) {
    let seed = 97;
    const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // the ground out there: worn stone + dust, not grass (a ring round the town's own ground — streets.js: x ±150, z −295…485)
    const GY = 0.15, GC = "#CBBE9E";
    F.box(560, 0.1, 1600, -430, GY, 100, GC); F.box(560, 0.1, 1600, 430, GY, 100, GC);
    F.box(138, 0.1, 400, -81, GY, -495, GC); F.box(138, 0.1, 400, 81, GY, -495, GC); F.box(24, 0.02, 400, 0, 0.02, -495, GC);   // (low under the tram's way west)
    F.box(300, 0.1, 420, 0, GY, 695, GC);
    // blocks of flats on a loose grid (taller further out), never on the town, the tram's way west, the bridge, Mishkenot,
    // the Old City, or behind the Wall
    const OUT = [[-162, 172, -345, 262], [-112, 112, 262, 425], [-80, 60, -480, -330], [-40, 30, -700, -330], [98, 205, 255, 335], [-75, 75, 400, 560]];
    for (let x = -430; x < 430; x += 26) for (let z = -540; z < 660; z += 22) {
        const k = 1 + (R() < 0.45 ? 1 : 0);
        for (let i = 0; i < k; i++) {
            const bx = x + (R() - 0.5) * 12, bz = z + (R() - 0.5) * 10, w = 10 + R() * 9, d = 8 + R() * 6;
            if (OUT.some(b => inBox(bx, bz, [b[0] - w / 2, b[1] + w / 2, b[2] - d / 2, b[3] + d / 2]))) continue;
            const far = Math.min(1, Math.hypot(bx, bz - 40) / 420), h = 8 + R() * 6 + far * 10 * R();
            F.box(w, h, d, bx, h / 2, bz, STONE[(i + Math.round(bx * 3 + bz)) % STONE.length]);
            if (R() < 0.4) F.box(1.8, 0.9, 0.9, bx + (R() - 0.5) * w * 0.5, h + 0.45, bz + (R() - 0.5) * d * 0.5, "#F2F2EE");      // (a solar tank)
            // (ci/jlm3 landing 3 — "big blank beige boxes right beside the playable strip": the nearest ring, ≤ 90 m from the
            //  streets, gets a band of windows per floor + a parapet; the "green blocky stuff" was these blocks' own trees, low
            //  5-sided balls — now fewer, rounder, darker, and on the ground)
            const ex = Math.max(-162 - bx, 0, bx - 172), ez = Math.max(-345 - bz, 0, bz - 262);
            if (Math.hypot(ex, ez) < 90) {
                for (let y = 2.4; y < h - 1.2; y += 3) sift(F.box(w + 0.1, 0.95, d + 0.1, bx, y, bz, "#7A6E5C"), (p, i, ny) => Math.abs(ny) < 0.5);      // (a 5 cm lip: no top, no underside)
                F.box(w + 0.35, 0.45, d + 0.35, bx, h + 0.22, bz, "#EFE6D2");
                n.windows = (n.windows || 0) + 1;
            }
            if (R() < 0.1) F.sphere(2.1, bx + (R() - 0.5) * 6, 2.3, bz + (R() - 0.5) * 6, "#55693E", { sy: 1.05, seg: 8 });
            n.blocks++;
        }
    }
    // the Old City inside the walls: small houses, flat roofs + domes, a cypress here and there — not on its lanes, the
    // Jewish Quarter's square, the Kotel plaza, the citadel, nor behind the Wall
    const KEEP = [[-16, 16, 262, 349], [-34, 34, 327, 351], [-52, 52, 344, 425], [13, 43, 255, 296]];
    for (let x = -106; x < 107; x += 9) for (let z = 274; z < 398; z += 8.5) {
        const w = 6 + R() * 4, d = 5.5 + R() * 3, hx = x + (R() - 0.5) * 2, hz = z + (R() - 0.5) * 2;
        if (KEEP.some(b => inBox(hx, hz, [b[0] - w / 2, b[1] + w / 2, b[2] - d / 2, b[3] + d / 2]))) continue;
        const h = 5 + R() * 5;
        F.box(w, h, d, hx, h / 2, hz, STONE[Math.floor(R() * STONE.length)]);
        if (R() < 0.4) F.sphere(Math.min(w, d) * 0.3, hx + (R() - 0.5) * 2, h, hz, "#EFE6D2", { sy: 0.6, seg: 6 });
        else if (R() < 0.5) F.box(w * 0.5, 0.5, 0.12, hx, h * 0.6, hz - d / 2, "#6E6250");     // (a row of small windows on its lane side)
        else if (R() < 0.15) F.sphere(0.7, hx, h + 2.4, hz, "#2F4A2A", { sy: 3.2, seg: 5 });
        n.oldcity++;
    }
}

/** The Judean hills round the city: long low rises (terraces as darker rings), olive groves, stone neighbourhoods. */
function hills(P, n) {
    let seed = 41;
    const R = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const TONE = ["#B4A57C", "#A99C73", "#B9AC86", "#A3976E"];
    for (let k = 0; k < 18; k++) {
        const a = k * Math.PI / 9 + (R() - 0.5) * 0.15, west = Math.abs(a - Math.PI) < 0.6, r = 450 + R() * 70 + (west ? 150 : 0), h = 40 + R() * 36, w = 130 + R() * 60;
        const cx = Math.sin(a) * r, cz = 40 + Math.cos(a) * r * 1.2, cy = h - w * 0.4;
        const top = d => cy + 0.4 * Math.sqrt(Math.max(0, w * w - d * d));       // (the rise's height d m from its middle)
        P.sphere(w, cx, cy, cz, TONE[k % 4], { sy: 0.4, seg: 14 });
        n.hills++;
        // terraces: darker rings round the rise
        for (let t = 1; t <= 3; t++) { const d = w * (0.35 + t * 0.15), y = top(d); if (y > 2) P.cyl(d + 0.6, d + 0.6, 1.4, cx, y - 0.3, cz, "#958A63", 18, { open: true }); }
        // its face toward the city: an olive grove, or a stone neighbourhood stepping up it
        const fx = -Math.sin(a), fz = -Math.cos(a);
        for (let i = 0; i < 9; i++) {
            const d = w * (0.3 + R() * 0.55), side = (R() - 0.5) * w * 0.9, px = cx + fx * d + fz * side, pz = cz + fz * d - fx * side;
            const y = top(Math.hypot(px - cx, pz - cz));
            if (y < 1) continue;
            if (k % 3 === 0) P.sphere(3.2, px, y + 1.2, pz, "#6F7F4E", { sy: 0.7, seg: 5 });
            else { const hw = 8 + R() * 8, hh = 7 + R() * 9; P.box(hw, hh, 7 + R() * 5, px, y + hh / 2 - 2, pz, ["#E6D8BB", "#DCCCAA", "#EFE5D1"][i % 3], { ry: a }); n.homes++; }
        }
    }
}
