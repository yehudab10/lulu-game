// 📈 The animated Lulu + her improved car must stay cheap on phones (the owner: "new and improved animations and graphics
// must still be optimized to work well on devices"). On MEDIUM (what phones get), on foot, one session, the SAME crowd —
// 30 Lulus walking around her + 12 copies of her car driving past — built twice: as TODAY's (?look=0's stiff Lulu +
// lulu_car) and as NEW (the skinned Lulu within its budget + the lite / far car copies), measured A / B / A / B.
// Ceilings vs today's: draw calls ≤ +5 %, triangles ≤ +25 %, and the frame (software WebGL: noisy, hence the median of
// interleaved samples and a +25 % line; the measured cost is in 3d/docs/looktest/perf/lulu-medium-far.json).
module.exports = {
  name: "luluperf",
  query: "&enable=atmos,foot",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { best: 1000, settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "medium"; __lulu3d.ctx.applySettings(); return true; })`);
    t.check("MEDIUM", (await g(`L3.gfx.tier`)) === "medium", await g(`L3.gfx.tier`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "drives")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.lulu`, "on foot", 30000)) return;
    await t.frames(40);
    await t.L(`(async () => {
      const P = await import("./js/core/people.js"), M = await import("./js/models.js"), C = await import("./js/core/ctx.js");
      const LU = await import("./js/features/lulu/index.js"), CAR = await import("./js/features/lulu/car.js");
      await M.ensureModels(["luluRig", "luluCarLite", "luluCarFar", "luluPerson"]);
      const c = __lulu3d.ctx, R = __lulu3d.renderer, F = c.foot.debug.F;
      const W = window.__lp = { people: [], cars: [], on: false, n: 0, calls: 0, tris: 0, frames: [], last: 0 };
      // (only the game's own scene render: the minimap / portraits render too)
      const o = R.render; R.render = function (sc, cam) { const x = o.apply(this, arguments); if (W.on && sc === c.scene) { W.calls += R.info.render.calls; W.tris += R.info.render.triangles; } return x; };
      C.hook("prerender", () => { if (!W.on) return; const now = performance.now(); if (W.last) W.frames.push(now - W.last); W.last = now; W.n++; });
      W.build = (isNew) => {
        LU.setLuluLive(isNew); CAR.CARS.live = isNew;
        const me = F.lulu.obj, h = me.rotation.y, fx = Math.sin(h), fz = Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h);
        for (let i = 0; i < 30; i++) {
          const p = P.spawnPerson("luluPerson", { outfit: false }), lane = (i % 6) - 2.5, row = Math.floor(i / 6);
          p.base = { x: me.position.x + rx * lane * 1.6 + fx * (8 + row * 7), z: me.position.z + rz * lane * 1.6 + fz * (8 + row * 7) };
          p.dir = i % 2 ? 1 : -1; p.sp = i % 3 === 0 ? 6.5 : 2.6; p.k = (i * 7.3) % 20; c.scene.add(p.obj); W.people.push(p);
        }
        for (let i = 0; i < 12; i++) {
          const q = M.cloneWithColors(M.models.lulu, { Body: ["#E91E63", "#2196F3", "#8BC34A", "#FFC107"][i % 4] });
          q.userData.lane = (i % 2 ? 1 : -1) * (5 + (i % 3) * 3.2); q.userData.k = i * 9; c.scene.add(q); W.cars.push(q);
        }
        W.frame = { h, fx, fz, rx, rz, x: me.position.x, z: me.position.z };
      };
      W.clear = () => { for (const p of W.people) c.scene.remove(p.obj); for (const q of W.cars) c.scene.remove(q); W.people = []; W.cars = []; };
      C.hook("tick", dt => {
        const Fr = W.frame; if (!Fr) return;
        for (const p of W.people) { p.k += dt * p.sp * p.dir; const a = ((p.k % 40) + 40) % 40; p.obj.position.set(p.base.x + Fr.fx * a, 0.05, p.base.z + Fr.fz * a); p.obj.rotation.y = Fr.h + (p.dir > 0 ? 0 : Math.PI); p.update(dt, { walk: p.sp }); }
        for (const q of W.cars) { q.userData.k += dt * 9; const a = (q.userData.k % 90) - 20; q.position.set(Fr.x + Fr.rx * q.userData.lane + Fr.fx * a, 0, Fr.z + Fr.rz * q.userData.lane + Fr.fz * a); q.rotation.y = Fr.h; }
      });
      return true;
    })()`);
    const sample = async (isNew) => {
      await t.L(`(__lp.build(${isNew}), true)`);
      await t.frames(30);
      await t.L(`Object.assign(__lp, { on: true, n: 0, calls: 0, tris: 0, frames: [], last: 0 })`);
      await t.frames(60);
      const r = await t.L(`(() => { const W = __lp; W.on = false; const f = W.frames.slice().sort((a, b) => a - b); return { n: W.n, calls: Math.round(W.calls / Math.max(1, W.n)), tris: Math.round(W.tris / Math.max(1, W.n)), ms: +(f[Math.floor(f.length / 2)] || 0).toFixed(1), skinned: W.people.filter(p => p.look).length }; })()`);
      await t.L(`(__lp.clear(), true)`);
      await t.frames(10);
      return r;
    };
    const A1 = await sample(false), B1 = await sample(true), A2 = await sample(false), B2 = await sample(true);
    const A = { calls: (A1.calls + A2.calls) / 2, tris: (A1.tris + A2.tris) / 2, ms: (A1.ms + A2.ms) / 2 };
    const B = { calls: (B1.calls + B2.calls) / 2, tris: (B1.tris + B2.tris) / 2, ms: (B1.ms + B2.ms) / 2 };
    const info = JSON.stringify({ today: [A1, A2], new: [B1, B2] });
    console.log("   PERF luluperf MEDIUM crowd", info);
    t.check("the NEW crowd is the skinned one (within MEDIUM's budget), TODAY's isn't", B1.skinned >= 5 && A1.skinned === 0, info);
    t.check(`draw calls ≤ today's +5 % (${A.calls} → ${B.calls})`, B.calls <= A.calls * 1.05 + 5, info);
    t.check(`triangles ≤ today's +25 % (${Math.round(A.tris)} → ${Math.round(B.tris)})`, B.tris <= A.tris * 1.25, info);
    t.check(`the frame (median, interleaved) ≤ today's +25 % (${A.ms} → ${B.ms} ms)`, B.ms <= A.ms * 1.25, info);
    await t.L(`import("./js/features/lulu/index.js").then(m => import("./js/features/lulu/car.js").then(c => { m.setLuluLive(true); c.CARS.live = true; return true; }))`);
  },
};
