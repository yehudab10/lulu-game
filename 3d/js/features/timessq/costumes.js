// features/timessq/costumes.js — 🥯 THE COSTUMES, built in code: our own four and nobody else's. SHMUTZ (a big red furry thing with a zipper), THE
// STATUE OF LIVER-TY, CAPTAIN COUGH, THE GIANT BAGEL. Grown-ups in worn-out suits, and it shows: a pin, a bent spike, their own sneakers.
//   makeSuit(id) → { obj, pose({ …}), dispose } — ONE skinned mesh, one draw (six stiff bones: body, head, two arms, two legs)
//   bagelRing()  → the ring alone, to wear over somebody (Lulu, a friend, a stranger: houseitems › addWorn)
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";

const high = () => !!(ctx.gfx && ctx.gfx.tier !== "low");         // (LOW: no shadow of their own, and a coarser build: rounder than it needs to be is half the triangles)

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _n = new THREE.Matrix3(), _v = new THREE.Vector3(), _c = new THREE.Color();
const BODY = 0, HEAD = 1, AL = 2, AR = 3, LL = 4, LR = 5;
const GEO = {}; // unit shapes, shared
const unit = k0 => { const f = high(), k = k0 + (f ? "" : "-"); return GEO[k] || (GEO[k] = shape(k0, f)); }, shape = (k, f) => ( (k === "ball" ? new THREE.SphereGeometry(1, f ? 14 : 9, f ? 10 : 6) : k === "blob" ? new THREE.SphereGeometry(1, f ? 8 : 6, f ? 6 : 4) : k === "cyl" ? new THREE.CylinderGeometry(1, 1, 1, f ? 12 : 8) : k === "cone" ? new THREE.ConeGeometry(1, 1, f ? 8 : 6) : k === "seed" ? new THREE.OctahedronGeometry(1, 0) : k === "spike" ? new THREE.ConeGeometry(1, 1, 4, 1, true) : new THREE.BoxGeometry(1, 1, 1)).toNonIndexed());
const rnd = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };

class Suit {
    constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.piv = [[0, 0, 0], [0, 1.4, 0], [0.3, 1.25, 0], [-0.3, 1.25, 0], [0.13, 0.7, 0], [-0.13, 0.7, 0]]; }
    add(g, bone, color, at, size = [1, 1, 1], rot = [0, 0, 0]) {
        const G = typeof g === "string" ? unit(g) : g.index ? g.toNonIndexed() : g, P = G.attributes.position, N = G.attributes.normal; _c.set(color);
        _m.compose(_p.set(...at), _q.setFromEuler(_e.set(...rot)), _s.set(...(Array.isArray(size) ? size : [size, size, size]))); _n.getNormalMatrix(_m);
        for (let k = 0; k < P.count; k++) { _v.fromBufferAttribute(P, k).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, k).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(_c.r, _c.g, _c.b); this.i.push(bone, 0, 0, 0); }
        return this;
    }
    /** a stick from a to b */
    rod(bone, color, a, b, r0, r1 = r0) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), g = new THREE.CylinderGeometry(r1, r0, l, 10); _q.setFromUnitVectors(_p.set(0, 1, 0), _s.set(dx / l, dy / l, dz / l)); g.applyQuaternion(_q); return this.add(g, bone, color, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); }
    /** tufts of fur over a ball */
    fur(bone, at, size, n, len, cols, seed, skip = null) { if (!high()) { n = Math.round(n * 0.6); len *= 1.2; } for (let k = 0; k < n; k++) { const y = 1 - 2 * (k + 0.5) / n, a = k * 2.39996 + seed, r = Math.sqrt(1 - y * y), d = [Math.cos(a) * r, y, Math.sin(a) * r]; if (skip && skip(d)) continue; const pos = [at[0] + d[0] * size[0], at[1] + d[1] * size[1], at[2] + d[2] * size[2]]; _q.setFromUnitVectors(_p.set(0, 1, 0), _s.set(d[0], d[1] - 0.75, d[2]).normalize()); const e = new THREE.Euler().setFromQuaternion(_q); this.add("spike", bone, cols[k % cols.length], pos, [len * 0.42, len * (0.8 + rnd(k + seed) * 0.6), len * 0.42], [e.x, e.y, e.z]); } return this; }
    geometry(skin = true) { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3)); if (skin) { g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(this.i, 4)); const w = new Float32Array(this.i.length); for (let k = 0; k < w.length; k += 4) w[k] = 1; g.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4)); } return g; }
}
const SKIN = "#F2C9A1", eye = (S, b, x, y, z, r, lookX = 0, lookY = 0, white = "#FFFFFF") => S.add("ball", b, white, [x, y, z], r).add("blob", b, "#17131C", [x + lookX * r, y + lookY * r, z + r * 0.8], r * 0.42);
const shoe = (S, b, x, c, sole = "#FFFFFF") => S.add("ball", b, c, [x, 0.09, 0.05], [0.1, 0.085, 0.17]).add("box", b, sole, [x, 0.02, 0.05], [0.19, 0.045, 0.33]);

