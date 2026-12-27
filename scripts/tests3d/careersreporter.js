// 💼 CAREERS, stage 4 — 📰 THE REPORTER at the Midwood Shmooze (features/careers/roles/reporter.js + reporter.js; plan §6.11):
//   • a FOR LEASE front in Midwood that careers claims, dressed as the newsroom (Yenta Kvetchman at the desk)
//   • rule 13: Yenta ASKS — "Write for the paper" among her own; the headline test (no fee) → a Stringer, the drawn
//     press pass + camera
//   • a BEAT at real doors in town (staged callers); the shift's best story is FILED: it runs in the neighbourhood group
//     chat under the paper's byline, kept in her save; paid inside the career cap; NPC news only
// + the pictures (--shots): smoke-shots/3d-careersreporter-*.png
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersreporter",
  fast: !SHOTS || !!process.env.SHOTS_FAST,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,storefronts,react,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, M = `ctx.careers.debug.reporter.FR`, R = `window.__interiors.room`;
    const st = () => g(`ctx.state`);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).map(b => b.textContent)`);
    const dlg = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const pickOpt = async (re, label) => {
      for (let i = 0; i < 120; i++) {
        const o = await opts();
        if (o.length) {
          const k = o.findIndex(x => re.test(x));
          if (k < 0) { t.check(`${label}: an option like ${re}`, false, JSON.stringify(o)); return ""; }
          await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent)[${k}].click()`);
          await t.frames(3);
          return o[k];
        }
        if (await g(`ctx.dialogOpen`)) await t.tap(0);
        await t.frames(3);
      }
      t.check(`${label}: a choice came`, false, (await dlg()).slice(0, 160));
      return "";
    };
    const firstOpts = async () => { for (let i = 0; i < 80; i++) { const o = await opts(); if (o.length) return o; if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); } return []; };
    const readOut = async () => { let seen = ""; for (let i = 0; i < 60; i++) { if (!await g(`ctx.dialogOpen`)) return seen; if ((await opts()).length) return seen; seen += " " + (await dlg()); await t.tap(0); await t.frames(3); } return seen; };
    const closeAll = async () => { for (let k = 0; k < 30 && await g(`ctx.dialogOpen`); k++) { const o = await opts(); if (o.length) await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden" && b.offsetParent).pop().click()`); else await t.tap(0); await t.frames(3); } };
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const onFoot = async () => {
      if (await st() === "footRun" && await g(`!!(ctx.foot.active && ctx.foot.debug.F)`)) return;
      if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(4); }
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000);
    };
    const at = (x, z) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; return true; })()`);
    const enterShop = async () => {
      await onFoot();
      const f = await g(`(() => { const id = ${M}.claimed; const f = ctx.storefronts.fronts().find(x => x.id === id); return f && f.door ? f : null; })()`);
      if (!f) { t.check("the newsroom's front is claimed in Midwood", false); return false; }
      await at(f.door.x + (f.nx || 0) * 1.4, f.door.z + (f.nz || 0) * 1.4);
      await t.frames(4);
      await g(`(${M}.enter(ctx.storefronts.fronts().find(x => x.id === ${M}.claimed)), true)`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "inside the newsroom", 60000);
    };
    const leave = async () => {
      await closeAll();
      await g(`(${R}.leave(), true)`);
      for (let i = 0; i < 40 && await st() !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await t.until(`__lulu3d.state === "footRun"`, "back out (footRun)", 30000);
      await t.frames(6);
    };
    const don = () => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === "owner"); if (!h) return false; rt.use(h); return true; })()`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(${D}.SWITCH.reporter = true, true)`);
    t.check("📰 the reporter's stage is on in this test", await g(`${C}.stage("reporter") === true`));
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    await onFoot();
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    await t.until(`!!__lulu3d.ctx.careers.debug.reporter.FR.claimed`, "the newsroom claims its front", 60000);
    t.check("THE MIDWOOD SHMOOZE is a claimed front in Midwood", await g(`/SHMOOZE/.test(ctx.storefronts.debug.label(${M}.claimed))`));

    await step("apply", async () => {
      if (!await enterShop()) return;
      t.check("the shop room is the newsroom: Yenta at the desk, careers' desk", await g(`/Shmooze/i.test(ctx.interiors.storefront.name) && ${R}.hots.find(h => h.id === "owner")._careers === "reporter"`));
      await shots("newsroom");
      await don();
      const o = await firstOpts();
      t.check(`rule 13: Yenta ASKS (${JSON.stringify(o)})`, o.some(x => /Write for the paper/.test(x)) && o.some(x => /Something else/.test(x)));
      await pickOpt(/Write for the paper/, "write");
      const o2 = await firstOpts();
      t.check(`the headline test, no fee (${JSON.stringify(o2)})`, o2.some(x => /headline test/.test(x)) && !o2.some(x => /💰/.test(x)));
      await g(`(${D}.K.force.exam = "pass", true)`);
      await pickOpt(/headline test/, "test");
      await readOut(); await closeAll();
      await g(`(${D}.K.force.exam = null, true)`);
      t.check("a Stringer: the cardigan + the drawn press pass and camera", await g(`${C}.has("reporter") && ctx.clothes.owns("rp_press") && ctx.clothes.pieces.find(p => p.id === "rp_press").shape === "career_reporter"`));
    });

    await step("beat", async () => {
      await don(); await pickOpt(/My beat/, "beat");
      await pickOpt(/Start my shift/, "start");
      await t.frames(4);
      t.check("the beat's on: the press pass on", await g(`!!${D}.S().shift && ${D}.S().shift.role === "reporter" && ctx.clothes.current().acc === "rp_press"`));
      await leave();
      const tg = await g(`${D}.target()`);
      t.check(`the story is at a real door in town (${tg && tg.label})`, !!tg && !!tg.door);
      await g(`(() => { const t = ${D}.target(); const F = ctx.foot.debug.F; F.pos.set(t.x + 6, 0.05, t.z + 4); F.phase = "walk"; return true; })()`);
      await t.frames(30);
      await shots("beat");
      await g(`(${D}.K.force.pick = "well", ${D}.K.quiet = true, true)`);
      for (let i = 0; i < 6 && await g(`!!${D}.S().shift && !${D}.S().shift.back`); i++) await g(`${D}.runCall()`);
      t.check("every story got → back to the newsroom", await g(`${D}.S().shift.back && ${D}.target().home === true`));
      const p0 = await g(`${C}.paidToday()`);
      if (!await enterShop()) return;
      await t.frames(6);
      const paid = (await g(`${C}.paidToday()`)) - p0;
      t.check(`back at the newsroom: clocked out, paid ${paid} (a Stringer's band)`, !await g(`!!${D}.S().shift`) && paid >= 80 && paid <= 110);
      const news = await g(`JSON.parse(JSON.stringify(${D}.S().news || []))`);
      const chat = await g(`ctx.react.chat().filter(m => /THE MIDWOOD SHMOOZE — by Lulu/.test(m.text)).map(m => m.text)`);
      t.check(`her best story is filed and runs in the group chat (${JSON.stringify(chat).slice(0, 160)})`, news.length === 1 && chat.length === 1 && chat[0].includes(news[0].text));
      await closeAll();
    });
  },
};
