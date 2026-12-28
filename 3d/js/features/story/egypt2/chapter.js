// features/story/egypt2/chapter.js — chapter 1 told a second time (docs/story/script/1-egypt-v2.md): new words, music, steps, sounds; the rest is the first telling's (../egypt/chapter.js: pieces, lights, things, its real look).
// `&map=egypt2`. The first telling stays as it is until this one takes its place. Test: storyegyptsecond.
import first from "../egypt/chapter.js";
import script from "./script.js";
import { FROM } from "./from.js";
import { music, sounds, made, rustle, steps, floors } from "./heard.js";
import acting from "../look/acting_egypt2.js";
export default { ...first, acting, id: "egypt2", script, from: FROM, ahead: () => import("./ahead.js"), music, made, rustle, steps, floors, sounds: { ...first.sounds, ...sounds } };
