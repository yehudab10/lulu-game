// features/ilbeach/sand.js — 🏖️ what she built, drawn: chairs, whoever sits on them, umbrellas, towels, party hats — each kind ONE instanced draw however many there are
// (a phone at noon) —, the rope with its row boards, the sign at the gate, a balloon bunch. Rebuilt only when something changed.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ctx } from "../../core/ctx.js";
import { Parts, mats } from "../jerusalem/geo.js";
import { signTex } from "../ilhotel/outside.js";
import { addPiece, solid } from "../telaviv/index.js";
import { out } from "../town/props.js";
import { LOT, TUNE, SIGN, SIGN2 } from "./data.js";
import { V, S, live, slotAt, rowsOut, shade, fill, LETTER } from "./state.js";

export const SD = { group: null, own: [], K: {}, rope: null, sign: null, bal: null, ghost: null, anchor: {}, cols: null, post: null, heap: null };
const N = TUNE.cols * TUNE.rows, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const low = () => !!(ctx.gfx && ctx.gfx.tier === "low");
const paint = (g, hex) => { if (g.index) g = g.toNonIndexed(); g.deleteAttribute("uv"); const n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(hex); for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
const box = (w, h, d, x, y, z, hex, rx = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); g.translate(x, y, z); return paint(g, hex); };
const ball = (r, x, y, z, hex, sx = 1, sy = 1, sz = 1, seg = 8) => { const g = new THREE.SphereGeometry(r, seg, Math.max(5, seg - 2)); g.scale(sx, sy, sz); g.translate(x, y, z); return paint(g, hex); };
const join = l => { const g = mergeGeometries(l, false); for (const x of l) x.dispose(); return g; };
/** A low folding chair: a wooden frame, two pieces of striped cloth (white: the instance's own colour paints the whole of it softly). */
const chairGeo = () => join([box(0.62, 0.05, 0.56, 0, 0.3, 0.05, "#FFFFFF", 0.1), box(0.62, 0.72, 0.05, 0, 0.62, -0.32, "#FFFFFF", -0.3), box(0.2, 0.055, 0.57, 0, 0.302, 0.05, "#9FD3E8", 0.1), box(0.2, 0.725, 0.055, 0, 0.62, -0.32, "#9FD3E8", -0.3), ...[-1, 1].flatMap(s => [box(0.05, 0.05, 0.95, s * 0.34, 0.3, -0.02, "#B98B5E", -0.42), box(0.05, 0.05, 0.9, s * 0.34, 0.25, 0, "#A5774D", 0.5), box(0.06, 0.04, 0.55, s * 0.36, 0.5, -0.02, "#B98B5E")])]);
/** Somebody sitting, facing the sea: a shirt or the top of a long swim dress, sleeves · the skirt / trousers down to the ankles · a head with a sun hat's worth of hair, hands, feet. */
const topGeo = () => join([box(0.38, 0.5, 0.24, 0, 0.62, -0.12, "#FFFFFF", -0.18), box(0.11, 0.34, 0.12, -0.25, 0.64, -0.04, "#F4F4F4", -0.7), box(0.11, 0.34, 0.12, 0.25, 0.64, -0.04, "#F4F4F4", -0.7)]);
const lowGeo = () => join([box(0.42, 0.18, 0.56, 0, 0.42, 0.14, "#FFFFFF"), box(0.4, 0.38, 0.17, 0, 0.21, 0.46, "#F0F0F0", -0.16)]);
const headGeo = seg => join([ball(0.165, 0, 1.04, -0.16, "#FFFFFF", 1, 1.04, 1, seg), ball(0.175, 0, 1.09, -0.2, "#4A3327", 1.03, 0.92, 1, seg), box(0.07, 0.1, 0.13, -0.27, 0.53, 0.13, "#FFFFFF"), box(0.07, 0.1, 0.13, 0.27, 0.53, 0.13, "#FFFFFF"), box(0.035, 0.05, 0.02, -0.06, 1.05, 0.005, "#1B1B1B"), box(0.035, 0.05, 0.02, 0.06, 1.05, 0.005, "#1B1B1B"), box(0.12, 0.07, 0.2, -0.1, 0.04, 0.55, "#FFFFFF"), box(0.12, 0.07, 0.2, 0.1, 0.04, 0.55, "#FFFFFF")]);
const umbGeo = () => { const c = new THREE.ConeGeometry(1.25, 0.42, 10); c.translate(0, 2.2, 0); const p = new THREE.CylinderGeometry(0.03, 0.03, 2.2, 5); p.translate(0, 1.1, 0); return join([paint(c, "#FFFFFF"), paint(p, "#ECEFF1")]); };
const towelGeo = () => join([box(0.64, 0.03, 0.62, 0, 0.35, 0.06, "#FFFFFF", 0.1), box(0.64, 0.6, 0.03, 0, 0.66, -0.3, "#FFFFFF", -0.3), box(0.1, 0.035, 0.63, -0.18, 0.352, 0.06, "#FFD54F", 0.1), box(0.1, 0.035, 0.63, 0.18, 0.352, 0.06, "#FFD54F", 0.1)]);
const hatGeo = () => { const c = new THREE.ConeGeometry(0.13, 0.3, 8); c.translate(0, 1.36, -0.18); return join([paint(c, "#FFFFFF"), ball(0.04, 0, 1.52, -0.18, "#FFF176", 1, 1, 1, 5)]); };
export const CLOTH = ["#FFFFFF", "#FFE9B8", "#FFD3C2", "#D7F0D0", "#E3D6F5"], TOPS = ["#EF5350", "#42A5F5", "#FFCA28", "#66BB6A", "#AB47BC", "#FF7043", "#26C6DA", "#FFFFFF", "#5C6BC0"], BOTS = ["#1A237E", "#37474F", "#4E342E", "#00695C", "#5D4037", "#283593"], SKINS = ["#F1C9A5", "#E0B48C", "#C99A6E", "#B07A50", "#8D5524"], HATS = ["#EC407A", "#29B6F6", "#FFCA28", "#9CCC65", "#AB47BC"];

