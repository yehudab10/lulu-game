// SEASON 2, HOW LONG EVERY SCENE IS (chapters 1 to 5, as the story plays them, one after the other): with nobody, with somebody who taps the sign of the hand once a second, and with somebody who taps once a second on one and the same spot in the lower part of the picture. `(name, chapter)`. The players are five/stubborn.js's.
// It prints, per scene and player: PACE | chapter | beat | who | seconds | speech: how many of them somebody's talking | first: when there's a hand for the first time | sign: how long there's one altogether | bare: the longest without one (from when) | taps | lines. It measures; what's too slow is for somebody to say who has looked at it.
// PACE_WHO=taps: only that one.
const L = require("./ten.js"), WHO = ["nobody", "taps", "blind"];
module.exports = (name, ch) => ({ ...L.list(name, WHO.filter(w => !process.env.PACE_WHO || w === process.env.PACE_WHO).map(w => [w, ch, { pace: true }])), byname: true });
