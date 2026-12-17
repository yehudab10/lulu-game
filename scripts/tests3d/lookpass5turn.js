// 🔄 LOOKPASS5 #2 (ci/lookpass5-turn) — HER TURNS DON'T SNAP. On foot, the stick pulled straight back (from a stand, and
// while walking): she turns round over ~0.2–0.3 s, never more than ~30° in one frame (main: 40–60° — a whip), and she
// keeps answering the stick AT ONCE (she's moving the new way within a few frames — the turn is the body's, not a lag
// on the controls). From a stand her feet step through the turn (#1's planted feet: a foot the body leaves behind is
// lifted and put down) — at least one foot leaves the ground.
module.exports = {
  name: "lookpass5turn",
  query: "&enable=foot",
  save2d: { totalCoins: 100, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "a run starts", 60000)) return;
    await g(`(ctx.law.hold(9999), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    if (!await g(`ctx.foot.active`)) { await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("droveOff"), true)`); }
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    // open ground: the shoulder of the road, facing along it; the stick's "up" held to that heading
    const place = () => g(`(() => { const F = ctx.foot.debug.F, r = ctx.world.road, p = r.point(F.s + 20, -2.5, {}); F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.parked = [];
      F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = p.h; F.camFree = false; F.h = p.h; window.__h0 = p.h; return p.h; })()`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__tr = { on: false, s: [] }; m.hook("prerender", () => { const R = window.__tr; if (!R.on) return; const F = m.ctx.foot.debug.F, L = F.lulu, B = L.bones || {}, V = new m.ctx.THREE.Vector3();
      let fy = 0; if (B.FootL && B.FootR) { B.FootL.getWorldPosition(V); const a = V.y; B.FootR.getWorldPosition(V); fy = Math.max(a, V.y) - Math.min(a, V.y); }
      R.s.push({ y: L.obj.rotation.y, vx: F.vel.x, vz: F.vel.z, sp: Math.hypot(F.vel.x, F.vel.z), lift: fy }); }); })`);
    const wrap = d => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
    const measure = async (label, pre) => {
      await place(); await t.stick(0, 0); await t.frames(20);
      if (pre) { await t.stick(0, -1); await t.frames(pre); }
      await t.L(`(window.__tr.s = [], window.__tr.on = true)`);
      await t.stick(0, 1);                                  // (straight back: away from the road's heading)
      await t.frames(24);
      const s = await t.L(`(window.__tr.on = false, window.__tr.s.slice())`);
      await t.stick(0, 0);
      const h0 = await t.L(`window.__h0`);
      const back = h0 + Math.PI, bx = Math.sin(back), bz = Math.cos(back);
      let maxD = 0, done = -1, moving = -1, lifted = 0;
      for (let i = 1; i < s.length; i++) {
        maxD = Math.max(maxD, Math.abs(wrap(s[i].y - s[i - 1].y)));
        if (done < 0 && Math.abs(wrap(s[i].y - back)) < 0.35) done = i;                    // (within 20° of the new way)
        if (moving < 0 && s[i].sp > 0.3 && (s[i].vx * bx + s[i].vz * bz) / s[i].sp > 0.7) moving = i;
        lifted = Math.max(lifted, s[i].lift);
      }
      const r = { label, maxDegPerFrame: +(maxD * 180 / Math.PI).toFixed(0), turnedInS: done < 0 ? null : +(done / 30).toFixed(2), movingNewWayAtFrame: moving, footLiftCm: +(lifted * 100).toFixed(1) };
      console.log("   · turn", JSON.stringify(r));
      return r;
    };
    for (const [label, pre] of [["from a stand", 0], ["reversing a walk", 30]]) {
      const r = await measure(label, pre);
      t.check(`${label}: no snap — ≤ 30° a frame (${r.maxDegPerFrame}°)`, r.maxDegPerFrame <= 30);
      t.check(`${label}: …and round in 0.2–0.4 s (${r.turnedInS} s)`, r.turnedInS != null && r.turnedInS >= 0.18 && r.turnedInS <= 0.4);
      t.check(`${label}: the controls stay instant — moving the new way by frame 6 (${r.movingNewWayAtFrame})`, r.movingNewWayAtFrame >= 0 && r.movingNewWayAtFrame <= 6);
      t.check(`${label}: her feet step through it (a foot ≥ 4 cm up: ${r.footLiftCm} cm)`, r.footLiftCm >= 4);
    }
  },
};
