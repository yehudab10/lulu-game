// 🗺️ THE MINI-MAP IS TRUE IN EVERY TOWN (features/minimap; Midwood and the highway: `minimap`): ten known spots in each — the street on the map under
// her arrow is the street she's on, there's none beside it — and the way to every place of the town keeps to the streets, never through a house.
//   MM_TOWNS=coney,telaviv   just those
const { into, spots, routes } = require("../lib/minimap.js");
module.exports = {
  name: "minimaptowns", viewport: { width: 1280, height: 720 }, query: "&enable=town,law,atmos,unstuck",
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`["playing", "footRun"].includes(__lulu3d.state)`, "she's out", 60000);
    await g(`(ctx.law.hold(99999), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    for (const id of (process.env.MM_TOWNS || "lakewood,manhattan,coney,jerusalem,telaviv,deadsea").split(",")) {
      if (!t.check(`${id}: she's there`, await into(t, id))) continue;
      const s = await spots(t); t.check(`${id}: the street under her arrow is the street she's on, ${s.n} spots`, s.n >= 4 && !s.bad.length, s.bad.slice(0, 3).join(" · "));
      const r = await routes(t); t.check(`${id}: the way to every place keeps to the streets (${r.n} ways)`, r.n > 5 && !r.nb, r.nb + ": " + r.bad.join(" · "));
      await t.shot(id);
    }
  },
};
