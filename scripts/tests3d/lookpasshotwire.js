// 🚗 LOOKPASS › A KERBSIDE CAR'S ✋ BY ITS BODY (ci/lookpass item 5, 2026-12-15): walking down the sidewalk past Midwood's
// shops, in front of a shop door the ✋ is the shop, not HOTWIRE CAR from a car parked at the kerb; walking up to a car and facing
// it still offers HOTWIRE / BORROW. LOOKHW_TAG=before|after → 3d/docs/qa/lookpass-raw/hw-<tag>-<nn>-<what>-<view>.png
const fs = require("fs");
const path = require("path");
const TAG = process.env.LOOKHW_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass-raw");

module.exports = {
  name: "lookpasshotwire",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: TAG ? 2 : 1,
  query: "&enable=all&randomCalls=0",
  hasTouch: true,
  save3d: { settings: { quality: "medium" } },
  async run(t) {
    const g = t.game, log = (...a) => console.log("   ·", ...a);
    if (TAG) fs.mkdirSync(DIR, { recursive: true });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.frames(30);
    await t.click(/PLAY/);
    await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000);
    if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.onegame.home(), true)`); await t.until(`__lulu3d.state === "footRun"`, "home on foot", 60000); }
    await g(`(ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`).catch(() => {});
    await t.frames(60);
    const prompt = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.kind + ":" + String(pr.label).replace(/<[^>]+>/g, "").slice(0, 40) + (pr.kind === "borrow" ? " [" + pr.ent.vtype + " " + pr.ent.key + " d" + (pr.d != null ? pr.d.toFixed(1) : "?") + "]" : "") : "nothing"; })()`);
    let n = 0;
    const shot = async (what, view) => { n++; if (TAG) { await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); await t.page.screenshot({ path: path.join(DIR, `hw-${TAG}-${String(n).padStart(2, "0")}-${what}-${view}.png`) }); } };
    for (const [w, h] of [[390, 844], [844, 390]]) {
      const view = w < h ? "up" : "side";
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(10);
      // (a) the sidewalk past the shops: the middle of the walk, a few steps along from each door
      let borrowOnWalk = 0, walks = 0, between = 0;
      for (const sp of ["makolet", "clothes", "bank", "bakery"]) {
        for (const along of [-6, -3, -1.5, 0, 1.5, 3, 6]) {
          const ok = await g(`(() => { const F = ctx.foot.debug.F, a = ctx.town.spot(${JSON.stringify(sp)}); if (!a || a.nx == null) return false;
            const ux = -a.nz, uz = a.nx; F.pos.set(a.x + a.nx * 2.0 + ux * ${along}, 0.05, a.z + a.nz * 2.0 + uz * ${along}); F.vel.set(0, 0, 0);
            const hh = Math.atan2(ux, uz); F.h = F.camYaw = hh; F.lulu.obj.rotation.y = hh; F.camFree = true; F.phase = "walk"; ctx.cam.free.reset(hh); ctx.cam.snap(); return true; })()`);
          if (!ok) continue;
          await t.frames(8);
          const pr = await prompt(); if (Math.abs(along) <= 1.5) walks++;
          // (in front of the door — the shop's ✋ in reach — the shop must win; further along, between two shops with no door
          //  in reach, a car beside her door may be offered: logged, not checked)
          const atDoor = Math.abs(along) <= 1.5;
          if (/^borrow/.test(pr)) { if (atDoor) borrowOnWalk++; else between++; }
          if (along === -3) { await t.frames(20); await shot(`walk-${sp}`, view); log(view, "walking past", sp, along, "→", pr); }
        }
      }
      log(view, `HOTWIRE / BORROW in front of a shop door: ${borrowOnWalk} of ${walks} spots · between shops: ${between} of ${4 * 4}`);
      if (!TAG) t.check(`${view}: walking past a shop door, the shop wins over a parked car's HOTWIRE (${borrowOnWalk} of ${walks})`, borrowOnWalk === 0);
      // (b) walk up to a parked car beside her and face it: HOTWIRE / BORROW
      // (not one standing at a Q station's stairs: while a train is in, that spot is RIDE THE Q's, like a shop's door is the shop's)
      const car = await g(`(() => { const F = ctx.foot.debug.F, a = ctx.town.spot("makolet"), Q = ctx.useit && ctx.useit.debug && ctx.useit.debug.station, doors = Q ? Q.ST.list.map(s => s.door) : []; let best = null, bd = 1e9; for (const pc of F.parked) { if (pc.busted || doors.some(q => Math.hypot(pc.x - q.x, pc.z - q.z) < 3 + 3.6)) continue; const d = Math.hypot(pc.x - a.x, pc.z - a.z); if (d < bd) { bd = d; best = pc; } } return best ? { x: best.x, z: best.z, h: best.h } : null; })()`);
      t.check(`${view}: a parked car near the makolet`, !!car);
      if (car) {
        let got = 0;
        // from the kerb side, the front, the back: 0.9 m off the body, facing it
        for (const [lon, lat] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          await g(`(() => { const F = ctx.foot.debug.F, c = ${JSON.stringify(car)}, fx = Math.sin(c.h), fz = Math.cos(c.h); const L = ${lon} * (2.2 + 0.9), W = ${lat} * (0.9 + 0.9);
            const x = c.x + fx * L - fz * W, z = c.z + fz * L + fx * W; F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); const hh = Math.atan2(c.x - x, c.z - z); F.h = F.camYaw = hh; F.lulu.obj.rotation.y = hh; F.camFree = true; ctx.cam.free.reset(hh); ctx.cam.snap(); return true; })()`);
          await t.frames(8);
          const pr = await prompt();
          if (/^borrow/.test(pr)) got++;
          log(view, "facing the parked car", lon, lat, "→", pr);
          if (lon === 0 && lat === 1) { await t.frames(20); await shot("at-the-car", view); }
        }
        t.check(`${view}: walking up to a parked car and facing it offers HOTWIRE / BORROW (${got} of 4 sides)`, got === 4);
      }
    }
  },
};
