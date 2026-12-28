// features/story/jerusalemwalk/chapter.js — NOT chapter 2: its measures, gray, to walk through and to look through its cameras (`&map=jerusalemwalk`). From the places session's table (3d/docs/story/places/2-jerusalem/plan.py makes graybox.json and frames.js).
// On the hill stands the light version of the House (mountwalk/far.glb), no card any more.
import * as THREE from "three";
import { tablePiece } from "../table.js";
import FRAMES from "./frames.js";
import script from "./script.js";
const FILE = "graybox.json", GROUND = { home: "#c9b78f", roof: "#b7a47c", way: "#bfae86", under: "#6f675a", bank: "#a08e6c", field: "#9a8a66" };
/** One piece of the table, with what lies on its floor, the sets this picture needs (only drawn) and without what it hides. */
const piece = (id, sets = [], hide = []) => { const p = tablePiece(FILE, id, { ground: GROUND[id] }), FAR = id === "roof" || sets.includes("hill_way") ? ["../mountwalk/far.glb", "../mountwalk/farplace.json"] : [];
    return { ...p, files: [...p.files, ...FAR], *build(a) {
        const T = a.models.graybox.json, B = T.blocks.filter(b => b.id !== "hill_card" && !hide.some(h => b.id.startsWith(h))), r = yield* p.build({ ...a, models: { ...a.models, graybox: { json: { ...T, blocks: B } } } }); yield;
        const mine = B.filter(b => b.piece === id), parts = [...mine.filter(b => b.kind === "ground").map(b => ({ ...b, color: "#a8875c" })), ...sets.flatMap(s => T.sets[s].parts.filter(q => s !== "hill_way" || q.id !== "card"))], M = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 1 }), Math.max(1, parts.length)), o = new THREE.Object3D(), c = new THREE.Color(); M.count = parts.length;
        parts.forEach((b, i) => { o.position.set(b.x, (b.y || 0) + b.h / 2, b.z); o.rotation.y = (b.turn || 0) * Math.PI / 180; o.scale.set(b.w, b.h, b.d); o.updateMatrix(); M.setMatrixAt(i, o.matrix); M.setColorAt(i, c.set(b.color)); }); M.castShadow = M.receiveShadow = true; M.frustumCulled = false; a.piece.root.add(M);
        // the House, far off: the light version of the one she walks up to (2-jerusalem/mount.md), at a third of the size, a third as far
        const at = id === "roof" ? "roof" : sets.includes("hill_way") ? "steps" : null; if (at) { const w = a.models.farplace.json[at], g = a.models.far.clone(); g.position.set(...w.position); g.rotation.y = w.turn * Math.PI / 180; g.scale.setScalar(w.scale); a.piece.root.add(g); }
        return { ...r, solids: [...r.solids, ...mine.filter(b => b.solid).map(b => ({ ...b }))] };
    } }; };
const lamp = (at, i, range = 5) => [{ at, color: "#ffb566", i, range, flicker: 0.25 }];
export default {
    id: "jerusalemwalk", folder: "jerusalemwalk", title: "Yerushalayim, in gray", script,
    pieces: { home: piece("home", ["always", "salt", "good"]), roof: piece("roof", ["sukkah"]), way: piece("way", ["doors", "guests"]), under: piece("under"), bank: piece("bank"), field: piece("field"), ...Object.fromEntries(FRAMES.map(c => [`cam_${c.id}`, piece(c.piece, c.sets, c.hide)])) },
    lights: {
        morning: { sky: "#e6cfae", fog: [60, 220], hemi: ["#d8cbb6", "#8b7650", 0.95], sun: ["#ffd09a", 2.3, [14, 5, 3]] },
        oven: { sky: "#59627c", fog: [40, 160], hemi: ["#8d8a88", "#4a3a2a", 0.7], sun: ["#a9b4d6", 0.4, [9, 6, 3]], lamps: lamp([1.35, 0.7, -3.4], 5, 6), exposure: 1.15 },
        day: { sky: "#d5dcd8", fog: [70, 240], hemi: ["#ebe3d0", "#a08c62", 1.0], sun: ["#fff0d2", 2.5, [5, 12, 6]] },
        glow: { sky: "#33406a", fog: [50, 220], hemi: ["#6c7296", "#4a3c2c", 0.75], sun: ["#ffbe6a", 2.6, [12, 3.4, -9]], exposure: 1.1 },
        above: { sky: "#0d1428", fog: [60, 160], hemi: ["#8a86a0", "#5a4a3a", 1.0], sun: ["#ffb45e", 1.2, [9, 5, -9]], exposure: 1.25 },
        dust: { sky: "#c9bfa6", fog: [40, 190], hemi: ["#d2c6aa", "#8a7750", 0.95], sun: ["#f0d9b0", 1.6, [-10, 7, 5]] },
        shut: { sky: "#e9e2cc", fog: [40, 160], hemi: ["#a89a84", "#54452f", 1.0], sun: ["#000000", 0, [0, 1, 0]], exposure: 1.3 },
        night: { sky: "#141b30", fog: [40, 160], hemi: ["#56607f", "#2a221c", 0.7], sun: ["#b9c8ee", 0.7, [-4, 12, 8]], lamps: lamp([2.6, 1.2, -2.2], 2.5, 6), exposure: 1.45 },
        cellar: { sky: "#0e0c0a", fog: [6, 40], hemi: ["#5a5044", "#231c16", 0.6], sun: ["#000000", 0, [0, 1, 0]], lamps: lamp([2.4, 1.1, 1.3], 4, 7), exposure: 1.5 },
        drain: { sky: "#14100c", fog: [5, 30], hemi: ["#6a5f50", "#2b231b", 0.8], sun: ["#000000", 0, [0, 1, 0]], lamps: lamp([9.6, 1.2, 1.5], 3, 7), exposure: 1.6 },
        room: { sky: "#141b30", fog: [30, 120], hemi: ["#6a6470", "#2e251d", 0.7], sun: ["#b9c8ee", 0.5, [-4, 12, 8]], lamps: lamp([3.6, 1.3, 6.4], 4, 6), exposure: 1.4 },
        out: { sky: "#2a2436", fog: [30, 140], hemi: ["#8f8398", "#5a4a3e", 1.1], sun: ["#ff9a55", 1.4, [-7, 6, 9]], exposure: 1.5 },
        first: { sky: "#c7a994", fog: [40, 160], hemi: ["#bfae9f", "#6f5d48", 1.0], sun: ["#ffb888", 1.5, [-12, 4, -3]] },
    },
    beds: { wind: { kind: "wind", vol: 0.4 } }, truth: { title: "Yerushalayim, in gray", text: ["Only the measures of a place, to walk through. The bakery and the lane are invented; the great wall is as long as the one that stands. The measures of the House on the hill are changed a little on purpose."] },
};
