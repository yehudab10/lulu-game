// 🚗 LOOKPASS2 ITEM 4 (ci/lookpass2-traffic, 2026-12-16) — THE HIGHWAY HAS TRAFFIC AFTER A DAY THAT STARTS AT HOME.
// Since ci/hometown the day starts on foot in Midwood, whose streets are numbered ~500 000 m off the highway's metres; the
// spawner's difficulty was measured from there, came out hugely negative on the highway and no random car was ever
// added (0–2 cars on the road, only features' own). core/driving.js now counts from where she JOINED the highway.
//   • ▶ PLAY → her car at home → out onto the highway → 20 s at speed: the core spawner adds its random cars, and the
//     road has at least 4 of them in range (the plan: 5 our way + 3 oncoming, + up to 4 each with the distance)
//   • the difficulty never goes below 0 / above 1 (G.trafS0 sits on the highway, not on Midwood's street metres)
//   LP2T_PICS=before|after → 3d/docs/qa/lookpass2-raw/traffic-<tag>-<up|side>-<n>.png: 4 frames over ~1 km after Midwood
//   (LP2T_VIEW=up|side). Off LP2T_PICS the pictures are skipped.
const fs = require("fs"), path = require("path");
const PICS = process.env.LP2T_PICS || "";
const VIEW = process.env.LP2T_VIEW || "side";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");

module.exports = {
  name: "lookpass2traffic",
  viewport: VIEW === "up" ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.frames(30);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) return;
    t.check("the day starts at home in Midwood", await g(`ctx.town.active && ctx.town.id === "midwood"`));
    if (await g(`__lulu3d.state`) === "footRun") {
      await g(`ctx.foot.debug.getIn()`);
      await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in her car", 30000);
    }
    await g(`(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.G.invT = 999, true)`);
    await g(`ctx.town.leave("highway")`);
    if (!await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "on the highway", 30000)) return;
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(() => { const T = ctx.traffic; window.__lp2add = 0; const a0 = T.add.bind(T); T.add = (k, s, d, dir, v, o) => { if (o && o.data && o.data.spawned) window.__lp2add++; return a0(k, s, d, dir, v, o); }; return true; })()`);
    await g(`(ctx.roadevents.autopilot = { d: 1.75, speed: 28 }, true)`);
    const s0 = await g(`ctx.car.s`);
    let n = 0, most = 0;
    const draws = [];
    const info = () => t.L(`(() => { const r = __lulu3d.renderer; const o = r.info.autoReset; r.info.autoReset = false; r.info.reset(); if (__lulu3d.realFrame) __lulu3d.realFrame(); const i = r.info.render.calls; r.info.autoReset = o; return i; })()`).catch(() => 0);
    const count = () => g(`(() => { const s = ctx.car.s; return ctx.traffic.cars.filter(c => !c.hit && c.obj && c.obj.visible && c.s > s - 160 && c.s < s + 900).length; })()`);
    const close = () => g(`(() => { const s = ctx.car.s; return ctx.traffic.cars.filter(c => !c.hit && c.obj && c.obj.visible && c.s > s - 20 && c.s < s + 150).length; })()`);
    for (let i = 0; i < 7; i++) {
      await t.frames(i === 0 ? 150 : 270);
      most = Math.max(most, await count());
      draws.push(await info());
      if (PICS) {
        fs.mkdirSync(DIR, { recursive: true });
        await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
        await t.page.screenshot({ path: path.join(DIR, `traffic-${PICS}-${VIEW}-${++n}.png`) });
        console.log(`   📸 traffic-${PICS}-${VIEW}-${n}.png at +${Math.round((await g(`ctx.car.s`)) - s0)} m, ${await count()} cars in range, ${await close()} within 150 m`);
      }
    }
    const st = await g(`({ added: window.__lp2add, d: (() => { const G = ctx.G; return Math.min(1, Math.abs(ctx.car.s - G.trafS0) / 9000); })(), trafS0: Math.round(ctx.G.trafS0 || 0), s: Math.round(ctx.car.s), startS: Math.round(ctx.G.startS) })`);
    console.log("   " + JSON.stringify(Object.assign({ most, draws }, st)));
    t.check("the spawner adds its random cars on the highway after a day that started at home (≥ 6 in ~60 s)", st.added >= 6, JSON.stringify(st));
    t.check("…and the road has traffic: ≥ 4 cars in range at the busiest look", most >= 4, JSON.stringify({ most }));
    t.check("the traffic's distance counts from the highway, not Midwood's street metres (0 ≤ difficulty ≤ 1, anchor near her)",
      st.d >= 0 && st.d <= 1 && Math.abs(st.s - st.trafS0) < 9000, JSON.stringify(st));
    await g(`(ctx.roadevents.autopilot = null, true)`);
  },
};
