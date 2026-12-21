// 🚪 ci/doors — THE DOOR SWEEP: jerusalem (abroad, a stand-alone town at its own origin — the same class as Manhattan, where a
// room not on the town's list used to drop her on the highway): every door from the engine's ✋ registry, in and out by
// the room's own exit → on foot at that door, still in jerusalem (runner: scripts/lib/doorsweep.js).
const S = require("../lib/doorsweep.js");
module.exports = {
  name: "doorsweep-jerusalem",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=" + S.ENABLE + "&randomCalls=0&abroad=il&town=jerusalem",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "on foot in jerusalem", 150000)) return;
    await g(S.CALM);
    await S.onFoot(t);
    const R = await S.sweep(t, { world: "jerusalem" });
    t.check(`jerusalem: the doors were found and gone through (${R.done.length} right, ${R.wrong.length} wrong, ${R.unreached.length} listed)`, R.done.length + R.wrong.length >= 2);
  },
};
