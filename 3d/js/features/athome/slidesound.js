// features/athome/slidesound.js — what one hears on the hill (slide.js, roofs.js) and in the houses (supper.js, bath.js). The files: assets/fivemin/sound (made by docs/story/sound/make/slide-sounds.py), played by the player Story Mode has (fivemin/sound.js).
// One mouth at a time, for whichever of them is there. heard(name, how, or): the recording; as long as it isn't there yet, `or` (the tones it was built with), so nothing is ever silent.
import { ctx, hook } from "../../core/ctx.js";
import { LOOPS, TAKES, NEEDS, load, free, has, mouth } from "../fivemin/sound.js";
LOOPS["slide-street"] = 10; Object.assign(TAKES, { "roof-creak": 3, "supper-slide": 3, "fork-clink": 4, "tub-slide": 2, "fringe-swing": 2, "pot-bounce": 3 });
Object.assign(NEEDS, {
    hillrun: ["slide-street", "slide-off", "roof-creak", "roof-tock-brick", "roof-tock-wood", "roof-tock-tin", "awning-catch", "awning-throw", "pot-bounce", "cart-past", "look-back"],
    hillsupper: ["slide-street", "supper-slide", "supper-bump", "fork-clink", "fringe-swing"], hillbath: ["slide-street", "tub-slide", "tub-bump", "carp-plop", "fringe-swing"],
});
let M = null, at = "";
/** to be heard from the first frame on: awaited before the scene is there, but never for long */
export const readySounds = place => Promise.race([load(place), new Promise(r => setTimeout(r, 2500))]);
export function opens(place) { if (M) M.stop(0.3); if (at && at !== place) free(at); at = place; void load(place); M = mouth(); }
export function shuts() { if (!M) return; M.stop(0.3); free(at); M = null; at = ""; }
export const heard = (name, o = {}, or) => { if (M && has(TAKES[name] ? `${name}-${o.take || 1}` : name)) M.play(name, o); else if (or) or(); };
/** The street under it all. bad: 0 … 1 · under: how much of it is left (1; a third while she looks back; less in a house); 0: silence, at once */
export function street(bad, under = 1) { if (!M) return; M.tick(); M.to("slide-street", under * (0.34 + 0.40 * bad), { tc: under ? 0.18 : 0.015, rate: 0.96 + 0.12 * bad }); }
/** (for tests) what goes round right now */
export const loops = () => (M ? M.loops() : {});
hook("prerender", () => { if (M && ctx.paused) M.tick(); }, 51);
