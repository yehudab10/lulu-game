// 👆👆 A DOUBLE TAP ON A CARD (ci/bugs-touch): Back in a page of the pause menu brings the menu up, and what stands there now under the finger is
// "Title screen": the second tap threw her out of her game. A tap that lands on another button of a card that has only just come up isn't a choice.
module.exports = {
  name: "doubletap", hasTouch: true, viewport: { width: 375, height: 667 }, query: "&enable=all",
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, at = re => t.L(`(() => { const b = [...document.querySelectorAll("#screenCard button")].find(b => ${re}.test(b.textContent) && b.offsetWidth); if (!b) return null; b.scrollIntoView({ block: "nearest" }); const q = b.getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; })()`);
    const tap = p => t.page.touchscreen.tap(p[0], p[1]), pages = [["Quests", /Quests/], ["Scrapbook", /Scrapbook/], ["Settings", /Settings/], ["Where to shop", /Where to shop/], ["I'm stuck", /stuck/]];
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8); await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9000), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot")) return; await t.page.touchscreen.tap(190, 250); await t.frames(4);
    for (const [w, h] of [[375, 667], [390, 844], [844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(6);
      for (const [n, re] of pages) {
        if (!await g(`ctx.paused`)) { await t.L(`import("./js/core/screens.js").then(s => (s.pause(), true))`); await t.frames(14); }
        const p = await at(re); if (!p) { t.check(`${w}: ${n} is in the menu`, false); continue; } await tap(p); await t.frames(14);
        const b = await at(/Back|Done/); if (!b) { t.check(`${w}: ${n} has a way back`, false); await t.key("Escape"); await t.frames(8); continue; } await tap(b); await tap(b); await t.frames(10);
        t.check(`${w}: ${n}, Back tapped twice: she is in the pause menu, nowhere else`, await g(`ctx.paused && ctx.state === "footRun"`) && !!await at(/Resume/), await g(`ctx.state`) + " " + await t.L(`document.getElementById("screenCard").textContent.replace(/\\s+/g, " ").slice(0, 50)`));
        if (await g(`ctx.state !== "footRun"`)) return;
      }
    }
    const r = await at(/Resume/); if (r) { await tap(r); await t.frames(8); t.check("a tap after a moment works as ever", !await g(`ctx.paused`)); }
  },
};
