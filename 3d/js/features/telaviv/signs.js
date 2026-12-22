// features/telaviv/signs.js — every board the code-built pieces put up (Dizengoff Square's name, the beach, the lifeguard
// hut, the scooter racks, the kiosks, the sherut stops, the hotel lot's hoarding…) drawn ONCE into one atlas: one texture,
// one material, and every board of a piece merged into one mesh (one draw call). Hebrew + English, right-to-left correct
// (town/kit.js drawLines).
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { drawLines } from "../town/kit.js";
import { ctx } from "../../core/ctx.js";
import { packSheet } from "../../core/packtex.js";

const W = 1024, H = 1024, CW = 512, CH = 128;          // 2 columns × 8 rows of 512 × 128 cells
let ATLAS = null;
/** The atlas: key → { bg, fg, lines, border } — drawn on first use. → { mat, cell(key) → [u0, v0, u1, v1] } */
export function atlas(BOARDS) {
    if (ATLAS) return ATLAS;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d"), cells = {};
    let i = 0;
    for (const [key, b] of Object.entries(BOARDS)) {
        const cx = (i % 2) * CW, cy = Math.floor(i / 2) * CH;
        g.fillStyle = b.bg; g.fillRect(cx, cy, CW, CH);
        if (b.border) { g.strokeStyle = b.border; g.lineWidth = 8; g.strokeRect(cx + 4, cy + 4, CW - 8, CH - 8); }
        g.save(); g.translate(cx, cy); drawLines(g, b.lines, CW, CH, b.fg); g.restore();
        cells[key] = [cx / W, 1 - (cy + CH) / H, (cx + CW) / W, 1 - cy / H];
        i++;
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: new THREE.Color("#FFFFFF"), emissiveMap: tex, emissiveIntensity: 0.18 });
    packSheet(mat, ctx.renderer);      // (a quarter of the memory: core/packtex.js)
    ATLAS = { mat, cell: k => cells[k] || cells[Object.keys(cells)[0]] };
    return ATLAS;
}
/** Boards for one piece: add(key, w, h, x, y, z, ry) (local; the face looks along +z when ry = 0) → build(group). */
export class Boards {
    constructor(A) { this.A = A; this.list = []; }
    add(key, w, h, x, y, z, ry = 0) {
        const g = new THREE.PlaneGeometry(w, h), [u0, v0, u1, v1] = this.A.cell(key), uv = g.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) ? u1 : u0, uv.getY(k) ? v1 : v0);
        g.rotateY(ry); g.translate(x, y, z);
        this.list.push(g);
    }
    build(group) {
        if (!this.list.length) return null;
        const m = new THREE.Mesh(mergeGeometries(this.list, false), this.A.mat);
        for (const g of this.list) g.dispose();
        this.list = [];
        m.matrixAutoUpdate = false; m.name = "Tlv_boards";
        group.add(m);
        return m;
    }
}
