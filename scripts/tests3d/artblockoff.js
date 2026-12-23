// 🎨 Avenue J's new look, when it isn't there: ?artblock=0 = one small module and nothing else fetched, built, drawn or hooked; LOW (the switch is on, the level isn't
// one that gets it): nothing of its pictures or models is fetched, today's street stands. And the switch itself: on, for MEDIUM and HIGH.
module.exports = {
  name: "artblockoff", viewport: { width: 844, height: 390 }, query: "&enable=foot,town,homes,life,storefronts&artblock=0", save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, go = async () => { await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return false;
      await g(`(ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000)) return false; await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000)) return false;
      await g(`(ctx.town.debug.place("Avenue J", -40, 1.75, 0, 1), true)`); await t.frames(40); return true; };
    const look = `import("./js/features/artblock/index.js").then(m => { let n = 0; __lulu3d.ctx.scene.traverse(o => { if (/^artblock/i.test(o.name)) n++; }); return { on: m.ON, sw: m.SWITCH, files: performance.getEntriesByType("resource").map(e => e.name).filter(u => /artblock/.test(u)).map(u => u.split("?")[0].split("/").slice(-2).join("/")), svc: !!__lulu3d.ctx.artblock, panel: !!document.getElementById("artPanel"), n, tier: __lulu3d.ctx.gfx.tier }; })`;
    if (!await go()) return; const r = await t.L(look);
    t.check("?artblock=0: off, only the one small module is fetched", !r.on && r.files.length > 0 && r.files.every(f => f === "artblock/index.js"), JSON.stringify(r)); t.check("nothing built, drawn or shown", !r.svc && !r.panel && r.n === 0, JSON.stringify(r)); t.check("the switch: on for MEDIUM and HIGH, LOW keeps today's street", r.sw.on && r.sw.tiers.medium && r.sw.tiers.high && !r.sw.tiers.low, JSON.stringify(r.sw));
    await t.page.goto(t.page.url().replace("&artblock=0", "")); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the page again, as a player", 120000)) return; if (!await go()) return; const q = await t.L(look);
    t.check("LOW, the switch on: no picture, model or motion is fetched, nothing stands, no panel", q.tier === "low" && q.on && q.svc && !q.panel && q.n === 0 && q.files.length > 0 && q.files.every(f => f.endsWith(".js")), JSON.stringify(q));
  },
};
