// 💼 CAREERS, stage 2 — ⚖️ THE LAWYER (features/careers/lawshift.js + roles/lawyer.js; plan §6.2):
//   • the courthouse clerk ASKS (rule 13): "Take the bar exam" among the clerk's own; without the Kollege's Night Law
//     degree (2026-12-18) one plain line sends her there, nothing charged; with it: 150 coins (a sink) → Fresh Out
//   • a shift = ONE hearing in Courtroom 2B on places' own courtroom scene: she is on her feet at the defence table,
//     her client beside her, a witness on the stand; the opening, the objection, the closing → the judge rules by them
//   • then the lobby again: paid a Fresh Out's band inside the career cap; her blazer off
//   • the verdict's maths (pure): 5–6 points dismissed · 3–4 a small fine · less guilty
// + the pictures (--shots): smoke-shots/3d-careerslaw-*.png, upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careerslaw",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, LW = `ctx.careers.debug.law.LW`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const dlgText = async () => { await t.frames(SHOTS ? 90 : 40); return t.L(`(document.querySelector("#dialog") || {}).textContent || ""`); };
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 90) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(5); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const pickText = async txt => { const o = await opts(); const k = o.findIndex(x => x.includes(txt)); if (k < 0) { t.check(`an option with "${txt}"`, false, JSON.stringify(o)); return; } await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")][${k}]; b.click(); b.click(); return true; })()`); await t.frames(6); };
    const shots = async (name, settle = 14) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = async id => { await g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); return true; })()`); await t.frames(12); return g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`); };
    const up1 = async name => { if (SHOTS) await t.shot(`${name}-390x844`); };
    const wide1 = async name => { if (SHOTS) await t.shot(`${name}-844x390`); };
    const inLobby = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "courthouse"`, "in the courthouse lobby", 60000);

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("⚖️ the lawyer's stage is on in this test", await g(`${C}.stage("lawyer") === true`));
    const V = await t.L(`import("./js/features/careers/lawshift.js").then(m => [m.verdictOf(["well", "well", "well"]), m.verdictOf(["well", "well", "okay"]), m.verdictOf(["well", "okay", "bad"]), m.verdictOf(["okay", "okay", "okay"]), m.verdictOf(["well", "bad", "bad"]), m.verdictOf(["bad", "bad", "bad"])])`);
    t.check(`the verdict from her three moments: ${JSON.stringify(V)}`, V.join() === "well,well,okay,okay,bad,bad");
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
    let T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, true)`);
    await g(`(() => { const sp = ctx.civic.spot("court"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`(ctx.civic.enter("court"), true)`);
    if (!await inLobby()) return;
    await t.frames(20);

    await step("bar", async () => {
      t.check("the clerk's ✋ is careers' (wrapped, nothing edited in places/)", await g(`${R}.hots.find(h => h.id === "clerk")._careers === "lawyer"`));
      await useHot("clerk");
      const o = await opts();
      t.check(`rule 13: the clerk ASKS — "Take the bar exam" among the clerk's own (${JSON.stringify(o)})`, /Take the bar exam/.test(o[0] || "") && o.some(x => /Something else/.test(x)) && o.some(x => /Not now/.test(x)));
      await t.frames(SHOTS ? 70 : 2);
      await shots("clerk-ask", 30);
      // (2026-12-18: the bar takes graduates — a NEW player is pointed to the Kollege's Night Law in one plain line, charged nothing)
      const cA = await coins();
      await pickOpt(/Take the bar exam/);
      const said = await dlgText();
      t.check(`a new player without the law degree: one plain line to the Kollege, nothing charged, no exam (${said.slice(0, 90)})`, /Night Law/.test(said) && /Brooklyn Kollege/.test(said) && await coins() === cA && !await g(`${C}.has("lawyer")`) && !await hasOpts());
      for (let i = 0; i < 10 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); }
      // she studies (kollege's four evenings: careersnightlaw plays them) → the degree on her transcript
      await g(`(${D}.S().school.certs.nightLaw = ${D}.K.clock - 86400000, true)`);
      await useHot("clerk");
      const c0 = await coins();
      await pickOpt(/Take the bar exam/);
      await g(`(${D}.K.force.exam = "pass", true)`);
      await pickOpt(/Take the test · 150/);
      for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); }
      t.check(`passed the bar: −150 (${c0} → ${await coins()}), Fresh Out, the blazer + the briefcase in her closet`, await coins() === c0 - 150 && await g(`${C}.has("lawyer") && ${C}.rank("lawyer") === 1 && ctx.clothes.owns("lw_blazer") && ctx.clothes.pieces.find(p => p.id === "lw_case").shape === "career_lawyer"`));
      await g(`(${D}.K.force.exam = null, true)`);
    });

    await step("hearing", async () => {
      const call = await g(`(() => { const c = ${D}.ROLES.lawyer.calls.find(x => x.id === "bench"); const w = l => l.find(o => o.q === "well").t.replace(/^\\S+\\s/, "").slice(0, 18); return { open: w(c.open), object: w(c.object.opts), close: w(c.opts), okay: c.opts.find(o => o.q === "okay").t.replace(/^\\S+\\s/, "").slice(0, 18) }; })()`);
      await g(`(${LW}.force.case = "bench", ${LW}.force.slow = ${SHOTS ? 4 : 1}, true)`);
      await useHot("clerk");
      await pickOpt(/My docket \(Fresh Out\)/);
      await pickOpt(/Start my shift/);
      if (!await t.until(`__lulu3d.state === "placesHearing"`, "into Courtroom 2B (the hearing scene)", 60000)) return;
      t.check("on shift as a lawyer, her blazer on", await g(`${C}.onShift() === "lawyer" && ctx.clothes.current().top === "lw_blazer" && ctx.clothes.current().acc === "lw_case"`));
      const o1 = await opts(160);
      t.check(`the judge read the charge, the prosecutor spoke; her OPENING: three picked lines (${JSON.stringify(o1).slice(0, 150)})`, o1.length === 3);
      const P = await t.L(`import("./js/features/places/courts.js").then(m => { const H = m.courtsDebug && m.courtsDebug.H ? m.courtsDebug.H() : null; return H ? { lulu: H.cast.lulu.obj.position.toArray().map(v => +v.toFixed(2)), client: !!H.cast.client, witness: !!H.cast.witness, abba: !!H.cast.abba, title: H.c.title } : null; })`).catch(() => null);
      if (P) t.check(`she stands at the DEFENCE TABLE, her client beside her, a witness on the stand, Abba in the gallery (Midwood) — ${JSON.stringify(P)}`, Math.abs(P.lulu[0] + 1.95) < 0.2 && P.client && P.witness && P.abba);
      await t.frames(SHOTS ? 40 : 4);
      await shots("opening");
      await pickText(call.open);
      const o2 = await opts(160);
      t.check(`the witness said the thing that doesn't hold up; her OBJECTION: three picked lines (${JSON.stringify(o2).slice(0, 120)})`, o2.length === 3 && o2.some(x => /Objection/.test(x)));
      await t.frames(SHOTS ? 30 : 4);
      await shots("objection");
      await pickText(call.object);
      await t.until(`!!document.querySelector(".careers-word")`, "the OBJECTION! word", 8000);
      await t.frames(8);
      t.check("OBJECTION! — the word is on the picture, she points", await g(`${LW}.stats.objections === 1`) && /OBJECTION/.test(await t.L(`(document.querySelector(".careers-word") || {}).textContent || ""`)));
      t.check(`…the word sits ABOVE her head, not on her face (${JSON.stringify(await g(`${LW}.word`))})`, await g(`${LW}.word.top < 40`));
      await up1("objection-word");
      await t.until(`!document.querySelector(".careers-word")`, "the objection's beat over", 40000);
      { const hu = await g(`${LW}.handUp`); t.check(`…and her hand is really UP while the word is held (forearm − head = ${hu} m)`, hu == null || hu > 0); }
      const o3 = await opts(160);
      t.check("her CLOSING: three picked lines", o3.length === 3);
      await pickText(call.close);
      // the verdict: the gavel, the judge's line, her client
      for (let i = 0; i < 60 && !await g(`${LW}.ruling`); i++) { await advance(); await t.frames(5); }
      t.check("the judge RULES (the gavel, his line by how her three moments went)", await g(`${LW}.ruling`) === "well");
      const c0 = await coins();
      await t.until(`/DISMISSED/.test((document.querySelector(".careers-word") || {}).textContent || "")`, "the word DISMISSED!", 20000);
      await t.frames(8);
      await up1("verdict");
      // (the judge's line is closed ONCE; then the two of them at the table: her client's reaction)
      await t.until(`__lulu3d.ctx.dialogOpen && /JUDGE/.test((document.querySelector("#dialog") || {}).textContent || "")`, "the judge's ruling line", 40000);
      await t.frames(6);
      await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
      await t.until(`__lulu3d.ctx.careers.debug.law.LW.beat === "client" && __lulu3d.ctx.dialogOpen`, "her client's reaction", 30000);
      await t.frames(SHOTS ? 50 : 4);
      t.check("after the ruling: the two of them at the defence table, her client's line", /PINCUS/.test(await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`)));
      await up1("client");
      await g(`(${LW}.force.slow = 1, true)`);
      for (let i = 0; i < 60 && await g(`ctx.state`) === "placesHearing"; i++) { await advance(); await t.frames(6); }
      if (!await inLobby()) return;
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "the shift is settled in the lobby", 20000);
      const end = await g(`({ last: ${LW}.last, paid: ${D}.ledger().coins, by: ${D}.ledger().by.lawyer, sp: ${D}.S().roles.lawyer.sp, top: ctx.clothes.current().top })`);
      t.check(`three good moments → DISMISSED: ${JSON.stringify(end.last)}`, end.last && end.last.v === "well" && end.last.qs.join() === "well,well,well");
      t.check(`back in the lobby, paid a Fresh Out's band (100–130) inside the career day: ${end.paid}, +${(await coins()) - c0} coins, SP ${end.sp}`, end.paid >= 100 && end.paid <= 130 && end.by === 1 && end.sp === 3 && (await coins()) - c0 >= end.paid);
      t.check("…her blazer came off with the shift", end.top !== "lw_blazer");
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await advance(); await t.frames(4); }
    });

    await step("second", async () => {
      // a second case the same day, answered badly: guilty, the bottom of the band — and then no third shift today
      await g(`(${LW}.force.case = "cats", ${LW}.force.slow = ${SHOTS ? 4 : 1}, true)`);
      if (SHOTS) { await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(10); }
      await useHot("clerk"); await pickOpt(/My docket/); await pickOpt(/Start my shift/);
      if (!await t.until(`__lulu3d.state === "placesHearing"`, "a second hearing", 60000)) return;
      // (answered badly but for ONE objection: still guilty — and, with --shots, the same beats pictured on a phone on its SIDE,
      //  turned before the hearing so every shot is chosen for sideways)
      const pk = await g(`(() => { const c = ${D}.ROLES.lawyer.calls.find(x => x.id === "cats"); const w = (l, q) => l.find(o => o.q === q).t.replace(/^\\S+\\s/, "").slice(0, 16); return [w(c.open, "bad"), w(c.object.opts, "well"), w(c.opts, "bad")]; })()`);
      await opts(160); await t.frames(SHOTS ? 60 : 2); await wide1("opening"); await pickText(pk[0]);
      await opts(160); await t.frames(SHOTS ? 20 : 2); await wide1("objection"); await pickText(pk[1]);
      await t.until(`!!document.querySelector(".careers-word")`, "OBJECTION!", 20000); await t.frames(8);
      const w1 = await g(`${LW}.word`);
      t.check(`sideways too: the word is above her head (${JSON.stringify(w1)})`, w1 && /OBJECTION/.test(w1.text) && w1.top < 45);
      await wide1("objection-word");
      await t.until(`!document.querySelector(".careers-word")`, "the cut to the witness", 30000); await t.frames(SHOTS ? 14 : 2);
      await wide1("witness");
      await opts(160); await pickText(pk[2]);
      for (let i = 0; i < 80 && !await g(`${LW}.ruling`); i++) { await advance(); await t.frames(5); }
      await t.until(`/GUILTY/.test((document.querySelector(".careers-word") || {}).textContent || "")`, "the word GUILTY!", 60000); await t.frames(8);
      await wide1("verdict");
      await t.until(`__lulu3d.ctx.dialogOpen && /JUDGE/.test((document.querySelector("#dialog") || {}).textContent || "")`, "the ruling line", 60000); await t.frames(6);
      await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
      await t.until(`__lulu3d.ctx.careers.debug.law.LW.beat === "client" && __lulu3d.ctx.dialogOpen`, "her client's reaction", 40000); await t.frames(SHOTS ? 40 : 2);
      await wide1("client");
      await g(`(${LW}.force.slow = 1, true)`);
      if (SHOTS) { await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4); }
      for (let i = 0; i < 80 && await g(`ctx.state`) === "placesHearing"; i++) { await advance(); await t.frames(6); }
      if (!await inLobby()) return;
      await t.until(`!__lulu3d.ctx.careers.onShift()`, "settled", 20000);
      t.check(`three bad moments → guilty (${JSON.stringify(await g(`${LW}.last`))}), still paid inside the band, 2 shifts today`, await g(`${LW}.last.v === "bad" && ${D}.ledger().by.lawyer === 2 && ${D}.ledger().coins <= 260`));
      for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await advance(); await t.frames(4); }
      await useHot("clerk"); await pickOpt(/My docket/); await pickOpt(/Start my shift/);
      // (ci/limits — golden rule 14, no hard limits: a third shift runs on the gentle slope; the clock-in line says it pays half)
      await t.until(`__lulu3d.ctx.careers.onShift() === "lawyer"`, "a third shift starts", 20000);
      t.check("a third shift the same day runs on the gentle slope (no wall; the clock-in line says it pays half)", (await g(`${C}.onShift()`)) === "lawyer");
      await g(`(${D}.end("walked"), true)`);
    });
  },
};
