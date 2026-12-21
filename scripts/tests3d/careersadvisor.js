// 💼 CAREERS, stage 4 — 🧑‍💼 THE MAYOR'S ADVISOR (features/careers/roles/advisor.js + advisor.js; plan §6.6):
//   • rule 13: the mayor's secretary ASKS — "Advise the mayor" among her own lines
//   • connections only: without one, one plain line; with one (a favour / standing / a reference + a clerk rank) → the
//     interview (three picked answers, no fee) → an Intern, the blazer + the drawn red folder
//   • THE BRIEFING indoors: the mayor (or his secretary) puts the week's decisions to her; her pick is scored by HIS
//     taste (Midwood's mayor likes "the People"); the ribbon she picks is what he opens next on her street, once, "my
//     advisor's idea"; paid inside the career cap
// + the pictures (--shots): smoke-shots/3d-careersadvisor-*.png
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersadvisor",
  fast: !SHOTS || !!process.env.SHOTS_FAST,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, CK = `ctx.careers.debug.clerk.CK`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 60) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const drain = async (max = 40) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.closed) { await t.frames(6); if (!await g(`ctx.dialogOpen`)) return true; } if (r.opts) return false; await t.frames(4); } return false; };
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("🗂️ the clerk's stage is on in this test", await g(`${C}.stage("clerk") === true`));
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
    const DAY = 86400000;
    let T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.SWITCH.advisor = true, ${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    // (the Taxes window is the one with the sign: Permits + Complaints are open)
    await t.L(`import("./js/features/cityhall/state.js").then(m => { m.force.closed = 1; return true; })`);
    await g(`(ctx.cityhall.enter(), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000)) return;
    await t.frames(20);

    const AD = `ctx.careers.debug.advisor.AD`;
    await step("ask", async () => {
      await useHot("secretary");
      const o = await opts();
      t.check(`rule 13: the secretary ASKS — "Advise the mayor" among her own (${JSON.stringify(o)})`, o.some(x => /Advise the mayor/.test(x)) && o.some(x => /Something else/.test(x)));
      await shots("ask");
      await g(`(${D}.K.force.conn = false, true)`);
      await pickOpt(/Advise the mayor/);
      const said = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
      await drain();
      t.check(`no connection: one plain line (${said.slice(0, 80)})`, /Advisors co/.test(said) && !await g(`${C}.has("advisor")`));
      for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); }
      await g(`(${D}.K.force.conn = true, ${D}.K.force.exam = "pass", true)`);
      const c0 = await coins();
      await useHot("secretary"); await pickOpt(/Advise the mayor/);
      const o2 = await opts();
      t.check(`a connection: the interview, no fee (${JSON.stringify(o2)})`, o2.some(x => /Have the interview/.test(x)) && !o2.some(x => /💰/.test(x)));
      await pickOpt(/Have the interview/);
      await drain();
      await g(`(${D}.K.force.exam = null, true)`);
      t.check(`hired: an Intern, nothing paid, the blazer + the drawn red folder`, await g(`${C}.has("advisor") && ${C}.rank("advisor") === 1 && ctx.clothes.owns("ad_folder") && ctx.clothes.pieces.find(p => p.id === "ad_folder").shape === "career_advisor"`) && await coins() === c0);
      for (let i = 0; i < 6 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); }
    });

    await step("briefing", async () => {
      const p0 = await g(`${C}.paidToday()`);
      await useHot("secretary"); await pickOpt(/The briefing \(Intern\)/);
      await pickOpt(/Start my shift/);
      await t.until(`!!__lulu3d.ctx.careers.debug.advisor.AD.cur`, "the briefing starts", 10000);
      await t.frames(8);
      t.check("the briefing: the blazer on", await g(`ctx.clothes.current().top === "ad_top"`));
      await shots("briefing");
      // walk the decisions by hand: the ribbon picks a ribbon, the others the mayor's taste (Midwood: "the People")
      let ribbon = null;
      for (let n = 0; n < 6 && await g(`!!${D}.S().shift`); n++) {
        const o = await opts();
        if (!o.length) { await advance(); await t.frames(4); continue; }
        const k = o.findIndex(x => /^✂️/.test(x));
        if (k >= 0) { ribbon = o[k]; await pickOpt(/^✂️/); }
        else if (o.some(x => /People/.test(x))) await pickOpt(/People/);
        else if (o.some(x => /^🕳️/.test(x))) await pickOpt(/^🕳️/);      // (76dd6cd3e: the pothole question names WHICH pothole — the crew goes there)
        else await pickOpt(/special pothole|kugel|roads/);
        await drain(10);
      }
      for (let i = 0; i < 20 && await g(`!!${D}.S().shift`); i++) { await advance(); await t.frames(6); }
      const paid = (await g(`${C}.paidToday()`)) - p0;
      t.check(`the briefing's over: paid ${paid} (an Intern's band, inside the cap)`, !await g(`!!${D}.S().shift`) && paid >= 100 && paid <= 140);
      const adv = await g(`JSON.parse(JSON.stringify(${D}.S().adv || null))`);
      if (ribbon) {
        t.check(`the ribbon she picked is saved for HIS next cutting (${ribbon} → ${adv && adv.what})`, !!adv && adv.town === "midwood" && !adv.used && ribbon.toLowerCase().includes(adv.what.toLowerCase()));
        const it = await t.L(`import("./js/features/cityhall/ribbon.js").then(m => import("./js/features/cityhall/data.js").then(d => { const a = m.RB.pick("midwood", d.RIBBONS.midwood); const b = m.RB.pick("midwood", d.RIBBONS.midwood); return { a: a && a.what, sp: a && a.speech, b }; }))`);
        t.check(`…his next ribbon on her street is hers, "my advisor's idea", once (${JSON.stringify(it).slice(0, 140)})`, it.a === adv.what && /advisor's idea/.test(it.sp) && it.b == null);
      } else t.check("(no ribbon decision in this briefing)", true);
    });

    await step("taste", async () => {
      // the mayor's taste, by the rule: Midwood likes the People's committee, Lakewood likes it straight
      const q = await g(`(() => { const c = ${D}.ROLES.advisor.calls.find(x => x.id === "protest"); return { mw: c.opts.find(o => /Committee/.test(o.t)).q.midwood, lw: c.opts.find(o => /straight/.test(o.t)).q.lakewood, mwStraight: c.opts.find(o => /straight/.test(o.t)).q.midwood }; })()`);
      t.check(`each mayor's own taste (${JSON.stringify(q)})`, q.mw === "well" && q.lw === "well" && q.mwStraight === "bad");
    });
  },
};
