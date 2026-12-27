// features/minimap/data.js — 🗺️ the mini-map's numbers, and what lies on the ground of a town that its own definition doesn't say (the sea it was
// built beside, a beach, a park): rectangles in the town's own metres.
import { WALK } from "../coney/layout.js";

/** How far she sees (metres from the middle of the map to its rim): on foot · at the wheel in a town · on the highway; `v` = metres more per m/s, up to `max`. */
export const REACH = { foot: { r: 58, v: 1.6, max: 80 }, town: { r: 88, v: 2.4, max: 150 }, road: { r: 165, v: 5, max: 330 }, air: { r: 260, v: 4, max: 420 } };
/** The map's side in CSS px: [small, big] per kind of screen; `min`: smaller than this it folds into its button. */
export const SIZE = { phone: [96, 116], desk: [156, 200], tv: [210, 264], min: 78, button: 44 };
/** Work a frame may do for it (ms) · how long after she can move it begins (s) · the moving dots: per second, and while she turns. */
export const WORK = { ms: 2, wait: 1.6, hz: 12, turnHz: 30 };

const SEA = 900;
export const LAND = {
    coney: { sand: [{ x0: -SEA, x1: SEA, z0: WALK.z1, z1: 176 }], water: [{ x0: -SEA, x1: SEA, z0: 176, z1: SEA }], ground: "yard" },
    deadsea: { sand: [{ x0: -SEA, x1: SEA, z0: -46, z1: -6 }], water: [{ x0: -SEA, x1: SEA, z0: -SEA, z1: -46 }], ground: "sand" },
    manhattan: { ground: "yard" }, jerusalem: { ground: "yard" }, telaviv: { ground: "yard" },
};
