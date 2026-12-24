// 👯 A FRIEND ON THE DEAD SEA (features/deadsea): two pages on the LOCAL relay (never production). B floats; A, on the sand, sees B lying on the water, not
// sitting in it, and on her feet again when she comes out. No new message: the foot code everybody already gets.
const { startRelay, guestPage, hostPage, setWallCap } = require("../lib/party3d.js");
const PORT = 29000 + ((process.pid + 97) % 20000), URL = `ws://127.0.0.1:${PORT}`;
const Q = `&enable=multiplayer,together,town,useit,foot,homes,atmos,deadsea,interiors,perks,clothes&abroad=il&town=deadsea&mpurl=${encodeURIComponent(URL)}`;
const SAVE2 = name => ({ totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink", mpName: name }), SAVE3 = { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } };
const D = "ctx.deadsea.debug", W = "__lulu3d.ctx.deadsea.debug", peer = `Object.values(__lulu3d.ctx.mp._debug.peers).find(p => p.onScreen && p.m === 1)`;
const put = (x, z, h) => `(() => { const F = ctx.foot.debug.F, w = ctx.deadsea.toWorld(${x}, ${z}); F.pos.set(w.x, 0, w.z); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; ctx.cam.free.yaw = ${h}; return true; })()`;
module.exports = {
  name: "deadseapals", viewport: { width: 844, height: 390 }, query: Q, save2d: SAVE2("Sea Pal A"), save3d: SAVE3,
  async run(t) {
    const relay = await startRelay(PORT); setWallCap(4 * 60000); let B = null;
    try {
      const A = hostPage(t); A.game = t.game; B = await guestPage(t, "B", SAVE2("Sea Pal B"), Q, undefined, SAVE3); await B.until(`window.__lulu3d && __lulu3d.state === "title"`, "B boots", 120000);
      for (const P of [A, B]) await P.game(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
      for (const P of [A, B]) if (!await P.until(`__lulu3d.ctx.deadsea.in() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.mp._debug.connected`, `${P.label || "A"}: at Ein Kvetch, online`, 90000)) return;
      for (const P of [A, B]) await P.game(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ${D}.C.force.shut = false, true)`);
      await A.game(put(10.2, -45.5, Math.PI)); await B.game(put(8, -50, Math.PI)); await B.game(`${D}.FL.on || ${D}.start()`); t.check("B floats", await B.until(`${W}.FL.on`, "floating", 20000));
      t.check("B says: on my back (4), at the water's height", await B.until(`__lulu3d.ctx.foot.animCode === 4 && __lulu3d.ctx.foot.heightCode === 2`, "the code", 8000), JSON.stringify(await B.game(`[ctx.foot.animCode, ctx.foot.heightCode]`)));
      t.check("A sees B on the water", await A.until(peer, "A sees B", 40000));
      const tilt = `(() => { let g = null; __lulu3d.ctx.mp.eachGhost((id, p, q) => { if (q.person) g = q; }); return g ? { rx: g.person.obj.rotation.x, y: g.person.obj.position.y, at: [g.obj.position.x, g.obj.position.z] } : null; })()`;
      t.check("lying on it, not sitting in it", await A.until(`(${tilt} || {}).rx < -1.3`, "lying", 15000), JSON.stringify(await t.L(tilt))); await t.frames(330); await t.shot("lying");
      await B.game(`(ctx.foot.debug.F.script && ctx.foot.debug.F.script.abort("abort"), ctx.foot.debug.F.script = null, ctx.foot.debug.F.phase = "walk", true)`); await B.game(put(8, -43, 0)); t.check("out again: on her feet on A's screen too", await A.until(`(${tilt} || {}).rx > -0.3`, "standing", 20000), JSON.stringify(await t.L(tilt)));
    } catch (e) { t.check("threw", false, String(e && e.stack || e).slice(0, 400)); }
    finally { if (B) { t.check("B: no page errors", !B.errors.length, B.errors.slice(0, 3).join(" | ").slice(0, 400)); try { await B.page.close(); } catch (e) { /* */ } } relay.kill(); }
  },
};
