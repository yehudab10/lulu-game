// features/hands/data.js — 🙌 the switch and the words. PURE.
export const ID = "hands";
export const SWITCH = { on: true };          // `?hands=0` off for a page
/** What the ✋ says while she's on it, and what the game says once, the first time (one line at the bottom, no pop-up). */
export const WORD = { push: "HEAVE", count: "NOW", hold: "HOLD", carry: "LIFT", chain: "PASS" };
export const HOW = { push: "Push when the ring closes", count: "Three, two, one, then push", hold: "Hold on when the ring closes", carry: "Your corner is sinking: lift it", chain: "Pass it on when it reaches you" };
export const L = {
    on: ["All right. My hands are clean. WERE clean.", "I've got it. I've got it. I don't have it.", "Lift with the knees! Whose knees?!"],
    off: ["My back would like a word.", "I'm coming right back. Probably.", "It was like that when I got here."],
    good: ["HEAVE!", "And… HUP!", "It MOVED! Did you see that?!", "Again! AGAIN!"],
    bad: ["That was my own foot.", "Wrong way! …Was that me?", "I'm pushing! I'm pushing the AIR!"],
};
