// 🗂️ TWO TABS, ONE SAVE (core/save.js, ci/polish-engine). A tab holds her whole 3D save in memory and wrote it back whenever it was
// hidden or closed: an old tab left open put yesterday's game over today's (career, houses, everything 3D). Now the tab
// that started last owns the save; an older one stops writing at once, stands still and says so, and "Play here" loads what is really saved.
const SAVE = `JSON.parse(localStorage.getItem("lulu3dSave"))`;
module.exports = { name: "twotabs", async run(t) {
  const base = new URL(t.page.url()).origin, c = await t.page.context().browser().newContext({ viewport: { width: 640, height: 296 }, hasTouch: true });
  const errors = [], open = async () => { const p = await c.newPage(); p.on("pageerror", e => errors.push(String(e).slice(0, 200))); await p.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort());
    await p.goto(`${base}/3d/?test&nogate`); await ready(p); return p; };
  const ready = p => p.waitForFunction(() => window.__lulu3d && __lulu3d.state === "title", null, { timeout: 120000, polling: 100 });
  const put = (p, n) => p.evaluate(n => import("./js/core/save.js").then(m => { const s = m.store("tabtest", {}); s.v = n; m.wallet.add(5); m.flushShared(); m.saveSoon(); }), n);
  try {
    await c.addInitScript(() => { if (!localStorage.getItem("luluSaveV2")) localStorage.setItem("luluSaveV2", JSON.stringify({ totalCoins: 100 })); });
    const a = await open(); await put(a, "yesterday"); await a.waitForFunction(`(${SAVE}.f.tabtest || {}).v === "yesterday"`, null, { timeout: 10000 });
    const b = await open(); await put(b, "today"); await b.waitForFunction(`(${SAVE}.f.tabtest || {}).v === "today"`, null, { timeout: 10000 });
    // the old tab is hidden / closed / asked to save: nothing of it reaches the save
    const still = async how => t.check(`the old tab ${how}: today's save stays`, (await b.evaluate(`${SAVE}.f.tabtest.v`)) === "today");
    await a.evaluate(() => { Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); delete document.hidden; }); await still("is hidden");
    await a.evaluate(() => import("./js/core/save.js").then(m => { m.store("tabtest", {}).v = "yesterday again"; m.saveNow(); })); await still("tries to save");
    await a.evaluate(() => { window.dispatchEvent(new Event("pagehide")); }); await still("is closed");
    t.check("…the coins of both tabs are all there", (await b.evaluate(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`)) === 110);
    // it says so, and stands still
    const card = await a.waitForSelector("#elsewhere", { timeout: 5000 }).catch(() => null);
    if (!t.check("the old tab says the game is open somewhere else", !!card)) return;
    const f0 = await a.evaluate(() => __lulu3d.frames); await a.waitForTimeout(400); t.check("…and stands still", (await a.evaluate(() => __lulu3d.frames)) - f0 <= 1);
    t.check("…the tab she plays in doesn't", !await b.$("#elsewhere"));
    await a.screenshot({ path: require("path").join(__dirname, "..", "..", "smoke-shots", "3d-twotabs-card.png") });
    await a.evaluate(() => document.querySelector("#elsewhere button").click()); await a.waitForFunction(() => !document.querySelector("#elsewhere"), null, { timeout: 30000 }); await ready(a);
    t.check("▶ Play here: today's game, in this tab", (await a.evaluate(() => import("./js/core/save.js").then(m => m.store("tabtest", {}).v))) === "today");
    t.check("…and now the other one steps aside", !!await b.waitForSelector("#elsewhere", { timeout: 5000 }).catch(() => null));
    // loaded out of sight, and nobody says it came into view (an app's web view): it still saves
    const d = await c.newPage(); await d.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort());
    await d.addInitScript(() => Object.defineProperty(document, "hidden", { value: true, configurable: true }));
    await d.goto(`${base}/3d/?test&nogate`); await ready(d); const mine = () => d.evaluate(() => import("./js/core/save.js").then(m => { m.store("tabtest", {}).v = "from the app"; m.saveNow(); return [m.tab.mine, JSON.parse(localStorage.getItem("lulu3dSave")).f.tabtest.v]; }));
    const hid = await mine(); await d.evaluate(() => { delete document.hidden; }); const vis = await mine();
    t.check("opened out of sight: writes nothing till it's looked at, then it does, told or not", hid[0] === false && hid[1] === "today" && vis[0] === true && vis[1] === "from the app", JSON.stringify([hid, vis]));
    t.check("no errors", !errors.length, errors.slice(0, 2).join(" | "));
  } finally { await c.close(); }
} };
