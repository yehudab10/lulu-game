// features/minimap/data.js — 🗺️ the mini-map's numbers, and what lies on the ground of a town that its own definition doesn't say (the sea it was
// built beside, a beach, a park): rectangles in the town's own metres.
import { SAND as CSAND, SEA as CSEA, PIER, STATION, PLOTS } from "../coney/layout.js";
import { WALLS as ROCKS } from "../yacht/sea.js";
import { SHORE } from "../deadsea/layout.js";
import { LOTS } from "../manhattan/data.js";
import { SWITCH as TSQ } from "../timessq/data.js";
import { BUILDINGS as TOWERS, TOWER, SEGS, DEPTH, on } from "../timessq/layout.js";
import { TERM, APRON, RUNWAY, TAXIWAY } from "../airport/layout.js";
import { BEACH } from "../telaviv/beach.js";

/** How far she sees (metres from the middle of the map to its rim): on foot · at the wheel in a town · on the highway; `v` = metres more per m/s, up to `max`. */
export const REACH = { foot: { r: 58, v: 1.6, max: 80 }, town: { r: 88, v: 2.4, max: 150 }, road: { r: 165, v: 5, max: 330 }, air: { r: 260, v: 4, max: 420 } };
/** The map's side in CSS px: [small, big] per kind of screen; `min`: smaller than this it folds into its button. */
export const SIZE = { phone: [108, 124], desk: [156, 200], tv: [210, 264], min: 78, button: 44 };
/** Work a frame may do for it (ms) · how long after she can move it begins (s) · the moving dots: per second, and while she turns. */
export const WORK = { ms: 1.2, share: 0.05, most: 2.5, wait: 1.6, hz: 12, turnHz: 30 };

const FAR = 900, box = (x, z, w, d) => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }), row = (z0, z1) => ({ x0: -FAR, x1: FAR, z0, z1 });
/** water · sand · park · block (a lot something stands on, a pier) · house (a footprint) · poly (a footprint as points) · ground: what is under all of it. */
export const LAND = {
    coney: { sand: [row(CSAND.z0, CSAND.z1)], water: [row(CSEA.z0, FAR)], block: [PIER], house: [STATION].concat(ROCKS.filter(w => w.id === "rocks").map(({ box: b }) => ({ x0: b[0], x1: b[1], z0: b[2], z1: b[3] }))), isle: ROCKS.filter(w => w.id === "light").map(w => w.c), lot: PLOTS.filter(p => !/^(extra|sand)/.test(p.id)).map(p => box(p.x, p.z, p.w, p.d)), ground: "paved" },
    deadsea: { sand: [row(SHORE, -6)], water: [row(-FAR, SHORE)], ground: "sand" },
    manhattan: { ground: "paved", park: LOTS.filter(l => l.kind === "plaza"), house: LOTS.filter(l => l.kind === "corner" || l.kind === "mid"), poly: TSQ.on ? TOWERS.map(footOf).concat([TOWER.pts]) : [] },
    jerusalem: { ground: "paved" },
    telaviv: { ground: "paved", sand: [row(BEACH.WALL, BEACH.SHORE)], water: [row(BEACH.SHORE, FAR)] },
};
/** A Times Square-ish building: its fronts along the street, 24 m deep. */
function footOf(b) { const p = [], q = []; for (const [s, u0, u1] of b.front) { const S = SEGS[s], e = on(s, u0), f = on(s, u1), k = DEPTH; p.push([e.x, e.z], [f.x, f.z]); q.push([e.x - S.nx * k, e.z - S.nz * k], [f.x - S.nx * k, f.z - S.nz * k]); } return p.concat(q.reverse()); }
/** The airport past its landside, in its own frame (f along the terminal, r out from the road): what no road registry knows. */
export const AIRPORT = [["yard", APRON], ["road", { f0: TAXIWAY.f0, f1: TAXIWAY.f1, r0: TAXIWAY.r - TAXIWAY.w, r1: TAXIWAY.r + TAXIWAY.w }], ["road", RUNWAY], ["house", TERM]];
