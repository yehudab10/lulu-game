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
  await t.L(`import("./js/core/ctx.js").then(({ ctx, hook }) => { const G = window.__gw = { rows: null }; let last = null; hook("tick", () => { if (G.spin) ctx.cam.free.yaw += 2.1 / 30; const p = ctx.camera.position; if (G.rows && last) { G.rows.push(Math.hypot(p.x - last[0], p.y - last[1], p.z - last[2])); G.cut = Math.max(G.cut || 0, ctx.cam.cutFrame || 0); } last = [p.x, p.y, p.z]; }); })`);
  let late = 0, cuts = 0, glides = 0; const seen = [], hops = [];          // (hops: a first frame that leaps without being a cut to the rig's own place)
  for (const [side, back, dist] of SPOTS) {
    await g(`(() => { const h = ctx.home, p = ctx.foot.pos; if (!window.__gw.home) window.__gw.home = [p.x, p.z, ctx.foot.facing || 0]; const [x, z, f] = window.__gw.home; p.x = x + Math.cos(f) * ${side} + Math.sin(f) * ${back}; p.z = z - Math.sin(f) * ${side} + Math.cos(f) * ${back}; ctx.cam.snap(); return true; })()`);
    await t.frames(12);
    for (let i = 0; i < 16; i++) {
      await g(`(() => { const p = ctx.foot.pos, a = ${i} / 16 * Math.PI * 2, c = ctx.camera; c.position.set(p.x + Math.sin(a) * ${dist}, 2.6, p.z + Math.cos(a) * ${dist}); c.lookAt(p.x, 1.4, p.z); ctx.cam.blend(0.8); window.__gw.rows = []; window.__gw.f0 = ctx.frames; window.__gw.cut = 0; return true; })()`);
      await t.frames(28);
      const [r, said] = await g(`(() => { const G = window.__gw, r = G.rows; G.rows = null; return [r, G.cut >= G.f0]; })()`);
      // (r[0] is our own putting it there, r[1] the first frame after: a cut's place)
      const rest = r.slice(2), j = Math.max(0, ...rest), first = r[1] || 0;
      if (j > JUMP) { late++; seen.push(`${side}/${i}: ${j.toFixed(1)} m on frame ${rest.indexOf(j) + 3}`); } else if (first > JUMP) cuts++; else glides++;
      if (first > JUMP && !said) hops.push(`${side}/${i}: ${first.toFixed(1)} m`);
    }
  }
  // a slow turn all the way round her (what the lens does by itself behind a walker, or under a thumb), at places with a wall on one side
  // (what the lens did round the longest step, for the message: step, metres from her head, how far the walls let it, its height, its angle)
  await t.L(`import("./js/core/ctx.js").then(({ ctx, hook }) => { const G = window.__gt = { rows: null }; let last = null; hook("tick", () => { const p = ctx.camera.position, f = ctx.cam.free, h = ctx.foot.pos;
    if (G.rows && last) G.rows.push({ step: +Math.hypot(p.x - last[0], p.y - last[1], p.z - last[2]).toFixed(2), head: +Math.hypot(p.x - h.x, p.y - h.y - 1.4, p.z - h.z).toFixed(2), clip: +f.clipD.toFixed(2), up: +(p.y - h.y).toFixed(2), yaw: +f.yaw.toFixed(2), swing: +f.swing.toFixed(2) }); last = [p.x, p.y, p.z]; }); })`);
  // (judged from the 9th frame: a turn that BEGINS one frame from a corner has the wall there before any warning, 2.1 m on any code; a loaded
  //  machine ends a turn a few frames late, so the next one begins anywhere. 100 frames: all the way round after those eight)
  const pops = []; let worst = 0, popHow = [], popStart = 0;
  for (const [side, back] of [[4.5, -1], [6, -2], [-3, -1], [0, 5]]) {
    await g(`(() => { const p = ctx.foot.pos, [x, z, f] = window.__gw.home; p.x = x + Math.cos(f) * ${side} + Math.sin(f) * ${back}; p.z = z - Math.sin(f) * ${side} + Math.cos(f) * ${back}; ctx.cam.snap(); return true; })()`);
    await t.frames(15); await g(`(window.__gw.spin = 1, window.__gt.rows = [], true)`); await t.frames(100);
    const all = (await g(`(() => { const r = window.__gt.rows; window.__gt.rows = null; window.__gw.spin = 0; return r; })()`)).slice(1), r = all.slice(8), j = Math.max(0, ...r.map(q => q.step)), k = r.findIndex(q => q.step === j);
    popStart = Math.max(popStart, ...all.slice(0, 8).map(q => q.step));
    if (j > worst) { worst = j; popHow = [`frame ${k + 9} at ${side}/${back}`, ...r.slice(Math.max(0, k - 4), k + 2)]; }
    pops.push(+j.toFixed(1));
  }
  // …and at the last place from eight angles: squeezed in to 1.5 m the lens also rises over her head, and that metre came in ONE frame at
  // some angles only ("1.4 m, one run in five": a loaded machine starts the turn a frame later). It rises on the way in now, never into her hair.
  // (judged once the turn is under way: one that starts at full speed right beside the corner gives no warning, 1.4–1.6 m there — printed)
  let turn = { step: 0 }, head = 99, how = [], start = 0;
  for (let i = 0; i < 8; i++) {
    await g(`(ctx.cam.free.yaw = ${(i * 0.79 + i * 0.0117).toFixed(4)}, ctx.cam.snap(), true)`); await t.frames(12);
    await g(`(window.__gw.spin = 1, window.__gt.rows = [], true)`); await t.frames(92);
    const r = (await g(`(() => { const r = window.__gt.rows; window.__gt.rows = null; window.__gw.spin = 0; return r; })()`)).slice(2);
    r.forEach((q, k) => { head = Math.min(head, q.head); if (k < 8) start = Math.max(start, q.step); else if (q.step > turn.step) { turn = q; how = r.slice(Math.max(0, k - 3), k + 2); } });
  }
  t.check("a turn from any angle: in and up over her, never all in one frame", turn.step <= 0.9, `the longest step ${turn.step} m (in the first 8 frames ${start}): ${JSON.stringify(how)}`);
  t.check("…and never in her hair", head >= 0.95, `nearest ${head} m from her head`);
  t.check("the lens comes in before a wall gets between, not in one frame when it has", Math.max(...pops) <= JUMP, `the longest step at each place: ${pops.join(", ")} m (in the first 8 frames ${popStart}); ${JSON.stringify(popHow)}`);
  t.check("no glide jumps on its way", late === 0, `${late} did: ${seen.slice(0, 6).join(", ")}`);
  t.check("a picture that starts behind a wall comes in fast, not in one frame", hops.length === 0, `${hops.length} did: ${hops.slice(0, 8).join(", ")}`);
  t.check("where a wall stands between it cuts at once, where none does it glides", cuts > 0 && glides > 0, `${cuts} cut, ${glides} glided, ${late} jumped`);
} };
