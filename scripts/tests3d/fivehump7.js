// Story Mode, chapter 6 as it's told: 6.2 (she winds the timer up, for she came along in chapter 3) goes over into 6.3 by itself, and after 6.3 comes 6.4 and then the turn-off (ch6.js).
const X = "__lulu3d.ctx.five";
module.exports = {
  name: "fivehump7", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => { const M = await import("/3d/js/features/fivemin/rope.js"), C = await import("/3d/js/features/fivemin/ch6.js"); window.__K = { M: M.rope, beats: C.CH6.beats.map(b => b.id) }; });
    t.check("the order", (await t.L("__K.beats.join()")) === "everybody,behindthem,lastrise,promise,bigwater,bagel,movie,ramp,soup,turnoff,whohas,whodrive,thirtynine,avenuek,comein", await t.L("__K.beats.join()"));
    const N = js => `(() => { const N = window.__K.M.st; if (!N) return null; return ${js}; })()`; await t.game(`(${X}.open = 6, ${X}.begin(6), Object.assign(${X}.facts(), { came: "with", crossed: "quiet" }), ${X}.play("promise"))`);
    if (!await t.until(N("N.t > 0.2"), "6.2 begins", 120000)) return; await t.until(N("N.want"), "a promise", 60000); await t.page.keyboard.press("KeyE"); await t.until(N("N.log.includes('wound')"), "she winds up Getz's timer", 40000); await t.until("__lulu3d.state === 'smWater'", "and then the ring", 60000);
    await t.game(`${X}.play("turnoff")`); await t.until(N("N.phase === 'hump' && N.t > 0.5"), "6.5 begins", 60000);
  },
};
