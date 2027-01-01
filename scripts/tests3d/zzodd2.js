// (a trial for numbers, not for main) The same with the new ones.
const odd = require("./five/stubborn.js"), lane = require("./five/lane.js");
module.exports = { ...odd("zzodd2", "same", 2), byname: true, async run(t) { for (const who of ["same", "wrong", "same", "wrong"]) await odd("zzodd2", who, 2, { from: "townout", to: "townout" }).run(t); await t.page.setViewportSize({ width: 844, height: 390 }); for (let i = 0; i < 4; i++) await lane("zzodd2", ["pull"]).run(t); } };
