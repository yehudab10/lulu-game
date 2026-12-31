// (a trial for numbers, not for main) The same players in the same drives with the scenes' files as they were on main.
const { play } = require("./five/way.js"), cp = require("child_process"), REV = "3ee133e3c1474c71c1b55f20b5f30968b1292455", cache = {};
const old = async r => { const f = new URL(r.request().url()).pathname.slice(1); if (cache[f] === undefined) { try { cache[f] = cp.execFileSync("git", ["show", REV + ":" + f], { maxBuffer: 9e7 }).toString(); } catch (e) { try { const q = await fetch("https://raw.githubusercontent.com/yehudab10/lulu-game/" + REV + "/" + f); cache[f] = q.ok ? await q.text() : null; } catch (x) { cache[f] = null; } } } return cache[f] ? r.fulfill({ status: 200, contentType: "text/javascript", body: cache[f] }) : r.continue(); };
module.exports = { old, name: "zzbase", byname: true, save2d: { totalCoins: 777 }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 390, height: 844 }, async run(t) {
  await t.page.route(/\/3d\/js\/features\/fivemin\/[a-z0-9]+\.js/, old);

  const n = (process.env.WAY || "east8,home,parkway,spot,alone,cake").split(","); for (const who of (process.env.WHO || "lost,told").split(",")) for (const k of n) for (const seed of who === "lost" ? [7, 11, 23] : [7]) await play(t, k, who, { seed, checks: false, shots: false });
} };
