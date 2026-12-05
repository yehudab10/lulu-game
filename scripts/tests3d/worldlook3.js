// 🌍 ci/worldlook3 — THE WORLD, JUDGED HARSHLY, round 3 (the coordinator 2026-12-05, golden rule 12).
//   1. HERO kerb cars (features/town/nearcars.js › HERO, carshape.js › nearSoup(s, true)): the ≤ 6 nearest parked cars
//      within 12 m of the camera are drawn in the finer build — 16-sided wheels with a rounded tyre, a drawn hubcap, the
//      8-point body ring — in ONE extra instanced draw; the rest stay the near build.
//   • pictures (WL3_SHOTS=before|after, WL3_TIER=medium|low): 3d/docs/qa/worldlook3-<tag>-<what>-2026-12-05.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.WL3_SHOTS || "";
const TIER = process.env.WL3_TIER || "medium";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "worldlook3",
  fast: false,
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `worldlook3-${SHOTS}-${name}-2026-12-05.png`) }); };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    const info = () => t.L(`(() => { const r = __lulu3d.renderer; const o = r.info.autoReset; r.info.autoReset = false; r.info.reset();
      return new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => { const i = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = o; res(i); }))); })()`);

    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(60);
    t.check("the graphics level the test asked for", await g(`ctx.gfx.tier`) === TIER, await g(`ctx.gfx.tier`));

    const footAt = (x, z, yaw) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos);
      F.lulu.obj.rotation.y = ${yaw}; F.camYaw = ${yaw}; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = ${yaw}; ctx.cam.snap && ctx.cam.snap(); } return true; })()`);
    const streetPt = (name, along, d) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, R = ctx.town.debug.PL.ROT || 0, p = ctx.town.debug.pt ? ctx.town.debug.pt(${JSON.stringify(name)}, ${along}, ${d}) : null;
      if (!p) return null; const c = Math.cos(R), s = Math.sin(R); return { x: o.x + p.x * c + p.z * s, z: o.z - p.x * s + p.z * c }; })()`);
    const look = async (name, a, d, a2, d2) => { const p = await streetPt(name, a, d), q = await streetPt(name, a2, d2); return p && q ? { x: p.x, z: p.z, yaw: Math.atan2(q.x - p.x, q.z - p.z) } : null; };
    const near = () => g(`(() => { const N = ctx.town.debug.S.T.nearCars; if (!N) return null; return { near: N.mesh.count, hero: N.hero ? N.hero.count : -1,
      heroTris: N.hero ? N.hero.geometry.attributes.position.count / 3 : 0, nearTris: N.mesh.geometry.attributes.position.count / 3 }; })()`);

    // Lulu on the sidewalk right beside the kerb cars (E 34th St: the facades' black car; Avenue M's kerb)
    const views = [
      { where: "cars-homestreet", foot: await look("E 34th St", 150, -9.5, 190, -13) },
      { where: "cars-avem", foot: await look("Avenue M", 60, 9.5, 90, 12) },
      { where: "cars-side", foot: await look("E 34th St", 150, -6.4, 150, -1) },
    ];
    const hours = SHOTS ? ["noon", "night"] : ["noon"];
    const out = {};
    for (const v of views) {
      if (!v.foot) { console.log("   (no view " + v.where + ")"); continue; }
      await footAt(v.foot.x, v.foot.z, v.foot.yaw); await t.frames(30); await g(hush);
      for (const h of hours) {
        await g(`(ctx.atmos.debug.time("${h}"), true)`);
        await footAt(v.foot.x, v.foot.z, v.foot.yaw);
        await t.frames(25);
        if (h === "noon") out[v.where] = { ...(await info()), ...(await near()) };
        await shot(`${v.where}${TIER === "low" ? "-low" : ""}-${h}`);
      }
    }
    console.log("   views: " + JSON.stringify(out));
    if (SHOTS === "before") return;
    const hs = out["cars-homestreet"] || {};
    if (TIER === "low") {
      t.check("LOW: no hero build (LOW's own budget)", !hs.hero || hs.hero <= 0, JSON.stringify(hs));
      return;
    }
    const heroes = Object.values(out).map(o => o.hero);
    t.check("MEDIUM: the nearest kerb cars are drawn in the HERO build (≤ 6 a view, some in a view beside the kerb)", Math.max(...heroes) >= 1 && Math.max(...heroes) <= 6, JSON.stringify(heroes));
    t.check("the hero build is ≤ 1300 triangles a car, the near build ≤ 720", hs.heroTris <= 1300 && hs.nearTris <= 720, JSON.stringify(hs));
  },
};
