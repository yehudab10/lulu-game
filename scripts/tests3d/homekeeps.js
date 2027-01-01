// Season 2, chapter 1: somebody who keeps at ONE thing for ever, once a second: a wrong switch in the cupboard (1.6), the lamp in her rooms (1.10). Both are over all the same, and no later than when nobody touches anything. And somebody who has played with everything in there for twenty seconds, and then nothing more: she's done, and the day is, too. See five/stubborn.js › keeps, enough; five/hometempo.js.
// (That's how 1.10 was found: every tap on the lamp put the good night off by three seconds, so that there was none.) What the hook would have brought up is there: without it there's no lamp.
const P = require("./five/hometempo.js"), ROOMS = { from: "hmrooms", to: "hmrooms", page: `import("/3d/js/features/fivemin/things.js").then(async T => { const F = await import("/3d/js/features/fivemin/flat.js"); if (!F.hers()) await F.ask(); T.brought(["velvet", "goodlamp", "brass", "carpet", "clock", "disco", "myroom"]); })` };
const a = P("homekeeps", 7, "keeps", { from: "hmcupboard", to: "hmcupboard" }), b = P("homekeeps", 7, "keeps", ROOMS), c = P("homekeeps", 7, "enough", { ...ROOMS, most: { hmrooms: 110 } });
module.exports = { ...a, async run(t) {
  await a.run(t); await b.run(t); const n = await t.L("window.__odd.lamps || 0"); t.check("it was the lamp, again and again", n > 60, String(n)); await c.run(t);
} };
