// features/story/egypt/chapter.js — CHAPTER 1, Atara (3d/docs/story/script/1-egypt.md, on ci/story-script). Being built: gray boxes for the room, gray people, the script's own words. What comes from the places and look sessions takes the place of these, piece by piece.
import { grayPiece, walls } from "../gray.js";
import { grayPerson } from "../figure.js";
import { lamb } from "./lamb.js";
import { THINGS } from "./things.js";
import script from "./script.js";
const mud = "#a58a68", dark = "#8a7154";
export default {
    id: "egypt", folder: "egypt", title: "Atara", opening: "A room, before it is light.", script,
    soon: { title: "To be continued", text: ["This chapter is being built. It goes this far for now."] },
    pieces: {
        /** One room, five by four, a stair to the roof. West: the wall to Meryt, one brick thick, with the round patch low down. */
        room: {
            *build({ piece }) {
                const steps = Array.from({ length: 7 }, (_, i) => ({ x: -0.2 + i * 0.3, z: -1.62, w: 0.3, d: 0.62, h: 0.26 * (i + 1), color: dark }));
                const r = yield* grayPiece({ ground: "#8f7757", size: [14, 12], color: mud, boxes: [...walls(0, 0, 5.2, 4.4, { e: 0.7 }, 2.4, 0.28), ...steps, { x: -2.44, z: 0.55, w: 0.05, d: 0.62, h: 0.6, y: 0.05, color: "#7c6547", ghost: true }, { x: -1.75, z: 1.45, w: 0.8, d: 1.75, h: 0.03, color: "#b7a072", ghost: true }, { x: 0.1, z: 1.55, w: 1.5, d: 0.7, h: 0.03, color: "#b7a072", ghost: true }, { x: 2.05, z: -1.5, w: 0.42, d: 0.42, h: 0.75, color: "#a5623f" }] }); piece.root.add(r.parts); return { solids: r.solids };
            },
            spots: { her: [-0.62, 0.75, 90], lamb: [0.5, 0.75, -90], stoneOut: [0.35, 0.75, 0, 0.02], hadas: [0.12, 0.0, 10], chanan: [2.15, 0.7, 90], grandpa: [-1.75, 1.45, 180], sandalsOn: [-1.75, 1.62, 90, 0.36], bowl: [-1.0, -1.35, 0, 0.0], byBowl: [-0.95, -0.75, 180], inBowl: [-1.0, -1.35, 0, 0.06], mat: [0.1, 1.55, 90, 0.04], bundle: [-2.0, 0.05, 0, 0.0], byBundle: [-1.35, 0.05, -90], opened: [-1.75, 0.05, 0, 0.02], byWall: [-0.75, 0.35, -90], nail: [2.4, 1.35, 90, 1.5], byDoor: [1.7, 0.7, 90], byGrandpa: [-1.05, 1.35, -90], ring: [0.2, -1.05, 0], foot: [1.05, 1.5, -90], out: [3.6, 0.7, 90], corner: [1.7, 1.6], jar: [1.75, -1.1], low: [-2.0, 0.6], kneel: [0, 1.15, 180], old: [0, -0.72, 0], watch: [-0.85, 0.45, 90], sneeze: [0.75, -0.35, -60], work: [0, 0.15, 0, 0.02] },
        },
    },
    lights: {
        dark: { sky: "#1a1512", fog: [10, 30], hemi: ["#c9b8a0", "#6b5844", 0.95], sun: ["#8fa0c8", 0.35, [9, 7, 2]], lamps: [{ at: [-0.6, 1.35, -0.5], color: "#ffcf9c", i: 3.6, range: 7, flicker: 0.18 }], exposure: 1.05 },
        dawn: { sky: "#c79a80", fog: [14, 50], hemi: ["#dcb99a", "#6b5238", 1.1], sun: ["#ffb87c", 1.6, [12, 4, 3]], lamps: [{ at: [-0.6, 1.15, -0.4], color: "#ffa858", i: 2, range: 6, flicker: 0.18 }] },
        morning: { sky: "#cfc0a4", fog: [14, 50], hemi: ["#eadfca", "#7a6448", 1.35], sun: ["#ffe2b0", 1.9, [10, 9, 4]], lamps: [], exposure: 1 },
        night: { sky: "#0a0807", fog: [8, 24], hemi: ["#6e5842", "#2a1d14", 0.5], sun: ["#8090b8", 0.12, [6, 9, 3]], lamps: [{ at: [0.42, 0.75, 0.05], color: "#ffc48a", i: 2.2, range: 5, flicker: 0.2 }], exposure: 1.05 },
    },
    beds: { house: { kind: "room", vol: 0.3 }, night: { kind: "room", vol: 0.14 } },
    person: spec => (spec.id === "lamb" ? lamb() : grayPerson(spec)),
    thing: id => THINGS[id](),
};
