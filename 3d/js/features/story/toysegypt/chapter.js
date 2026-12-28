// features/story/toysegypt/chapter.js — THE TOYS OF EGYPT, GRAY: each one by itself, to find out whether anybody does it a third time without being asked (3d/docs/story/script/1-fun.md, script/action.md). Not a chapter, no story:
// 3d/story.html?story=1&map=toysegypt&scene=hand | handnight | lamb | crowd. The room, the stairs and the street are the first telling's own, in its own measures; the people are gray (toys/doll.js). Test: storytoysegypt.
import first from "../egypt/chapter.js";
import script from "./script.js";
import { doll } from "../toys/doll.js";
import { sounds, steps } from "../egypt2/heard.js";
export default {
    id: "toysegypt", folder: "egypt", title: "The toys of Egypt, gray", script,
    pieces: first.pieces, lights: { ...first.lights, room: { ...first.lights.inside, hemi: ["#b09a7c", "#6b5338", 0.8], sun: ["#ffe6bd", 1.5, [-7, 9, 6]], lamps: [{ at: [-2.6, 1.9, -1.9], color: "#ffe9c8", i: 5, range: 7 }] }, asleep: { sky: "#141a2e", fog: [30, 110], hemi: ["#6a7296", "#40332a", 0.55], sun: ["#9db4e8", 0.2, [3, 7, 9]], lamps: [{ at: [-1.05, 0.62, -3.05], color: "#ffb977", i: 1.5, range: 3.2, flicker: 0.14 }], exposure: 1.2 } }, beds: first.beds, steps, floors: { row: "earth" }, sounds: { ...first.sounds, ...sounds },
    toys: { hand: () => import("./hand.js").then(m => m.playHand), handnight: () => import("./handnight.js").then(m => m.playHandNight), lamb: () => import("./out.js").then(m => m.playOut), crowd: () => import("./crowd.js").then(m => m.playCrowd) },
    person: spec => (spec.id.startsWith("lamb") ? first.person({ ...spec, id: "lamb" }) : doll(spec)), thing: first.thing,
};
