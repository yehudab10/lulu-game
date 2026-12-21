const S = require("../lib/doorsweep.js");
module.exports = {
  name: "zzdbg", viewport: { width: 844, height: 390 }, hasTouch: true, query: "&enable=all&randomCalls=0",
  save2d: { totalCoins: 5000, cruiseUnlocked: true }, save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000);
    await g(S.CALM);
    if (!await S.intoTown(t, process.env.DBG_TOWN || "midwood")) return;
    await t.L(`import("./js/features/town/plan.js").then(m => { window.__dsPlan = m; return true; })`);
    const r = await g(`(() => { const P = window.__dsPlan; const list = ctx.foot.spots(); const F = ctx.foot.debug.F;
      const o = { n: list.length, streets: P.PL.STREETS.length, st0: P.PL.STREETS[0] && { a0: P.PL.STREETS[0].a0, a1: P.PL.STREETS[0].a1, front: P.PL.STREETS[0].front, axis: P.PL.STREETS[0].axis }, F: [F.pos.x, F.pos.z], spots: [] };
      list.forEach((s, i) => { let p = null, e = null; try { p = s.pos ? s.pos() : null; } catch (x) { e = String(x).slice(0, 60); } let lab = ""; try { lab = typeof s.label === "function" ? s.label() : s.label; } catch (x) {} o.spots.push(i + " " + (s.short || "") + " door=" + !!s.door + " wi=" + !!(function(){ try { return s.walkIn; } catch (x) { return null; } })() + " pos=" + (p ? Math.round(p.x) + "," + Math.round(p.z) : "null") + (e ? " ERR " + e : "") + " " + String(lab || "").slice(0, 30)); });
      return o; })()`);
    console.log(JSON.stringify({ n: r.n, streets: r.streets, st0: r.st0, F: r.F }));
    console.log(r.spots.join("\n"));
  },
};
