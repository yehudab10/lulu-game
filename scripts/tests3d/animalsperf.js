// ⏱️ THE ANIMALS' COST (roadmap 89): a whole frame (thinking + drawing, the card waited for) in Midwood on foot, with everything of features/animals on against off,
// as alternated pairs on one running page. ANIMALS_PERF=1 [AP_TIER=low|medium] [AP_PAIRS=8] SMOKE3D_ONLY=animalsperf node scripts/smoke3d.js
// (In the suite: one quick pair, checks only that nothing is left behind when it's off.)
const FULL = !!process.env.ANIMALS_PERF, PAIRS = FULL ? +(process.env.AP_PAIRS || 8) : 1, N = FULL ? 24 : 4;
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[b.length >> 1] : (b[b.length / 2 - 1] + b[b.length / 2]) / 2; };
module.exports = {
  name: "animalsperf", fast: !FULL, viewport: { width: 844, height: 390 },
  query: "&enable=world,town,life,atmos,storefronts,foot,homes,interiors,places,shops,perks,secrets,underworld,pets,farm,animals",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.AP_TIER || "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, X = `ctx.animals.debug`;
    // (in place before the game's own scripts, like perf.js: it keeps the first requestAnimationFrame it sees)
    if (FULL) { await t.page.addInitScript(`(() => { const P = window.__ap = { on: false, a: [], gl: null }, px = new Uint8Array(4), raf = window.requestAnimationFrame.bind(window), now = performance.now.bind(performance);
      window.requestAnimationFrame = cb => raf(ts => { const t0 = now(); cb(ts); if (P.on) { const gl = P.gl || (P.gl = __lulu3d.ctx.renderer.getContext()); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); P.a.push(now() - t0); } }); })()`); if (!await t.boot()) return; }
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) { await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "models", 120000); await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await t.until(`__lulu3d.ctx.town.active`, "in Midwood"); }
    if (await g(`ctx.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot");
    await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await t.until(`__lulu3d.ctx.animals.debug.PAPER.posters().length > 4`, "walls", 20000);
    const one = async () => { await t.L(`(window.__ap = window.__ap || { a: [0, 0, 0, 0] }, __ap.a = [0, 0, 0], __ap.on = true)`); await t.frames(N); return t.L(`(() => { __ap.on = false; const a = __ap.a.slice(2).filter(v => v > 1).sort((x, y) => x - y), i = __lulu3d.ctx.renderer.info.render; return { ms: a[a.length >> 1] || 0, calls: i.calls, tris: i.triangles }; })()`); };
    const scenes = { street: `(${X}.LS.force = null, ${X}.ST.force = { key: "none", name: "Latke", i: 999 }, true)`, herd: `(() => { ${X}.LS.force = { key: "midwood:perf", kind: "herd", seed: 11 }; let p = null; for (let i = 0; i < 40 && !(p = ctx.animals.layFor(${X}.LS.force)); i++) ${X}.LS.force.seed++; if (!p) return false; const F = ctx.foot.debug.F, m = p.at[1]; F.pos.set(m[0] + 5, 0, m[1] + 5); F.lulu.obj.rotation.y = Math.atan2(-5, -5); return true; })()`, city: `(${X}.LS.force = null, ${X}.CR && ${X}.CR.perf && ${X}.CR.perf(), true)` };
    for (const [n, code] of Object.entries(scenes)) {
      await g(`(${X}.SWITCH.on = true, ${code})`); await t.frames(60); const on = [], off = [], calls = [];
      for (let i = 0; i < PAIRS; i++) for (const v of i % 2 ? [1, 0] : [0, 1]) { await g(`(${X}.SWITCH.on = ${!!v}, ${v} || ${X}.drop(), true)`); await t.frames(FULL ? 24 : 40); const r = await one(); (v ? on : off).push(r.ms); calls[v] = [r.calls, r.tris]; }
      const d = on.map((x, i) => x - off[i]);
      console.log(`   ${n}: off ${med(off).toFixed(1)} ms · on ${med(on).toFixed(1)} ms · on − off per pair ${med(d).toFixed(1)} [${d.map(x => x.toFixed(1)).join(" ")}] · draws ${calls[0][0]} → ${calls[1][0]} · tris ${calls[0][1]} → ${calls[1][1]}`);
      t.check(`${n}: a few draws, no more`, calls[1][0] - calls[0][0] < 45, `${calls[0]} → ${calls[1]}`);
    }
  },
};
