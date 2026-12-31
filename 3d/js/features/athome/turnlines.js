// features/athome/turnlines.js — WHAT'S SAID IN CHAPTER 6 (docs/next/home/yourturn.md). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { SAY, WHO } from "../fivemin/lines.js";
import "./lines.js";
Object.assign(WHO, { sidewalk: ["SIDEWALK", "#d9c9b0"], neighbor: WHO.neighbor || ["NEIGHBOR", "#e6b8c8"] });
Object.assign(SAY, {
    // 6.3 A bow (goodevening6: the one who's head down; youare6: somebody else, right way up. Small, far away, friendly)
    yourstreet: ["lulu", "It's Lulu. Your street's going up. Hold your coffee."], goodevening6: ["sidewalk", "Good evening! You're upside down!"], youare6: ["sidewalk", "YOU'RE upside down!"], enoughforme: ["neighbor", "That's enough for me. Good night, everybody!"],
});
