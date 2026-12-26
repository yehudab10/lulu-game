// features/space/ways/props.js: 🧰 the things the ways are played with, built in code: the floor with the brooms on it, the tail that hangs over it, the coach's chair, the wall of buttons, the long suit… Only while a scene needs them.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PAINT as P } from "../data.js";
import { board, font } from "./stage.js";

const TAU = Math.PI * 2;
const paint = (g, hex) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute("uv"); const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
/** One mesh of many painted pieces: [[geometry, color], …] */
export function meld(list, o = {}) { const g = mergeGeometries(list.map(([q, c]) => paint(q, c))); for (const [q] of list) q.dispose(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? 0.5, metalness: o.metal || 0, side: o.double ? 2 : 0 })); m.userData.own = true; m.castShadow = o.shadow !== false; m.receiveShadow = true; m.name = o.name || "SpaceProp"; return m; }
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); return g.translate(x, y, z); };
const lathe = (pts, n = 40) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[1], p[0])), n);

/** Two brooms, crossed: the X of the logo, painted. */
export function brooms(g, x, y, r, a = 1) {
    g.save(); g.translate(x, y); g.globalAlpha = a; for (const s of [-1, 1]) { g.save(); g.rotate(s * 0.72); g.fillStyle = "#A9743F"; g.fillRect(-r * 0.05, -r, r * 0.1, r * 1.45); g.fillStyle = P.tomato; g.fillRect(-r * 0.22, r * 0.4, r * 0.44, r * 0.1); g.fillStyle = "#EBC46B"; g.beginPath(); g.moveTo(-r * 0.2, r * 0.5); g.lineTo(r * 0.2, r * 0.5); g.lineTo(r * 0.36, r * 1.02); g.lineTo(-r * 0.36, r * 1.02); g.fill(); g.restore(); } g.restore();
}
/** The hangar floor she sweeps: painted concrete, a chalk line, the brooms, worn where people stand. */
export function sweepMark(F) {
    const w = F.x1 - F.x0 + 1.6, h = F.z1 - F.z0 + 1.3, m = board(w, h, 1024, (g, W, H) => {
        g.fillStyle = "#C9C2B2"; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(90,80,66,.05)" : "rgba(255,255,255,.06)"; const r = Math.random() * 26; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, r, r * 0.6, Math.random() * 3, 0, 7); g.fill(); }
        g.strokeStyle = "rgba(70,62,52,.35)"; g.lineWidth = 3; for (const x of [W * 0.333, W * 0.666]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } g.strokeStyle = "#F2B93B"; g.lineWidth = 12; g.setLineDash([46, 26]); g.strokeRect(W * 0.8 / w, H * 0.65 / h, W - W * 1.6 / w, H - H * 1.3 / h); g.setLineDash([]); brooms(g, W * 0.42, H * 0.55, H * 0.2, 0.55); g.fillStyle = "rgba(35,48,58,.55)"; g.textAlign = "center"; g.font = font(H * 0.09, 800); g.fillText("SCHLEP-X", W * 0.42, H * 0.86);
    }); m.rotation.x = -Math.PI / 2; m.position.set((F.x0 + F.x1) / 2, 0.03, (F.z0 + F.z1) / 2); m.receiveShadow = true; m.name = "SweepFloor"; m.userData.flat = "#C9C2B2"; return m;
}
/** The tail of the next one, being built: the round belly, the bells, four round fins, hanging over the back of the floor. */
export function tail(F) {
    const L = [], R = [[0, 2.7], [0.5, 3.25], [1.5, 3.8], [3, 4.25], [5, 4.5], [6.6, 4.56]], b = []; for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < 4; k++) b.push([R[i][0] + (R[i + 1][0] - R[i][0]) * k / 4, R[i][1] + (R[i + 1][1] - R[i][1]) * (k / 4)]); b.push(R[R.length - 1]);
    L.push([lathe(b.slice(0, 13)), P.cream], [lathe(b.slice(12, 17).map(q => [q[0], q[1] + 0.02])), P.tomato], [lathe(b.slice(16)), P.cream], [at(new THREE.CircleGeometry(2.7, 40), 0, 0.02, 0, Math.PI / 2), "#6A7178"], [at(new THREE.TorusGeometry(2.72, 0.09, 8, 48), 0, 0, 0, Math.PI / 2), "#D9A441"]);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + TAU / 8, s = Math.sin(a), c = Math.cos(a), f = new THREE.CylinderGeometry(1.35, 1.35, 0.26, 28, 1); f.rotateZ(Math.PI / 2); f.rotateY(-a + Math.PI / 2 + Math.PI / 2); L.push([f.translate(s * 3.95, 0.35, c * 3.95), P.teal]); }
    const bell = [[0, 0.62], [0.12, 0.55], [0.5, 0.36], [0.85, 0.24], [1.0, 0.26]]; for (const [x, z] of [[0, 0], [1.35, 0.6], [-1.35, 0.6], [0, -1.4]]) L.push([lathe(bell, 20).translate(x, -0.95, z), "#C98B45"]);
    for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.225; L.push([at(new THREE.SphereGeometry(0.05, 8, 6), Math.sin(a) * 3.62, 1.15, Math.cos(a) * 3.62), "#D9A441"]); }
    const m = meld(L, { rough: 0.38, name: "SweepTail", double: true }); m.position.set(-0.3, 2.35, F.z0 - 3.4); return m;
}
/** What it stands on, a lamp on a stick, a bucket, his lunch. */
export function trestles(k, F) {
    const X1 = F.x1 + 0.6, X0 = F.x0 - 0.6, Z = F.z0 - 1.9;
    for (const [x, z] of [[-3.1, Z], [2.5, Z]]) { for (const s of [-1, 1]) { k.box(0.16, 2.5, 0.16, "#F2B93B", x + s * 0.4, 1.2, z, { rz: s * 0.16 }); } k.box(1.3, 0.16, 0.2, "#F2B93B", x, 2.35, z); k.box(1.05, 0.1, 0.12, "#D9A02E", x, 1.2, z); }
    k.cyl(0.03, 0.03, 1.9, "#4A5058", X1 + 0.2, 0.95, F.z0 + 0.2, {}, 8); k.box(0.42, 0.3, 0.1, "#F2B93B", X1 + 0.14, 1.95, F.z0 + 0.25, { ry: -0.7, rx: 0.25 }); k.box(0.34, 0.22, 0.03, "#FFF1C8", X1 + 0.1, 1.94, F.z0 + 0.31, { ry: -0.7, rx: 0.25, m: "glow" }); for (const a of [0, 2.1, 4.2]) k.cyl(0.018, 0.018, 0.5, "#4A5058", X1 + 0.2 + Math.sin(a) * 0.16, 0.17, F.z0 + 0.2 + Math.cos(a) * 0.16, { rx: Math.cos(a) * 0.75, rz: -Math.sin(a) * 0.75 }, 6);
    k.cyl(0.2, 0.15, 0.32, "#5B8FA8", X0 + 0.15, 0.19, F.z1 - 0.55, {}, 16); k.torus(0.19, 0.012, "#DDE5EA", X0 + 0.15, 0.36, F.z1 - 0.55, { rx: 0.9 }, Math.PI, 14); k.box(0.34, 0.2, 0.22, "#D9553B", X0 - 0.25, 0.13, F.z1 - 1.2); k.box(0.35, 0.03, 0.23, "#F6EEDC", X0 - 0.25, 0.24, F.z1 - 1.2);
}
/** Getsh's blanket: everything on it has been somewhere. */
export function blanket() {
    const L = [[new THREE.BoxGeometry(2.3, 0.02, 1.3), "#8E5B8A"], [new THREE.BoxGeometry(2.1, 0.022, 0.1).translate(0, 0.001, -0.5), "#E0B14A"], [new THREE.BoxGeometry(2.1, 0.022, 0.1).translate(0, 0.001, 0.5), "#E0B14A"]], put = (g, x, z, c, y = 0) => L.push([g.translate(x, y + 0.02, z), c]);
    put(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 6), -0.85, -0.2, "#D9A441", 0.03); put(new THREE.CylinderGeometry(0.045, 0.04, 0.24, 8).rotateZ(1.4), -0.66, -0.14, "#D9A441", 0.05); put(new THREE.SphereGeometry(0.14, 14, 10).scale(1, 0.6, 1), -0.3, 0.15, "#6B5D50", 0.06); put(new THREE.SphereGeometry(0.08, 10, 8), -0.08, 0.3, "#7E6E60", 0.05);
    put(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 16), 0.2, -0.15, P.cream, 0.12); put(new THREE.CylinderGeometry(0.104, 0.104, 0.08, 16), 0.2, -0.15, P.tomato, 0.13); put(new THREE.CylinderGeometry(0.1, 0.1, 0.24, 16), 0.46, -0.2, P.cream, 0.12); put(new THREE.CylinderGeometry(0.104, 0.104, 0.08, 16), 0.46, -0.2, P.teal, 0.13); put(new THREE.BoxGeometry(0.34, 0.22, 0.24), 0.85, 0.1, "#B98650", 0.11); put(new THREE.BoxGeometry(0.36, 0.03, 0.05), 0.85, 0.1, "#F6EEDC", 0.225); put(new THREE.TorusGeometry(0.13, 0.03, 8, 20).rotateX(Math.PI / 2), 0.35, 0.32, "#AEB6BD", 0.03); put(new THREE.BoxGeometry(0.2, 0.012, 0.28), -0.55, 0.35, "#FFFDF4", 0.006);
    const m = meld(L, { rough: 0.8, name: "GetshBlanket" }); return m;
}

