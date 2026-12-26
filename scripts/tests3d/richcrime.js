// 🦺 COMMUNITY SERVICE (features/richcrime — roadmap 94 c), the law's side: a real trial → the judge offers hours instead of the fine → out of the
// courthouse; nobody turning up = a letter, then a warrant; paying the fine after all costs what is left of it.
const kit = require("../lib/richcrime.js");
module.exports = {
  name: "richcrime", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,react,power,scandal,community,richcrime,pins,pets,banter,atmos,shabbos,seasons",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const K = kit(t), { g, D, step, toOpts, pick, drain, said, pic, stand } = K; if (!await K.midwood()) return;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), P = () => g(`(() => { const W = ${D}.W; return W.g && W.place ? { x: W.place.x, z: W.place.z, h: W.place.h, boss: !!W.boss, front: W.dir(0, 1.3) } : null; })()`);
    await g(`(${D}.reset(), ${D}.FORCE.holy = false, true)`); await K.hour(11);

    await step("the trial", async () => {
      await g(`(ctx.law._dbg.FORCE.quietCourt = true, ctx.law._dbg.FORCE.verdict = "fine", ${D}.FORCE.rolls = [0.1], ctx.law.arrest(["RECKLESS DRIVING", "FLEEING THE SCENE"], { skipCinematic: true }))`);
      await t.until(`!!document.querySelector("#lawCourtBtn")`, "the cell", 60000); await t.frames(30); await t.L(`document.querySelector("#lawCourtBtn").click()`);
      await t.until(`__lulu3d.state === "lawCourt"`, "to court", 60000); let o = null, c0 = 0;
      for (let i = 0; i < 140 && !(o && /vest/.test(o.join())); i++) { o = await toOpts(4); if (o && !/vest/.test(o.join())) { await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => !/💰|costs/.test(b.textContent)) || document.querySelector("#dialog .opt"); b.click(); b.click(); return true; })()`); o = null; } await t.frames(8); }
      t.check(`⚖️ the judge offers the vest instead of the fine (${JSON.stringify(o)})`, !!o && /Take the vest \(\d+ hours\)/.test(o[0]) && /Pay the fine/.test(o[1])); if (!o) return;
      await pic("richcrime-judge", 20); c0 = await coins(); await pick(/Take the vest/);
      for (let i = 0; i < 80 && await g(`ctx.state`) === "lawCourt"; i++) { await K.next(); await t.frames(8); }
      t.check("⚖️ nothing was paid", await coins() === c0, `${c0} → ${await coins()}`); t.check("⚖️ the hours are on her", await g(`!!ctx.richcrime.service && ctx.richcrime.service.hours >= 8`)); t.check("⚖️ …and it is a conviction all the same", await t.L(`import("./js/core/save.js").then(m => m.shared.get().convictions)`) === 1);
      await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "out of the courthouse", 60000); if (await g(`ctx.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.frames(40);
    });
    await step("nobody turned up · the way out", async () => {
      await g(`(${D}.reset(), ${D}.give(140, []), ctx.law.warrants.length, ${D}.days(2), true)`); t.check("🦺 two days: Mrs. Wasserman writes", await g(`${D}.LOG.filter(l => l.ev === "letter").length >= 2 && !!ctx.richcrime.service`)); await g(`(${D}.days(3), true)`); t.check("🦺 five: it's a charge, and the service is over", await g(`!ctx.richcrime.service && ctx.law.warrants.some(c => /SKIPPING COMMUNITY/.test(c))`));
      await g(`(${D}.reset(), ${D}.give(140, []), ${D}.S.svc.done = 9, true)`); const c0 = await coins(), h = await g(`ctx.richcrime.service.hours`); await g(`ctx.phone.open && ctx.phone.open()`); await g(`(ctx.phone.openPhone("messages"), 1)`); await t.frames(12); const tap = await t.L(`(b => (b && b.click(), !!b))([...document.querySelectorAll("button.lp-row, .btn.lp-row")].find(b => /Community service/.test(b.textContent)))`); await t.frames(12); const pg = await t.L(`(p => (p ? p.parentElement.textContent : ""))(document.getElementById("rcSaid"))`); t.check("🦺 the page on the phone says it in words", tap && /hours/.test(pg) && !/\[object|undefined/.test(pg), pg.slice(-120)); await g(`(ctx.phone.closePhone(), 1)`); const line = await g(`${D}.payOut ? ${D}.payOut() : ""`); t.check(`🦺 paying after all costs what is left of the fine (${c0} → ${await coins()})`, !await g(`ctx.richcrime.service`) && c0 - await coins() === Math.ceil(140 * (1 - 9 / h)), line);
      await g(`(${D}.reset(), true)`);
    });
    t.check("no errors at the site", !await g(`${D}.W.err`), await g(`${D}.W.err || ""`));
  },
};
