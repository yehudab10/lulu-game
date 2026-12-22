// 🚇 THE Q STOPS AT TIMES SQUARE-ISH (ci/timessq): from Midwood, staying on past Broadway · Gelt St, up the stairs into the square — and home from there.
const trip = require("../lib/qtrip.js"), tsq = require("../lib/tsq.js");
module.exports = { name: "timessqtrain", viewport: { width: 844, height: 390 }, query: "&enable=town,useit,foot,homes,atmos,cars,manhattan,wallst,qtrain,interiors,pins,timessq",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), D = q.D, d = `${D}.CAR.rt.data`;
    if (!await q.midwood()) return;
    await q.board("manhattan", "a"); if (!await q.car("manhattan")) return t.check("ride", false, await q.err());
    await q.skip(24); if (!await t.until(`/STAY ON → TIMES SQ/.test(${d}.hot.label())`, "stay on is offered", 60000)) return; await t.frames(4); await t.tap(0);
    await g(`(${d}.t = 35.5, true)`); if (!await t.until(`${d}.to === "timessq"`, "on past Gelt Street", 60000)) return; await t.frames(10); await g(`(${d}.t = 15, true)`);
    if (!await q.there("up in the square")) return t.check("there", false, await q.err()); await t.frames(20);
    t.check("she comes up in the square, nothing in her way", await g(`(() => { const p = ctx.manhattan.toLocal(ctx.foot.pos.x, ctx.foot.pos.z); return ctx.timessq.in() && p.z > 235 && p.z < 256 && p.x > -76 && p.x < -70; })()`), JSON.stringify(await q.at()));
    const free = await t.L(`import("./js/features/qtrain/data.js").then(m => { const s = m.STOPS.find(x => x.id === "timessq").stair, T = __lulu3d.ctx.timessq.debug.T; return T.P.cols.filter(([x, z, r]) => Math.abs(x - s.x) < 0.95 + r && z > s.z - 1.5 - r && z < s.z + 5.6 + r).map(c => c.map(v => +v.toFixed(1))); })`);
    t.check("the stairs' patch of pavement is clear", !free.length, JSON.stringify(free));
    t.check("✋ goes back down", /RIDE THE Q/.test(await q.label()), await q.label()); await q.use(); if (!await q.car("manhattan")) return; await q.skip(12); if (await t.until(`/STAY ON → BROOKLYN/.test(${d}.hot.label())`, "stay on for Brooklyn", 60000)) { await t.tap(0); await g(`(${d}.t = 15.8, true)`); await t.until(`${d}.to === "home"`, "on to Brooklyn", 60000); await t.frames(10); await q.skip(35); t.check("home", await q.home() && !(await q.err()), await q.err()); }
    t.check("gone with Manhattan", await g(`!ctx.timessq.debug.T.P`)); t.check("nothing threw", !(await tsq(t).err()), await tsq(t).err());
  } };
