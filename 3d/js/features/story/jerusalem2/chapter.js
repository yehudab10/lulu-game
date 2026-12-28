// features/story/jerusalem2/chapter.js — chapter 2 as it is told the second time (docs/story/2-jerusalem-round-two.md): the script is new, the rest is the first telling's (../jerusalem/chapter.js: pieces, lights, things, its real look).
// `&map=jerusalem2`. The first telling stays playable until this one is whole.
import first from "../jerusalem/chapter.js";
import script from "./script.js";
import { FROM } from "./from.js";
import { gray, lights } from "../mountwalk/chapter.js";
import { music, sounds, made, rustle, steps, beds } from "./heard.js";
import { toys } from "./toys.js";
import { withSounds } from "../play/heard.js";
import { BED, BEDFIRE } from "./light.js";
import acting from "../look/acting_jerusalem2.js";
export default {
    acting, toys, ...first, id: "jerusalem2", script: { ...script, scenes: withSounds(script.scenes) }, from: FROM, ahead: () => import("./ahead.js"), pieces: { ...first.pieces, mount: gray(false, "../mountwalk/"), night: gray(true, "../mountwalk/") }, lights: { ...first.lights, dawnyard: first.lights.day, bed: BED, bedfire: BEDFIRE, hillday: lights.morning, hillgold: lights.gold, hilldark: lights.dark, hillnight: lights.night, cellar: { ...first.lights.cellar, lamps: [...first.lights.cellar.lamps, /* (what comes back from the wall, on Shimon's face) */ { at: [2.0, 1.55, 1.8], color: "#ffbd78", i: 2.4, range: 3.4, flicker: 0.1 }] } }, music, made, rustle, steps, sounds: { ...first.sounds, ...sounds }, beds: { ...first.beds, ...beds },
    real: { ...first.real, scenes: { ...first.real.scenes, knocking: "siege", home: "day", race: "day", bed: "hollow", ...Object.fromEntries(["up", "court", "round", "gold", "gate", "boy"].map(k => [k, "hill"])), ...Object.fromEntries(["rail", "lamps", "oil", "city"].map(k => [k, "hillnight"])) } },
};
