// 📸 THE Q TO MANHATTAN, photographed + looked at (ci/qtrain): the entrance by day and by night, her on the stairs, the train's window
// over the bridge / in the tunnel / at the station, both ways. QT_SHOTS=1 writes 3d/docs/qa/qtrain-<name>-<side|upright>.jpg (QT_UPRIGHT=1:
// a phone held upright; QT_ONLY=<regex> just those).
const path = require("path");
const SHOTS = !!process.env.QT_SHOTS, UP = !!process.env.QT_UPRIGHT, ONLY = process.env.QT_ONLY ? new RegExp(process.env.QT_ONLY) : null;
module.exports = {
  name: "qtrainlook", fast: !SHOTS, viewport: UP ? { width: 390, height: 844 } : { width: 960, height: 540 }, deviceScaleFactor: +process.env.QT_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,useit,foot,homes,atmos,cars,manhattan,wallst,qtrain,interiors,pins,world",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.QT_TIER || "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = `__lulu3d.ctx.qtrain.debug`;
    const snap = async (name, n = 20) => { if (ONLY && !ONLY.test(name)) return; await t.frames(n); if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 84, path: path.join(__dirname, "..", "..", "3d", "docs", "qa", `qtrain-${name}-${UP ? "upright" : "side"}.jpg`) }); };
    const time = w => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${w}"), ctx.atmos.debug.freeze(true), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await time("noon");
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.tutorial = false, window.__go = null, ctx.qtrain.go().then(v => window.__go = !!v), true)`);
    if (!await t.until(`window.__go === true`, "in Manhattan", 120000)) return t.check("go", false, await g(`ctx.qtrain.debug.Q.err`));
    await t.L(`import("three").then(m => (window.__T = m, true))`);
    // a camera of our own: from → look, in the town's metres
    const cam = async (name, from, look, n = 12, fov = 50) => { if (ONLY && !ONLY.test(name)) return; await g(`(window.__cam = [${from}, ${look}, ${fov}], window.__camOn || (window.__camOn = true, ctx.foot.script({ noPickups: true, update(dt) { const L = ctx.foot.debug.F.lulu; L.update(dt, {}); return !!window.__cam; }, camera() { const c = window.__cam, o = ctx.manhattan.origin; if (!c) return false; ctx.camera.position.set(o.x + c[0], c[1], o.z + c[2]); ctx.camera.lookAt(o.x + c[3], c[4], o.z + c[5]); if (ctx.camera.fov !== c[6]) { ctx.camera.fov = c[6]; ctx.camera.updateProjectionMatrix(); } return true; } })), true)`); await snap(name, n); };
    await t.frames(40); await snap("street");
    for (const [when, w] of [["day", "noon"], ["night", "night"]]) {
      await time(w); await t.frames(20);
      await cam(`entrance-${when}`, [-68.6, 2.4, -59.4], [-73.1, 1.2, -52.2], 20);
      await cam(`stairs-${when}`, [-73.1, 3.3, -57.8], [-73.1, -0.9, -50.9]);
      await cam(`across-${when}`, [-84.5, 2.0, -57], [-73, 1.6, -51.5]);
    }
    await time("noon"); await cam("far-day", [-80, 3.2, -84], [-73, 2.4, -46], 12, 42); await cam("back-day", [-70.6, 2.2, -42.5], [-73.4, 0.9, -52]);
    await g(`(window.__cam = null, true)`); await t.frames(10);
    if (!ONLY || ONLY.test("up")) { await g(`(ctx.qtrain.debug.E.up(), true)`); await snap("up-1", 30); await snap("up-2", 30); await snap("up-3", 25); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "up on the street", 20000); }
    if (!ONLY || ONLY.test("down")) { await g(`(ctx.qtrain.debug.E.down(), true)`); await snap("down-1", 24); await snap("down-2", 40); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "down the stairs", 20000); }
    for (const [to, when, list] of [["home", "noon", [[0.03, "station"], [0.2, "tunnel"], [0.42, "harbour"], [0.62, "bridge"], [0.9, "roofs"]]], ["manhattan", "noon", [[0.15, "roofs"], [0.36, "bridge"], [0.52, "skyline"], [0.65, "near"], [0.8, "tunnel"], [0.985, "station"]]], ["home", "night", [[0.42, "harbour-night"]]], ["manhattan", "night", [[0.6, "skyline-night"]]]]) {
      const want = list.map(l => [l[0], (to === "home" ? "home-" : "out-") + l[1]]).filter(l => !ONLY || ONLY.test(l[1])); if (!want.length) continue;
      if (to === "home" ? !await g(`ctx.manhattan.in()`) : await g(`ctx.manhattan.in()`)) { const f = to === "home" ? "go" : "goHome"; await g(`(window.__go = null, ctx.qtrain.${f}().then(v => window.__go = !!v), true)`); await t.until(`window.__go === true`, f, 120000); }
      await time(when); await t.frames(20);
      await g(`(ctx.qtrain.debug.board("${to}", "look"), true)`);
      if (!await t.until(`${D}.CAR.rt && ${D}.CAR.rt.data.riders && !document.querySelector("#qCard.on")`, "in the car", 60000)) return;
      for (const [u, name] of want) { await g(`(ctx.qtrain.debug.CAR.rt.data.t = ${u} * 36 - 0.4, true)`); await snap(name, 12); }
      await g(`(ctx.qtrain.debug.CAR.rt.data.t = 40, true)`);
      if (!await t.until(`__lulu3d.state === "footRun" && !${D}.Q.to`, "off the train", 120000)) return;
      await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "walking", 20000);
    }
    t.check("nothing threw", !(await g(`ctx.qtrain.debug.Q.err`)), await g(`ctx.qtrain.debug.Q.err`));
  },
};
