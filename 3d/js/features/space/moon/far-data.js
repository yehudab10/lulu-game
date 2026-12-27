// features/space/moon/far-data.js: 🌗 the way there and back in numbers and in words. Nothing else in here. Pure (tests import it in node).
/** The strip of moon she flies over (km: s ahead, x to the right) and how its pictures lie on it: a fan, fine near by and coarse far off. The same numbers as in scripts/space/moon-far.py, which bakes them. */
export const FAN = { s0: 16, s1: 470, z0: 64, w0: 30, w1: 300, k: 150, low: -6.08, high: 6.725 };
/** The moon's size, km. */
export const R = 1737;
/** The sun over that strip: `up` degrees over the ground at s = `at`, `az` degrees to the right of straight ahead. Its light is baked, so it stands still up there. */
export const SUN = { at: 80, up: 15, az: -112 };
/** Seconds of each part, in the order they come. There: burn + coast + turn + down (moon-data.js › WAY.there). out / in = the ladder. */
export const PART = { burn: 8, coast: 12.6, turn: 19, down: 17.6, out: 11.2, in: 7.6, back: 34 };
/** The way down: from how high (m), when the inside of the picture changes over to the ground (s), when the lens is outside, when it stands. push = what her hand does (m/s²), off = how far from the middle it can be */
export const DOWN = { from: 330, swap: 3.1, out: 5.2, touch: 15.8, push: 2.4, off: 9, soft: 0.55 };
/** The way back: when the lens goes in again, when the picture changes over, when Earth starts to come nearer, when the moon is under the window */
export const UP = { in: 7.6, swap: 10.2, near: 13.2, free: 18.2 };
/** What is said. L = her, tz = Mrs. Tzenner on the radio, who gets farther away by the word */
export const W = {
    on: "Keep going", skip: "Skip ahead",
    tz: { rail: "Hold on to the rail, sweetheart. There's a second pot.", gone: "That was the little Shlepper. From here you roll. Like my brother-in-law.", far: ["Lulu? You're getting ve… take a sw…", "…ulu? …oup… …orty minutes at three-fif…"], back: "…ulu? Lulu! There you are. I kept your plate." },
    burn: ["There's MORE?", "Oh! It has a second floor!"], small: "It fits in the window now.", kugel: "Everybody I know is behind that kugel.", poke: "Push the kugel", there: "There you all are.",
    rise: "…They left the light on for me.", down: ["That's the ground? It needs a sweeping.", "Slowly. Slowly. It's somebody's moon."],
    lean: "I can lean it! Left. The other left.", soft: ["…We parked.", "Nobody honked."], hard: ["Sorry! Sorry, moon.", "Everything jumped. Me too."],
    door: "Backwards. Like getting out of a pool.", up: "Everything I did today is down there.", home: ["There's the door.", "It's getting big again. Good."],
};
