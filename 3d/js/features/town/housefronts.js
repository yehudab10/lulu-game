// features/town — 🏡 HOUSE FRONTS THAT DIFFER (ci/housetypes; the owner 2026-12-04: "every house seems to be the same
// pretty much"). The four house models people live in (town_mw_house, town_mw_rowhouse, town_duplex, town_townhouses)
// used to differ only by their wall + roof colour. Now each one — each DOOR of a row / a duplex — gets its own front from
// a seeded roll on its position (pure: the same street for every player, every run):
//   · the trim, the front door and the cornice in their own colours (tints on the model's own materials — no geometry)
//   · shutters, window boxes with flowers, an awning over the door, planters / a bench / a bike / trash cans by it,
//     porch chairs + hanging baskets on a Midwood porch, a balcony's plants on a townhouse — a few boxes each
// Everything is a few coloured primitives added to the town's OWN merge (build.js addColored → the cluster's one mesh),
// so it adds vertices, never a draw call; nothing stands on a walk to a door, on a driveway, or in front of a ✋ spot,
// and nothing has a collider (it all hugs the facade / sits on a porch or a stoop).
// Every number: model-local metres in three.js (x = the model's +X, z = out the front, y up), read off the Blender
// builders (assets_town.py build_duplex / build_townhouses, assets_midwood.py build_house / build_rowhouse).
import * as THREE from "three";

const TRIM = ["#FFFFFF", "#F5F0E1", "#2E3B32", "#1F2A44", "#5B2C2C", "#ECE3CF", "#3B3B3B"];
const DOOR = ["#7B1F1F", "#1F3A5F", "#2E5E3A", "#5D4037", "#F5F5F5", "#212121", "#B8860B", "#6A1B4D", "#00695C"];
const SHUTTER = ["#2E5E3A", "#1F3A5F", "#3B3B3B", "#7B1F1F", "#FFFFFF", "#5D4037", "#6B8E9E"];
const AWNING = ["#2E5E3A", "#1F3A5F", "#7B1F1F", "#C9A227", "#3B3B3B", "#00695C"];
const FLOWERS = ["#E53935", "#F06292", "#FFEB3B", "#AB47BC", "#FFFFFF", "#FF7043"];
const POT = ["#B5654F", "#ECEFF1", "#37474F", "#8D6E63"];

