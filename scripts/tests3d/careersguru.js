// 💼 CAREERS, stage 3 — ✨ THE GURU: "THE KVELL METHOD™" (features/careers/roles/guru.js + guru.js; plan §6.9; 18+):
//   • a FOR LEASE front in Lakewood that careers claims, dressed as the seminar room (Coach Brendan at the counter)
//   • rule 13: Brendan ASKS — the Kvell row among his own; the Starter Kit (500, a sink, paid ONCE) + the orientation
//   • a SEMINAR indoors: chairs in two rows, six seated attendees, the whiteboard; each moment an attendee speaks, her pick
//     → the room claps / nods / folds its arms; paid inside the career cap (the smallest bands), the room a shop again
//   • THE ENDING at Diamond: the State Attorney's letter — keep climbing (FRAUD (A LITTLE) on file, out) or an awakening
//     (a refund — a sink —, out)
//   • off without THE 18+ SWITCH (?adult=0 is the other page; here: the role refuses to show when ctx.adult is false)
// + the pictures (--shots): smoke-shots/3d-careersguru-*.png
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersguru",
  fast: !SHOTS || !!process.env.SHOTS_FAST,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,storefronts,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, M = `ctx.careers.debug.guru.FR`, R = `window.__interiors.room`;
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
      if (!f) { t.check("the seminar room's front is claimed in Lakewood", false); return false; }
      await at(f.door.x + (f.nx || 0) * 1.4, f.door.z + (f.nz || 0) * 1.4);
      await t.frames(4);
      await g(`(${M}.enter(ctx.storefronts.fronts().find(x => x.id === ${M}.claimed)), true)`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "storefront"`, "inside the seminar room", 60000);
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
    await g(`(${D}.SWITCH.guru = true, true)`);
    t.check("✨ the guru's stage is on, THE 18+ SWITCH on", await g(`${C}.stage("guru") === true && !!ctx.adult`));
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood loads", 120000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "into Lakewood", 30000)) return;
    await onFoot();
    const DAY = 86400000;
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    if (!await t.until(`!!__lulu3d.ctx.careers.debug.guru.FR.claimed`, "the seminar room claims its front", 60000)) console.log("    " + JSON.stringify(await g(`({ lease: ctx.storefronts.leasable().length, fronts: ctx.storefronts.fronts().length, on: ${C}.stage("guru"), adult: !!ctx.adult, town: ctx.town.id })`)));
    const claimed = await g(`${M}.claimed`);
    t.check(`THE KVELL METHOD™ is a claimed front in Lakewood (${claimed}), its ✋ says so`, !!claimed && await g(`/KVELL/.test(ctx.storefronts.debug.label(${JSON.stringify(claimed)}))`));

    await step("buy in", async () => {
      if (!await enterShop()) return;
      t.check("the shop room is the seminar room: Coach Brendan at the counter, careers' desk", await g(`/Kvell/i.test(ctx.interiors.storefront.name) && ${R}.hots.find(h => h.id === "owner")._careers === "guru"`));
      await shots("room");
      await don();
      const o = await firstOpts();
      t.check(`rule 13: Brendan ASKS — the Kvell row among his own (${JSON.stringify(o)})`, o.some(x => /Ask about the Kvell Method/.test(x)) && o.some(x => /Something else/.test(x)));
      await pickOpt(/Ask about the Kvell Method/, "kvell");
      const o2 = await firstOpts();
      t.check(`the Starter Kit: 500 (${JSON.stringify(o2)})`, o2.some(x => /Take the test · 500/.test(x)));
      const c0 = await coins();
      await g(`(${D}.K.force.exam = "fail", true)`);
      await pickOpt(/Take the test/, "kit");
      await readOut(); await closeAll();
      t.check(`orientation failed: the kit's paid (−500, ${c0} → ${await coins()}), not in yet`, await coins() === c0 - 500 && !await g(`${C}.has("guru")`));
      await g(`(${D}.K.clock = ${T0 + DAY}, ${D}.K.force.exam = "pass", true)`);
      await don(); await pickOpt(/Ask about the Kvell Method/, "kvell");
      const o3 = await firstOpts();
      t.check(`tomorrow: sit it again, nothing more to pay (${JSON.stringify(o3)})`, o3.some(x => /Sit it again · paid/.test(x)));
      await pickOpt(/Sit it again/, "again");
      await readOut(); await closeAll();
      await g(`(${D}.K.force.exam = null, true)`);
      t.check(`in: a Bronze Kveller, still −500 only (${await coins()}), the blazer + the drawn headset`, await g(`${C}.has("guru") && ${C}.rank("guru") === 1`) && await coins() === c0 - 500
        && await g(`ctx.clothes.owns("kv_headset") && ctx.clothes.pieces.find(p => p.id === "kv_headset").shape === "career_guru"`));
    });

    await step("seminar", async () => {
      const c0 = await coins(), p0 = await g(`${C}.paidToday()`);
      await don(); await pickOpt(/My seminar/, "seminar");
      await pickOpt(/Start my shift/, "start");
      await t.until(`!!__lulu3d.ctx.careers.debug.guru.GU.cur`, "the seminar starts", 10000);
      await t.frames(20);
      const st = await g(`(() => { const G = ctx.careers.debug.guru.GU.cur; return { n: G.people.filter(Boolean).length, sit: G.people.filter(p => p && p.pose && p.pose.sit).length, ch: G.ch ? G.ch.children.length : 0, board: !!(G.wb && G.wb.parent), top: ctx.clothes.current().top }; })()`);
      await g(`(window.__kvCh = ctx.careers.debug.guru.GU.cur.ch, true)`);
      t.check(`the room: six chairs, six seated attendees, the whiteboard, her blazer (${JSON.stringify(st)})`, st.ch === 6 && st.n === 6 && st.sit === 6 && st.board && st.top === "kv_top");
      await shots("seminar", 20);
      const said = await readOut();
      const o = await firstOpts();
      t.check(`a moment: an attendee speaks, her picked lines (${JSON.stringify(o).slice(0, 120)})`, o.length >= 3 && /Not now/.test(o[o.length - 1]));
      await g(`(ctx.careers.debug.guru.GU.force.pick = "well", true)`);
      await pickOpt(/UNLOCK|binder|um…|TRIANGLE|nice box|Friday kitchen|friends all the way|cousins|math|pyramid/i, "a line");
      for (let i = 0; i < 30 && await g(`!!${D}.S().shift`); i++) { await readOut(); await t.frames(10); }
      t.check("the seminar runs to its end", await g(`!${D}.S().shift`));
      await g(`(ctx.careers.debug.guru.GU.force.pick = null, true)`);
      await readOut(); await closeAll();
      const paid = (await g(`${C}.paidToday()`)) - p0;
      t.check(`the seminar ends: the chairs go, paid ${paid} (a Bronze band, ≤ 110, inside the cap; coins +${(await coins()) - c0} with the day's first-job bonus)`, paid > 0 && paid <= 110 && !await g(`!!(window.__kvCh && window.__kvCh.parent)`) && await g(`ctx.careers.debug.guru.GU.stats.claps >= 1`));
    });

    await step("the letter", async () => {
      await g(`(() => { const r = ${D}.S().roles.guru; r.rank = 4; r.sp = 90; return true; })()`);
      const c0 = await coins(), p0 = await g(`${C}.paidToday()`);
      await don(); await pickOpt(/My seminar/, "seminar");
      const o = await firstOpts();
      t.check(`Diamond: the State Attorney's letter, her choice (${JSON.stringify(o)})`, o.some(x => /Keep climbing/.test(x)) && o.some(x => /awakening/.test(x)));
      await pickOpt(/awakening/, "awakening");
      await readOut(); await closeAll();
      t.check(`an awakening: the refund (${c0} → ${await coins()}), out of the Kvell Method™, nothing on file`, await coins() === c0 - 200 && !await g(`${C}.has("guru")`) && !await g(`(ctx.law.warrants || []).some(w => /FRAUD/.test(JSON.stringify(w)))`));
      // buy in again (paid once) and take the other ending
      await g(`(${D}.hire("guru"), ${D}.S().roles.guru.rank = 4, true)`);
      await don(); await pickOpt(/My seminar/, "seminar");
      await pickOpt(/Keep climbing/, "climb");
      await readOut(); await closeAll();
      t.check("keep climbing: FRAUD (A LITTLE) on file, out", !await g(`${C}.has("guru")`) && await g(`(ctx.law.warrants || []).some(w => /FRAUD/.test(JSON.stringify(w)))`));
    });

    await step("18+ only", async () => {
      await leave();
      await g(`(${D}.K.force.adult = false, ${D}.hire("guru"), true)`);
      await t.frames(4);
      t.check("THE 18+ SWITCH off: the guru isn't a role she can see or hold, the seminar room's front goes back", await g(`!${C}.has("guru") && !${C}.roles().some(r => r.id === "guru")`));
      await g(`(${D}.K.force.adult = null, true)`);
    });
  },
};
