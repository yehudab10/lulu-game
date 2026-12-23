// features/gallery/model.js — ⬜ NU. from the street, built in code into models["nu_house"] so the town merges it (features/town/build.js › uses): a white box squeezed between
// towers, one enormous window, one potato in it, lit beautifully; a door that doesn't look like a door; the name, too small to read from across the street. Front = +Z.
import * as THREE from "three";
import { models } from "../../models.js";
import { SWITCH, SPOT } from "./data.js";
export const KEY = "nu_house", DIMS = { w: 18, d: 15, prot: 0.4 };
const M = new Map(), mat = (n, c, o = {}) => { if (!M.has(n)) { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o)); m.name = n; M.set(n, m); } return M.get(n); };
function build() {
    const g = new THREE.Group(); g.name = "Nu"; const box = (m, w, h, d, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
    const white = mat("NuWhite", "#F5F3EF"), shade = mat("NuShade", "#DAD6CF"), dark = mat("NuDark", "#22222A"), glow = mat("NuGlow", "#FFF3D6"), spud = mat("NuSpud", "#B98A52"), eye = mat("NuSpudEye", "#8A5F33"), roof = mat("NuRoof", "#8E8B86"), floor = mat("NuFloor", "#C9C5BD"), zf = 7.5;
    // the box: its front is the window's four sides (a deep reveal), blank above
    box(white, 17.6, 9.6, 11.4, 0, 4.8, -1.8); box(roof, 17.2, 0.2, 11, 0, 9.65, -1.8); box(white, 17.6, 4.6, 3.6, 0, 7.3, zf - 1.8); box(white, 1.5, 5, 3.6, -8.05, 2.5, zf - 1.8); box(white, 5.2, 5, 3.6, 6.2, 2.5, zf - 1.8); box(white, 11, 0.7, 3.6, -1.9, 0.35, zf - 1.8); box(shade, 17.7, 0.16, 0.14, 0, 9.55, zf + 0.02); box(shade, 17.7, 0.05, 0.03, 0, 5.4, zf + 0.012);
    // in the window: a white room, a plinth, the potato, one lamp
    box(glow, 11, 4.3, 0.1, -1.9, 2.85, 3.98); box(floor, 11, 0.06, 3.4, -1.9, 0.72, zf - 1.8); box(white, 1.15, 1.25, 1.15, -1.9, 1.35, zf - 1.5); const p = new THREE.Mesh(new THREE.SphereGeometry(0.8, 16, 11), spud); p.scale.set(1.15, 0.8, 0.8); p.rotation.z = 0.24; p.position.set(-1.9, 2.62, zf - 1.5); g.add(p); for (const [x, y, z] of [[-0.55, 0.12, 0.5], [0.3, 0.32, 0.5], [0.1, -0.24, 0.58], [0.62, 0.02, 0.36], [-0.2, 0.38, 0.42]]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 5), eye); e.scale.set(1.2, 0.5, 0.5); e.position.set(-1.9 + x, 2.62 + y + x * 0.2, zf - 1.5 + z * 1.02); g.add(e); } box(dark, 0.3, 0.42, 0.3, -1.9, 4.75, zf - 1.3); box(glow, 0.24, 0.02, 0.24, -1.9, 4.53, zf - 1.3);
    // frame lines, the door (a white slab in a white wall: a gap round it and a handle like a comma), the bell, the name
    for (const x of [-7.35, 3.55]) box(dark, 0.07, 4.35, 0.12, x, 2.87, zf + 0.01); for (const y of [0.72, 5.03]) box(dark, 10.96, 0.07, 0.12, -1.9, y, zf + 0.01); box(dark, 2.0, 3.06, 0.04, 6.1, 1.53, zf + 0.005); box(white, 1.9, 2.98, 0.1, 6.1, 1.5, zf + 0.02); box(dark, 0.05, 0.5, 0.09, 5.32, 1.35, zf + 0.09); box(dark, 0.12, 0.2, 0.05, 7.5, 1.5, zf + 0.02); box(shade, 2.6, 0.14, 0.7, 6.1, 0.05, zf + 0.35);
    const an = (n, x, y, z) => { const o = new THREE.Object3D(); o.name = n; o.position.set(x, y, z); g.add(o); }; an("Anchor_sign", 4.55, 2.55, zf + 0.03); an("Anchor_door", 6.1, 0, zf + 0.4); return g;
}
if (!models[KEY]) models[KEY] = build();
/** The gap it stands in (town/build.js › clearings), and the building. Off = the towers stay. */
export const nuClearing = o => (SWITCH.on ? [Object.assign({ w: DIMS.w + 0.6, d: 17, use: "gallery", spot: SPOT }, o)] : []);
export const nuUse = () => ({ key: KEY, fallback: null, dims: DIMS, spot: SPOT, walls: [17.6, 11.4], sign: ["nu."], signSize: [0.7, 0.34, 40], signW: 128, signBg: "#F5F3EF", signFg: ["#22222A"] });
