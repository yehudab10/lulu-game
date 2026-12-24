// 👯 THE SHERUT together (features/sherut): two pages against the LOCAL relay (never production). B gets on for the same place a few seconds after A →
// the same van: the same people in it, each other on two seats, and out in Jerusalem together. No new message: a public room's own key.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 29000 + ((process.pid + 23) % 20000), URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,together,foot,town,abroad,jerusalem,telaviv,sherut,interiors&abroad=il&town=telaviv&mpurl=${encodeURIComponent(URL)}`;
const S = `ctx.mp._debug`, SAVE2 = name => ({ totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name }), SAVE3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const RT = `window.__interiors.room`;
module.exports = {
  name: "sherutfriends", viewport: { width: 844, height: 390 }, query: Q, save2d: SAVE2("Van Pal A"), save3d: SAVE3,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(5 * 60000); let B = null;
    try {
      const A = hostPage(t); A.game = t.game; B = await guestPage(t, "B", SAVE2("Van Pal B"), Q, undefined, SAVE3);
      await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
      for (const P of [A, B]) await P.game(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
      for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.town.active && __lulu3d.state === "footRun" && __lulu3d.${S}.connected`, `${P.label || "A"}: in Tel Aviv, online`, 90000)) return;
      await A.game(`(ctx.sherut.debug.R.force.script = false, ctx.sherut.go("jerusalem"))`); if (!await A.until(`${RT} && ${RT}.ready && ${RT}.def.id === "sherutCabin"`, "A: in the van", 60000)) return;
      await B.until(`Object.values(__lulu3d.${S}.peers).some(p => p.in && p.in[0] === "sherutCabin")`, "B's side knows", 20000);
      await B.game(`(ctx.sherut.debug.R.force.script = false, ctx.sherut.go("jerusalem"))`); if (!await B.until(`${RT} && ${RT}.ready && ${RT}.def.id === "sherutCabin"`, "B: in the van", 60000)) return;
      const k = []; for (const P of [A, B]) k.push(await P.game(`JSON.stringify([ctx.sherut.debug.R.cur.key, ${RT}.data.ids])`)); t.check("the same van, the same people", k[0] === k[1], k.join(" | "));
      for (const P of [A, B]) await P.game(`(ctx.sherut.debug.R.force.clock = 0.01, ${RT}.data.time = 78, ${RT}.data.t = 20, true)`);
      t.check("they see each other in it", await A.until(`__lulu3d.ctx.together.mates().length > 0`, "A sees B", 30000) && await B.until(`__lulu3d.ctx.together.mates().length > 0`, "B sees A", 30000));
      t.check("on two seats", await A.until(`(() => { const m = __lulu3d.ctx.together.mates()[0], s = ${RT}.data.seat; return m && Math.hypot(m.x - s.x, m.z - s.z) > 0.4; })()`, "two seats", 20000)); await t.shot("van");
      for (const P of [A, B]) await P.game(`(ctx.sherut.debug.R.force.clock = 1, ctx.sherut.debug.nap(), true)`);
      for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, `${P.label || "A"}: in Jerusalem`, 90000)) return;
      t.check("out together: A sees B on the street", await A.until(`Object.values(__lulu3d.${S}.peers).some(p => p.onScreen)`, "A sees B", 40000));
    } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 3).join(" | ").slice(0, 500)); try { await B.page.close(); } catch (e) { /* */ } } relay.kill(); }
  },
};
