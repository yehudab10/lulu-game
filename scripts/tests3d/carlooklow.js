// 🚗 ci/carlook on weak phones: LOW keeps TODAY's fleet (the owner: "new and improved … graphics must still be optimized to
// work well on devices") — no improved build loads, nothing extra downloads, and the old hooks are as they were.
module.exports = {
  name: "carlooklow",
  viewport: { width: 640, height: 360 },
  query: "&enable=foot",
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    t.check("LOW: the graphics level the test asked for", await g(`ctx.gfx.tier`) === "low", await g(`ctx.gfx.tier`));
    const KEYS = ["sedan", "cop", "van", "truck", "town_minivan"];
    const r = await g(`(async () => { const { lookLoaded, ensureModels, fullOf } = await import("./js/models.js"); await ensureModels(${JSON.stringify(KEYS)});
      return { look: ${JSON.stringify(KEYS)}.filter(k => lookLoaded(k)), driven: ${JSON.stringify(KEYS)}.map(k => fullOf(k)) }; })()`);
    t.check("LOW: every vehicle is today's model (no improved build loaded)", r.look.length === 0, JSON.stringify(r));
    t.check("LOW: the one she drives gets the lite build (ci/animate's rule: lite for the driven car on LOW)", r.driven.every((d, i) => d === KEYS[i] + "__lite"), JSON.stringify(r));
    const loaded = await t.L(`performance.getEntriesByType("resource").map(e => e.name).filter(n => /carlook_/.test(n))`);
    t.check("LOW: nothing of the improved fleet was downloaded (until she drives one)", loaded.length === 0, JSON.stringify(loaded));
  },
};