const C3 = new THREE.Vector3();          // (walking away from the balloons, the lens went through them: nothing but blue)
addPiece("ilbeach", root => {
    if (!live()) return {};
    const g = SD.group = new THREE.Group(); g.name = "IlBeach"; root.add(g); const own = SD.own = [], hold = o => { own.push(o); return o; }, L = low(), mat = hold(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }));
    const kind = (name, geo, n, cast) => { const m = new THREE.InstancedMesh(hold(geo), mat, n); m.name = "Ilb_" + name; m.castShadow = cast && !L; m.receiveShadow = !L; m.count = 0; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, C.set("#ffffff")); m.boundingSphere = new THREE.Sphere(new THREE.Vector3((LOT.x0 + LOT.x1) / 2, 1, 92), 34); g.add(m); SD.K[name] = m; return m; };
    kind("chair", chairGeo(), N + 6, true); kind("top", topGeo(), N, true); kind("low", lowGeo(), N, false); kind("head", headGeo(L ? 7 : 10), N, false); kind("umb", umbGeo(), N / 2, true); kind("towel", towelGeo(), N + 14, false); kind("hat", hatGeo(), N, false);
    // the gate's sign, both sides of it drawn, one shown; the ghost of a chair where the next one goes; the balloons
    const face = lines => { const t = hold(signTex(lines, 1.5, 0.9, { bg: "#FFF8E1", fg: ["#C2185B", "#5D4037"], font: 220, sizes: [1, 0.42], border: "#C2185B" })); return hold(new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.2 })); };
    SD.faces = [face([fill(SIGN[0], { r: "A" }), SIGN[1]]), face(SIGN2)]; const sg = SD.sign = new THREE.Group(), pl = SD.plate = new THREE.Mesh(hold(new THREE.PlaneGeometry(1.5, 0.9)), SD.faces[0]); pl.position.y = 1.5; sg.add(pl); const pb = SD.back = new THREE.Mesh(pl.geometry, SD.faces[0]); pb.position.set(0, 1.5, -0.12); pb.rotation.y = Math.PI; sg.add(pb); { const p = new THREE.Mesh(hold(join([box(0.08, 2.0, 0.08, 0, 1, -0.06, "#8D6E63")])), mat); sg.add(p); } sg.position.set(LOT.gate.x + 0.9, 0.04, LOT.gate.z - 2.2); sg.rotation.y = -Math.PI / 2; sg.visible = false; g.add(sg);
    const gh = SD.ghost = new THREE.Mesh(hold(new THREE.RingGeometry(0.5, 0.64, 24).rotateX(-Math.PI / 2)), hold(new THREE.MeshBasicMaterial({ color: "#FF4F9A", transparent: true, opacity: 0.85, depthWrite: false }))); gh.position.y = 0.075; gh.visible = false; gh.renderOrder = 3; g.add(gh);
    const bl = SD.bal = new THREE.Mesh(hold(join([0, 1, 2, 3, 4, 5, 6].map(i => ball(0.24, Math.cos(i * 0.9) * 0.36 * (i ? 1 : 0), 2.7 + (i % 3) * 0.28, Math.sin(i * 0.9) * 0.36 * (i ? 1 : 0), HATS[i % 5], 1, 1.15, 1, 7)).concat([box(0.015, 1.4, 0.015, 0, 2.0, 0, "#FFFFFF")]))), mat); bl.position.set(LOT.gate.x + 0.9, 0, LOT.gate.z - 3.2); bl.visible = false; g.add(bl);
    for (const [k, x, y, z] of [["guard", 8, 6.6, 98.4]]) { const o = new THREE.Object3D(); o.position.set(x, y, z); g.add(o); SD.anchor[k] = o; }
    // Zalman's corner: a stool, a parasol, whatever is still stacked (drawn with the chairs)
    const P = new Parts(); P.box(0.5, 0.42, 0.5, LOT.zalman.x, 0.21, LOT.zalman.z, "#8D6E63"); P.cyl(0.03, 0.03, 2.3, LOT.zalman.x + 0.7, 1.15, LOT.zalman.z - 0.3, "#ECEFF1", 5); P.cone(1.2, 0.45, LOT.zalman.x + 0.7, 2.35, LOT.zalman.z - 0.3, "#FFB74D", 9); P.box(0.7, 0.35, 0.5, LOT.zalman.x + 1.1, 0.17, LOT.zalman.z + 0.2, "#4DB6AC"); P.box(0.74, 0.05, 0.54, LOT.zalman.x + 1.1, 0.37, LOT.zalman.z + 0.2, "#FFFFFF"); P.build(g, mats());
    // what she'd bump into: every chair, every pole, the sign, Zalman's corner. (The rope is stepped over, a towel is stepped on)
    SD.cols = Array.from({ length: N }, (_, i) => { const p = slotAt(i); return [solid(p.x, p.z, 0.36, "bench"), p.c % 2 ? null : solid(p.x + TUNE.gapX / 2, p.z - 0.7, 0.08, "post")]; }); SD.post = solid(LOT.gate.x, LOT.gate.z, 0.2, "post"); SD.heap = solid(LOT.stack.x, LOT.stack.z, 0.42, "bench");
    for (const c of [SD.post, SD.heap, ...SD.cols.flat()]) if (c) c.off = true;
    solid(LOT.zalman.x + 0.7, LOT.zalman.z - 0.3, 0.08, "post"); solid(LOT.zalman.x + 1.1, LOT.zalman.z + 0.2, 0.36, "bench");
    V.dirty = true; V.ropeKey = null;
    return { tick: sandTick, dispose() { for (const o of own) { try { o.dispose(); } catch (e) { /* */ } } for (const k in SD.K) SD.K[k].dispose(); if (SD.rope) SD.rope.geometry.dispose(); g.traverse(o => { if (/^Jlm_/.test(o.name)) o.geometry.dispose(); }); g.removeFromParent(); Object.assign(SD, { group: null, own: [], K: {}, rope: null, sign: null, bal: null, ghost: null, anchor: {}, cols: null, post: null, heap: null }); } };
});
function solids() {
    if (!SD.cols) return; SD.cols.forEach(([c, u], i) => { const s = V.slots[i]; out(c, !!s); out(u, !!s && shade(Math.floor(i / TUNE.cols))); });
    out(SD.post, V.open); out(SD.heap, S.own - V.slots.filter(Boolean).length - V.carry > 0);
}
const put = (m, i, x, y, z, ry = 0, s = 1, col = "#ffffff", rx = 0, rz = 0) => { m.setMatrixAt(i, s <= 0.001 ? ZERO : M4.compose(P3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, "YXZ")), S3.set(s, s, s))); m.setColorAt(i, C.set(col)); };
const Y = 0.05;
function sandTick(dt) {
    const K = SD.K; if (!SD.group || !K.chair) return; let easing = false; for (const s of V.slots) if (s && s.who) { const w = s.who, to = w.going ? 0 : 1; if (w.k !== to) { w.k += Math.sign(to - w.k) * Math.min(Math.abs(to - w.k), (dt || 0.016) * 3.2); easing = true; if (w.going && w.k <= 0) s.who = null; } }
    const b = V.insp && V.insp.party; const cp = ctx.camera.position, wp = b && SD.bal.getWorldPosition(C3); SD.bal.visible = !!b && Math.hypot(wp.x - cp.x, wp.z - cp.z) > 2.6; if (b) SD.bal.rotation.z = Math.sin((ctx.time || 0) * 1.7) * 0.05; SD.sign.visible = V.open; const f = b ? SD.faces[1] : SD.faces[0]; if (SD.plate.material !== f) SD.plate.material = SD.back.material = f;
    ropes(); solids(); if (!V.dirty && !easing) return; V.dirty = false; let n = 0, t = 0, u = 0, w = 0, h = 0;
    for (let i = 0; i < N; i++) {
        const s = V.slots[i]; if (!s) continue; const p = slotAt(i); put(K.chair, n++, p.x, Y, p.z, ((i * 7) % 5 - 2) * 0.03, 1, CLOTH[p.r]);
        if (p.c % 2 === 0 && shade(p.r)) put(K.umb, u++, p.x + TUNE.gapX / 2, Y, p.z - 0.7, 0, 1, ["#FF8A80", "#80DEEA", "#FFE082", "#C5E1A5", "#CE93D8"][p.r]);
        if (s.towel) put(K.towel, w++, p.x, Y, p.z, 0, 1, "#4DB6AC"); if (!s.who) continue; const q = s.who, k = q.k * q.k * (3 - 2 * q.k); put(K.top, t, p.x, Y, p.z, 0, k, q.top); put(K.low, t, p.x, Y, p.z, 0, k, q.bot); put(K.head, t, p.x, Y, p.z, 0, k, q.skin); t++; if (q.hat) put(K.hat, h++, p.x, Y, p.z, 0, k, HATS[i % 5]);
    }
    // what's left on Zalman's stack; Nachum's towels on his own side
    const rest = Math.max(0, S.own - n - V.carry); for (let i = 0; i < Math.min(6, rest); i++) put(K.chair, n++, LOT.stack.x, Y + i * 0.13, LOT.stack.z, 0.2 + (i % 3 - 1) * 0.08, 1, CLOTH[i % 5], 1.45 - Math.PI / 2 + 0.1);
    for (let i = 0; i < 12; i++) put(K.towel, w++, LOT.nachum.x - 1.8 + (i % 4) * 1.35, Y - 0.27, LOT.nachum.z + 4 + Math.floor(i / 4) * 2.4, 0, 1, i % 3 ? "#80CBC4" : "#FFAB91");
    K.chair.count = n; K.top.count = K.low.count = K.head.count = t; K.umb.count = u; K.towel.count = w; K.hat.count = h; for (const k in K) { K[k].instanceMatrix.needsUpdate = true; if (K[k].instanceColor) K[k].instanceColor.needsUpdate = true; }
}
/** The rope round the rows that are in use, a post at every row's ends, its letter on a board. One mesh. */
function ropes() {
    const R = V.open && !(V.insp && V.insp.dropped) ? rowsOut() : [], key = R.join(""); if (key === V.ropeKey) return; V.ropeKey = key; if (SD.rope) { SD.rope.removeFromParent(); SD.rope.geometry.dispose(); SD.rope = null; } if (!R.length) return;
    const l = [], x0 = LOT.x - 1.35, x1 = LOT.x + (TUNE.cols - 1) * TUNE.gapX + 1.35, zf = LOT.rowZ[R[0]] + 1.5, zb = LOT.rowZ[R[R.length - 1]] - 1.7, zs = [zf, ...R.slice(1).map(r => LOT.rowZ[r] + 1.5), zb], bar = (xa, za, xb, zb_) => { const len = Math.hypot(xb - xa, zb_ - za), n = Math.max(2, Math.round(len / 2.6)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, ya = 0.78 - Math.sin(a * Math.PI * n) * 0, dx = (xb - xa) / n, dz = (zb_ - za) / n, sg = new THREE.BoxGeometry(0.05, 0.05, Math.hypot(dx, dz)); sg.rotateY(Math.atan2(dx, dz)); sg.translate(xa + (xb - xa) * (a + b) / 2, ya - 0.05 * (i % 2 ? 1 : 0.4), za + (zb_ - za) * (a + b) / 2); l.push(paint(sg, i % 2 ? "#FFFFFF" : "#EC407A")); } };
    for (const x of [x0, x1]) for (const z of zs) { l.push(box(0.09, 0.95, 0.09, x, 0.5, z, "#FFFFFF"), ball(0.08, x, 1.0, z, "#EC407A", 1, 1, 1, 6)); } bar(x0, zf, x1, zf); bar(x0, zb, x1, zb); bar(x1, zb, x1, zf); if (zs.length > 2) bar(x0, zs[1] - 0.6, x0, zf);
    // the letters: little boxes for strokes (A … E)
    const F = { A: [[0, 0.13, 0.05, 0.3, 0.35], [0.12, 0.13, 0.05, 0.3, -0.35], [0.06, 0.1, 0.14, 0.04, 0]], B: [[-0.02, 0.14, 0.05, 0.3, 0], [0.06, 0.27, 0.13, 0.045, 0], [0.06, 0.14, 0.13, 0.045, 0], [0.06, 0.01, 0.13, 0.045, 0], [0.13, 0.2, 0.05, 0.12, 0], [0.13, 0.07, 0.05, 0.12, 0]], C: [[-0.02, 0.14, 0.05, 0.3, 0], [0.06, 0.27, 0.16, 0.045, 0], [0.06, 0.01, 0.16, 0.045, 0]], D: [[-0.02, 0.14, 0.05, 0.3, 0], [0.05, 0.27, 0.13, 0.045, 0], [0.05, 0.01, 0.13, 0.045, 0], [0.13, 0.14, 0.05, 0.22, 0]], E: [[-0.02, 0.14, 0.05, 0.3, 0], [0.06, 0.27, 0.16, 0.045, 0], [0.05, 0.14, 0.13, 0.045, 0], [0.06, 0.01, 0.16, 0.045, 0]] };
    for (const r of R) { const z = LOT.rowZ[r]; l.push(box(0.06, 1.1, 0.06, x0 - 0.02, 0.55, z, "#8D6E63"), box(0.05, 0.5, 0.5, x0 - 0.06, 1.2, z, "#FFF8E1")); for (const [a, y, w, h, rz] of F[LETTER[r]]) { const g = new THREE.BoxGeometry(0.02, h, w); g.rotateX(rz); g.translate(x0 - 0.095, 1.07 + y, z + (a - 0.055)); l.push(paint(g, "#C2185B")); } }
    SD.rope = new THREE.Mesh(join(l), SD.K.chair.material); SD.rope.name = "Ilb_rope"; SD.rope.receiveShadow = !low(); SD.group.add(SD.rope);
}
/** The chairs in her arms (the last instances): called every frame while she carries. lx, lz local, h her heading (local). */
export function carryAt(lx, lz, h) { const K = SD.K.chair; if (!K) return; const n0 = V.slots.filter(Boolean).length + Math.min(6, Math.max(0, S.own - V.slots.filter(Boolean).length - V.carry)); let i = 0; for (; i < Math.min(4, V.carry); i++) { const s = i % 2 ? 1 : -1, up = Math.floor(i / 2) * 0.16; put(K, n0 + i, lx + Math.cos(h) * s * (0.5 + up), Y + 0.45 + up, lz - Math.sin(h) * s * (0.5 + up), h, 0.92, CLOTH[i], 0, s * 1.35); } K.count = n0 + i; K.instanceMatrix.needsUpdate = true; if (K.instanceColor) K.instanceColor.needsUpdate = true; }
