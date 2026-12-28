// features/story/toys/chapter.js — THE TOYS OF JERUSALEM, GRAY: each one by itself, to find out whether anybody does it a third time without being asked (3d/docs/story/script/2-fun.md). Not a chapter, no story:
// 3d/story.html?story=1&map=toys&scene=ladder | oven | stones | cellar, the two wild ones: bed | roofs, and the danger: stone. The rooms are the first telling's own, in its own measures; the people are gray (doll.js).
import first from "../jerusalem/chapter.js";
import script from "./script.js";
import { doll } from "./doll.js";
import { BED, BEDFIRE } from "../jerusalem2/light.js";
import { strip } from "./strip.js";
import { hear, withSounds } from "../play/heard.js";
export default {
    id: "toys", folder: "jerusalem", title: "The toys, gray", script: { ...script, scenes: withSounds(script.scenes) },
    pieces: { home: first.pieces.home, under: first.pieces.under, bank: first.pieces.bank, strip }, lights: { ...first.lights, yardday: { ...first.lights.day, sun: ["#fff0d2", 2.6, [9, 11, 2]] }, spring: { sky: "#86afd0", fog: [40, 230], hemi: ["#dfe9ee", "#a8936c", 1.25], sun: ["#fff0d2", 2.3, [9, 12, 6]] }, bed: BED, bedfire: BEDFIRE, ovenday: { ...first.lights.oven, hemi: ["#d8cab4", "#8a7256", 1.35] } }, beds: first.beds, steps: { earth: ["step-earth-1", "step-earth-2"], stone: ["step-stone-1", "step-stone-2"] }, floors: { ...first.floors, strip: "earth" },
    sounds: { ...first.sounds, water: ["jar-water-1", "jar-water-2", "jar-water-3"], slap: ["dough-slap-1", "dough-slap-2", "dough-slap-3"], peel: ["loaf-peel-1", "loaf-peel-2", "loaf-peel-3"], "voice-far": ["voice-far-1", "voice-far-2", "voice-far-3", "voice-far-4"], leaves: ["leaves-1", "leaves-2", "leaves-3", "leaves-4"], wings: ["wings-1"], cloth: ["cloth-move-1", "cloth-move-2", "cloth-move-3", "cloth-move-4"], foot: ["step-earth-1", "step-earth-2"], "stone-hit-1": ["stone-hit-1"], "stone-hit-2": ["stone-hit-2"], "stone-hit-3": ["stone-hit-3"], sparrow: ["sparrow-1", "sparrow-2", "sparrow-3", "sparrow-4"], lark: ["lark-1", "lark-2", "lark-3"], pebble: ["stone-put-1", "stone-put-2", "stone-put-3", "stone-put-4"], pick: ["stone-take-1", "stone-take-2", "stone-take-3"], "fall-far": ["fall-far-1", "fall-far-2"], "fire-near": ["fire-near-1", "fire-near-2", "fire-near-3", "fire-near-4"] },
    toys: { ladder: hear("ladder", () => import("../play/ladder.js").then(m => m.playLadder)), oven: hear("oven", () => import("../play/oven.js").then(m => m.playOven)), stones: hear("stones", () => import("../play/stones.js").then(m => m.playStones)), bed: hear("bed", () => import("../play/bed.js").then(m => m.playBed)), stone: () => import("./stone.js").then(m => m.playStone), roofs: hear("roofs", () => import("../play/roofs.js").then(m => m.playRoofs)) },
    person: spec => doll(spec), thing: first.thing,
};
