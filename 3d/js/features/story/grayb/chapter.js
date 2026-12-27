// features/story/grayb/chapter.js — GRAY TEST CHAPTER B, five minutes: another map after A, a crowd, a held camera that walks along, sitting, night coming, a small house inside, a choice that changes the way. Built like A.
import { grayPiece, walls } from "../gray.js";
import script from "./script.js";
export default {
    id: "grayb", folder: "grayb", title: "Gray test B", script,
    pieces: {
        square: { *build({ piece }) { const boxes = [{ x: 0, z: 14, w: 30, d: 3, h: 6 }, { x: 0, z: -14, w: 30, d: 3, h: 6 }, { x: -16, z: 0, w: 3, d: 30, h: 7 }, { x: 16, z: -9, w: 3, d: 13, h: 7 }, { x: 16, z: 9, w: 3, d: 13, h: 7 }, { x: 0, z: 0, w: 2.2, d: 2.2, h: 0.9 }]; for (let i = 0; i < 6; i++) boxes.push({ x: -9 + i * 3.4, z: 9.5, w: 1.8, d: 1, h: 0.95 }); const r = yield* grayPiece({ size: [40, 34], boxes, color: "#b0a48e" }); piece.root.add(r.parts); return { solids: r.solids }; },
            spots: { in: [13, 0, -90], well: [0, -2, 0], stall: [-5.6, 8.2, 0], bench: [-10, -9, 40], aunt: [-9, -8.4, -140], onWell: [0, -0.9, 0, 0.92], out: [13.5, 0, 90], a: [-12, 4], b: [0, 5.5], c: [8, 2.4], d: [14, 0.5], house: [-10, 11.4, 0], child: [-8.4, -7.6, -140], aunt2: [-1.4, 4.4, 90], c1: [13, 1.4, 90], seller: [-5.6, 10.8, 180] } },
        house: { *build({ piece }) { const r = yield* grayPiece({ size: [8, 8], boxes: [...walls(0, 0, 5, 5, { s: 0 }), { x: -1.6, z: -1.6, w: 1.2, d: 1.2, h: 0.5 }, { x: 1.4, z: -1.5, w: 1, d: 1, h: 0.75 }] }); piece.root.add(r.parts); return { solids: r.solids }; }, spots: { in: [0, 1.8, 180], bed: [-0.7, -1.2, -120], table: [1.4, -0.7, 180], onTable: [1.4, -1.5, 0, 0.77], wall: [-2, 0.6, -90], cloth: [0.5, 0.6, 180], coat: [-1.9, 1.7], pot: [1.9, 0.6], shoes: [1.7, 1.9], byDoor: [-0.9, 2.1, 0] } },
    },
    lights: { noon: { sky: "#c2bba8", fog: [24, 80], hemi: ["#ece6d6", "#8a7c68", 1.4], sun: ["#fff1d6", 2.3, [-6, 14, -4]] }, dusk: { sky: "#7a5a62", fog: [14, 55], hemi: ["#b08f94", "#4d4048", 0.9], sun: ["#ff9a66", 1.3, [-14, 4, 2]] }, night: { sky: "#0d0e16", fog: [8, 30], hemi: ["#5a6488", "#24222a", 0.7], sun: ["#8fa0d8", 0.5, [6, 14, 4]], lamps: [{ at: [1.4, 1.5, -1.5], color: "#ffb060", i: 5, range: 6, flicker: 0.2 }] } },
    beds: { people: { kind: "murmur", vol: 0.55 }, rain: { kind: "rain", vol: 0.5 } },
};
