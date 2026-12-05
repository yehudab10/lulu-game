// 🛣️ The roadside's pieces as plain vertex-coloured geometry, all merged into ONE mesh per chunk (one draw call):
// tree clumps, hedgerows, fences, far tree lines, a barn / silo / water tower, billboards (drawn ads from one atlas),
// reflector posts, mile markers, guardrails. One shared material: vertex colours × the ad atlas (white everywhere but
// a billboard's face), flat shaded like the rest of the world's low-poly scenery.
import * as THREE from "three";
import { ADS, COL } from "./data.js";
import { LEAF_FLAG } from "../../core/seethrough.js";

// ── the builder: positions + colours + uvs, non-indexed (flat normals) ──
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _c = new THREE.Color();
const WHITE_UV = [0.5, 0.1];
const PRIM = {};
function prim(name) {
    if (PRIM[name]) return PRIM[name];
    let g;
    switch (name) {
        case "ico0": g = new THREE.IcosahedronGeometry(1, 0); break;
        case "ico1": g = new THREE.IcosahedronGeometry(1, 1); break;
        case "cone": g = new THREE.ConeGeometry(1, 1, 7).translate(0, 0.5, 0); break;
        case "cyl": g = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0); break;
        case "cyl12": g = new THREE.CylinderGeometry(1, 1, 1, 12).translate(0, 0.5, 0); break;
        case "dome": g = new THREE.SphereGeometry(1, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2); break;
        case "box": g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0); break;
        case "roof": {  // a gable prism: 1 wide (x), 1 tall, 1 deep (z), ridge along z
            const s = new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0, 1)]);
            g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
            break;
        }
    }
    g = g.index ? g.toNonIndexed() : g;
    return PRIM[name] = g.attributes.position.array;
}

export class Builder {
    constructor() { this.pos = []; this.col = []; this.uv = []; this.sw = []; }
    /** a primitive at (x, y, z), turned `rot` about y, scaled (sx, sy, sz), one colour (± a little per face: `jit`) */
    add(name, x, y, z, rot, sx, sy, sz, color, jit = 0, rnd = null, leaf = false) {
        const P = prim(name);
        _q.setFromAxisAngle(_v.set(0, 1, 0), rot);
        _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
        _c.set(color);
        const e = _m.elements;
        for (let i = 0; i < P.length; i += 9) {
            const k = jit && rnd ? 1 + (rnd() - 0.5) * jit : 1;
            for (let j = 0; j < 9; j += 3) {
                const a = P[i + j], b = P[i + j + 1], c = P[i + j + 2];
                this.pos.push(e[0] * a + e[4] * b + e[8] * c + e[12], e[1] * a + e[5] * b + e[9] * c + e[13], e[2] * a + e[6] * b + e[10] * c + e[14]);
                this.col.push(_c.r * k + (leaf ? LEAF_FLAG : 0), _c.g * k, _c.b * k);
                this.sw.push(leaf ? Math.max(0, this.pos[this.pos.length - 2]) : 0);     // (the wind sway's weight: height, leaves only)
                this.uv.push(WHITE_UV[0], WHITE_UV[1]);
            }
        }
    }
    /** a box between two ground points a → b (a rail, a fence's rail): thickness t, height h, its bottom at y */
    beam(ax, az, bx, bz, y, t, h, color) {
        const len = Math.hypot(bx - ax, bz - az);
        if (len < 0.01) return;
        this.add("box", (ax + bx) / 2, y, (az + bz) / 2, Math.atan2(bx - ax, bz - az), t, h, len, color);
    }
    /** a textured quad (a billboard's face): centre, facing yaw, w × h, uv rect [u0, v0, u1, v1] */
    quad(x, y, z, rot, w, h, uvr) {
        const cx = Math.cos(rot), sx = Math.sin(rot);   // the quad's right = (cos, 0, −sin), its normal = (sin, 0, cos)
        const pts = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
        const P = pts.map(([u, v]) => [x + cx * u, y + v, z - sx * u]);
        const U = [[uvr[0], uvr[1]], [uvr[2], uvr[1]], [uvr[2], uvr[3]], [uvr[0], uvr[3]]];
        for (const i of [0, 1, 2, 0, 2, 3]) { this.pos.push(...P[i]); this.col.push(1, 1, 1); this.uv.push(...U[i]); this.sw.push(0); }
    }
    get empty() { return !this.pos.length; }
    geometry() {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
        g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
        g.setAttribute("sway", new THREE.Float32BufferAttribute(this.sw, 1));
        g.computeVertexNormals();
        g.computeBoundingSphere();
        return g;
    }
}

