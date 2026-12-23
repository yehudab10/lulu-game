// 🎥 A GLIDE WITH A WALL ON ITS WAY GOES ROUND HER OR CUTS AT ONCE, NEVER HALFWAY (core/camera.js › applyBlend; ci/polish-engine, ci/polish-road): it used to set off and jump halfway (seen
// one time in nine after an arrest, when a friend is let out of the car beside a house). On foot in Midwood, in front of her own house and
// beside it: the picture is put at 16 places round her and glides home from each. Whatever stands between, after the first frame there is
// no jump left in it; where nothing stands between it really glides. And at her own house the picture stands still when it has room (it rocked,
// every five frames, between two rules of the swing); a turn round her comes in to a wall on the way, not in one frame.
const SPOTS = [[0, 0, 7], [-3, -1, 4.5], [4.5, -1, 4.5]];      // (m to her side, m back, m from her to the picture's place: from the second, 11 of 16 jumped 3.6 m on their 9th frame)
const JUMP = 1.3;          // m in one 1/30 s frame (the fastest glide does ~0.9)
module.exports = { name: "glidewall", query: "&enable=world,foot,town,decor", save3d: { best: 1000, settings: { quality: "low" }, f: { meta: { tutorialDone: true } } }, async run(t) {
  const g = t.game;
  await t.until(`__lulu3d.ctx.playGateInfo && (__lulu3d.ctx.playGateInfo().ready || !__lulu3d.ctx.playGateInfo().applies)`, "her street is ready", 120000);
  await g(`L3.startRun({ mode: "cruise" })`);
  if (!await t.until(`__lulu3d.ctx.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 60000)) return;
  await t.frames(60);
  await t.L(`import("./js/core/ctx.js").then(({ ctx, hook }) => { const G = window.__gw = { rows: null }; let last = null; hook("tick", () => { if (G.spin) ctx.cam.free.yaw += 2.1 / 30; const p = ctx.camera.position; if (G.rows && last) G.rows.push(Math.hypot(p.x - last[0], p.y - last[1], p.z - last[2])); last = [p.x, p.y, p.z]; }); })`);
  let late = 0, cuts = 0, glides = 0; const seen = [];
  for (const [side, back, dist] of SPOTS) {
    await g(`(() => { const h = ctx.home, p = ctx.foot.pos; if (!window.__gw.home) window.__gw.home = [p.x, p.z, ctx.foot.facing || 0]; const [x, z, f] = window.__gw.home; p.x = x + Math.cos(f) * ${side} + Math.sin(f) * ${back}; p.z = z - Math.sin(f) * ${side} + Math.cos(f) * ${back}; ctx.cam.snap(); return true; })()`);
    await t.frames(12);
    for (let i = 0; i < 16; i++) {
      await g(`(() => { const p = ctx.foot.pos, a = ${i} / 16 * Math.PI * 2, c = ctx.camera; c.position.set(p.x + Math.sin(a) * ${dist}, 2.6, p.z + Math.cos(a) * ${dist}); c.lookAt(p.x, 1.4, p.z); ctx.cam.blend(0.8); window.__gw.rows = []; return true; })()`);
      await t.frames(28);
      const r = await g(`(() => { const r = window.__gw.rows; window.__gw.rows = null; return r; })()`);
      // (r[0] is our own putting it there, r[1] the first frame after: a cut's place)
      const rest = r.slice(2), j = Math.max(0, ...rest), first = r[1] || 0;
      if (j > JUMP) { late++; seen.push(`${side}/${i}: ${j.toFixed(1)} m on frame ${rest.indexOf(j) + 3}`); } else if (first > JUMP) cuts++; else glides++;
    }
  }
  // a slow turn all the way round her (what the lens does by itself behind a walker, or under a thumb), at places with a wall on one side
  const pops = [];
  for (const [side, back] of [[4.5, -1], [6, -2], [-3, -1], [0, 5]]) {
    await g(`(() => { const p = ctx.foot.pos, [x, z, f] = window.__gw.home; p.x = x + Math.cos(f) * ${side} + Math.sin(f) * ${back}; p.z = z - Math.sin(f) * ${side} + Math.cos(f) * ${back}; ctx.cam.snap(); return true; })()`);
    await t.frames(15); await g(`(window.__gw.spin = 1, window.__gw.rows = [], true)`); await t.frames(92);
    const r = await g(`(() => { const r = window.__gw.rows; window.__gw.rows = null; window.__gw.spin = 0; return r; })()`), j = Math.max(0, ...r.slice(1));
    pops.push(+j.toFixed(1));
  }
  t.check("the lens comes in before a wall gets between, not in one frame when it has", Math.max(...pops) <= JUMP, `the longest step at each place: ${pops.join(", ")} m`);
  t.check("no glide jumps on its way", late === 0, `${late} did: ${seen.slice(0, 6).join(", ")}`);
  t.check("where a wall stands between it cuts at once, where none does it glides", cuts > 0 && glides > 0, `${cuts} cut, ${glides} glided, ${late} jumped`);
} };
