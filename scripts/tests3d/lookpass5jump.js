// 🦘 LOOKPASS5 #6 (ci/lookpass5-jump) — THE JUMP FLOWS. A jump on foot (the button held): her arms go up as she rises and
// open out as she comes down — a blend through the top, not a switch (main: the arms jumped ~50° in ONE frame at the
// top, the pose flipped on the sign of her vertical speed), and on landing her tucked legs ease back to standing over a
// few frames instead of straightening in one. Measured on the real bones, every game frame, from the press to a stand.
const MAX_ARM_DEG = 25, MAX_LEG_DEG = 22;     // (a full arm throw is ~145°: ≥ 6 frames)
module.exports = {
  name: "lookpass5jump",
  query: "&enable=foot",
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    await g(`(ctx.law.hold(9999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    if (!await g(`ctx.foot.active`)) await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    await g(`(() => { const F = ctx.foot.debug.F, r = ctx.world.road, p = r.point(F.s + 30, 0, {}); F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.parked = []; F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = p.h; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await t.frames(20);
    t.check("she's the skinned Lulu", await g(`!!ctx.foot.debug.F.lulu.bones`));
    // every frame: each watched bone's turn since the frame before (deg), and whether she's in the air
    await t.L(`import("./js/core/ctx.js").then(m => { const THREE = m.ctx.THREE; window.__jr = { on: false, s: [], last: null };
      m.hook("prerender", () => { const R = window.__jr; if (!R.on) return; const F = m.ctx.foot.debug.F, B = F.lulu.bones, o = {};
        for (const n of ["UpperArmR", "UpperArmL", "ThighL", "ThighR", "ShinL"]) o[n] = B[n].quaternion.clone();
        if (R.last) { const d = {}; for (const n in o) d[n] = +(2 * Math.acos(Math.min(1, Math.abs(o[n].dot(R.last[n])))) * 180 / Math.PI).toFixed(1); R.s.push({ air: !!F.air, vy: +(F.vy || 0).toFixed(1), d }); }
        R.last = o; }); })`);
    await t.L(`(window.__jr.on = true)`);
    await t.hold(1, 1); await t.frames(14); await t.hold(1, 0);
    await t.frames(40);
    const s = await t.L(`(window.__jr.on = false, window.__jr.s.slice())`);
    const airN = s.filter(x => x.air).length;
    const arm = Math.max(...s.map(x => Math.max(x.d.UpperArmR, x.d.UpperArmL)));
    const leg = Math.max(...s.map(x => Math.max(x.d.ThighL, x.d.ThighR, x.d.ShinL)));
    // (where the worst arm frame was: in the air / on landing)
    const wa = s.find(x => Math.max(x.d.UpperArmR, x.d.UpperArmL) === arm), wl = s.find(x => Math.max(x.d.ThighL, x.d.ThighR, x.d.ShinL) === leg);
    console.log("   · jump", JSON.stringify({ airFrames: airN, armMaxDeg: arm, at: wa, legMaxDeg: leg, legAt: wl }));
    t.check(`she jumped (${airN} frames in the air)`, airN >= 8);
    t.check(`her arms never jump more than ${MAX_ARM_DEG}° in a frame (${arm}°)`, arm <= MAX_ARM_DEG);
    t.check(`her legs never jump more than ${MAX_LEG_DEG}° in a frame — the landing eases (${leg}°)`, leg <= MAX_LEG_DEG);
  },
};
