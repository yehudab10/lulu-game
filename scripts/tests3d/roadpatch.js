// 💧 ci/worldlook3 — the road puddle reads as water, not a flat blue disc (features/roadevents/construction.js ›
// pudMats): an irregular rim, the road through its shallow edge, the sky toward its far side, a wet lip, ripples, a glint.
// Cosmetic only — the spawn, place, size and the splash are as before.
//   • pictures (RP_SHOTS=before|after): 3d/docs/qa/worldlook3-<tag>-roadpatch-{car,foot}-2026-12-05.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.RP_SHOTS || "";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "roadpatch", fast: false, viewport: { width: 844, height: 390 }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true, query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `worldlook3-${SHOTS}-roadpatch-${name}-2026-12-05.png`) }); };
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(ctx.foot.debug.getIn() || ctx.foot.end("test"), true)`);
    await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 15000);
    await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); const s = 6200, p = ctx.world.road.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75;
      ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.law.hold(999); ctx.G.invT = 999; ctx.traffic.clear(); ctx.traffic.config.enabled = false; L3.state !== "playing" && L3.setState("playing"); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await t.frames(20);
    const ok = await t.L(`import("./js/features/roadevents/construction.js").then(async m => { const c = __lulu3d.ctx.car; await m.spawnPuddle({ s: c.s + 11, d: 2.2 }); await m.spawnPuddle({ s: c.s + 24, d: -1.6 }); return true; })`);
    t.check("two puddles spawned ahead", ok === true);
    await t.frames(20);
    const m = await t.L(`(() => { let n = 0, sh = ""; __lulu3d.ctx.scene.traverse(o => { if (o.isMesh && o.material && o.material.name === "WaterPuddle") { n++; sh = o.material.type; } }); return { n, sh }; })()`);
    console.log("   puddles " + JSON.stringify(m));
    await shot("car");
    if (SHOTS !== "before") t.check("the puddle is the water shader (not a flat disc)", m.n >= 2 && m.sh === "ShaderMaterial", JSON.stringify(m));
    await g(`ctx.foot.start("parked", { noIntro: true })`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 15000);
    await g(`(() => { const F = ctx.foot.debug.F, s = ctx.car.s + 4, p = ctx.world.road.point(s, 4.5, {}); F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.camYaw = p.h + 0.5; if (ctx.cam.free) ctx.cam.free.yaw = p.h + 0.5; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await t.frames(30);
    await shot("foot");
  },
};
