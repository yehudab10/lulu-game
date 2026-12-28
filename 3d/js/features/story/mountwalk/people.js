// features/story/mountwalk/people.js — GRAY PEOPLE, only there to show how big it is: a share of the crowd from mount.json › throng (areas, how many, which way they look), never on the ways left free (aisles), in a wall, or right in front of a camera.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, COLORS = ["#b4714e", "#7f93a3", "#6f8a6a", "#c08a4a", "#d3c6a4", "#e4d8ba", "#efe6cf", "#9d9482"];
const near = (x, z, [a, b, c, d, w]) => { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v || 1))); return Math.hypot(x - a - u * t, z - b - v * t) < w; };
export function people(T, night, share, ground, solids) {
    const inWay = (x, z, y) => T.cams.some(c => [c, c.up].some(k => { const [a, , b] = k.from, u = k.at[0] - a, v = k.at[2] - b, L = Math.hypot(u, v), d = ((x - a) * u + (z - b) * v) / L; return Math.abs(k.from[1] - 1.4 - y) < 3 && Math.hypot(x - a, z - b) < 6 && d > -0.6 && Math.abs((x - a) * v - (z - b) * u) / L < 0.5 + d * 0.32; }));
    const g = mergeGeometries([new THREE.CylinderGeometry(0.13, 0.27, 1.32, 6, 1, true).translate(0, 0.66, 0), new THREE.CapsuleGeometry(0.2, 0.28, 1, 6).scale(1.15, 1, 0.75).translate(0, 1.16, 0), new THREE.SphereGeometry(0.115, 6, 4).translate(0, 1.56, 0.02)].map(q => q.index ? q.toNonIndexed() : q));
    const L = T.throng.filter(q => !!q.night === night).map(q => /^clump/.test(q.id) ? { ...q, n: q.n / share * 0.6 } : q), n = L.reduce((a, q) => a + Math.round(q.n * share), 0), M = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1 }), n), o = new THREE.Object3D(), c = new THREE.Color(); let i = 0, s = 3;
    for (const q of L) for (let j = Math.round(q.n * share); j--;) { let x, z, y, t = 0, bad;
        do { x = q.x0 + (q.x1 - q.x0) * rnd(s++); z = q.z0 + (q.z1 - q.z0) * rnd(s++); y = q.y == null ? ground(x, z, 9) : q.y; bad = T.aisles.some(a => near(x, z, a)) || (night && Math.hypot(x - T.dance.x, z - T.dance.z) < T.dance.r && y < 4) || inWay(x, z, y) || solids.some(b => Math.abs(x - b.x) < b.w / 2 + 0.35 && Math.abs(z - b.z) < b.d / 2 + 0.35 && b.y < y + 1.6 && b.y + b.h > y + 0.1); } while (bad && ++t < 25);
        if (bad) continue; const kid = rnd(s++) < 0.2; o.position.set(x, y, z); o.rotation.y = (q.face + (rnd(s++) - 0.5) * 70) * Math.PI / 180; o.scale.setScalar(kid ? 0.72 : 0.94 + rnd(s++) * 0.12); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i++, c.set(COLORS[(rnd(s++) * 8) | 0])); }
    M.count = i; M.castShadow = true; M.name = "people"; M.frustumCulled = false; return M;
}
