// features/fivemin/uptown.js — 4.1 THE DRIVE, 4.2 OUTSIDE (chapter 4, docs/next/five/number37.md). The names of its questions and deeds begin with up….
import { facts, S } from "./state.js";
import * as talk from "./talk.js";
import * as CARD from "./card.js";
export const HOUR = 60;
/** Minutes left on Getz's timer, wound up outside City Hall. */
export const left = () => Math.max(1, HOUR - Math.floor((S.t - (facts().wound ?? S.t)) / 60));
export const COND = { upback: () => facts().came !== "late" };
export const ACT = { upcard: () => { talk.setNumber(left); CARD.chapter("4 · NUMBER 37"); }, upwind: () => { facts().wound = S.t; } };
export const PLACES = {};
export const BEATS = [
    { id: "uptown", cut: true, from: { place: "sthall", mirel: "car" }, steps: [["do", "upcard"], 3, ["if", "upback", ["confetti"]], 0.6] },
    { id: "steps", from: { place: "sthall", mirel: "car" }, steps: ["isitopen", "alwaysopen", "arentyou", "fromhere", "yougo", "askwhat", "theyknowwhat", ["if", "upback", [["do", "upwind"], "takeanhour"], ["illbe"]], 0.8] },
];
