// features/story/jerusalem2/chapter.js — chapter 2 as it is told the second time (docs/story/2-jerusalem-round-two.md): the script is new, the rest is the first telling's (../jerusalem/chapter.js: pieces, lights, things, its real look).
// `&map=jerusalem2`. The first telling stays playable until this one is whole.
import first from "../jerusalem/chapter.js";
import script from "./script.js";
import { music, sounds, made, rustle, steps, beds } from "./heard.js";
export default {
    ...first, id: "jerusalem2", script, music, made, rustle, steps, sounds: { ...first.sounds, ...sounds }, beds: { ...first.beds, ...beds },
    real: { ...first.real, scenes: { ...first.real.scenes, knocking: "siege" } },
};
