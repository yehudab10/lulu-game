// 🎹🛸 THE PIANO AND THE CAR THAT FLIES (features/bigjobs + features/roadster; polish-connect part 16): what hangs on her hook goes up with her and comes down on a chord (the trailer
// stood on the road under a flying car), a soft landing is cheaper than a hard one; the cakes in the car feel a hard landing; and people who should notice such a car do.
module.exports = {
  name: "bigjobsair", viewport: { width: 844, height: 390 }, query: "&enable=roadster,dealers,moves,play,foot,cars,town,bigjobs,regulars,outwork,atmos,law,garage", minutes: 2,
  save2d: { totalCoins: 5000, ownedSkins: ["pink", "tushla_luft"], selectedSkin: "tushla_luft" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, F = "ctx.roadster.debug.fly", J = "ctx.play.jump", D = "ctx.bigjobs.debug", W = "__lulu3d.";
    await g(`(L3.startRun({ mode: "cruise", quick: true, s: 5200 }), true)`); await t.frames(10);
    await g(`(() => { if (ctx.foot.active) ctx.foot.drive({ own: true, x: ctx.car.pos.x, z: ctx.car.pos.z, h: ctx.car.h }); const p = ctx.world.road.point(5200, 1.75, {}); ctx.car.teleport ? ctx.car.teleport(5200, 1.75) : 0; ctx.traffic.cars.slice().forEach(c => { if (Math.abs(c.s - ctx.car.s) < 260) c.speed = 0, c.x += 60; }); return 1; })()`); await t.until(`${W}state === "playing"`, "driving", 20000);
    await g(`(${D}.F.holy = false, ${D}.take("piano"), Object.assign(ctx.bigjobs.job, { step: "tow", tied: [true, true, true, true], tune: 0.9 }), true)`); 
    // (nothing to run into: the road bends, nobody steers, and the lamp post at the side took its own 0.13 off the tuning and now and then a strap with it, before she was ever up)
    const clear = () => g(`(ctx.world.activeChunks().forEach(ch => (ch.colliders || []).forEach(c => { c.off = true; })), true)`); await clear();
    await t.hold(7, 1); await t.frames(30); await clear(); await t.frames(30); t.check("the piano is behind her, on the road", await g(`!!${D}.TOW.g && ${D}.TOW.g.position.y === 0`));
    await g(`(${F}.F.T.air = 1, true)`); await t.hold(5, 1); let top = 0, gap = 0; for (let i = 0; i < 14; i++) { if (i % 4 === 0) await clear(); await t.frames(4); const q = await g(`[${D}.TOW.g.position.y, ${J}.y]`); top = Math.max(top, q[0]); gap = Math.max(gap, q[1] - q[0]); } await t.shot("up"); t.check(`up she goes, and the piano with her: ${top.toFixed(1)} m`, top > 1.8 && gap < 2.2, `${top} ${gap}`);
    await t.hold(5, 0); await t.until(`!${W}${J}.pilot && ${W}${D}.TOW.g.position.y === 0`, "both down", 20000); await t.frames(4); const j = await g(`ctx.bigjobs.job.tune`), d = await g(`${D}.LOG.filter(l => l.ev === "down").length`); t.check("it comes down on a chord: the tuning hears it, and it isn't ruined", d >= 1 && j < 0.9 && j > 0.55, j + " " + await g(`JSON.stringify(${D}.LOG.filter(l => l.ev === "knock").map(l => [l.why, l.k]))`)); await t.hold(7, 0);
    const T = await t.L(`Promise.all([import("./js/features/regulars/data.js"), import("./js/features/outwork/data.js"), import("./js/features/bigjobs/data.js")]).then(([a, b, c]) => [a.PEOPLE.zelda.luft.length, a.PEOPLE.doc.luft.length, b.PARADE.luft.length > 10, c.PIANO.fly.length, c.PIANO.landed.length])`); t.check("the fare, the dentist and the Marshal have something to say about it", T.every(Boolean), JSON.stringify(T));
    // the cakes in the car
    await g(`(${D}.drop(), ${D}.take("wedding"), Object.assign(ctx.bigjobs.job, { got: { sweet: "car" } }), true)`); await t.frames(10); await t.L(`import("./js/core/ctx.js").then(m => (m.emit("roadster:land", { g: "soft", v: 4, t: 2, top: 4 }), 1))`); const d0 = await g(`ctx.bigjobs.job.dent`); await t.L(`import("./js/core/ctx.js").then(m => (m.emit("roadster:land", { g: "hard", v: 14, t: 2, top: 5 }), 1))`); t.check("forty cakes feel a hard landing, not a soft one", d0 === 0 && await g(`ctx.bigjobs.job.dent`) === 1);
    t.check("nothing threw", !await g(`${D}.err()`), await g(`${D}.err()`));
  },
};
