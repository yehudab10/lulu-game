// features/fivemin/closet.js — 4.5 THE STRING: Fraidy's closet, the plan, the thirty-seven tickets (chapter 4). The names of its questions and deeds begin with cs….
import { facts } from "./state.js";
export const COND = { cslate: () => facts().came === "late", csgave: () => true };
export const ACT = {};
export const PLACES = {};
export const BEATS = [
    { id: "closet", from: { place: "sthall", mirel: "car" }, steps: ["draft", "tantefraidy", "youpulled", "inwindows", "atape", ["if", "cslate", ["soundedme", "soundslike"]], "retired", "holdthis", "holdit", "whatsitfor", "stays37", "ifletgo", "then38", "sugar", "ourroad", "itstops", "busturned", "abagel", "anoval", "whybend", "thetrucks", "thebusdid", "getout", "lighton", "sixtyyears",
        "whosethese", "tookanumber", "nonames", "and38", "bunim38", "haveaseat", "andtheclock", "atfive", "herwriting", "myglasses", "stringback", ["if", "csgave", [], ["luluno"]], "inmycar", "howlook", "comesee", "ofcoursecome", "justsaid", "draftagain", 0.6] },
];
