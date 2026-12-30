// Story Mode, 6.8 to 6.10: twice through, and what stays behind (as fivemem4.js). The first time fills what's kept on purpose (models, sounds, the town); the second time nothing may be added. And whoever leaves in the middle finds everything as it was.
module.exports = {
  name: "fivedoor7", save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five"; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => {
      const T = await import("three"), P = T.BufferGeometry.prototype, add = P.addEventListener, live = new Set(), from = new T.BufferGeometry().id, D = "/3d/js/features/fivemin/"; P.addEventListener = function (n, f) { if (n === "dispose" && this.id > from && !live.has(this)) { live.add(this); add.call(this, "dispose", () => live.delete(this)); } return add.call(this, n, f); };
      const M = await import(D + "comein.js"), K = await import(D + "avenuek.js"), C = await import("/3d/js/core/ctx.js"), I = await import("/3d/js/input.js"), W = await import("/3d/js/features/life/windows.js"); window.__d = { M, K, C, made: () => live.size, now: () => M.now() || K.now(), stick: () => I.input.stick2d, power: () => String(W.WN.power), kerb: async () => { await M.need(); M.enter({ free: true, from: "kerb" }); } };
    });
    const count = async () => JSON.parse(await t.L("JSON.stringify((() => { const m = __lulu3d.ctx.renderer.info.memory; return [m.geometries, m.textures, __d.made()]; })())")), left = () => t.L("JSON.stringify([__d.stick(), __d.power(), document.body.classList.contains('lulu-interior'), !!document.querySelector('#smLast'), document.querySelector('#stickZone span')?.textContent, JSON.parse(localStorage.luluSaveV2 || '{}').totalCoins])"), home = async () => { await t.page.evaluate(() => __d.C.setState("title")); await t.frames(20); };
    const was = await left(), rows = [[], []]; for (const row of rows) {
      await t.game(`(ctx.five.open = 6, ctx.five.begin(6), Object.assign(ctx.five.facts(), { went: "lulu" }), ctx.five.play("avenuek"), 0)`); if (!await t.until("__d.K.now() && __d.K.now().arm.visible", "Avenue K, as far as the coat", 150000)) return; await home(); t.check("Avenue K is gone", await t.L("!__d.K.now()")); row.push(await count());
      await t.game(`(ctx.five.play("comein"), 0)`); if (!await t.until("__d.M.now() && __d.M.now().shot === 'hand'", "East 15th, as far as the door", 150000)) return; await home(); t.check("the door is gone", await t.L("!__d.M.now()")); row.push(await count());
      await t.page.evaluate(() => __d.kerb()); if (!await t.until("__d.M.now() && __d.M.now().nothing", "the kerb, as far as nothing", 60000)) return; await home(); row.push(await count());
    }
    const [a, b] = rows.map(r => r[2]); console.log("    shapes, pictures, made here: " + JSON.stringify(rows)); t.check("the second time: no more shapes than once", a[2] > 20 && b[2] <= a[2] + 3, `${a[2]} → ${b[2]}`); t.check("…no more pictures", b[1] <= a[1] + 5, `${a[1]} → ${b[1]}`); const now = await left(); t.check("the stick, the windows, the wallet: as they were", now === was, was + " → " + now);
  },
};
