// 👥 LOOKPASS5 #7 (ci/lookpass5-crowd) — THE TOWN'S PEOPLE DON'T POP ON A LINE. Running up Midwood's pavement, every time a
// townsperson changes between the full figure and the far stand-in (homes/crowd.js) the distance is noted:
//   · the changes are spread out (each person has their own distance: a spread ≥ 4 m — main: everyone at 29–31 m)
//   · nobody flickers: no one changes twice within a second (main: people at the edge flipped back and forth)
//   · far off, a walker still walks (the stand-in bobs with her step instead of gliding along frozen)
module.exports = {
  name: "lookpass5crowd",
  query: "&enable=town,foot,homes",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
    await t.frames(5);
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 10000)) return;
    await t.frames(10);
    await g(`(ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    if (!await g(`ctx.foot.active`)) await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    await t.frames(60);
    await t.L(`Promise.all([import("./js/core/ctx.js"), import("./js/features/homes/crowd.js")]).then(([m, M]) => { const C = M.C; window.__cr = { on: false, swaps: [], last: new Map(), flips: 0, bob: [] };
      m.hook("prerender", () => { const R = window.__cr; if (!R.on || !C.on) return; const f = m.ctx.frames;
        for (const p of C.peds) { if (!p.out || p.dist == null || p.dist > 60) { R.last.delete(p); continue; }
          const near = C.lod.owners.indexOf(p) < 0 || C.lod.owners.indexOf(p) >= C.lod.n ? true : false;
          const was = R.last.get(p);
          if (was && was.near !== near) { R.swaps.push(+p.dist.toFixed(1)); if (f - was.f < 30) { R.flips++; (R.why = R.why || []).push({ to: near ? "near" : "far", figure: p.wasNear ? "full" : "stand-in", hid: !!p.occ, d: +p.dist.toFixed(1), n: f - was.f, nearR: +C.nearR.toFixed(1), look: p.look }); } R.last.set(p, { near, f }); }
          else if (!was) R.last.set(p, { near, f: -999 });
        }
        // a far walker's stand-in height over time (it should bob)
        for (let i = 0; i < C.lod.n; i++) { const o = C.lod.owners[i]; if (o && o.kind === "walker" && o.speed > 0.5 && o === R.bobP) { const e = C.lod.im.instanceMatrix.array; R.bob.push(e[i * 16 + 13]); } }
        if (!R.bobP || R.bob.length > 90) { R.bob.length = 0; R.bobP = C.peds.find(p => p.out && p.kind === "walker" && p.speed > 0.5 && p.dist > 40 && p.dist < 80) || null; }
      }); })`);
    await t.L(`(window.__cr.on = true)`);
    // up and down the street, running (the camera passes many people at the edge)
    await t.hold(7, 1);
    for (const y of [-1, 1, -1]) { await t.stick(0, y); await t.frames(150); }
    await t.stick(0, 0); await t.hold(7, 0);
    const R = await t.L(`(window.__cr.on = false, { why: window.__cr.why || [], swaps: window.__cr.swaps.slice(), flips: window.__cr.flips, bob: window.__cr.bob.slice() })`);
    const sw = R.swaps.filter(d => d > 15);
    const spread = sw.length ? Math.max(...sw) - Math.min(...sw) : 0, bob = R.bob.length > 5 ? Math.max(...R.bob) - Math.min(...R.bob) : 0;
    console.log("   · crowd", JSON.stringify({ swaps: sw.length, min: Math.min(...sw), max: Math.max(...sw), spread: +spread.toFixed(1), flips: R.flips, bobCm: +(bob * 100).toFixed(1), bobN: R.bob.length }));
    t.check(`people changed figure as she ran by (${sw.length} times)`, sw.length >= 6);
    t.check(`…spread out, not on one line (${spread.toFixed(1)} m between the nearest and farthest change ≥ 4)`, spread >= 4);
    t.check(`…and nobody flickers (${R.flips} changed twice within a second)`, R.flips === 0, JSON.stringify(R.why));
    t.check(`a far walker's stand-in bobs with her step (${(bob * 100).toFixed(1)} cm)`, bob >= 0.02);
  },
};
