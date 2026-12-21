// 🗂️ THE JUDGE'S SECRETARY — the courthouse clerk (features/secretary/clerk.js — ci/scandal, roadmap 66 slice 5):
//   • at the courthouse window she ASKS (rule 13): "How's the judge?", "Could a page go missing?" with the careers rows
//     (one menu — careers/desks.js › EXTRA) and "Something else"
//   • 🗞️ a leaky clerk: dirt on Judge Pfeffer (features/scandal's 🗞️ notice); then she's said enough today
//   • 📂 the missing page: rugelach + 150 (a sink, the odds said) → law's own court hook at her NEXT hearing (alone, two charges
//     or more): page four is gone → the lightest charge drops (law's drop: 1) — or FOUND under a rugelach: BRIBING A PUBLIC
//     SERVANT on her file (federal: features/fedprison) and her name in the paper (power's door). Once per page.
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,react,power,scandal,secretary,community,connect,fedprison";
module.exports = {
  name: "secretaryclerk",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const SHOTS = process.argv.includes("--shots");
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const SD = `ctx.secretary.debug`, R = `window.__interiors.room`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const ff = () => t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`);
    const opts = async () => { let o = []; for (let i = 0; i < 80 && !o.length; i++) { await ff(); await t.frames(4); o = await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); } return o; };
    const pickOpt = async re => { const o = await opts(); const ok = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return false; b.click(); b.click(); return true; })()`); if (!ok) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); };
    const drain = async () => { for (let i = 0; i < 60 && await g(`ctx.dialogOpen`); i++) { if ((await t.L(`[...document.querySelectorAll("#dialog .opt")].length`)) > 0) return false; await t.L(`import("./js/core/dialog.js").then(m => { m.dialogFastForward(); if (m.isOpen() && !m.isChoiceOpen()) m.closeDialog(); return true; })`); await t.frames(4); } return true; };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000); }
    await g(`(${SD}.reset(), ${SD}.FORCE.holy = false, ctx.scandal.debug.reset(), ctx.scandal.debug.FORCE.month = "2027-4", ctx.careers.debug.K.force.shabbos = false, true)`);
    await g(`(() => { const sp = ctx.civic.spot("court"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`(ctx.civic.enter("court"), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "courthouse"`, "in the courthouse", 60000)) return;
    await t.frames(20);

    await step("she asks", async () => {
      await useHot("clerk");
      const o = await opts();
      t.check(`🗂️ the window ASKS — the judge, the page, the careers rows, something else (${JSON.stringify(o)})`, o.some(x => /How's the judge/.test(x)) && o.some(x => /page go missing/.test(x)) && o.some(x => /Something else/.test(x)) && o.some(x => /Not now/.test(x)));
      if (SHOTS) for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); await ff(); await t.frames(30); await t.shot(`window-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
      await pickOpt(/^Not now/); await drain();
    });

    await step("how's the judge", async () => {
      await g(`(${SD}.FORCE.roll = 0.1, true)`);
      await useHot("clerk"); await pickOpt(/How's the judge/); await drain();
      t.check("🗞️ a leaky clerk: dirt on Judge Pfeffer (the 🗞️ notice)", await g(`ctx.scandal.held().some(h => h.who === "pfeffer" && h.from === "clerk")`));
      const n = await g(`ctx.scandal.held().length`);
      await useHot("clerk"); await pickOpt(/How's the judge/); await drain();
      t.check("🗞️ …then she's said enough today", (await g(`ctx.scandal.held().length`)) === n);
      await g(`(${SD}.FORCE.roll = null, true)`);
    });

    await step("the missing page", async () => {
      const c0 = await coins();
      await g(`(${SD}.FORCE.roll = 0.99, true)`);
      await useHot("clerk"); await pickOpt(/page go missing/);
      const o = await opts();
      t.check(`📂 the price + the odds, in her words (${JSON.stringify(o)})`, o.some(x => /Slide it/.test(x)));
      await pickOpt(/Slide it/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check(`📂 150 under the glass (a sink: ${c0 - (await coins())})`, c0 - (await coins()) === 150 && await g(`!!${SD}.S.page && !${SD}.S.page.found`));
      const hooks = `${SD}.CK.CLERK_DBG.EVENT_HOOKS`;
      t.check("⚖️ not at a hearing she shares (solo only)", !(await g(`${hooks}.map(h => h({}, { solo: false })).some(e => e && /^clerk/.test(e.id))`)));
      const ev = await g(`(() => { const e = ${hooks}.map(h => h({}, { solo: true })).find(e => e && /^clerk/.test(e.id)); return e ? { id: e.id, drop: e.drop, nudge: e.nudge, n: e.lines.length } : null; })()`);
      t.check(`⚖️ her next hearing: page four is gone — the lightest charge drops (${JSON.stringify(ev)})`, !!ev && ev.id === "clerkPage" && ev.drop === 1 && ev.nudge === "help");
      await g(`(${hooks}.map(h => h({}, { solo: true })).find(e => e && e.id === "clerkPage").played("JAYWALKING"), true)`);
      t.check("⚖️ …once: the page is used", await g(`${SD}.S.page.used === true`) && !(await g(`${hooks}.map(h => h({}, { solo: true })).some(e => e && /^clerk/.test(e.id))`)));
      // again — and this time it comes out (the odds grew)
      await g(`(${SD}.FORCE.roll = 0.01, true)`);
      await useHot("clerk"); await pickOpt(/page go missing/); await pickOpt(/Slide it/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check("📂 a second page costs more risk (the odds grew)", await g(`${SD}.CK.CLERK_DBG.odds() > 0.3`) && await g(`${SD}.S.page.found === true`));
      const w0 = await g(`(ctx.law.warrants || []).length`);
      const e2 = await g(`(() => { const e = ${hooks}.map(h => h({}, { solo: true })).find(e => e && /^clerk/.test(e.id)); return e ? e.id : ""; })()`);
      await g(`(${hooks}.map(h => h({}, { solo: true })).find(e => e && e.id === "clerkFound").played(), true)`);
      t.check("🥐 found under a rugelach: BRIBING A PUBLIC SERVANT on her file", e2 === "clerkFound" && (await g(`(ctx.law.warrants || []).length`)) > w0 && await g(`JSON.stringify(ctx.law.warrants).includes("BRIBING A PUBLIC SERVANT")`));
      t.check("🏛️ …a federal charge (features/fedprison)", !(await g(`!!ctx.fedprison`)) || await g(`ctx.fedprison.isFederal ? ctx.fedprison.isFederal("BRIBING A PUBLIC SERVANT (A MISSING PAGE)") : true`));
      t.check("📰 …and her name in the paper (power's door)", await g(`ctx.scandal.stories().some(s => s.who === "lulu" && /RUGELACH/.test(s.head))`));
    });
  },
};
