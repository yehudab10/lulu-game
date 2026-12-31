// LUNCH, in gray (3d/js/features/athome/lunch.js, hallset.js, fein.js; storymode.html?storymode=1&athome=lunch): City Hall, a hundred people, Mrs. Fein and her sandwich, and a plug she holds out.
//   a finger on the plug, or one button: Lulu has it · nobody: the headphones are on her head, and it goes on by itself · at every size the plug is in the picture and at least 44 pixels to the finger · no coin moves
module.exports = {
  name: "homelunch", save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, viewport: { width: 390, height: 844 },
  async run(t) {
    const p = t.page, origin = new URL(p.url()).origin, A = "ctx.athome.now", J = JSON.stringify, g = c => t.game(c), coins = () => p.evaluate(() => Object.keys(localStorage).filter(k => /luluSaveV2/.test(k)).sort().map(k => k + JSON.parse(localStorage.getItem(k)).totalCoins).join());
    const on = (c, secs = 20) => g(`(async () => { const N = ${A}; for (let i = 0; i < ${secs * 30}; i++) { if (${c}) return true; N.step(1 / 30, {}); await 0; await 0; await 0; } return !!(${c}); })()`);
    const open = async () => { await p.goto(`${origin}/3d/storymode.html?test&storymode=1&athome=lunch`); await t.until("window.__lulu3d && __lulu3d.state === 'smHere' && !!__lulu3d.ctx.athome.now && !!__lulu3d.ctx.athome.now.H", "the lobby opens", 150000); await t.until("(document.elementFromPoint(innerWidth / 2, innerHeight * 0.7) || {}).id === 'scene'", "the loading picture is gone", 60000); await g("(ctx.athome.now.o.then = null, 1)"); /* (it stays there when it's over) */ };
    const where = () => g(`(() => { const N = ${A}, b = [...document.querySelectorAll("button, [role=button]")].map(e => e.getBoundingClientRect()).filter(r => r.width); const q = N.px(N.F_.tip()).map(Math.round); return { q, b: b.map(r => [r.x, r.y, r.width, r.height].map(Math.round)), W: innerWidth, H: innerHeight }; })()`);
    const sign = () => g(`(() => { const N = ${A}, y = v => N.px(N.F_.obj.position.clone().set(0, v, -10.38))[1], e = document.getElementById("smTalk").getBoundingClientRect(); return { box: Math.round(e.bottom), top: Math.round(y(3.56)), foot: Math.round(y(2.96)) }; })()`);
    // a finger
    await open(); const had = await coins(); t.check("a hundred people, or seventy on a weak machine", await g(`${A}.H.waiting.length`) >= 70, String(await g(`${A}.H.waiting.length`))); await t.frames(2); await t.shot("hall");
    t.check("she holds the plug out", await on("N.asks", 25) && /wantcommish,whenisshe,aftermylunch$/.test(await g(`${A}.said.join()`)), await g(`${A}.said.join()`)); await on("false", 0.3); await t.frames(3); await t.shot("plug");
    { const w = await where(); await p.mouse.click(...w.q); t.check("a finger on the plug: Lulu has it", await on("N.took", 2) && await on("N.done", 5), J(w)); t.check("no headphones needed", !(await g(`${A}.set2.visible`))); }
    // one button
    await open(); await on("N.asks", 25); await on("false", 0.2); await t.tap(0); t.check("one button, too", await on("N.took", 2));
    // every size
    for (const [width, height] of [[320, 640], [360, 740], [390, 844], [844, 390], [640, 320]]) { await p.setViewportSize({ width, height }); await open(); if (height > width) { await on("N.said.length === 1", 9); await on("false", 0.1); await t.frames(2); const s = await sign(); await t.shot("s" + width); t.check(`${width} x ${height}: what she says stands over the 37, not on it`, s.box > 80 && s.box <= s.top + (width < 340 ? 28 : 0) && s.foot < height * 0.5, J(s)); } await on("N.asks", 25); await on("false", 0.3); await t.frames(2); const w = await where(), [x, y] = w.q, off = [Math.min(21, w.W - x - 1), Math.min(21, x - 1)]; await p.waitForTimeout(700); await t.frames(1); await t.shot("f" + width); const inside = x > 22 && y > 22 && x < w.W - 22 && y < w.H - 22; await t.until(`(document.elementFromPoint(${x - off[1]}, ${y}) || {}).id === "scene"`, "nothing lies over the picture", 20000); await p.mouse.click(x - off[1], y); t.check(`${width} x ${height}: the plug's in the picture, and 21 pixels beside it counts`, inside && await on("N.took", 2), J(w)); }
    await p.setViewportSize({ width: 390, height: 844 });
    // nobody
    await open(); const alone = await on("N.done", 60), secs = await g(`${A}.t`); t.check("nobody takes it: she puts the headphones on Lulu, and it goes on", alone && await g(`${A}.set2.visible`) && !(await g(`!!${A}.took`)) && secs < 40, String(secs)); t.check("not a coin moved", await coins() === had);
  },
};
