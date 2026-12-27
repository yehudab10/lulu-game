// 📸 THE CAMERA CAN SAY NO (ci/bugs-touch): the phone marked itself closed and handed over; with somebody talking to her the camera doesn't open, and
// what was left was the picture of a phone whose Back, Menu and Esc did nothing, over a paused game.
module.exports = {
  name: "phonecamera", hasTouch: true, viewport: { width: 390, height: 844 }, query: "&enable=all",
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, tap = async q => { const p = await t.L(`(() => { const e = document.querySelector(${JSON.stringify(q)}); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`); if (!p) return false; await t.page.touchscreen.tap(...p); await t.frames(14); return true; };
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8); await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9000), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot")) return; await t.page.touchscreen.tap(190, 250); await t.frames(4);
    await t.L(`import("./js/core/dialog.js").then(d => (d.say("A man", "Nu?"), true))`); await t.frames(20);
    for (const way of ["#lpBackBtn", "#lpMenuBtn"]) {
      await t.L(`import("./js/core/screens.js").then(s => (s.pause(), true))`); await t.frames(10); await tap("#phone"); t.check("the phone, from the pause menu, with somebody talking to her", await g(`ctx.phone.isOpen`));
      t.check("📸 is tapped", await tap("#lpa_camera")); t.check("…the phone on the screen is a phone that's open", await g(`ctx.phone.isOpen`) === await t.L(`!!document.querySelector("#screenCard .lp-frame") && !document.getElementById("screen").classList.contains("hidden")`), await g(`ctx.state + " open " + ctx.phone.isOpen`));
      await tap(way); t.check(`…${way === "#lpBackBtn" ? "‹ Back" : "☰ Menu"} leads to the pause menu`, await t.L(`!!document.querySelector("#screenCard .pause-menu")`)); await tap("#resume"); t.check("…and she plays on", !await g(`ctx.paused`)); if (await g(`ctx.paused`)) return;
    }
  },
};
