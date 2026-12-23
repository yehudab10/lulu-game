// 👯 LOLA, who looks almost like her: her offer, who she is to be, two of them on one block (somebody counts), what comes of her.
const kit = require("../lib/richcrime.js");
module.exports = {
  name: "richcrimelola", viewport: { width: 390, height: 844 }, hasTouch: true, fast: process.argv.includes("--shots") ? false : undefined,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,react,power,scandal,community,richcrime,pins,pets,banter,atmos,shabbos,seasons",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const K = kit(t), { g, D, step, toOpts, pick, drain, said, pic, stand } = K; if (!await K.midwood()) return;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), P = () => g(`(() => { const W = ${D}.W; return W.g && W.place ? { x: W.place.x, z: W.place.z, h: W.place.h, boss: !!W.boss, front: W.dir(0, 1.3) } : null; })()`);
    await g(`(${D}.reset(), ${D}.FORCE.holy = false, true)`);

    const c = await g(`(() => { const s = ctx.civic.spot("court"); return { x: s.x, z: s.z }; })()`); await stand(c.x, c.z);
    await step("Lola", async () => {
      await g(`(${D}.give(150, ["RECKLESS DRIVING"]), true)`); await t.until(`(() => { const B = __lulu3d.ctx.richcrime.debug.lola.B; return !!B.p; })()`, "Lola by her lamppost", 20000); const q = await g(`(() => { const B = ${D}.lola.B, h = B.home.h; return { x: B.x, z: B.z, fx: B.x + Math.sin(h) * 1.5, fz: B.z + Math.cos(h) * 1.5 }; })()`);
      await stand(q.fx, q.fz, q.x, q.z); await t.frames(30); await K.act(); await t.frames(30); await pic("richcrime-lola", 40); const c0 = await coins(), o = await toOpts(); t.check(`👯 her offer (${JSON.stringify(o)})`, !!o && /Send Lola instead · \d+/.test(o[0]) && o.length === 4);
      await pick(/nothing like me/); await toOpts(); await pick(/Send Lola/); const h = await toOpts(); t.check(`👯 who is she today? (${JSON.stringify(h)})`, !!h && h.length === 3); await pick(/Just be me/); await drain(); t.check("👯 paid, and she's out there", await coins() < c0 && await g(`ctx.richcrime.lola.working`));
      await t.frames(30); t.check("👯 in the vest, bending", await g(`${D}.lola.B.mode === "work"`)); const p = await P(); await stand(p.front.x + (q.x - p.x) * 0.35, p.front.z + (q.z - p.z) * 0.35, q.x, q.z); await t.frames(30); await pic("richcrime-two", 30);
      await g(`(${D}.FORCE.rolls = [0.99], ${D}.lola.B.sus = 6.4, true)`); const w = await toOpts(200); t.check(`👯 somebody counted to two (${JSON.stringify(w)})`, !!w && w.length === 3 && /sisters/.test(w[0])); if (!w) return; await pic("richcrime-count", 30); await pick(/sisters/); await drain();
      t.check("👯 caught: the hours are back on her, with interest, and a charge", await g(`!ctx.richcrime.lola.working && ctx.richcrime.service.hours > 12 && ctx.law.warrants.some(c => /STUNT DOUBLE/.test(c))`));
    });
    await step("what comes of her", async () => {
      for (const [f, chk] of [["ok", `true`], ["star", `${D}.S.lola.crown === 1`], ["signs", `ctx.richcrime.lola.around`], ["photo", `${D}.LOG.some(l => l.ev === "story")`], ["truth", `ctx.law.warrants.some(c => /STUNT DOUBLE/.test(c))`]]) {
        await g(`(${D}.reset(), ${D}.give(150, []), ${D}.lola.hire("nice", 0), ${D}.lola.finish(${JSON.stringify(f)}), true)`); t.check(`👯 ${f}: it's over, she writes, and it leaves something`, await g(`!ctx.richcrime.service && ${D}.LOG.some(l => l.ev === "letter" && l.from === "Lola") && (${chk})`)); }
      await g(`(${D}.reset(), ${D}.give(150, []), ${D}.lola.hire("quiet", 0), true)`); const n = await g(`ctx.richcrime.service.hours`); await t.frames(30 * 32); t.check("👯 the hours go by while Lulu is elsewhere", await g(`ctx.richcrime.service.done >= 1`), `of ${n}`);
      const ev = await g(`ctx.law.chargeEvent(["CONTEMPT OF COURT (WITH A STUNT DOUBLE)"])`); t.check("⚖️ she's a witness at that trial", !!ev && ev.lines.some(l => l.p === "rc_lola")); t.check("⚖️ …with a face", await t.L(`import("./js/features/law/court.js").then(m => !!m.WITNESSES.rc_lola().obj)`));
    });
    t.check("no errors at the site", !await g(`${D}.W.err`), await g(`${D}.W.err || ""`));
  },
};
