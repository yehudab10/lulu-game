// features/space/moon/shared-light.js: 🧑‍🚀 somebody a few steps away: the flight suit with a tenth of its corners, arms and legs that turn at the shoulder and the hip, her hair, her color where hers is red. Any number of them in one draw,
// and one more draw for those so far off that they are a few dots. The nearest are whole people (shared-folk.js); the change is made where nobody sees it.
import * as THREE from "three";
import { POSES } from "../orbit/actor.js";
import { roomMat } from "../orbit/room.js";
import { PAINT } from "../data.js";
import { EM, POSE } from "./shared-puppet.js";
import { now } from "./shared-net.js";

const HIP = 0.80, SHO = 1.31, _c = new THREE.Color(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
/** part 0 the body, 1 her left leg, 2 the right one, 3 the left arm, 4 the right one. mark 1 her hair, 2 her color */
class Bag {
    constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.i = []; }
    v(x, y, z, a, b, c, col, part, mark) { this.p.push(x, y, z); this.n.push(a, b, c); this.c.push(col.r, col.g, col.b); this.k.push(part, mark); return this.p.length / 3 - 1; }
    /** Bands from the top down: [y, rx, rz, color, mark] each to the next one's y */
    tube(R, seg, part, X = 0, Z = 0) { for (let r = 0; r < R.length - 1; r++) { const [y0, a0, b0, hex, mark = 0] = R[r], [y1, a1, b1] = R[r + 1]; _c.set(hex); const l = (a0 - a1) / Math.max(0.02, y0 - y1) * -1; for (let s = 0; s < seg; s++) { const q = [s, s + 1].map(k => { const t = k / seg * Math.PI * 2, x = Math.sin(t), z = Math.cos(t), w = 1 / Math.hypot(1, l); return [this.v(X + x * a0, y0, Z + z * b0, x * w, l * w, z * w, _c, part, mark), this.v(X + x * a1, y1, Z + z * b1, x * w, l * w, z * w, _c, part, mark)]; }); this.i.push(q[0][0], q[0][1], q[1][0], q[1][0], q[0][1], q[1][1]); } } return this; }
    add(g, hex, part, mark, m) { g.applyMatrix4(m); const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3; _c.set(hex); for (let i = 0; i < P.count; i++) this.v(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), _c, part, mark); if (g.index) for (const i of g.index.array) this.i.push(b + i); else for (let i = 0; i < P.count; i++) this.i.push(b + i); g.dispose(); return this; }
}
const at = (x, y, z, a = 1, b = a, c = a, rx = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(a, b, c));
/** d: 0 a few dots, 1 the lightest phones, 2 the ones between, 3 the strongest */
function figure(d) {
    const B = new Bag(), { cream, tomato, teal, mustard, steel, ink } = PAINT, n = [4, 6, 8, 9][d], l = [3, 4, 5, 6][d], a = [3, 3, 4, 5][d], b = [0, 6, 8, 10][d], h = [0, 4, 6, 7][d];
    if (d) B.tube([[1.45, 0.075, 0.08, cream], [1.395, 0.14, 0.115, cream], [1.31, 0.205, 0.15, cream], [1.03, 0.214, 0.180, tomato, 2], [0.97, 0.214, 0.19, cream], [0.62, 0.245, 0.174, tomato, 2], [0.55, 0.25, 0.172, tomato]], n, 0); else B.tube([[1.38, 0.17, 0.14, cream], [0.55, 0.25, 0.17, cream]], n, 0);
    for (const s of [1, -1]) {
        const g = s > 0 ? 1 : 2, x = s * 0.104; if (d) { B.tube([[0.82, 0.10, 0.115, teal], [0.36, 0.105, 0.112, cream], [0.26, 0.105, 0.11, tomato, 2], [0.215, 0.097, 0.10, ink], [0.02, 0.085, 0.10, ink]], l, g, x); B.add(new THREE.BoxGeometry(0.17, 0.11, 0.29), ink, g, 0, at(x, 0.055, 0.052)); } else B.tube([[0.82, 0.10, 0.11, teal], [0.36, 0.10, 0.11, cream], [0.2, 0.1, 0.12, ink], [0, 0.1, 0.15, ink]], l, g, x);
        const w = s * 0.236; if (d) B.tube([[1.392, 0.004, 0.004, cream], [1.345, 0.082, 0.09, cream], [1.265, 0.09, 0.098, tomato, 2], [1.232, 0.088, 0.094, cream], [1.10, 0.082, 0.086, teal], [0.96, 0.076, 0.08, steel], [0.93, 0.072, 0.076, teal], [0.80, 0.05, 0.06, teal]].filter((q, i) => d > 1 || i !== 5), a, g + 2, w); else B.tube([[1.36, 0.08, 0.09, cream], [1.08, 0.08, 0.08, teal], [0.80, 0.05, 0.05, teal]], a, g + 2, w);
    }
    // her head: the face in front, the hair round it and down her neck, the collar of the bubble; the box on her back
    if (d) {
        B.add(new THREE.SphereGeometry(1, b, h), "#F2C7A5", 0, 0, at(0, 1.565, 0.045, 0.130, 0.142, 0.118)); B.add(new THREE.SphereGeometry(1, b, h), "#fff", 0, 1, at(0, 1.632, -0.012, 0.172, 0.150, 0.172)); B.add(new THREE.SphereGeometry(1, d > 2 ? 8 : d > 1 ? 7 : 5, d > 2 ? 5 : d + 2), "#fff", 0, 1, at(0, 1.47, -0.075, 0.150, 0.17, 0.085));
        for (const s of [1, -1]) B.add(new THREE.CircleGeometry(0.021, d > 1 ? 6 : 4), "#2A1C16", 0, 0, at(s * 0.048, 1.572, 0.166)); B.tube([[1.425, 0.16, 0.16, steel], [1.40, 0.215, 0.215, steel], [1.365, 0.20, 0.20, steel]], [0, 7, 8, 10][d], 0);
        B.add(new THREE.BoxGeometry(0.36, 0.38, 0.15), cream, 0, 0, at(0, 1.10, -0.262)); B.add(new THREE.BoxGeometry(0.31, 0.12, 0.16), tomato, 0, 2, at(0, 1.35, -0.262)); for (const s of [1, -1]) B.add(new THREE.CylinderGeometry(0.058, 0.058, 0.46, [0, 4, 5, 6][d], 1, true), s > 0 ? mustard : steel, 0, 0, at(s * 0.10, 1.14, -0.352));
    } else { B.add(new THREE.OctahedronGeometry(0.17), "#fff", 0, 1, at(0, 1.58, -0.02)); B.add(new THREE.PlaneGeometry(0.2, 0.2), "#F2C7A5", 0, 0, at(0, 1.56, 0.12)); B.add(new THREE.PlaneGeometry(0.34, 0.5), mustard, 0, 0, at(0, 1.14, -0.30, 1, 1, 1, Math.PI)); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(B.n, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(B.c, 3)); g.setAttribute("aK", new THREE.Float32BufferAttribute(B.k, 2)); g.setIndex(B.i); return g;
}
const TURN = `attribute vec2 aK; attribute vec3 iH, iA; attribute vec4 iP; vec3 turned(vec3 v, float o) { float a = aK.x < 0.5 ? 0.0 : aK.x < 1.5 ? iP.x : aK.x < 2.5 ? iP.y : aK.x < 3.5 ? iP.z : iP.w, h = (aK.x < 2.5 ? ${HIP.toFixed(2)} : ${SHO.toFixed(2)}) * o, c = cos(a), s = sin(a); v.y -= h; v = vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); v.y += h; return v; }`;
/** Very pale or very dark cars still leave a color that is seen on cream */
export function accent(hex, out) { const h = { h: 0, s: 0, l: 0 }; out.set(hex).getHSL(h); return out.setHSL(h.h, Math.min(1, h.s * 1.05), Math.max(0.26, Math.min(0.52, h.l))); }

/** Hair a few steps away: black hair before a black sky would be no hair at all */
export function hairOf(hex, out) { out.set(hex || "#5A3420"); const m = Math.max(out.r, out.g, out.b); if (m >= 0.07) return out; if (m > 0.012) out.multiplyScalar(0.07 / m); else out.addScalar(0.07 - m); return out.addScalar(0.008); }

/** What her limbs do: [left leg, right leg, left arm, right arm] (radians, forward is minus), how far she sinks, how she leans */
const _l = [0, 0, 0, 0]; let _sink = 0, _lean = 0;
function limbs(N, t) {
    const P = POSE[N.act] && POSES[POSE[N.act]], e = N.em && t - N.em.at < EM[N.em.g].s ? EM[N.em.g].a(t - N.em.at) : null, v = Math.min(3.6, N.v || 0); _sink = 0; _lean = 0.05 * v;
    if (P) { _l[0] = P.ThighL[0] + 0.5 * (P.ShinL[0]); _l[1] = P.ThighR[0] + 0.5 * (P.ShinR[0]); _l[2] = P.UpperArmL[0] + 0.5 * P.ForeArmL[0]; _l[3] = P.UpperArmR[0] + 0.5 * P.ForeArmR[0]; _lean = P.Spine[0]; _sink = N.act === "sit" || N.act === "eat" ? 0.66 : N.act === "chair" ? 0.26 : N.act === "plant" || N.act === "catch" ? 0.22 : 0; if (_sink > 0.6) _l[0] = _l[1] = -1.45; }
    else if (N.y > 0.3) { _l[0] = -0.55; _l[1] = -0.15; _l[2] = -0.5; _l[3] = -0.5; } else { const a = Math.sin(N.ph || 0) * 0.62 * Math.min(1, v / 1.6); _l[0] = a; _l[1] = -a; _l[2] = -a * 0.7 - 0.08; _l[3] = a * 0.7 - 0.08; }
    if (e) { if (e.UpperArmL) _l[2] = e.UpperArmL[0] + (e.ForeArmL ? e.ForeArmL[0] * 0.3 : 0); if (e.UpperArmR) _l[3] = e.UpperArmR[0] + (e.ForeArmR ? e.ForeArmR[0] * 0.3 : 0) + (N.em.g === 0 ? 0.16 * Math.sin((t - N.em.at) * 9) : 0); } return _l;
}
/** Metres she walks with one step of each leg */
const PACE = 1.24;
export class Light {
    constructor(G, tier, max = 40) {
        this.G = G; this.max = max; this.m = new THREE.MeshLambertMaterial({ vertexColors: true }); this.m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + TURN).replace("#include <color_vertex>", "#include <color_vertex>\nif (aK.y > 1.5) vColor.rgb = iA; else if (aK.y > 0.5) vColor.rgb = iH;").replace("#include <beginnormal_vertex>", "vec3 objectNormal = turned(normal, 0.0);").replace("#include <begin_vertex>", "vec3 transformed = turned(position, 1.0);"); }; roomMat(this.m, G.L, { id: "moonlight" });
        this.K = [this.kind(figure({ low: 1, high: 3 }[tier] || 2), "Moon_light"), this.kind(figure(0), "Moon_dots")];
    }
    kind(g, name) { const q = n => new THREE.InstancedBufferAttribute(new Float32Array(this.max * n), n), H = q(3), A = q(3), P = q(4); g.setAttribute("iH", H); g.setAttribute("iA", A); g.setAttribute("iP", P); const mesh = new THREE.InstancedMesh(g, this.m, this.max); Object.assign(mesh, { name, count: 0, visible: false, frustumCulled: false }); this.G.obj.add(mesh); return { mesh, g, H, A, P, tris: g.index.count / 3 }; }
    /** near, far = [Walker] ; steps(N, left) a boot came down */
    set(near, far, dt, steps) {
        const t = now(); [near, far].forEach((L, w) => { const { mesh, H, A, P } = this.K[w]; let c = 0; for (const N of L) {
            if (c >= this.max) break; const v = Math.min(4, N.v || 0), was = Math.floor((N.ph || 0) / Math.PI), still = v < 0.25 || N.y > 0.05 || N.act !== "walk"; if (!still) N.ph = (N.ph || 0) + v * dt / PACE * Math.PI * 2; const k = Math.floor((N.ph || 0) / Math.PI); if (k !== was && w === 0 && steps) steps(N, k & 1);
            const a = limbs(N, t), hop = still ? 0 : Math.abs(Math.cos(N.ph)) * 0.05 * Math.min(2, v), y = this.G.h(N.x, N.z) + N.y + hop - _sink; mesh.setMatrixAt(c, _m.compose(_p.set(N.x, y, N.z), _q.setFromEuler(_e.set(_lean, N.yaw, 0, "YXZ")), _s)); P.setXYZW(c, a[0] - _lean, a[1] - _lean, a[2], a[3]); hairOf(N.colors.hair, _c); H.setXYZ(c, _c.r, _c.g, _c.b); accent(N.colors.accent, _c); A.setXYZ(c, _c.r, _c.g, _c.b); c++; }
        mesh.count = c; mesh.visible = c > 0; if (c) mesh.instanceMatrix.needsUpdate = H.needsUpdate = A.needsUpdate = P.needsUpdate = true; });
    }
    get tris() { return this.K.reduce((s, k) => s + k.tris * k.mesh.count, 0); }
    dispose() { for (const k of this.K) { k.mesh.removeFromParent(); k.g.dispose(); k.mesh.dispose(); } this.m.dispose(); }
}
