// core/thin.js — 🪶 A LIGHTER COPY OF A SHAPE, for where it is drawn small: far off, or as a shadow (ci/polish-home, 2026-12-23).
//   thin(geometry, size, { by }) → a new geometry: corners closer together than `size` m become one (in their middle), and what is left
//   of the triangles between them. Its look stays: corners of another colour or facing another way keep their own colour and
//   normal at the shared place, so edges stay edges and there are no cracks. by: "bone" for a skinned one: corners that hang on another bone
//   are never joined (a hand at the hip stays a hand). Keeps position, normal, color, skinIndex, skinWeight.
//   Choose `size` = about one dot where it will be seen (a car 60 m off: 0.1; a shadow on MEDIUM's map: 0.05).
import * as THREE from "three";
import { Groups } from "./groups.js";

export function thin(g, size, { by = "" } = {}) {
    const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight;
    const n = P.count, I = g.index, m = I ? I.count : n, spot = new Groups(4, n), at = new Int32Array(n), vert = new Groups(5, n), to = new Int32Array(n), L = spot.k, W = vert.k;
    const sum = [], src = [], where = [];      // (a spot's corners added up; a new corner's own first corner; its spot)
    const bone = i => { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const x = SW.getComponent(i, k); if (x > w) { w = x; b = SI.getComponent(i, k); } } return b; };
    const q = x => Math.round(x * 6), bones = by === "bone" && !!SW;
    for (let i = 0; i < n; i++) {
        const px = P.getX(i), py = P.getY(i), pz = P.getZ(i);
        L[0] = Math.floor(px / size); L[1] = Math.floor(py / size); L[2] = Math.floor(pz / size); L[3] = bones ? bone(i) : 0;
        const s = spot.id(); if (s === sum.length) sum.push([0, 0, 0, 0]);
        at[i] = s; const a = sum[s]; a[0] += px; a[1] += py; a[2] += pz; a[3]++;
        W[0] = s; W[1] = -1;
        if (N) { const x = N.getX(i), y = N.getY(i), z = N.getZ(i), ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), big = ax > ay ? (ax > az ? 0 : 2) : ay > az ? 1 : 2; W[1] = big * 2 + ((big === 0 ? x : big === 1 ? y : z) < 0 ? 1 : 0); }
        if (C) { W[2] = q(C.getX(i)); W[3] = q(C.getY(i)); W[4] = q(C.getZ(i)); }
        const w = vert.id(); if (w === src.length) { src.push(i); where.push(s); }
        to[i] = w;
    }
    const out = [], had = new Groups(3, Math.ceil(m / 3) || 1), H = had.k;
    for (let t = 0; t < m; t += 3) {
        const a = I ? I.getX(t) : t, b = I ? I.getX(t + 1) : t + 1, c = I ? I.getX(t + 2) : t + 2, x = at[a], y = at[b], z = at[c];
        if (x === y || y === z || x === z) continue;
        if (x < y && x < z) { H[0] = x; H[1] = y; H[2] = z; } else if (y < z) { H[0] = y; H[1] = z; H[2] = x; } else { H[0] = z; H[1] = x; H[2] = y; } const was = had.n; had.id(); if (had.n === was) continue;      // (the same one twice)
        out.push(to[a], to[b], to[c]);
    }
    const V = src.length, r = new THREE.BufferGeometry(), p = new Float32Array(V * 3);
    for (let i = 0; i < V; i++) { const s = sum[where[i]]; p[i * 3] = s[0] / s[3]; p[i * 3 + 1] = s[1] / s[3]; p[i * 3 + 2] = s[2] / s[3]; }
    r.setAttribute("position", new THREE.BufferAttribute(p, 3));
    for (const k of ["normal", "color", "skinIndex", "skinWeight"]) { const A = g.attributes[k]; if (!A) continue; const s = A.itemSize, a = new A.array.constructor(V * s); for (let i = 0; i < V; i++) for (let j = 0; j < s; j++) a[i * s + j] = A.array[(A.isInterleavedBufferAttribute ? A.data.stride * src[i] + A.offset : src[i] * s) + j]; r.setAttribute(k, new THREE.BufferAttribute(a, s, A.normalized)); }
    r.setIndex(V > 65535 ? new THREE.BufferAttribute(new Uint32Array(out), 1) : new THREE.BufferAttribute(new Uint16Array(out), 1));
    return r;
}
