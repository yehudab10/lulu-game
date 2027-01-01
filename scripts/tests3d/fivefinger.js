// Story Mode: A FINGER RIGHT ON THE ✋ THAT HANGS ON THE THING (features/fivemin/night.js › promptAt, input.js › press). It's the same as the button in the corner: pressed as long as the finger is down. One scene, on a telephone; every other one asks for the hand the same way.
const PRESSED = "import('/3d/js/input.js').then(I => { window.__in = I.input; })";
module.exports = {
  name: "fivefinger", save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, hand = () => p.evaluate(() => { const e = document.querySelector(".prompt"), r = e && e.checkVisibility() && e.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2, e.textContent.trim()] : null; });
    const down = (at, kind) => p.evaluate(([x, y, kind]) => { const e = document.elementFromPoint(x, y); e.dispatchEvent(new PointerEvent(kind, { bubbles: true, cancelable: true, pointerType: "touch", pointerId: 9, clientX: x, clientY: y })); return e.closest(".prompt") ? "prompt" : e.id || e.tagName; }, [at[0], at[1], kind]);
    for (const [name, url, mod, state, does, done] of [["the door of City Hall", "try=who&from=door", "thirtynine", "smThirty", "she opens it, not Malka", "N.opened === 'lulu'"]]) {
      await p.goto(`${origin}/3d/storymode.html?test&storymode=1&${url}`); if (!await t.until(`window.__lulu3d && __lulu3d.state === "${state}"`, name, 170000)) return; await p.evaluate(m => import("/3d/js/features/fivemin/" + m + ".js").then(M => { window.__now = M.now; }), mod); await p.evaluate(PRESSED);
      if (!await t.until("!!document.querySelector('.prompt')", name + ": a ✋", 60000)) return; await t.frames(4); let at = await hand();
      t.check(name + ": the finger is on it", await down(at, "pointerdown") === "prompt", JSON.stringify(at)); await t.until(`(() => { const N = window.__now(); return !!(N && ${done}); })()`, `${name}: ${does}`, 8000); t.check("held as long as the finger is", await t.L("window.__in.interactHeld === true"));
      await p.evaluate(() => dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", pointerId: 9 }))); await t.frames(3); t.check("and let go with it", await t.L("window.__in.interactHeld !== true")); await t.until("!document.querySelector('.prompt')", "the ✋ is gone", 10000);
    }
    // where the stick isn't drawn its place still lies over the lower left: a ✋ that hangs there counts all the same
    const X = "__lulu3d.ctx.five", name = "the promise"; await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 170000)) return;
    await t.game(`(ctx.five.open = 6, ctx.five.begin(6), ctx.five.S.done.splice(0, 99, 1, 2, 3, 4, 5), ctx.five.play("promise"), 0)`); if (!await t.until(`${X}.S.beat === "promise" && __lulu3d.state === "smRope"`, name, 240000) || !await t.until("!!document.querySelector('.prompt')?.checkVisibility()", name + ": a ✋", 120000)) return; await t.frames(12);
    const at = await hand(), on = await down(at, "pointerdown"); t.check(name + ": the undrawn stick is what the finger meets", on === "stickZone", JSON.stringify([on, at])); await t.until(`${X}.talk.log.includes("themagain")`, name + ": she says it all the same", 6000); await p.evaluate(() => dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", pointerId: 9 })));
  },
};
