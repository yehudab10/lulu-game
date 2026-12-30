// features/fivemin/windows.js — 4.4 "FIVE MINUTES": the hall of windows (chapter 4). The names of its questions and deeds begin with wi….
import { facts } from "./state.js";
export const COND = { wilate: () => facts().came === "late", wiback: () => facts().came === "back" };
export const ACT = {};
export const PLACES = {};
export const BEATS = [
    { id: "windows", from: { place: "sthall", mirel: "car" }, steps: ["tapefive", 0.4, "anybodyin", "tapefive", 0.6, ["if", "wilate", ["backinfive"], [["if", "wiback", ["backinfive", 2, "imbackhere"], ["comeon"]]]], 0.6] },
];
