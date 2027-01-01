// 🌉 The places' geometry: each is ONE merged, vertex-coloured mesh (+ the tunnel's unlit inside, the river's water, the
// wind farm's blades). Built in world metres from the road's own curve, so a bridge bends with its road.
import * as THREE from "three";
import { Builder as Roadside } from "../highwaylook/props.js";
import { needs } from "../../core/ahead.js";
import { TUNNEL as TN, RIVER as RV, VIADUCT as VD, TRAIN as TR } from "./data.js";

/** The roadside's builder + free triangles / quads / grids. */
export class Builder extends Roadside {
    tri(a, b, c, col) {
        _c.set(col);
        for (const p of [a, b, c]) { this.pos.push(p[0], p[1], p[2]); this.col.push(_c.r, _c.g, _c.b); this.uv.push(0.5, 0.1); this.sw.push(0); }
    }
    face(a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); }
    /** fn(u, v) → [x, y, z] over nu × nv cells; col(u, v) → colour */
    grid(nu, nv, fn, col) {
        const P = []; for (let i = 0; i <= nu; i++) { P[i] = []; for (let j = 0; j <= nv; j++) P[i][j] = fn(i / nu, j / nv); }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) this.face(P[i][j], P[i + 1][j], P[i + 1][j + 1], P[i][j + 1], col((i + 0.5) / nu, (j + 0.5) / nv));
    }
}
const _c = new THREE.Color();
const mix = (a, b, k) => "#" + _c.set(a).lerp(_c2.set(b), k).getHexString(), _c2 = new THREE.Color();
const h2 = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ── one sheet for the lettering (white below, where every plain face reads) ──
const SIGN = { tunnel: [0, 0.75, 1, 1], pickle: [0, 0.5, 0.5, 0.75], pot: [0.5, 0.5, 1, 0.75], bagel: [0, 0.25, 0.5, 0.5], creek: [0.5, 0.25, 1, 0.5] };
let sheet = null;
function texture() {
    if (sheet) return sheet;
    const W = 1024, c = document.createElement("canvas"); c.width = W; c.height = W;
    const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, W);
    g.textAlign = "center"; g.textBaseline = "middle";
    const put = (k, bg, fg, a, b) => {
        const [u0, v0, u1, v1] = SIGN[k], x = u0 * W, y = (1 - v1) * W, w = (u1 - u0) * W, h = (v1 - v0) * W;
        g.fillStyle = bg; g.fillRect(x, y, w, h);
        g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(x + 14, y + 14, w - 28, h - 28);
        g.fillStyle = fg;
        const fit = (t, px, cy) => { g.font = `900 ${px}px Fredoka, "Arial Black", sans-serif`; const m = g.measureText(t).width; if (m > w - 70) g.font = `900 ${Math.floor(px * (w - 70) / m)}px Fredoka, "Arial Black", sans-serif`; g.fillText(t, x + w / 2, y + cy); };
        fit(a, 92, h * (b ? 0.4 : 0.52)); if (b) fit(b, 44, h * 0.74);
    };
    put("tunnel", "#5b534c", "#f1e6cf", "KVETCH HILL TUNNEL", "EST. 1931 · STILL COMPLAINING");
    put("pickle", "#f6e7b4", "#2f6b2c", "BIG PICKLE", "HALF SOUR · WHOLE LOT OF IT");
    put("pot", "#c8462e", "#fff1d8", "BIG CHOLENT", "COOKING SINCE 1974");
    put("bagel", "#f3d9a4", "#6b3b14", "BIG BAGEL", "SHMEAR NOT INCLUDED");
    put("creek", "#1f7a46", "#ffffff", "CHOLENT CREEK", "");
    sheet = new THREE.CanvasTexture(c); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 4;
    return sheet;
}
const MATS = {};
export function solid() { return MATS.solid || (MATS.solid = new THREE.MeshStandardMaterial({ name: "landmark", vertexColors: true, map: texture(), roughness: 0.9, flatShading: true, side: THREE.DoubleSide })); }
/** The giants': the same paint, floodlit after dark (uFlood). */
export const FLOOD = { uFlood: { value: 0 } };
export function flood() {
    if (MATS.flood) return MATS.flood;
    const m = MATS.flood = solid().clone(); m.name = "landmarkFlood";
    m.onBeforeCompile = sh => { sh.uniforms.uFlood = FLOOD.uFlood; sh.fragmentShader = "uniform float uFlood;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.92, 0.78) * uFlood;"); };
    m.customProgramCacheKey = () => "landmark-flood";
    return m;
}
/** The tunnel's inside: its own light (painted in), whatever the hour outside. */
export function inside() { return MATS.inside || (MATS.inside = new THREE.MeshBasicMaterial({ name: "landmarkInside", vertexColors: true, side: THREE.DoubleSide })); }
export const WATER = { uT: { value: 0 } };
export function water() {
    if (MATS.water) return MATS.water;
    const m = MATS.water = new THREE.MeshStandardMaterial({ name: "landmarkWater", color: "#3f93b8", roughness: 0.32, metalness: 0.05 });
    m.onBeforeCompile = sh => {
        sh.uniforms.uT = WATER.uT;
        sh.vertexShader = "varying vec2 vLW;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvLW = (modelMatrix * vec4(position, 1.0)).xz;");
        sh.fragmentShader = "uniform float uT; varying vec2 vLW;\n" + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
            float w1 = sin(vLW.x * 0.42 + uT * 1.1 + sin(vLW.y * 0.19) * 2.0) * sin(vLW.y * 0.36 - uT * 0.8 + sin(vLW.x * 0.13) * 2.0);
            float w2 = sin(vLW.x * 0.13 - uT * 0.35) * sin(vLW.y * 0.11 + uT * 0.3);
            float aa = 1.0 - smoothstep(0.5, 2.2, fwidth(vLW.x * 0.42) + fwidth(vLW.y * 0.36));
            diffuseColor.rgb = mix(diffuseColor.rgb * (0.86 + 0.16 * w2), vec3(0.86, 0.96, 1.0), smoothstep(0.72, 0.9, w1) * 0.6 * aa);`);
    };
    m.customProgramCacheKey = () => "landmark-water";
    return m;
}
needs("play", () => new THREE.Mesh(new THREE.PlaneGeometry(), water()));

function mesh(B, mat, name, cast = true) {
    const g = B.geometry(), m = new THREE.Mesh(g, mat);
    m.name = name; m.castShadow = cast; m.receiveShadow = mat.isMeshStandardMaterial === true;
    return m;
}
/** Everything a place needs: the road's curve as P(s, d, y). */
export function frame(R) {
    const p = {};
    return { P: (s, d, y = 0) => { R.point(s, d, p); return [p.x, y, p.z]; }, h: s => R.at(s, p).h };
}

// ── 🌳 the wood: tall trees either side, their crowns meeting over the shoulders ──
const GOLD = ["#d8912c", "#e0a93a", "#c9652b", "#b8462c", "#cf7a2a", "#9fae3a"];
export function wood(F, s0, s1, low, autumn = true) {
    const out = [], trunks = [], len = low ? 7.5 : 6;
    for (let a = s0; a < s1; a += 100) {
        const B = new Builder();
        for (let row = 0; row < (low ? 2 : 4); row++) for (const side of [1, -1]) for (let s = a + row * 1.7; s < Math.min(s1, a + 100); s += len + row * 1.2) {
            const r = h2(s, side * (row + 1)), q = h2(s + 3.7, side * (row + 5));
            const edge = Math.min(1, (s - s0) / 40, (s1 - s) / 40), k = (0.62 + 0.38 * Math.max(0, edge)) * (0.85 + r * 0.35);
            const d = side * (13.8 + row * 8.5 + q * 5.5), [x, , z] = F.P(s + r * 3, d), H = (row ? 6.6 : 5.6) * k, cr = (row ? 4.6 : 4.7) * k;
            B.add("cyl", x, 0, z, r * 6, 0.32 * k, H + cr * 0.5, 0.32 * k, q > 0.6 ? "#d9d2c4" : "#5d4634");
            const [cx, , cz] = F.P(s + r * 3, d - side * (row ? 0 : 1.6 * k));
            const col = autumn ? GOLD[Math.floor(q * 6) % 6] : ["#4f9a3c", "#5aa845", "#3f8a3a"][Math.floor(q * 3) % 3];
            B.add(row < 2 && !low ? "ico1" : "ico0", cx, H + cr * 0.55, cz, r * 6, cr, cr * 0.86, cr, col, 0.16, () => h2(s, r * 9 + (B.pos.length % 97)));
            if (row === 1 && r > 0.35) { const [ux, , uz] = F.P(s, side * (15.5 + q * 4)); B.add("ico0", ux, 0.5, uz, q * 6, 1.5 + r, 1.0 + q * 0.6, 1.4, ["#6f8a3c", "#a9772f", "#7d9444"][Math.floor(q * 3) % 3], 0.14, () => h2(s, q)); }
            if (!row && !low) B.add("ico0", cx + (r - 0.5) * 3, H + cr * 1.25, cz + (q - 0.5) * 3, q * 6, cr * 0.62, cr * 0.6, cr * 0.62, mix(col, "#ffe08a", 0.18), 0.12, () => q);
            if (row < 2) trunks.push([s + r * 3, d, 0.6]);
        }
        if (!B.empty) out.push(mesh(B, solid(), "landmark-wood"));
    }
    return { meshes: out, trunks };
}

// ── 🚂 the viaduct: stone arches right across, the road through the widest ──
export function viaduct(F, s0) {
    const B = new Builder(), y = VD.y, w = VD.w, stone = ["#b9a88f", "#ad9b82", "#c3b299"], h = F.h(s0);
    const fx = Math.sin(h), fz = Math.cos(h), rx = -Math.cos(h), rz = Math.sin(h), [ox, , oz] = F.P(s0, 0);
    const at = (d, a, yy) => [ox + rx * d + fx * a, yy, oz + rz * d + fz * a];
    // piers + arches: the middle span over the road, the others 13 m
    const edges = [-VD.span / 2, VD.span / 2];
    for (let e = VD.span / 2 + 13; e < VD.half; e += 13) { edges.push(e); edges.unshift(-e); }
    const pier = 1.5;
    for (let i = 0; i < edges.length; i++) {
        const d = edges[i], [x, , z] = at(d, 0, 0), near = Math.abs(d) < 60;
        B.add("box", x, 0, z, h + Math.PI / 2, w * 2 + 1.2, 0.9, pier * 2 + 0.8, "#94846d");
        B.add("box", x, 0, z, h + Math.PI / 2, w * 2, y, pier * 2, stone[i % 3]);
        if (i === edges.length - 1) break;
        // the arch between this pier and the next: an underside + the two spandrels
        const a = d + pier, b = edges[i + 1] - pier, n = near ? 10 : 5, rise = Math.min(3.6, (b - a) / 2), y0 = y - 1.1 - rise;
        const pt = t => { const q = Math.PI * (1 - t); return [a + (b - a) * (0.5 + Math.cos(q) / 2), y0 + Math.sin(q) * rise]; };
        for (let k = 0; k < n; k++) {
            const [d0, y1] = pt(k / n), [d1, y2] = pt((k + 1) / n), c = k % 2 ? "#a2917a" : "#8f7f69";
            B.face(at(d0, -w, y1), at(d1, -w, y2), at(d1, w, y2), at(d0, w, y1), c);
            for (const f of [-w, w]) B.face(at(d0, f, y1), at(d1, f, y2), at(d1, f, y), at(d0, f, y), stone[(i + k) % 3]);
        }
    }
    const D0 = edges[0] - pier, D1 = edges[edges.length - 1] + pier, e0 = at(D0, 0, 0), e1 = at(D1, 0, 0);
    B.beam(e0[0], e0[2], e1[0], e1[2], y, w * 2 + 0.9, 0.5, "#cdbda4");
    for (const f of [-w - 0.15, w + 0.15]) { const p = at(D0, f, 0), q = at(D1, f, 0); B.beam(p[0], p[2], q[0], q[2], y + 0.5, 0.45, 0.75, "#b9a88f"); }
    // (the ends run into wooded banks)
    for (const D of [D0, D1]) { const [x, , z] = at(D + Math.sign(D) * 14, 0, 0); B.add("cone", x, -1, z, 0.3, 30, y + 3, 24, "#4f8a3f", 0.1, () => 0.4); }
    const trunks = edges.filter(d => Math.abs(d) < 80).map(d => [0, d, w + 0.6]);
    return { meshes: [mesh(B, solid(), "landmark-viaduct")], trunks, line: { ox, oz, rx, rz, h, y: y + 0.5, D0, D1 } };
}
export function train() {
    const B = new Builder(), L = TR.carLen, cols = ["#c8462e", "#2f5fa8", "#d99a2b", "#3b7d52", "#7a4a8c"];
    for (let i = 0; i < TR.cars; i++) {          // (along +x, the engine first at x = 0)
        const x = -i * L, c = i ? cols[i % 5] : "#e0b02f";
        B.add("box", x, 0.35, 0, 0, L - 1.2, 0.35, 2.5, "#2c2c30");
        for (const w of [-4, -2.8, 2.8, 4]) for (const z of [-1, 1]) B.add("box", x + w, 0, z, 0, 0.8, 0.8, 0.25, "#1d1d20");
        if (!i) {
            B.add("box", x + 0.6, 0.7, 0, 0, L - 3, 2.1, 2.3, c); B.add("box", x - 2.9, 0.7, 0, 0, 3.4, 3.5, 2.6, c); B.add("box", x - 2.9, 2.6, 0, 0, 3.46, 0.9, 2.66, "#1f2a38");
            B.add("box", x + 0.6, 1.3, 0, 0, L - 2.9, 0.5, 2.36, "#2c2c30"); B.add("cyl", x + 2.6, 2.8, 0, 0, 0.32, 0.9, 0.32, "#2c2c30"); B.add("box", x + 4.9, 1.7, 0, 0, 0.2, 0.5, 0.7, "#fff6c8");
        } else if (i % 3 === 0) { B.add("cyl12", x, 0.7, 0, 0, 1, 0.1, 1, c); for (const s of [-1, 1]) B.add("dome", x + s * 3.1, 0.7, 0, 0, 2.2, 2.6, 1.25, c); B.add("box", x, 0.7, 0, 0, 6.2, 2.4, 2.2, c); }
        else { B.add("box", x, 0.7, 0, 0, L - 1.4, 2.9, 2.5, c); B.add("box", x, 1.0, 0, 0, 2.2, 2.3, 2.56, mix(c, "#000000", 0.25)); for (const w of [-4, -2.4, 2.4, 4]) B.add("box", x + w, 0.7, 0, 0, 0.18, 2.9, 2.6, mix(c, "#ffffff", 0.2)); }
    }
    return mesh(B, solid(), "landmark-train");
}

// ── 🕳️ the tunnel through Kvetch Hill ──
export function tunnel(F, s0, s1, low) {
    const B = new Builder(), I = new Builder(), W = TN.wall, len = s1 - s0, N = Math.round(len / 5);
    // the bore's cross-section: from the left foot up and over to the right foot
    const prof = [[-W, 0], [-W, 1.3], [-W, 1.5], [-W, TN.h]];
    for (let i = 1; i < 8; i++) { const a = Math.PI * (1 - i / 8); prof.push([Math.cos(a) * W, TN.h + Math.sin(a) * (TN.top - TN.h)]); }
    prof.push([W, TN.h], [W, 1.5], [W, 1.3], [W, 0]);
    const lampK = s => { const x = ((s - s0) % TN.lamp) / TN.lamp - 0.5; return 0.62 + 0.38 * Math.cos(x * Math.PI * 2 + Math.PI) ** 2 * (Math.abs(x) > 0.25 ? 1 : 0.45); };
    for (let i = 0; i < N; i++) {
        const a = s0 + len * i / N, b = s0 + len * (i + 1) / N, m = (a + b) / 2;
        const day = Math.max(1 - (m - s0) / 26, 1 - (s1 - m) / 26, 0), k = Math.min(1.12, lampK(m) + day * 0.45);
        for (let j = 0; j < prof.length - 1; j++) {
            const [d0, y0] = prof[j], [d1, y1] = prof[j + 1], my = (y0 + y1) / 2;
            const base = my < 1.35 ? "#8d5a35" : my < 1.5 ? "#3a2c24" : my < TN.h ? "#e8c98f" : "#b98f5c";      // (a tiled dado, warm tiles, the vault)
            const tile = my < TN.h && my > 1.5 ? 0.94 + 0.06 * ((i + j) % 2) : 1;
            I.face(F.P(a, d0, y0), F.P(b, d0, y0), F.P(b, d1, y1), F.P(a, d1, y1), mix("#1a1210", base, Math.min(1, k * tile * (my < 1.5 ? 0.8 : my > TN.h ? 0.62 : 0.86))));
        }
        // the pavement from the shoulder to the wall
        for (const sd of [1, -1]) I.face(F.P(a, sd * 8.7, 0.06), F.P(b, sd * 8.7, 0.06), F.P(b, sd * W, 0.12), F.P(a, sd * W, 0.12), mix("#1a1210", "#97806a", k * 0.7));
    }
    for (let s = s0 + 6; s < s1; s += TN.lamp) for (const sd of [1, -1]) {      // the lamps: two rows up in the vault
        const d = sd * W * 0.62, y = TN.h + (TN.top - TN.h) * 0.74;
        I.face(F.P(s - 1.5, d - 0.35, y), F.P(s + 1.5, d - 0.35, y), F.P(s + 1.5, d + 0.35, y), F.P(s - 1.5, d + 0.35, y), "#fff3c4");
    }
    // the hill over it: from each portal's wall up and over, down to the fields at the sides
    const top = (u, v) => {
        const s = s0 + len * u, d = (v * 2 - 1) * TN.wide, x = Math.abs(d) / TN.wide;
        const along = Math.sin(Math.PI * Math.min(1, Math.max(0, 0.16 + u * 0.68))), side = 1 - sm(0.12, 1, x);
        const y = (10.4 * (1 - sm(0.16, 0.62, x)) + (TN.hill - 10.4) * along * side * (u > 0.001 && u < 0.999 ? sm(0, 0.2, Math.min(u, 1 - u)) : 0)) + (h2(Math.round(u * 40), Math.round(v * 40)) - 0.5) * 1.6 * side * (u > 0.02 && u < 0.98 ? 1 : 0) - (x > 0.97 ? 0.6 : 0);
        return F.P(s, d, Math.max(-0.6, y));
    };
    const GR = ["#5f9d45", "#6aa84d", "#578f40", "#74ab4f"];
    B.grid(low ? 12 : 22, low ? 16 : 26, top, (u, v) => { const x = Math.abs(v * 2 - 1); return h2(u * 91, v * 57) > 0.86 && x < 0.6 ? "#8c7f70" : GR[Math.floor(h2(u * 37, v * 71) * 4) % 4]; });
    // the two portals: a stone front with the bore cut out, a string course, wing walls, the name
    for (const [s, out] of [[s0, -1], [s1, 1]]) {
        const st = ["#a89a86", "#a29481", "#ae9f8b"], H = 11.4, bw = 30, n = prof.length - 1, S = s + out * 0.05;
        for (let j = 0; j < n; j++) {
            const [d0, y0] = prof[j], [d1, y1] = prof[j + 1];
            if (Math.abs(d1 - d0) > 0.01) B.face(F.P(S, d0, y0), F.P(S, d1, y1), F.P(S, d1, H), F.P(S, d0, H), st[j % 3]);
            // the ring of cut stones round the mouth
            const q = 1.13, r = (d, y) => [d * q, y > TN.h ? TN.h + (y - TN.h) * 1.22 : y];
            const [e0, z0] = r(d0, y0), [e1, z1] = r(d1, y1);
            B.face(F.P(s + out * 0.5, d0, y0), F.P(s + out * 0.5, d1, y1), F.P(s + out * 0.5, e1, z1), F.P(s + out * 0.5, e0, z0), j % 2 ? "#cdbfa8" : "#8d7e6a");
            B.face(F.P(s, d0, y0), F.P(s + out * 0.5, d0, y0), F.P(s + out * 0.5, d1, y1), F.P(s, d1, y1), "#7f725f");
        }
        for (const sd of [1, -1]) for (let k = 0; k < 6; k++) {        // the front's shoulders, stepping down
            const d0 = W + (bw - W) * k / 6, d1 = W + (bw - W) * (k + 1) / 6, h0 = H - k * 1.15;
            for (let c = 0; c < 4; c++) B.face(F.P(S, sd * d0, h0 * c / 4), F.P(S, sd * d1, h0 * c / 4), F.P(S, sd * d1, h0 * (c + 1) / 4), F.P(S, sd * d0, h0 * (c + 1) / 4), st[(k + c) % 3]);
            const a = F.P(s, sd * d0, 0), b = F.P(s, sd * d1, 0); B.beam(a[0], a[2], b[0], b[2], h0, 1.3, 0.5, "#cdbfa8");
        }
        const a = F.P(s, -W, 0), b = F.P(s, W, 0); B.beam(a[0], a[2], b[0], b[2], H, 1.5, 0.7, "#cdbfa8");
        const [x, , z] = F.P(s + out * 0.62, 0), h = F.h(s);
        B.quad(x, 9.75, z, out < 0 ? h + Math.PI : h, 10.4, 2.6, SIGN.tunnel);
    }
    // trees up on the hill
    if (!low) for (let i = 0; i < 46; i++) {
        const u = 0.06 + h2(i, 1) * 0.88, v = 0.5 + (h2(i, 2) - 0.5) * 0.9, [x, y, z] = top(u, v), k = 0.8 + h2(i, 3) * 0.6;
        if (h2(i, 4) < 0.5) { B.add("cone", x, y + 0.5, z, i, 1.9 * k, 5.4 * k, 1.9 * k, "#2f7a44", 0.1, () => h2(i, 5)); }
        else { B.add("cyl", x, y - 0.4, z, 0, 0.24, 2.6 * k, 0.24, "#6b4a33"); B.add("ico0", x, y + 3.4 * k, z, i, 2.2 * k, 2 * k, 2.2 * k, ["#4f9a3c", "#5aa845", "#c8762e"][i % 3], 0.12, () => h2(i, 6)); }
    }
    const inn = mesh(I, inside(), "landmark-tunnel-inside", false);
    return { meshes: [mesh(B, solid(), "landmark-tunnel"), inn] };
}
/** The daylight at the far end: a soft bright veil in each mouth that thins out as she comes to it. */
export function glare() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(TN.wall * 2, TN.top + 0.4).translate(0, TN.top / 2, 0), new THREE.MeshBasicMaterial({ color: "#fff4dc", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
    m.name = "landmark-glare"; m.renderOrder = 4; m.visible = false;
    return m;
}

// ── 🌉 Cholent Creek: the ground is cut open (highwaylook/ground.js › uHwCut), the road goes over it ──
/** The bank's wander: 0 under the bridge, up to ~11 m further out. The ground's shader uses the same line. */
export const wander = d => Math.sin(d * 0.021) * 11 * sm(16, 70, Math.abs(d));
export function river(F, s0, s1, low) {
    const B = new Builder(), mid = (s0 + s1) / 2, h = F.h(mid), [ox, , oz] = F.P(mid, 0), fx = Math.sin(h), fz = Math.cos(h), rx = -Math.cos(h), rz = Math.sin(h), H = RV.half;
    const at = (d, a, y) => [ox + rx * d + fx * a, y, oz + rz * d + fz * a];
    const lat = []; for (let d = 0; d <= RV.far; d += d < 90 ? 7.5 : 40) { lat.push(d); if (d) lat.unshift(-d); }
    const D = RV.depth, bankAt = (sg, d, k, i) => { const w = sg * H + wander(d), n = (h2(i, k * 7 + sg) - 0.5) * (k && k < 3 ? 2 : 0); return at(d, w - sg * (RV.bank * k / 3 + n), k === 0 ? 0.0 : k === 3 ? -D - 0.6 : -D * [0, 0.34, 0.86][k] + n * 0.25); };
    for (const sg of [1, -1]) for (let i = 0; i < lat.length - 1; i++) for (let k = 0; k < 3; k++)
        B.face(bankAt(sg, lat[i], k, i), bankAt(sg, lat[i + 1], k, i + 1), bankAt(sg, lat[i + 1], k + 1, i + 1), bankAt(sg, lat[i], k + 1, i), [["#5f9d45", "#6aa84d"], ["#7d6a4c", "#8b7756"], ["#a08e6c", "#b39f7a"]][k][(i + k) % 2]);
    // boulders + reeds at the water's edge
    for (let i = 0; i < (low ? 14 : 44); i++) {
        const sg = i % 2 ? 1 : -1, d = (h2(i, 9) - 0.5) * 260, [x, y, z] = at(d, sg * H + wander(d) - sg * (10.5 + h2(i, 8) * 4), -D), k = 0.7 + h2(i, 7) * 1.5;
        if (Math.abs(d) < 14) continue;
        if (i % 3) B.add("ico0", x, y + 0.2, z, i, k * 1.2, k * 0.8, k, ["#8c8478", "#9a9184", "#7a7368"][i % 3], 0.14, () => h2(i, 4));
        else for (let q = 0; q < 5; q++) B.add("cone", x + h2(i, q) * 1.6, y - 0.1, z + h2(q, i) * 1.6, q, 0.09, 1.6 + h2(q, i + 2), 0.09, "#6f8f3a");
    }
    // the deck: its edges, a pavement, the parapets
    const n = Math.round((s1 - s0 + 12) / 6), a0 = s0 - 6, st = (s1 - s0 + 12) / n;
    for (let i = 0; i < n; i++) {
        const a = a0 + i * st, b = a + st;
        for (const sd of [1, -1]) {
            B.face(F.P(a, sd * 8.7, 0.05), F.P(b, sd * 8.7, 0.05), F.P(b, sd * 10.1, 0.12), F.P(a, sd * 10.1, 0.12), "#b9b2a6");
            B.face(F.P(a, sd * 10.1, 0.12), F.P(b, sd * 10.1, 0.12), F.P(b, sd * 10.1, -1.7), F.P(a, sd * 10.1, -1.7), i % 2 ? "#2d6f78" : "#317a84");
            B.face(F.P(a, sd * 10.1, -1.7), F.P(b, sd * 10.1, -1.7), F.P(b, 0, -1.7), F.P(a, 0, -1.7), "#4b5a5e");
            const p = F.P(a, sd * 9.8), q = F.P(b, sd * 9.8);
            for (const y of [0.45, 0.95]) B.beam(p[0], p[2], q[0], q[2], y, 0.12, 0.13, "#d9e2e3");
            B.add("box", p[0], 0, p[2], F.h(a), 0.16, 1.15, 0.16, "#d9e2e3");
        }
    }
    for (const s of [mid - H * 0.45, mid + H * 0.45]) { const [x, , z] = F.P(s, 0); B.add("box", x, -D - 1, z, F.h(s), 17, D - 0.6, 2.4, "#a39a8c"); B.add("box", x, -2.3, z, F.h(s), 20, 0.7, 3.2, "#b5ac9d"); }
    // the two steel arches over it, their hangers, the braces between them
    const M = low ? 14 : 22, ribY = t => 4 * RV.arch * t * (1 - t) + 0.3, teal = ["#2f8e98", "#37a0ab"];
    for (const sd of [1, -1]) for (let i = 0; i < M; i++) {
        const t0 = i / M, t1 = (i + 1) / M, a = F.P(s0 + (s1 - s0) * t0, sd * RV.rib), b = F.P(s0 + (s1 - s0) * t1, sd * RV.rib), y0 = ribY(t0), y1 = ribY(t1), w = 0.42, th = 0.62;
        const off = (p, e, y) => [p[0] + rx * e, y, p[2] + rz * e];
        for (const [e0, e1, u0, u1, c] of [[-w, w, th, th, 1], [-w, w, -th, -th, 0], [-w, -w, -th, th, 0], [w, w, -th, th, 0]]) B.face(off(a, e0, y0 + u0), off(b, e0, y1 + u0), off(b, e1, y1 + u1), off(a, e1, y0 + u1), teal[c]);
        if (i) B.add("box", a[0], 0, a[2], F.h(s0), 0.13, y0, 0.13, "#d9e2e3");
    }
    for (let i = 2; i < M - 1; i++) { const t = i / M, y = ribY(t); if (y < 8.4 || (low && i % 2)) continue; const s = s0 + (s1 - s0) * t, a = F.P(s, -RV.rib), b = F.P(s, RV.rib); B.beam(a[0], a[2], b[0], b[2], y - 0.2, 0.45, 0.45, teal[0]);
        const t2 = (i + 1) / M, y2 = ribY(t2); if (!low && y2 > 8.4) { const c = F.P(s0 + (s1 - s0) * t2, i % 2 ? RV.rib : -RV.rib), d = i % 2 ? a : b; B.face([d[0], y, d[2]], [c[0], y2, c[2]], [c[0], y2 + 0.3, c[2]], [d[0], y + 0.3, d[2]], teal[1]); } }
    for (const [s, o] of [[s0, -1], [s1, 1]]) { const [x, , z] = F.P(s + o * 7, 12.2); B.add("box", x - rx * 2, 0, z - rz * 2, F.h(s), 0.16, 2.2, 0.16, "#8b9197"); B.add("box", x + rx * 2, 0, z + rz * 2, F.h(s), 0.16, 2.2, 0.16, "#8b9197"); B.quad(x, 2.6, z, o < 0 ? F.h(s) + Math.PI : F.h(s), 5.4, 1.35 * 2, SIGN.creek); }
    // a rowboat with a fisherman who has caught nothing since 1998
    { const [x, , z] = at(34, -14, 0), y = -D + 0.05, r = h + 0.7; B.add("box", x, y - 0.25, z, r, 1.5, 0.55, 3.6, "#9b5a2e"); B.add("box", x, y + 0.1, z, r, 1.2, 0.22, 3.2, "#5f3a1f"); B.add("cyl", x, y + 0.25, z, 0, 0.3, 0.8, 0.3, "#2f5fa8"); B.add("ico0", x, y + 1.3, z, 0, 0.24, 0.27, 0.24, "#e8b98d"); B.add("cyl12", x, y + 1.45, z, 0, 0.42, 0.07, 0.42, "#e6cf8a"); B.add("cyl", x, y + 1.5, z, 0, 0.22, 0.18, 0.22, "#e6cf8a"); B.beam(x, z, x + rx * 2.6, z + rz * 2.6, y + 1.0, 0.05, 0.05, "#3a2a1c"); }
    const wg = new THREE.PlaneGeometry(RV.far * 2, H * 2 + 26).rotateX(-Math.PI / 2), wm = new THREE.Mesh(wg, water());
    wm.position.set(ox, -D, oz); wm.rotation.y = h + Math.PI; wm.name = "landmark-water"; wm.receiveShadow = true;
    return { meshes: [mesh(B, solid(), "landmark-river"), wm], cut: { x: ox, z: oz, fx, fz } };
}

// ── 🌬️ the wind farm ──
export function windfarm(F, s0, s1, low) {
    const B = new Builder(), hubs = [];
    const spots = [[0.02, -78], [0.2, 96], [0.36, -120], [0.55, 74], [0.72, -84], [0.97, 118]];
    for (const [u, d] of spots) {
        const [x, , z] = F.P(s0 + (s1 - s0) * u, d);
        B.add("cyl12", x, 0, z, 0, 1.5, 0.8, 1.5, "#c9cdd0"); B.add("cyl12", x, 0.6, z, 0, 0.78, 34, 0.78, "#eef1f3"); B.add("box", x, 33.8, z, 0.4, 1.7, 1.7, 4.4, "#dfe4e7");
        hubs.push([x + Math.sin(0.4) * 2.5, 34.7, z + Math.cos(0.4) * 2.5]);
    }
    const K = new Builder(); K.add("ico0", 0, 0, 0, 0, 0.8, 0.8, 0.8, "#dfe4e7");
    const bg = K.geometry(), parts = [bg];
    for (let i = 0; i < 3; i++) { const Q = new Builder(); Q.face([-0.55, 0.5, 0], [0.7, 2.5, 0.12], [0.18, 16.5, 0], [-0.12, 16.5, 0], "#f6f8f9"); Q.face([-0.55, 0.5, 0], [-0.62, 3, -0.1], [-0.12, 16.5, 0], [0, 9, 0], "#e3e8ea"); const g = Q.geometry(); g.rotateZ(i * Math.PI * 2 / 3); parts.push(g); }
    const P = [], C = [], U = [], N = []; for (const g of parts) { P.push(...g.attributes.position.array); C.push(...g.attributes.color.array); U.push(...g.attributes.uv.array); N.push(...g.attributes.normal.array); }
    const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); G.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); G.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); G.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
    const inst = new THREE.InstancedMesh(G, solid(), hubs.length); inst.name = "landmark-blades"; inst.frustumCulled = false; inst.castShadow = false;
    return { meshes: [mesh(B, solid(), "landmark-wind"), inst], blades: inst, hubs };
}

// ── 🥒🍲🥯 the giants ──
function plinth(B, x, z, h, key, w = 7.4) {
    const fx = Math.sin(h), fz = Math.cos(h);
    B.add("box", x, 0, z, h, 8.4, 1.1, 8.4, "#b7ab98"); B.add("box", x, 1.1, z, h, 7.4, 0.35, 7.4, "#cdbfa8");
    for (const o of [-1, 1]) B.add("box", x + fx * 6.4 + fz * o * (w / 2 - 0.5), 0, z + fz * 6.4 - fx * o * (w / 2 - 0.5), h, 0.22, 1.6, 0.22, "#6d5a45");
    B.add("box", x + fx * 6.4, 1.05, z + fz * 6.4, h, w + 0.4, 3.9, 0.18, "#6d5a45");
    B.quad(x + fx * 6.52, 3.0, z + fz * 6.52, h, w, w / 2, SIGN[key]);
}
export function giant(id, F, s, d) {
    const B = new Builder(), [x, , z] = F.P(s, d), H = F.h(s), h = H + Math.PI - Math.sign(d) * 0.42;      // (facing her coming up the road, turned in toward it)
    const fx = Math.sin(h), fz = Math.cos(h), lx = Math.cos(h), lz = -Math.sin(h), at = (a, b, y) => [x + lx * a + fx * b, y, z + lz * a + fz * b];
    plinth(B, x, z, h, id);
    const lathe = (rings, n, col, cx = 0, cz = 0) => { for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n; k++) { const q = j => j / n * Math.PI * 2, p = (r, j) => at(cx + r[2] + Math.cos(q(j)) * r[0], cz + Math.sin(q(j)) * r[0], r[1]); B.face(p(rings[i], k), p(rings[i], k + 1), p(rings[i + 1], k + 1), p(rings[i + 1], k), col(i, k)); } };
    if (id === "pickle") {
        const R = []; for (let i = 0; i <= 14; i++) { const t = i / 14; R.push([2.7 * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.05 + t * 0.95)), 0.55), 1.4 + t * 13.6, Math.sin(t * 2.6) * 1.5 - 0.6]); }
        lathe(R, 14, (i, k) => (h2(i, k) > 0.8 ? "#a8cf5c" : k % 2 ? "#6aa63a" : "#79b645"));
        for (let i = 0; i < 46; i++) { const r = R[1 + (i % 12)], q = h2(i, 2) * 6.28, p = at(r[2] + Math.cos(q) * r[0], Math.sin(q) * r[0], r[1]); B.add("ico0", p[0], p[1], p[2], i, 0.34, 0.26, 0.34, "#a3d05a"); }
        // sunglasses, a smile, arms on its hips
        for (const o of [-1, 1]) { const p = at(1.0 + o * 1.05, 2.72, 10.7); B.add("box", p[0], p[1], p[2], h, 1.75, 1.15, 0.3, "#17191d"); const q = at(1.0 + o * 1.05 - 0.35, 2.9, 11.2); B.add("box", q[0], q[1], q[2], h, 0.35, 0.35, 0.06, "#9fc6e8"); const e = at(0.6 + o * 3.5, 0.3, 7.2), f = at(0.6 + o * 2.6, 1.0, 5.4); B.add("ico0", e[0], e[1], e[2], 0, 0.6, 0.6, 0.6, "#79b645"); B.add("ico0", f[0], f[1], f[2], 0, 0.55, 0.55, 0.55, "#ffffff"); const m = at(0.6 + o * 2.9, 0.2, 8.2); B.add("ico0", m[0], m[1], m[2], 0, 0.5, 0.9, 0.5, "#79b645"); }
        const br = at(1.0, 2.8, 11.35); B.add("box", br[0], br[1], br[2], h, 3.7, 0.24, 0.24, "#17191d");
        for (let i = 0; i < 6; i++) { const t = (i / 5 - 0.5) * 2, p = at(1.0 + t * 1.0, 2.75, 8.9 + t * t * 0.55); B.add("box", p[0], p[1], p[2], h, 0.5, 0.26, 0.24, "#24331c"); }
    } else if (id === "pot") {
        lathe([[0.1, 1.5, 0], [4.0, 1.5, 0], [4.4, 2.6, 0], [4.4, 7.6, 0], [4.7, 7.9, 0], [4.7, 8.3, 0], [4.2, 8.3, 0], [4.1, 7.7, 0]], 18, (i, k) => (i === 2 ? (k % 2 ? "#c23b2a" : "#cd4632") : i === 4 || i === 5 ? "#e9ddc6" : "#a93324"));
        const [cx, , cz] = at(0, 0, 0); B.add("cyl12", cx, 7.3, cz, 0, 4.15, 0.35, 4.15, "#8a5526");
        for (let i = 0; i < 26; i++) { const q = i * 2.4, r = 0.5 + 3.3 * Math.sqrt(h2(i, 3)), p = at(Math.cos(q) * r, Math.sin(q) * r, 7.6); B.add("ico0", p[0], p[1], p[2], i, 0.55, 0.32, 0.5, ["#d8a85a", "#e8d3a0", "#b5652f", "#a43d2a"][i % 4]); }
        for (const o of [-1, 1]) { const p = at(o * 5.1, 0, 6.2); B.add("box", p[0], p[1], p[2], h, 1.1, 0.5, 1.8, "#3a3a3e"); }
        const l0 = at(1.4, -1, 7.8), l1 = at(3.4, -2.2, 13.4); for (let i = 0; i < 8; i++) { const t = i / 7; B.add("ico0", l0[0] + (l1[0] - l0[0]) * t, 7.8 + 5.6 * t, l0[2] + (l1[2] - l0[2]) * t, 0, 0.3, 0.5, 0.3, "#c99a5b"); }
        for (const o of [-1, 1]) { const p = at(o * 1.5, 4.35, 5.4); B.add("cyl12", p[0], p[1], p[2], 0, 0.01, 0.01, 0.01, "#fff"); B.add("ico0", p[0], p[1], p[2], 0, 0.62, 0.75, 0.62, "#ffffff"); const q = at(o * 1.5, 4.9, 5.35); B.add("ico0", q[0], q[1], q[2], 0, 0.26, 0.36, 0.26, "#201a17"); }
    } else {
        const R = 4.6, r = 1.9, n = 26, m = 10, P = (i, j) => { const a = i / n * 6.2832, b = j / m * 6.2832, q = R + Math.cos(b) * r; return at(Math.cos(a) * q, Math.sin(b) * r * 0.9, 1.5 + R + r + Math.sin(a) * q); };
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) B.face(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), ["#c98a3f", "#d39a4c", "#bf7d35"][(i * 3 + j) % 3]);
        for (let i = 0; i < 80; i++) { const a = h2(i, 1) * 6.28, b = 0.4 + h2(i, 2) * 2.3, q = R + Math.cos(b) * r * 1.02, p = at(Math.cos(a) * q, Math.sin(b) * r * 0.93, 1.5 + R + r + Math.sin(a) * q); B.add("ico0", p[0], p[1], p[2], i, 0.17, 0.24, 0.12, i % 5 ? "#f5e7bd" : "#2a241d"); }
    }
    return { meshes: [mesh(B, flood(), "landmark-" + id)], trunks: [[0, d, 5.2]], top: at(0, 0, 9) };
}
