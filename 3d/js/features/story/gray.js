// features/story/gray.js — a piece made of plain boxes, straight from a list of measures (the places session's table: { x, z, w, d, h, turn?, y?, color?, ghost? }): what stands there is what she can't
// walk through. heights = ground that isn't flat (solids.js › field). One draw for all boxes, one for the ground. Good enough to try how a street plays before anybody paints it.
import * as THREE from "three";
import { RAD, field } from "./solids.js";
export function* grayPiece({ ground = "#8d877c", size = [40, 40], boxes = [], color = "#a59d90", heights = null }) {
    const H = heights && field(heights), nx = heights ? heights.y[0].length - 1 : 1, nz = heights ? heights.y.length - 1 : 1, plane = heights ? new THREE.PlaneGeometry(nx * heights.step, nz * heights.step, nx, nz).rotateX(-Math.PI / 2).translate(heights.x0 + nx * heights.step / 2, 0, heights.z0 + nz * heights.step / 2) : new THREE.PlaneGeometry(size[0], size[1]).rotateX(-Math.PI / 2);
    if (H) { const P = plane.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, H(P.getX(i), P.getZ(i))); plane.computeVertexNormals(); }
    const root = new THREE.Group(), g = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ color: ground, roughness: 1 })); g.receiveShadow = true; root.add(g); yield;
    const M = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.95 }), Math.max(1, boxes.length)), o = new THREE.Object3D(), c = new THREE.Color(); M.count = boxes.length; M.castShadow = M.receiveShadow = true;
    for (let i = 0; i < boxes.length; i++) { const b = boxes[i]; o.position.set(b.x, (b.y || 0) + b.h / 2, b.z); o.rotation.y = (b.turn || 0) * RAD; o.scale.set(b.w, b.h, b.d); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, c.set(b.color || color)); if (i % 40 === 39) yield; }
    M.frustumCulled = false; root.add(M);
    /** Blocks (by id, or how their ids begin) that aren't drawn in this shot; they are still walls. null = all are. */
    M.name = "blocks"; M.userData.hide = ids => { boxes.forEach((b, i) => { const off = ids && b.id && ids.some(q => b.id.startsWith(q)); o.position.set(b.x, (b.y || 0) + b.h / 2, b.z); o.rotation.y = (b.turn || 0) * RAD; o.scale.set(b.w, b.h, b.d); if (off) o.scale.setScalar(0); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }); M.instanceMatrix.needsUpdate = true; }; return { parts: root, solids: boxes.filter(b => !b.ghost), ...(H ? { height: H } : {}) };
}
/** A room: four walls (1 = the side with a door gap: n e s w), 2.6 m high. */
export function walls(x, z, w, d, door = {}, h = 2.6, t = 0.2) {
    const out = [], side = (cx, cz, len, along, gap) => { const put = (a, b) => { const L = b - a, m = (a + b) / 2; if (L > 0.01) out.push(along ? { x: cx + m, z: cz, w: L, d: t, h } : { x: cx, z: cz + m, w: t, d: L, h }); }; if (gap == null) put(-len / 2, len / 2); else { put(-len / 2, gap - 0.5); put(gap + 0.5, len / 2); } };
    side(x, z - d / 2, w, true, door.n); side(x, z + d / 2, w, true, door.s); side(x - w / 2, z, d, false, door.w); side(x + w / 2, z, d, false, door.e); return out;
}
