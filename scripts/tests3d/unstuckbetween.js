// 🆘 BETWEEN TWO PLACES (features/unstuck › BETWEEN, ci/bugs-touch): the elevator's / the plane's / the Q's card stays up until the next room's
// models are here. On a line that stalls it never went away, with nothing on the screen to press. By finger: after a while a ❚❚, 🆘 in it, and out.
module.exports = {
  name: "unstuckbetween", hasTouch: true, viewport: { width: 390, height: 844 }, query: "&enable=all,unstuck",
  save2d: { totalCoins: 600, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, tap = async q => { const b = await t.L(`(() => { const e = document.querySelector(${JSON.stringify(q)}); if (!e || !e.offsetWidth) return null; const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, o = document.elementFromPoint(x, y); return { x, y, top: !!o && (o === e || e.contains(o)) }; })()`); if (b && b.top) { await t.page.touchscreen.tap(b.x, b.y); await t.frames(8); } return !!b && b.top; };
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(8); await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9000), ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot")) return; const c0 = await g(`L3.wallet.coins`);
    await g(`(ctx.interiors.ilCouch.warm = () => new Promise(() => { }), true)`);      // (asked for, and never an answer)
    await t.L(`import("./js/features/abroad/kit.js").then(k => (k.transit(() => k.enterRoom("ilCouch", { from: "foot", exit: () => __lulu3d.setState("footRun", { resume: "interior" }) }), "Up", ""), true))`);
    await t.frames(60); t.check("the card is up, and for a moment that's all", await g(`ctx.state === "abroadTransit"`) && !await tap("#unstuckPause"));
    await t.frames(30 * 12); t.check("it stays too long: ❚❚ is there for a finger, over the card", await tap("#unstuckPause") && await g(`ctx.paused`));
    t.check("🆘 is in it", await tap('#screenCard [data-pi="unstuck"]')); t.check("…yes, out", await tap("#unstuckGo"));
    t.check("she's on her feet at home, the card is gone", await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && !document.getElementById("abroadCard").classList.contains("on")`, "out", 20000));
    t.check("for free", await g(`L3.wallet.coins`) >= c0);
    // somebody else takes her out of it before she got there (a friend's host starts the game): the card stayed over everything, for good
    await t.L(`import("./js/features/abroad/kit.js").then(k => (window.__went = 0, k.transit(() => { window.__went = 1; }, "Israel", "", 9), true))`); await t.frames(2); await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.frames(60);
    t.check("taken out of the trip: no card over the road, and the trip is off", await g(`ctx.state === "playing" || ctx.state === "intro" || ctx.state === "footRun"`) && await t.L(`!document.getElementById("abroadCard").classList.contains("on") && !window.__went`), await g("ctx.state"));
    await t.L(`(__lulu3d.ctx.interiors.ilCouch.warm = () => new Promise(ok => { window.__warm = ok; }), import("./js/features/abroad/kit.js").then(k => (k.transit(() => k.enterRoom("ilCouch", { exit: () => 0 }), "Up", "", 0.1), true)))`); await t.until(`!!window.__warm`, "asked for the room", 9000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.frames(10); await t.L(`(window.__warm(), true)`); await t.frames(60); t.check("the room is there at last: it doesn't pull her out of where she is", await g(`ctx.state`) !== "interior" && await t.L(`!document.getElementById("abroadCard").classList.contains("on")`), await g("ctx.state"));
  },
};
