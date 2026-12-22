// features/works/lots.js — the LOTS something can be built on. PURE (server/ideas.mjs imports it too): each one is also a WHERE of
// the Big Idea's blocks. `plot` = its place in coney/layout.js. A lot opens when the ones before it are taken: Mr. Fink always
// finds another "temporary" one, so nobody is ever told there's no room.
import { addWhere } from "../bigidea/ideas.js";
import { minutes } from "./books.js";
/** Nobody's filling in forms. */
export const HURRY = 0.7;
/** Minutes from the hole to the ribbon for an idea on a lot (the relay and every screen count the same). */
export const buildMins = idea => { const o = (idea && idea.opts) || {}, n = (v, d) => (v === 0 || v === 1 || v === 2 ? v : d); return minutes({ size: n(o.size, 1), safety: n(o.safety, o.permit === "none" ? 0 : 1) }) * (o.permit === "none" ? HURRY : 1); };
export const LOTS = {
    "coney:extra": { town: "coney", plot: "extra", name: "The empty lot by the boardwalk", say: "on the empty lot by the boardwalk", kinds: ["ride"] },
    "coney:extra2": { town: "coney", plot: "extra2", name: "Mr. Fink's other lot", say: "on Mr. Fink's other lot", kinds: ["ride"] },
    "coney:extra3": { town: "coney", plot: "extra3", name: "The lot Mr. Fink found under a tarp", say: "on the lot Mr. Fink found under a tarp", kinds: ["ride"] },
};
// the sand (2026-12-22): `late` = the relay may not know them yet (net.js › knows: it says which lots it has; an older one has none of these)
[["sand1", "The sand by the pier", "on the sand by the pier"], ["sand2", "The sand across from the big wheel", "on the sand across from the big wheel"], ["sand3", "The sand across from the coaster", "on the sand across from the coaster"], ["sand4", "The far end of the sand", "at the far end of the sand"]]
    .forEach(([plot, name, say]) => { LOTS["coney:" + plot] = { town: "coney", plot, name, say, kinds: ["ride"], late: 1 }; });
const ROW = (town, spot, name, say) => ({ town, spot, name, say, kinds: ["work", "shop"] });
Object.assign(LOTS, {          // (the towns': town/towns/<id>.js › clearings, by `spot`. They all stand open)
    "midwood:lot1": ROW("midwood", "worksLot1", "The empty lot on Avenue L", "on the empty lot on Avenue L"), "midwood:lot2": ROW("midwood", "worksLot2", "The empty lot on E 8th St", "on the empty lot on E 8th St"),
    "lakewood:lot1": ROW("lakewood", "worksLot1", "The empty lot on Carpool Ln", "on the empty lot on Carpool Ln"), "lakewood:lot2": ROW("lakewood", "worksLot2", "The empty lot on Minivan Way", "on the empty lot on Minivan Way"),
    "manhattan:lot1": Object.assign(ROW("manhattan", "worksLot1", "The empty lot on Broadway", "on the empty lot on Broadway"), { late: 1, tags: ["busy", "shops"] }), "manhattan:lot2": Object.assign(ROW("manhattan", "worksLot2", "The empty lot on Pine St", "on the empty lot on Pine St"), { late: 1, tags: ["busy", "shops"] }),          // (2026-12-22)
});
for (const id in LOTS) addWhere(id, { town: LOTS[id].town, kind: "lot", card: LOTS[id].name, say: LOTS[id].say, tags: LOTS[id].tags ? LOTS[id].tags : LOTS[id].spot ? ["homes"] : ["seaside", "old"] });
export const isLot = id => typeof id === "string" && Object.prototype.hasOwnProperty.call(LOTS, id);
/** The lots of a town that stand open: every taken one, and the first free one. taken(id) → bool · knows(id): the relay has it */
export function openLots(town, taken, knows = () => true) { const out = []; let free = false; if (Object.values(LOTS).some(l => l.town === town && l.spot)) return Object.keys(LOTS).filter(id => LOTS[id].town === town && knows(id)); for (const id in LOTS) { if (LOTS[id].town !== town || !knows(id)) continue; if (taken(id)) out.push(id); else if (!free) { free = true; out.push(id); } } return out; }
