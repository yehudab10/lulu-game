// Story Mode, chapter 3: she leaves a scene in the middle of it by way of the pause menu, "Story Mode's first page", and goes on, in the same page (a reload: again.js). Mirel is the same one from scene to scene: whatever she was
// about to do in the scene that was left (get up, walk to the car, give her bag away) mustn't happen in the next one. [beat, facts, the act she's in the middle of (a condition on Mirel), seconds to look at what comes after]
const SEE = require("./witness.js");
module.exports = (name, list) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five", M = `${X}.stage.world.mirel`, g = c => t.game(c), only = (process.env.FIVE || "").split(",").filter(Boolean), last = "__see.log[__see.log.length - 1]";
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return; await t.page.evaluate(SEE);
    await t.page.evaluate(() => { window.__bad = []; addEventListener("unhandledrejection", e => __bad.push(String(e.reason && e.reason.stack || e.reason).slice(0, 400))); const c = console.error; console.error = (...a) => { __bad.push(a.map(q => q && q.stack || String(q)).join(" ").slice(0, 400)); c.apply(console, a); }; });
    const press = re => t.page.evaluate(r => { const b = [...document.querySelectorAll("#screenCard button, #screenCard [role=button]")].find(q => new RegExp(r, "i").test(q.textContent) && q.checkVisibility()); if (b) b.click(); return !!b; }, re);
    // while a scene is still loading she goes away again (a beat that loads begins behind a dark picture, and the pause button is there): nothing of it begins without her
    if (!only.length || only.includes("loading")) for (const b of ["cake", "chain", "straight"]) { await t.L("(__bad.length = 0, 0)"); const n = await t.L("__see.log.length"); await g(`(${X}.open = 3, ${X}.begin(3), Object.assign(${X}.facts(), { cake: "four" }), ${X}.play("${b}"), ${X}.stop(), 0)`); await t.frames(60); await g(`(${X}.play("${b}"), 0)`);
      if (!await t.until(`__see.log.length > ${n} && ${last}.id === "${b}" && ${last}.first`, `${b}, left while it loads: it begins`, 200000)) return; const bad = await t.L("__bad.join(' | ')"); t.check(`${b}, left while it loads: no errors`, !bad, bad); }
    for (const [b, f, when, what, sec, then] of list) {
      if (only.length && !only.includes(b)) continue; const say = `${b}, ${what}`; await t.L("(__bad.length = 0, 0)");
      const n0 = await t.L("__see.log.length"); await g(`(${X}.open = 3, ${X}.talk.log.length = 0, ${X}.begin(3), Object.assign(${X}.facts(), ${JSON.stringify(f)}), ${X}.play("${b}"), 0)`);
      if (!await t.until(`__see.log.length > ${n0} && ${last}.id === "${b}" && ${M} && (${when.replace(/\bM\b/g, M)})`, say, 200000)) return;
      const n = await t.L("__see.log.length"); await t.page.evaluate(() => document.getElementById("pauseBtn").click()); await t.until("__lulu3d.ctx.paused", say + ": pause", 10000); await t.frames(5);
      t.check(say + ": the way to the first page", await press("first page")); await t.until(`__lulu3d.state === "title"`, say + ": the first page", 20000); await t.frames(20); t.check(say + ": she's in the middle of nothing any more", await t.L(`!${M}.go && !${M}.after_`)); await press("^go on$");
      if (!await t.until(`__see.log.length > ${n} && ${last}.id === "${b}" && ${last}.first && ${X}.S.t - ${last}.t > ${sec}`, say + ": it goes on, from its beginning", 200000)) return;
      if (then) t.check(say + ": and nobody does what was left over", await t.L(then.replace(/\bM\b/g, M)));
      const bad = await t.L("__bad.join(' | ')"); t.check(say + ": no errors", !bad, bad);
    }
  },
});
