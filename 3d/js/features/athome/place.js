// features/athome/place.js — HER APARTMENT AS THE STILL PICTURE NEEDS IT: the regular game's three rooms (realestate/rooms.js) with the regular game's furniture (the kit, decor's pieces), but seen from
// the window's side: the wall with the big window stands where the lens is (it isn't drawn, it only throws its bars on the floor), and the door to the hall is in the back wall.
// (In the regular game one looks from the hall toward the window. What she owns is the same in both; where it stands isn't.)
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rooms, kit, W, D, WALL } from "../realestate/rooms.js";
import { slotById } from "../decor/data.js";
import { buildOption } from "../decor/props.js";
import { registerModels } from "../../models.js";
import { gfx } from "../../core/quality.js";
registerModels({ homesKit: "homes_kit" });
export const NEED = ["homesKit"];
export const CX = [-W, 0, W], FRONT = D / 2, BACK = -D / 2;
/** Where a piece can stand in the living room, from the left at the back wall round to the window; ry: what it turns its face to. */
export const PLACES = [{ x: -1.55, z: -2.05, ry: 0 }, { x: 1.15, z: -2.2, ry: 0 }, { x: -2.3, z: 0.1, ry: Math.PI / 2 }, { x: 0.1, z: -0.35, ry: 0 }, { x: 2.3, z: 0.1, ry: -Math.PI / 2 }];
/** The window's middle, width and height in each room (the living room's as in apartments/flat.js › windowOf). */
export const WINDOWS = [{ x: CX[0], y: 1.55, w: 1.9, h: 1.5, n: 2 }, { x: -0.15, y: 1.55, w: 4.3, h: 1.7, n: 4 }, { x: CX[2], y: 1.55, w: 1.9, h: 1.5, n: 2 }];
/** The sun: from over the lens's left shoulder, through the window. */
export const SUN = new THREE.Vector3(-2.6, 6.4, 9.2);

/** An object of the regular game, stood on its own feet at 0, 0, 0 (a picture: its back on the wall, its middle at 0). */
export function stand(o, wall = false) {
    const g = new THREE.Group(); g.add(o); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), at = wall ? new THREE.Vector3(c.x, c.y, b.min.z) : new THREE.Vector3(c.x, b.min.y, c.z); o.position.sub(at); b.translate(at.negate()); g.userData.box = b; g.traverse(m => { if (m.isMesh) { m.castShadow = !wall; m.receiveShadow = true; } }); return g;
}
const own = (R, o) => { o.traverse(m => { if (m.isMesh && m.geometry && m.userData.ownGeometry) R.own(m.geometry); }); return o; };
const tint = (R, o, c) => { const M = {}; o.traverse(m => { if (!m.isMesh || !c[m.material.name]) return; const n = m.material.name; m.material = M[n] || (M[n] = R.own(m.material.clone())); m.material.color.set(c[n]); }); return o; };
export const couch = (R, id) => () => { const c = slotById("couch").opts.find(o => o.id === id).couch; return stand(tint(R, kit("Couch"), { Fabric: c.fab, Cushion: c.cush })); };
export const piece = (R, slot, id) => () => stand(own(R, buildOption("inside", slot, id)), slot === "art");
export const fromKit = n => () => stand(kit(n), n === "Picture" || n === "Poster");

