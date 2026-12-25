// 🚀 SCHLEP-X, the ride (features/space/orbit): from the pad to the window and home to the field as one shot; the shaders made before the white; what it costs; a second trip leaves nothing; every way out of it puts her on her feet.
const LIB = require("../space/ridelib.js");
module.exports = {
  name: "spaceride", query: "&space=1&enable=space,roadster,atmos,town,world,feel,foot,interiors", viewport: { width: 390, height: 844 }, save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, K = LIB(t), on = K.on, feet = () => g(`({ st: ctx.state, view: !!ctx.view, script: !!ctx.foot.debug.F.script, vis: ctx.foot.debug.F.script ? null : true, near: ctx.camera.near, y: ctx.foot.pos.y || 0, held: ctx.space.site.lift() })`), coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`); await K.stand(); const c0 = await coins();
    // she doesn't have to
    await K.go({ quick: true }); await K.until(`r.phase === "straps"`, "the straps"); await K.home(); await K.step(0.2); await t.frames(4); const no = await feet(); t.check("before zero she can get out, and that's that", (await K.done()) === null && no.st === "footRun" && !no.script && !no.view, no);
    // there and back, twice
    const trip = async first => {
      await K.pad(); await K.go({ quick: true }); await K.until(`r.T > 26.5`, "the cloud"); await K.look(); const p0 = (await K.cost()).prog, near = await g(`ctx.camera.near`); await K.until(`r.T > 33`, "above it"); await K.look(); const p1 = (await K.cost()).prog;
      if (first) { t.check("through the white no new shader is made", p1 <= p0, [p0, p1]); t.check("the world is put to sleep up there", await g(`!!ctx.view && ctx.view.space === true || !!ctx.view`), near); }
      await K.until(`r.phase === "window" && r.t > 3`, "the window"); await K.look(); const w = await K.cost(); if (first) { t.check("at the window: few draws", w.calls <= 55 && w.tris <= 90000, w); t.check("nothing asks her anything for the first seconds", await g(`!${on}.word`)); }
      await K.until(`r.t > 14`, "a while", false); await K.home(); await K.until(`r.phase === "fall"`, "the fall"); if (first) t.check("the world is back under the cloths", await g(`!ctx.view`)); await K.until(`r.phase === "field"`, "the field"); await K.until("false", "over"); await t.frames(6); const R = await K.done(), f = await feet(); if (first) { t.check("home: a result, and she's on her feet in the field", R && R.how === "home" && R.landed && R.landed.off < 80 && f.st === "footRun" && !f.view && !f.script, { R, f }); t.check("it doesn't pay by itself", (await coins()) === c0); }
      await g(`(ctx.space.debug.Orbit.debug.clear && ctx.space.debug.Orbit.debug.clear(), true)`); await K.pad(); await t.frames(20); return K.cost();
    };
    await trip(true); const a = await trip(false), b = await trip(false); t.check("the third trip leaves nothing the second didn't", b.geo <= a.geo + 4 && b.tex <= a.tex + 1 && b.prog <= a.prog + 1, { a, b });
    // cut short: in the lift, over the cloud, by leaving the game
    for (const [cond, n] of [[`r.phase === "lift" && r.t > 2`, "the lift"], [`r.T > 40`, "over the cloud"]]) { await K.pad(); await K.go({ quick: true }); await K.until(cond, n); await g(`(ctx.space.debug.Orbit.api.abort(), true)`); await t.frames(6); const f = await feet(); t.check(`cut short in ${n}: on her feet, everything put back`, f.st === "footRun" && !f.view && !f.script && !(await g(`!!${on}`)), f); }
    await K.pad(); await K.go({ quick: true }); await K.until(`r.T > 40`, "over the cloud"); await g(`(L3.setState("title"), true)`); await t.frames(10); t.check("off to the title from up there: nothing holds on", await g(`!${on} && !ctx.view`));
    const words = await t.L(`import("./js/features/space/orbit/orbit-data.js").then(m => JSON.stringify(m.L))`), bad = words.match(/musk|elon|space ?x\b|nasa|tesla|missile|siren|\bshul\b|siddur|explo|we have a problem|\bdie[sd]?\b|israel|border/i); t.check("the words keep to the lines", !bad, bad && bad[0]);
  },
};
