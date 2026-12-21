// 🏃‍♀️ HER WEIGHT (ci/glowup; features/lulu/person.js › carry()): she leans into a run, tips back as she brakes and settles; her
// hem trails and swings. Measured every game frame: the lean's sign + size, that it's smooth (no snap between two frames), that
// it comes back to nothing when she stands, and that nothing is left on her when she sits. (Her feet: lookpass5feet.)
module.exports = {
  name: "lulucarry",
  query: "&enable=world,foot,town,lulu",
  save2d: { totalCoins: 500, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "starts", 60000)) return;
    await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.car.vF = 0, ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    // the figure alone, driven like foot drives it (update(dt, { walk: speed })), 30 frames a second
    const R = await g(`(() => { const L = ctx.foot.debug.F.lulu; if (!L.bones || !L.bones.Spine) return null; const c = () => L.cw, out = {}; const dt = 1 / 30;
      const go = (n, sp, o = {}) => { const s = []; for (let i = 0; i < n; i++) { L.update(dt, Object.assign({ walk: typeof sp === "function" ? sp(i) : sp }, o)); s.push([c().l, c().h]); } return s; };
      const jump = s => { let m = 0; for (let i = 1; i < s.length; i++) m = Math.max(m, Math.abs(s[i][0] - s[i - 1][0]), Math.abs(s[i][1] - s[i - 1][1]) * 0.4); return +m.toFixed(3); };
      go(60, 0); const st = go(8, i => (i + 1) * 0.75), run = go(45, 6), br = go(8, i => 6 - (i + 1) * 0.75), rest = go(60, 0);
      out.start = +Math.max(...st.map(v => v[0])).toFixed(3); out.run = +run[44][0].toFixed(3); out.trail = +run[44][1].toFixed(3);
      out.brake = +Math.min(...br.concat(rest).map(v => v[0])).toFixed(3); out.swing = +Math.min(...br.concat(rest).map(v => v[1])).toFixed(3); out.rest = [+Math.abs(rest[59][0]).toFixed(3), +Math.abs(rest[59][1]).toFixed(3)];
      out.jump = jump([].concat(st, run, br, rest)); out.max = +Math.max(...[].concat(st, run, br, rest).map(v => Math.max(Math.abs(v[0]), Math.abs(v[1]) * 0.5))).toFixed(3);
      go(30, 6); const sit = go(45, 0, { sit: true }); out.sit = +Math.abs(sit[44][0]).toFixed(3); go(40, 0); return out; })()`);
    console.log("   lulucarry " + JSON.stringify(R));
    if (!t.check("her figure has the bones for it", !!R)) return;
    t.check("she leans into the start and stays a little forward in a run", R.start > 0.05 && R.run > 0.06 && R.run < 0.16, JSON.stringify(R));
    t.check("braking tips her back, her hem trails in the run and swings on past her", R.brake < -0.03 && R.trail > 0.1 && R.swing < -0.05, JSON.stringify(R));
    t.check("then she stands straight again (≤ 0.01 rad after 2 s)", R.rest[0] <= 0.01 && R.rest[1] <= 0.02, JSON.stringify(R.rest));
    t.check("it's a sway, not a snap (≤ 0.08 rad between two frames) and never extreme", R.jump <= 0.08 && R.max < 0.4, `${R.jump} / ${R.max}`);
    t.check("seated: none of it", R.sit <= 0.01, String(R.sit));
  },
};
