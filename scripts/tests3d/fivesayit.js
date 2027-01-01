// Story Mode, 6.2: "SAY IT" ON A PHONE HELD UPRIGHT. The ✋ hangs on the edge of the stick's undrawn place, which used to swallow the finger: a short tap on it says it (night.js), once. And there's one ✋ in the picture, not two (thumbs.js › one).
const X = "__lulu3d.ctx.five";
module.exports = {
  name: "fivesayit", save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page; await p.goto(new URL(p.url()).origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 170000)) return;
    await t.game(`(ctx.five.open = 6, ctx.five.begin(6), ctx.five.S.done.splice(0, 99, 1, 2, 3, 4, 5), ctx.five.play("promise"), 0)`);
    if (!await t.until(`${X}.S.beat === "promise" && __lulu3d.state === "smRope"`, "the promise", 240000) || !await t.until("!!document.querySelector('#hud .prompt')?.checkVisibility()", "a ✋ on the thing", 120000)) return; await t.frames(14);
    const at = await p.evaluate(() => { const r = document.querySelector("#hud .prompt").getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = document.elementFromPoint(x, y); return { x, y, on: e.closest(".prompt") ? "prompt" : e.id || e.tagName, below: +getComputedStyle(document.getElementById("tx_smRopeHand")).opacity }; });
    t.check("a finger reaches it", at.on === "prompt" || at.on === "stickZone", JSON.stringify(at)); t.check("the round one below isn't drawn as well", at.below < 0.05, JSON.stringify(at));
    await p.touchscreen.tap(at.x, at.y); await t.until(`${X}.talk.log.includes("themagain")`, "a tap, and she says it", 8000); await t.frames(20); t.check("once", await t.L(`${X}.talk.log.filter(i => i === "themagain").length`) === 1);
  },
};
