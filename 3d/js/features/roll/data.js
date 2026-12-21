// features/roll — every number + every use of the roll, as DATA (ci/roll2: "Rolling still doesn't seem to have a great
// use case most of the time"). index.js reads this table every frame on foot: the first use whose test is TRUE right now
// lights the roll button with its one word; nothing true → a plain ROLL.

/** The uses, in priority order (the first true one names the button). `test` is the detector in index.js (DETECT);
 *  `word` is the button's label, `call` the style callout when the roll pays off, `pts` its style points. */
export const USES = [
    // 🙅‍♀️ the cop on her tail is winding up / diving to grab her (features/foot/lunge.js does the rest)
    { id: "dodgeCop", test: "copLunge", word: "DODGE", icon: "🙅‍♀️", what: "the cop's grab misses" },
    // 🫳 a pickpocket reaching for her bag (features/underworld › the reaction window): rolled away, he grabs air (ci/thieves)
    { id: "dodgeThief", test: "thiefReach", word: "DODGE", icon: "🫳", what: "the pickpocket grabs air" },
    // 🚗 a car about to clip her: a roll in the last moment = a near miss, no heart lost
    { id: "carDodge", test: "carThreat", word: "DODGE", icon: "🚗", call: "🚗 NEAR MISS!", pts: 300, what: "the car misses — no heart lost" },
    // 🛬 coming down hard (off a car roof, a porch, a wall…): roll out of the landing, no stumble, keep her speed
    { id: "tumble", test: "hardLanding", word: "TUMBLE", icon: "🛬", call: "🛬 TUMBLE!", pts: 150, what: "no stumble, she keeps her speed" },
    // 🌳 a cop chasing her and cover right beside her: roll in behind it and he loses her
    { id: "hide", test: "cover", word: "HIDE", icon: "🌳", call: "🌳 HIDDEN!", pts: 250, what: "the cop loses sight of her" },
];

export const TUNE = {
    // 🚗 DODGE: a car (faster than a shove — foot's 3.2 m/s) heading at her, this close to contact, lights the button
    car: { warn: 0.7, minV: 3.2, range: 34, pad: 0.55, hold: 0.7, by: 3.2 },   // s to contact · m/s · m looked at · m beside its flank · s of shield after · m beside it that's still a NEAR MISS
    // 🛬 TUMBLE: a landing faster than this (m/s down) is a STUMBLE (her speed drops to `keep`, a longer crouch) unless she
    // rolls out of it — a full jump on flat ground (~9.5) is fine; off a car roof / a porch / a wall it isn't
    stumble: { v: 10.5, keep: 0.35, t: 0.42, late: 0.22 },           // late: s after touchdown a roll still saves it
    // 🌳 HIDE: the cop this far back (m) or more; cover within `reach` m (a roll's length) with a spot `behind` m past its
    // edge; she ends within `close` m of it and it stands between them (`edge` m of slack) → hidden. He searches where he
    // last saw her (`seenBack` m toward him) for `search` s, then gives up. She's spotted if she moves `stay` m off the
    // spot, he walks within `spotR` m, or the cover's no longer between them.
    hide: { copMin: 7, reach: 3.6, minR: 0.45, behind: 0.6, close: 1.4, edge: 0.6, seenBack: 3, search: 2.6, stay: 2.4, spotR: 3.2 },
    // ⚡ the CHAIN: a roll → her run is a little faster for a moment (foot's FAST list, capped with ☕ at 1.25×)
    chain: { mul: 1.12, dur: 0.9 },
    // a breath between moves: a press inside it is remembered and goes the moment it's over (no slide-spam across the map)
    cool: 0.3,
};
