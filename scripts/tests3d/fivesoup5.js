// Story Mode, 6.4 by its address (try.js: &try=soup): straight into it, it plays, and at the end one can see the buttons (the picture isn't left black) and play it again.
module.exports = {
  name: "fivesoup5", save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    await t.page.goto(new URL(t.page.url()).origin + "/3d/storymode.html?test&storymode=1&try=soup"); await t.page.evaluate(async () => { for (let i = 0; i < 1200 && !window.__lulu3d; i++) await new Promise(r => setTimeout(r, 100)); const D = "/3d/js/features/fivemin/", M = await import(D + "sealine.js"); window.__N = () => M.sea.st; });
    if (!await t.until("window.__N() && window.__N().phase === 'eat' && window.__N().near", "straight into it, and there's a bowl", 180000)) return; await t.page.keyboard.press("KeyE"); await t.until("window.__N().log.includes('down')", "down it goes", 20000);
    await t.until("window.__N().phase === 'lamp'", "the lamp room", 120000); if (!await t.until("[...document.querySelectorAll('#screen:not(.hidden) .btn')].some(b => /Play it again/.test(b.textContent))", "and it's over", 60000)) return; await t.frames(60);
    const c = await t.page.evaluate(() => { const b = [...document.querySelectorAll("#screen .btn")].find(q => /Play it again/.test(q.textContent)), r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, over = [...document.body.querySelectorAll("*")].filter(e => { const q = getComputedStyle(e), k = e.getBoundingClientRect(); return !b.contains(e) && !e.contains(b) && q.position === "fixed" && +q.opacity > 0.05 && q.visibility !== "hidden" && q.display !== "none" && /rgb\(0, 0, 0\)|rgb\(\d, \d, \d+\)/.test(q.backgroundColor) && k.left < x && k.right > x && k.top < y && k.bottom > y; }); return over.map(e => (e.id || e.className) + " " + getComputedStyle(e).opacity).join(", "); });
    t.check("nothing dark lies over it", !c, c); await t.page.locator("#screen .btn", { hasText: "Play it again" }).click(); await t.until("window.__N() && window.__N().t < 5", "and again", 60000);
  },
};
