// features/manhattan/tube.js — THE TUNNELS' LOOK, code-built: a tiled tube along any path (the lap's curve or a town
// street), the same model on both sides of the swap so the trade is invisible. Cheap by construction: ≤ 5 draws a tube
// (the tiles · the trim (catwalks, the band, the portal, the berm, vertex colours) · the lamps · the portal's name board ·
// the far end's dark cap), ≈ 25 triangles a 4 m slice.
//
// buildTube({ len, P(t, r, out) → out {x, z}, style: "a" | "b", portal: true, berm: false, sign: [lines], step })
//   t: metres along (0 = the portal, she drives in toward +t), r: metres to the RIGHT of the way in (the game's d).
//   → { group, colliders: [[x, z, r]], dispose() }
import * as THREE from "three";
import { signTexture } from "../../world.js";

/** The tube's cross-section (metres): the road ±7.2, catwalks to ±9.2 at 0.9 m, walls to 5.4, a chamfer, the roof at 6.6. */
export const XS = { road: 7.2, walk: 9.2, walkY: 0.9, wallY: 5.4, roofR: 7.6, roofY: 6.6, berm: 24, bermY: 7.4 };
export const STYLE = {
    a: { band: "#1E63B5", band2: "#0D3C78", tile: "#EEF1EF", lamp: "#FFE6A8", portal: "#9C9486", sign: "#1B5E20" },
    b: { band: "#F2C230", band2: "#C99A12", tile: "#F4EFD8", lamp: "#FFF1B8", portal: "#A99D86", sign: "#1B5E20" },
};

let TILE = null;
function tileTex() {
    if (TILE) return TILE;
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 64, 64);
    g.fillStyle = "#c9cdc9";
    for (let k = 0; k < 64; k += 16) { g.fillRect(0, k, 64, 1.5); g.fillRect(k + ((k / 16) % 2) * 8, 0, 1.5, 64); }
    TILE = new THREE.CanvasTexture(c);
    TILE.wrapS = TILE.wrapT = THREE.RepeatWrapping;
    TILE.colorSpace = THREE.SRGBColorSpace;
    TILE.anisotropy = 4;
    return TILE;
}

/** A strip of quads along the path: for each slice k, the cross-section points `pts` ([r, y] pairs, in order). */
class Strips {
    constructor(uv = false, color = false) { this.pos = []; this.uv = uv ? [] : null; this.col = color ? [] : null; this.idx = []; }
    quadStrip(rows, colorHex = null, vScale = 1) {
        // rows: [k] → [[x, y, z, u], [x, y, z, u]…] — the same number of points per row, joined row to row
        const base = this.pos.length / 3, n = rows[0].length, c = colorHex ? new THREE.Color(colorHex) : null;
        for (const row of rows) for (const p of row) {
            this.pos.push(p[0], p[1], p[2]);
            if (this.uv) this.uv.push(p[3], p[4] * vScale);
            if (this.col) this.col.push(c.r, c.g, c.b);
        }
        for (let k = 0; k < rows.length - 1; k++) for (let j = 0; j < n - 1; j++) {
            const a = base + k * n + j, b = a + 1, d = a + n, e = d + 1;
            this.idx.push(a, d, b, b, d, e);
        }
    }
    quad(a, b, c, d, colorHex) {          // four corners [x, y, z] (a b c d round the quad); both faces
        const base = this.pos.length / 3, col = new THREE.Color(colorHex);
        for (const p of [a, b, c, d]) { this.pos.push(p[0], p[1], p[2]); if (this.uv) this.uv.push(0, 0); if (this.col) this.col.push(col.r, col.g, col.b); }
        this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);          // (one face: the materials are two-sided)
    }
    geo() {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
        if (this.uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
        if (this.col) g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
        g.setIndex(this.idx);
        g.computeVertexNormals();
        return g;
    }
}

