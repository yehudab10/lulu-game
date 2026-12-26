// 📵 THE GRAPHICS ARE TAKEN AWAY AND COME BACK (a phone does that to a game in the background; ci/glowup6, found by ci/bugs-israel): the same picture as before, twice in a row. Every cast
// shadow was gone till a reload (core/shadowpass.js) and the paint had no sky in it: her pink car stood there red (core/gfx.js › envAgain). Shown first: the check does see a missing shadow.
module.exports = {
  name: "contextback", viewport: { width: 480, height: 270 }, query: "&enable=town,foot,lulu,homes", save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("golden"), ctx.atmos.debug.freeze(true), true)`); await t.frames(60);
    // one picture of her car and what stands round it, by a camera of its own; how many draws its shadow pass took
    await t.L(`(window.__cb = { shot(shadows = true) { const c = __lulu3d.ctx, T = c.THREE, R = __lulu3d.renderer, p = c.car.pos, h = c.car.h, cam = new T.PerspectiveCamera(45, 1, 0.1, 400), rt = new T.WebGLRenderTarget(160, 160), px = new Uint8Array(160 * 160 * 4), was = R.getRenderTarget(), sm = R.shadowMap, auto = sm.autoUpdate, on = c.lights.sun.castShadow;
      cam.position.set(p.x + Math.sin(h + 2.4) * 7, 4.2, p.z + Math.cos(h + 2.4) * 7); cam.lookAt(p.x, 0.3, p.z); c.lights.sun.castShadow = on && shadows; const gl = R.getContext(), names = ["drawElements", "drawArrays", "drawElementsInstanced"], orig = names.map(n => gl[n]); let n = 0, inS = false; const so = sm.render; sm.render = function () { inS = true; try { return so.apply(this, arguments); } finally { inS = false; } }; names.forEach((k, i) => { gl[k] = function () { if (inS) n++; return orig[i].apply(gl, arguments); }; });
      try { sm.needsUpdate = true; R.setRenderTarget(rt); R.clear(); c.rawRender(c.scene, cam); R.readRenderTargetPixels(rt, 0, 0, 160, 160, px); } finally { sm.render = so; names.forEach(k => { delete gl[k]; }); R.setRenderTarget(was); rt.dispose(); c.lights.sun.castShadow = on; } return { px, n }; },
      diff(a, b) { let k = 0; for (let i = 0; i < a.px.length; i += 4) if (Math.abs(a.px[i] - b.px[i]) + Math.abs(a.px[i + 1] - b.px[i + 1]) + Math.abs(a.px[i + 2] - b.px[i + 2]) > 36) k++; return k; } }, true)`);
    await g(`(ctx.hold = 1)`); await t.L(`(__cb.a = __cb.shot(), true)`); const base = await t.L(`(() => { const o = __cb.shot(false), b = __cb.shot(); return { none: __cb.diff(__cb.a, o), again: __cb.diff(__cb.a, b), draws: __cb.a.n }; })()`); await g(`(ctx.hold = 0, true)`);
    t.check("the check sees a shadow that isn't there, and nothing when nothing changed", base.none > 150 && base.again <= 20 && base.draws > 0, JSON.stringify(base));
    for (const turn of [1, 2]) {
      await t.L(`(() => { const x = window.__lose = window.__lose || __lulu3d.renderer.getContext().getExtension("WEBGL_lose_context"); x.loseContext(); })()`); await t.page.waitForTimeout(900); await t.L(`(__lose.restoreContext(), true)`); await t.page.waitForTimeout(1200); await t.frames(60);
      await g(`(ctx.hold = 1)`); const r = await t.L(`(() => { const b = __cb.shot(), o = __cb.shot(false); return { differ: __cb.diff(__cb.a, b), shadow: __cb.diff(b, o), draws: b.n }; })()`); await g(`(ctx.hold = 0, true)`);
      t.check(`back again (${turn}): the shadows are cast, in as many draws, and it is the same picture`, r.shadow > base.none * 0.7 && r.draws > 0 && Math.abs(r.draws - base.draws) <= 3 && r.differ < base.none * 0.25, JSON.stringify([base, r])); }
  },
};
