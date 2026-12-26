// features/space/site/areas.js: 🗺️ the hard things of the place, drawn by area: what she can't see isn't drawn. One bag of corners; every area has its own list of three-corners into it, its big parts first, so one number says how
// far down the list is worth drawing from where the eye is (a part as thick as a finger is nothing from across the field). Nothing is sent to the graphics card while she walks. From far off all of it is one draw.
import * as THREE from "three";

/** Which area a part belongs to, by its middle (the site's metres): the first that says yes. */
export const AREAS = { front: (x, z) => z > 104, pad: (x, z) => z < -28 && x > 8, back: (x, z) => z < -28, shop: (x, z) => x < -40 && z > 50, hangar: x => x < -40, control: (x, z) => x > 14 && z > 40, stand: (x, z) => z > 48, cart: (x, z) => x < -16 && z > 20, middle: () => true };
/** A part of size s is drawn up to s × this many metres. */
export const SEE = { low: 210, medium: 480, high: 950 };
const CAST = 0.3, F = new THREE.Frustum(), M = new THREE.Matrix4(), V = new THREE.Vector3();            // (CAST: thinner than this has no shadow worth a second drawing)

/** One list: L = some of g's parts [[first, count, size, x, y, z, radius] …], the big ones first → a mesh; userData.down(s): only down to size s. What it draws is settled as it is drawn, by whoever's camera draws it (userData.door: a box it can only be seen through). */
export function sieve(g, L, add, name) {
    let n = 0; for (const q of L) n += q[1]; const src = g.index.array, ix = g.attributes.position.count > 65535 ? new Uint32Array(n) : new Uint16Array(n), size = new Float32Array(L.length), upTo = new Uint32Array(L.length), box = new THREE.Box3(); let k = 0;
    L.forEach((q, i) => { ix.set(src.subarray(q[0], q[0] + q[1]), k); k += q[1]; size[i] = q[2]; upTo[i] = k; box.expandByPoint(V.set(q[3] - q[6], q[4] - q[6], q[5] - q[6])).expandByPoint(V.set(q[3] + q[6], q[4] + q[6], q[5] + q[6])); });
    const h = new THREE.BufferGeometry(); for (const id in g.attributes) h.setAttribute(id, g.attributes[id]); h.setIndex(new THREE.BufferAttribute(ix, 1)); h.boundingBox = box; h.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const m = add(h, name), D = m.userData; let at = size.length - 1, cast = 0; while (cast < size.length && size[cast] >= CAST) cast++; const shade = cast ? upTo[cast - 1] : 0; D.n = n; D.box = box;
    m.onBeforeRender = (r, s, cam) => { M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(m.matrixWorld); h.setDrawRange(0, F.setFromProjectionMatrix(M).intersectsBox(D.door || box) ? D.n : 0); };
    m.onBeforeShadow = (r, o, cam, sun) => { M.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse).multiply(m.matrixWorld); h.setDrawRange(0, F.setFromProjectionMatrix(M).intersectsBox(box) ? Math.min(shade, D.n) : 0); }; D.down = s => { while (at > 0 && size[at] < s) at--; while (at < size.length - 1 && size[at + 1] >= s) at++; D.n = upTo[at]; }; return m;
}
/** Big parts first. */
export const bySize = g => g.userData.parts.slice().sort((a, b) => b[2] - a[2]);
/** g: one geometry with userData.parts (parts.js › merge) → a generator, a step an area; the last value = { list, whole, tick(eye, far, d), dispose } */
export function* areas(g, tier, add) {
    const parts = bySize(g), see = SEE[tier] || SEE.medium, L = {}, list = []; for (const id in AREAS) L[id] = []; for (const q of parts) for (const id in AREAS) if (AREAS[id](q[3], q[5])) { L[id].push(q); break; }
    yield; for (const id in L) if (L[id].length) { list.push(sieve(g, L[id], add, "Space_" + id)); yield; } const whole = sieve(g, parts, add, "Space_things"); whole.visible = false; g.setIndex(null); yield;
    return { list, whole, tick(eye, far, d) { whole.visible = far; if (far) whole.userData.down(Math.min(0.5, d / see)); for (const m of list) { m.visible = !far; if (!far) m.userData.down(m.userData.box.distanceToPoint(eye) / see); } } };
}
