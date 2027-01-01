// features/coney/garden.js — 🌳 BEHIND THE BOOTHS (ci/polish-away): the two bare lots between Surf Ave and the boards, one each side of
// Stillwell. Picnic tables under strings of bulbs, plane trees in round planters she can sit round, a cotton candy cart and a pretzel
// cart (shut: painted, nobody sells here), a wind rose painted where the paths cross. All of it goes into the shore's own
// meshes (kit.js › Parts), so no draw of its own but the blocks; the season dresses it: umbrellas folded in the cold.
//   garden({ P, dressed, solid, addSeat, string, pole, w: winter?, low })
const TOP = "#8F6A47", LEG = "#4b5a60", UMB = [["#E53935", "#FFFFFF"], ["#1E88E5", "#FFFFFF"], ["#FDD835", "#E53935"], ["#43A047", "#FFFFFF"]];
/** The lots (local metres), the tables ([x, z, turn]) and the trees on them. Kept off the plots (layout.js) and the way down to the boards. */
export const LOTS = [
    { x0: -57, x1: -9, z0: 27, z1: 59, tables: [[-20, 35, 0.2], [-31, 48, -0.3], [-20, 47, 1.3], [-42, 35, 0.6], [-44, 48, 0.1], [-52, 41, 1.2]], trees: [[-13, 41], [-26, 53], [-38, 53], [-53, 31]], cart: [-13.5, 52, 1.2, "candy"], rose: [-31, 41] },
    { x0: 9, x1: 34, z0: 14, z1: 58, tables: [[17, 25, -0.2], [27, 27, 0.5], [16, 41, 1.1], [27, 43, 0.1]], trees: [[13, 33], [31, 35], [22, 50], [31, 18]], cart: [12.5, 48, -1.2, "pretzel"], rose: [22, 33.5] },
];
/** Trees alone, along the edges nothing else is planned for: behind the shops on Surf Ave, and between Surf Ave and the rides. */
const ROW = [[-66, 30], [-80, 30], [-94, 30], [-108, 30], [-122, 30], [42, 17], [54, 17], [66, 17], [78, 17], [226, 20], [226, 36], [226, 52]];
const rot = (x, z, a, dx, dz) => [x + dx * Math.cos(a) + dz * Math.sin(a), z - dx * Math.sin(a) + dz * Math.cos(a)];

