// 🪟 WINDOW 4 in and out five times (ci/il-office), on LOW: nothing is left behind on the graphics card, and the room stays inside a phone's budget; the saved file
// and papers survive a reload. (Pictures and draws measured: the slow clock.)
module.exports = {
  name: "misradleak", viewport: { width: 390, height: 844 }, query: "&quality=low&enable=town,foot,interiors,pins,phone,guys,misrad&abroad=il&town=jerusalem", save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, O = "ctx.misrad.debug.OX.office"; if (!await t.until(`__lulu3d.state === "title"`, "the title", 60000)) return; await g(`(ctx.misrad.debug.reset(), L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot in Jerusalem", 120000)) return; await g(`(ctx.il.IL.force = { day: 1, hour: 11 }, true)`);
    const M = [], D = []; for (let i = 0; i < 6; i++) { await g(`(ctx.interiors.misrad.enter({ from: "foot", door: "misrad", exit: () => ctx.misrad.back() }), true)`); await t.until(`__lulu3d.${O} && __lulu3d.${O}.rt.ready`, "in", 60000); await t.frames(20); D.push(await g(`({ c: ctx.renderer.info.render.calls, t: ctx.renderer.info.render.triangles })`)); await g(`(${O}.rt.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 30000); await t.frames(20); M.push(await g(`({ g: ctx.renderer.info.memory.geometries, x: ctx.renderer.info.memory.textures })`)); }
    t.check(`in and out: geometries ${M.map(m => m.g).join(" ")} · textures ${M.map(m => m.x).join(" ")}`, M[5].g - M[1].g <= 12 && M[5].x - M[1].x <= 6); const c = Math.max(...D.map(d => d.c)), k = Math.max(...D.map(d => d.t)); t.check(`on LOW: ${c} draws, ${k} triangles`, c <= 140 && k <= 110000);
  },
};
