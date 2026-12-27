// features/space/site/areas.js: 🗺️ the hard things of the place, drawn by area: what she can't see isn't drawn. One bag of corners; every area has its own list of three-corners into it, its big parts first, so one number says how
// far down the list is worth drawing from where the eye is (a part as thick as a finger is nothing from across the field). Nothing is sent to the graphics card while she walks. From far off all of it is one draw.
import * as THREE from "three";

/** Which area a part belongs to, by its middle (the site's metres): the first that says yes. */
export const AREAS = { front: (x, z) => z > 104, pad: (x, z) => z < -28 && x > 8, back: (x, z) => z < -28, shop: (x, z) => x < -40 && z > 50, hangar: x => x < -40, control: (x, z) => x > 14 && z > 40, stand: (x, z) => z > 48, cart: (x, z) => x < -16 && z > 20, middle: () => true };
/** A part of size s is drawn up to s × this many metres. */
export const SEE = { low: 210, medium: 330, high: 950 };
const CAST = 0.3, F = new THREE.Frustum(), M = new THREE.Matrix4();            // (CAST: thinner than this has no shadow worth a second drawing; 18 m away from the eye, three times that)

/** Can anything in that box throw a shadow into the sun's square (half its side: k)? e: the sun's camera in the box's own metres. The square slid down its rays to the box's foot and to its top: what lies between is where a caster has to stand. */
export function shaded(box, e, k) {
    const up = Math.max(0.05, e[9]); for (const i of [0, 2]) { const s = e[8 + i] / up, r = k * (Math.abs(e[i] - s * e[1]) + Math.abs(e[4 + i] - s * e[5])), a = e[12 + i] - s * (e[13] - box.min.y), b = e[12 + i] - s * (e[13] - box.max.y), n = i ? "z" : "x"; if (Math.max(a, b) + r < box.min[n] || Math.min(a, b) - r > box.max[n]) return false; } return true;
}
/** One list: L = some of g's parts [[first, count, size, x, y, z, radius] …], the big ones first → a mesh; userData.down(s): only down to size s. What it draws is settled as it is drawn, by whoever's camera draws it (userData.door: a box it can only be seen through). */
export function sieve(g, L, add, name) {
    let n = 0; for (const q of L) n += q[1]; const src = g.index.array, ix = g.attributes.position.count > 65535 ? new Uint32Array(n) : new Uint16Array(n), size = new Float32Array(L.length), upTo = new Uint32Array(L.length), box = new THREE.Box3(); let k = 0;
    L.forEach((q, i) => { ix.set(src.subarray(q[0], q[0] + q[1]), k); k += q[1]; size[i] = q[2]; upTo[i] = k; });
    const at0 = g.attributes.position.array, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < n; i++) for (let c = 0, p = ix[i] * 3; c < 3; c++) { const v = at0[p + c]; if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } box.min.fromArray(lo); box.max.fromArray(hi);
    const h = new THREE.BufferGeometry(); for (const id in g.attributes) h.setAttribute(id, g.attributes[id]); h.setIndex(new THREE.BufferAttribute(ix, 1)); h.boundingBox = box; h.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const m = add(h, name), D = m.userData; let at = size.length - 1; const to = c => { let i = 0; while (i < size.length && size[i] >= c) i++; return i ? upTo[i - 1] : 0; }, shade = to(CAST), dim = to(CAST * 3); D.n = n; D.d = 0; D.box = box;
    m.onBeforeRender = (r, s, cam) => { M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(m.matrixWorld); h.setDrawRange(0, F.setFromProjectionMatrix(M).intersectsBox(D.door || box) ? D.n : 0); };
    m.onBeforeShadow = (r, o, cam, sun) => h.setDrawRange(0, shaded(box, M.copy(m.matrixWorld).invert().multiply(sun.matrixWorld).elements, sun.right) ? Math.min(D.d > 18 ? dim : shade, D.n) : 0); D.down = s => { while (at > 0 && size[at] < s) at--; while (at < size.length - 1 && size[at + 1] >= s) at++; D.n = upTo[at]; }; return m;
}
/** Big parts first. */
export const bySize = g => g.userData.parts.slice().sort((a, b) => b[2] - a[2]);
/** g: one geometry with userData.parts (parts.js › merge) → a generator, a step an area; the last value = { list, whole, tick(eye, far, d), dispose } */
export function* areas(g, tier, add) {
    const parts = bySize(g), see = SEE[tier] || SEE.medium, L = {}, list = []; for (const id in AREAS) L[id] = []; for (const q of parts) for (const id in AREAS) if (AREAS[id](q[3], q[5])) { L[id].push(q); break; }
    yield; for (const id in L) if (L[id].length) { list.push(sieve(g, L[id], add, "Space_" + id)); yield; } const whole = sieve(g, parts, add, "Space_things"); whole.visible = false; g.setIndex(null); yield;
    return { list, whole, tick(eye, far, d) { whole.visible = far; if (far) whole.userData.down(Math.min(0.5, d / see)); for (const m of list) { m.visible = !far; if (!far) { const D = m.userData; D.d = D.box.distanceToPoint(eye); D.down(D.d / see); } } } };
}
