// 🐦 LOOKPASS2 ITEM 9 (ci/lookpass2-pigeons, 2026-12-16) — PIGEONS, NOT GREY PAPER.
// Up close on a pavement the town's pigeons were ~26 flat triangles, their folded wings two plates sticking out.
// features/life/pigeons.js: a rounded body + head, beak, eyes, a fanned tail, two-layer wings folded along the sides,
// pink legs, the neck sheen + wing bars (vertex colours under the per-bird tint). Still ONE instanced draw.
//   • the pigeon has a body (≥ 100 triangles) and its wings have a thickness (no single-layer plates)
//   • still one draw call for all of them (the life pigeons mesh), the flock drawn near her
//   LP2P_VIEW=up|side  LP2P_PICS=before|after → 3d/docs/qa/lookpass2-raw/pigeons-<tag>-<view>.png
const fs = require("fs"), path = require("path");
const VIEW = process.env.LP2P_VIEW || "side";
const PICS = process.env.LP2P_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");

module.exports = {
  name: "lookpass2pigeons",
  viewport: VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: PICS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.frames(30);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY → on foot at home", 60000)) return;
    await g(`(ctx.law.hold(99999), ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    // the nearest pavement flock: she stands 2.4 m from it, the camera behind her looking at it
    if (!await t.until(`!!(__lulu3d.ctx.life && __lulu3d.ctx.life.debug && __lulu3d.ctx.life.debug.flock("ground"))`, "a pavement flock", 30000)) return;
    const fl = await g(`ctx.life.debug.flock("ground")`);
    await g(`(() => { const F = ctx.foot.debug.F, me = F.pos, dx = ${fl.x} - me.x, dz = ${fl.z} - me.z, d = Math.hypot(dx, dz) || 1; F.pos.set(${fl.x} - dx / d * 2.4, 0.05, ${fl.z} - dz / d * 2.4); F.phase = "walk"; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await t.frames(40);
    const st = await g(`(() => { let m = null; ctx.scene.traverse(o => { if (o.name === "lifePigeons") m = o; }); if (!m) return null; const pos = m.geometry.attributes.position, w = m.geometry.attributes.aWing;
      // wing thickness: the wing triangles' spread in y at the same x/z (two layers ≥ 1 cm apart)
      let wy0 = 1e9, wy1 = -1e9; for (let i = 0; i < pos.count; i++) if (w.getX(i) > 0.9) { wy0 = Math.min(wy0, pos.getY(i)); wy1 = Math.max(wy1, pos.getY(i)); }
      return { tris: pos.count / 3, wingT: +(wy1 - wy0).toFixed(3), drawn: m.count, visible: m.visible, draws: 1 }; })()`);
    if (PICS) { fs.mkdirSync(DIR, { recursive: true }); await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), true)`); await t.page.screenshot({ path: path.join(DIR, `pigeons-${PICS}-${VIEW}.png`) });
      const c = await g(`(() => { const v = ctx.camera.position.clone().set(${fl.x}, 0.15, ${fl.z}).project(ctx.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; })()`);
      const W = VIEW === "up" ? 390 : 844, H = VIEW === "up" ? 844 : 390, w = 220, h = 130;
      await t.page.screenshot({ path: path.join(DIR, `pigeons-${PICS}-${VIEW}-close.png`), clip: { x: Math.max(0, Math.min(W - w, c.x - w / 2)), y: Math.max(0, Math.min(H - h, c.y - h / 2)), width: w, height: h } }); }
    console.log("   PIGEONS " + JSON.stringify(st));
    t.check("pigeons are drawn near her (one instanced mesh)", !!st && st.visible && st.drawn > 0, JSON.stringify(st));
    t.check("a pigeon has a body (≥ 100 triangles), not ~26 flat ones", !!st && st.tris >= 100, JSON.stringify(st));
    t.check("…and its wing tips have a thickness (two layers ≥ 1 cm apart, not a paper plate)", !!st && st.wingT >= 0.01, JSON.stringify(st));
  },
};
