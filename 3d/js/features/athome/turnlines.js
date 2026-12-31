// features/athome/turnlines.js — WHAT'S SAID IN CHAPTER 6 (docs/next/home/yourturn.md). id: [who, words]; they go into the story's own list as soon as this file is loaded. Words change here and nowhere else.
import { SAY } from "../fivemin/lines.js";
import "./lines.js";
Object.assign(SAY, {
    // 6.6 seven o'clock
    leaveit6: ["street", "LEAVE it! Lulu! Leave it like THAT!"],
    // 6.10 (whispered; nothing comes after it)
    goodnight6: ["lulu", "Good night, Mrs. Adler."],
});
