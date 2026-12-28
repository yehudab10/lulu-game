// features/story/jerusalem2/chapter.js — chapter 2 as it is told the second time (docs/story/2-jerusalem-round-two.md): the script is new, the rest is the first telling's (../jerusalem/chapter.js: pieces, lights, things, its real look).
// `&map=jerusalem2`. The first telling stays playable until this one is whole.
import first from "../jerusalem/chapter.js";
import script from "./script.js";
export default {
    ...first, id: "jerusalem2", script,
    real: { ...first.real, scenes: { ...first.real.scenes, knocking: "siege" } },
};