/** The ring: a bagel stood on its edge, `y` = its middle; seeds on the front, a schmear that has seen better days. */
function ring(S, b, y, R = 0.6, r = 0.235, seeds = 90) {
    if (!high()) seeds = Math.round(seeds * 0.5);
    const t = new THREE.TorusGeometry(R, r, 12, 26); t.scale(1, 1.04, 0.95); S.add(t, b, "#C98A45", [0, y, 0]);
    const top = new THREE.TorusGeometry(R, r * 0.96, 10, 26); top.scale(1, 1.04, 0.5); S.add(top, b, "#A9692B", [0, y, 0.13]);
    const sch = new THREE.TorusGeometry(R * 0.98, r * 0.5, 8, 26); sch.scale(1.01, 1.05, 1); S.add(sch, b, "#FFF8E7", [0, y, -0.13]);
    for (const [a, l] of [[-0.9, 0.16], [-1.5, 0.24], [-2.3, 0.13]]) S.add("blob", b, "#FFF8E7", [Math.cos(a) * (R + r * 0.8), y + Math.sin(a) * (R + r * 0.8) - l * 0.4, -0.1], [0.07, l, 0.07]);
    for (let k = 0; k < seeds; k++) { const a = rnd(k) * 6.283, u = (rnd(k + 0.5) - 0.5) * 1.7, rr = R + Math.sin(u) * r * 0.9, z = 0.13 + Math.cos(u) * r * 0.5; S.add("seed", b, k % 5 === 0 ? "#2A2230" : k % 7 === 0 ? "#FFFFFF" : "#F4DDA6", [Math.cos(a) * rr, y + Math.sin(a) * rr * 1.04, z], [0.021, 0.042, 0.016], [0, 0, rnd(k + 0.2) * 3]); }
    return S;
}
const face = (S, b, y, z, { skin = SKIN, hair = "#3E2723", nose = skin, tired = true, stub = true } = {}) => {
    S.add("ball", b, skin, [0, y, z], [0.235, 0.25, 0.225]).add("ball", b, hair, [0, y + 0.08, z - 0.035], [0.245, 0.215, 0.225]); for (const s of [-1, 1]) { eye(S, b, s * 0.085, y + 0.02, z + 0.19, 0.042, s * -0.1, tired ? -0.25 : 0); if (tired) S.add("ball", b, skin, [s * 0.085, y + 0.045, z + 0.195], [0.05, 0.03, 0.045]); S.add("box", b, hair, [s * 0.085, y + 0.095, z + 0.205], [0.08, 0.02, 0.02], [0, 0, s * (tired ? -0.25 : 0.1)]); }
    S.add("ball", b, nose, [0, y - 0.03, z + 0.235], [0.04, 0.038, 0.04]).add("box", b, "#7A3B30", [0, y - 0.115, z + 0.2], [0.09, 0.016, 0.02]); if (stub) S.add("ball", b, "#C9A184", [0, y - 0.13, z + 0.06], [0.19, 0.12, 0.155]);
};

