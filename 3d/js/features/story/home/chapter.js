// features/story/home/chapter.js — her house in Midwood, the way in. GRAY until the script says what happens here (3d/docs/story/script/): the stage is ready, the words are only to try it.
import { grayPiece, walls } from "../gray.js";
export default {
    id: "home", folder: "home", title: "Midwood", opening: "Midwood. A Sunday night.",
    pieces: { room: { *build({ piece }) { const r = yield* grayPiece({ ground: "#9b8b78", size: [9, 8], boxes: [...walls(0, 0, 8, 6, { e: 1 }), { x: -2.6, z: -2.2, w: 1.6, d: 0.7, h: 0.9 }, { x: 0.6, z: 0.4, w: 1.4, d: 0.9, h: 0.75 }, { x: 2.2, z: -2.6, w: 1.8, d: 0.5, h: 2 }] }); piece.root.add(r.parts); return { solids: r.solids }; },
        spots: { sofa: [-2.4, 1.6, 90], drawer: [-2.6, -1.5, 180], on: [-2.6, -2.2, 0, 0.92], hall: [3.4, 1, 90], table: [0.6, 1.3, 180], onTable: [0.6, 0.4, 0, 0.77] } } },
    lights: { evening: { sky: "#1c1a20", fog: [20, 60], hemi: ["#b9a994", "#5b4c40", 1.0], sun: ["#ffd9a8", 0.6, [6, 12, 4]], lamps: [{ at: [0.6, 2.1, 0.4], color: "#ffbf80", i: 7, range: 8 }], exposure: 1.05 } },
    beds: { quiet: { kind: "room", vol: 0.5 } },
    script: {
        first: "evening", her: { name: "Lulu", color: "#c2577e" }, cast: {}, things: { box: { name: "the little box", size: [0.2, 0.12, 0.14], color: "#b98a4a" } },
        scenes: { evening: { piece: "room", light: "evening", bed: "quiet", her: "sofa", things: { box: "on" }, beats: [
            { note: "Midwood. Tonight." }, { think: "It's been in that drawer since before I was born." }, { take: "box", goal: "Take the box out of the drawer." }, { quiet: true }, { put: "box", at: "onTable", goal: "Put it on the table." },
            { choose: [{ t: "Open it", to: "opened" }, { t: "Leave it for tonight", then: [{ think: "It's not going anywhere." }, { fade: "out" }, { wait: 0.5 }, { fade: "in" }], to: "evening2" }], id: "open" }] },
            evening2: { piece: "room", light: "evening", bed: "quiet", her: "table", things: { box: "onTable" }, beats: [{ go: "table", goal: "Go back to the table." }, { think: "All right. All right." }, { to: "opened" }] },
            opened: { piece: "room", light: "evening", bed: "quiet", her: "table", things: { box: "onTable" }, cam: { from: [1.9, 1.7, 2.2], at: "onTable", fov: 34 }, beats: [{ think: "Somebody held this before me. You can feel where." }, { fade: "out", secs: 1.6 }, { map: "graya" }] } },
    },
};
