// 🔖 The page ends on the moon, a captain's day (paid once, whatever the page does, the landing too), and the times ▶ PLAY can't take her up again: a second refresh at once, a mark of yesterday, 🏠 Start at home, closed by then, the switch off, no features/pickup at all. The seat is hers every time.
const LIB = require("../space/moonwlib.js"), { hands } = require("./moonback.js"), ONLY = (process.env.MOONBACK || "").split(",").filter(Boolean), want = k => !ONLY.length || ONLY.includes(k);
module.exports = {
  name: "moonback3", viewport: { width: 390, height: 844 }, query: "&space=1&moon=1&enable=pickup,unstuck,onegame,space,roadster,foot,atmos,world,town,homes,interiors,places,feel,careers,phone,law",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, world: { homeStart: { starts: 3, drives: 3 } } } },
  async run(t) {
    const M = LIB(t), { K } = M, g = t.game, W = "ctx.space.debug.Moon.debug.Ways"; await M.wire({ rank: 5 }); const c0 = await M.coins();
    if (want("job")) {
      await M.up(M.way.job); await M.drop(); await K.step(2, undefined, false); const a = await M.see(); t.check("on a captain's day", a.shift && a.tk.way === "job", JSON.stringify(a)); await M.reload("the captain"); await M.awake("the captain"); const b = await M.see(); t.check("up there again, still at work, nothing paid", b.on && b.shift && b.coins === c0 && b.tk.way === "job", JSON.stringify(b)); await hands(t);
      await g(`(${W}.keep({ flag: 1, ate: 1, met: 1 }), true)`); await g(`(${M.on}.leave = true)`); await K.until(`r.phase === "field" && r.t > 0.4`, "the grass"); t.check("on the grass, not paid yet", (await M.coins()) === c0); await M.reload("the captain, landed"); await t.frames(30); const p = await M.see(), pay = p.coins - c0; t.check(`the page ended a moment before she was paid: paid now (${pay})`, pay > 100 && !p.now && !p.tk && p.n === 1 && !p.shift, JSON.stringify(p)); await M.reload("the captain, paid"); await t.frames(30); const q = await M.see(); t.check("and never again", q.coins === p.coins && q.n === 1 && !q.now && !q.tk, JSON.stringify(q));
    }
    if (want("no")) {
      const c1 = await M.coins(), up = async () => { await M.wire(); await g(`(ctx.space.debug.Moon.debug.S.w.tk = null, true)`); await M.up(M.way.own); await M.drop(); await K.step(1.5, undefined, false); };
      const down = async (n, o, re) => { await up(); const q = await M.reload(n, o); await t.frames(150); const b = await M.see(); t.check(`${n}: down here, eyes open, the seat still hers, not a coin gone`, !b.on && !b.now && !b.lids && b.tk && b.tk.way === "own" && b.coins === c1 && ["footRun", "playing"].includes(b.st) && (!re || re.test(q.sub)), JSON.stringify([q.sub, b])); return b; };
      await down("refreshed again at once", { used: 60000 }, /Starting at home this time/); await down("a mark of yesterday", { age: 4 * 3600e3 }); await down("🏠 Start at home", { home: true }, /Back to the moon/); await down("closed by then", { setup: "ctx.space.debug.clock.force.rest = true" }); await g(`(ctx.space.debug.clock.force.rest = false, true)`);
      t.check("the tower has it for her", (await g(`${W}.offers("tower").map(o => o.id)`)).includes("moonup")); const all = new URL(t.page.url()).searchParams.get("enable") || ""; await down("without features/pickup", { query: "enable=" + all.replace("pickup,", "") }); await t.page.evaluate(q => { const u = new URL(location.href); u.searchParams.set("enable", q); history.replaceState(null, "", u.href); }, all); const b = await down("the moon switched off", { query: "moon=0" }).catch(e => { t.check("the moon switched off: " + e, false); return null; }); void b;
    }
  },
};