export function buildTube(o) {
    const len = o.len, step = o.step || 4, S = STYLE[o.style || "a"], P = o.P;
    const n = Math.max(2, Math.round(len / step) + 1), ts = [];
    for (let k = 0; k < n; k++) ts.push((len * k) / (n - 1));
    const at = (t, r, y, u) => { const p = P(t, r, {}); return [p.x, y, p.z, u, 0]; };
    const tiles = new Strips(true, false), trim = new Strips(false, true), lamps = new Strips(false, true);
    const W = XS.walk, R = XS.roofR;
    // the tiled walls + roof (one strip per side: up the wall, across the chamfer; the roof between)
    for (const side of [-1, 1]) {
        const sec = [[W, XS.walkY], [W, XS.wallY], [R, XS.roofY]];
        const rows = ts.map(t => sec.map(([r, y], j) => { const p = at(t, side * r, y); p[3] = t / 1.2; p[4] = j === 0 ? 0 : j === 1 ? (XS.wallY - XS.walkY) / 1.2 : (XS.wallY - XS.walkY + 2) / 1.2; return p; }));
        tiles.quadStrip(side > 0 ? rows : rows.map(r => r.slice().reverse()));
    }
    tiles.quadStrip(ts.map(t => [-R, R].map(r => { const p = at(t, r, XS.roofY); p[3] = t / 1.2; p[4] = (r + R) / 1.2; return p; })));
    // the trim: the catwalks (kerb face + top), the coloured band, the dark gutter line
    for (const side of [-1, 1]) {
        const walk = ts.map(t => [[XS.road, 0], [XS.road, XS.walkY], [W - 0.02, XS.walkY]].map(([r, y]) => at(t, side * r, y)));
        trim.quadStrip(side > 0 ? walk : walk.map(r => r.slice().reverse()), "#8E9196");
        const band = ts.map(t => [[W - 0.05, 1.55], [W - 0.05, 2.15]].map(([r, y]) => at(t, side * r, y)));
        trim.quadStrip(side > 0 ? band : band.map(r => r.slice().reverse()), S.band);
        const band2 = ts.map(t => [[W - 0.05, 2.25], [W - 0.05, 2.4]].map(([r, y]) => at(t, side * r, y)));
        trim.quadStrip(side > 0 ? band2 : band2.map(r => r.slice().reverse()), S.band2);
        // the lamps: a lit strip up each wall's top every 6 m
        for (let t = 3; t < len - 2; t += 6) {
            const a = at(t, side * (W - 0.08), 4.75), b = at(t + 2.6, side * (W - 0.08), 4.75), c = at(t + 2.6, side * (W - 0.08), 5.15), d = at(t, side * (W - 0.08), 5.15);
            lamps.quad(a, b, c, d, S.lamp);
        }
    }
    // the berm over a tube that stands in open country (the lap): grass slopes + a flat top
    if (o.berm) for (const side of [-1, 1]) {
        const sec = [[XS.berm, -0.05], [W + 0.4, XS.bermY], [0, XS.bermY + 0.4]];
        const rows = ts.map(t => sec.map(([r, y]) => at(t, side * r, y)));
        trim.quadStrip(side > 0 ? rows.map(r => r.slice().reverse()) : rows, o.grass || "#6FA04A");
        // (its open end beside the portal: a stone wing wall down the slope, a coping on it — ci/glowup2: one saw the slope's dark
        //  underside, a black triangle either side of the mouth)
        const T0 = -0.05, r0 = W + 0.4, r1 = XS.berm + 0.3, y1 = XS.bermY + 0.25, wing = side > 0 ? [[r0, 0], [r1, 0], [r1, 0.25], [r0, y1]] : [[r1, 0], [r0, 0], [r0, y1], [r1, 0.25]];
        trim.quad(...wing.map(([r, y]) => at(T0, side * r, y)), "#A79F90");
        const cope = [[r0, y1], [r1, 0.25]], q = [at(T0, side * cope[0][0], cope[0][1] + 0.02), at(T0, side * cope[1][0], cope[1][1] + 0.02), at(T0 + 0.9, side * cope[1][0], cope[1][1] + 0.02), at(T0 + 0.9, side * cope[0][0], cope[0][1] + 0.02)];
        trim.quad(...(side > 0 ? q : q.reverse()), "#8C8476");
    }
    // the portal: a concrete face round the opening, a name board above
    const colliders = [];
    if (o.portal !== false) {
        const F = 0, H = 10.5, Wp = 14;
        const q = (r0, r1, y0, y1) => trim.quad(at(F, r0, y0), at(F, r1, y0), at(F, r1, y1), at(F, r0, y1), S.portal);
        q(-Wp, -W, 0, H); q(W, Wp, 0, H); q(-W, W, XS.roofY, H);
        const cap = (r0, r1, y) => trim.quad(at(F, r0, y), at(F, r1, y), at(F + 0.8, r1, y), at(F + 0.8, r0, y), "#7A7368");
        cap(-Wp - 0.3, Wp + 0.3, H);
    }
    // the far end: a dark cap (the fog swallows the tube before it; nobody sees it closer than ~150 m)
    if (o.cap !== false) {
        const E = len;
        trim.quad(at(E, -W, 0), at(E, W, 0), at(E, W, XS.roofY + 0.5), at(E, -W, XS.roofY + 0.5), "#101214");
    }
    const group = new THREE.Group(); group.name = o.name || "Tube";
    const own = [];
    const mk = (geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.receiveShadow = false; m.castShadow = false; group.add(m); own.push(geo, mat); return m; };
    // (lit by its own lamps: an emissive share of the tile colour, so the roof isn't painted by the sky's green ground light)
    const tileMat = new THREE.MeshStandardMaterial({ color: S.tile, map: tileTex(), roughness: 0.45, metalness: 0.0, side: THREE.DoubleSide,
        emissive: new THREE.Color(S.tile).multiplyScalar(0.55), emissiveMap: tileTex() });
    mk(tiles.geo(), tileMat, "TubeTiles");
    mk(trim.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), "TubeTrim");
    mk(lamps.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true, side: THREE.DoubleSide }), "TubeLamps");
    if (o.portal !== false && o.sign) {
        const tex = signTexture(o.sign, S.sign, "#FFFFFF", 1024, 256);
        const a = at(-0.12, -7, 7.1), b = at(-0.12, 7, 7.1), c = at(-0.12, 7, 9.6), d = at(-0.12, -7, 9.6);
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute([...a.slice(0, 3), ...b.slice(0, 3), ...c.slice(0, 3), ...d.slice(0, 3)], 3));
        // (seen from outside the portal, looking in toward +t: r runs right → the board's left is at −r… mirrored per side)
        g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
        g.setIndex([0, 1, 2, 0, 2, 3]);
        g.computeVertexNormals();
        const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: true });
        mk(g, m, "TubeSign");
    }
    // walls she can't drive through: a row of circles behind each catwalk
    for (let t = 0; t <= len; t += 2.5) for (const side of [-1, 1]) { const p = P(t, side * (W + 0.6), {}); colliders.push([p.x, p.z, 1.0]); }
    return { group, colliders, dispose() { for (const x of own) if (x !== TILE) x.dispose(); } };
}