/** 😁 A grin that can't be kept in, and the cheeks that keep it (her own mouth is one small shape). In her head's standing metres: hang it with wearOnHead(S, face.g, 0). set(smile 0…1, puff 0…1, t) */
export function grin() {
    const g = new THREE.Group(), M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o)), add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData.own = true; g.add(m); return m; };
    const mo = new THREE.Group(); mo.position.set(0, 1.482, 0.186); g.add(mo); const shape = (w, h, dip) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, -dip, w, 0); s.quadraticCurveTo(w * 0.72, -h, 0, -h); s.quadraticCurveTo(-w * 0.72, -h, -w, 0); return s; };
    const put = (s, c, z) => { const q = new THREE.ShapeGeometry(s, 10), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, z - a.getX(i) ** 2 * 2.6 - a.getY(i) ** 2 * 1.2); q.computeVertexNormals(); const m = new THREE.Mesh(q, M(c, { side: 2 })); m.userData.own = true; mo.add(m); return m; };
    put(shape(0.082, 0.082, 0.014), "#B3263A", 0.006); put(shape(0.074, 0.073, 0.016), "#5E1420", 0.0085); put(shape(0.07, 0.034, 0.015), "#FFFDF6", 0.011);
    const tight = add(new THREE.TorusGeometry(0.02, 0.006, 6, 12), M("#B3263A"), 0, 1.466, 0.194), skin = "#F2C6A0", ck = [-1, 1].map(s => add(new THREE.SphereGeometry(0.056, 18, 14), M(skin), s * 0.088, 1.462, 0.138)), red = new THREE.Color("#F0697C"), pale = new THREE.Color("#F0A9A0");
    return { g, set(k, p, t) { mo.visible = k > 0.08; mo.scale.set(0.45 + 0.55 * k, k * (1 + Math.sin(t * 13) * 0.05), 1); tight.visible = p > 0.02 && k < 0.1; for (let i = 0; i < 2; i++) { const c = ck[i], q = Math.max(0, p); c.visible = q > 0.02; c.scale.setScalar(0.72 + 0.62 * q + (q > 0.7 ? Math.sin(t * 40 + i) * 0.03 : 0)); c.material.color.copy(pale).lerp(red, q); } } };
}
