// features/works/lots.js — the LOTS something can be built on. PURE (server/ideas.mjs imports it too): each one is also a WHERE of
// the Big Idea's blocks. `plot` = its place in coney/layout.js. A lot opens when the ones before it are taken: Mr. Fink always
// finds another "temporary" one, so nobody is ever told there's no room.
import { addWhere } from "../bigidea/ideas.js";
import { minutes } from "./books.js";
/** Minutes from the hole to the ribbon for an idea on a lot (the relay and every screen count the same). */
export const buildMins = idea => { const o = (idea && idea.opts) || {}, n = (v, d) => (v === 0 || v === 1 || v === 2 ? v : d); return minutes({ size: n(o.size, 1), safety: n(o.safety, o.permit === "none" ? 0 : 1) }); };
export const LOTS = {
    "coney:extra": { town: "coney", plot: "extra", name: "The empty lot by the boardwalk", say: "on the empty lot by the boardwalk", kinds: ["ride"] },
    "coney:extra2": { town: "coney", plot: "extra2", name: "Mr. Fink's other lot", say: "on Mr. Fink's other lot", kinds: ["ride"] },
    "coney:extra3": { town: "coney", plot: "extra3", name: "The lot Mr. Fink found under a tarp", say: "on the lot Mr. Fink found under a tarp", kinds: ["ride"] },
};
for (const id in LOTS) addWhere(id, { town: LOTS[id].town, kind: "lot", card: LOTS[id].name, say: LOTS[id].say, tags: ["seaside", "old"] });
export const isLot = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(LOTS, id);
/** The lots of a town that stand open: every taken one, and the first free one. taken(id) → bool */
export function openLots(town, taken) { const out = []; let free = false; for (const id in LOTS) { if (LOTS[id].town !== town) continue; if (taken(id)) out.push(id); else if (!free) { free = true; out.push(id); } } return out; }
