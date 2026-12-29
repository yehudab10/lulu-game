// features/fivemin/props.js — the story's own things, built in code: the bulb, the board that faces Midwood, the lit door, the hoist, Mirel.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o));
export const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "string" ? M(m) : m); o.position.set(x, y, z); o.castShadow = true; return o; };
export const cyl = (a, b, h, m, x = 0, y = 0, z = 0, n = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), typeof m === "string" ? M(m) : m); o.position.set(x, y, z); o.castShadow = true; return o; };
/** A bulb the size of a fridge: 1.75 m, standing on its brass. dark = burned out. */
export function bulb(dark = false) {
    const g = new THREE.Group(), R0 = [[0.19, 0.42], [0.22, 0.55], [0.34, 0.74], [0.5, 0.95], [0.58, 1.2], [0.55, 1.42], [0.4, 1.62], [0.2, 1.73], [0.001, 1.75]]; const C = new THREE.SplineCurve(R0.map(p => new THREE.Vector2(...p))), R = C.getPoints(34); R.forEach(p => { p.x = Math.max(0.001, p.x); });
    const glass = new THREE.Mesh(new THREE.LatheGeometry(R, 40), dark ? M("#1a1714", { roughness: 0.35 }) : new THREE.MeshStandardMaterial({ color: "#f3f1e4", roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
    glass.name = "glass"; glass.castShadow = true; g.add(glass);
    const brass = M("#b98d3e", { metalness: 0.55, roughness: 0.4 }); g.add(cyl(0.21, 0.21, 0.4, brass, 0, 0.24, 0)); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.022, 8, 24), brass); t.rotation.x = Math.PI / 2; t.position.y = 0.1 + i * 0.1; g.add(t); } g.add(cyl(0.09, 0.05, 0.06, "#3a3a3a", 0, 0.02, 0));
    if (!dark) { const f = M("#8a6a3a"); g.add(cyl(0.012, 0.012, 0.6, f, -0.1, 0.75, 0, 6), cyl(0.012, 0.012, 0.6, f, 0.1, 0.75, 0, 6)); const w = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 20, Math.PI), M("#e0a34a")); w.position.y = 1.05; w.name = "wire"; g.add(w); }
    return g;
}
/** The other side of the board: old, painted by hand, one line on it. */
export function board() {
    const c = document.createElement("canvas"); c.width = 768; c.height = 256; const x = c.getContext("2d");
    x.fillStyle = "#6d4a2a"; x.fillRect(0, 0, 768, 256); for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${i % 2 ? "30,18,8" : "190,150,100"},.10)`; x.fillRect(0, (i * 53) % 256, 768, 1 + i % 3); }
    x.fillStyle = "#f1e6c8"; x.textAlign = "center"; x.font = "italic 700 66px Georgia, serif"; const t = "it's on. we checked."; let w = 384 - x.measureText(t).width / 2; x.textAlign = "left"; [...t].forEach((ch, i) => { x.save(); x.translate(w, 150 + Math.sin(i * 1.9) * 5); x.rotate(Math.sin(i * 2.7) * 0.05); x.fillText(ch, 0, 0); x.restore(); w += x.measureText(ch).width; });
    const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4;
    const g = new THREE.Group(), p = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.8), new THREE.MeshStandardMaterial({ map: T, roughness: 0.9, emissive: "#ffffff", emissiveMap: T, emissiveIntensity: 0.16 })); p.position.set(0, 2.5, 0.07); g.add(p, box(5.6, 2.0, 0.1, "#4b321c", 0, 2.5, 0), box(0.18, 2.6, 0.18, "#4b321c", -2.1, 1.0, -0.06), box(0.18, 2.6, 0.18, "#4b321c", 2.1, 1.0, -0.06)); g.rotation.z = -0.02; return g;
}
/** Things that never move, welded: everything plain under `roots` becomes one mesh per kind of surface (a railing of 18 posts was 18 draws, and 18 more for its shadow). `keep`: what goes on moving or gets switched off; `patch`: a last word on each material. */
export function weld(set, roots, keep = [], patch = null) {
    set.scene.updateMatrixWorld(true); const by = new Map(), no = new Set(keep), go = o => { if (no.has(o)) return; for (const c of [...o.children]) go(c); const m = o.material; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(m) || !m.isMeshStandardMaterial || m.map || m.transparent || m.vertexColors || m.emissive.getHex() || o.children.length) return; const k = [m.roughness, m.metalness, m.side, m.flatShading, o.castShadow].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(o); };
    for (const r of roots) go(r); for (const list of by.values()) { if (list.length < 2) continue; const m = list[0].material, mesh = fuse(list.map(o => [o.geometry.clone().applyMatrix4(o.matrixWorld), o.material.color]), { roughness: m.roughness, metalness: m.metalness, side: m.side, flatShading: m.flatShading }); mesh.castShadow = list[0].castShadow; mesh.receiveShadow = true; set.own(mesh.geometry, mesh.material); if (patch) patch(mesh.material); set.scene.add(mesh); for (const o of list) o.removeFromParent(); }
}
/** One mesh out of many, each in its own colour: [[geometry, "#colour"], …]. */
function fuse(list, o = {}) { const gs = list.map(([g, c]) => { const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, C = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.toArray(a, i * 3); q.setAttribute("color", new THREE.BufferAttribute(a, 3)); q.deleteAttribute("uv"); return q; }), m = new THREE.Mesh(mergeGeometries(gs), M("#ffffff", Object.assign({ vertexColors: true }, o))); m.castShadow = true; return m; }
const RED = "#D9381E";
/** Mirel, 83: small, a little bent, bright red hair in set curls, a mustard coat well below the knee, always the handbag. (Lulu's hair may be reddish, too: one tells the two apart by the outline.) */
export const MIREL = { stand: 0.87, sit: 0.79, bend: 0.17 };
export function mirel() {
    const p = spawnPerson("npcWoman", { colors: { Top: "#C9962B", Bottom: "#B98724", Hair: RED, Tights: "#4a3b34", Shoes: "#3a2620" } }), o = p.obj, sk = o.getObjectByName("NpcSkin");
    // (her own bake, nobody else has these colours: the long hair goes up under the curls)
    const g = sk && sk.geometry; if (g && !g.userData.mirel) { g.userData.mirel = 1; const P = g.attributes.position, C = g.attributes.color, c = new THREE.Color(RED); for (let i = 0; i < P.count; i++) if (Math.abs(C.getX(i) - c.r) + Math.abs(C.getY(i) - c.g) + Math.abs(C.getZ(i) - c.b) < 0.02) { const y = P.getY(i); if (y < 1.52) P.setXYZ(i, P.getX(i) * 0.75, 1.52 + (y - 1.52) * 0.12, P.getZ(i) * 0.8); } P.needsUpdate = true; }
    const T = (q, x, y, z, rx = 0) => { if (rx) q.rotateX(rx); return q.translate(x, y, z); }, curls = [];
    for (let i = 0; i < 46; i++) { const y = 1 - (i + 0.5) / 46 * 1.42, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 0.42 && y < 0.62) continue; const s = 0.062 + (i * 7 % 5) * 0.005; curls.push([T(new THREE.IcosahedronGeometry(s, 1), x * 0.205, 1.565 + y * 0.195, z * 0.195 - 0.012), i % 3 ? RED : "#EE5230"]); }
    const btn = []; for (let i = 0; i < 4; i++) btn.push([T(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10), 0, 1.14 - i * 0.16, 0.185 + i * 0.03, Math.PI / 2), "#6b3f1d"]);
    const collar = [[T(new THREE.TorusGeometry(0.13, 0.05, 8, 18), 0, 1.3, 0, Math.PI / 2), "#A97A1C"]], up = fuse([...curls, ...collar]), front = fuse(btn), skirt = new THREE.CylinderGeometry(0.175, 0.34, 0.8, 18, 5, true), coat = new THREE.Mesh(skirt, M("#C9962B", { side: THREE.DoubleSide })); { const q = skirt.attributes.position; for (let i = 0; i < q.count; i++) { const k = Math.max(0, q.getY(i) / 0.8 + 0.5); q.setZ(i, q.getZ(i) * (1 - k * 0.12) + k * k * 0.055); } skirt.computeVertexNormals(); } coat.position.y = 0.66; coat.name = "coat"; coat.castShadow = true;
    const bag = fuse([[T(new THREE.BoxGeometry(0.28, 0.2, 0.1), 0, 0, 0), "#5a2a22"], [T(new THREE.BoxGeometry(0.05, 0.03, 0.03), 0, 0.1, 0.05), "#d9b45a"], [T(new THREE.TorusGeometry(0.08, 0.012, 6, 14, Math.PI), 0, 0.095, 0), "#5a2a22"]]); bag.name = "bag";
    p.limbs.Body.add(up, front); o.add(coat, bag); const own = ["Body", "Arm_L", "Arm_R"].map(k => p.limbs[k]).filter(Boolean).map(n => ({ n, q: n.userData.base.clone(), v: n.userData.basePos.clone() })), hip = new THREE.Vector3(0, 0.82, 0), B = new THREE.Quaternion();
    p.pose5 = sit => { coat.visible = front.visible = !sit; bag.position.set(sit ? 0 : 0.31, sit ? 0.78 : 0.7, sit ? 0.34 : 0.1); o.scale.setScalar(sit ? MIREL.sit : MIREL.stand); B.setFromAxisAngle(new THREE.Vector3(1, 0, 0), sit ? 0 : MIREL.bend); for (const { n, q, v } of own) { n.userData.base.copy(n === p.limbs.Body ? B : q); if (n === p.limbs.Body) n.userData.base.multiply(q); n.userData.basePos.copy(v).sub(hip).applyQuaternion(B).add(hip); if (n.position) n.position.copy(n.userData.basePos); } };
    p.pose5(false); return p;
}
/** What sits on the trunk: the bulb on a board, two red straps over it. */
export function load() {
    const g = new THREE.Group(), b = bulb(); b.scale.setScalar(0.92); g.add(b, box(1.0, 0.1, 0.8, "#8a6a42", 0, -0.02, 0));
    for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.026, 6, 30, Math.PI), M("#c8372f")); s.rotation.y = i ? 0.75 : -0.75; s.scale.set(1, 2.35, 1); s.name = "strap" + i; g.add(s); } return g;
}
/** A tree across both lanes, a trestle, a lamp. */
export function fallen() {
    const g = new THREE.Group(), bark = M("#4a3524"), leaf = M("#2f4a2c", { roughness: 1 }); const t = cyl(0.42, 0.62, 17, bark, 0, 0.7, 0, 10); t.rotation.z = Math.PI / 2; g.add(t); for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + (i % 4) * 0.35, 0), leaf); s.position.set(3 + (i * 1.7) % 7.5, 0.9 + (i % 3) * 0.6, ((i * 37) % 9 - 4) * 0.4); s.rotation.set(i, i * 2, i * 3); g.add(s); }
    for (const x of [-4.6, 0, 4.6]) { g.add(box(2.6, 0.3, 0.08, "#e8e2d2", x, 1.0, 2.6), box(0.5, 0.31, 0.085, "#c8372f", x - 0.7, 1.0, 2.6), box(0.5, 0.31, 0.085, "#c8372f", x + 0.7, 1.0, 2.6), box(0.08, 1.1, 0.5, "#8a6a4a", x - 1.1, 0.55, 2.6), box(0.08, 1.1, 0.5, "#8a6a4a", x + 1.1, 0.55, 2.6)); }
    const l = box(0.24, 0.3, 0.24, new THREE.MeshBasicMaterial({ color: "#ffb03a" }), 0, 1.35, 2.6); l.name = "lamp"; g.add(l); return g;
}
/** A gull, soaked, who has had enough of flying. .sit(k): wings 0 = shut … 1 = out; .flap(t). */
export function gull() {
    const g = new THREE.Group(), T = (q, x, y, z) => q.translate(x, y, z), W = "#e9ebec", body = fuse([[T(new THREE.SphereGeometry(0.1, 14, 10).scale(0.95, 0.9, 1.75), 0, 0.15, 0), W], [T(new THREE.SphereGeometry(0.066, 12, 9), 0, 0.285, 0.13), W], [new THREE.ConeGeometry(0.02, 0.085, 7).rotateX(Math.PI / 2).translate(0, 0.275, 0.225), "#f0a52c"], [T(new THREE.BoxGeometry(0.09, 0.02, 0.16), 0, 0.15, -0.2), "#3c4148"], [T(new THREE.SphereGeometry(0.0125, 6, 5), 0.05, 0.3, 0.172), "#111"], [T(new THREE.SphereGeometry(0.0125, 6, 5), -0.05, 0.3, 0.172), "#111"], [T(new THREE.CylinderGeometry(0.009, 0.009, 0.09, 5), 0.04, 0.04, 0.01), "#e08a2a"], [T(new THREE.CylinderGeometry(0.009, 0.009, 0.09, 5), -0.04, 0.04, 0.01), "#e08a2a"]]); g.add(body);
    const wings = [-1, 1].map(s => { const h = new THREE.Group(), q = new THREE.PlaneGeometry(0.44, 0.17, 3, 1); { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getX(i) / 0.44 + 0.5; p.setY(i, p.getY(i) * (1 - k * 0.55) - k * 0.07); } } q.rotateX(-Math.PI / 2).translate(0.22, 0, 0); if (s < 0) q.scale(-1, 1, 1); const m = new THREE.Mesh(q, M("#aeb6bd", { side: THREE.DoubleSide })); m.castShadow = true; h.add(m); h.position.set(s * 0.075, 0.2, 0); g.add(h); return h; });
    const set_ = (up, back) => wings.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.set(0, s * back, s * up, "YXZ"); });
    return { obj: g, sit(k) { set_(-1.35 + k * 1.75, 1.15 * (1 - k)); }, flap(t) { set_(0.15 + Math.sin(t * 15) * 0.75, 0.05); } };
}
export const lit = (g, on) => g.traverse(o => { if (o.isMesh) o.castShadow = on; });
export { M };