function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rngOf(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
const pk = (a, R) => a[Math.floor(R() * a.length)];

/** The facade's doors (x, the door's front z, the threshold height) + windows ({ x, y (sill), z (wall face), w, up }). */
const MODELS = {
    town_mw_house: { doors: [{ x: -2.15, z: 7.55, y: 0.7 }], face: 7.5,
        win: [{ x: -4.65, y: 3.95, w: 1.1, up: true }, { x: -2.15, y: 3.95, w: 1.1, up: true }, { x: 0.45, y: 3.95, w: 1.1, up: true }, { x: -4.65, y: 1.2, w: 1.2 }, { x: 0.45, y: 1.2, w: 1.2 }],
        porch: { x0: -5.0, x1: 0.7, z: 8.35, y: 0.7, roof: 3.29 } },
    town_mw_rowhouse: { doors: [-3.6, 1.6, 6.8].map(x => ({ x, z: 5.55, y: 0.95, unit: x - 1.6 })), face: 5.55,
        bay: { dx: -0.8, z: 6.47, sill: [1.2, 4.1], w: 2.2 } },
    town_duplex: { doors: [{ x: -2.8, z: 5.04, y: 0.35 }, { x: 2.8, z: 5.04, y: 0.35 }], face: 5.04,
        win: [{ x: -4.4, y: 1.1, w: 1.0 }, { x: -1.2, y: 1.1, w: 1.0 }, { x: 1.2, y: 1.1, w: 1.0 }, { x: 4.4, y: 1.1, w: 1.0 },
            { x: -4.2, y: 3.85, w: 1.2, up: true }, { x: -1.4, y: 3.85, w: 1.2, up: true }, { x: 1.4, y: 3.85, w: 1.2, up: true }, { x: 4.2, y: 3.85, w: 1.2, up: true }] },
    town_townhouses: { doors: [-3.9, 1.6, 7.1].map(x => ({ x, z: 5.74, y: 0, unit: x - 1.6 })), face: 5.54,
        balcony: { z: 6.0, y: 3.72 } },
};
export const FRONT_KEYS = Object.keys(MODELS);
/** 🏡 The ground in front (ci/polish-home): every front door has a walk to the sidewalk and every garage its driveway — [x, width, from z, a color
 *  (null = the sidewalk's own concrete)], on every device: two triangles each, in the sidewalks' own mesh. */
const GROUND = {
    town_mw_house: [[-2.15, 1.5, 9.9, null]],
    town_mw_rowhouse: [-3.6, 1.6, 6.8].map(x => [x, 1.35, 7.25, null]),
    town_duplex: [-2.8, 2.8].map(x => [x, 1.5, 6.55, null]),
    town_townhouses: [-5.5, 0, 5.5].flatMap(u => [[u + 1.6, 1.05, 5.5, null], [u - 1.1, 2.9, 5.5, "#9c978f"]]),
};
export const frontGround = key => GROUND[key] || [];

/**
 * The extra tints for one house (merged with build.js's Walls / Roof): → { Trim?, Door?, DarkTrim?, Stone?, Hedge?, Deck? }.
 * (Its own rng: build.js's shared R sequence — trees, dark windows — is untouched.)
 */
export function frontTints(key, x, z) {
    const R = rngOf(hash(`${key}:${Math.round(x)}:${Math.round(z)}:tint`));
    const t = { Door: pk(DOOR, R) };
    if (key === "town_mw_rowhouse") t.DarkTrim = pk(["#2B2B2B", "#3E2723", "#1F2A44", "#2E3B32", "#5B2C2C"], R);
    else t.Trim = pk(TRIM, R);
    if (key === "town_townhouses") t.DarkTrim = pk(["#2B2B2B", "#3E2723", "#37474F"], R);
    if (key === "town_mw_house" && R() < 0.5) t.Hedge = pk(["#4E7D3A", "#3F6B2F", "#5E8C45", "#6B7F3A"], R);
    if (key === "town_duplex") t.Deck = pk(["#A1887F", "#8D6E63", "#BCAAA4", "#78909C"], R);
    return t;
}

/**
 * Dress one house's front. add(geometry, hex) puts a primitive (model-local metres) into the town merge; the caller
 * transforms it. Returns the number of pieces added.
 */
export function dressFront(key, x, z, add) {
    const Mo = MODELS[key];
    if (!Mo) return 0;
    let n = 0;
    const box = (w, h, d, hex, px, py, pz, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(px, py, pz); add(g, hex); n++; };
    const cyl = (r0, r1, h, hex, px, py, pz) => { const g = new THREE.CylinderGeometry(r0, r1, h, 6); g.translate(px, py, pz); add(g, hex); n++; };
    const ball = (r, hex, px, py, pz) => { const g = new THREE.IcosahedronGeometry(r, 0); g.translate(px, py, pz); add(g, hex); n++; };
    const flowerBox = (wx, wy, wz, w, R) => {
        box(w + 0.1, 0.2, 0.24, pk(["#5D4037", "#FFFFFF", "#2E5E3A", "#37474F"], R), wx, wy - 0.12, wz + 0.14);
        box(w, 0.1, 0.2, "#4E7D3A", wx, wy + 0.02, wz + 0.14);
        const c = pk(FLOWERS, R), c2 = pk(FLOWERS, R);
        // (two strips of blooms, not a ball per flower: a street of window boxes stays inside the town's triangle budget)
        box(w * 0.45, 0.1, 0.12, c, wx - w * 0.24, wy + 0.1, wz + 0.16); box(w * 0.45, 0.12, 0.12, c2, wx + w * 0.24, wy + 0.11, wz + 0.13);
    };
    const shutters = (wx, wy, wz, w, h, hex) => { for (const s of [-1, 1]) box(0.34, h, 0.05, hex, wx + s * (w / 2 + 0.2), wy + h / 2, wz + 0.04); };
    const planter = (px, py, pz, R) => { const c = pk(POT, R); cyl(0.2, 0.15, 0.4, c, px, py + 0.2, pz); ball(0.24, pk(["#3F6B2F", "#4E7D3A", "#2E5E3A"], R), px, py + 0.55, pz); R(); };
    const awning = (dx, top, z0, w, hex) => { box(w, 0.06, 0.85, hex, dx, top, z0 + 0.38, 0.32); box(w, 0.16, 0.02, hex, dx, top - 0.2, z0 + 0.78); };
    const cans = (px, pz) => { for (const s of [0, 0.5]) { cyl(0.22, 0.2, 0.85, s ? "#1E88E5" : "#424242", px + s, 0.43, pz); } };
    // green along the wall (a clipped hedge, or a bed of mulch with flowers), and what the children left on the grass: Lakewood's front lawns were bare
    const hedge = (x0, x1, pz, R) => { const v = R(), w = x1 - x0, cx = (x0 + x1) / 2; if (v < 0.45) { const h = 0.45 + R() * 0.25; box(w, h, 0.5, pk(["#3F6B2F", "#4E7D3A", "#2E5E3A", "#5E8C45"], R), cx, h / 2, pz); }
        else if (v < 0.85) { box(w, 0.1, 0.62, "#6D4C3B", cx, 0.05, pz); const c = pk(FLOWERS, R), c2 = pk(FLOWERS, R); for (let i = 0, k = Math.max(2, Math.round(w / 0.55)); i < k; i++) ball(0.13 + R() * 0.08, i % 3 === 1 ? "#4E7D3A" : i % 2 ? c : c2, x0 + (i + 0.5) * w / k, 0.19, pz + (R() - 0.5) * 0.24); } };
    const TOYS = [
        (px, pz, R) => { box(0.62, 0.3, 0.95, "#E53935", px, 0.33, pz); box(0.6, 0.07, 0.7, "#FDD835", px, 1.0, pz - 0.06); for (const s of [-0.26, 0.26]) for (const q of [-0.34, 0.24]) box(0.05, 0.5, 0.05, "#FDD835", px + s, 0.72, pz + q); for (const s of [-0.3, 0.3]) for (const q of [-0.3, 0.32]) box(0.1, 0.24, 0.24, "#212121", px + s, 0.13, pz + q); },      // the little red car with the yellow roof
        (px, pz, R) => { const c = pk(["#1E88E5", "#43A047", "#FB8C00"], R); box(0.5, 0.08, 1.5, "#FDD835", px, 0.5, pz + 0.35, 0.62); box(0.5, 0.9, 0.5, c, px, 0.45, pz - 0.5); box(0.6, 0.35, 0.06, c, px, 1.1, pz - 0.74); },      // a slide
        (px, pz, R) => { const c = pk(["#E53935", "#1E88E5", "#D81B60"], R); box(0.42, 0.22, 0.75, c, px, 0.34, pz); for (const s of [-0.2, 0.2]) for (const q of [-0.25, 0.25]) box(0.06, 0.2, 0.2, "#212121", px + s, 0.1, pz + q); box(0.04, 0.04, 0.6, "#424242", px, 0.42, pz + 0.62, 0.5); },      // a wagon
        (px, pz, R) => { ball(0.19, pk(["#E53935", "#FDD835", "#1E88E5"], R), px - 0.5, 0.19, pz + 0.2); box(0.06, 0.06, 0.95, pk(["#D81B60", "#43A047"], R), px + 0.2, 0.09, pz); box(0.42, 0.05, 0.05, "#424242", px + 0.2, 0.12, pz + 0.46); cyl(0.14, 0.1, 0.24, "#FB8C00", px - 0.1, 0.12, pz - 0.4); },      // a ball, a scooter in the grass, a pail
        (px, pz, R) => { const c = pk(["#37474F", "#5D4037", "#1F3A5F"], R); box(0.85, 0.42, 0.62, c, px, 0.72, pz); box(0.85, 0.34, 0.3, c, px, 1.05, pz - 0.2); box(0.8, 0.05, 0.05, "#9E9E9E", px, 1.1, pz + 0.55); for (const s of [-0.38, 0.38]) { box(0.05, 0.5, 0.05, "#9E9E9E", px + s, 0.36, pz + 0.2, 0.5); for (const q of [-0.25, 0.3]) box(0.06, 0.24, 0.24, "#212121", px + s, 0.12, pz + q); } },      // the double stroller
    ];
    const toy = (px, pz, R) => TOYS[Math.floor(R() * TOYS.length)](px, pz, R);
    const mailbox = (px, pz, R) => { box(0.1, 1.05, 0.1, "#8D6E63", px, 0.52, pz); box(0.22, 0.24, 0.44, pk(["#37474F", "#ECEFF1", "#1F3A5F", "#5B2C2C"], R), px, 1.16, pz); box(0.03, 0.18, 0.08, "#E53935", px + 0.12, 1.3, pz - 0.1); };
    // (the garage's hoop: a round rim under its board, 0.36 m out; `add.hoop` tells the town where it hangs — features/ball plays on it)
    const hoop = (px, py, pz) => { box(1.1, 0.75, 0.05, "#FFFFFF", px, py, pz + 0.05); box(0.45, 0.32, 0.02, "#E53935", px, py - 0.08, pz + 0.085); box(0.1, 0.05, 0.12, "#FB8C00", px, py - 0.27, pz + 0.1); { const g = new THREE.TorusGeometry(0.23, 0.02, 4, 12); g.rotateX(Math.PI / 2); g.translate(px, py - 0.27, pz + 0.37); add(g, "#FB8C00"); n++; } if (add.hoop) add.hoop(px, py - 0.27, pz + 0.37); };
    // the whole house's roll (shutters on the windows, window boxes) + each door's own
    const H = rngOf(hash(`${key}:${Math.round(x)}:${Math.round(z)}:front`));
    if (key === "town_mw_house") {
        const sh = H() < 0.55 ? pk(SHUTTER, H) : null, wb = H() < 0.5;
        for (const w of Mo.win) {
            if (sh && w.up) shutters(w.x, w.y, Mo.face, w.w, 1.3, sh);
            if (wb && w.up) flowerBox(w.x, w.y, Mo.face, w.w, H);
        }
        const P = Mo.porch, d = Mo.doors[0], v = H();
        // the porch: two rocking chairs · a bench + a planter · a swing seat · planters at the steps
        const chair = (px, c) => { box(0.55, 0.06, 0.5, c, px, P.y + 0.45, P.z); box(0.55, 0.6, 0.06, c, px, P.y + 0.78, P.z - 0.25); for (const s of [-0.24, 0.24]) box(0.05, 0.45, 0.45, c, px + s, P.y + 0.22, P.z); };
        if (v < 0.3) { const c = pk(["#FFFFFF", "#2E5E3A", "#5D4037"], H); chair(P.x0 + 0.6, c); chair(P.x0 + 1.4, c); }
        else if (v < 0.55) { box(1.4, 0.08, 0.45, "#8D6E63", P.x1 - 1.0, P.y + 0.45, P.z - 0.2); box(1.4, 0.45, 0.06, "#8D6E63", P.x1 - 1.0, P.y + 0.72, P.z - 0.42); for (const s of [-0.6, 0.6]) box(0.06, 0.42, 0.4, "#5D4037", P.x1 - 1.0 + s, P.y + 0.21, P.z - 0.2); planter(P.x0 + 0.5, P.y, P.z, H); }
        else if (v < 0.75) { box(1.3, 0.08, 0.5, "#FFFFFF", P.x0 + 1.1, P.y + 0.55, P.z); box(1.3, 0.5, 0.05, "#FFFFFF", P.x0 + 1.1, P.y + 0.82, P.z - 0.24); for (const s of [-0.6, 0.6]) box(0.02, P.roof - P.y - 0.6, 0.02, "#9E9E9E", P.x0 + 1.1 + s, (P.roof + P.y + 0.6) / 2, P.z); }
        else { planter(d.x - 1.1, P.y, P.z + 0.6, H); planter(d.x + 1.1, P.y, P.z + 0.6, H); }
        if (H() < 0.45) for (const px of [P.x0 + 0.2, P.x1 - 0.2]) { box(0.02, 0.35, 0.02, "#424242", px, P.roof - 0.2, P.z + 0.7); cyl(0.2, 0.12, 0.2, "#5D4037", px, P.roof - 0.47, P.z + 0.7); ball(0.22, pk(FLOWERS, H), px, P.roof - 0.37, P.z + 0.7); }
        if (H() < 0.25) { const c = pk(["#E53935", "#1E88E5", "#FDD835"], H); box(0.05, 0.5, 1.4, c, P.x1 - 0.2, P.y + 0.45, P.z - 0.1); }        // a kid's bike on the porch
        return n;
    }
    for (const d of Mo.doors) {
        const R = rngOf(hash(`${key}:${Math.round(x)}:${Math.round(z)}:${d.x}`));
        const v = R();
        if (key === "town_mw_rowhouse") {
            const b = Mo.bay, bx = d.unit + b.dx;
            if (R() < 0.6) flowerBox(bx, b.sill[1] + 0.12, b.z - 0.04, b.w, R);
            if (R() < 0.4) flowerBox(bx, b.sill[0] + 0.12, b.z - 0.04, b.w, R);
            if (v < 0.35) awning(d.x, 3.5, d.z, 1.5, pk(AWNING, R));
            if (R() < 0.45) cans(d.x - 2.6, d.z + 1.2);                     // (beside the bay, off the stoop's walk)
            else if (R() < 0.5) planter(d.x - 1.95, 0, d.z + 1.35, R);
        } else if (key === "town_duplex") {
            if (v < 0.5) { planter(d.x - 1.4, 0, d.z + 0.55, R); if (R() < 0.6) planter(d.x + 1.4, 0, d.z + 0.55, R); }
            else if (v < 0.7) { box(1.2, 0.06, 0.4, "#8D6E63", d.x + (d.x < 0 ? -1.85 : 1.85), 0.42, d.z + 0.35); for (const s of [-0.5, 0.5]) box(0.06, 0.42, 0.36, "#5D4037", d.x + (d.x < 0 ? -1.85 : 1.85) + s, 0.21, d.z + 0.35); }
            else if (v < 0.85) cans(d.x + (d.x < 0 ? -2.3 : 1.8), d.z + 0.5);
            const Y = rngOf(hash(`${key}:${Math.round(x)}:${Math.round(z)}:${d.x}:yard`)), s = Math.sign(d.x);      // (a roll of its own: nothing that was there moves)
            hedge(s < 0 ? -5.3 : 4.2, s < 0 ? -4.2 : 5.3, 5.4, Y); if (s > 0) hedge(-1.5, 1.5, 5.4, Y);
            // (close to the house: the family stands from 7.1 m on, homes/crowd.js › addPorch)
            if (Y() < 0.62) toy(s * (4.9 - Y() * 0.4), 6.45 + Y() * 0.2, Y); if (s > 0 && Y() < 0.3) toy(0.3 - Y() * 0.6, 6.5, Y);
            if (Y() < 0.8) mailbox(d.x - s * 1.05, 8.75, Y);
            // this half's own windows: shutters + window boxes (the half nearest this door)
            const sh = R() < 0.5 ? pk(SHUTTER, R) : null, wb = R() < 0.5;
            for (const w of Mo.win) if (Math.sign(w.x) === Math.sign(d.x)) {
                if (sh && w.up) shutters(w.x, w.y, Mo.face, w.w, 1.2, sh);
                if (wb && !w.up) flowerBox(w.x, w.y, Mo.face, w.w, R);
            }
        } else if (key === "town_townhouses") {
            const B = Mo.balcony;
            if (v < 0.6) { planter(d.unit - 0.7, B.y, B.z, R); if (R() < 0.5) planter(d.unit + 0.6, B.y, B.z, R); }
            if (R() < 0.5) planter(d.x - 0.55, 0, d.z + 0.35, R);
            if (R() < 0.3) { box(0.9, 0.7, 0.03, pk(AWNING, R), d.unit, B.y + 0.6, B.z + 0.47); }        // a flag / a towel over the balcony rail
            const Y = rngOf(hash(`${key}:${Math.round(x)}:${Math.round(z)}:${d.x}:yard`)), sx = d.unit + 0.7;      // (between the driveway and the walk: 0.7 m of grass)
            { const g = pk(["#3F6B2F", "#4E7D3A", "#2E5E3A"], Y); box(0.5, 0.55, 0.5, g, sx - 0.05, 0.27, 5.98); ball(0.3, g, sx - 0.05, 0.62, 5.98); } if (Y() < 0.7) mailbox(sx, 8.6, Y);
            if (Y() < 0.4) hoop(d.unit - 1.1, 3.05, 5.72); if (Y() < 0.35) cans(d.unit - 2.6 + 0.02, 6.1);
        }
    }
    return n;
}
