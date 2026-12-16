// 🌙 LOOKPASS2 ITEM 5 (ci/lookpass2-nightclouds, 2026-12-16) — NIGHT CLOUDS AREN'T ROCKS.
// At night the clouds were dark navy with near-black facets — darker than the sky round them, they read as rocks floating
// by the moon. features/atmos/sky.js: night (and the blue hours') cloud colour + glow → a soft moonlit blue-grey.
//   • night on the highway: the clouds glow at least as bright as the sky's middle colour (they were far darker)
//   • dusk: the same
//   LP2N_VIEW=up|side  LP2N_PICS=before|after → 3d/docs/qa/lookpass2-raw/clouds-<tag>-<view>-<hour>.png
const fs = require("fs"), path = require("path");
const VIEW = process.env.LP2N_VIEW || "side";
const PICS = process.env.LP2N_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");

module.exports = {
  name: "lookpass2clouds",
  viewport: VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await g(`(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`);
    // a stretch of highway with sky ahead; partly cloudy so there are clouds to judge
    await g(`(() => { const s = 1450, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.freeze(true), true)`);
    // the world's clouds at this hour: how bright they glow (their emissive × intensity, + their colour lit by the hemisphere)
    // against the sky's middle colour (relative luminance)
    const glow = () => g(`(() => { let m = null; ctx.world.clouds.traverse(o => { if (!m && o.isMesh) m = o.material; }); const u = ctx.world.sky.material.uniforms, Y = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      const hemi = ctx.lights.hemi, lit = Y(m.color) * Y(hemi.color) * hemi.intensity * 0.5, own = Y(m.emissive) * m.emissiveIntensity;
      return { cloud: +(own + lit).toFixed(3), sky: +Y(u.mid.value).toFixed(3) }; })()`);
    const out = {};
    for (const h of ["night", "dusk", "noon"]) {
      await g(`(ctx.atmos.debug.time("${h}"), true)`);
      await t.frames(30);
      out[h] = await glow();
      if (PICS) { fs.mkdirSync(DIR, { recursive: true }); await t.page.screenshot({ path: path.join(DIR, `clouds-${PICS}-${VIEW}-${h}.png`) }); }
    }
    console.log("   CLOUDS " + JSON.stringify(out));
    t.check("night: the clouds have a moonlit glow, clearly above the night sky (≥ 3×; they were ~1.8×: dark lumps)", out.night.cloud >= 3 * out.night.sky, JSON.stringify(out));
    t.check("dusk: the same — the clouds no darker than the sky", out.dusk.cloud >= out.dusk.sky, JSON.stringify(out));
  },
};
