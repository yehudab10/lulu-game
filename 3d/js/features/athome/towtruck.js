// features/athome/towtruck.js — A TRUCK OF DOYLE TOWING, small and sturdy, cream and green, the name on the door; one geometry, drawn as often as there are any (towline.js › CO has its measures, and what she runs over is exactly that high).
//   Its own meters: it looks along +z, 0 is where the bed begins, on the road. truckParts(): the truck, colors in it · hookParts(): what comes down behind it, about its hinge (HINGE), drawn by itself · doors(): the two names · glows(n): soft lights
import * as THREE from "three";
import { CO } from "./towline.js";
const C = new THREE.Color(), [BL, BH] = CO.bed, [CL, CH] = CO.cab, [HL, HH] = CO.hood, F = BL + CL + HL, W = CO.tw;
export const HINGE = [0, 1.02, -0.05], BAR = [[-0.38, 0], [0.38, 0]].map(([x]) => [x, CH + 0.16, BL + 0.30]);
const CREAM = "#EDE0C2", GREEN = "#2C6650", DARK = "#24282B", STEEL = "#8D9698", GLASS = "#22303C", RUBBER = "#17181A", FORK = "#D9A13C";
/** Boxes, drums, balls and slabs (a side view [z, y] …, as wide as said, with a small bevel) into one geometry; each part [what, …, color, shine]. shine: brighter than the evening allows (lamps) */
export function build(parts) {
    const P = [], N = [], K = []; const add = (g, c, s = 1) => { const q = g.index ? g.toNonIndexed() : g, a = q.attributes.position.array, n = q.attributes.normal.array; C.set(c).multiplyScalar(s); for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(n[i]); } for (let i = 0; i < a.length / 3; i++) K.push(C.r, C.g, C.b); if (q !== g) q.dispose(); g.dispose(); };
    for (const p of parts) {
        if (p[0] === "box") { const [, x, y, z, w, h, d, c, s, rx = 0, rz = 0] = p; add(new THREE.BoxGeometry(w, h, d).rotateX(rx).rotateZ(rz).translate(x, y, z), c, s); }
        else if (p[0] === "drum") { const [, x, y, z, r, l, c, s, axis = "x", n = 12] = p, g = new THREE.CylinderGeometry(r, r, l, n); if (axis === "x") g.rotateZ(Math.PI / 2); else if (axis === "z") g.rotateX(Math.PI / 2); add(g.translate(x, y, z), c, s); }
        else if (p[0] === "tuft") { const [, x, y, z, r, c, s, fy = 1] = p, g = new THREE.IcosahedronGeometry(r, 0).scale(1.15, fy, 1).rotateY(x * 5).rotateX(z * 4); g.computeVertexNormals(); add(g.translate(x, y, z), c, s); }
        else if (p[0] === "ball") { const [, x, y, z, r, c, s, fy = 1] = p; add(new THREE.IcosahedronGeometry(r, 1).scale(1, fy, 1).translate(x, y, z), c, s); }
        else { const [, x, w, view, c, s, b = 0.05] = p, S = new THREE.Shape(view.map(([z, y]) => new THREE.Vector2(z, y))), g = new THREE.ExtrudeGeometry(S, { depth: w - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1 }); add(g.translate(0, 0, -(w - 2 * b) / 2).rotateY(-Math.PI / 2).translate(x, 0, 0), c, s); }          // (z of the drawing → z of the truck)
    }
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(K, 3)); return o;
}
export function truckParts() {
    const cab = BL, hood = BL + CL, both = f => [-1, 1].flatMap(f), wheel = z => both(s => [["drum", s * (W - 0.15), 0.44, z, 0.44, 0.30, RUBBER], ["drum", s * (W - 0.02), 0.44, z, 0.23, 0.07, STEEL, 1, "x", 8]]), post = (z0, z1) => both(s => [["box", s * (W - 0.02), CH - 0.34, (z0 + z1) / 2, 0.05, 0.50, z1 - z0, GLASS]]);
    return [
        ["box", 0, 0.50, F / 2 - 0.05, 1.30, 0.24, F - 0.3, DARK], ...wheel(0.72), ...wheel(F - 0.78),
        // the bed: floor, sides with a rail, the box behind the cab
        ["box", 0, 0.72, BL / 2, 2 * W - 0.06, 0.16, BL, "#3A4044"], ...both(s => [["slab", s * (W - 0.09), 0.18, [[0.02, 0.62], [BL, 0.62], [BL, BH + 0.02], [0.22, BH + 0.02], [0.02, BH - 0.14]], GREEN, 1, 0.03], ["box", s * (W - 0.09), BH + 0.05, BL / 2 + 0.12, 0.14, 0.05, BL - 0.3, STEEL]]),
        // the mats she lands on
        ...[0, 1, 2, 3, 4].map(i => ["box", (i % 2) * 0.10 - 0.05, 0.84 + i * 0.05, 1.15 + (i % 3) * 0.07, 1.42, 0.05, 1.30, ["#3B3F47", "#565A64", "#6A4B44", "#454A54", "#3B5364"][i], 1, 0, (i % 2) * 0.02]),
        // the cab: cream above, a green belt, a windshield that leans back, the hood
        ["slab", 0, 2 * W, [[cab, 0.56], [hood, 0.56], [hood, 1.52], [hood - 0.34, CH], [cab + 0.03, CH], [cab, 1.50]], CREAM, 1, 0.06], ["slab", 0, 2 * W - 0.10, [[hood - 0.1, 0.58], [F, 0.58], [F, HH - 0.16], [F - 0.14, HH], [hood - 0.1, HH + 0.02]], CREAM, 1, 0.07],
        ["box", 0, 1.10, (cab + F) / 2 - 0.02, 2 * W + 0.012, 0.13, F - cab - 0.12, GREEN], ["box", 0, 1.93, hood - 0.155, 2 * W - 0.26, 0.76, 0.04, GLASS, 1, -0.40], ["box", 0, 1.98, cab - 0.005, 1.3, 0.40, 0.04, GLASS], ...post(cab + 0.42, hood - 0.36),
        ...both(s => [["slab", s * (W - 0.13), 0.30, [[F - 1.30, 0.56], [F - 1.20, 0.86], [F - 0.98, 1.00], [F - 0.58, 1.00], [F - 0.34, 0.86], [F - 0.26, 0.56]], GREEN, 1, 0.03], ["slab", s * (W - 0.10), 0.24, [[0.20, 0.56], [0.32, 0.86], [0.52, 0.99], [0.92, 0.99], [1.12, 0.86], [1.24, 0.56]], GREEN, 1, 0.03], ["box", s * (W + 0.12), 1.72, hood - 0.40, 0.20, 0.28, 0.06, DARK], ["box", s * (W + 0.02), 1.56, hood - 0.40, 0.16, 0.04, 0.04, DARK], ["box", s * (W - 0.05), 0.42, hood - 0.75, 0.16, 0.06, 0.95, STEEL], ["drum", s * 0.72, 0.90, F + 0.005, 0.13, 0.06, "#FFF0CC", 1.9, "z", 10], ["box", s * 0.82, 0.74, -0.02, 0.24, 0.13, 0.05, "#E8402E", 1.7]]),
        ["box", 0, 0.90, F + 0.01, 1.02, 0.34, 0.04, DARK], ["box", 0, 0.99, F + 0.03, 0.98, 0.03, 0.03, STEEL], ["box", 0, 0.89, F + 0.03, 0.98, 0.03, 0.03, STEEL], ["box", 0, 0.52, F + 0.06, 2 * W - 0.02, 0.22, 0.16, STEEL],
        // the bar on the roof, and the crane's foot
        ["box", 0, CH + 0.05, BAR[0][2], 1.16, 0.07, 0.24, DARK], ...BAR.map(([x, y, z]) => ["drum", x, y - 0.01, z, 0.12, 0.15, "#FFA22C", 2.0, "y", 8]), ["box", 0, 1.18, 0.20, 0.26, 0.90, 0.22, "#C9862B"], ...both(s => [["box", s * 0.26, 1.06, 0.34, 0.07, 0.78, 0.07, "#C9862B", 1, 0.45]]),
    ];
}
/** Behind the truck: the arm and the fork that goes under the front wheels. Its hinge is at 0; turned up it hangs in the air, at 0 it lies in front of the bumper */
export const hookParts = () => [["box", 0, 0.30, -0.24, 0.16, 0.16, 0.95, "#C9862B", 1, 0.55], ["box", 0, -0.06, -0.60, 0.10, 0.72, 0.10, STEEL], ["box", 0, -0.46, -0.58, 1.62, 0.13, 0.16, FORK], ...[-1, 1].flatMap(s => [["box", s * 0.70, -0.52, -0.90, 0.14, 0.08, 0.62, FORK], ["box", s * 0.70, -0.42, -1.18, 0.30, 0.20, 0.08, FORK]]), ["drum", 0, 0.55, -0.62, 0.10, 0.10, STEEL, 1, "x", 8]];
/** The name, on both doors */
export function doors(own) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 96; const g = c.getContext("2d"); g.fillStyle = CREAM; g.fillRect(0, 0, 256, 96); g.fillStyle = GREEN; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 54px Fredoka, Arial, sans-serif"; g.fillText("DOYLE", 128, 36); g.font = "700 28px Fredoka, Arial, sans-serif"; g.fillText("T O W I N G", 128, 76); const t = own(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const P = [], U = [], N = [], z0 = BL + 0.24, z1 = BL + CL - 0.22, y0 = 1.19, y1 = 1.62; for (const s of [-1, 1]) { const x = s * (W + 0.008), a = s > 0 ? z1 : z0, b = s > 0 ? z0 : z1; for (const [z, y, u, v] of [[a, y0, 0, 0], [b, y0, 1, 0], [b, y1, 1, 1], [a, y0, 0, 0], [b, y1, 1, 1], [a, y1, 0, 1]]) { P.push(x, y, z); U.push(u, v); N.push(s, 0, 0); } }
    const o = own(new THREE.BufferGeometry()); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); return { geometry: o, material: own(new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })) };
}
/** A soft light, many times: planes that face the lens, added to the picture. put(place, size, color); face: the lens's turn, in the meters they're put in */
export function glows(n, own) {
    const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), q = g.createRadialGradient(32, 32, 1, 32, 32, 32); for (const [k, a] of [[0, 1], [0.16, 0.6], [0.45, 0.14], [1, 0]]) q.addColorStop(k, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
    const t = own(new THREE.CanvasTexture(c)), m = new THREE.InstancedMesh(own(new THREE.PlaneGeometry(1, 1)), own(new THREE.MeshBasicMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })), n), M = new THREE.Matrix4(), s = new THREE.Vector3(), p = new THREE.Vector3(); m.frustumCulled = false; m.renderOrder = 4; m.setColorAt(0, C.set("#fff")); m.count = 0;
    return { mesh: m, clear() { m.count = 0; }, put(x, y, z, size, color, face) { if (m.count >= n) return; m.setMatrixAt(m.count, M.compose(p.set(x, y, z), face, s.setScalar(size))); m.setColorAt(m.count++, color); }, done() { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } };
}