/** What the sun comes through. cx: the rooms' middles, windows: like WINDOWS, from the left. → { shade, patch } */
export function makeShade(R, g, cx, windows) {
    // the front wall with its windows, and a ceiling: never drawn, only there for the light. Whatever stands round the house, the room is lit the same
    const L = [], box = (x0, x1, y0, y1, z0, z1) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); L.push(b); }, X0 = cx[0] - W / 2 - 0.1, X1 = cx[cx.length - 1] + W / 2 + 0.1, z0 = FRONT, z1 = FRONT + 0.1; let x = X0;
    for (const w of windows) { const a = w.x - w.w / 2, b = w.x + w.w / 2, lo = w.y - w.h / 2, hi = w.y + w.h / 2; box(x, a, -0.1, WALL + 0.2, z0, z1); box(a, b, -0.1, lo, z0, z1); box(a, b, hi, WALL + 0.2, z0, z1); for (let i = 1; i < w.n; i++) box(a + i * w.w / w.n - 0.035, a + i * w.w / w.n + 0.035, lo, hi, z0, z1); box(a, b, w.y + 0.18, w.y + 0.24, z0, z1); x = b; } box(x, X1, -0.1, WALL + 0.2, z0, z1); box(X0, X1, WALL + 0.1, WALL + 0.2, BACK - 0.3, z1); box(X0 - 0.1, X0, 0, WALL + 0.2, BACK - 0.3, z1); box(X1, X1 + 0.1, 0, WALL + 0.2, BACK - 0.3, z1);
    const shade = new THREE.Mesh(R.own(mergeGeometries(L, false)), R.own(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }))); shade.castShadow = true; shade.name = "Shade"; g.add(shade);
    // LOW has no shadows: there the sun on the floor is drawn, a few pale panes; and a soft dark spot under each thing (one.js › spots)
    let patch = null; if (!gfx.T.shadows) { const S = SUN, P = [], on = (px, py) => [px - S.x / S.z * (py * S.z / S.y), 0.012, FRONT - py * S.z / S.y]; for (const w of windows) for (let i = 0; i < w.n; i++) for (const [a, b] of [[w.y - w.h / 2, w.y + 0.18], [w.y + 0.24, w.y + w.h / 2]]) { const q = w.w / w.n, l = w.x - w.w / 2 + i * q + 0.035, r = l + q - 0.07, c = [on(l, a), on(r, a), on(r, b), on(l, b)]; if (c[2][2] < BACK) continue; for (const k of [0, 1, 2, 0, 2, 3]) P.push(...c[k]); } const b = R.own(new THREE.BufferGeometry()); b.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); patch = new THREE.Mesh(b, R.own(new THREE.MeshBasicMaterial({ color: "#FFDFA0", transparent: true, opacity: 0.30, depthWrite: false, blending: THREE.AdditiveBlending }))); patch.name = "SunPatch"; g.add(patch); }
    return { shade, patch };
}
/** The rooms. R = { own(x), add(o), cols, spots, data, scene }: → { g, sun(light), patch } */
export function makePlace(R) {
    const g = new THREE.Group(); g.name = "Place"; const list = [], B = rooms({ own: R.own, add: o => { list.push(o); g.add(o); }, cols: [], spots: {}, data: {} }, 3, { floors: ["#D9D6CE", "#A8764A", "#B58457"], walls: ["#F3EDE0", "#F1E7D6", "#EADFD8"], door: 1 });
    // (the regular game's low front wall and its front door: this is where the lens looks in. The door goes to the back)
    for (const o of list) if (Math.abs(o.position.z - FRONT) < 0.01 && o !== B.door) o.visible = false; B.door.position.set(2.42, 0, BACK + 0.03);
    // one mesh a material instead of one a board
    const by = new Map(); for (const o of list) if (o.isMesh && o.visible) { o.updateMatrix(); const k = o.material; if (!by.has(k)) by.set(k, []); by.get(k).push(o.geometry.clone().applyMatrix4(o.matrix)); o.removeFromParent(); } for (const [m, l] of by) { const q = new THREE.Mesh(R.own(mergeGeometries(l, false)), m); l.forEach(x => x.dispose()); q.receiveShadow = true; q.name = "Rooms"; g.add(q); }
    const { shade, patch } = makeShade(R, g, CX, WINDOWS);
    R.add(g); return { g, B, shade, patch };
}
/** The room's light on a set (core/sets.js): the sun through the window, a warm room. The shadow's box is just as big as the rooms and is the same whatever else stands in the scene. */
export function light(set, k = 1) {
    set.hemi.color.set("#FFF3E2"); set.hemi.groundColor.set("#A98E74"); set.hemi.intensity = 1.25 * k; set.sun.color.set("#FFE2B4"); set.sun.intensity = 3.0 * k; set.keyLevel = 0.5 * k; set.sun.position.copy(SUN); set.sun.target.position.set(0, 0, 0); set.sun.target.updateMatrixWorld();
    const c = set.sun.shadow.camera; Object.assign(c, { left: -10.4, right: 10.4, top: 5.4, bottom: -5.4, near: 2, far: 18 }); c.updateProjectionMatrix(); set.sun.shadow.mapSize.set(2048, gfx.tier === "high" ? 2048 : 1024); set.sun.shadow.normalBias = 0.02; set.sun.shadow.bias = -0.0006; return set;
}
