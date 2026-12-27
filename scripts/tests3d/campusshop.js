// 🎧 KUMQUAT'S ACCESSORIES SHELF (features/campus accessories.js — shop-kit goods in the flagship store, ci/kumquat × ci/freedom):
//   • the accessories wall: the shops' own buy card, STOCK.kumquat's goods (buds, a lanyard, coffee; the Keynote Mug on rare days)
//   • a buy: coins through the kit (the till), the boost through the perks engine
//   • 🤏 Pocket it is on the card (ci/freedom's lift engine); seen → Noa stands between her and the door: pay / put it back / run
const S0 = 16000 + 2745;
module.exports = {
  name: "campusshop",
  fast: true,
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=world,campus,foot,useit,atmos,interiors,phonestore,perks,together,shops,law",
  save2d: { totalCoins: 500, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const L = `ctx.campus.debug`, LF = `ctx.shops.debug.lift`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => Math.round(m.wallet.coins))`);
    const btn = id => t.L(`(() => { const b = document.querySelector('[data-spbtn="${id}"]'); return b && b.style.display !== "none" ? b.textContent : null; })()`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ${L}.LIFE.force.hour = 10, ${L}.LIFE.force.shut = false, true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 20, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 20; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild(s); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.campus.debug.C.spots.some(s => s.obj)`, "the park", 60000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
    await g(`(() => { const D = ${L}.DOORS.find(d => d.id === "store"), f = ${L}.doors.frame(D), F = ctx.foot.debug.F; F.pos.set(f.x, 0, f.z); F.lulu.obj.position.copy(F.pos); ${L}.doors.enter(D); return true; })()`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "campusStore"`, "the store", 60000)) return;
    await t.frames(20);
    const openShelf = async () => { await g(`(() => { const rt = __interiors.room, h = rt.hots.find(x => x.id === "accessories"); h.action(rt, h); return true; })()`); return t.until(`!!document.querySelector('#screenCard .dp-opt[data-opt="kqbuds"]')`, "the accessories card", 8000); };
    await step("the card", async () => {
      t.check("the accessories wall opens the shops' buy card with Kumquat's goods", await openShelf());
      // (upright the shot stood behind the front wall: a beam ran right across her head)
      await g(`(() => { const r = __interiors.room, h = r.hots.find(x => x.id === "accessories"); r.lulu.obj.position.set(h.x, r.lulu.obj.position.y, h.z); return true; })()`); await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(80);
      const wall = await g(`__interiors.room.debugBlocked()`); t.check("on an upright phone no wall stands between the picture and her", !/fade false|wall true/.test(wall), wall); await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(20);
      const ids = await t.L(`[...document.querySelectorAll('#screenCard .dp-opt')].map(b => b.dataset.opt)`);
      t.check("…buds, a lanyard, coffee", ["kqbuds", "kqlanyard", "coffee"].every(i => ids.includes(i)), JSON.stringify(ids));
      t.check(`🤏 "Pocket it" is on it (ci/freedom's engine: ${await btn("lift")})`, /Pocket it/.test((await btn("lift")) || ""));
    });
    await step("a buy", async () => {
      const c0 = await coins();
      const r = await t.L(`import("./js/features/shops/kit.js").then(k => { const gd = k.goodOf("kqlanyard"); const r = k.buyGood("kumquat", gd); return { ok: r.ok, why: r.why || null }; })`);
      t.check("the lanyard: bought through the kit, coins down, 🕶️ low profile on", r.ok && (await coins()) < c0 && await g(`!!(ctx.perks && ctx.perks.has("lowkey"))`), JSON.stringify(r));
    });
    await step("pocket it", async () => {
      if (!await t.L(`!!document.querySelector('#screenCard .dp-opt[data-opt="kqbuds"]')`)) await openShelf();
      await t.L(`(() => { const b = document.querySelector('#screenCard .dp-opt[data-opt="kqbuds"]'); b && b.click(); return true; })()`); await t.frames(3);
      const seen0 = await g(`${LF}.S.seen`), c0 = await coins();
      await g(`(${LF}.RUN.force = true, true)`);
      await t.L(`(() => { const b = document.querySelector('[data-spbtn="lift"]'); b.click(); return true; })()`); await require("../lib/qawatch.js").pocket(t);
      const asked = await t.until(`[...document.querySelectorAll("#dialog .opt")].some(b => b.style.visibility !== "hidden" && /Run for it/.test(b.textContent))`, "Noa stands between her and the door", 8000);
      const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
      t.check("seen: Noa stands between her and the door — pay / put it back / run", asked && o.some(x => /Pay for it/.test(x)) && o.some(x => /Put it back/.test(x)) && (await g(`${LF}.S.seen`)) === seen0 + 1, JSON.stringify(o));
      await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").find(b => /Put it back/.test(b.textContent)).click()`);
      await t.frames(10);
      for (let i = 0; i < 30 && await t.L(`!!document.querySelector("#dialog.open")`); i++) { if (!await t.L(`[...document.querySelectorAll("#dialog .opt")].some(b => b.offsetParent && b.style.visibility !== "hidden")`)) await t.tap(0); await t.frames(3); }
      t.check("put it back: nothing owed, nothing paid, still in the store", !await g(`${LF}.owes("kumquat")`) && (await coins()) === c0 && await g(`ctx.state`) === "interior");
      await g(`(${LF}.RUN.force = null, true)`);
    });
  },
};
