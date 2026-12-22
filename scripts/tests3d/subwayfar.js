// 🚉 THE STATIONS PAST MIDWOOD (roadmap 87 step 2, ci/subway): Broadway · Gelt St — no train: ✋ GO IN, down the stairs, two coins, the
// platform, the real timetable's train, home, nothing more to pay; a train there: ✋ is the ride, as ever, and which way is asked; the
// hall leads back to the street. Coney Island (subwayfarconey): the terminal, one way, over the turnstile, a run for a standing train.
const trip = require("../lib/subway.js");
const make = coney => ({
  name: coney ? "subwayfarconey" : "subwayfar", viewport: { width: 844, height: 390 },
  query: "&enable=town,useit,foot,homes,atmos,cars,law,cityhall,manhattan,timessq,qtrain,coney,interiors,pins,subway",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), H = `__lulu3d.ctx.subway.debug.station.HERE.rt`, C = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const go = (fn, a) => g(`(window.__r = null, ctx.subway.debug.station.${fn}(ctx.subway.debug.station.HERE.rt, ${a}).then(v => window.__r = { v }), true)`);
    const home = () => t.until(`__lulu3d.ctx.town.id === "midwood" && __lulu3d.state === "footRun" && !__lulu3d.ctx.${coney ? "coney" : "qtrain"}.debug.Q.to`, "home in Midwood", 120000);
    if (!await q.midwood()) return;
    await g(`(ctx.subway.debug.station.DBG.cop = null, true)`);
    // the timetable: every way's train stands a good part of the time, and never for more than one turn away
    const T = await g(`(() => { const f = ctx.subway.debug.farAt; let here = 0, worst = 0, jump = 0, z = null; for (let i = 0; i < 4000; i++) { const r = f("manhattan", -1, 1e9 + i * 0.1); here += r.here ? 1 : 0; worst = Math.max(worst, r.eta); if (z != null && r.on && Math.abs(r.z - z) > 6 && z < 90) jump++; z = r.z; } return { here: here / 4000, worst, jump }; })()`);
    t.check("a train stands there about four minutes in ten, never more than half a minute off, and never jumps", T.here > 0.35 && T.here < 0.5 && T.worst < 30 && T.jump === 0, JSON.stringify(T));
    if (coney) {
      if (!await q.far("coney")) return;
      const c0 = await C(); await q.farTrain("coney", -1, 14);
      await g(`(() => { const o = ctx.coney.origin, F = ctx.foot.debug.F; F.pos.set(o.x + 1, 0, o.z - 10); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(4);
      t.check("no train: ✋ GO IN at the terminal", /GO IN/.test(await q.label()), await q.label()); await q.use(); if (!await q.hall()) return t.check("hall", false, await q.err());
      t.check("one way out of here: home", await g(`(() => { const w = ctx.subway.debug.station.HERE.v.ways; return !!w[0] && !w[1] && w[0].sign === "BROOKLYN"; })()`));
      await g(`(ctx.subway.debug.station.DBG.blind = true, true)`); await go("evade", `"hop", 2`); await t.until(`window.__r`, "over", 20000); t.check("over the turnstile here too", await g(`ctx.subway.debug.station.HERE.rt.data.in === true`) && await C() === c0);
      await q.farTrain("coney", -1); await g(`(ctx.subway.debug.station.up(ctx.subway.debug.station.HERE.rt, 0, true), true)`);
      t.check("a run for the train that stands there: straight on", await t.until(`__lulu3d.ctx.coney.debug.CAR.rt && __lulu3d.ctx.coney.debug.CAR.rt.data.riders && __lulu3d.state === "interior"`, "on the train", 60000)); await g(`(ctx.coney.debug.CAR.rt.data.t = 32, true)`);
      t.check("home, nothing paid", await home() && await C() === c0, String(await C()));
    } else {
      if (!await q.far("manhattan")) return;
      const c0 = await C(); await q.farTrain("manhattan", -1, 6); // (…and none the other way either)
      for (let i = 0; i < 60 && !/GO IN/.test(await q.label()); i++) { await t.L(`import("./js/features/town/rail.js").then(m => (m.railSkip(0.7), true))`); await t.frames(2); }
      t.check("no train: ✋ GO IN at the stairs", /GO IN/.test(await q.label()), await q.label()); await q.use(); if (!await q.hall("down the stairs, in the hall")) return t.check("hall", false, await q.err());
      const v = await g(`(() => { const r = ctx.subway.debug.station.HERE.rt, d = r.data; return { under: d.under, signs: d.v.ways.map(w => w && w.sign), rows: d.v.board().length, who: d.agent.who, says: d.v.next() }; })()`);
      t.check("two ways, its own agent, the board", v.under && v.signs[0] === "BROOKLYN" && /TIMES/.test(v.signs[1]) && v.rows === 2 && v.who === "Mr. Nickelbaum" && /down|stairs/i.test(v.says), JSON.stringify(v));
      await go("tap", 0); await t.until(`${H}.data.in === true`, "through", 20000); t.check("two coins", await C() === c0 - 2);
      await q.farTrain("manhattan", -1, 8); await g(`(ctx.subway.debug.station.up(ctx.subway.debug.station.HERE.rt, 0), true)`); if (!await q.track()) return t.check("platform", false, await q.err());
      await q.farTrain("manhattan", -1); await t.frames(16); t.check("the train stands there, its doors open", await g(`(() => { const d = ctx.subway.debug.TRACK.rt.data; return d.here && d.k > 0.5 && d.train.visible && Math.abs(d.train.position.z) < 0.01; })()`));
      // back up to the street and down again to it
      await g(`(ctx.subway.debug.TRACK.rt.askLeave(), true)`); if (!await q.hall("up in the hall again")) return; t.check("she's inside the line still", await g(`ctx.subway.debug.station.HERE.rt.data.in === true`));
      await g(`(ctx.subway.debug.station.HERE.rt.leave(), true)`); t.check("up on Broadway", await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.manhattan.in() && __lulu3d.ctx.foot.phase === "walk" && Math.abs(__lulu3d.ctx.foot.obj.position.y) < 0.1 && __lulu3d.ctx.foot.obj.visible`, "on the sidewalk", 40000));
      await q.farTrain("manhattan", -1); await t.frames(4); t.check("a train there: ✋ is the ride", /RIDE THE Q/.test(await q.label()), await q.label());
      await g(`(() => { const s = ctx.foot.debug.interactables(); s.ent.act(); return true; })()`); if (!await q.answer(/Brooklyn/i)) return; const c1 = await C();
      if (!await q.car2()) return t.check("on", false, await g(`ctx.qtrain.debug.Q.err`)); t.check("two coins on the way down, as ever", await C() === c1 - 2, `${c1} → ${await C()}`);
      await g(`(ctx.qtrain.debug.CAR.rt.data.t = 34, true)`); t.check("home", await home());
    }
    t.check("nothing threw", !(await q.err()), await q.err());
  },
});
module.exports = make(false); module.exports.make = make;
