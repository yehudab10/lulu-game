// 🔗 CRIMES FOR TWO, 2 of 3 — CAUGHT, AND OUT AGAIN (scripts/lib/partnerspair.js › crew): two real pages on the LOCAL relay.
// Another feature's crime for the crew (the bank job): one crew, busted / ok reported per member. Then every way out:
//   broke (the bank's fine is taken at the booking) → bail refused → the judge → the world, Player law off (the default)
//   caught together, Player law on, no official ever answers → one bails out, the other goes through court → both in the world
//   booked again with the bailed charge → court → the slate clean
const { pairTest, crew } = require("../lib/partnerspair.js");
module.exports = pairTest("partners4", crew, { offset: 311, enable: ",law,places,interiors,together,clothes,careers,phone,earn,hustle,world,heist" });