// ── the pieces ──
const pick = (a, r) => a[Math.floor(r() * a.length) % a.length];

/** a clump of 3–7 trees round (x, z): round crowns, pines, a poplar; one tint for the clump, a little per tree */
export function clump(B, x, z, n, r, autumn, detail) {
    const base = autumn && r() < 0.5 ? pick(COL.autumn, r) : pick(COL.leaves, r);
    const out = [];
    for (let i = 0; i < n; i++) {
        const a = r() * Math.PI * 2, rr = i === 0 ? 0 : 2 + r() * 4.5;
        const tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr, k = 0.8 + r() * 0.55, kind = r();
        if (kind < 0.55) {
            const h = 2.2 * k, cr = (2.2 + r() * 1) * k;
            B.add("cyl", tx, 0, tz, 0, 0.22 * k, h + cr * 0.4, 0.22 * k, COL.trunk, 0, null, true);
            _c.set(base).offsetHSL((r() - 0.5) * 0.04, 0, (r() - 0.5) * 0.08);
            B.add(detail ? "ico1" : "ico0", tx, h + cr * 0.75, tz, r() * 6, cr, cr * 0.9, cr, "#" + _c.getHexString(), 0.12, r, true);
        } else if (kind < 0.85) {
            const pc = pick(COL.pine, r), h = (5 + r() * 3) * k;
            B.add("cyl", tx, 0, tz, 0, 0.2 * k, 1.4 * k, 0.2 * k, COL.trunk, 0, null, true);
            B.add("cone", tx, 1.0 * k, tz, r() * 6, 1.9 * k, h * 0.62, 1.9 * k, pc, 0.1, r, true);
            B.add("cone", tx, 1.0 * k + h * 0.36, tz, r() * 6, 1.4 * k, h * 0.6, 1.4 * k, pc, 0.1, r, true);
        } else {
            const h = (7 + r() * 3) * k;
            B.add("cyl", tx, 0, tz, 0, 0.2 * k, 2, 0.2 * k, COL.trunk, 0, null, true);
            _c.set(base).offsetHSL(0.02, 0, -0.04);
            B.add(detail ? "ico1" : "ico0", tx, h * 0.55, tz, r() * 6, 1.4 * k, h * 0.5, 1.4 * k, "#" + _c.getHexString(), 0.12, r, true);
        }
        out.push([tx, tz]);
    }
    return out;
}

/** a hedgerow: low blobs along the points [[x, z], …] */
export function hedge(B, pts, r) {
    const c = pick(COL.hedge, r);
    for (const [x, z] of pts) {
        const k = 0.8 + r() * 0.5;
        B.add("ico0", x, 0.9 * k, z, r() * 6, 1.9 * k, 1.25 * k, 1.9 * k, c, 0.16, r, true);
    }
}

/** a far tree line: big dark crowns in two staggered rows along the points (the middle distance) */
export function woods(B, pts, r) {
    for (let i = 0; i < pts.length; i++) {
        const [x, z, nx, nz] = pts[i];
        for (const row of [0, 1]) {
            const k = 0.85 + r() * 0.5, off = row * (6 + r() * 5);
            const cx = x + nx * off, cz = z + nz * off, h = (7 + r() * 6) * k;
            B.add("ico0", cx, h * 0.62, cz, r() * 6, 4.6 * k, h * 0.55, 4.6 * k, pick(COL.woods, r), 0.14, r, true);
        }
    }
}

