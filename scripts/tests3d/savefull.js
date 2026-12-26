// 💾 a phone that doesn't store (cookies blocked, a full or broken storage): she plays on, her coins are hers for as long as the page is open —
// earned coins stay, what she buys costs what it costs — and once the storage takes it again, it is all written.
module.exports = {
  name: "savefull",
  query: "&enable=shops",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    await t.boot();
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 20000);
    const go = how => t.L(`import("./js/core/save.js").then(async m => {
      const P = Storage.prototype, S = window.__st || (window.__st = { get: P.getItem, set: P.setItem }), no = () => { throw new DOMException("no", "${how === "blocked" ? "SecurityError" : "QuotaExceededError"}"); };
      if ("${how}" === "back") { P.getItem = S.get; P.setItem = S.set; } else { P.setItem = no; if ("${how}" === "blocked") P.getItem = no; }
      const w = m.wallet, a = w.coins; w.add(40); m.flushShared(); const b = w.coins; const ok = w.spend(100), c = w.coins; m.shared.update(s => { s.zzTry = "${how}"; });
      return { a, b, ok, c, kept: m.shared.get().zzTry, peek: m.shared.peek().totalCoins, stored: (() => { try { return JSON.parse(S.get.call(localStorage, "luluSaveV2") || "{}").totalCoins; } catch (e) { return -1; } })() }; })`);
    for (const how of ["full", "blocked"]) {
      const r = await go(how);
      t.check(`storage ${how}: +40 stays, 100 spent is spent, a write is remembered`, r.b === r.a + 40 && r.ok && r.c === r.b - 100 && r.kept === how && r.peek === r.c, JSON.stringify(r));
    }
    await t.frames(60);
    t.check("…and the game goes on", await g(`ctx.state`) === "playing");
    t.errors.splice(0, t.errors.length, ...t.errors.filter(e => !/doesn't fit any more/.test(String(e))));          // (the save's own note about it)
    const r = await go("back");
    t.check("the storage takes it again: everything is written, nothing lost or doubled", r.a === 380 && r.c === 320 && r.stored === 320, JSON.stringify(r));
  },
};
