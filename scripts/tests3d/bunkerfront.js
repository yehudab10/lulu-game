// 💧 the clinic's fronts next to everything else on the avenue (features/bunker/avenue.js), with EVERY feature on: a dead shop she runs one of her terrible businesses in (features/evil)
// stays hers, the clinic takes the next one; and there are dead shops left over for whoever needs one.
module.exports = {
  name: "bunkerfront", viewport: { width: 640, height: 360 }, query: "", save2d: { totalCoins: 9000, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { evil: { after: { cure: { front: "midwood:47", how: "sold", day: 0, left: 2 } } } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "cruise starts"); await g(`(ctx.G.invT = 9999, ctx.traffic.clear(), ctx.town.load("midwood"), true)`); if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active`, "in town", 30000); await t.until(`!!__lulu3d.ctx.bunker.debug.Avenue.debug.at.fish`, "the clinic has a front", 20000);
    const q = await g(`(() => { const L = ctx.storefronts.debug.F.list, E = ctx.evil.debug.S.after.cure; return { evil: E && E.front, clinic: L.filter(f => f.st && /^bunker:/.test(f.st.reserved || "")).map(f => f.id), free: L.filter(f => f.st && f.st.state === "gone" && !f.st.reserved).length }; })()`);
    t.check("the clinic never moves into a front she has", q.evil === "midwood:47" && q.clinic.length > 0 && !q.clinic.includes(q.evil), JSON.stringify(q)); t.check("dead shops are left for others", q.free >= 9, String(q.free));
  },
};
