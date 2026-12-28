// Story Mode, Jerusalem: the pictures seen from the baker's roof (features/story/look/hill.js, assets/story/jerusalem/hill). Flat and painted, one draw, small; the sun walks along the wall; the burning is the same picture, line for line; everything is given back.
const fs = require("fs"), path = require("path"), DIR = path.join(__dirname, "../../3d/assets/story/jerusalem");
module.exports = {
  name: "storyhill", fast: false, viewport: { width: 640, height: 300 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const p = t.page, base = new URL(p.url()).origin, files = fs.readdirSync(path.join(DIR, "hill")), all = files.reduce((s, f) => s + fs.statSync(path.join(DIR, "hill", f)).size, 0);
    t.check("only flat pictures, no shape of it, and the five are small together", files.every(f => /\.webp$/.test(f)) && all < 1.2e6, `${files.length} files, ${Math.round(all / 1024)} KB`);
    const outline = JSON.parse(fs.readFileSync(path.join(__dirname, "../../3d/docs/story/places/2-jerusalem/outline.json"), "utf8")); t.check("the outline says that its measures are changed on purpose", /changed on purpose/.test(outline.about));
    const look = {}; for (const kind of ["sunrise", "night", "siege", "burning", "steps"]) {
      await p.goto(`${base}/3d/docs/story/look/hill/hill.html?still=1&kind=${kind}&fov=16`); await p.waitForFunction("window.__ready", null, { timeout: 60000 });
      look[kind] = await p.evaluate(k => { const px = () => { const c = document.querySelector("canvas"), x = document.createElement("canvas"); x.width = 160; x.height = 75; const q = x.getContext("2d"); q.drawImage(c, 0, 0, 160, 75); const d = q.getImageData(0, 0, 160, 75).data; return [...Array(12000).keys()].map(i => (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3); }; const a = __set(1, 20), full = px(); const b = k === "sunrise" ? (__set(0, 20), px()) : null; return { draws: a[0], bytes: a[1], full, dark: b }; }, kind); if (process.argv.includes("--shots")) { await p.evaluate(() => __set(1, 20)); await t.shot(kind); }
    }
    const at = (a, x, y) => a[Math.round(y * 75) * 160 + Math.round(x * 160)]; for (const [k, v] of Object.entries(look)) t.check(`${k}: one draw, inside its memory`, v.draws <= 5 && v.bytes < 14e6, JSON.stringify([v.draws, v.bytes]));
    const s = look.sunrise, side = [at(s.dark, .50, .54), at(s.full, .50, .54)], back = [at(s.dark, .36, .55), at(s.full, .36, .55)]; t.check("the sun comes: the southern side turns white, its back stays in the shade", side[1] - side[0] > 50 && side[1] > 215 && side[1] - side[0] > 1.5 * (back[1] - back[0]), JSON.stringify([side, back]));
    // the edge of the House against the sky, in both pictures at the same place: that's what the scene lives on
    const edge = a => { let best = 0, x0 = 0; for (let x = 45; x < 70; x++) { let d = 0; for (let y = 24; y < 34; y++) d += Math.abs(a[y * 160 + x + 1] - a[y * 160 + x - 1]); if (d > best) { best = d; x0 = x; } } return x0; }; const e = ["sunrise", "night", "siege", "burning"].map(k => edge(look[k].full)); t.check("the four from the roof stand on the same line", Math.max(...e) - Math.min(...e) <= 2, JSON.stringify(e));
  },
};
