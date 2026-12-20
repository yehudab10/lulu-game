// features/careers/civic.js — 🌍 THE CIVIC CLIENT (roadmap 64 stage 4; plan §11). Who holds each town's office, the term's
// stage, the result, the week's decree — from her own town's term (election.js) until the relay's /civic/* answers.
import { SLATE } from "./roles/mayor.js";
import { C, pos, on_ } from "./election.js";
export const civic = {
    get on() { return on_(); },
    /** The town's mayor now: "lulu" (her) | an NPC id. */
    mayorOf(town) { const c = C(), p = pos(); return on_() && c.office && c.office.town === town && c.office.term === p.term ? "lulu" : ((SLATE[town] || [])[0] || {}).id || null; },
    stage: () => pos().stage,
    result: () => (on_() ? C().result : null),
    decree: () => null,
};
