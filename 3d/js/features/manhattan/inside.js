// features/manhattan/inside.js — what features/manhattan itself puts into Manhattan when it's built (the town engine draws
// the streets, the towers and the empty lots): the two tubes (tube.js, the same model as at the lap's mouths), a site
// hoarding round every lot nobody has claimed yet, Kugel Green's paving, the fence + board round the Times Square block,
// Dead Battery Park's sign. Everything goes in ctx.manhattan.root() (town-local metres) and leaves with the town.
import { readBoth } from "../../core/twoway.js";
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { signTexture } from "../../world.js";
import { seeThrough } from "../../core/seethrough.js";
import { GRID, LOTS } from "./data.js";
import { buildTube } from "./tube.js";
import * as L from "../town/towns/manhattan-lines.js";
import DEF from "../town/towns/manhattan.js";
import { SWITCH as TSQ } from "../timessq/data.js";

const TA = GRID.tunnels.a, TB = GRID.tunnels.b;
/** The tubes' paths in town-local metres: t from the portal INTO the tube, r to the right of that way in. */
export const PATHS = {
    // a: in from the park heading south (h = π: right = +x)
    a: { len: TA.portal - TA.from, P: (t, r, o) => { o.x = TA.c + r; o.z = TA.portal - t; return o; }, h: Math.PI },
    // b: in from West St heading west (h = −π/2: right = −z)
    b: { len: TB.portal - TB.from, P: (t, r, o) => { o.x = TB.portal - t; o.z = TB.c - r; return o; }, h: -Math.PI / 2 },
};

/** A vertex-coloured box list → one mesh. */
function boxes(list) {
    const geos = [];
    for (const [x, y, z, w, h, d, color, ry] of list) {
        const g = new THREE.BoxGeometry(w, h, d);
        if (ry) g.rotateY(ry);
        g.translate(x, y, z);
        const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
        g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        geos.push(g.toNonIndexed());
    }
    let total = 0; for (const g of geos) total += g.attributes.position.count;
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3);
    let o = 0;
    for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); col.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); out.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return out;
}
/** A board facing `ry` (a sign texture on a plane, both faces). */
function board(lines, x, y, z, w, h, ry, bg = "#1B5E20", fg = "#FFFFFF") {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), readBoth(seeThrough(new THREE.MeshBasicMaterial({ map: signTexture(lines, bg, fg, 1024, Math.round(1024 * h / w)), side: THREE.DoubleSide }), { all: true })));      // (it stands on the sidewalk: cut away while it is between the lens and her)
    m.position.set(x, y, z); m.rotation.y = ry; m.name = "MhBoard";
    return m;
}

