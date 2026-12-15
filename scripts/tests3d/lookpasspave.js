// 🧱 LOOKPASS › SHOP FRONTS PAVED TO THE SIDEWALK (ci/lookpass item 4, 2026-12-15): Midwood's store rows (Avenue J, Kings Hwy,
// Avenue M) and Lakewood's shops stood on a band of lawn between the sidewalk and their doors. Pictures from a fixed camera
// at a few shop rows + the draw calls / triangles there (the paving rides in the sidewalk's merged mesh: no new draw call).
//   LOOKPAVE_TAG=before|after · LOOKPAVE_Q=low|medium|high → 3d/docs/qa/lookpass-raw/pave-<tag>-<q>-<nn>-<where>-<view>.png
const fs = require("fs");
const path = require("path");
const TAG = process.env.LOOKPAVE_TAG || "";
const Q = process.env.LOOKPAVE_Q || "medium";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass-raw");

module.exports = {
  name: "lookpasspave",
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: TAG ? 2 : 1,
  query: "&enable=all&randomCalls=0",
  hasTouch: true,
  save3d: { settings: { quality: Q } },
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
    // the paving quads in the sidewalks' mesh (counted by the build — a check that it's there and not a new mesh)
    // a camera pinned over the sidewalk, looking along the shop row at the doors
    await t.L(`import("./js/core/ctx.js").then(m => { if (window.__pinH) return; window.__pinH = 1; m.hook("prerender", (dt, cam) => { const Q = window.__pin; if (!Q) return; cam.position.set(Q.p[0], Q.p[1], Q.p[2]); cam.lookAt(Q.l[0], Q.l[1], Q.l[2]); cam.fov = 55; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }, 100); })`);
    const where = ["makolet", "clothes", "bakery", "realty", "kh"];
    let n = 0;
    for (const [w, h] of [[844, 390], [390, 844]]) {
      const view = w > h ? "side" : "up";
      await t.page.setViewportSize({ width: w, height: h });
      for (const sp of where) {
        const ok = await g(`(() => { const a = ctx.town.spot(${JSON.stringify(sp)}); if (!a || a.nx == null) return false; const ux = -a.nz, uz = a.nx, F = ctx.foot.debug.F;
          F.pos.set(a.x + a.nx * 9 - ux * 4, 0.05, a.z + a.nz * 9 - uz * 4); F.vel.set(0, 0, 0);
          window.__pin = { p: [a.x + a.nx * 9 - ux * 9, 3.6, a.z + a.nz * 9 - uz * 9], l: [a.x + ux * 6, 1.2, a.z + uz * 6] }; return true; })()`);
        if (!ok) { log("no spot", sp); continue; }
        await t.frames(30);
        n++;
        const info = await g(`(() => { const r = L3.renderer; return { calls: r.info.render.calls, tris: r.info.render.triangles }; })()`);
        log(view, sp, JSON.stringify(info));
        if (TAG) { await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); await t.page.screenshot({ path: path.join(DIR, `pave-${TAG}-${Q}-${String(n).padStart(2, "0")}-${sp}-${view}.png`) }); }
      }
    }
    await t.L(`(window.__pin = null, 0)`);
    t.check("lookpasspave: pictures + draw calls (a before / after harness)", true);
  },
};
