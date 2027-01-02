// SEASON 2, HOW LONG EVERY SCENE IS (chapters 1 to 5 and 7, as the story plays them, one after the other; chapter 6: homepace6). One player and one chapter a file, so that none needs much more than ten minutes: hometempo1 to 5: nobody · 6 to 10: somebody who plays · 11 to 15: somebody who taps once a second on one and the same spot in the lower part of the picture · 16 to 18: chapter 7, by the same three · 19: what can come after 7.7. `(name, chapter, player)`. The players are five/stubborn.js's.
// It prints, per scene: PACE | chapter | beat | who | seconds | speech: how many of them somebody's talking | first: when there's a sign of the hand for the first time | sign: how long there's one altogether | bare: the longest without one (from when) | taps | lines.
// And it checks: no scene takes longer than MOST. Playing must never take longer than doing nothing, so that's what nobody needs, and a little.
const L = require("./ten.js");
/** Seconds. */
const MOST = {
  7: { hmlamp: 32, hmpaper: 32, hmlobby: 55, hmlift: 52, hmempty: 70, hmcouch: 44, hmcupboard: 44, hmwall: 45, hmhook: 136, hmrooms: 125, hmsign: 39 },
  8: { hmbell: 35, hmseats: 80, hmglasses: 38, hmtow: 134, hmforty: 55, hmbutton: 146, hmcar: 46 },
  9: { hmlunch: 31, hmboard: 130, hmeight: 16, hmsecond: 24, hmcards: 39, hmcorner: 92, hmway: 92, hmmail: 28, hmgold: 39, hmdinner: 106, hmnapkin: 27, hmthursday: 56 },
  10: { hmfour: 74, hmgray: 78, hmcarspot: 82, hmdouble: 45, hmsandwich: 134, hmthatone: 64, hmacross: 99, hmscrews: 76, hmterrace: 90, hmnomops: 55 },
  11: { hmcake: 52, hmyoursfirst: 39, hmnine: 130, hmbelow: 117, hmshoes: 108, hmlastbutton: 39, hmsmall: 101, hmyours: 59, hmback: 121, hmpast: 52, hmevery: 89 },
  13: { hceye: 63, hchelps: 46, hcedge: 70, hcroofs: 42, hcsupper: 17, hcavenue: 57, hcleft: 118, hcsoup: 85, hctable: 51, hctold: 87, hckept: 76, hcnothing: 90, hclast: 70 },
}, PLAYS = { /* whoever plays is out sooner than whoever does nothing */ hmrooms: 117, hmseats: 65, hmdinner: 92, hmnine: 110, hceye: 52, hcleft: 88, hctold: 82, hckept: 71, hcnothing: 84 }, /* whoever only ever taps on one spot in the lower part of the picture, and never on a sign: where only one thing can be done that's enough (walkin.js › ONE) */ BLIND = { hmhook: 110, hmcupboard: 27, hmbell: 28, hmboard: 95, hmrooms: 117, hmempty: 58, hmlobby: 49, hmlunch: 21, hmsecond: 13, hmcorner: 60, hmthursday: 47, hmscrews: 60, hmterrace: 65, hmnomops: 42, hmbelow: 90, hmshoes: 85, hmlastbutton: 29, hmpast: 41, hceye: 52, hcroofs: 32, hcavenue: 48, hcleft: 88, hctold: 84, hckept: 72, hcnothing: 84 };
module.exports = (name, ch, who, o = {}) => ({ ...L(name, who, ch, { pace: true, most: { ...MOST[ch], ...(who === "nobody" ? {} : Object.fromEntries(Object.entries({ plays: PLAYS, blind: BLIND }[who] || {}).filter(([k]) => (MOST[ch] || {})[k]))) }, ...o }), byname: who === "nobody" });
Object.assign(module.exports, { MOST, PLAYS, BLIND });
/** homewide1 to 7: the three of them, one after the other, sideways */
module.exports.wide = (name, ch) => { const one = who => module.exports(name, ch, who, { wide: true }); return { ...one("nobody"), async run(t) { for (const who of ["nobody", "plays", "blind"]) await one(who).run(t); } }; };