function table(k, x, z, a, n) {
    const { P, w } = k, b = (sx, sy, sz, dx, y, dz, c) => { const [px, pz] = rot(x, z, a, dx, dz); P.box(sx, sy, sz, px, y, pz, c, { ry: a }); };
    for (const dz of [-0.24, 0, 0.24]) b(2.2, 0.05, 0.22, 0, 0.76, dz, TOP);
    for (const s of [-1, 1]) { b(2.2, 0.05, 0.3, 0, 0.46, s * 0.82, TOP); for (const dx of [-0.8, 0.8]) b(0.08, 0.74, 0.08, dx, 0.37, s * 0.3, LEG); b(0.09, 0.07, 1.8, s * 0.8, 0.4, 0, LEG); }
    // the umbrella: open in summer, a furled spindle in winter
    const [c0, c1] = UMB[n % UMB.length]; P.cyl(0.035, 0.035, 2.6, x, 1.3, z, "#ECEFF1", 5);
    if (w) P.cone(0.17, 1.5, x, 1.95, z, c0, 6); else { P.cone(1.55, 0.55, x, 2.5, z, c0, 8); P.cyl(1.55, 1.57, 0.12, x, 2.2, z, c1, 8, { open: true }); }
    // something on it, people at it
    b(0.3, 0.02, 0.22, 0.5, 0.8, 0.1, "#FFF3E0"); b(0.16, 0.05, 0.06, 0.5, 0.83, 0.1, "#D7873B"); b(0.09, 0.14, 0.09, -0.25, 0.86, -0.1, n % 2 ? "#E53935" : "#0277BD");
    const sits = w ? (n % 3 === 0 ? 2 : 0) : n % 4 === 3 ? 0 : 2 + (n % 2);
    for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1, dx = i < 2 ? -0.5 : 0.5, [px, pz] = rot(x, z, a, dx, side * 0.82), h = a + (side > 0 ? Math.PI : 0);
        if (i < sits) k.dressed(P, px, pz, h, { sit: true, seed: n * 5 + i * 3 + 1 }); else k.addSeat(px, pz, h, { label: "Sit at the picnic table" });
    }
    for (const dx of [-0.75, 0, 0.75]) { const [px, pz] = rot(x, z, a, dx, 0); k.solid(px, pz, 0.62, "table"); }
}
function tree(k, x, z, n) {
    const { P, w } = k;
    P.cyl(1.25, 1.35, 0.46, x, 0.23, z, "#B7AC98", 10); P.cyl(1.4, 1.4, 0.07, x, 0.46, z, TOP, 10); P.cyl(0.95, 0.95, 0.04, x, 0.5, z, "#5a4634", 10);
    P.cyl(0.16, 0.24, 3.2, x, 1.9, z, "#8f8a78", 7);
    if (w) for (let i = 0; i < 5; i++) { const a = i * 1.257 + n, r = 0.75; P.cyl(0.03, 0.08, 1.9, x + Math.cos(a) * r * 0.6, 4.0, z + Math.sin(a) * r * 0.6, "#8f8a78", 4, { rz: -Math.cos(a) * 0.55, rx: Math.sin(a) * 0.55 }); }
    else { P.sphere(1.75, x, 4.4, z, n % 2 ? "#6b9a45" : "#5d8c3e", { sy: 0.8, seg: 8 }); P.sphere(1.2, x + 0.9, 5.0, z + 0.4, "#77a850", { sy: 0.8 }); P.sphere(1.1, x - 0.8, 4.9, z - 0.6, "#649344", { sy: 0.85 }); }
    for (const a of [n * 1.3, n * 1.3 + 2.4]) k.addSeat(x + Math.sin(a) * 1.2, z + Math.cos(a) * 1.2, a, { label: "Sit under the tree" });
    k.solid(x, z, 1.15, "planter");
}
function cart(k, x, z, a, what) {
    const { P } = k, b = (sx, sy, sz, dx, y, dz, c, o) => { const [px, pz] = rot(x, z, a, dx, dz); P.box(sx, sy, sz, px, y, pz, c, Object.assign({ ry: a }, o)); }, candy = what === "candy", main = candy ? "#EC87B5" : "#C98A3A";
    b(1.8, 0.75, 0.95, 0, 0.85, 0, main); b(1.9, 0.06, 1.05, 0, 1.25, 0, "#FFFFFF"); b(1.9, 0.1, 1.05, 0, 0.45, 0, "#FFFFFF");
    for (const s of [-1, 1]) { for (const f of [-0.5, 0.5]) { const [px, pz] = rot(x, z, a, s * 0.62, f); P.cyl(0.34, 0.34, 0.07, px, 0.36, pz, "#37474F", 12, { rx: Math.PI / 2, ry: a }); } b(0.03, 0.62, 0.03, s * 0.7, 1.57, 0.2, "#B0BEC5"); for (const q of [-0.45, 0.45]) b(0.05, 1.3, 0.05, s * 0.85, 1.9, q, "#ECEFF1"); }
    for (let i = 0; i < 6; i++) b(0.35, 0.06, 1.35, -0.875 + i * 0.35, 2.58, 0, i % 2 ? "#FFFFFF" : main);
    if (candy) for (let i = 0; i < 4; i++) { const [px, pz] = rot(x, z, a, -0.6 + i * 0.4, 0.2); P.cyl(0.015, 0.015, 0.4, px, 1.45, pz, "#FFFFFF", 4); P.sphere(0.19, px, 1.78, pz, ["#F8BBD9", "#B3E5FC"][i % 2], { sy: 1.2, seg: 7 }); }
    else for (let i = 0; i < 5; i++) { const [px, pz] = rot(x, z, a, -0.6 + i * 0.3, 0.2); P.cyl(0.11, 0.11, 0.04, px, 1.72, pz, "#9a5b22", 8, { rx: Math.PI / 2, ry: a }); }
    b(1.4, 0.03, 0.03, 0, 1.86, 0.2, "#B0BEC5"); for (const s of [-0.45, 0.45]) { const [px, pz] = rot(x, z, a, s, 0); k.solid(px, pz, 0.62, "cart"); }
}
/** A wind rose, eight painted points: the ground stops being one bare sheet. */
function rose(k, x, z, r) {
    const { P } = k, C = ["#C2473B", "#FFF6E2"], y = 0.07;
    P.cyl(r + 0.5, r + 0.5, 0.012, x, y, z, "#3F7391", 28, { look: "flat" }); P.cyl(r + 0.15, r + 0.15, 0.012, x, y + 0.012, z, "#C9B58F", 28, { look: "flat" });
    for (let i = 0; i < 8; i++) for (const s of [0, 1]) P.tri3(x, y + 0.028, z, i * Math.PI / 4, i % 2 ? r * 0.62 : r * 0.98, s, C[s]);
}

export function* garden(k) {          // (a yield every few ms of work: index.js › pieces)
    let n = 0;
    // (a painted point of the rose: half a kite, flat on the ground)
    k.P.tri3 = (x, y, z, a, r, s, hex) => { const g = k.triangle([x, y, z], [x + Math.sin(a) * r, y, z + Math.cos(a) * r], [x + Math.sin(a + (s ? 0.39 : -0.39)) * r * 0.32, y, z + Math.cos(a + (s ? 0.39 : -0.39)) * r * 0.32]); k.P.add(g, hex, "flat"); };
    for (const L of LOTS) {
        rose(k, ...L.rose, 4.6);
        for (const [x, z, a] of L.tables) { table(k, x, z, a, n++); yield; }
        L.trees.forEach(([x, z], i) => tree(k, x, z, i + n)); cart(k, ...L.cart); yield;
        // bulbs from pole to pole over the tables: a square of them, and one across
        const xa = L.x0 + 4, xb = L.x1 - 2, za = L.z0 + 5, zb = L.z1 - 8, xm = (xa + xb) / 2, m = k.low ? 6 : 10, C = [[xa, za], [xm, za - 1], [xb, za], [xb, zb], [xm, zb + 1], [xa, zb]];
        C.forEach(([x, z], i) => { k.pole(x, z, 4.6, i % 2 ? "#F9A825" : "#C62828"); const [x2, z2] = C[(i + 1) % 6]; k.string(x, 4.5, z, x2, 4.5, z2, 0.8, m); }); k.string(C[1][0], 4.5, C[1][1], C[4][0], 4.5, C[4][1], 1.1, m + 2); yield;
        // the light under them after dark
        if (k.light) { k.light.disc((xa + xb) / 2, (za + zb) / 2, (xb - xa) * 0.62, { k: 0.6 }); for (const [x, z] of C) k.light.disc(x, z, 4.5, { k: 0.4, seg: 10 }); }
    }
    if (!k.low) ROW.forEach(([x, z], i) => tree(k, x, z, 40 + i)); else ROW.filter((_, i) => i % 2 === 0).forEach(([x, z], i) => tree(k, x, z, 40 + i));
}
