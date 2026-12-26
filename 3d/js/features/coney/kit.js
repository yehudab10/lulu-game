// features/coney/kit.js — the place's own building kit: merged vertex-coloured parts (jerusalem/geo.js › Parts) on materials
// made fresh for each visit (so leaving frees them), painted boards in ONE atlas, lit bulbs that come on after dark.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { drawLines } from "../town/kit.js";
import { ctx } from "../../core/ctx.js";
import { packSheet } from "../../core/packtex.js";
import { seeThrough } from "../../core/seethrough.js";
export { Parts, person, thin } from "../jerusalem/geo.js";

export const nightK = () => Math.max(0, Math.min(1, (ctx.atmos && ctx.atmos.night) || 0));
/** solid / shiny / flat (laid on the ground) / bulb (dark by day, lit at night: glow(k)). */
export function mats() {
    const M = {
        solid: seeThrough(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })),
        shiny: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.25 }),
        flat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -10 }),
        bulb: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    };
    return M;
}
export const glow = M => { const k = 0.62 + 0.75 * nightK(); M.bulb.color.setRGB(k, k, k * 0.96); };
/** Painted boards: new Boards({ key: { lines, bg, fg, border?, draw?(g, w, h) } }) → add(key, w, h, x, y, z, ry) … build(group). */
export class Boards {
    constructor(defs) {
        const keys = Object.keys(defs), CW = 512, CH = 128, rows = Math.ceil(keys.length / 2), H = 2 ** Math.ceil(Math.log2(Math.max(1, rows) * CH)), W = 1024;
        const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
        const g = cv.getContext("2d"); this.cells = {}; this.list = [];
        keys.forEach((k, i) => {
            const b = defs[k], cx = (i % 2) * CW, cy = Math.floor(i / 2) * CH;
            g.save(); g.beginPath(); g.rect(cx, cy, CW, CH); g.clip(); g.translate(cx, cy);
            g.fillStyle = b.bg || "#FFFFFF"; g.fillRect(0, 0, CW, CH);
            if (b.draw) b.draw(g, CW, CH);
            if (b.border) { g.strokeStyle = b.border; g.lineWidth = 9; g.strokeRect(5, 5, CW - 10, CH - 10); }
            if (b.lines) drawLines(g, b.lines, CW, CH, b.fg || "#111111");
            g.restore();
            this.cells[k] = [(cx + 1) / W, 1 - (cy + CH - 1) / H, (cx + CW - 1) / W, 1 - (cy + 1) / H];
        });
        const tex = this.tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
        // (a board on posts between the lens and her is cut away like a pole: "↑ THE OCEAN" on the midway was all there was to see)
        this.mat = seeThrough(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, emissive: new THREE.Color("#FFFFFF"), emissiveMap: tex, emissiveIntensity: 0.15 }), { all: true });
        packSheet(this.mat, ctx.renderer);      // (a quarter of the memory: core/packtex.js)
    }
    add(key, w, h, x, y, z, ry = 0) {
        const g = new THREE.PlaneGeometry(w, h), [u0, v0, u1, v1] = this.cells[key], uv = g.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) ? u1 : u0, uv.getY(k) ? v1 : v0);
        g.rotateY(ry); g.translate(x, y, z); this.list.push(g);
    }
    build(group) {
        if (!this.list.length) return null;
        const m = new THREE.Mesh(mergeGeometries(this.list, false), this.mat);
        for (const g of this.list) g.dispose();
        this.list = []; m.matrixAutoUpdate = false; m.name = "Coney_boards"; group.add(m);
        return m;
    }
    night(k) { this.mat.emissiveIntensity = 0.15 + 0.55 * k; }
}
/** A repeating picture painted once a visit. */
export function tile(w, h, draw, rx, ry, clear = false) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}
export const seeded = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
