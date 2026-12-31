// Story Mode 1.8: she drives on past Mirel, and then lets go of everything. Seen on GitHub with fiveodd17: the car went back to her by itself and stood there for good, because nobody gets in any more. It drives home alone.
const PAGE = `Promise.all([import("/3d/js/core/ctx.js"), import("/3d/js/input.js")]).then(([{ ctx, hook }, { input }]) => { window.__passed = 0; hook("input", () => { if (ctx.five && ctx.five.S.beat === "hitch") { input.throttle = 1; window.__passed = 1; } }); });`;
const play = require("./five/stubborn.js")("fivepassed", "nobody", 1, { from: "road", to: "alone", page: PAGE });
module.exports = { ...play, async run(t) { await play.run(t); t.check("she drove past her", await t.L("__passed === 1 && __odd.rows.some(r => r.id === 'alone')")); } };
