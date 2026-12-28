// features/story/mountwalk/chapter.js — HAR HABAYIS IN GRAY, to walk on and to look through its cameras (`&map=mountwalk`), no story. The shapes are shapes.glb, the ground and the walls mount.json, both made by
// 3d/docs/story/places/2-jerusalem/mount.py (read mount.md there). Only from outside: behind the curtain of the Heichal there's nothing. The people are gray, and only there to show how big it is.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { standing } from "./ground.js";
import script from "./script.js";
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** People for the measure: [how many, x from, to, z from, to, y they start from, which way] */
const DAY = [[70, -16, 40, 252, 290, -12, 180], [26, 12.6, 18.6, 142, 236, -12, 180], [150, 0, 80, 62, 138, 0, 60], [14, 8, 26, 118, 137, 0, 180], [70, 90, 160, 50, 130, 0, 90], [60, 150, 178, -30, 60, 0, 270], [70, 88, 128, -11, 11, 3, 270], [40, 76, 126, -26, 26, 3, 270], [40, -60, 130, 60, 200, 0, 100]];
const NIGHT = [[150, 80, 128, -11, 11, 3, 270], [60, 92, 116, -30, 30, 3, 270], [20, 74, 80, -5, 5, 5, 90]];
function people(list, ground, solids, cams) {
    /* nobody stands in the cameras' way: not within 5 m of one, on the side it looks to */ const inWay = (x, z, y) => cams.some(c => [c, c.up].some(k => { const [a, , b] = k.from, u = k.at[0] - a, v = k.at[2] - b, L = Math.hypot(u, v), d = ((x - a) * u + (z - b) * v) / L; return Math.abs(k.from[1] - 1.4 - y) < 3 && Math.hypot(x - a, z - b) < 6 && d > -0.6 && Math.abs((x - a) * v - (z - b) * u) / L < 0.5 + d * 0.32; }));
    const g = mergeGeometries([new THREE.CylinderGeometry(0.13, 0.27, 1.32, 7, 1).translate(0, 0.66, 0), new THREE.CapsuleGeometry(0.2, 0.28, 1, 7).scale(1.15, 1, 0.75).translate(0, 1.16, 0), new THREE.SphereGeometry(0.115, 7, 5).translate(0, 1.56, 0.02)].map(q => q.index ? q.toNonIndexed() : q)), n = list.reduce((a, q) => a + q[0], 0), M = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1 }), n), o = new THREE.Object3D(), c = new THREE.Color(); let i = 0, s = 3;
    for (const [k, x0, x1, z0, z1, y, face] of list) for (let j = 0; j < k; j++) { let x, z, t = 0; do { x = x0 + (x1 - x0) * rnd(s++); z = z0 + (z1 - z0) * rnd(s++); } while (++t < 20 && (Math.abs(x - 16.2) < 3 && z > 124 && z < 142 || Math.abs(z) < 1.4 && x > 71 || inWay(x, z, ground(x, z, y + 3)) || solids.some(b => Math.abs(x - b.x) < b.w / 2 + 0.4 && Math.abs(z - b.z) < b.d / 2 + 0.4 && b.y < y + 2 && b.y + b.h > y)));
        const kid = rnd(s++) < 0.2; o.position.set(x, ground(x, z, y + 3), z); o.rotation.y = (face + (rnd(s++) - 0.5) * 70) * Math.PI / 180; o.scale.setScalar(kid ? 0.72 : 0.94 + rnd(s++) * 0.12); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i++, c.set(["#b4714e", "#7f93a3", "#6f8a6a", "#c08a4a", "#d3c6a4", "#e4d8ba", "#efe6cf", "#9d9482"][(rnd(s++) * 8) | 0])); }
    M.castShadow = true; M.name = "people"; return M;
}
/** where one looks up (camera.js): out of the dark in the south; at the fifteen steps, where the wall hides it; in Nikanor's gate */
const SKY = [{ in: [0, 100, 40, 142], y: [-1, 1], up: 0.8, draw: 0.35, toward: [6, 0] }, { in: [71, -8, 90, 8], up: 0.95, draw: 0.45, toward: [30, 0] }, { in: [60, -8, 71, 8], up: 0.98, draw: 0.52, toward: [20, 0] }];
const piece = night => ({ files: ["shapes.glb", "mount.json"], *build({ piece: P, models }) {
    const T = models.mount.json, ground = standing(T.zones), spots = {}; yield; const glb = models.shapes; for (const m of [...glb.children]) { const place = m.name.split("__")[0]; if (night ? place === "plates" : place === "lamps") glb.remove(m); }
    glb.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (/dark|cloth/.test(m.name)) m.castShadow = false; } }); P.root.add(glb); yield; const solids = T.solids.filter(s => !(night ? /^plates/ : /^lampstand/).test(s.id)); P.root.add(people(night ? NIGHT : DAY, ground, solids, T.cams)); yield;
    // the smoke of the altar goes straight up, and no wind bends it (Avos 5:5); by night the bowls
    if (!night) { const h = 90, s = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.5, h, 10, 1, true).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: "#f3eee6", transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); s.position.set(...T.at.at__smoke); P.root.add(s); }
    else for (let i = 1; i < 5; i++) for (let k = 0; k < 4; k++) { const a = Math.PI / 2 * (k + 0.5), f = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 6).scale(1, 1.7, 1), new THREE.MeshBasicMaterial({ color: "#ffd27a" })), p = T.at["at__flame" + i]; f.position.set(p[0] + 1.25 * Math.cos(a), p[1] + 0.6, p[2] + 1.25 * Math.sin(a)); P.root.add(f); }
    for (const s of T.spots) spots[s.id] = [s.x, s.z, s.facing, 0.05, s.y]; return { solids, spots, height: ground, /* one sees half a kilometre here */ sight: [0.12, 1400], skyward: SKY };
} });
export default {
    id: "mountwalk", folder: "mountwalk", title: "Har HaBayis, in gray", script, pieces: { mount: piece(false), night: piece(true) },
    lights: {
        morning: { sky: "#b9cfe2", fog: [260, 1500], hemi: ["#cfdcec", "#b39f7a", 1.05], sun: ["#ffe3b4", 3.1, [14, 9, 6]] },
        dark: { sky: "#e9f0f4", fog: [60, 900], hemi: ["#6d675f", "#40372c", 0.75], sun: ["#ffe3b4", 2.4, [14, 9, 6]], lamps: [{ at: [18.5, -8.6, 236], color: "#ffb566", i: 8, range: 14, flicker: 0.25 }, { at: [18.5, -7, 212], color: "#ffb566", i: 6, range: 14, flicker: 0.25 }], exposure: 1.25 },
        night: { sky: "#0d1428", fog: [160, 900], hemi: ["#9a7448", "#6b4a2a", 0.85], sun: ["#8ea6e8", 0.3, [-6, 12, 5]], lamps: [{ at: [104, 30, 0], color: "#ffbe66", i: 1500, range: 110, flicker: 0.08 }, { at: [92, 26, 0], color: "#ffb050", i: 500, range: 70, flicker: 0.1 }], exposure: 1.1 },
    },
    beds: { wind: { kind: "wind", vol: 0.4 } }, truth: { title: "Har HaBayis, in gray", text: ["Only shapes and measures, to walk through, and only from outside. The measures are changed a little on purpose. Where it stands in the sources and where it's ours: 3d/docs/story/places/2-jerusalem/mount.md."] },
};
