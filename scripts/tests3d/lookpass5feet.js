// 🦶 LOOKPASS5 #1 + #3 (ci/lookpass5-feet) — HER FEET STAY PLANTED. A skinned Lulu (features/lulu/person.js — hers, and
// every friend's Lulu: the same class) is moved over flat ground at a set speed, the way features/foot moves her, and
// each frame the foot that's on the ground is followed: while it's down it must not slide. Measured as cm a foot slides
// over one ground contact (one step), at a slow walk, her walk, the walk → run blend and her full run, and over a stop
// from her walk (how far the feet slide while she comes to a stand). Plus the cadence stays a walk / a run, not a scurry.
// Before / after: 3d/docs/next/ci-lookpass5.md › #1.
const SPEEDS = [1.2, 2.2, 3.4, 5.5, 7.6];
const MAX_STEP_CM = 5;      // a step's slide, any speed
const MAX_STOP_CM = 10;     // the whole stop

module.exports = {
  name: "lookpass5feet",
  query: "&enable=foot",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    await t.frames(10);
    const r = await t.L(`(async () => {
      const P = await import("./js/core/people.js"), M = await import("./js/models.js");
      const c = __lulu3d.ctx, THREE = c.THREE;
      await M.ensureModels(["luluRig"]);
      const p = P.spawnPerson("luluPerson", { outfit: false });
      if (!p.look) return { err: "not the skinned Lulu" };
      p.every = () => 1;                      // (the test has no camera on her: update every frame)
      c.scene.add(p.obj);
      const dt = 1 / 30, V = new THREE.Vector3(), o = p.obj;
      const B = p.bones;
      let z = 0;
      const sample = () => { o.updateMatrixWorld(true); B.FootL.getWorldPosition(V); const l = [V.x, V.y, V.z]; B.FootR.getWorldPosition(V); return { l, r: [V.x, V.y, V.z], z }; };
      // one run at a speed profile → the frames
      const go = (n, spAt) => { const s = []; for (let i = 0; i < n; i++) { const sp = spAt(i); z += sp * dt; o.position.set(0, 0.05, z); o.rotation.y = 0; p.update(dt, { walk: sp }); s.push(Object.assign(sample(), { sp })); } return s; };
      // the slide: each frame the LOWER foot is the one on the ground; while the same foot stays down from one frame to
      // the next it must not move along the ground. A step = from one foot taking the ground to the other taking it.
      const slide = (s) => {
        let lo = Infinity; for (const f of s) lo = Math.min(lo, f.l[1], f.r[1]);
        const down = f => { const k = f.l[1] <= f.r[1] ? "l" : "r"; return f[k][1] < lo + 0.02 ? k : null; };
        const out = []; let cur = null, d = 0, n = 0;
        for (let i = 1; i < s.length; i++) {
          const k = down(s[i]), k0 = down(s[i - 1]);
          if (k && k !== cur) { if (cur && n >= 2) out.push(d); cur = k; d = 0; n = 0; }
          if (k && k === k0) { d += Math.hypot(s[i][k][0] - s[i - 1][k][0], s[i][k][2] - s[i - 1][k][2]); n++; }
        }
        return out;
      };
      const res = { speeds: [] };
      for (const sp of ${JSON.stringify(SPEEDS)}) {
        go(45, () => sp);                                   // (settle into the cycle)
        const s = go(90, () => sp);
        const st = slide(s);
        // cadence: steps a second (contacts over the window)
        res.speeds.push({ sp, list: st.map(x => +(x * 100).toFixed(1)), steps: st.length, cmStep: +(100 * st.reduce((a, b) => a + b, 0) / Math.max(1, st.length)).toFixed(1), cmMax: +(100 * Math.max(0, ...st)).toFixed(1), stepsPerS: +((st.length + 1) / 3).toFixed(1) });
      }
      // a stop from her walk: the speed falls as features/foot's grip lets it (e-fold 1/12 s)
      go(60, () => 3.4);
      let v = 3.4; const s = go(45, () => (v = v * Math.exp(-12 * dt), v < 0.02 ? 0 : v));
      // the stop: every foot frame that's down, all the way to a stand (how far the planted feet moved in total)
      let stop = 0;
      { let lo = Infinity; for (const f of s) lo = Math.min(lo, f.l[1], f.r[1]);
        for (let i = 1; i < s.length; i++) for (const k of ["l", "r"]) { const a = s[i - 1][k], b = s[i][k]; if (a[1] < lo + 0.02 && b[1] < lo + 0.02) stop += Math.hypot(b[0] - a[0], b[2] - a[2]); } }
      res.stopCm = +(stop * 100).toFixed(1);
      res.gait = p.gait ? JSON.parse(JSON.stringify(p.gait())) : null;
      res.stoppedIdle = +p.w.idle.toFixed(2);
      // (what it costs: one update of a walking Lulu, the frame's own work for her — software rendering aside)
      { go(30, () => 3.4); const now = window.__luluRealNow || performance.now.bind(performance), t0 = now(); for (let i = 0; i < 300; i++) { z += 3.4 / 30; o.position.set(0, 0.05, z); p.update(1 / 30, { walk: 3.4 }); } res.msPerUpdate = +((now() - t0) / 300).toFixed(3); }
      c.scene.remove(p.obj);
      return res;
    })()`);
    if (r.err) { t.check(r.err, false); return; }
    console.log("   · feet", JSON.stringify(r));
    for (const s of r.speeds) {
      t.check(`at ${s.sp} m/s a planted foot slides ≤ ${MAX_STEP_CM} cm a step (${s.cmStep} cm, worst ${s.cmMax} cm; ${s.stepsPerS} steps/s)`, s.steps >= 2 && s.cmStep <= MAX_STEP_CM && s.cmMax <= MAX_STEP_CM * 1.6);
      t.check(`…and the cadence is a walk / a run, not a scurry (${s.stepsPerS} steps/s ≤ 5.2)`, s.stepsPerS <= 5.2);
    }
    t.check(`stopping from her walk, the feet slide ≤ ${MAX_STOP_CM} cm in all (${r.stopCm} cm)`, r.stopCm <= MAX_STOP_CM);
    t.check("…and she ends standing (Idle)", r.stoppedIdle > 0.9, String(r.stoppedIdle));
  },
};
