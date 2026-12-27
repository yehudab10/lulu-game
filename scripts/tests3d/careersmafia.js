// 💼 CAREERS, stage 3 — 🕴️ THE SHPILKIS FAMILY (features/careers/roles/mafia.js + mafia.js; plan §6.8):
//   • SHPILKIS APPETIZING is a FOR LEASE front in Midwood that careers claims (the same door every visit); walking in
//     opens storefronts' shop room dressed as a herring shop, Don Zalman behind the counter
//   • rule 13: the Don ASKS — "Ask about the back room" among his own lines ("Something else" = his line, "Not now")
//   • rising by deeds: under 8 of the Fixer's jobs → one plain line; too hot (heat ≥ 50) → one plain line; ready →
//     Aunt Frumie texts ONCE; the sit-down (three picked answers, no fee) → an Associate, the tracksuit + shades in her closet
//   • a ROUND at the town's SHOP doors: the shopkeeper steps out onto the pavement, every pick adds the street's heat,
//     a heavy hand can make him call the cops (law's own warrant); a chase ends the round with no strike (that's the job)
//   • the family keeps her after a heavy conviction ("she didn't talk"); a cop who's in the family: Internal Affairs →
//     fired from the force + RACKETEERING on file
//   • back at the herring shop with every job done = clocked out, paid inside the 500-a-day career cap
//   • the shop room dressed as any OTHER shop never offers the family's row
// + the pictures (--shots): smoke-shots/3d-careersmafia-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersmafia",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,storefronts,underworld,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, M = `ctx.careers.debug.mafia`, R = `window.__interiors.room`;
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
      const f = await g(`(() => { const id = ${M}.MF.claimed; const f = ctx.storefronts.fronts().find(x => x.id === id); return f && f.door ? f : null; })()`);
      if (!f) { t.check("the family's front is claimed in Midwood", false); return false; }
      await at(f.door.x + (f.nx || 0) * 1.4, f.door.z + (f.nz || 0) * 1.4);
      await t.frames(4);
      await g(`(${M}.enter(ctx.storefronts.fronts().find(x => x.id === ${M}.MF.claimed)), true)`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "inside Shpilkis Appetizing", 60000);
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
    await g(`(${D}.SWITCH.mafia = true, true)`);
    t.check("🕴️ the family's stage is on in this test", await g(`${C}.stage("mafia") === true`));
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
    const DAY = 86400000;
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    await t.until(`!!__lulu3d.ctx.careers.debug.mafia.MF.claimed`, "the family claims its front", 10000);
    const claimed = await g(`${M}.MF.claimed`);
    t.check(`SHPILKIS APPETIZING is a claimed front in Midwood (${claimed}), its ✋ says so`, !!claimed && await g(`ctx.storefronts.stateOf(${JSON.stringify(claimed)}) === "claimed" && /SHPILKIS/.test(ctx.storefronts.debug.label(${JSON.stringify(claimed)}))`));

    await step("gates", async () => {
      await g(`(${D}.K.force.uwJobs = 3, ${D}.K.force.heat = 0, true)`);
      if (!await enterShop()) return;
      t.check("the one shop room is dressed as the herring shop: Don Zalman behind the counter, its sign", await g(`/Shpilkis/i.test(ctx.interiors.storefront.name) && ${R}.byId.owner && ${R}.hots.find(h => h.id === "owner")._careers === "mafia"`));
      await shots("shop");
      await don();
      const o = await firstOpts();
      t.check(`rule 13: the Don ASKS — "Ask about the back room" among his own (${JSON.stringify(o)})`, o.some(x => /Ask about the back room/.test(x)) && o.some(x => /Something else/.test(x)) && /Not now/.test(o[o.length - 1] || ""));
      await pickOpt(/Ask about the back room/, "back room");
      const said = await readOut();
      t.check(`3 of the Fixer's jobs: one plain line — eight jobs first (${said.trim().slice(0, 90)})`, /Eight jobs/.test(said) && /3 jobs so far/.test(said) && !await g(`${C}.has("mafia")`));
      await closeAll();
      await g(`(${D}.K.force.uwJobs = 8, ${D}.K.force.heat = 62, true)`);
      await don(); await pickOpt(/Ask about the back room/, "back room");
      const hot = await readOut();
      t.check(`8 jobs but the street's at 62 heat: "cool off" (${hot.trim().slice(0, 80)})`, /Cool off/.test(hot) && !await g(`${C}.has("mafia")`));
      await closeAll();
      await g(`(${D}.K.force.heat = 10, true)`);
      t.check("Aunt Frumie texts once when she's ready (a row in Messages; never a second time)", await g(`${M}.frumie() === true && ${M}.frumie() === false && ${M}.MF.texted === 1`));
      const c0 = await coins();
      await don(); await pickOpt(/Ask about the back room/, "back room");
      const o2 = await firstOpts();
      t.check(`the sit-down: no fee, hers to take or not now (${JSON.stringify(o2)})`, o2.some(x => /Sit down with the Don/.test(x)) && !o2.some(x => /💰/.test(x)));
      await g(`(${D}.K.force.exam = "pass", true)`);
      await pickOpt(/Sit down with the Don/, "sit down");
      const oath = await readOut();
      await g(`(${D}.K.force.exam = null, true)`);
      t.check(`in: an Associate, the oath on Bubbe's kugel recipe card, nothing paid (${c0} → ${await coins()})`, await g(`${C}.has("mafia") && ${C}.rank("mafia") === 1`) && /recipe card/.test(oath) && await coins() === c0);
      t.check("the tracksuit + the shades in her closet (the shades are DRAWN: a shape)", await g(`ctx.clothes.owns("mf_top") && ctx.clothes.owns("mf_shades") && ctx.clothes.pieces.find(p => p.id === "mf_shades").shape === "career_mafia"`));
      await closeAll();
    });

    await step("round", async () => {
      await don();
      const o = await firstOpts();
      t.check(`the Don's row is hers now (${JSON.stringify(o)})`, o.some(x => /The back room \(Associate\)/.test(x)));
      await pickOpt(/The back room/, "back room");
      await pickOpt(/Start my shift/, "start");
      await t.frames(6);
      t.check("the round's on: 2–4 jobs, the tracksuit on", await g(`(() => { const sh = ${D}.S().shift; return !!sh && sh.role === "mafia" && sh.calls.length >= 2 && sh.calls.length <= 4 && ctx.clothes.current().top === "mf_top"; })()`));
      await shots("tracksuit");
      await leave();
      const tg = await g(`${D}.target()`);
      t.check(`the job is at a real SHOP door in town, not a house (${tg && tg.label})`, !!tg && /^shop:/.test(tg.shop || "") && !tg.door && !!tg.doorPt);
      const out = await g(`(() => { const t = ${D}.target(); const f = ctx.storefronts.fronts().find(x => "shop:" + x.id === t.shop); return f ? Math.hypot(t.x - f.door.x, t.z - f.door.z) : -1; })()`);
      t.check(`…she stands on the pavement in front of it (${out.toFixed ? out.toFixed(2) : out} m out from the door)`, out > 1.2 && out < 2.2);
      // walk up: the shopkeeper steps out
      await g(`(() => { const t = ${D}.target(); const F = ctx.foot.debug.F; F.pos.set(t.x + 6, 0.05, t.z + 4); F.phase = "walk"; return true; })()`);
      await t.frames(30);
      t.check("the shopkeeper is out front (a staged caller)", await g(`!!(${D}.scene.SC.cur && ${D}.scene.SC.cur.p && ${D}.scene.SC.cur.p.obj.parent)`));
      const h0 = await g(`ctx.underworld.heat`);
      await g(`(${D}.K.force.pick = "well", ${D}.K.quiet = true, true)`);
      await g(`${D}.runCall()`);
      // (a two-leg job — the cholent — walks on: run its second leg too)
      if (await g(`${D}.S().shift && ${D}.S().shift.leg === 1`)) await g(`${D}.runCall()`);
      t.check(`a job done adds the street's heat (${h0} → ${await g(`ctx.underworld.heat`)})`, await g(`ctx.underworld.heat`) > h0 && await g(`${D}.S().shift.res.length === 1`));
      // a heavy hand: the shopkeeper calls the cops (law's own charge, on file)
      const w0 = await g(`(ctx.law.warrants || []).length`);
      await g(`(${D}.K.force.pick = "bad", ${D}.K.force.risk = true, true)`);
      const kind = await g(`${D}.S().shift.calls[${D}.S().shift.i].id`);
      const hasBad = await g(`ctx.careers.debug.ROLES.mafia.calls.find(c => c.id === ${JSON.stringify(kind)}).opts.some(o => o.q === "bad")`);
      if (hasBad) {
        await g(`${D}.runCall()`);
        const ws = await g(`(ctx.law.warrants || []).map(w => String(w.charges || w.charge || w))`);
        t.check(`…a heavy hand + the shopkeeper calls: a warrant on law's own charge (${JSON.stringify(ws).slice(0, 120)})`, ws.length > w0 && /RACKETEERING|EXTORTION/.test(JSON.stringify(ws)));
      } else t.check(`(the next job, ${kind}, has no heavy hand to pick)`, true);
      await g(`(${D}.K.force.pick = null, ${D}.K.force.risk = null, true)`);
      // a chase ends the round with no strike (the family's job, not a cop's)
      if (await g(`!!${D}.S().shift`)) {
        await g(`(${D}.K.force.chase = true, true)`);
        await t.until(`!__lulu3d.ctx.careers.debug.S().shift`, "the round ends in a chase", 8000);
        t.check("a chase ends the round, no strike (that's the job)", await g(`!${D}.S().shift && ((${D}.S().roles.mafia.strikes || []).length === 0)`));
        await g(`(${D}.K.force.chase = null, true)`);
      }
    });

    await step("the law", async () => {
      await g(`(ctx.law.clearHeat && ctx.law.clearHeat(), true)`);
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("law:verdict", { verdict: "guilty", charges: ["RACKETEERING (CARTOON)"] }); return true; })`);
      t.check("a heavy conviction: the family keeps her (she didn't talk) — no strike", await g(`${C}.has("mafia") && (${D}.S().roles.mafia.strikes || []).length === 0`));
      // the corrupt cop: a cop's shift while she's in the family → Internal Affairs
      await g(`(${D}.S().conv = 0, ${D}.hire("cop"), true)`);
      t.check("(she's a cop too — the corrupt-cop story)", await g(`${C}.has("cop")`));
      await g(`(${D}.K.force.ia = true, ${D}.K.quiet = true, true)`);
      await g(`${D}.start("cop", 777)`);
      await t.frames(4);
      t.check("Internal Affairs: fired from the force, RACKETEERING on file, still family", await g(`!${C}.has("cop") && ${C}.has("mafia") && (ctx.law.warrants || []).some(w => /RACKETEERING/.test(JSON.stringify(w)))`));
      await g(`(${D}.K.force.ia = null, ctx.law.clearHeat && ctx.law.clearHeat(), true)`);
    });

    await step("clock out", async () => {
      await g(`(${D}.K.clock = ${T0 + DAY}, true)`);
      await onFoot();
      t.check("a new round starts (tomorrow)", await g(`${D}.start("mafia", 4242) === true`));
      await g(`(${D}.K.force.pick = "well", ${D}.K.quiet = true, true)`);
      for (let i = 0; i < 8 && await g(`!!${D}.S().shift && !${D}.S().shift.back`); i++) await g(`${D}.runCall()`);
      t.check("every job done → back to the herring shop", await g(`!!${D}.S().shift && ${D}.S().shift.back && ${D}.target().home === true`));
      const c0 = await coins(), p0 = await g(`${C}.paidToday()`);
      if (!await enterShop()) return;
      await t.frames(6);
      const paid = (await coins()) - c0;
      t.check(`walking into the shop clocks her out: paid ${paid} (an Associate's band, inside the career cap)`, await g(`!${D}.S().shift`) && paid >= 100 && paid <= 160 && await g(`${C}.paidToday()`) - p0 === paid);
      await closeAll();
      await leave();
      await g(`(${D}.K.force.pick = null, true)`);
    });

    await step("another shop", async () => {
      // the shop room dressed as any other shop never offers the family's row
      const f = await g(`(() => { const f = ctx.storefronts.fronts().find(x => x.state === "open" && x.list !== "landmark"); return f ? f.id : null; })()`);
      if (!f) { t.check("(no open shop right now)", true); return; }
      await g(`ctx.storefronts.enter(${JSON.stringify(f)})`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "inside another shop", 60000)) return;
      t.check("another shop's owner is just the owner (no family row)", await g(`!${R}.hots.find(h => h.id === "owner")._careers`));
      await leave();
    });

    await step("quit", async () => {
      if (!await enterShop()) return;
      await don(); await pickOpt(/The back room/, "back room");
      await pickOpt(/Quit the job/, "quit");
      const o = await firstOpts();
      t.check(`"Nobody leaves the family." …she can (${JSON.stringify(o)})`, o.some(x => /I'm out/.test(x)) && /Nobody leaves the family/.test(await dlg()));
      await pickOpt(/I'm out/, "out");
      await readOut();
      t.check("out of the family", !await g(`${C}.has("mafia")`));
      await leave();
    });
  },
};
