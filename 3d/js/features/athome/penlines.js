// features/athome/penlines.js — WHAT'S SAID IN 4.5, The other side of the street (season 2, chapter 4; docs/next/home/platz.md). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
WHO.platz ||= ["PLATZ", "#d9c7a0"];
Object.assign(SAY, {
    // 4.5 The other side of the street
    itstwofiftyeight: ["platz", "It is two fifty-eight. Shoes."], oneavenue: ["platz", "One avenue. Gently, please."], thatwasstraight: ["platz", "That was straight."], thecircle: ["platz", "The circle was not necessary."],
});