const BUILD = {
    shmutz() {
        const S = new Suit(), R = "#C62828", F = ["#D32F2F", "#B71C1C", "#E53935", "#A31515"]; S.piv[HEAD] = [0, 1.5, 0]; S.piv[AL] = [0.44, 1.28, 0]; S.piv[AR] = [-0.44, 1.28, 0]; S.piv[LL] = [0.2, 0.55, 0]; S.piv[LR] = [-0.2, 0.55, 0];
        S.add("ball", BODY, R, [0, 0.98, 0], [0.53, 0.6, 0.45]); S.fur(BODY, [0, 0.98, 0], [0.5, 0.57, 0.42], 210, 0.17, F, 1, d => d[2] > 0.72 && Math.abs(d[0]) < 0.52 && d[1] < 0.55);
        S.add("ball", BODY, "#FF8A65", [0, 0.92, 0.14], [0.33, 0.42, 0.335]); for (let k = 0; k < 8; k++) S.add("box", BODY, "#90A4AE", [0, 0.62 + k * 0.082, 0.47 - Math.abs(k - 3.5) ** 2 * 0.007], [0.05, 0.045, 0.02]); S.rod(BODY, "#ECEFF1", [0.1, 1.16, 0.45], [0.2, 1.22, 0.42], 0.012); S.add("blob", BODY, "#ECEFF1", [0.1, 1.16, 0.45], 0.024);
        S.add("ball", HEAD, R, [0, 1.75, 0], [0.42, 0.4, 0.38]); S.fur(HEAD, [0, 1.75, 0], [0.4, 0.38, 0.36], 150, 0.15, F, 5, d => d[2] > 0.55 && d[1] < 0.35 && Math.abs(d[0]) < 0.62);
        S.add("ball", HEAD, "#3B0A16", [0, 1.63, 0.2], [0.27, 0.15, 0.21]); S.add("box", HEAD, "#FFF3D6", [0.08, 1.735, 0.385], [0.07, 0.09, 0.03], [0, 0, 0.08]); for (const s of [-1, 1]) S.add("blob", HEAD, "#FFFFFF", [s * 0.055, 1.64, 0.385], 0.026).add("blob", HEAD, "#17131C", [s * 0.055, 1.64, 0.41], 0.012);        // (somebody is in there)
        eye(S, HEAD, 0.15, 2.06, 0.2, 0.135, 0.25, 0.1); eye(S, HEAD, -0.15, 2.03, 0.22, 0.105, -0.35, -0.3); S.add("ball", HEAD, "#4A148C", [0, 2.165, 0.3], [0.25, 0.04, 0.055], [0.3, 0, -0.1]);
        S.add("cone", HEAD, "#FBC02D", [0.3, 2.16, 0], [0.075, 0.28, 0.075], [0, 0, -0.4]); S.add("cyl", HEAD, "#FBC02D", [-0.29, 2.08, 0], [0.07, 0.07, 0.07], [0, 0, 0.4]);
        for (const [b, s] of [[AL, 1], [AR, -1]]) { S.rod(b, R, [s * 0.44, 1.28, 0], [s * 0.52, 0.8, 0.02], 0.13, 0.12); S.fur(b, [s * 0.48, 1.04, 0], [0.12, 0.27, 0.12], 46, 0.12, F, 8 + s); if (s > 0) S.add("ball", b, "#FFFFFF", [s * 0.53, 0.72, 0.03], [0.11, 0.12, 0.1]).add("blob", b, "#FFFFFF", [s * 0.44, 0.74, 0.08], 0.05); else S.add("ball", b, SKIN, [s * 0.53, 0.75, 0.03], [0.065, 0.08, 0.06]).add("cyl", b, "#ECEFF1", [s * 0.52, 0.81, 0.02], [0.075, 0.04, 0.075]); }
        for (const [b, s] of [[LL, 1], [LR, -1]]) { S.rod(b, R, [s * 0.2, 0.55, 0], [s * 0.2, 0.28, 0], 0.16, 0.15); S.fur(b, [s * 0.2, 0.4, 0], [0.15, 0.15, 0.15], 30, 0.12, F, 20 + s); S.rod(b, "#7E57C2", [s * 0.2, 0.3, 0], [s * 0.2, 0.1, 0], 0.075); shoe(S, b, s * 0.2, "#ECEFF1", "#B0BEC5"); }
        return S;
    },
    liverty() {
        const S = new Suit(), G = "#7DB8A2", D = "#5E9A85", K = "#A6D3C1"; S.piv[HEAD] = [0, 1.48, 0]; S.piv[AL] = [0.27, 1.36, 0]; S.piv[AR] = [-0.27, 1.36, 0]; S.piv[LL] = [0.13, 0.6, 0]; S.piv[LR] = [-0.13, 0.6, 0];
        S.add(new THREE.CylinderGeometry(0.25, 0.44, 1.2, 16), BODY, G, [0, 0.78, 0]); S.add("ball", BODY, G, [0, 1.36, 0], [0.29, 0.15, 0.2]); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; S.rod(BODY, k % 2 ? D : "#8FC7B2", [Math.sin(a) * 0.26, 1.3, Math.cos(a) * 0.24], [Math.sin(a) * 0.45, 0.2, Math.cos(a) * 0.45], 0.022, 0.03); }
        S.rod(BODY, D, [0.27, 1.42, 0.08], [-0.33, 0.78, 0.3], 0.07, 0.06); S.add("box", BODY, "#FFF59D", [0.14, 1.02, 0.36], [0.15, 0.1, 0.02], [-0.16, 0, 0.1]);      // (the price tag's still on)
        S.add("cyl", BODY, K, [0, 1.47, 0], [0.085, 0.14, 0.085]); face(S, HEAD, 1.7, 0.0, { skin: K, hair: D, stub: false }); for (const s of [-1, 1]) S.add("box", HEAD, "#20242A", [s * 0.09, 1.725, 0.235], [0.145, 0.085, 0.03]); S.add("box", HEAD, "#20242A", [0, 1.745, 0.24], [0.06, 0.02, 0.02]);
        S.add(new THREE.CylinderGeometry(0.275, 0.262, 0.1, 18), HEAD, "#9AD2BC", [0, 1.86, -0.02], [1, 1, 1], [-0.2, 0, 0]); for (let k = 0; k < 7; k++) { const a = (k - 3) * 0.36, bent = k === 5; S.add("cone", HEAD, "#9AD2BC", [Math.sin(a) * 0.36, 1.9 + Math.cos(a) * 0.23, 0.02], [0.048, bent ? 0.2 : 0.32, 0.03], [bent ? 1.1 : 0, 0, -a]); }
        S.rod(AR, G, [-0.27, 1.36, 0], [-0.31, 0.98, 0], 0.1, 0.13); S.rod(AR, K, [-0.31, 0.98, 0], [-0.32, 0.82, 0], 0.045); S.add("ball", AR, K, [-0.32, 0.79, 0], [0.055, 0.07, 0.055]);
        S.rod(AR, "#C9A227", [-0.32, 0.92, 0], [-0.32, 0.5, 0], 0.032, 0.026); S.add("cone", AR, "#C9A227", [-0.32, 0.46, 0], [0.1, 0.12, 0.1]); S.add("ball", AR, "#7B4A3A", [-0.32, 0.37, 0], [0.115, 0.1, 0.115]).add("blob", AR, "#8D5A48", [-0.29, 0.32, 0.03], 0.07); S.rod(AR, "#FFF8E1", [-0.32, 0.36, 0], [-0.32, 0.16, 0], 0.008); S.add("blob", AR, "#E53935", [-0.32, 0.17, 0], 0.03);     // (upside down: she holds it up. A scoop of liver, a toothpick, an olive)
        S.rod(AL, G, [0.27, 1.36, 0], [0.31, 0.98, 0.02], 0.1, 0.13); S.rod(AL, K, [0.31, 0.98, 0.02], [0.31, 0.82, 0.04], 0.045); S.add("ball", AL, K, [0.31, 0.79, 0.05], [0.055, 0.07, 0.055]); S.add("box", AL, "#CFE8DD", [0.27, 0.86, 0.12], [0.05, 0.4, 0.28]).add("box", AL, "#4E6E62", [0.243, 0.93, 0.12], [0.01, 0.03, 0.2]).add("box", AL, "#4E6E62", [0.243, 0.86, 0.12], [0.01, 0.03, 0.2]).add("box", AL, "#4E6E62", [0.243, 0.79, 0.12], [0.01, 0.03, 0.14]);
        for (const [b, s] of [[LL, 1], [LR, -1]]) { S.rod(b, K, [s * 0.13, 0.6, 0], [s * 0.13, 0.1, 0], 0.06); shoe(S, b, s * 0.13, "#EC407A"); }
        return S;
    },
    cough() {
        const S = new Suit(), Y = "#FBC02D", B = "#1565C0", R = "#D32F2F"; S.piv[HEAD] = [0, 1.5, 0]; S.piv[AL] = [0.33, 1.38, 0]; S.piv[AR] = [-0.33, 1.38, 0]; S.piv[LL] = [0.12, 0.78, 0]; S.piv[LR] = [-0.12, 0.78, 0];
        S.add("ball", BODY, Y, [0, 1.2, 0], [0.31, 0.3, 0.2]); S.rod(BODY, Y, [0, 1.15, 0], [0, 0.82, 0], 0.22, 0.2); for (const s of [-1, 1]) { S.add("ball", BODY, "#FFD54F", [s * 0.12, 1.3, 0.13], [0.14, 0.11, 0.09]); for (let k = 0; k < 3; k++) S.add("ball", BODY, "#FFD54F", [s * 0.065, 1.14 - k * 0.1, 0.175], [0.062, 0.048, 0.035]); }     // (foam. All of it)
        S.add("ball", BODY, R, [0, 0.8, 0], [0.225, 0.15, 0.2]).add("cyl", BODY, "#FFFFFF", [0, 0.93, 0], [0.222, 0.05, 0.195]); S.add("box", BODY, "#FFFFFF", [0, 1.32, 0.215], [0.17, 0.12, 0.05]).add("box", BODY, "#4FC3F7", [0, 1.32, 0.243], [0.12, 0.03, 0.01]).add("cone", BODY, "#FFFFFF", [0, 1.41, 0.215], [0.05, 0.1, 0.02]);      // (the emblem's a box of tissues)
        const cape = new THREE.CylinderGeometry(0.3, 0.52, 1.02, 10, 3, true, Math.PI * 0.68, Math.PI * 0.64); S.add(cape, BODY, B, [0, 0.97, 0.02]); const back = cape.clone(); back.scale(-0.985, 1, 0.985); S.add(back, BODY, "#0D47A1", [0, 0.97, 0.02]); S.add("ball", BODY, R, [0, 1.47, 0.02], [0.17, 0.08, 0.16]); S.rod(BODY, R, [0.1, 1.45, 0.14], [0.17, 1.12, 0.22], 0.05, 0.065);
        face(S, HEAD, 1.72, 0, { nose: "#E53935" }); S.add("box", HEAD, B, [0, 1.745, 0.205], [0.3, 0.085, 0.035]); for (const s of [-1, 1]) S.add("ball", HEAD, "#FFFFFF", [s * 0.085, 1.745, 0.225], [0.045, 0.03, 0.012]).add("blob", HEAD, "#17131C", [s * 0.08, 1.735, 0.238], 0.014);
        for (const [b, s] of [[AL, 1], [AR, -1]]) { S.add("ball", b, "#FFD54F", [s * 0.35, 1.34, 0], [0.1, 0.12, 0.1]); S.rod(b, Y, [s * 0.35, 1.36, 0], [s * 0.4, 0.95, 0], 0.075, 0.06); S.add("ball", b, R, [s * 0.41, 0.88, 0], [0.075, 0.095, 0.07]).add("cyl", b, R, [s * 0.4, 0.96, 0], [0.085, 0.07, 0.085]); } S.add("cone", AR, "#FFFFFF", [-0.42, 0.79, 0.03], [0.08, 0.13, 0.05], [2.8, 0, 0.3]);
        for (const [b, s] of [[LL, 1], [LR, -1]]) { S.rod(b, Y, [s * 0.12, 0.8, 0], [s * 0.13, 0.3, 0], 0.085, 0.07); S.rod(b, "#37474F", [s * 0.13, 0.36, 0], [s * 0.13, 0.08, 0], 0.1, 0.095); S.add("ball", b, "#37474F", [s * 0.13, 0.08, 0.06], [0.1, 0.085, 0.17]); }
        return S;
    },
    bagel() {
        const S = new Suit(), T = "#8D6E63"; S.piv[HEAD] = [0, 1.4, 0]; S.piv[AL] = [0.62, 1.22, 0]; S.piv[AR] = [-0.62, 1.22, 0]; S.piv[LL] = [0.15, 0.72, 0]; S.piv[LR] = [-0.15, 0.72, 0];
        ring(S, BODY, 1.36); S.rod(BODY, T, [0, 1.1, -0.05], [0, 0.66, -0.02], 0.2, 0.18); face(S, HEAD, 1.4, 0.06, { hair: "#5D4037" }); S.add("ball", HEAD, "#ECEFF1", [0, 1.62, 0.05], [0.12, 0.03, 0.12]);
        for (const [b, s] of [[AL, 1], [AR, -1]]) { S.rod(b, T, [s * 0.62, 1.22, 0], [s * 0.78, 0.86, 0.03], 0.062, 0.055); S.add("ball", b, "#FFFFFF", [s * 0.81, 0.79, 0.04], [0.085, 0.1, 0.075]).add("blob", b, "#FFFFFF", [s * 0.73, 0.82, 0.08], 0.04); }
        for (const [b, s] of [[LL, 1], [LR, -1]]) { S.rod(b, T, [s * 0.15, 0.72, 0], [s * 0.15, 0.1, 0], 0.085, 0.06); S.add("blob", b, SKIN, [s * 0.15, 0.4, 0.045], [0.035, 0.05, 0.03]); shoe(S, b, s * 0.15, "#4E342E"); }
        return S;
    },
};
export const SUITS = Object.keys(BUILD);          // (the four hustlers; whoever comes after this line has a file of his own: corners.js)
/** The singing cowboy. It's cold. He is wearing every coat he owns. */
BUILD.cowboy = () => {
    const S = new Suit(), C = ["#6D4C41", "#37474F", "#B71C1C", "#F9A825", "#1B5E20", "#4527A0"]; S.piv[HEAD] = [0, 1.5, 0]; S.piv[AL] = [0.42, 1.3, 0]; S.piv[AR] = [-0.42, 1.3, 0]; S.piv[LL] = [0.15, 0.6, 0]; S.piv[LR] = [-0.15, 0.6, 0];
    C.forEach((c, k) => { const y0 = 0.42 + k * 0.1, r = 0.56 - k * 0.045; S.add(new THREE.CylinderGeometry(0.3, r, 1.36 - y0, 16, 1, true), BODY, c, [0, (1.36 + y0) / 2, 0]); S.add(new THREE.TorusGeometry(0.33 - k * 0.022, 0.06, 6, 16), BODY, c, [0, 1.3 + k * 0.035, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); });
    S.add("ball", BODY, "#4527A0", [0, 1.34, 0], [0.3, 0.12, 0.24]); for (let k = 0; k < 4; k++) S.add("blob", BODY, "#FFD54F", [0, 0.98 + k * 0.1, 0.41 - k * 0.025], 0.028);
    face(S, HEAD, 1.72, 0, { hair: "#8D6E63", tired: false }); S.add("ball", HEAD, "#6D4C41", [0, 1.655, 0.235], [0.13, 0.035, 0.04]);
    S.add("ball", HEAD, "#EFE3CF", [0, 1.885, 0], [0.44, 0.035, 0.36]); S.add(new THREE.CylinderGeometry(0.2, 0.245, 0.23, 14), HEAD, "#EFE3CF", [0, 1.98, 0]); S.add(new THREE.CylinderGeometry(0.25, 0.252, 0.045, 14), HEAD, "#8E1F1B", [0, 1.905, 0]);
    // the guitar hangs across him (three strings; he had four)
    const wood = "#C97B33"; S.add("ball", BODY, wood, [-0.13, 0.93, 0.5], [0.23, 0.2, 0.07]).add("ball", BODY, wood, [0.12, 0.99, 0.5], [0.17, 0.15, 0.065]).add("cyl", BODY, "#2A1A12", [-0.02, 0.96, 0.565], [0.065, 0.02, 0.065], [Math.PI / 2, 0, 0]); S.rod(BODY, "#5D4037", [0.2, 1.01, 0.52], [0.72, 1.2, 0.5], 0.035, 0.03); S.add("box", BODY, "#3E2723", [0.78, 1.225, 0.5], [0.13, 0.085, 0.04], [0, 0, 0.35]); for (const d of [-0.015, 0, 0.015]) S.rod(BODY, "#ECEFF1", [-0.2, 0.89 + d, 0.575], [0.74, 1.215 + d, 0.54], 0.003);
    for (const [b, s] of [[AL, 1], [AR, -1]]) { S.rod(b, "#4527A0", [s * 0.4, 1.32, 0], [s * 0.46, 0.92, 0], 0.13, 0.12); S.rod(b, "#1B5E20", [s * 0.46, 0.95, 0], [s * 0.47, 0.85, 0], 0.115, 0.11); S.add("ball", b, SKIN, [s * 0.47, 0.8, 0], [0.065, 0.075, 0.06]); }
    for (const [b, s] of [[LL, 1], [LR, -1]]) { S.rod(b, "#1565C0", [s * 0.15, 0.62, 0], [s * 0.15, 0.2, 0], 0.1, 0.09); S.rod(b, "#8D4B12", [s * 0.15, 0.32, 0], [s * 0.15, 0.08, 0], 0.095); S.add("ball", b, "#8D4B12", [s * 0.15, 0.07, 0.07], [0.09, 0.075, 0.18]); }
    return S;
};
export const HIGH = { shmutz: 2.35, liverty: 2.3, cough: 2.1, bagel: 2.25, cowboy: 2.25 };

const GEOS = new Map(); let mat = null, ringMat = null;
const material = () => mat || (mat = new THREE.MeshLambertMaterial({ vertexColors: true }));
/** One costume with somebody in it. pose({ walk, armL, armR, armLz, armRz, legL, legR, lean, turn, y, headX, headY }) — radians, arms 0 = down, − = forward / up. */
export function makeSuit(id) {
    let G = GEOS.get(id); if (!G) { const S = BUILD[id](); GEOS.set(id, G = { g: S.geometry(), piv: S.piv }); }
    const bones = G.piv.map((p, i) => { const b = new THREE.Bone(); b.position.set(...(i ? p : [0, 0, 0])); return b; }); for (let i = 1; i < 6; i++) bones[0].add(bones[i]);
    const m = new THREE.SkinnedMesh(G.g, material()); m.name = "TimesSqSuit_" + id; m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.25, 0), 1.7); m.castShadow = high();      // (its own sphere: three.js would measure every bone)
    const obj = new THREE.Group(); obj.add(m); const [body, head, al, ar, ll, lr] = bones;
    return {
        id, obj, mesh: m, high: HIGH[id], tris: G.g.attributes.position.count / 3,
        pose(o = {}) { body.position.y = o.y || 0; body.rotation.set(o.lean || 0, o.turn || 0, o.sway || 0); head.rotation.set(o.headX || 0, o.headY || 0, o.headZ || 0); al.rotation.set(o.armL || 0, 0, o.armLz || 0); ar.rotation.set(o.armR || 0, 0, o.armRz || 0); ll.rotation.x = o.legL || 0; lr.rotation.x = o.legR || 0; },
        dispose() { obj.removeFromParent(); m.skeleton.dispose(); },
    };
}
let RING = null;
/** The bagel alone, to wear: her face looks out of the hole. (Shared geometry: remove it from its parent, never dispose it.) */
export function bagelRing() { if (!RING) { const S = new Suit(); ring(S, 0, 0, 0.58, 0.22, 80); RING = S.geometry(false); ringMat = new THREE.MeshLambertMaterial({ vertexColors: true }); } const m = new THREE.Mesh(RING, ringMat); m.name = "TimesSqBagel"; m.position.set(0, 1.5, 0); m.castShadow = high(); const g = new THREE.Group(); g.add(m); return g; }
/** The square is gone: its suits' shapes go too (the ring stays: a friend may have it on anywhere). */
export function dropSuits() { for (const G of GEOS.values()) G.g.dispose(); GEOS.clear(); if (mat) { mat.dispose(); mat = null; } }
