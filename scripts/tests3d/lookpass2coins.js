// 🪙 LOOKPASS2 ITEM 6 (ci/lookpass2-coins, 2026-12-16) — NO COIN AS BIG AS THE CAR IN FRONT OF THE LENS.
// A coin trail running between the chase camera and her car drew a coin over her, as big as the car. core/coin.js: a coin a
// few metres from the lens dissolves (COIN_NEAR); one near the car is whole — readable and collectable as before.
//   • a coin 3.5 m behind her car (so ~4 m from the lens, right over her in the picture): hardly any gold drawn there
//   • a coin 12 m ahead of her car: drawn whole (gold)
//   LP2K_VIEW=up|side  LP2K_PICS=before|after → 3d/docs/qa/lookpass2-raw/coins-<tag>-<view>-<spot>.png
const fs = require("fs"), path = require("path");
const VIEW = process.env.LP2K_VIEW || "side";
const PICS = process.env.LP2K_PICS || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");

module.exports = {
  name: "lookpass2coins",
  viewport: VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    // (a day as a player starts it: ▶ PLAY at home, into her car, out onto the highway)
    await t.frames(30);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) return;
    if (await g(`__lulu3d.state`) === "footRun") { await g(`ctx.foot.debug.getIn()`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in her car", 30000); }
    await g(`ctx.town.leave("highway")`);
    if (!await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "on the highway", 30000)) return;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    const shot = async name => { if (!PICS) return; fs.mkdirSync(DIR, { recursive: true }); await t.page.screenshot({ path: path.join(DIR, `coins-${PICS}-${VIEW}-${name}.png`) }); };
    // a coin on the road ahead (the first untaken one 60 m+ on)
    await g(`(ctx.world.prebuild(ctx.car.s + 200), true)`);
    await t.frames(30);
    const coin = await g(`(() => { const s0 = ctx.car.s; let best = null; for (const ch of ctx.world.chunks.values()) for (const c of ch.coins || []) { if (c.taken || c.s < s0 + 60) continue; if (!best || c.s < best.s) best = c; } return best && { x: best.x, z: best.z, s: best.s }; })()`);
    if (!t.check("a coin on the road ahead to look at", !!coin)) return;
    // how much of a small box round the coin's centre on screen is coin gold (the canvas: no HUD)
    const gold = () => t.L(`new Promise(res => requestAnimationFrame(() => { const L = __lulu3d, c = L.ctx, cam = c.camera; if (L.realFrame) L.realFrame();
      const V3 = cam.position.constructor, v = new V3(${coin.x}, 1.05, ${coin.z}).project(cam), cv = document.querySelector("canvas");
      const px = (v.x + 1) / 2 * cv.width, py = (1 - v.y) / 2 * cv.height, R = Math.max(4, Math.round(cv.height * 0.02)), g2 = document.createElement("canvas"); g2.width = g2.height = 2 * R;
      const x = g2.getContext("2d"); x.drawImage(cv, px - R, py - R, 2 * R, 2 * R, 0, 0, 2 * R, 2 * R); const d = x.getImageData(0, 0, 2 * R, 2 * R).data; let n = 0, k = 0;
      for (let i = 0; i < d.length; i += 4) { n++; if (d[i] > 170 && d[i + 1] > 110 && d[i + 2] < 90 && d[i] - d[i + 2] > 110) k++; }
      const cc = (() => { for (const ch of c.world.chunks.values()) for (const q of ch.coins || []) if (Math.abs(q.x - ${coin.x}) < 0.01 && Math.abs(q.z - ${coin.z}) < 0.01) return q; return null; })();
      res({ taken: cc ? !!cc.taken : 'gone', carVis: c.car.obj.visible, gold: +(k / n).toFixed(2), lens: +Math.hypot(${coin.x} - cam.position.x, 1.05 - cam.position.y, ${coin.z} - cam.position.z).toFixed(1), onScreen: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 }); }))`);
    // park her car `ahead` m past the coin along the road (negative: the coin is ahead of her), the lens snapped behind
    const park = async (ahead, lat = 0) => {
      await g(`(() => { const p = ctx.world.road.point(${coin.s} + ${ahead}, 0, {}), q = ctx.world.road.point(${coin.s}, 0, {}); const fx = Math.sin(q.h), fz = Math.cos(q.h);
        ctx.car.place(${coin.x} + fx * ${ahead} - fz * ${lat}, ${coin.z} + fz * ${ahead} + fx * ${lat}, q.h); ctx.car.s = ${coin.s} + ${ahead}; ctx.car.vx = ctx.car.vz = 0; ctx.car.speed = 0; ctx.cam.snap();
        for (const c of ctx.traffic.cars) if (Math.abs(c.s - ctx.car.s) < 120) c.s += 600; return true; })()`);
      await t.frames(20);
    };
    const out = {};
    // (a coin SPINS — face-on it fills its spot, edge-on it's a sliver — so a single sample read whatever turn the coin was at
    //  that frame, which moves with anything that changes how long the start of a day takes: face-on fooled "mostly gone",
    //  edge-on fooled "drawn whole". Both are read at the coin's WIDEST over a full half-turn: ~1.65 s, 50 frames.)
    const widest = async () => { let best = null; for (let k = 0; k < 14; k++) { const s = await gold(); if (!best || s.gold > best.gold) best = s; await t.frames(4); } return best; };
    // (ahead first, one lane over so her car doesn't hide it)
    await park(-12, 3.5); out.ahead = await widest(); await shot("ahead");
    await park(3.5); out.lens = await widest(); await shot("over-her");
    console.log("   COINS " + JSON.stringify(out));
    // (face-on, the dissolved coin's dither leaves ~0.2 of its spot gold; a whole coin face-on fills it — 0.7+)
    t.check("a coin ~4 m from the lens, right over her car: mostly gone (≤ 30% of its spot gold at its widest; a whole coin 70%+)", out.lens.onScreen && out.lens.gold <= 0.3, JSON.stringify(out.lens));
    t.check("a coin 12 m ahead of her car: drawn whole (≥ 50% of its spot gold at its widest — 70% as before)", out.ahead.gold >= 0.5, JSON.stringify(out.ahead));
  },
};
