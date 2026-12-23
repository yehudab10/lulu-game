// 🎭 THE PEOPLE ON THE TRAIN (roadmap 87 step 3, ci/subway): most trains nobody special, one in three somebody, once in a long while a
// legend; the same person for everybody on that departure; on Shabbos only the ones who sell, play and cook nothing; ✋ → a question, an
// answer, remembered; into the next car = other people, the ride goes on; a question open at her stop doesn't throw her off mid-word.
const trip = require("../lib/subway.js");
module.exports = {
  name: "subwayacts", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,law,manhattan,qtrain,interiors,react,subway",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), A = `ctx.subway.debug.acts`, R = `__lulu3d.ctx.subway.debug.RIDING`, C = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const s = await g(`(() => { const { castOf, ACTS } = ${A}, n = { none: 0, odd: 0, rare: 0, legend: 0 }, ids = new Set(); let bad = 0; for (let i = 0; i < 6000; i++) { const a = castOf("m1." + i, i % 24); n[a ? a.tier : "none"]++; if (a) ids.add(a.id); const h = castOf("m1." + i, 12, true); if (h && !h.holy) bad++; if ((castOf("m1." + i, i % 24) || {}).id !== (a || {}).id) bad++; } return { n, ids: ids.size, all: ACTS.length, bad, shape: ACTS.filter(a => !(a.hi.length === 3 && a.opts.length === 3 && a.opts.every(o => o[0] && o[1] && o[2].length) && a.again && a.label && a.ask)).map(a => a.id) }; })()`);
    t.check("most trains nobody, one in three somebody, a legend once in a long while, each of them some time", s.n.none > 3100 && s.n.odd > 1600 && s.n.rare > 350 && s.n.rare < 800 && s.n.legend > 40 && s.n.legend < 200 && s.ids === s.all && s.all >= 24, JSON.stringify(s));
    t.check("the same for everybody, and on Shabbos nobody sells, plays or cooks", s.bad === 0 && !s.shape.length, JSON.stringify(s.shape));
    if (!await q.midwood()) return;
    await g(`(${A}.DBG.act = "pigeon", true)`); await q.station("KINGS HWY"); await q.train("KINGS HWY", 1); await q.use(); if (!await q.car()) return t.check("car", false, await q.err());
    const c0 = await C(); await t.frames(60); await t.until(`${R}.rt && ${R}.rt.near && ${R}.rt.near.id === "act"`, "✋ is the inspector's, from her seat", 8000);
    t.check("✋ Show the pigeon", /pigeon/i.test(await t.L(`(document.querySelector("#prompt") || document.body).textContent`)));
    await t.tap(0); if (!await q.answer(/Salute/)) return; await t.frames(30);
    t.check("she answered, and it's remembered; no coins in it", await g(`ctx.subway.debug.S3.met.pigeon === 1`) && await C() === c0);
    t.check("the street talks about him", await g(`ctx.react.debug.LINES.filter(l => /pigeon with a badge/.test(l.line) && l.when()).length === 1 && !ctx.react.debug.LINES.some(l => /gold suit/.test(l.line) && l.when && l.when())`));
    // into the next car: other people, the same train
    await t.until(`!${R}.rt.data.stage.busy`, "the scene ends", 20000); await g(`(${A}.DBG.act = null, true)`); const k0 = await g(`ctx.subway.debug.RIDING.now.key`);
    await g(`(window.__rt = ctx.subway.debug.RIDING.rt, window.__rt.data.stage.stand(), window.__rt.hots.find(h => h.id === "next-1").action(), true)`);
    const hop = await t.until(`${R}.rt && ${R}.rt !== window.__rt && ${R}.rt.ready && ${R}.rt.data.N.car === 1 && __lulu3d.state === "interior"`, "in the next car", 20000);
    t.check("into the next car: the same train, nobody special, on her feet", hop && await g(`(() => { const N = ctx.subway.debug.RIDING; return N.now.key === "${k0}" && !N.rt.data.stage.act && N.rt.data.up; })()`)); if (!hop) return;
    await q.at(0.97); if (!await q.street()) return; t.check("off at Avenue M as ever", await g(`ctx.subway.debug.RIDING.last === "AVENUE M"`));
    // a question open at her stop: the doors wait, then she rides on to the next
    await g(`(${A}.DBG.act = "map", true)`); await q.station("KINGS HWY"); await q.train("KINGS HWY", 1); await q.use(); if (!await q.car()) return t.check("car 2", false, await q.err());
    await q.at(0.9); await g(`(ctx.subway.debug.RIDING.rt.hots.find(h => h.id === "act").action(), true)`); await t.frames(10); await t.until(`${R}.rt.data.held === true`, "at her stop, mid-question", 20000);
    t.check("not thrown off in the middle of a word", await g(`!!ctx.subway.debug.RIDING.rt && !ctx.subway.debug.RIDING.rt.leaving`));
    if (!await t.until(`${R}.now && ${R}.now.to.name === "AVENUE J"`, "on to the next stop", 30000)) return; if (!await q.answer(/right way up/)) return;
    await q.at(0.97); if (!await q.street()) return; t.check("off at Avenue J", await g(`ctx.subway.debug.RIDING.last === "AVENUE J"`));
    // the long ride: the next car keeps the ride's own time
    await g(`(${A}.DBG.act = "owner", ctx.qtrain.debug.board("manhattan", "acts"), true)`); const D = `__lulu3d.ctx.qtrain.debug`; if (!await q.car2()) return; await t.frames(40);
    t.check("the man in the gold suit, on the way to Manhattan", await g(`ctx.qtrain.debug.CAR.rt.data.stage.act.id === "owner"`)); await g(`(window.__rt = ctx.qtrain.debug.CAR.rt, window.__rt.data.t = 15, window.__rt.data.stage.stand(), window.__rt.hots.find(h => h.id === "next1").action(), true)`);
    t.check("the next car, the ride goes on from where it was", await t.until(`${D}.CAR.rt && ${D}.CAR.rt !== window.__rt && ${D}.CAR.rt.ready && ${D}.CAR.rt.data.t > 14.9 && __lulu3d.state === "interior"`, "in the next car", 30000));
    await g(`(ctx.qtrain.debug.CAR.rt.data.t = 35, true)`); t.check("up on Broadway", await q.there(), await g(`ctx.qtrain.debug.Q.err`));
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
