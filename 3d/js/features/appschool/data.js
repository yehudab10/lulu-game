// features/appschool/data.js — 🌱 the greenhouse: the switch, the save's shape, names and lines (roadmap 82). No imports.
import { restWord } from "../seasons/restword.js";
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]appschool=([^&]*)/) || [])[1];
/** THE SWITCH: `?appschool=0` turns it off for a page, `?appschool=1` on. Off = the Workshop as it was, the greenhouse locked. */
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
export const ID = "appschool", ROOM = "appsGreenhouse";
export const SAVE = { met: 0, loan: 0, done: {}, apps: {}, at: null };

/** WHERE apps are made, in ONE spot: at a computer (roadmap 93; `desk` is set by features/computer while it is on), else on her phone.
 *  Words · how it opens / closes · `skin` the class of the box they are drawn in (both boxes have it) · `low` a box shorter than this (px) gets the flat bar. */
export const PLACE = {
    desk: false,
    get have() { return this.desk ? "yours" : "on your phone"; },
    get full() { return this.desk ? "There's no room for another app. Delete one first." : "Your phone is full of apps. Delete one first."; },
    get back() { return this.desk ? "It goes on, at any computer. Yours at home, the one at City Hall. Under my name. I'll be there. I'm always there." : "It goes on, on your phone, wherever you are. In Apps, under my name. I'll be there. I'm always there."; },
    open(ctx, arg) { return this.desk ? !!ctx.computer.open(arg) : !!(ctx.phone && ctx.phone.openPhone && ctx.phone.openPhone("apps", arg)); },
    close(ctx) { return this.desk ? !!ctx.computer.close() : !!(ctx.phone && ctx.phone.closePhone()); },
    skin: ".lphone", low: 340,
};

/** What people in the greenhouse say (the game's voice). */
export const L = {
    meet: [
        "You're not from the garden committee. Good. I'm Mrs. Kern.",
        "The thing apps are written in, Pip? I wrote it. On the back of a kugel recipe. The engineers had a language with nine hundred words. I raised six children on eleven.",
    ],
    loan: ["You don't have a phone that runs apps. Take this one, it's the classroom's. It runs what you make on it and nothing else.", "Keep it as long as you like. Yanky lost the other one."],
    ask: ["Yes?", "Sit. Or stand, it's a greenhouse.", "You're back. The pots noticed."],
    askNew: "So. We plant one?",
    get back() { return [PLACE.back]; },
    /** (with computers there is nothing to lend: the classroom's stands right there) */
    noPhone: "To have it in your pocket you'd need a Kumquat 7. The computer doesn't mind. Sit.",
    whoYanky: "That's Yanky. He's an intern. Three weeks now. Nobody has told him what he does, so I told him to water.",
    whatPip: "A pip is a seed. You put it in, you wait, you get something bigger than you planned. Same with an app. Same with children.",
    yankyIdle: ["This one's had enough water. …Just a bit more.", "Is it an app yet?", "Nobody's told me what I do here.", "I named this one Moshe.", "She says it's not magic. It looks like magic."],
    kernIdle: ["Yanky. That's a chair.", "Not so much water.", "Nobody rushes a pip."],
    yanky: ["Hi! I'm Yanky. I'm the intern. I press things and then I say what happened.", "I watered the phones once. Only once.", "Mrs. Kern says I'm her best tester. She says it with a look."],
    shelf0: "An empty shelf, with a label: YOURS.",
    get shut() { return restWord("Closed. A note on the glass: SHABBOS. THE PLANTS ARE ALSO RESTING."); },
};
