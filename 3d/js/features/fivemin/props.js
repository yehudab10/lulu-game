// features/fivemin/props.js — the story's own things, built in code: the bulb, the board that faces Midwood, the lit door, the hoist, Mirel.
import * as THREE from "three";
import { ctx } from "../../core/ctx.js";
import { spawnPerson } from "../../core/people.js";
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o));
export const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof m === "string" ? M(m) : m); o.position.set(x, y, z); o.castShadow = true; return o; };
export const cyl = (a, b, h, m, x = 0, y = 0, z = 0, n = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), typeof m === "string" ? M(m) : m); o.position.set(x, y, z); o.castShadow = true; return o; };
/** A bulb the size of a fridge: 1.75 m, standing on its brass. dark = burned out. */
export function bulb(dark = false) {
    const g = new THREE.Group(), R = [[0.19, 0.42], [0.22, 0.55], [0.34, 0.74], [0.5, 0.95], [0.58, 1.2], [0.55, 1.42], [0.4, 1.62], [0.2, 1.73], [0.001, 1.75]].map(p => new THREE.Vector2(...p));
    const glass = new THREE.Mesh(new THREE.LatheGeometry(R, 28), dark ? M("#1a1714", { roughness: 0.35 }) : new THREE.MeshStandardMaterial({ color: "#f3f1e4", roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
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
/** Mirel, 83: a mustard coat with big buttons, collar up, red hair, a handbag. */
export function mirel() {
    const p = spawnPerson("npcWoman", { colors: { Top: "#C9962B", Bottom: "#B98724", Hair: "#A8452A", Tights: "#4a3b34", Shoes: "#3a2620" } }), o = p.obj, b = M("#6b3f1d");
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.33, 0.62, 16, 1, true), M("#C9962B", { side: THREE.DoubleSide })); coat.position.y = 0.72; coat.name = "coat"; const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 18), M("#A97A1C")); collar.rotation.x = Math.PI / 2; collar.position.y = 1.27;
    const btn = new THREE.Group(); for (let i = 0; i < 4; i++) { const k = cyl(0.032, 0.032, 0.02, b, 0, 1.14 - i * 0.15, 0.2 + i * 0.028, 10); k.rotation.x = Math.PI / 2; btn.add(k); }
    const bag = new THREE.Group(); bag.add(box(0.26, 0.19, 0.1, "#5a2a22"), box(0.05, 0.03, 0.03, "#d9b45a", 0, 0.1, 0.05)); const h = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 14, Math.PI), M("#5a2a22")); h.position.y = 0.095; bag.add(h); bag.name = "bag"; bag.position.set(0.31, 0.72, 0.06);
    const stand = new THREE.Group(); stand.add(coat, btn); o.add(stand, collar, bag); o.scale.setScalar(0.95); p.extra = { stand, bag, collar };
    p.pose5 = sit => { stand.visible = !sit; bag.position.set(sit ? 0 : 0.31, sit ? 0.78 : 0.72, sit ? 0.34 : 0.06); }; return p;
}
/** A lantern-lit door in the tower's foot, facing the road; the crane and its rope beside it. */
export function towerFoot() {
    const g = new THREE.Group(), glow = new THREE.MeshBasicMaterial({ color: "#ffd58a" }); g.add(box(1.5, 2.5, 0.35, "#2f3a44", 0, 1.25, 0), box(1.1, 2.1, 0.1, "#6b2f22", 0, 1.1, 0.16), box(0.1, 0.1, 0.08, "#d9b45a", 0.38, 1.1, 0.24)); const l = box(0.22, 0.3, 0.22, glow, 0, 2.75, 0.25); l.castShadow = false; g.add(l);
    const L = new THREE.PointLight("#ffc26a", 14, 13, 1.7); L.position.set(0, 2.7, 0.9); g.add(L); return g;
}
export function hoist() { const g = new THREE.Group(); g.add(box(0.16, 0.16, 3.4, "#33363c", 0, 25.4, 1.2)); const r = cyl(0.03, 0.03, 1, "#c9bd9a", 0, 0, 2.7, 6); r.name = "rope"; g.add(r); return g; }
/** A tree across both lanes, a trestle, a lamp. */
export function fallen() {
    const g = new THREE.Group(), bark = M("#4a3524"), leaf = M("#2f4a2c", { roughness: 1 }); const t = cyl(0.42, 0.62, 17, bark, 0, 0.7, 0, 10); t.rotation.z = Math.PI / 2; g.add(t); for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + (i % 4) * 0.35, 0), leaf); s.position.set(3 + (i * 1.7) % 7.5, 0.9 + (i % 3) * 0.6, ((i * 37) % 9 - 4) * 0.4); s.rotation.set(i, i * 2, i * 3); g.add(s); }
    for (const x of [-4.6, 0, 4.6]) { g.add(box(2.6, 0.3, 0.08, "#e8e2d2", x, 1.0, 2.6), box(0.5, 0.31, 0.085, "#c8372f", x - 0.7, 1.0, 2.6), box(0.5, 0.31, 0.085, "#c8372f", x + 0.7, 1.0, 2.6), box(0.08, 1.1, 0.5, "#8a6a4a", x - 1.1, 0.55, 2.6), box(0.08, 1.1, 0.5, "#8a6a4a", x + 1.1, 0.55, 2.6)); }
    const l = box(0.24, 0.3, 0.24, new THREE.MeshBasicMaterial({ color: "#ffb03a" }), 0, 1.35, 2.6); l.name = "lamp"; g.add(l); return g;
}
export const lit = (g, on) => g.traverse(o => { if (o.isMesh) o.castShadow = on; });
export { M };
