// features/fivemin/resting.js — 4.7 RESTING: the car, the laugh, East 34th, and on to East 15th (chapter 4). The names of its questions and deeds begin with rs….
import { facts } from "./state.js";
export const COND = { rsback: () => facts().came !== "late" };
export const ACT = {};
export const PLACES = {};
export const BEATS = [
    { id: "resting", from: { place: "sthall", mirel: "car" }, steps: [["if", "rsback", ["minutesleft"]], "whatsaid", "saidfivemin", 1.4, "amaninside", "notonight", ["beat", "sheresting"]] },
    { id: "sheresting", cut: true, from: { place: "stima", mirel: "car" }, steps: ["sheresting", "tobubbe", ["if", "rsback", ["whereiscouch"], ["gowet"]], 0.8] },
];
