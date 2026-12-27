// ❚❚ IN DINA'S BEDROOM (ci/bugs-touch): on a phone nothing there could pause, open the settings or lead out, and the door is off an upright picture.
module.exports = {
  name: "dinaroompause", hasTouch: true, viewport: { width: 375, height: 667 }, query: "&enable=all",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`(ctx.dina.start({ room: true }), true)`); if (!await t.until(`__lulu3d.state === "dinaHome"`, "in her room", 60000)) return; await t.page.touchscreen.tap(330, 610); await t.frames(20);
    for (const [w, h] of [[375, 667], [844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(8);
      const b = await t.L(`(() => { const e = document.querySelector("#dinaLayer .dl-pause"); if (!e || !e.offsetWidth) return null; const q = e.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2, o = document.elementFromPoint(x, y); return { x, y, w: q.width, top: !!o && (o === e || e.contains(o)), n: document.querySelectorAll("#dinaLayer .dl-pause").length }; })()`);
      t.check(`${w}: one ❚❚, nothing over it, big enough`, !!b && b.top && b.w >= 44 && b.n === 1, JSON.stringify(b)); if (!b) return; await t.page.touchscreen.tap(b.x, b.y); await t.frames(8); t.check(`${w}: a tap pauses`, await g(`ctx.paused`)); await t.click(/Resume/); await t.frames(8); t.check(`${w}: and she plays on in her room`, await g(`!ctx.paused && ctx.state === "dinaHome"`));
    }
    // an iPhone's camera cut-out moves ❚❚ in from the side: the bar at the top makes room for it (it lay on "Mom: kitchen")
    await require("../lib/notchaudit.js").safeEdges(t.page); for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
      const q = await t.L(`(() => { const r = s => { const b = document.querySelector("#dinaLayer " + s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }; return { bar: r(".dl-hud"), pause: r(".dl-pause") }; })()`);
      t.check(`${w}×${h} with a cut-out: ❚❚ beside her bar, not on it`, q.bar[2] <= q.pause[0] || q.bar[3] <= q.pause[1], JSON.stringify(q)); }
    await g(`(L3.setState("dinaSelect"), true)`); await t.frames(10); t.check("it goes with the room", await t.L(`!document.querySelector("#dinaLayer .dl-pause")`));
  },
};
