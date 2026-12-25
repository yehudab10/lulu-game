// 🚐🐪 In and out five times (the sherut's van, Kilometer 101): nothing stays behind in the graphics card's memory; and from the airport's curb, the way a
// real arrival goes: "where to?" → the van → the city.
module.exports = {
  name: "ilroadleaks", viewport: { width: 390, height: 844 }, query: "&enable=town,foot,abroad,jerusalem,telaviv,interiors,perks,pins,atmos,sherut,km101&abroad=il&town=jerusalem",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = "window.__interiors.room", room = id => t.until(`${R} && ${R}.ready && ${R}.def.id === "${id}"`, "in " + id, 40000).then(async ok => { if (!ok) console.log("   state", await g(`JSON.stringify({ st: ctx.state, room: ${R} && ${R}.def.id, ready: ${R} && ${R}.ready, d: ${R} && ${R}.data && { t: ${R}.data.t, time: ${R}.data.time, nap: ${R}.data.nap, done: ${R}.data.done, busy: ${R}.data.busy, ready: ${R}.data.ready }, at: ctx.abroad.at, cur: ctx.sherut.riding, dl: !!ctx.dialogOpen })`)); return ok; }), nap = () => g(`ctx.sherut.debug.nap()`); await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.state === "footRun"`, "in Jerusalem", 60000)) return; await g(`(ctx.il.IL.force = Object.assign({}, ctx.il.IL.force, { day: 3, hour: 12 }), ctx.km101.debug.X.shut = false, ctx.sherut.debug.R.force.script = false, true)`);
    const M = []; await g(`ctx.sherut.go("km101")`); if (!await room("sherutCabin")) return; await nap(); if (!await room("km101")) return; await t.frames(12);
    const mem = () => g(`(() => { const m = ctx.renderer.info.memory; return [m.geometries, m.textures, document.querySelectorAll("#hud *").length]; })()`);
    for (let i = 0; i < 6; i++) { await g(`(ctx.km101.S.last = "", 1)`); await g(`ctx.sherut.go("benGurion")`); if (!await room("sherutCabin")) return; await nap(); if (!await room("benGurion")) return; await g(`(${R}.opts.exit = () => ctx.sherut.ride({ from: "benGurion", to: "km101", pay: 0 }), ${R}.leave(), true)`); if (!await room("sherutCabin")) return; await nap(); if (!await room("km101")) return; await t.frames(12); M.push(await mem()); }
    const a = M[1], z = M[M.length - 1]; t.check("five more times round: no more geometries, textures or HUD pieces than before", z[0] - a[0] <= 6 && z[1] - a[1] <= 4 && z[2] - a[2] <= 6, JSON.stringify(M));
    // the airport's curb
    await g(`ctx.sherut.go("benGurion")`); if (!await room("sherutCabin")) return; await nap(); if (!await room("benGurion")) return; await g(`(${R}.data.stamped = true, ${R}.busy = true, ${R}.hots.find(h => h.id === "bgKerb").action(${R}), true)`);
    for (let i = 0; i < 40 && !await g(`${R} && ${R}.def.id === "sherutCabin"`); i++) { const o = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); if (o.length) { t.check("the curb offers the cities and Kilometer 101", /Jerusalem/.test(o.join()) && /Tel Aviv/.test(o.join()) && /101/.test(o.join()), o.join(" | ")); for (let k = 0; k < 3; k++) { await t.L(`(b => b && b.click())([...document.querySelectorAll("#dialog .opt")].find(b => /Tel Aviv/.test(b.textContent)))`); await t.frames(4); } } else { await t.tap(0); await t.frames(5); } }
    if (!await room("sherutCabin")) return; t.check("nothing to pay from the airport", await g(`ctx.sherut.debug.R.cur.pay`) === 0); await nap(); await t.until(`__lulu3d.ctx.town.id === "telaviv" && __lulu3d.state === "footRun"`, "in Tel Aviv", 90000);
  },
};
