// features/story/sea/coarse.js — A CROWD SEEN FROM AFAR: the same people (look/crowd.js) with fewer triangles, reckoned here when they come. Corners that lie in one small cell of the same person, the same cloth and the same limb become one; what is then only a line falls away. All the corners stay where they are and are shared: only the list of triangles is a new one.
// For whoever is never seen close up: the neighbors behind the water, those who are mirrored in a puddle, and on a small phone the people ahead.
import * as THREE from "three";
/** m = the mesh of a crowd, cell in metres → { geo } to put in its place; ask .now() before each picture: people may have been added */
export function coarse(m, cell) {
    const full = m.geometry, geo = new THREE.BufferGeometry(); let from = null;
    const reckon = () => {
        const P = full.attributes.pos4.array, M = full.attributes.mov4.array, W = full.attributes.who.array, I = full.index.array, n = W.length, to = new Uint32Array(n), seen = new Map(), k = 1 / (cell * 10000), q = v => Math.round(v * k) + 512;
        for (let i = 0; i < n; i++) { const o = i * 4, limb = M[o] > 127 ? 1 : M[o + 1] > 127 ? 2 : M[o + 2] > 127 ? 3 : M[o + 3] > 127 ? 4 : 0, id = ((((W[i] * 8 + P[o + 3]) * 5 + limb) * 1024 + q(P[o])) * 1024 + q(P[o + 1])) * 1024 + q(P[o + 2]); let r = seen.get(id); if (r === undefined) seen.set(id, r = i); to[i] = r; }
        const X = new (n > 65535 ? Uint32Array : Uint16Array)(I.length), have = new Set(); let t = 0; for (let i = 0; i < I.length; i += 3) { const a = to[I[i]], b = to[I[i + 1]], c = to[I[i + 2]]; if (a === b || b === c || a === c) continue; const lo = Math.min(a, b, c), hi = Math.max(a, b, c), id = (lo * 65536 + a + b + c - lo - hi) * 65536 + hi; if (have.has(id)) continue; have.add(id); X[t++] = a; X[t++] = b; X[t++] = c; }
        geo.dispose(); for (const name in full.attributes) geo.setAttribute(name, full.attributes[name]); geo.setIndex(new THREE.BufferAttribute(X.slice(0, t), 1)); geo.boundingSphere = full.boundingSphere;
    };
    return { geo, full, now() { if (full.index && full.index !== from) { from = full.index; reckon(); } return full.index ? geo : full; }, dispose() { geo.dispose(); } };
}
