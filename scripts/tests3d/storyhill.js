// Story Mode, Jerusalem: the House from afar as a real shape (look/farhouse.js) before its sky (look/hill.js), as the baker's roof and the steps in the lane see it: a few draws, small, the sun runs down its southern side, the fire moves, everything is given back.
const fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "../../3d/assets/story");
module.exports = {
  name: "storyhill", fast: false, viewport: { width: 640, height: 300 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const p = t.page, base = new URL(p.url()).origin, kb = ["jerusalem/hill/veil.webp", "jerusalem/hill/veila.webp", "mountwalk/mount_far.bin"].reduce((n, f) => n + fs.statSync(path.join(DIR, f)).size, 0) / 1024; t.check("its files are small", kb < 500, `${Math.round(kb)} KB`);
    const far = {}; for (const kind of ["sunrise", "night", "siege", "burning", "steps"]) {
      await p.goto(`${base}/3d/docs/story/look/mikdash/far.html?still=1&low=1&kind=${kind}`); await p.waitForFunction("window.__ready", null, { timeout: 60000 });
      far[kind] = await p.evaluate(k => { const px = () => { const c = document.querySelector("canvas"), x = document.createElement("canvas"); x.width = 160; x.height = 75; const q = x.getContext("2d"); q.drawImage(c, 0, 0, 160, 75); const d = q.getImageData(0, 0, 160, 75).data; return [...Array(12000).keys()].map(i => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3); }; const a = __set(1, 20), full = px(), b = (__set(k === "burning" ? 1 : 0, 21.5), px()); return { a, full, b }; }, kind); if (process.argv.includes("--shots")) { await p.evaluate(() => __set(1, 20)); await t.shot("far-" + kind); }
      t.check(`${kind}: the House from afar, at most 9 draws and 12,000 triangles`, far[kind].a[0] <= 9 && far[kind].a[1] < 12000, JSON.stringify(far[kind].a)); }
    const pt = (a, x, y) => a[Math.round(y * 75) * 160 + Math.round(x * 160)], S1 = far.sunrise, wall = [pt(S1.b, .66, .68), pt(S1.full, .66, .68)]; t.check("the sun comes down its southern side", wall[1] - wall[0] > 60, JSON.stringify(wall)); const F = far.burning, moved = F.full.filter((v, i) => Math.abs(v - F.b[i]) > 12).length; t.check("the fire moves", moved > 150 && moved < 5000, String(moved));
  },
};
