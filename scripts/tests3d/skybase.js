// 🌧️ Noon in rain or snow must never go black (features/atmos/sky.js › readBase): the sky dims the world's own daylight for the rain, and may never take its own dimmed light for a new day. It did as soon as ONE
// of its numbers had been touched by somebody else (the fog pulled nearer for one picture: the train seen from outside), every frame anew, till sky and street were black.
module.exports = {
  name: "skybase", fast: false, viewport: { width: 480, height: 270 }, query: "&enable=atmos", save2d: { totalCoins: 300 }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game; await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return;
    const light = () => t.L(`(() => { const L = __lulu3d.ctx.lights, u = __lulu3d.ctx.world.sky.material.uniforms, F = __lulu3d.ctx.scene.fog; return { sun: +L.sun.intensity.toFixed(4), hemi: +L.hemi.intensity.toFixed(4), sky: +(u.top.value.b + u.mid.value.b).toFixed(4), far: +F.far.toFixed(1) }; })()`), like = (a, b) => ["sun", "hemi", "sky", "far"].every(k => Math.abs(a[k] - b[k]) <= 0.002 * Math.max(1, b[k]));
    for (const w of ["rain", "snow"]) {
      await g(`(ctx.atmos.debug.weather("${w}", 1, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`); await t.frames(12); const was = await light(); await g(`(ctx.hold = 1, true)`);
      // the sky ticks while somebody has the fog pulled in, and nobody writes the world's light meanwhile
      const now = await t.L(`import("./js/features/atmos/sky.js").then(m => { const F = __lulu3d.ctx.scene.fog; for (let i = 0; i < 60; i++) { F.near *= 0.55; F.far *= 0.55; m.skyTick(); } return 1; })`).then(light);
      t.check(`${w} at noon: 60 pictures with the fog pulled in, and the day is as bright as before`, like(now, was) && now.sun > 0.4, JSON.stringify([was, now]));
      // one other number touched, sixty times: that one is taken, the rest isn't dimmed again
      const one = await t.L(`import("./js/features/atmos/sky.js").then(m => { const L = __lulu3d.ctx.lights; for (let i = 0; i < 60; i++) { L.sunOffset.x += 0.01; m.skyTick(); } return 1; })`).then(light); t.check(`${w}: one number touched by somebody, and the light isn't dimmed again`, like(one, was), JSON.stringify([was, one])); await g(`(ctx.hold = 0, true)`); await t.frames(6);
      const back = await light(); t.check(`${w}: the world goes on, the same light`, like(back, was), JSON.stringify([was, back]));
    }
    // a new palette is still taken whole, and the light is given back undimmed
    await g(`(ctx.hold = 1, true)`); const pal = await t.L(`import("./js/features/atmos/sky.js").then(m => { const L = __lulu3d.ctx.lights, F = __lulu3d.ctx.scene.fog, B = m.basePalette; L.hemi.intensity = 1.1; L.sun.intensity = 2; L.sun.color.set("#ffad6b"); F.far = 560; F.near = 120; m.skyTick(); const r = { hi: B.hi, si: B.si, sc: B.sc.getHexString(), far: B.far, near: B.near }; m.skyRestore(); return { r, sun: L.sun.intensity, hemi: L.hemi.intensity, far: F.far }; })`);
    t.check("a new day's light is taken as it is, and given back as it was", pal.r.hi === 1.1 && pal.r.si === 2 && pal.r.sc === "ffad6b" && pal.r.far === 560 && pal.r.near === 120 && pal.sun === 2 && pal.hemi === 1.1 && pal.far === 560, JSON.stringify(pal)); await g(`(ctx.hold = 0, true)`);
  },
};
