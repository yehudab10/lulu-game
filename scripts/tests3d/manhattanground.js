// 🌆 MANHATTAN — THE GROUND (features/manhattan + towns/manhattan.js, ci/tunnel): lower Manhattan on the town engine.
//   • built ahead in slices (no long frame), entered at a point with her speed; the streets are the town's road
//   • the lots stand empty where data.js › LOTS says (the engine's own lot spots agree)
//   • the look budget at a busy corner; pictures (MH_SHOTS=1 [MH_UPRIGHT=1]): 3d/docs/qa/manhattan-*.png
const path = require("path");
const SHOTS = !!process.env.MH_SHOTS, UPRIGHT = !!process.env.MH_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const tag = UPRIGHT ? "upright" : "side";
module.exports = {
  name: "manhattanground",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan" + (SHOTS ? ",horizon" : ""),
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; await t.frames(40); await t.page.screenshot({ path: path.join(QA, `manhattan-${name}-${tag}.png`) }); };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(window.__mhGo = ctx.manhattan.debug.go("a", 12).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) { t.check("entered", false, JSON.stringify(await g(`ctx.town.far && ctx.town.far()`))); return; }
    const F = await g(`({ far: ctx.town.far(), in: ctx.manhattan.in(), id: ctx.town.id, street: ctx.town.street, v: Math.round(ctx.car.speed), road: ctx.world.road === ctx.world.highway })`);
    t.check("built ahead in slices, entered at the tunnel with her speed; the town's road under her", F.in && !F.road && F.v >= 10, JSON.stringify(F));
    const S = await g(`(() => { const sp = ctx.town.debug && ctx.town.debug.S && ctx.town.debug.S.T && ctx.town.debug.S.T.spots || {}, bad = [];
      for (const P of ctx.manhattan.plots()) { const L = ctx.manhattan.debug.LOTS.find(l => l.id === P.id); if (!L.spot) continue; const s = sp[L.spot];
        if (!s) { bad.push(P.id + ": no spot"); continue; } const ex = Math.abs(s.rot % Math.PI) > 1 ? [s.d, s.w] : [s.w, s.d];
        if (Math.abs(s.x - P.x) > 1.2 || Math.abs(s.z - P.z) > 1.2 || Math.abs(ex[0] - P.w) > 1 || Math.abs(ex[1] - P.d) > 1) bad.push(P.id + ": engine " + [Math.round(s.x), Math.round(s.z), ex].join(" ") + " vs " + [P.x, P.z, P.w, P.d].join(" ")); }
      return bad; })()`);
    t.check("the lots stand empty exactly where ctx.manhattan.plots() says (the engine's own lot spots)", S.length === 0, JSON.stringify(S));
    await shot("tunnel");
    for (const [name, at] of [["gelt", "gelt"], ["broke", { x: 75, z: -60, h: Math.PI }], ["battery", { x: -161.75, z: -300, h: Math.PI }], ["river", { x: -236, z: 100, h: -Math.PI / 2 }], ["bway", { x: -84, z: 150, h: 0 }]]) {
      await g(`(window.__mhIn = null, ctx.manhattan.debug.go(${JSON.stringify(at)}, 0).then(r => (window.__mhIn = r)), true)`);
      await t.until(`window.__mhIn === true`, name, 60000);
      await t.frames(20);
      const pass = await g(`(() => { const r = ctx.renderer; r.info.autoReset = false; r.info.reset(); r.render(ctx.scene, ctx.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true; return o; })()`);
      t.check(`${name}: the look budget (≤ 420 draws, ≤ 900 k triangles)`, pass.calls <= 420 && pass.tris <= 900000, JSON.stringify(pass));
      await shot(name);
    }
  },
};
