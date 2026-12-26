// PS5 / TV / DualSense: a PlayStation 5 browser user agent turns on the
// 10-foot TV layout, a DualSense shows PlayStation glyphs everywhere, the
// menus are fully D-pad navigable, and a browser without WebGL gets a
// friendly card that points to the 2D game instead of a stuck loading screen.
module.exports = {
  name: "platform",
  userAgent: "Mozilla/5.0 (PlayStation; PlayStation 5/2.26) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0 Safari/605.1.15",
  padId: "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)",
  viewport: { width: 1280, height: 720 },
  async run(t) {
    await t.frames(10);
    t.check("PS5 browser → TV mode", await t.L(`document.body.classList.contains("tv")`));
    t.check("DualSense detected as PlayStation layout", await t.game(`L3.input.padKind`) === "ps");
    t.check("title shows the ✕ glyph", await t.L(`document.querySelector("#screenCard").textContent.includes("✕")`));
    t.check("title says PlayStation layout", await t.L(`/PlayStation layout/.test(document.querySelector(".pad-status.on").title) && /PlayStation/.test(document.querySelector(".pad-status.on").textContent)`));
    await t.shot("tv-title");

    // D-pad navigation on the home screen, then ⚙️ More → Controls and back with ○
    const focus = () => t.L(`(document.querySelector("#screenCard .focus") || {}).id || ""`);
    await t.tap(13);
    const focused = await t.L(`(document.querySelector("#screenCard .focus") || {}).textContent || ""`);
    t.check("D-pad moves the focus", !/PLAY/.test(focused), focused.trim());
    for (let i = 0; i < 8 && await focus() !== "tg_more"; i++) await t.tap(await t.L(`document.getElementById("tg_more").getBoundingClientRect().top > document.querySelector("#screenCard .focus").getBoundingClientRect().bottom - 2`) ? 13 : 15);
    t.check("D-pad reaches ⚙️ More", await focus() === "tg_more");
    await t.tap(0);
    for (let i = 0; i < 4 && await focus() !== "controls"; i++) await t.tap(13);
    await t.tap(0);
    t.check("controls screen lists PlayStation buttons", await t.L(`/R2/.test(document.querySelector("#screenCard").textContent) && /✕/.test(document.querySelector("#screenCard").textContent)`));
    await t.shot("tv-controls");
    await t.tap(1);
    t.check("○ goes back to ⚙️ More (Controls focused)", await focus() === "controls");
    await t.tap(1);
    t.check("○ again → the home screen", await t.L(`/PLAY/.test(document.querySelector("#screenCard").textContent)`) && await focus() === "tg_more");
    for (let i = 0; i < 6 && await focus() !== "play"; i++) await t.tap(12);
    // a phone's keyboard pushes the page up; when the last text field is left, the page is back in its place
    const page = await t.L(`(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), i = document.createElement("input"), j = document.createElement("input"), h = document.createElement("div"); h.style.cssText = "position:absolute;top:0;width:1px;height:3000px"; document.body.append(h, i, j);
      i.focus({ preventScroll: true }); window.scrollTo(0, 120); document.body.scrollTop = 120; const at = () => window.scrollY + document.body.scrollTop, up = at(); j.focus({ preventScroll: true }); await w(400); const next = at(); j.blur(); await w(400); const after = at(); h.remove(); i.remove(); j.remove(); return { up, next, after }; })()`);
    t.check("after typing the page is back in its place (and stays up while she types in the next field)", page.up > 0 && page.next > 0 && page.after === 0, JSON.stringify(page));
    t.check("D-pad ↑ back to ▶ PLAY", await focus() === "play");

    // drive briefly in TV mode with the DualSense (R2 = gas)
    await t.tap(0);
    if (await t.until(`__lulu3d.state === "playing"`, "✕ starts the drive")) {
      t.check("✕ on ▶ PLAY starts the drive", true);
      await t.hold(7, 1); await t.frames(30); await t.hold(7, 0);
      t.check("R2 drives", await t.game(`ctx.car.speed > 5`));
      await t.shot("tv-driving");
    }

    // no WebGL → friendly fallback card with a link to the 2D game
    await t.page.goto(t.page.url().replace(/\?.*$/, "?test&nowebgl"));
    await t.page.waitForTimeout(1500);
    const SC = require("../lib/styleclash.js")();
    t.check("every feature's styles are put into the page (no two under one name)", SC.n > 100 && !SC.twice.length, SC.twice.join(" · "));
    t.check("…and no feature's plain style dresses another feature's screen", !SC.clash.length, SC.clash.join(" · "));
    t.check("no-WebGL fallback card", await t.L(`/2D game/.test((document.getElementById("loading") || {}).textContent || "")`));
    t.check("fallback mentions the PlayStation", await t.L(`/PlayStation/.test(document.getElementById("loading").textContent)`));
    await t.shot("nowebgl");

    // a file of the game that didn't arrive (a hiccup, or a new version went out mid-load) is NOT an old browser:
    // one quiet reload by itself, then a card that says so with ↻ Try again (owner 2026-12-21: "on some browsers on pc
    // it incorrectly says browser is incompatible and sometimes after refreshing or waiting it seems to work")
    await t.page.evaluate(() => { try { sessionStorage.removeItem("lulu3dReloaded"); } catch (e) { /* fine */ } });
    await t.page.goto(t.page.url().replace(/\?.*$/, "?test&failload&aspc"));
    await t.page.waitForFunction(() => !!document.getElementById("fallbackAgain"), null, { timeout: 15000 }).catch(() => {});
    const card = await t.L(`(document.getElementById("loading") || {}).textContent || ""`);
    t.check("a lost file: it reloaded once by itself first", await t.L(`+sessionStorage.getItem("lulu3dReloaded") > 0`));
    t.check("…then the card says it didn't finish loading — not 'too old'", /didn't finish loading/.test(card) && !/too old/.test(card), card.slice(0, 120));
    t.check("…with ↻ Try again first and the 2D game second", await t.L(`!!document.getElementById("fallbackAgain") && !!document.getElementById("fallback2d") && document.activeElement === document.getElementById("fallbackAgain")`));
    await t.shot("failload");
    for (let i = t.errors.length - 1; i >= 0; i--) if (/failload \(test\)/.test(t.errors[i])) t.errors.splice(i, 1);     // (the lost file IS the test)
  },
};
