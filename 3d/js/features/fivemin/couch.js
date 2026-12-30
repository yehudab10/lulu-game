// features/fivemin/couch.js — 4.9 THE COUCH: one in the morning, and four (chapter 4). The names of its questions and deeds begin with co….
import { facts } from "./state.js";
export const COND = { colate: () => facts().came === "late" };
export const ACT = {};
export const PLACES = {};
/** The note on the blanket. (Late: there's none.) sent: she had already been sent off again once (3, B): that's twice. */
export const note = (f = facts()) => (f.came === "late" ? null : ["Thank you for the soup" + (f.came === "with" ? ", and for the dancing." : f.sent ? ". You came back twice." : ". You came back."), "I'd like to leave it at that.", "M."]);
export const BEATS = [
    { id: "couch", cut: true, from: { place: "stima", mirel: "none" }, steps: [["if", "colate", ["morningnine", "dontsay"], ["morningjust", "ninesharp"]], 1.6] },
];
