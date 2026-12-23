// features/appschool/data.js — 🌱 the greenhouse: the switch, the save's shape, names and lines (roadmap 82). No imports.
const Q = typeof location !== "undefined" ? location.search : "";
const QS = (Q.match(/[?&]appschool=([^&]*)/) || [])[1];
/** THE SWITCH: `?appschool=0` turns it off for a page, `?appschool=1` on. Off = the Workshop as it was, the greenhouse locked. */
export const SWITCH = { on: true };
if (QS === "1" || QS === "on") SWITCH.on = true;
if (QS === "0" || QS === "off") SWITCH.on = false;
export const ID = "appschool", ROOM = "appsGreenhouse";
export const SAVE = { met: 0, loan: 0, done: {}, apps: {}, at: null };

/** WHERE apps are made, in ONE spot (roadmap 93 moves the Workshop to a computer: change this, and the lessons follow).
 *  Words · how it opens / closes · `skin` the class of the box they are drawn in · `low` a box shorter than this (px) gets the flat bar. */
export const PLACE = {
    have: "on your phone", full: "Your phone is full of apps. Delete one first.",
    back: "It goes on, on your phone, wherever you are. In Apps, under my name. I'll be there. I'm always there.",
    open: (ctx, arg) => !!(ctx.phone && ctx.phone.openPhone && ctx.phone.openPhone("apps", arg)), close: ctx => !!(ctx.phone && ctx.phone.closePhone()),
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
    back: [PLACE.back],
    whoYanky: "That's Yanky. He's an intern. Three weeks now. Nobody has told him what he does, so I told him to water.",
    whatPip: "A pip is a seed. You put it in, you wait, you get something bigger than you planned. Same with an app. Same with children.",
    yankyIdle: ["This one's had enough water. …Just a bit more.", "Is it an app yet?", "Nobody's told me what I do here.", "I named this one Moshe.", "She says it's not magic. It looks like magic."],
    kernIdle: ["Yanky. That's a chair.", "Not so much water.", "Nobody rushes a pip."],
    yanky: ["Hi! I'm Yanky. I'm the intern. I press things and then I say what happened.", "I watered the phones once. Only once.", "Mrs. Kern says I'm her best tester. She says it with a look."],
    shelf0: "An empty shelf, with a label: YOURS.",
    shut: "Closed. A note on the glass: SHABBOS. THE PLANTS ARE ALSO RESTING.",
};