/** a farm fence along the points: posts + two rails */
export function fence(B, pts, white) {
    const c = white ? COL.fenceWhite : COL.fenceWood;
    for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i];
        B.add("box", x, 0, z, 0, 0.14, 1.25, 0.14, c);
        if (i) { const [px, pz] = pts[i - 1]; B.beam(px, pz, x, z, 0.5, 0.06, 0.12, c); B.beam(px, pz, x, z, 0.95, 0.06, 0.12, c); }
    }
}

/** the guardrail: a W-beam on posts along the points */
export function guardrail(B, pts) {
    for (let i = 0; i < pts.length; i++) {
        const [x, z] = pts[i];
        if (i % 2 === 0) B.add("box", x, 0, z, 0, 0.13, 0.78, 0.13, COL.railPost);
        if (i) { const [px, pz] = pts[i - 1]; B.beam(px, pz, x, z, 0.5, 0.09, 0.32, COL.rail); }
    }
}

/** a reflector post (white, a coloured reflector facing the traffic) */
export function post(B, x, z, rot, left) {
    B.add("box", x, 0, z, rot, 0.11, 1.05, 0.11, COL.post);
    B.add("box", x, 0.78, z, rot, 0.125, 0.16, 0.125, left ? COL.reflectorL : COL.reflector);
}

/** a mile marker: a small green plate on a post */
export function marker(B, x, z, rot) {
    B.add("box", x, 0, z, rot, 0.07, 1.3, 0.07, COL.railPost);
    B.add("box", x, 1.05, z, rot, 0.42, 0.62, 0.05, COL.marker);
    B.add("box", x, 1.3, z, rot, 0.26, 0.05, 0.06, "#ffffff");
    B.add("box", x, 1.14, z, rot, 0.2, 0.05, 0.06, "#ffffff");
}

/** a barn (+ a silo, or a water tower) facing yaw `rot` */
export function farm(B, x, z, rot, kind, r) {
    const c = pick(COL.barn, r), W = 10 + r() * 3, D = 13 + r() * 4, H = 5.2 + r() * 1.2;
    const fx = Math.sin(rot), fz = Math.cos(rot), rx = Math.cos(rot), rz = -Math.sin(rot);
    B.add("box", x, 0, z, rot, W, H, D, c, 0.05, r);
    B.add("roof", x, H, z, rot, W + 0.8, 3.6, D + 0.6, COL.roof, 0.05, r);
    // the big door + its white trim on the front
    B.add("box", x + fx * (D / 2), 0, z + fz * (D / 2), rot, 3.8, 4, 0.12, COL.barnTrim);
    B.add("box", x + fx * (D / 2 + 0.03), 0.12, z + fz * (D / 2 + 0.03), rot, 3.3, 3.7, 0.12, COL.barnDoor);
    B.add("box", x + fx * (D / 2), H - 0.25, z + fz * (D / 2), rot, W, 0.25, 0.14, COL.barnTrim);
    const sx = x + rx * (W / 2 + 4), sz = z + rz * (W / 2 + 4);
    if (kind === "silo") {
        B.add("cyl12", sx, 0, sz, 0, 2.4, 13, 2.4, COL.silo);
        B.add("dome", sx, 13, sz, 0, 2.45, 2.2, 2.45, COL.siloTop);
        return [[x, z, Math.max(W, D) * 0.6], [sx, sz, 2.6]];
    }
    if (kind === "tower") {
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.add("box", sx + a * 1.8, 0, sz + b * 1.8, 0, 0.22, 11, 0.22, COL.towerLeg);
        B.add("cyl12", sx, 11, sz, 0, 3.2, 4.2, 3.2, COL.tower);
        B.add("cone", sx, 15.2, sz, 0, 3.4, 1.8, 3.4, COL.towerLeg);
        return [[x, z, Math.max(W, D) * 0.6], [sx, sz, 2.6]];
    }
    return [[x, z, Math.max(W, D) * 0.6]];
}

