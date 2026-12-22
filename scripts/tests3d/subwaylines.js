// 🚇 THE CAR ON THE LINES THAT LEAVE TOWN (ci/subway): the same car on the way to Manhattan, two coins at the start, nothing more for staying
// on past the last station in town, and home again.
const trip = require("../lib/subway.js");
module.exports = {
  name: "subwaylines", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,law,manhattan,timessq,adspend,wallst,qtrain,coney,interiors,pins,subway",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), D = `__lulu3d.ctx.qtrain.debug`, C = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    if (!await q.midwood()) return;
    // on at Avenue M, inside, staying on past Avenue J: the bridge
    await q.station("AVENUE M"); await q.train("AVENUE M", 1); await q.use(); if (!await q.car()) return t.check("car", false, await q.err());
    t.check("two coins", await C() === 98, String(await C()));
    if (!await t.until(`/STAY ON → MANHATTAN/.test((document.querySelector("#prompt") || document.body).textContent)`, "✋ stay on → Manhattan", 30000)) return;
    await t.frames(20); await t.tap(0);
    if (!await t.until(`${D}.CAR.rt && ${D}.CAR.rt.data.riders && ${D}.CAR.rt.data.to === "manhattan" && __lulu3d.state === "interior"`, "on over the bridge", 60000)) return t.check("stay on", false, await g(`ctx.qtrain.debug.Q.err`));
    t.check("staying on costs nothing more, the ride in town is over", await C() === 98 && await g(`!ctx.subway.riding && !ctx.streetView && !ctx.useit.debug.station.ST.riding`), String(await C()));
    const d = await g(`(() => { const d = ctx.qtrain.debug.CAR.rt.data; return { car: !!d.car, riders: d.riders.length, talker: !!d.talker }; })()`); t.check("the same car", d.car && d.riders > 0 && d.talker, JSON.stringify(d));
    // the companies' cards over the windows: this week's, the same for everybody on this departure
    const ad = await g(`(() => { let n = 0; ctx.qtrain.debug.CAR.rt.set.scene.traverse(o => { if (o.name === "SubwayCard") n++; }); const a = ctx.adspend.cards(4, "x").map(c => c.lines[0]).join(), b = ctx.adspend.cards(4, "x").map(c => c.lines[0]).join(); return { n, same: a === b && a.length > 3 }; })()`); t.check("this week's companies hang over the windows", ad.n >= 3 && ad.same, JSON.stringify(ad));
    await t.frames(20); await t.stick(0, -1); await t.frames(16); await t.stick(0, 0); t.check("the stick stands her up here too", await g(`ctx.qtrain.debug.CAR.rt.data.up === true`));
    await g(`(ctx.qtrain.debug.CAR.rt.data.t = 34, true)`);
    if (!await t.until(`__lulu3d.ctx.manhattan.in() && __lulu3d.state === "footRun" && !${D}.Q.to && __lulu3d.ctx.foot.phase === "walk"`, "up on Broadway", 120000)) return;
    // home: two coins, and with none she still gets home
    await t.L(`import("./js/core/save.js").then(m => (m.wallet.spend(m.wallet.coins), true))`);
    await g(`(ctx.qtrain.debug.board("home", "t"), true)`); await t.until(`${D}.CAR.rt && ${D}.CAR.rt.data.riders && __lulu3d.state === "interior"`, "in the train home", 60000);
    t.check("no coins: she rides all the same, and it's remembered", await g(`ctx.subway.debug.S3.owes === 1`)); await g(`(ctx.qtrain.debug.CAR.rt.data.t = 34, true)`);
    t.check("home", await t.until(`__lulu3d.ctx.town.id === "midwood" && __lulu3d.state === "footRun" && !${D}.Q.to`, "back in Midwood", 120000));
    t.check("nothing threw", !(await q.err()) && !(await g(`ctx.qtrain.debug.Q.err`)), await q.err());
  },
};
