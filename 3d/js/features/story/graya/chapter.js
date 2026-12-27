// features/story/graya/chapter.js — GRAY TEST CHAPTER A, five minutes: read it as the example of how a chapter is written (3d/docs/story/ENGINE.md). Every verb of check.js › VERBS is in here or in grayb.
// Two pieces: a room, then the street while she's busy in the room. The street has a model file (pillar.glb, made by scripts/story/gray-glb.js).
import { grayPiece, walls } from "../gray.js";
import { field } from "../solids.js";
import script from "./script.js";
export default {
    id: "graya", folder: "graya", title: "Gray test A", script,
    pieces: {
        room: { *build({ piece }) { const r = yield* grayPiece({ size: [12, 10], boxes: [...walls(0, 0, 8, 6, { e: 0 }), { x: -3, z: -2.1, w: 1.4, d: 1.2, h: 0.5 }, { x: 0, z: -2.3, w: 1.8, d: 0.7, h: 0.8 }, { x: 1.2, z: 1.2, w: 1.2, d: 0.9, h: 0.78 }, { x: -3.2, z: 1.9, w: 1, d: 0.8, h: 0.9 }] }); piece.root.add(r.parts); return { solids: r.solids }; },
            spots: { bed: [-2, -1.6, 90], stove: [0, -1.6, 180], table: [1.2, 0.4, 0], door: [3.5, 0, 90], bread: [1, 1.2, 0, 0.8], book: [1.5, 1.2, 0, 0.8], candle: [-0.4, -2.3, 0, 0.82], corner: [-1, 1.2, 135], fire: [0.4, -2.3] } },
        street: { files: ["pillar.glb"], *build({ piece, models }) {
            const boxes = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) boxes.push({ x: s * (5 + (i % 3) * 0.3), z: -24 + i * 6, w: 5.6, d: 5.6, h: 4.5 + (i * 7 % 5) * 0.5 }); boxes.push({ x: 1.4, z: -6, w: 1.2, d: 1, h: 1.6 }, { x: -1.3, z: 4, w: 1.4, d: 1.1, h: 1.7 }, { x: 0, z: 27.5, w: 8, d: 1, h: 5 }, { x: 0, z: -27.5, w: 8, d: 1, h: 5 });
            const heights = { x0: -16, z0: -32, step: 4, y: Array.from({ length: 17 }, (_, k) => Array(9).fill(+(1.6 * Math.cos(Math.min(1, Math.max(0, (k - 5) / 7)) * Math.PI) - 1.6).toFixed(2))) }, y = field(heights);      // (it falls by 3.2 m in the middle)
            for (const b of boxes) { b.y = y(b.x, b.z) - 1; b.h += 1; } const r = yield* grayPiece({ boxes, heights }); piece.root.add(r.parts); yield; const P = models.pillar; P.position.set(-1.6, y(-1.6, 12), 12); piece.root.add(P); return { height: r.height, solids: [...r.solids, { x: -1.6, z: 12, w: 0.7, d: 0.7, h: 3, y: y(-1.6, 12) }] }; },
            spots: { start: [0, -23, 0], cart: [1.4, -7.1, 0], barrels: [-1.4, 5.1, 180], well: [-0.7, 12, -90], gate: [0, 25.5, 0], far: [0, 22, 180], near: [0.6, -10, 180], mid: [0, 7, 180], mother: [-1, -22, 0], end: [1, 24, 180] } },
    },
    lights: {
        lamp: { sky: "#141216", fog: [14, 40], hemi: ["#a89a88", "#4a4038", 0.8], sun: ["#8fa0c8", 0.3, [6, 12, 4]], lamps: [{ at: [0.4, 1.3, -2], color: "#ff9d4d", i: 6, range: 7, flicker: 0.25 }, { at: [1.2, 1.7, 1.2], color: "#ffc07a", i: 3, range: 5, flicker: 0.1 }] },
        dawn: { sky: "#b98f7c", fog: [16, 60], hemi: ["#d8b8a6", "#6b5a50", 1.1], sun: ["#ffb27a", 1.7, [-12, 6, 10]] },
        noon: { sky: "#c9c2b2", fog: [24, 80], hemi: ["#e6e2d6", "#8a7c68", 1.4], sun: ["#fff1d6", 2.4, [-5, 14, 3]] },
    },
    beds: { fire: { kind: "fire", vol: 0.5 }, wind: { kind: "wind", vol: 0.6 } },
    truth: { title: "What is true", text: ["Nothing: this is a test chapter. At the end of a real one this page says which facts are true and where to read more, and that the family is invented."] },
};
