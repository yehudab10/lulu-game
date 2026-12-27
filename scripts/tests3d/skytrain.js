// 🌧️ The real case behind skybase: a train ride at noon in the rain, seen from outside (△). That view keeps the fog pulled nearer between two pictures (every level but HIGH), and the town used to go black in a second.
const trip = require("../lib/subway.js");
module.exports = {
  fast: false, name: "skytrain", viewport: { width: 480, height: 270 }, query: "&enable=town,useit,foot,homes,atmos,cars,law,qtrain,interiors,pins,world,life,subway",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t); if (!await q.midwood()) return; await g(`(ctx.atmos.debug.weather("rain", 1, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    const light = () => t.L(`(() => { const L = __lulu3d.ctx.lights, u = __lulu3d.ctx.world.sky.material.uniforms; return { sun: +L.sun.intensity.toFixed(4), hemi: +L.hemi.intensity.toFixed(4), sky: +(u.top.value.b + u.mid.value.b).toFixed(4) }; })()`);
    await q.station("KINGS HWY"); await t.frames(12); for (let k = 0; k < 4 && !await g(`ctx.subway.riding`); k++) { await q.train("KINGS HWY", 1); await q.use(); await t.frames(2); } if (!await q.car()) return t.check("car", false, await q.err()); await q.at(0.3); await t.frames(6);
    const a = await light(); await g(`(ctx.subway.look(true), true)`); await t.frames(50); const b = await light(); t.check("the view from outside is up", await g(`ctx.view && ctx.view.scene === ctx.scene`)); if (process.argv.includes("--shots")) await t.shot("out");
    t.check("50 pictures from outside the train, and the rainy noon is as bright as before", a.sun > 0.3 && ["sun", "hemi", "sky"].every(k => Math.abs(a[k] - b[k]) < 0.03), JSON.stringify([a, b])); await g(`(ctx.subway.look(false), true)`); await t.frames(10); const c = await light(); t.check("and inside again", ["sun", "hemi", "sky"].every(k => Math.abs(a[k] - c[k]) < 0.03), JSON.stringify(c));
  },
};
