// features/story/mountwalk/chapter.js — HAR HABAYIS IN GRAY, to walk on and to look through its cameras (`&map=mountwalk`), no story. The shapes are shapes.glb, the ground and the walls mount.json, both made by
// 3d/docs/story/places/2-jerusalem/mount.py (read mount.md there). Only from outside: behind the curtain of the Heichal there's nothing. The people are gray, and only there to show how big it is.
import * as THREE from "three";
import { standing } from "./ground.js";
import { people } from "./people.js";
import script from "./script.js";
import { SIGHT, SKY } from "./sky.js";
import { dressed, drawMount } from "./dressed.js";
const GRAY = /[?&]gray\b/.test(location.search);          // (&gray: the bare shapes, to measure by)
export const gray = (night, at = "") => ({ files: [at + "shapes.glb", at + "mount.json"], *build({ piece: P, models }) {
    const T = models.mount.json, ground = standing(T.zones), spots = {}; yield; const glb = models.shapes; for (const m of [...glb.children]) { const place = m.name.split("__")[0]; if (!night && place === "city") glb.remove(m); }
    glb.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (/dark|cloth/.test(m.name)) m.castShadow = false; } }); glb.traverse(m => { if (m.isMesh && /yard_light/.test(m.name)) { m.material = new THREE.MeshBasicMaterial({ color: "#ffbe66" }); m.castShadow = false; } }); P.root.add(glb); yield; const solids = T.solids; P.root.add(people(T, night, night ? 0.4 : 0.12, ground, solids)); yield;
    // the smoke of the altar goes straight up, and no wind bends it (Avos 5:5); by night the bowls
    if (!night) { const h = 90, s = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.5, h, 10, 1, true).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: "#f3eee6", transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide })); s.position.set(...T.at.at__smoke); P.root.add(s); }
    else for (let i = 1; i < 5; i++) for (let k = 0; k < 4; k++) { const a = Math.PI / 2 * (k + 0.5), f = new THREE.Mesh(new THREE.SphereGeometry(0.62, 8, 6).scale(1, 1.7, 1), new THREE.MeshBasicMaterial({ color: "#ffd27a" })), p = T.at["at__flame" + i]; f.position.set(p[0] + 1.25 * Math.cos(a), p[1] + 0.6, p[2] + 1.25 * Math.sin(a)); P.root.add(f); }
    for (const s of T.spots) spots[s.id] = [s.x, s.z, s.facing, 0.05, s.y]; return { solids, spots, height: ground, sight: SIGHT, skyward: SKY };
} });
export const lights = {
        morning: { sky: "#b9cfe2", fog: [260, 1500], hemi: ["#cfdcec", "#b39f7a", 1.05], sun: ["#ffe3b4", 3.1, [14, 9, 6]] },
        /** (beside the gold plates on the twelve steps) */ gold: { sky: "#b9cfe2", fog: [260, 1500], hemi: ["#cfdcec", "#b39f7a", 1.05], sun: ["#ffe3b4", 3.1, [14, 9, 6]], lamps: [{ at: [141.0, 1.9, 3.7], color: "#ffc45a", i: 3, range: 3 }] },
        dark: { sky: "#e9f0f4", fog: [60, 900], hemi: ["#6d675f", "#40372c", 0.75], sun: ["#ffe3b4", 2.4, [14, 9, 6]], lamps: [{ at: [18.5, -8.6, 238], color: "#ffb566", i: 8, range: 14, flicker: 0.25 }, { at: [18.5, -7, 218], color: "#ffb566", i: 6, range: 14, flicker: 0.25 }], exposure: 1.25 },
        night: { sky: "#0d1428", fog: [160, 900], hemi: ["#9a7448", "#6b4a2a", 0.85], sun: ["#8ea6e8", 0.3, [-6, 12, 5]], lamps: [{ at: [104, 30, 0], color: "#ffbe66", i: 1500, range: 110, flicker: 0.08 }, { at: [92, 26, 0], color: "#ffb050", i: 500, range: 70, flicker: 0.1 }], exposure: 1.1 },
};
export default {
    id: "mountwalk", folder: "mountwalk", title: "Har HaBayis, in gray", script, pieces: GRAY ? { mount: gray(false), night: gray(true) } : { mount: dressed(false), night: dressed(true) },
    draw(r, s, c) { if (!GRAY) return drawMount(r, s, c); r.render(s, c); },
    lights,
    beds: { wind: { kind: "wind", vol: 0.4 } }, truth: { title: "Har HaBayis, in gray", text: ["Only shapes and measures, to walk through, and only from outside. The measures are changed a little on purpose. Where it stands in the sources and where it's ours: 3d/docs/story/places/2-jerusalem/mount.md."] },
};
