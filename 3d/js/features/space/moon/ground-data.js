// features/space/moon/ground-data.js: 🌕 the ground up there in numbers and words. Pure (tests import it in node). What other parts need too (where things stand, her weight, how many prints) is in moon-data.js.
import { GROUND, LOW } from "./moon-data.js";

const D = Math.PI / 180;
/** A direction out of a compass turn (0 = the way she climbs out, +z; 90 = to the right hand of somebody who looks back at the ship, +x) and a height, both in degrees → [x, y, z] in the ground's own metres */
export const dirOf = (az, el) => [Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), Math.cos(az * D) * Math.cos(el * D)];
/** Where the sun and Earth stand in the black, seen from the ground. They don't move while she is there (a day lasts a month). Earth: size = half of how wide it is, degrees (in truth 1: from here it is what she came for). */
export const SKY = { sun: { az: 68, el: 15.5 }, earth: { az: -52, el: 14.5, size: 3.7 } };
SKY.sun.dir = dirOf(SKY.sun.az, SKY.sun.el); SKY.earth.dir = dirOf(SKY.earth.az, SKY.earth.el); SKY.earth.dist = 1 / Math.sin(SKY.earth.size * D);
/** Bloom (HIGH): from how bright on (sunlit white is about 1), how soft that edge is, how much. ride = core/post.js' own numbers */
export const GLOW = { ride: { thr: 1, knee: 0.6, k: 0.42 }, moon: { thr: 2.4, knee: 0.4, k: 0.16 } };
/** The ball she stands on is small: its radius in metres decides how close the horizon is. */
export const BALL = 2600;
/** Seconds, metres. hop = what a tap gives (m/s), leap = held down to the bottom (six times what the same press gives at home: 7.5 m); push = how long her knees take to get there */
export const WALK = {
    hop: LOW.jump, leap: 4.93, push: 0.50, quick: 0.13, air: 1.15, grip: 9, turn: 7, r: 0.36, slope: 0.62,
    far: GROUND.edge, turnAt: GROUND.turn, belt: 0.92,
};
export const L = {
    edge: ["That's far enough. I can see where I came from.", "I'd like to keep the ship in sight, thank you.", "Any further and it's tomorrow."],
    dark: "It's dark down there. I'm not dressed for dark.",
    jump: ["Oh! …Still going up.", "I could get used to these legs.", "Look, Ima. No bus."],
    home: "Go home",
};
