// 🎨 The art trial's switch is OFF for players: without ?artblock=1 nothing of it is fetched (one sleeping module), built, drawn or hooked.
module.exports = {
  name: "artblockoff", viewport: { width: 844, height: 390 }, query: "&enable=foot,town,homes,life,storefronts", save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models", 120000)) return; await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`); if (!await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000)) return;
    await g(`(ctx.town.debug.place("Avenue J", -40, 1.75, 0, 1), true)`); await t.frames(40);
    const r = await t.L(`import("./js/features/artblock/index.js").then(m => { let n = 0; __lulu3d.ctx.scene.traverse(o => { if (/artblock/i.test(o.name)) n++; }); return { on: m.ON, sw: m.SWITCH.on, files: performance.getEntriesByType("resource").map(e => e.name).filter(u => /artblock/.test(u)).map(u => u.split("/").slice(-2).join("/")), svc: !!__lulu3d.ctx.artblock, panel: !!document.getElementById("artPanel"), n }; })`);
    t.check("the switch is off", !r.on && !r.sw, JSON.stringify(r)); t.check("only the sleeping module is fetched: no model, picture or motion", r.files.every(f => f === "artblock/index.js"), JSON.stringify(r.files)); t.check("nothing built, drawn or shown", !r.svc && !r.panel && r.n === 0, JSON.stringify(r));
  },
};
