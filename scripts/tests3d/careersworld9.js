// 💼 CAREERS OUT IN THE WORLD, part 9 (ci/careers-world): ⚖️ THE BAR EXAM, PLAYED —
//   • the clerk's "Take the bar exam" (with the Night Law degree) → 150 coins → a MOCK HEARING in Courtroom 2B on the
//     lawyer's own courtroom kit (lawshift.js › EXAMS.bar): Judge Feldman, a witness with three lines, a mock client
//   • after each line she objects or says "Nothing, Your Honor": the first objection ends it — on the line that doesn't
//     hold up = SUSTAINED, PASSED! (the exam on her record, then the clerk's licence step in the lobby: hired, Fresh Out);
//     on a fine line = OVERRULED, NOT YET! (nothing on her record; one try a day, as before)
// --shots: the witness's line + her two choices; OBJECTION!; PASSED! — upright and sideways.
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersworld9",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos",
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, LW = `ctx.careers.debug.law.LW`, BAR = `ctx.careers.debug.law.BAR`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const text0 = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    // (the whole line, typed out: fast-forwarded, read once it stops growing)
    const text = async () => { let a = ""; for (let i = 0; i < 30; i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`).catch(() => {}); await t.frames(5); const b = await text0(); if (b === a && b.length > 30) return b; a = b; } return a; };
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 120) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(5); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(16); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4);
    };
    const useHot = async id => { await g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); return true; })()`); await t.frames(12); return g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.use(h); return true; })()`); };
    const inLobby = () => t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "courthouse"`, "in the courthouse lobby", 60000);
    // (waits for a line matching `re`, closing other speakers' lines on the way — never one by `keep`, which is still typing)
    const waitLine = async (re, keep, max = 200) => { for (let i = 0; i < max; i++) { const x = await text0(); if (re.test(x)) return x; if (await g(`ctx.dialogOpen`) && !await hasOpts() && !keep.test(x)) await advance(); await t.frames(5); } return await text0(); };
    const drain = async () => { for (let i = 0; i < 30 && await g(`ctx.dialogOpen`); i++) { if (await hasOpts()) await pickOpt(/Not now/); else await advance(); await t.frames(4); } };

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
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;
    await g(`(${D}.K.clock = ${T0}, ${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${D}.S().school.certs.nightLaw = ${T0} - 86400000, true)`);
    await g(`(() => { const sp = ctx.civic.spot("court"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 1.2, 0.05, sp.z + sp.nz * 1.2); F.phase = "walk"; return true; })()`);
    await t.frames(4);
    await g(`(ctx.civic.enter("court"), true)`);
    if (!await inLobby()) return;
    await t.frames(20);
    t.check("the lawyer's exam is PLAYED (examPlay: bar)", await g(`${D}.ROLES.lawyer.examPlay === "bar" && ${D}.ROLES.lawyer.bar.cases.length >= 3`));

    // one sitting: → { lines: the witness lines heard, obj: the objection's word seen, word: the ruling's word, choices }
    const sit = async (caseId, objectAt, pics) => {
      await g(`(${LW}.force.bar = ${JSON.stringify(caseId)}, ${LW}.force.slow = ${SHOTS ? 3 : 1}, true)`);
      await useHot("clerk");
      await pickOpt(/Take the bar exam/);
      const c0 = await coins();
      await pickOpt(/Take the test · 150/);
      for (let i = 0; i < 60 && await g(`ctx.state`) !== "placesHearing"; i++) { await advance(); await t.frames(6); }
      if (!await t.until(`__lulu3d.state === "placesHearing"`, "into Courtroom 2B (the mock hearing)", 30000)) return null;
      const out = { paid: c0 - await coins(), lines: [], choices: [], obj: false, word: "" };
      out.title = await t.L(`import("./js/features/places/courts.js").then(m => { const H = m.courtsDebug && m.courtsDebug.H ? m.courtsDebug.H() : null; return H ? { title: H.c.title, lulu: H.cast.lulu.obj.position.toArray().map(v => +v.toFixed(2)), witness: !!H.cast.witness, client: !!H.cast.client } : null; })`).catch(() => null);
      for (let k = 0; k < 3; k++) {
        const o = await opts(160);
        if (!o.length) break;
        out.lines.push((await text()).slice(0, 160)); out.choices.push(o);
        if (pics && k === objectAt) { await t.frames(SHOTS ? 30 : 2); await shots("careers-world-bar-line"); }
        if (k === objectAt) {
          await pickOpt(/Objection/);
          out.obj = await t.until(`!!document.querySelector(".careers-word")`, "OBJECTION!", 12000);
          if (pics) { await t.frames(8); await t.shot("careers-world-bar-objection-844x390"); }
          break;
        }
        await pickOpt(/Nothing, Your Honor/);
      }
      for (let i = 0; i < 120 && !/PASSED|NOT YET/.test(out.word); i++) { out.word = await t.L(`(document.querySelector(".careers-word") || {}).textContent || ""`); if (!/PASSED|NOT YET/.test(out.word)) { const x = await text0(); if (await g(`ctx.dialogOpen`) && !/FELDMAN/.test(x)) await advance(); await t.frames(4); } }
      if (pics) { await t.frames(8); await t.shot("careers-world-bar-passed-844x390"); }
      out.judge = (await waitLine(/FELDMAN.*(tomorrow|Welcome to the bar)/i, /FELDMAN/)).slice(0, 140);
      if (pics) { await t.frames(SHOTS ? 30 : 2); await shots("careers-world-bar-judge"); }
      await g(`(${LW}.force.slow = 1, true)`);
      for (let i = 0; i < 60 && await g(`ctx.state`) === "placesHearing"; i++) { await advance(); await t.frames(6); }
      if (!await inLobby()) return out;
      out.lobby = (await waitLine(/bar exam.*patient|Clerk.*passed the bar/i, /bar exam|Clerk/)).slice(0, 140);
      await drain();
      return out;
    };

    await step("fail", async () => {
      // the pigeon case: the bad line is the SECOND — she objects on the first (a fine line): overruled, not this time
      const r = await sit("pigeon", 0, false);
      if (!r) return;
      console.log("   bar fail:", JSON.stringify(r));
      t.check(`paid the 150 at the clerk, into 2B: ${JSON.stringify(r.title)}`, r.paid === 150 && r.title && /PIGEON/.test(r.title.title) && r.title.witness && r.title.client && Math.abs(r.title.lulu[0] + 1.95) < 0.2);
      t.check(`after the witness's line: two choices, object or "Nothing, Your Honor" (${JSON.stringify(r.choices[0])}) — her prompt quotes his line (${r.lines[0]})`, /pigeons in the park/.test(r.lines[0]) && r.choices[0] && r.choices[0].length === 2 && /Objection/.test(r.choices[0][0]) && /Nothing/.test(r.choices[0][1]));
      t.check(`objected on a FINE line: OBJECTION!, then NOT YET! — "${r.word}"`, r.obj && /NOT YET/.test(r.word));
      t.check(`…the judge's line + the clerk's "tomorrow" in the lobby; not hired, nothing on her record (${r.lobby})`, /tomorrow/i.test(r.judge) && /patient/i.test(r.lobby) && !await g(`${C}.has("lawyer")`) && !await g(`!!${D}.S().exams.bar`) && await g(`${BAR}.stats.failed`) === 1);
      await useHot("clerk"); await pickOpt(/Take the bar exam/);
      const said = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
      // (no wall since ci/limits #13 — "a price, not a lock": a same-day resit pays the proctor again, ≥ the exam's fee;
      //  the clerk SAYS it — "Again? Today?" — and nothing is taken until she picks it)
      const cB = await coins();
      const opts = await hasOpts() ? await t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`) : [];
      const fee = Math.max(...opts.map(x => (/Sit it again today[^0-9]*([0-9,]+)/.exec(x) || [])[1]).filter(Boolean).map(x => +x.replace(/,/g, "")));
      t.check(`a resit the same day: the clerk says so, and it costs the proctor's fee again (≥ 150), not free (${said.slice(0, 80)})`, /Again\?/.test(said) && fee >= 150 && !opts.some(x => /Take the bar exam|Take the test/.test(x)), JSON.stringify(opts));
      await drain();
      t.check("…Not now: nothing taken", (await coins()) === cB);
    });

    await step("pass", async () => {
      await g(`(${D}.K.clock += 86400000, true)`);
      const r = await sit("pigeon", 1, true);
      if (!r) return;
      console.log("   bar pass:", JSON.stringify(r));
      t.check(`the next day: let the fine line go, OBJECTED on the one that doesn't hold up → OBJECTION!, PASSED! — "${r.word}" (${r.lines.length} lines heard)`, r.obj && /PASSED/.test(r.word) && r.lines.length === 2);
      t.check(`…sustained in the judge's words (${r.judge})`, /Welcome to the bar/.test(r.judge));
      t.check(`…and in the lobby the clerk hires her: Fresh Out (${r.lobby})`, /passed the bar/.test(r.lobby) && await g(`${C}.has("lawyer") && ${C}.rank("lawyer") === 1`) && await g(`!!${D}.S().exams.bar`) && await g(`${BAR}.stats.passed`) === 1);
    });
  },
};
