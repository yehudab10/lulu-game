// features/chopper/place.js — 🚁 where it stands, as TOWN DATA (pure: the towns import it): the empty lot in Midwood, the field in Lakewood.
import { SWITCH } from "./data.js";
import { ORIGIN } from "../manhattan/data.js";
import { ORIGIN as CONEY } from "../coney/layout.js";
import { BERTH } from "../yacht/data.js";
/** The gap in the houses on E 34th St's east side, Avenue M → L (block 4,0's west face; town/build.js › clearings). Off = the houses stay. */
export const chopperClearing = o => (SWITCH.on ? [Object.assign({ block: "4,0", face: "w", w: 22, d: 19, spot: "chopperLot" }, o)] : []);
/** Where each site's middle is in its town (the town's own meters) and which way its front (+z) looks: Hoch Air's lot, front to E 34th St ·
 *  the slab behind the trees on Route 9's far side, the way out to the street is +x. `pad` in the site's own frame: where the skids stand. */
export const SITES = {
    midwood: { kind: "roof", x: 105.5, z: -19, h: -Math.PI / 2, pad: { x: -1.6, y: 6.96, z: -2.2 } },
    lakewood: { kind: "field", x: -38.5, z: 191, h: Math.PI / 2, pad: { x: 0, y: 0.11, z: 0 } },
};
/** Hoch's stand at JFK, on the lawn between the bottom fence and the car park (the airport's own frame, f along · r away from the road; its front is
 *  toward the terminal). `reach`: no further from there than this by air (the next lap's airport is not this one). */
export const JFK = { kind: "field", f: 76, r: 86, pad: { x: 0, y: 0.11, z: 0 }, reach: 13500, near: 700 };
/** Manhattan's edge: the bare strip between the river and West St, front to the street. No road goes there from here as she flies: `cloud` is the way in from
 *  the cloud over the harbor (cloud.js; the town's own meters), the skyline on her right all along. */
export const MANHATTAN = { id: "manhattan", town: "manhattan", origin: ORIGIN, kind: "field", x: -274, z: -178, h: Math.PI / 2, pad: { x: 0, y: 0.11, z: 0 }, see: [0, -20], cloud: [[560, -800], [380, -640], [170, -520], [-60, -455], [-250, -395], [-345, -290]] };
/** The H on her own ship off Coney Island (features/yacht: u 46 from the stern, on the roof behind the wheel; only the two longer ships have one). Its front is
 *  toward the wheel: `walk` is the way there past the wheel's desk (the site's own frame), `stand` where she ends (the ship's u, v, y), `hoch` where he waits.
 *  In over the beach, never over Mr. Langer's. */
export const YACHT = { id: "yacht", town: "coney", origin: CONEY, kind: "deck", x: BERTH.x + 46, z: BERTH.z, h: -Math.PI / 2, pad: { x: 0, y: 8.12, z: 0 }, floor: 8, walk: [[2.35, 8.1, 6], [2.35, 8, 9.6], [2.35, 8, 13], [0.6, 8, 14.8]], stand: [31.2, 0.6, 8], hoch: [3.3, 13.4, 0.3],
    see: [20, 40], cloud: [[660, 560], [520, 400], [380, 250], [260, 165], [150, 138], [70, 146]] };
/** Midwood's way up into it: over Lulu's house, along the Q, out by the far corner. */
export const SKY = { midwood: [[92, 60], [66, 190], [-50, 268], [-190, 236], [-300, 120], [-330, -60]] };
/** The roof it may not land on: the town's wedding hall (flat, 9.72 m; its front is +z of this frame, where Officer Blum waits). `over`: the corners on the way. */
export const HALLS = {
    midwood: { kind: "ledge", x: 130, z: -80, h: 0, pad: { x: 0, y: 9.74, z: 0 }, front: [-3.4, 17.6], over: [[92, 60], [104, 178], [40, 262], [-120, 240], [-214, 120], [-150, -30], [10, -130]] },
    lakewood: { kind: "ledge", x: 187, z: 178, h: Math.PI, pad: { x: 0, y: 9.74, z: 0 }, front: [-3.4, 17.6], over: [[-8, 264], [110, 318], [262, 300], [296, 190], [252, 60], [196, 100]] },
};
/** A point of a site's frame → the town's own meters. */
export function inTown(id, x, z) { const S = SITES[id], c = Math.cos(S.h), s = Math.sin(S.h); return { x: S.x + x * c + z * s, z: S.z - x * s + z * c }; }
/** "Once around": over which corners of the town (its own meters), from the pad and back to it. */
export const ROUND = {
    midwood: [[92, 60], [104, 178], [48, 268], [-110, 262], [-222, 196], [-236, 20], [-176, -140], [-30, -158], [84, -116]],
    lakewood: [[-8, 264], [96, 318], [236, 288], [296, 170], [268, 26], [150, -14], [20, 30], [-30, 110]],
    manhattan: [[-345, -90], [-420, 20], [-530, 10], [-580, -130], [-520, -320], [-360, -480], [-140, -590], [50, -610], [130, -540], [80, -450], [-90, -405], [-250, -345], [-310, -260]],          // (over the water: the towers are taller than he is brave)
};
