// features/space/orbit/orbit-data.js: the ride in numbers and in words. Nothing else in here.
/** Seconds. before = from the lift's door to liftoff when nobody dawdles (quick = she has done this) */
export const RIDE = { lift: 18, liftQuick: 9, before: 74, beforeQuick: 47, hold: 14, silence: 2, prompt: 8, music: 3, round: 540, long: 0.034 };
/** Where the flight goes: lat, lon, one turn round Earth. Seas and coasts by day, an evening, a night full of lamps, a morning over a sea. */
export const ROUTE = [[39.6, -73], [43, -46], [39.5, -13], [38.5, 11], [31.5, 31], [25.5, 58], [21.5, 82], [24, 108], [32.5, 129], [38, 152], [37, 180], [33, -152], [34.5, -121], [38.5, -97]];
export const CLOUDS = 30 * Math.PI / 180;                      // (so she comes out over a broken deck, with the coast still clear)
export const L = {
    lift: ["In you go. It's an elevator. It only has two buttons and one of them is a sticker.", "Don't look down. Everybody says that. Look down, it's gorgeous."],
    curtain: "Nobody look! She's changing!", dressed: ["It's snug. It's snug where I wasn't expecting snug.", "Trousers. I'm only wearing trousers because it's space."], view: ["I can see my exit. I can see everybody's exit.", "That's the highway? It's so quiet from here."],
    getzel: "Hey! HEY! Close the window up there!", touch: ["Hi. Be nice.", "It's warm. Why is it warm?"], inside: "Oh, it's like the inside of a sofa.",
    strap: "Hold: pull the strap", stuck: "Tap: give it a yank", strapWords: ["One.", "Two.", null], stuckWord: "It fit on the ground!", shut: ["And that's a click.", "Fine. Breathing is extra."], out: "Get out", home: "Go home",
    tz: { in: ["Mrs. Tzenner here. The soup is belted in. Now you.", "Mrs. Tzenner speaking. Sit. Straps. The soup already did hers."], hold: "We're holding. It's one strap. We'll wait.", ready: "Good. She's in. Everybody off my grass.", four: "Did everybody eat?", answer: ["I had half a kugel!", "Define eat!"], go: "So go!", off: "She didn't eat. I knew.", ears: ["Hello? You there? …She's fine. She's looking.", "I'll stop talking now."] },
    climb: ["Oh. Oh no. Oh, wow.", "My cheeks are in my ears!"], cloud: "Is that it? Is that a cloud? I'm IN it.", black: "…It's the middle of the day.", breath: "…", free: "Hold: open the straps", freeWords: ["Click.", "Click.", "…oh."], first: ["Nobody's honking.", "It's so quiet.", "I can cover my whole street with my thumb."], on: "Go on",
};
