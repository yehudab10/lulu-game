// 🌊 SOUND LANDS WITH THE PICTURE, out in the world (ci/soundsync): Coney Island — the boardwalk is wood, the beach is sand, the sea swells as the foam runs
// up; and her real walk there: the sound of a step in the frame her foot is put down, few voices, next to no time.
module.exports = {
  name: "soundsea", query: "&enable=town,useit,foot,life,atmos,coney", save2d: { totalCoins: 100 }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await t.page.mouse.click(5, 5); await t.frames(4);
    await g(`(window.__go = null, ctx.coney.go("boardwalk").then(v => window.__go = v), true)`);
    if (!await t.until(`window.__go !== null && __lulu3d.state === "footRun" && __lulu3d.ctx.coney.in()`, "at Coney Island", 90000)) return;
    await g(`(ctx.atmos.debug.weather("clear", 1, true), true)`);
    const at = async (x, z) => { await g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + ${x}, 0, o.z + ${z}); F.lulu.obj.position.copy(F.pos); F.vel.set(0, 0, 0); return true; })()`); await t.frames(16); return g(`ctx.life.info().steps.surf`); };
    const wood = await at(20, 87), sand = await at(20, 118);
    t.check("the boardwalk is wood, the beach is sand", wood === "wood" && sand === "sand", `${wood} ${sand}`);
    // the sea: loudest while the first strip of foam runs up the sand
    const S = await t.L(`(async () => { const M = await import("./js/features/coney/shore.js"), c = __lulu3d.ctx; window.__sea = []; window.__seaTick = () => { const f = M.S.foam[0]; if (f && __sea.length < 900) __sea.push([f.position.z, c.life.info().sea.gain]); }; return !!M.S.foam[0]; })()`);
    if (S) { for (let i = 0; i < 60; i++) { await t.frames(6); await t.L(`(__seaTick(), 1)`); } }
    const sea = await t.L(`(() => { let inn = [], out = []; for (let i = 1; i < __sea.length; i++) { const v = __sea[i][0] - __sea[i - 1][0]; (v < 0 ? inn : out).push(__sea[i][1]); } const a = x => x.reduce((p, q) => p + q, 0) / Math.max(1, x.length); return { n: [inn.length, out.length], coming: +a(inn).toFixed(2), going: +a(out).toFixed(2), info: __lulu3d.ctx.life.info().sea }; })()`);
    t.check("the sea is heard, louder as the foam comes in than as it goes out", sea.info.on && sea.coming > sea.going + 0.1, JSON.stringify(sea));
    // …where SHE is: at the far end of the boardwalk it's still beside her (it stood where her car does)
    await at(150, 118); const by = await t.L(`import("./js/features/life/surf.js").then(m => Math.round(m.SEA.x - (__lulu3d.ctx.coney.origin.x + 150)))`); await at(20, 118);
    t.check("the sea is beside her, not beside her car", Math.abs(by) <= 2, by);
    // her own walk
    await t.L(`(async () => { const { BODY } = await import("./js/core/bodysound.js"), A = await import("./js/audio.js"), c = __lulu3d.ctx, was = BODY.foot, p = c.foot.debug.F.lulu; window.__w = { step: [], put: [], voices: 0, was }; const on = [0, 0];
      const pf = p.plantFeet.bind(p); p.plantFeet = (...a) => { pf(...a); p.lock.forEach((k, i) => { if (k.on && !on[i] && c.foot.debug.F.vel.length() > 0.5) __w.put.push(c.time); on[i] = k.on; }); __w.voices = Math.max(__w.voices, A.spatial.stats().voiced); };
      BODY.foot = (q, v, h) => { if (q === p && h === 1) __w.step.push(c.time); was(q, v, h); }; return 1; })()`);
    const n0 = await g(`ctx.life.info().steps.n`); await t.stick(0, -1); await t.frames(90); await t.stick(0, 0); await t.frames(6);
    const w = await t.L(`(() => { const x = __lulu3d.ctx.life.info(), d = __lulu3d.ctx.life.debug.stats; return { step: __w.step.length, put: __w.put.length, off: Math.max(...__w.step.map(s => Math.min(...__w.put.map(p => Math.abs(p - s))))), n: x.steps.n, last: x.steps.last, voices: __w.voices, ms: +d.ms.toFixed(3) }; })()`);
    t.check(`her walk on the sand: ${w.step} steps, each in the frame the foot is put down`, w.step >= 5 && w.off === 0 && w.n - n0 === w.step && w.last === "sand", JSON.stringify(w));
    t.check(`at most 8 voices (${w.voices}); all of the living street's upkeep ${w.ms} ms a frame`, w.voices <= 8 && w.ms < 3, JSON.stringify(w));
    await t.L(`import("./js/core/bodysound.js").then(m => { m.BODY.foot = __w.was; return 1; })`);
    await g(`(L3.setState("title"), true)`); await t.frames(10);
    t.check("back at the title the sea is quiet", !(await g(`ctx.life.info().sea.on`)));
  },
};
