// 🪶 Nothing is left behind (ci/smooth): Midwood → Manhattan → a room → home, over and over: what's held on the graphics card and the
// window's listeners stay level from the 2nd time home to the 5th. By hand, with who made what: node scripts/smooth/leak.js 5
const K = require("../smooth/leak.js"), { HOOK } = require("../smooth/textures.js");
module.exports = {
  name: "smoothleak", viewport: { width: 640, height: 360 }, query: "&enable=all&onedraw=1&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00", timeout: 600000,
  save2d: { totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const s = { g: t.game, L: t.L, frames: t.frames, until: async (c, l, ms = 120000) => { if (!await t.until(c, l, ms)) throw new Error("timed out: " + l); return true; } };
    await t.page.addInitScript(HOOK); await t.page.addInitScript(K.EARS); await t.page.reload(); await s.until(`window.__lulu3d && __lulu3d.state === "title"`, "boot again, counting", 240000);
    await s.g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(5); await s.g(`(ctx.town.load("midwood"), true)`); await s.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood's models");
    const R = []; for (let i = 0; i < 5; i++) R.push(await K.trip(s)); const a = R[1], b = R[4], why = JSON.stringify(R);
    t.check(`shapes on the graphics card level (${R.map(r => r.geo).join(" ")})`, b.geo <= a.geo * 1.05 + 6, why);
    t.check(`textures level (${R.map(r => r.tex).join(" ")})`, b.tex <= a.tex + 8, why);
    t.check(`their memory level (${R.map(r => r.texMB + "+" + r.bufMB).join(" ")} MB)`, b.texMB <= a.texMB + 3 && b.bufMB <= a.bufMB * 1.1 + 1, why);
    t.check(`objects in the world level (${R.map(r => r.objs).join(" ")})`, b.objs <= a.objs * 1.05 + 20, why);
    t.check(`listeners level (${R.map(r => r.ears).join(" ")})`, b.ears === a.ears, why);
  },
};
