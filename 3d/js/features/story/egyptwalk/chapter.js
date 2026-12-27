// features/story/egyptwalk/chapter.js — NOT chapter 1: its measures, gray, to walk through and to look through its cameras (`&map=egyptwalk`). From the places session's table (3d/docs/story/places/1-egypt/plan.py makes graybox.json). The chapter itself is story/egypt/.
import * as THREE from "three";
import { tablePiece } from "../table.js";
import script from "./script.js";
const FILE = "graybox.json", LIES = [[/patch/, "#7d5a3c"], [/lambstraw/, "#dcc06a"], [/hearth/, "#8f4a2c"], [/bowl|dish/, "#a5713f"], [/strip/, "#6b5a45"], [/./, "#d8c188"]];
/** The table's row, plus what lies on the floor and the sets this picture needs (only drawn: nobody bumps into them). */
const row = (sets = [], keep = () => true) => { const p = tablePiece(FILE, "row", { ground: "#b39a6b" });
    return { ...p, *build(a) { const T = a.models.graybox.json, B = T.blocks.filter(b => keep(b, T)), r = yield* p.build({ ...a, models: { ...a.models, graybox: { json: { ...T, blocks: B } } } }); yield;
        const parts = [...B.filter(b => b.piece === "row" && b.kind === "ground").map(b => ({ ...b, color: LIES.find(l => l[0].test(b.id))[1] })), ...["frames", ...sets].flatMap(s => T.sets[s].parts)], M = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 1 }), parts.length), m = new THREE.Matrix4(), c = new THREE.Color();
        parts.forEach((b, i) => { M.setMatrixAt(i, m.makeScale(b.w, b.h, b.d).setPosition(b.x, b.y + b.h / 2, b.z)); M.setColorAt(i, c.set(b.color)); }); M.receiveShadow = true; M.castShadow = sets.includes("night"); M.frustumCulled = false; a.piece.root.add(M);
        return { ...r, solids: [...r.solids, ...B.filter(b => b.piece === "row" && b.solid).map(b => ({ ...b }))] }; } }; };      // (a stair is only drawn by table.js; here nobody walks into it)
const lamps = (at, i, range = 5) => [{ at, color: "#ffb566", i, range, flicker: 0.25 }];
export default {
    id: "egyptwalk", folder: "egyptwalk", title: "The row, in gray", script,
    pieces: { row: row(), inside5: row(["marks_in"]), street5: row(["marks_out"]), night: row(["night", "dog"]), meal: row(["night", "meal"]), cut: row([], (b, T) => !T.cams.find(c => c.id === "dollhouse").hide.some(h => b.id.startsWith(h))), roof: tablePiece(FILE, "roof", { ground: "#a98f68" }) },      // cut = THE WALL opened as in a dollhouse
    lights: {
        early: { sky: "#39415a", fog: [30, 120], hemi: ["#6f7896", "#3a3026", 0.75], sun: ["#8fa0c8", 0.35, [-9, 3, 4]], lamps: lamps([-1.5, 1.1, -4.6], 4, 7), exposure: 1.15 },
        sunrise: { sky: "#e8c79a", fog: [40, 130], hemi: ["#d9cdb8", "#8b7148", 0.9], sun: ["#ffc98a", 2.6, [14, 3.2, -1.2]] },
        noon: { sky: "#d9dccf", fog: [60, 160], hemi: ["#efe6d2", "#a78c5e", 1.0], sun: ["#fff3da", 2.6, [1, 12, 6]] },
        room: { sky: "#e6e2d2", fog: [40, 120], hemi: ["#b9a888", "#7a6242", 0.95], sun: ["#fff0d0", 2.2, [1, 12, 6]], exposure: 1.05 },
        late: { sky: "#e3cfa6", fog: [50, 140], hemi: ["#dccbaa", "#8f7448", 0.95], sun: ["#ffdca6", 2.3, [-12, 6, 5]] },
        evening: { sky: "#a9808a", fog: [35, 120], hemi: ["#a08a92", "#5d4732", 0.8], sun: ["#ff9c60", 0.9, [-14, 2, 2]], lamps: lamps([-1.9, 1.0, -5.2], 4) },
        raking: { sky: "#d99a72", fog: [35, 120], hemi: ["#d0a488", "#7a5a3c", 1.3], sun: ["#ff9a55", 3.2, [-14, 3.4, 2.6]], exposure: 1.15 },
        mark: { sky: "#d98a66", fog: [35, 120], hemi: ["#a8867c", "#6a4c34", 1.0], sun: ["#ff9a55", 1.6, [-14, 2.6, 2.2]], lamps: lamps([-1.6, 1.2, -4.2], 9, 9), exposure: 1.5 },
        moon: { sky: "#1c2745", fog: [25, 90], hemi: ["#8a9ac8", "#4a4a52", 1.7], sun: ["#d5e0ff", 3, [-2, 12, 5]], exposure: 1.7 },
        meal: { sky: "#141b30", fog: [25, 90], hemi: ["#5a6078", "#2c211a", 0.7], sun: ["#b9c8ee", 0.6, [-4, 12, 8]], lamps: lamps([-1.86, 0.75, -2.9], 5, 7), exposure: 1.4 },
        night: { sky: "#141b30", fog: [25, 90], hemi: ["#4a5678", "#231c18", 0.6], sun: ["#b9c8ee", 1.1, [-4, 12, 8]], lamps: lamps([-1.0, 0.45, -3.7], 5, 6), exposure: 1.5 },
        dawn: { sky: "#b9b3c0", fog: [35, 130], hemi: ["#b9b4c4", "#6f5d48", 1.05], sun: ["#f0c9b0", 0.7, [14, 2, 1]] },
    },
    beds: { wind: { kind: "wind", vol: 0.4 } }, truth: { title: "The row, in gray", text: ["Only the measures of a place, to walk through. The row is invented."] },
};