/** Build into `root` (town-local; it may be off the scene — built ahead with the town). → { collide(), dispose() }. */
export function buildInside(root, claimed) {
    const own = [], cols = [];
    const add = (obj) => { root.add(obj); own.push(obj); return obj; };
    for (const id of ["a", "b"]) {
        const P = PATHS[id];
        const T = buildTube({ len: P.len, P: P.P, style: id, berm: true, sign: id === "a" ? L.SIGNS.tunnelA : L.SIGNS.tunnelB, name: "MhTube" + id.toUpperCase() });
        add(T.group); own.push(T);
        cols.push(...T.colliders);
        // (the grass bank over it, as far as the water and a bit: she walked into it from the side and stood inside the hill)
        const wall = (t, r, q) => { const a = P.P(t, r, {}); cols.push([a.x, a.z, q]); };
        for (const side of [-1, 1]) { for (let t = 0; t <= 78; t += 2.8) wall(t, side * 21.5, 2); for (let r = 11.5; r < 21; r += 2.8) wall(1.8, side * r, 1.8); }
        // the boards inside: the limit, every 300 m, over the way out
        for (let t = 120; t < P.len - 200; t += 300) for (const [dt, ry] of [[0, P.h + Math.PI], [24, P.h]]) { const a = P.P(t + dt, 0, {}); add(board(L.SIGNS.tubeLimit, a.x, 5.6, a.z, 6, 0.9, ry, "#FFFFFF", "#111111")); }
    }
    const B = [];
    // the site hoardings round the lots nobody has claimed yet (plywood, a COMING SOON board on the street side) — one
    // group + wall list a lot: a lot claimed later (ci/wallst claims on manhattan:built, after this is built) hides its
    // hoarding and never gets its walls (sync() / collide())
    const HO = {};
    for (const P of LOTS) {
        if (P.kind === "plaza") continue;
        const { x0, x1, z0, z1 } = P, h = P.reserved ? 2.6 : 2.4, c = P.reserved ? "#2E7D32" : "#C8A97E";
        const HB = [], hcols = [], hg = new THREE.Group(); hg.name = "MhHoarding:" + P.id; add(hg);
        HO[P.id] = { g: hg, cols: hcols };
        HB.push([(x0 + x1) / 2, h / 2, z0, x1 - x0, h, 0.2, c], [(x0 + x1) / 2, h / 2, z1, x1 - x0, h, 0.2, c],
            [x0, h / 2, (z0 + z1) / 2, 0.2, h, z1 - z0, c], [x1, h / 2, (z0 + z1) / 2, 0.2, h, z1 - z0, c]);
        for (let x = x0; x <= x1; x += 6) for (const z of [z0, z1]) hcols.push([x, z, 0.5]);
        for (let z = z0; z <= z1; z += 6) for (const x of [x0, x1]) hcols.push([x, z, 0.5]);
        const face = P.facing, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
        const bx = face === "e" ? x1 + 0.15 : face === "w" ? x0 - 0.15 : cx, bz = face === "n" ? z1 + 0.15 : face === "s" ? z0 - 0.15 : cz;
        const ry = face === "e" ? Math.PI / 2 : face === "w" ? -Math.PI / 2 : face === "s" ? Math.PI : 0;
        const bd = board(P.reserved ? L.SIGNS.timesSq : L.SIGNS.hoarding, bx, P.reserved ? 4.2 : 3.4, bz, P.reserved ? 14 : 7, P.reserved ? 3.5 : 1.75, ry, P.reserved ? "#212121" : "#5D4037", P.reserved ? "#FFEB3B" : "#FFFFFF");
        hg.add(bd); own.push(bd);
        const hm = new THREE.Mesh(boxes(HB), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); hm.name = "MhHoardingWalls"; hg.add(hm); own.push(hm);
        hg.visible = !claimed(P.id);
    }
    // the street furniture: lamps (pole, arm, lit head) every 28 m both sides, a bin / a hydrant / a news box / a
    // bollard pair between them — on every grid street (not in the tunnels), kept clear of the corners
    const heads = [];
    const xsN = DEF.streets.filter(t => t.axis === "ns" && t.grid !== false).map(t => t.c), zsE = DEF.streets.filter(t => t.axis === "ew" && t.grid !== false).map(t => t.c);
    for (const st of DEF.streets) {
        if (st.grid === false || st.axis === "diag") continue;          // (the slanted avenue: features/timessq puts its own furniture there)
        const lanes = st.lanes || 1, curb = st.park === false ? 3.5 * lanes + 0.2 : 3.5 * lanes + 2.1, dd = curb + 0.8;
        const cross = st.axis === "ns" ? zsE : xsN;
        let k = 0;
        for (let a = st.a0 + 14; a < st.a1 - 10; a += 14, k++) {
            if (cross.some(c => Math.abs(c - a) < 14)) continue;
            for (const side of [-1, 1]) {
                const x = st.axis === "ns" ? st.c + side * dd : a, z = st.axis === "ns" ? a : st.c + side * dd;
                if (TSQ.on && (z > 206 || (z > 190 && Math.abs(x + 146) < 16))) continue;       // (the square's own ground, + the avenue's mouth on Canal St)
                const ox = st.axis === "ns" ? -side : 0, oz = st.axis === "ns" ? 0 : -side;     // (toward the street)
                if (LOTS.some(P => P.kind !== "plaza" && x > P.x0 - 1 && x < P.x1 + 1 && z > P.z0 - 1 && z < P.z1 + 1)) continue;
                const kind = (k + (side > 0 ? 1 : 0)) % 2 === 0 ? "lamp" : ["bin", "hydrant", "news", "bollards"][(k + (side > 0 ? 2 : 0)) % 4];
                if (kind === "lamp") {
                    B.push([x, 3.2, z, 0.18, 6.4, 0.18, "#37474F"], [x + ox * 1.0, 6.35, z + oz * 1.0, ox ? 2.0 : 0.14, 0.14, oz ? 2.0 : 0.14, "#37474F"], [x, 0.3, z, 0.42, 0.6, 0.42, "#263238"]);
                    heads.push([x + ox * 1.9, 6.2, z + oz * 1.9]);
                    cols.push([x, z, 0.3]);
                } else if (kind === "bin") { B.push([x, 0.5, z, 0.7, 1.0, 0.7, "#2E7D32"], [x, 1.03, z, 0.78, 0.08, 0.78, "#1B5E20"]); cols.push([x, z, 0.45]); }
                else if (kind === "hydrant") { B.push([x, 0.4, z, 0.36, 0.8, 0.36, "#C62828"], [x, 0.85, z, 0.42, 0.14, 0.42, "#B71C1C"], [x, 0.5, z, 0.6, 0.14, 0.14, "#C62828"]); cols.push([x, z, 0.3]); }
                else if (kind === "news") { B.push([x, 0.55, z, 0.55, 1.1, 0.5, "#1565C0"], [x + ox * 0.26, 0.85, z + oz * 0.26, ox ? 0.04 : 0.4, 0.3, oz ? 0.04 : 0.4, "#E3F2FD"], [x + 0.65, 0.55, z, 0.55, 1.1, 0.5, "#F9A825"]); cols.push([x, z, 0.5]); }
                else { for (const o of [-0.9, 0.9]) { const bx = x + (ox ? 0 : o), bz = z + (oz ? 0 : o); B.push([bx, 0.45, bz, 0.26, 0.9, 0.26, "#455A64"]); cols.push([bx, bz, 0.25]); } }
            }
        }
    }
    if (heads.length) {
        const hg = boxes(heads.map(([x, y, z]) => [x, y, z, 0.7, 0.22, 0.7, "#FFF3C4"]));
        const hm = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })); hm.name = "MhLampHeads";
        add(hm);
    }
    // Kugel Green: a paved square with a low stone kerb (the statue on it is ci/wallst's)
    const G = LOTS.find(l => l.id === "plaza");
    B.push([(G.x0 + G.x1) / 2, 0.06, (G.z0 + G.z1) / 2, G.x1 - G.x0, 0.12, G.z1 - G.z0, "#CFC6B6"]);
    B.push([(G.x0 + G.x1) / 2, 0.2, G.z0, G.x1 - G.x0, 0.4, 0.5, "#9E978A"], [G.x0, 0.2, (G.z0 + G.z1) / 2, 0.5, 0.4, G.z1 - G.z0, "#9E978A"], [G.x1, 0.2, (G.z0 + G.z1) / 2, 0.5, 0.4, G.z1 - G.z0, "#9E978A"]);
    // Broadway's barricade at the top (Midtown is under construction)
    if (!TSQ.on) B.push([-80, 0.6, 424, 14, 1.2, 0.5, "#F57C00"], [-80, 1.6, 424, 14, 0.3, 0.4, "#FFFFFF"]);
    if (!TSQ.on) add(board(L.SIGNS.midtown, -80, 3.4, 423.6, 10, 2.2, Math.PI, "#F57C00", "#111111"));
    add(board(L.SIGNS.park, -200, 3.0, GRID.ew["Dead Battery Pl"] - 14, 8, 2.0, Math.PI, "#2E7D32", "#FFFFFF"));
    const mesh = new THREE.Mesh(boxes(B), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
    mesh.name = "MhInside";
    add(mesh);
    return {
        /** The walls into the live town (call once she's in: ctx.town.addCollider). */
        /** Hide the hoardings of lots claimed since (call after manhattan:built / on manhattan:claim). */
        sync() { for (const [id, H] of Object.entries(HO)) H.g.visible = !claimed(id); },
        collide() { this.sync(); const all = cols.slice(); for (const [id, H] of Object.entries(HO)) if (!claimed(id)) all.push(...H.cols); for (const [x, z, r] of all) { const w = ctx.manhattan.toWorld(x, z); if (ctx.town && ctx.town.addCollider) ctx.town.addCollider({ x: w.x, z: w.z, r, kind: "wall", manhattan: true }); } },
        dispose() {
            for (const o of own) {
                if (o.dispose && !o.isObject3D) { o.dispose(); continue; }
                if (o.parent) o.parent.remove(o);
                if (o.geometry) o.geometry.dispose();
                if (o.material) o.material.dispose();
            }
        },
    };
}
