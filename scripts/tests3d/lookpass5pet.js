// 🐕 LOOKPASS5 pet guard (ci/lookpass5-petguard) — HER DOG STOPS WITH HER. On foot with her dog (features/pets, the heel
// style), she walks — then runs — a couple of seconds and stops: the dog doesn't carry on away from her; it comes back to
// her side (a step ahead of her, facing her, where the camera behind her sees it) and sits within ~2 s, never farther than
// 3 m from her after she stopped. (lookpass5's survey suspected it walked off; measured on main 2026-12-16 it doesn't —
// 1.2–1.3 s to sit, ≤ 1.5 m away. This keeps it that way.)
module.exports = {
  name: "lookpass5pet",
  query: "&enable=foot,pets&pets=1",
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    await g(`(ctx.law.hold(9999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    if (!await g(`ctx.foot.active`)) await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    const a = await g(`(() => { ctx.pets.debug.reset(); ctx.pets.debug.setDay("2026-12-14"); const a = ctx.pets.adopt("dog", { look: "fluffy", free: true }); return { ok: a.ok, why: a.why }; })()`);
    t.check("she has a dog with her", a.ok, JSON.stringify(a));
    await g(`(() => { const F = ctx.foot.debug.F, r = ctx.world.road, p = r.point(F.s + 25, 0, {}); F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.parked = []; F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = p.h; F.camFree = true; if (ctx.cam.free) ctx.cam.free.yaw = p.h; window.__ph = p.h; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    await t.L(`import("./js/core/ctx.js").then(m => { m.hook("prerender", () => { if (window.__ph != null && m.ctx.cam.free) m.ctx.cam.free.yaw = window.__ph; }, 999); window.__pr = { on: false, s: [] }; m.hook("prerender", () => { const R = window.__pr; if (!R.on) return; const W = m.ctx.pets.world && m.ctx.pets.world.W, c = W && W.comp, F = m.ctx.foot.debug.F; if (!c) return;
      R.s.push({ d: Math.hypot(c.x - F.pos.x, c.z - F.pos.z), state: c.state, fx: Math.sin(F.lulu.obj.rotation.y), fz: Math.cos(F.lulu.obj.rotation.y), dx: c.x - F.pos.x, dz: c.z - F.pos.z }); }); })`);
    await t.frames(60);
    t.check("the dog is out with her", await g(`!!(ctx.pets.world && ctx.pets.world.W.comp)`));
    for (const [label, run] of [["a walk", false], ["a run", true]]) {
      if (run) await t.hold(7, 1);
      await t.stick(0, run ? -1 : -0.6); await t.frames(75);
      await t.L(`(window.__pr.s = [], window.__pr.on = true)`);
      await t.stick(0, 0); await t.hold(7, 0);
      await t.frames(90);
      const s = await t.L(`(window.__pr.on = false, window.__pr.s.slice())`);
      const maxD = Math.max(...s.map(x => x.d)), sitAt = s.findIndex(x => x.state === "sit"), end = s[s.length - 1];
      const ahead = end ? end.dx * end.fx + end.dz * end.fz : 0;
      console.log("   · pet", label, JSON.stringify({ maxD: +maxD.toFixed(2), endD: +end.d.toFixed(2), sitAtS: sitAt < 0 ? null : +(sitAt / 30).toFixed(2), endState: end.state, aheadOfHer: +ahead.toFixed(2) }));
      t.check(`stopping from ${label}, the dog stays near her (never > 3 m: ${maxD.toFixed(2)} m)`, maxD <= 3);
      t.check(`…and sits by her within 2 s (${sitAt < 0 ? "never" : (sitAt / 30).toFixed(2) + " s"})`, sitAt >= 0 && sitAt <= 60);
      t.check(`…a step ahead of her, where the camera sees it (${ahead.toFixed(2)} m ahead, ${end.d.toFixed(2)} m away)`, ahead > 0.2 && end.d < 2.2);
      await t.frames(30);
    }
  },
};
