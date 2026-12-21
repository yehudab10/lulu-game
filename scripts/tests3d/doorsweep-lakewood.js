// 🚪 ci/doors — THE DOOR SWEEP: lakewood (every walk-in door the engine's ✋ registry has there — shops, player shops, the
// arcade, shul, City Hall, the yeshiva / sem / campus fronts, offices, the precinct / court / hospital lobbies, the bank,
// the realtor, a stranger's door (knock), her own house…): in, out by the room's own exit → on foot at that door, still
// in lakewood, on ground, unstuck quiet (runner: scripts/lib/doorsweep.js). Doors that say no are listed, not failed.
const S = require("../lib/doorsweep.js");
module.exports = {
  name: "doorsweep-lakewood",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=" + S.ENABLE + "&randomCalls=0",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
    await g(S.CALM);
    if (!await S.intoTown(t, "lakewood")) return;
    await g(S.CALM);
    const R = await S.sweep(t, { world: "lakewood" });
    t.check(`lakewood: the doors were found and gone through (${R.done.length} right, ${R.wrong.length} wrong, ${R.unreached.length} listed)`, R.done.length + R.wrong.length >= 6);
  },
};
