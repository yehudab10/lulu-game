// 🎓 COUSIN DUDI, the honest road (features/richcrime — roadmap 94 b): he's in the Kollege's hall; five questions; 214 pigeons; the dean's table;
// a term; Assistant Professor of Birds, who comes to court for her, or a flooded library.
const kit = require("../lib/richcrime.js");
module.exports = {
  name: "richcrimecousin", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,storefronts,careers,kollege,richcrime,pins,pets,react,power,scandal,atmos,community,fedprison",
  save2d: { totalCoins: 30000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] }, save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const K = kit(t), { g, D, step, toOpts, pick, drain, pic, act } = K, RT = "window.__interiors.room"; if (!await K.midwood()) return; await g(`(${D}.reset(), ${D}.FORCE.holy = false, true)`); await K.hour(12);
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), at = (x, z, fx, fz) => g(`(() => { const o = ${RT}.lulu.obj; o.position.x = ${x}; o.position.z = ${z}; o.rotation.y = Math.atan2(${fx} - ${x}, ${fz} - ${z}); return true; })()`), I = () => g(`ctx.richcrime.cousin`);
    const room = id => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "${id}"`, "inside " + id, 60000), hall = async () => { await g(`(window.__interiors.room && window.__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 20000); await t.L(`import("./js/features/careers/kollege/index.js").then(m => (m.kollege.debug.claim(), m.kollege.debug.enterNow()))`); await room("kollege"); await t.frames(20); };
    const meet = async () => { await at(-0.9, -3.0, -0.15, -3.55); await t.frames(8); await act(); };
    const dean = async rules => { for (let i = 0; i < 14; i++) { const o = await toOpts(); if (!o) return; const r = rules.find(([re]) => o.some(x => re.test(x))); if (!r) return o; await pick(r[1]); if (r[2]) await pic(r[2], 10); } };
    await step("he's in the hall", async () => {
      await hall(); t.check("🎓 cousin Dudi stands in the Kollege's hall", await g(`!!${RT}.byId.rcDudi`)); await meet(); await t.frames(16); await pic("dudi-hi", 10); const o = await toOpts(); t.check(`🎓 what do we do first? (${JSON.stringify(o)})`, !!o && o.length === 5 && /studying/.test(o[0]) && /dean/.test(o[3])); await pic("dudi-ask", 10);
    });
    await step("the honest road", async () => {
      await pick(/dean/); await toOpts(); t.check("🎓 not with nothing: he says so himself", K.said.some(x => /With what/.test(x)), JSON.stringify(K.said.slice(-3))); await pick(/studying/);
      const right = [/Paris/, /56\. Five/, /Shakespeare/, /Heat\./, /Four\. Like/, /212\./]; for (let i = 0; i < 5; i++) { const o = await toOpts(); if (!i) await pic("dudi-study", 10); const r = right.find(q => (o || []).some(x => q.test(x))); t.check(`📓 question ${i + 1} has an answer that sticks`, !!r, JSON.stringify(o)); if (r) await pick(r); }
      let o = await toOpts(); t.check("📓 he knows five things", (await I()).know === 5); await pick(/all day/); await pick(/What birds/); o = await toOpts(); t.check("🐦 214 pigeons is an activity", (await I()).act === "birds");
      const c0 = await coins(); await g(`(${D}.FORCE.rolls = [0.1], true)`); await pick(/dean/); await K.until(`!!__lulu3d.ctx.richcrime.debug.cousin.G.scene`, "at his table"); await t.frames(20); await pic("dudi-dean", 12); await dean([[/Let him answer/, /Let him answer/], [/Just him/, /Just him/]]); await drain(90);
      t.check("🎓 in, and it cost nothing", (await I()).stage === "in" && await coins() === c0, JSON.stringify(await I())); t.check("🎓 the hall is itself again", await g(`!${D}.cousin.G.scene && !${RT}.camFn && !${RT}.lock`));
    });
    await step("a term", async () => {
      await g(`(${D}.FORCE.rolls = [0.1, 0.1, 0.1, 0.1, 0.1, 0.1], ${D}.days(4), true)`); t.check("🐦 honest and prepared: Assistant Professor of Birds", (await I()).stage === "wonder", JSON.stringify(await I())); await hall(); await at(-0.6, -2.4, -0.15, -3.55); await t.frames(30); await pic("dudi-prof", 10);
      const ev = await t.L(`import("./js/features/law/court.js").then(m => { const e = m.EVENT_HOOKS.map(h => { try { return h({ charges: ["JAYWALKING"] }, { solo: true }); } catch (x) { return null; } }).find(e => e && e.id === "rcDudi"); return e ? { n: e.nudge, p: e.lines.map(l => l.p), w: !!m.WITNESSES.rc_dudi() } : null; })`); t.check(`⚖️ he comes to court for her (${JSON.stringify(ev)})`, !!ev && ev.n === "help" && ev.w);
      await g(`(${D}.reset(), ${D}.cousin.C(), Object.assign(${D}.S.cousin, { stage: "in", know: 1, act: "birds", since: 0 }), ${D}.FORCE.rolls = [0.99, 0.5], ${D}.days(4), true)`); t.check("🌊 unprepared, it can end in a flooded library, a bill and page one", (await I()).stage === "cart" && await g(`${D}.LOG.some(l => l.ev === "story" && /FLOODS/.test(l.head))`)); await g(`(${D}.reset(), true)`);
    });
    await step("given, and called away before his answer", async () => {
      await g(`(${D}.reset(), ${D}.cousin.C(), Object.assign(${D}.S.cousin, { stage: "apply", know: 5, act: "birds" }), true)`); await hall(); await meet(); await toOpts(); const c0 = await coins();
      await pick(/dean/); await K.until(`!!__lulu3d.ctx.richcrime.debug.cousin.G.scene`, "at his table"); await t.frames(20); await dean([[/Let him answer/, /Let him answer/]]); await pick(/A chair/); await t.frames(10); const c1 = await coins();
      await hall(); await meet(); await toOpts(); await g(`(${D}.FORCE.rolls = [0.99], true)`); await pick(/dean/); await K.until(`!!__lulu3d.ctx.richcrime.debug.cousin.G.scene`, "at his table"); await t.frames(20); const left = await dean([[/Let him answer/, /Let him answer/]]); await drain(90);
      t.check("🪑 the chair is paid once, he remembers it, and doesn't ask again", c1 === c0 - 300 && !left && await coins() === c1 && await g(`(c => c.tries === 1 && c.gift === 0 && c.given == null)(${D}.S.cousin)`), JSON.stringify([c0, c1, await coins(), left, await I()]));
    });
    t.check("no errors", !await g(`${D}.cousin.G.err || ${D}.studio.G.err`), await g(`${D}.cousin.G.err || ${D}.studio.G.err || ""`));
  },
};
