// 👯 A FRIEND BESIDE HER (features/weave): two pages on the LOCAL relay. The cart stands on both screens; A's man at it is hers, and B sees somebody there while A talks to him; nothing of A's story,
// papers or notes is B's.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js"), { base } = require("../lib/vanish.js");
const PORT = 27000 + ((process.pid + 317) % 20000), M = base("midwood"), Q = M.query.replace("enable=", "enable=multiplayer,together,weave,computer,apps,phonestore,bigjobs,") + `&raid=1&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`, D = "ctx.weave.debug";
module.exports = Object.assign(M, {
  name: "weavepals", query: Q, save2d: Object.assign({}, M.save2d, { mpName: "Kukker Pal A", totalCoins: 500 }), minutes: 2,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); let B = null, step = "boot";
    try {
      const A = hostPage(t); A.game = t.game; B = await guestPage(t, "B", Object.assign({}, M.save2d, { mpName: "Kukker Pal B" }), Q, undefined, M.save3d); await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
      const put = (P, dx, dz) => P.game(`(() => { const p = ctx.town.plan.world(-150 + ${dx}, 38.9 + ${dz}), F = ctx.foot.debug.F; F.pos.x = p.x; F.pos.z = p.z; return 1; })()`);
      for (const P of [A, B]) { await P.game(`(L3.startRun({ mode: "cruise", quick: true }), ctx.town.load("midwood"), true)`); await P.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood", 60000); await P.game(`(ctx.town.active && ctx.town.id === "midwood" || ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); await P.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in town", 60000); await P.game(`(ctx.foot.active || ctx.foot.start("parked", {}), ${D}.F.holy = false, true)`); await P.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 40000); }
      step = "meet"; await A.game(`(${D}.S.meet = { id: "presser", t: 0, v: "" }, true)`); await put(A, 0, 1.8); await put(B, 3, 3.5); await A.until(`!!(__lulu3d.${D}.street.A.presser || {}).p && !!__lulu3d.${D}.X.cart`, "A's man at his cart", 40000); if (!await A.until(`Object.values(__lulu3d.ctx.mp._debug.peers).some(p => p.onScreen && p.m === 1)`, "A sees B", 40000)) return;
      t.check("the cart stands on B's street too", await B.until(`!!__lulu3d.${D}.X.cart`, "cart", 20000)); t.check("B has no business with him, and no man of B's own", await B.game(`!${D}.S.meet && !${D}.street.A.presser`));
      const at = await A.game(`(() => { const o = ${D}.street.A.presser.p.obj.position; return { x: o.x, z: o.z }; })()`); t.check("…but sees somebody standing where A's man stands", await B.until(`__lulu3d.ctx.scene.children.some(o => o.visible && o !== (__lulu3d.ctx.foot.person || {}).obj && o.name !== "WeaveCart" && Math.hypot(o.position.x - ${at.x}, o.position.z - ${at.z}) < 0.6)`, "somebody", 25000)); await t.shot("a");
      t.check("a friend beside him is an audience, one down the block isn't", await A.game(`${D}.street.company(${at.x}, ${at.z})`) && !await A.game(`${D}.street.company(${at.x} + 60, ${at.z})`));
      step = "talk"; await A.game(`(ctx.foot.spots().find(s => s.id === "weave:presser").act(), true)`); await A.until(`__lulu3d.ctx.dialogOpen`, "A talks", 9000); await t.frames(20); const s = await B.game(`({ d: !!ctx.dialogOpen, S: { meet: ${D}.S.meet, pressed: !!${D}.S.told.pressed, name: ${D}.S.name }, ev: ctx.computer.evidence.size(), c: ctx.G.hearts })`); t.check("A's talk, A's papers, A's notes: nothing of it is B's", !s.d && !s.S.meet && !s.S.pressed && !s.S.name && s.ev === 0, JSON.stringify(s)); t.check("nothing threw", await A.game(`${D}.LOG.every(l => l.ev !== "error")`) && await B.game(`${D}.LOG.every(l => l.ev !== "error")`));
    } catch (e) { t.check("threw at " + step, false, String(e && e.stack || e).slice(0, 500)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 3).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { /* */ } } relay.kill(); }
  },
});
