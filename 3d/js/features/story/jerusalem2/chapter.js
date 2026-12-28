// features/story/jerusalem2/chapter.js — chapter 2 as it is told the second time (docs/story/2-jerusalem-round-two.md): the script is new, the rest is the first telling's (../jerusalem/chapter.js: pieces, lights, things, its real look).
// `&map=jerusalem2`. The first telling stays playable until this one is whole.
import first from "../jerusalem/chapter.js";
import script from "./script.js";
import { FROM } from "./from.js";
import { gray, lights } from "../mountwalk/chapter.js";
import { music, sounds, made, rustle, steps, beds } from "./heard.js";
import acting from "../look/acting_jerusalem2.js";
export default {
    // (sound: up to 19.5 MB at once in the shop, where the most is said; how two pieces of music overlap there makes a megabyte more or less)
    acting, ...first, budget: { ...first.budget, sound: 22 }, id: "jerusalem2", script, from: FROM, ahead: () => import("./ahead.js"), pieces: { ...first.pieces, mount: gray(false, "../mountwalk/"), night: gray(true, "../mountwalk/") }, lights: { ...first.lights, hillday: lights.morning, hillgold: lights.gold, hilldark: lights.dark, hillnight: lights.night, cellar: { ...first.lights.cellar, lamps: [...first.lights.cellar.lamps, /* (what comes back from the wall, on Shimon's face) */ { at: [2.0, 1.55, 1.8], color: "#ffbd78", i: 2.4, range: 3.4, flicker: 0.1 }] } }, music, made, rustle, steps, sounds: { ...first.sounds, ...sounds }, beds: { ...first.beds, ...beds },
    real: { ...first.real, scenes: { ...first.real.scenes, knocking: "siege", ...Object.fromEntries(["up", "court", "round", "gold", "gate", "boy"].map(k => [k, "hill"])), ...Object.fromEntries(["rail", "lamps", "oil", "city"].map(k => [k, "hillnight"])) } },
};