/** a billboard on two posts, its face toward the drivers coming (yaw `rot` = the face's normal), ad i of the atlas */
export function billboard(B, x, z, rot, i) {
    const W = 9, H = 4.2, Y = 4.6;
    const rx = Math.cos(rot), rz = -Math.sin(rot), fx = Math.sin(rot), fz = Math.cos(rot);
    for (const k of [-1, 1]) B.add("box", x + rx * k * W * 0.3, 0, z + rz * k * W * 0.3, rot, 0.3, Y, 0.3, COL.boardPost);
    B.add("box", x - fx * 0.12, Y - 0.25, z - fz * 0.12, rot, W + 0.4, H + 0.5, 0.2, COL.boardFrame);
    B.add("box", x - fx * 0.12, Y - 0.9, z - fz * 0.12, rot, W * 0.6, 0.16, 0.9, COL.boardFrame);    // the catwalk
    B.quad(x + fx * 0.0, Y + H / 2, z + fz * 0.0, rot, W, H, adUv(i));
}

// ── the ad atlas: 2 × 3 ads (512 × 256 each) on top, white below (every other surface samples the white) ──
const AW = 1024, AH = 1024, CW = 512, CH = 256;
export function adUv(i) {
    i = ((i % ADS.length) + ADS.length) % ADS.length;
    const col = i % 2, row = Math.floor(i / 2), pad = 3 / AW;
    const u0 = col * 0.5 + pad, u1 = col * 0.5 + 0.5 - pad, y0 = row * CH / AH, y1 = (row + 1) * CH / AH;
    return [u0, 1 - y1 + pad, u1, 1 - y0 - pad];    // (flipY: the canvas' top is v = 1)
}
let ATLAS = null;
export function atlas() {
    if (ATLAS) return ATLAS;
    const c = document.createElement("canvas");
    c.width = AW; c.height = AH;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, AW, AH);
    ADS.forEach((ad, i) => { g.save(); g.translate((i % 2) * CW, Math.floor(i / 2) * CH); drawAd(g, ad); g.restore(); });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return ATLAS = t;
}
const FONT = `"Fredoka", "Arial Rounded MT Bold", Arial, sans-serif`;
function fitText(g, text, max, size, weight = 700) {
    let s = size;
    do { g.font = `${weight} ${s}px ${FONT}`; s -= 2; } while (g.measureText(text).width > max && s > 10);
}
function drawAd(g, ad) {
    const W = CW, H = CH;
    g.fillStyle = ad.bg; g.fillRect(0, 0, W, H);
    // a soft band of light across the top + a darker foot: printed vinyl, not a flat sheet
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(0,0,0,0.16)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = ad.fg; g.globalAlpha = 0.85; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20); g.globalAlpha = 1;
    // the picture (left), the words (right)
    g.save(); g.translate(108, H / 2 + 6); ART[ad.art] && ART[ad.art](g, ad); g.restore();
    g.fillStyle = ad.fg; g.textAlign = "left"; g.textBaseline = "middle";
    const words = ad.title.split(" "), lines = [];
    let cur = "";
    fitText(g, "M", 999, 46);
    for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width > 290 && cur) { lines.push(cur); cur = w; } else cur = t; }
    lines.push(cur);
    lines.forEach((l, k) => { fitText(g, l, 296, 46); g.fillText(l, 204, 62 + k * 50 - (lines.length - 1) * 8); });
    fitText(g, ad.line, 296, 25, 600);
    g.globalAlpha = 0.92;
    g.fillText(ad.line, 204, H - 52);
    g.globalAlpha = 1;
}
const ART = {
    kugel(g) {   // a square pan of kugel, a slice lifted out, steam
        g.fillStyle = "#8a8f98"; g.fillRect(-78, -10, 156, 70);
        g.fillStyle = "#e3a23c"; g.fillRect(-70, -18, 140, 66);
        g.fillStyle = "#c97f22"; for (let i = 0; i < 18; i++) g.fillRect(-64 + (i * 37) % 128, -12 + (i * 23) % 52, 10, 6);
        g.fillStyle = "#5a2d12"; g.fillRect(-70, -18, 140, 6);
        g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 5; g.lineCap = "round";
        for (const x of [-30, 0, 30]) { g.beginPath(); g.moveTo(x, -30); g.bezierCurveTo(x - 12, -48, x + 12, -60, x, -82); g.stroke(); }
    },
    bed(g) {     // a bed with a fat pillow and the moon
        g.fillStyle = "#f4f1ea"; g.fillRect(-82, 0, 164, 34);
        g.fillStyle = "#9cc3ff"; g.fillRect(-82, 8, 164, 26);
        g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(-50, -4, 30, 14, 0, 0, 7); g.fill();
        g.fillStyle = "#6b4a33"; g.fillRect(-90, -30, 10, 80); g.fillRect(80, -6, 10, 56);
        g.fillStyle = "#ffe48a"; g.beginPath(); g.arc(40, -62, 22, 0, 7); g.fill();
        g.fillStyle = "#2f5fa8"; g.beginPath(); g.arc(52, -70, 20, 0, 7); g.fill();
    },
    pot(g) {     // the cholent pot, lid, handles, steam
        g.fillStyle = "#3b3f46"; g.beginPath(); g.ellipse(0, 40, 72, 14, 0, 0, 7); g.fill();
        g.fillRect(-72, -14, 144, 54);
        g.fillStyle = "#555a63"; g.beginPath(); g.ellipse(0, -14, 72, 14, 0, 0, 7); g.fill();
        g.fillStyle = "#3b3f46"; g.fillRect(-12, -36, 24, 12); g.fillRect(-92, -2, 22, 10); g.fillRect(70, -2, 22, 10);
        g.strokeStyle = "rgba(255,244,224,0.9)"; g.lineWidth = 5; g.lineCap = "round";
        for (const x of [-26, 6, 34]) { g.beginPath(); g.moveTo(x, -44); g.bezierCurveTo(x - 10, -60, x + 10, -72, x, -92); g.stroke(); }
    },
    box(g) {     // a moving box, taped, with "FRAGILE-ish"
        g.fillStyle = "#c9955a"; g.fillRect(-70, -50, 140, 104);
        g.fillStyle = "#b07e45"; g.fillRect(-70, -50, 140, 18);
        g.fillStyle = "#e8d7b0"; g.fillRect(-10, -50, 20, 104);
        g.fillStyle = "#c8462e"; g.font = `700 20px ${FONT}`; g.textAlign = "center"; g.fillText("THIS SIDE UP", 0, 30);
        g.fillText("(ish)", 0, 48);
    },
    car(g) {     // a little old sedan with a bow on it
        g.fillStyle = "#7aa6c9"; g.beginPath(); g.roundRect(-84, -10, 168, 44, 12); g.fill();
        g.beginPath(); g.roundRect(-50, -44, 96, 40, 12); g.fill();
        g.fillStyle = "#dff0ff"; g.fillRect(-40, -36, 34, 24); g.fillRect(4, -36, 34, 24);
        g.fillStyle = "#24303e"; for (const x of [-48, 48]) { g.beginPath(); g.arc(x, 36, 18, 0, 7); g.fill(); }
        g.fillStyle = "#e0402a"; g.fillRect(-4, -56, 8, 20); g.beginPath(); g.ellipse(-14, -60, 14, 8, 0.4, 0, 7); g.ellipse(14, -60, 14, 8, -0.4, 0, 7); g.fill();
    },
    rugelach(g) { // three rugelach on a plate
        g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(0, 34, 86, 18, 0, 0, 7); g.fill();
        for (const [x, y] of [[-40, 8], [40, 8], [0, -14]]) {
            g.fillStyle = "#d9a05b"; g.beginPath(); g.ellipse(x, y, 34, 18, 0, 0, 7); g.fill();
            g.strokeStyle = "#7a3f1c"; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 12, 0.4, 5.6); g.stroke();
        }
    },
};
