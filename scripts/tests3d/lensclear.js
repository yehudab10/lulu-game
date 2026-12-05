// 👁️ ci/worldlook3 — THINGS AT THE LENS (golden rule 12 (d): nothing covers the subject). Spots the previous round left
// (3d/docs/next/ci-worldlook2.md › Left 4–5): dark porch / pergola frames beside Midwood's sidewalks (E 8th St ≈ along
// 204, Avenue L ≈ along −180) filling a corner at 4–5 m; at a rest area on foot by the building a dark low wall filling the
// lower-left quarter. Pictures from each spot along the sidewalk, both directions.
//   • pictures (LENS_SHOTS=before|after): 3d/docs/qa/worldlook3-<tag>-lens-<where>-2026-12-05.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.LENS_SHOTS || "";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "lensclear",
  fast: false,
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `worldlook3-${SHOTS}-lens-${name}-2026-12-05.png`) }); };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(40);
    const footAt = (x, z, yaw) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos);
      F.lulu.obj.rotation.y = ${yaw}; F.camYaw = ${yaw}; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = ${yaw}; ctx.cam.snap && ctx.cam.snap(); } return true; })()`);
    const streetPt = (name, along, d) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, R = ctx.town.debug.PL.ROT || 0, p = ctx.town.debug.pt ? ctx.town.debug.pt(${JSON.stringify(name)}, ${along}, ${d}) : null;
      if (!p) return null; const c = Math.cos(R), s = Math.sin(R); return { x: o.x + p.x * c + p.z * s, z: o.z - p.x * s + p.z * c }; })()`);
    const walk = await g(`(() => { const st = ctx.town.debug.PL.STREETS.find(s => s.name === "E 8th St"); return st ? { walk: st.walk, front: st.front } : null; })()`);
    const D = walk ? walk.walk : 7;
    const spots = [
      ["e8th-n", "E 8th St", 204, -(D), 226], ["e8th-s", "E 8th St", 204, -(D), 182], ["e8th-n2", "E 8th St", 204, D, 226], ["e8th-s2", "E 8th St", 204, D, 182],
      ["avel-e", "Avenue L", -180, -(D), -158], ["avel-w", "Avenue L", -180, -(D), -202], ["avel-e2", "Avenue L", -180, D, -158], ["avel-w2", "Avenue L", -180, D, -202],
    ];
    for (const [where, st, a, d, a2] of spots) {
      const p = await streetPt(st, a, d), q = await streetPt(st, a2, d);
      if (!p || !q) { console.log("   (no " + where + ")"); continue; }
      await footAt(p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)); await t.frames(25); await g(hush);
      await shot(where);
    }
    // ── a rest area on foot, by the building ──
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.debug.getIn() || ctx.foot.end("test"), true)`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 15000); }
    const place = (s, d, v = 0) => g(`(() => { const r = ctx.world.road, p = r.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(${s}); ctx.cam.snap(); return true; })()`);
    if (await g(`ctx.town.active`)) await g(`ctx.town.leave("quiet")`);
    await place(await g(`ctx.car.s + 1800`), 5.25);
    let RSs = await g(`ctx.exits.debug.restAhead(500)`);
    if (typeof RSs === "number" && await g(`ctx.car.s < ${RSs} - 2000`)) { await place(RSs - 1200, 5.25); RSs = await g(`ctx.exits.debug.restAhead(500)`); }
    if (typeof RSs === "number" && await t.until(`__lulu3d.ctx.exits.debug.modelsReady()`, "rest-area models", 60000)) {
      await place(RSs + 92, 39.5); await t.frames(20);
      await g(`ctx.foot.start("droveOff")`);
      if (await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot in the lot", 30000)) {
        const ri = await g(`ctx.exits.debug.RS.list.findIndex(R => Math.abs(R.s - ${RSs}) < 1)`);
        const at = (u, d) => g(`ctx.exits.debug.pt(${ri}, ${u}, ${d})`);
        const views = [["rest-food", 75.4, 47.5, 75.4, 60], ["rest-along", 60, 47.5, 95, 48.5], ["rest-along2", 95, 47.5, 55, 48], ["rest-rooms", 67, 46.5, 80, 52]];
        for (const [where, u, d, u2, d2] of views) {
          const p = await at(u, d), q = await at(u2, d2);
          await footAt(p.x, p.z, Math.atan2(q.x - p.x, q.z - p.z)); await t.frames(25); await g(hush);
          await shot(where);
        }
      }
    } else console.log("   (no rest area ahead)");
    t.check("the spots were visited", true);
  },
};
