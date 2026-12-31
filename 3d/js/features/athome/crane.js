// features/athome/crane.js — WHAT LIFTS AND WHAT EATS (chapter 1, 1.7 and 1.8): the crane on the roof, its cable and hook, and the sanitation truck.
//     const C = new Crane(own, g)     C.swing = 0 … 1: how far the arm has come round (0: it lies back over the roof, 1: out over the street) · C.to(x, z, hook, tilt): the trolley stands over (x, z), the hook hangs at `hook`
//     truck(own, g) → { obj, jaw(0 … 1) }: its mouth is on the left, at x = -1.6
import * as THREE from "three";
import { Kit } from "../decor/props.js";
import { H, pic } from "./front.js";
const V = THREE.Vector3, PI = Math.PI, UP = new V(0, 1, 0), D = new V(), YEL = "#E9B23A", DK = "#3A3D42", clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const AT = { x: 1.6, z: -5.2, y: H.roof + 7.4, long: 23 }, SEAT = [-2.7, H.roof + 1.42, -0.95];
/** a cylinder from a to b */
export const line = (m, a, b) => { D.subVectors(b, a); const l = D.length(); m.position.copy(a).addScaledVector(D, 0.5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(UP, D.normalize()); };
const done = (own, g, k, n, shadow = true) => { const q = k.build(n, { shadow }); q.traverse(o => o.geometry && own(o.geometry)); g.add(q); return q; };
/** a lattice: four edges and zigzags, along +z */
function truss(k, w, h, z0, z1, y, step) { for (const a of [-1, 1]) for (const b of [0, 1]) k.box(0.09, 0.09, z1 - z0, YEL, a * w / 2 * (b ? 0.35 : 1), y + b * h, (z0 + z1) / 2); const n = Math.round((z1 - z0) / step), len = Math.hypot(step, h); for (let i = 0; i < n; i++) for (const a of [-1, 1]) k.box(0.055, 0.055, len, YEL, a * w * 0.34, y + h / 2, z0 + (i + 0.5) * step, { rx: (i % 2 ? 1 : -1) * Math.atan2(h, step) }); for (let i = 0; i <= n; i += 2) k.box(w, 0.06, 0.06, YEL, 0, y, z0 + i * step); }
export class Crane {
    constructor(own, g) {
        const M = c => own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.2 })), steel = M(DK), cyl = r => { const m = new THREE.Mesh(own(new THREE.CylinderGeometry(r, r, 1, 7)), steel); m.castShadow = true; g.add(m); return m; }; this.swing = 1;
        // the mast, and the planks it stands on (as high as the edge of the roof, so that whoever sits there sees the street)
        const k = new Kit(), y0 = H.roof; for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.13, 7.2, 0.13, YEL, AT.x + a * 0.55, y0 + 3.6, AT.z + b * 0.55); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { k.box(1.55, 0.07, 0.07, YEL, AT.x, y0 + 0.8 + i * 1.15, AT.z + s * 0.55, { rz: (i % 2 ? 1 : -1) * 0.75 }); k.box(0.07, 0.07, 1.55, YEL, AT.x + s * 0.55, y0 + 0.8 + i * 1.15, AT.z, { rx: (i % 2 ? 1 : -1) * 0.75 }); } k.box(2.6, 0.5, 2.6, "#8A8478", AT.x, y0 + 0.25, AT.z);
        for (let i = 0; i < 7; i++) k.box(5.4, 0.07, 0.26, i % 2 ? "#A9814F" : "#9A7242", -2.4, y0 + 1.38, -0.62 - i * 0.28); for (const x of [-4.9, -2.4, 0.1]) for (const z of [-0.7, -2.2]) k.cyl(0.05, 0.05, 1.3, DK, x, y0 + 0.7, z); this.still = done(own, g, k, "Mast");
        this.jib = new THREE.Group(); this.jib.position.set(AT.x, AT.y, AT.z); g.add(this.jib); const j = new Kit(); truss(j, 0.9, 0.9, 0.6, AT.long, 0, 0.9); truss(j, 0.9, 0.7, -6.2, -0.6, 0, 0.8); j.box(1.6, 1.5, 1.5, "#8A8478", 0, -0.2, -5.6); j.box(1.1, 1.25, 1.1, YEL, 0.9, -0.55, 0.2); j.box(1.0, 0.75, 0.05, "#BFD6E2", 0.9, -0.35, 0.78, { m: "shiny" }); j.cyl(0.65, 0.75, 0.35, DK, 0, -0.22, 0); done(own, this.jib, j, "Jib"); const t = new Kit(); t.box(0.8, 0.25, 0.9, DK, 0, -0.15, 0); for (const a of [-1, 1]) t.cyl(0.14, 0.14, 0.12, YEL, a * 0.32, 0.02, 0, { rz: PI / 2 }); this.trolley = done(own, this.jib, t, "Trolley");
        this.cable = cyl(0.03); this.sling = [cyl(0.018), cyl(0.018)]; { const h = new Kit(); h.box(0.36, 0.42, 0.28, YEL, 0, 0.55, 0); for (const u of [-1, 0, 1]) h.box(0.37, 0.05, 0.29, DK, 0, 0.55 + u * 0.13, 0); h.cyl(0.17, 0.17, 0.10, DK, 0, 0.72, 0.14, { rx: PI / 2 }, 16); h.cyl(0.05, 0.05, 0.16, "#5A5E64", 0, 0.30, 0, { m: "shiny" }); h.torus(0.15, 0.045, "#6A6E74", 0, 0.10, 0, { m: "shiny", rz: -2.3 }, PI * 1.45, 18); h.cone(0.05, 0.13, "#6A6E74", 0.115, 0.21, 0, { m: "shiny", rz: -0.35 }); this.hook = done(own, g, h, "Hook"); }
    }
    to(x, z, hook, tilt = 0) {
        const s = clamp(this.swing), dx = x - AT.x, dz = z - AT.z, a = Math.atan2(dx, dz) + (1 - s) * (1 - s) * 2.55, r = Math.min(AT.long - 0.6, Math.hypot(dx, dz)); this.jib.rotation.y = a; this.trolley.position.z = r; this.end = new V(AT.x + Math.sin(a) * r, AT.y - 0.25, AT.z + Math.cos(a) * r); const h = s >= 1 ? hook : new V(this.end.x, hook.y, this.end.z); this.hook.position.copy(h); this.hook.rotation.z = tilt * 0.9; line(this.cable, this.end, new V(h.x - Math.sin(tilt * 0.9) * 0.74 * this.hook.scale.y, h.y + Math.cos(tilt * 0.9) * 0.74 * this.hook.scale.y, h.z));
    }
}
export function truck(own, g) {
    const o = new THREE.Group(), k = new Kit(), W = "#F1EDE2", S = "#2F6B57"; g.add(o);
    k.box(4.7, 2.15, 2.25, W, 1.35, 1.95, 0); k.box(4.5, 0.35, 2.05, W, 1.35, 3.12, 0); k.box(4.72, 0.28, 2.27, S, 1.35, 1.35, 0); k.box(4.72, 0.10, 2.27, "#E08A2C", 1.35, 1.60, 0); for (let i = 0; i < 5; i++) k.box(0.09, 2.1, 2.33, "#D8D2C2", -0.7 + i * 1.02, 2.0, 0); k.box(7.4, 0.28, 1.1, DK, 1.9, 0.72, 0);
    k.box(1.75, 1.55, 2.15, W, 4.75, 1.55, 0); k.box(1.45, 0.80, 2.05, W, 4.62, 2.55, 0); k.box(1.2, 0.62, 2.09, "#6E8DA0", 4.62, 2.52, 0, { m: "shiny" }); k.box(0.04, 0.70, 1.85, "#6E8DA0", 5.36, 2.52, 0, { m: "shiny" }); k.box(1.77, 0.22, 2.17, S, 4.75, 1.30, 0); k.box(0.14, 0.34, 2.2, DK, 5.68, 0.72, 0); for (const s of [-1, 1]) { k.ball(0.14, "#FFF0C0", 5.63, 1.15, s * 0.8, { m: "glow" }); k.ball(0.10, "#F39A2C", 4.4, 3.02, s * 0.7, { m: "glow" }); k.ball(0.09, "#D8443A", -1.72, 1.15, s * 0.95, { m: "glow" }); }
    for (const x of [-0.1, 1.15, 4.75]) for (const s of [-1, 1]) { k.cyl(0.50, 0.50, 0.32, "#33302F", x, 0.50, s * 0.98, { rx: PI / 2 }, 20); k.cyl(0.24, 0.24, 0.34, "#C9C4B8", x, 0.50, s * 0.98, { rx: PI / 2 }, 14); }
    // its mouth
    k.box(0.75, 0.14, 2.15, DK, -1.42, 0.78, 0, { rz: 0.12 }); for (const s of [-1, 1]) k.box(0.95, 2.2, 0.12, S, -1.38, 1.85, s * 1.07); k.box(0.12, 1.8, 2.0, "#2C2A28", -0.98, 1.75, 0); k.box(0.9, 0.16, 2.2, S, -1.40, 2.98, 0); done(own, o, k, "Truck");
    const t = own(pic(1024, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "#2F6B57"; x.font = "700 96px Fredoka, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("SANITATION", w / 2, h / 2 + 4); })), sg = new THREE.Mesh(own(new THREE.PlaneGeometry(3.6, 0.45)), own(new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8 }))); sg.position.set(1.35, 2.25, 1.175); o.add(sg);
    const j = new Kit(); j.box(0.12, 1.3, 1.95, "#8FA08C", 0, -0.6, 0); j.box(0.30, 0.10, 1.95, "#5E6E5C", -0.10, -1.2, 0); for (let i = -2; i <= 2; i++) j.box(0.14, 0.18, 0.10, "#5E6E5C", -0.24, -1.2, i * 0.42); const jaw = new THREE.Group(); jaw.position.set(-1.28, 2.85, 0); done(own, jaw, j, "Jaw"); o.add(jaw);
    return { obj: o, jaw(v) { const a = Math.sin(clamp(v) * PI); jaw.rotation.z = -0.15 - a * 1.15; jaw.position.y = 2.85 - a * 0.25; } };
}
