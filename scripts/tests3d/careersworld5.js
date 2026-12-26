// 💼 CAREERS OUT IN THE WORLD, part 5 (ci/careers-world): 🛏️ THE ER BEDSIDE —
//   • a nurse's shift can send her INSIDE the hospital (the `bedside` call, `at: "home"`): the beacon is the front door
//   • walking in: a patient lies on the triage bay's gurney, his drawn chart at the foot; ✋ Bed four → he says hello, the chart
//     comes up beside the dialogue, his question (the answer is on the chart), then THREE WRAPS on the drawn ring — each good
//     one a white band on his ankle / hand; the chart pick + the wraps = well / okay / bad, counted as the call
//   • her LICENCE TEST is the same bed (the nurse's `examPlay: "bedside"`): a pass = the exam on her record (the licence's wait)
// --shots: the bed with its chart; the chart sheet + his question; the ring mid-wrap.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react";
module.exports = {
  name: "careersworld5",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const C = `ctx.careers`, D = `ctx.careers.debug`, BS = `ctx.careers.debug.bedside`, R = `window.__interiors.room`;
    const shots = async name => {
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(3);
    };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon")), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.K.force.cert = true, ${D}.K.quiet = true, true)`);
    const st = () => g(`ctx.state`);
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const closeAll = async () => { for (let i = 0; i < 40 && await g(`!!ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(3); } };
    const enter = async () => {
      await onFoot();
      await g(`(() => { const sp = ctx.civic.spot("hospital"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.civic.enter("hospital")`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hospital"`, "inside the hospital", 60000);
    };
    const leave = async () => {
      await closeAll();
      await t.frames(10);
      for (let i = 0; i < 60 && await st() !== "footRun"; i++) {
        if (i % 12 === 0) await g(`(${R} && ${R}.leave && ${R}.leave(), true)`);
        const lv = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /Leave/.test(b.textContent)); if (b) { b.click(); b.click(); } return !!b; })()`);
        if (!lv) await t.tap(0);
        await t.frames(4);
      }
      await t.until(`__lulu3d.state === "footRun"`, "back out (footRun)", 30000);
      await t.frames(6);
    };
    const shift = async pick => {
      await g(`(() => { ${D}.end("walked"); if (!${C}.has("nurse")) ${D}.hire("nurse"); const rec = ${D}.S().roles.nurse; rec.rank = 2; ${D}.ledger().by = {}; return ${D}.start("nurse", 99); })()`);
      await t.frames(4);
      await g(`(() => { const s = ${D}.S().shift; s.calls = [{ id: "bedside", pick: ${pick} }, { id: "thumb", pick: 3 }]; s.i = 0; s.res = []; ${D}.K.tgt = null; return true; })()`);
      return g(`${C}.onShift()`);
    };
    await onFoot();

    await step("bed four: the call is inside the hospital", async () => {
      if (await shift(11) !== "nurse") { t.check("on shift as a nurse", false); return; }
      const tg = await g(`(() => { const t = ${D}.target(), h = ctx.town.spot("hospital"); return t && { inside: t.inside, label: t.label, d: Math.hypot(t.x - h.x, t.z - h.z) }; })()`);
      t.check("🏥 the beacon is the hospital's front door (inside: the room plays it)", !!tg && tg.inside === "hospital" && tg.d < 1 && /bed four/.test(tg.label), JSON.stringify(tg));
      if (!await enter()) return;
      const sg = await t.until(`!!__lulu3d.ctx.careers.debug.bedside.BS.rec && !!__lulu3d.ctx.careers.debug.bedside.BS.chart`, "the patient on the gurney", 10000);
      t.check("🛏️ walking in: a patient lies on the gurney, his chart at the foot", sg);
      const pose = await g(`(() => { const o = ${BS}.BS.rec.p.obj; return { x: o.position.x, y: o.position.y, z: o.position.z, rx: o.rotation.x, hot: !!${R}.hots.find(h => h.id === "bed4") }; })()`);
      t.check("🛏️ …lying on his back on the gurney, ✋ Bed four", Math.abs(pose.rx + Math.PI / 2) < 0.01 && pose.x > 6.8 && pose.y > 0.7 && pose.hot, JSON.stringify(pose));
      await g(`(() => { const rt = ${R}; rt.lulu.obj.position.set(5.2, 0, 1.6); return true; })()`);
      await t.frames(30);
      await shots("bedside-bed");
      // played: the chart pick on screen (not forced), the wraps forced to 3 good
      await g(`(${BS}.BS.force.wraps = 3, ${D}.K.quiet = false, true)`);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "bed4"); rt.use(h); return true; })()`);
      // through his hello, to the question with the chart beside it
      let opts = [];
      for (let i = 0; i < 60; i++) { opts = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); if (opts.length) break; if (await g(`!!ctx.dialogOpen`)) await t.tap(0); await t.frames(5); }
      t.check("📋 he asks his question, the chart comes up beside it", opts.length >= 3 && await t.L(`!!document.querySelector("#careersSheet.on")`), JSON.stringify(opts));
      await t.frames(12); await shots("bedside-chart");
      const well = await g(`${BS}.BS.pat.opts.find(o => o.q === "well").t`);
      await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => b.textContent.includes(${JSON.stringify(well)})); if (b) { b.click(); b.click(); } return !!b; })()`);
      // his answer, then the ring
      let ring = false;
      for (let i = 0; i < 60 && !ring; i++) { ring = await t.L(`!!document.querySelector("#careersRing.on")`); if (!ring && await g(`!!ctx.dialogOpen`) && !await t.L(`document.querySelectorAll("#dialog .opt").length`)) await t.tap(0); await t.frames(4); }
      t.check("🩹 the bandage: the drawn ring comes up", ring);
      if (ring) { await t.frames(6); await shots("bedside-ring"); }
      for (let i = 0; i < 80 && await g(`(${D}.S().shift || {}).i === 0`); i++) { if (await g(`!!ctx.dialogOpen`) && !await t.L(`document.querySelectorAll("#dialog .opt").length`)) await t.tap(0); await t.frames(6); }
      const res = await g(`(${D}.S().shift || {}).res`);
      t.check("🛏️ the right answer (on the chart) + three snug wraps = a good call", JSON.stringify(res) === JSON.stringify(["well"]), JSON.stringify(res));
      t.check("🩹 three white bands on him", await g(`${BS}.BS.bands.length`) === 3);
      t.check("📋 the chart + the ring are put away", !await t.L(`!!document.querySelector("#careersSheet.on") || !!document.querySelector("#careersRing.on")`));
      await t.frames(20); t.check("…and nothing unseen of the ring goes on eating taps in the middle of the screen", await t.L(`(() => { const e = document.querySelector("#careersRing"); if (!e) return true; const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !(q && e.contains(q)); })()`));
      t.check("📟 the next call is out in town (not inside)", await g(`(() => { const t = ${D}.target(); return !!t && !t.inside; })()`));
      await closeAll();
      await g(`(${D}.K.quiet = true, true)`);
      await leave();
    });

    await step("bed four: the wrong answer + a flappy wrap", async () => {
      if (await shift(12) !== "nurse") return;
      if (!await enter()) return;
      await t.until(`!!__lulu3d.ctx.careers.debug.bedside.BS.rec`, "the patient", 10000);
      await g(`(${BS}.BS.force.pick = "bad", ${BS}.BS.force.wraps = 1, true)`);
      await g(`(() => { const rt = ${R}, h = rt.hots.find(x => x.id === "bed4"); rt.use(h); return true; })()`);
      for (let i = 0; i < 80 && await g(`(${D}.S().shift || {}).i === 0`); i++) { await closeAll(); await t.frames(6); }
      const res = await g(`(${D}.S().shift || {}).res`);
      t.check("🍰 the answer the chart said no to = a bad call", JSON.stringify(res) === JSON.stringify(["bad"]), JSON.stringify(res));
      t.check("🩹 one band (one good wrap of three)", await g(`${BS}.BS.bands.length`) === 1);
      await g(`(${BS}.BS.force.pick = null, true)`);
      await leave();
      await g(`(${D}.end("walked"), true)`);
    });

    await step("the licence test is bed four", async () => {
      t.check("📝 the nurse's test is PLAYED at the bed", await g(`${D}.ROLES.nurse.examPlay === "bedside"`));
      await g(`(() => { ${D}.quit("nurse"); const s = ${D}.S(); delete s.exams.triage; delete s.tries.triage; delete s.past.nurse; return true; })()`);
      if (!await enter()) return;
      await g(`(${BS}.BS.force.pick = "well", ${BS}.BS.force.wraps = 2, true)`);
      await t.L(`import("./js/features/careers/engine.js").then(m => { const rt = window.__interiors.room, r = m.ROLES_FOR_TEST || null; window.__bsExam = m.EXAMS.bedside.book(rt, __lulu3d.ctx.careers.debug.ROLES.nurse, { person: rt.byId.receptionist }); return true; })`);
      for (let i = 0; i < 80 && !await t.L(`window.__bsDone`); i++) { await t.L(`(window.__bsExam && window.__bsExam.then(() => { window.__bsDone = true; }), true)`); await closeAll(); await t.frames(6); }
      const ex = await g(`${D}.S().exams.triage`);
      t.check("🎓 the right answer + two good wraps: passed, the licence on its way", !!ex && ex.ready > ex.at, JSON.stringify(ex));
      await g(`(${BS}.BS.force.pick = null, ${BS}.BS.force.wraps = null, true)`);
    });
  },
};
