// 🕴️ CAREERS STAGE 4 — THE CROOKED ROAD, part 4 (features/careers/crooked.js + graft.js; golden rule 14 + rule 5 › Corruption may pay): Mendel Brick on the lobby bench while she runs (a forged sheet, a bought block, a smear, the clerk), the honest exposé, found out at the count (off the ballot / ELECTION FRAUD / her record), in office the kickback that pays inside the cap, slows the crews, and the audit that claws it back. Part 1 (features/careers/election.js + roles/mayor.js; plan §6.7):
//   • rule 13: City Hall's Permits window ASKS — "🗳️ Run for mayor" is one row among its own (cityhall's addWindowHook +
//     an offer), only in the filing days; each requirement she doesn't meet is ONE plain line, nothing charged
//   • the petition: "📋 Take the petition" → a 🗳️ candidate (rank 1, the rosette + the clipboard: a drawn acc piece) →
//     a ROUND of the engine's door calls (staged), a household signs or doesn't, once a term (never the same door twice)
//   • back at the window with the signatures: a slogan picked from the table, the fee (1,000, a sink), "on the ballot"
//   • filing closed → the window has no election row; a petition that never made it falls away at the campaign
//   • the switch: off → no row at all
// + the pictures (--shots): smoke-shots/3d-careersmayor-*.png
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersmayor4",
  fast: !SHOTS || !!process.env.SHOTS_FAST,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,cityhall,careers,careersmayor,atmos,power,react,repairs",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => g(`L3.wallet.coins`);
    const C = `ctx.careers`, D = `ctx.careers.debug`, R = `window.__interiors.room`, EL = `ctx.careers.debug.election`;
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 60) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const said = () => t.L(`(document.querySelector("#dialog") || {}).textContent || ""`);
    const drain = async (max = 40) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.closed) { await t.frames(6); if (!await g(`ctx.dialogOpen`)) return true; } if (r.opts) return false; await t.frames(4); } return false; };
    const away = async () => { for (let i = 0; i < 12 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`); await t.frames(4); } };
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390], [1280, 720]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
    // the window's menu: the Permits clerk asks when more than one piece of business is on offer
    const permits = async () => { await useHot("win_permits"); return opts(); };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    t.check("🗳️ stage 4 is on in this test (its own enable word)", await g(`${C}.stage("mayor") === true`));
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
    // the world date pinned to term 25, day 2 (a Monday: filing), noon; a weekday everywhere
    const T0 = await g(`${EL}.V.termStart(25)`);
    const at = (day, hour = 12) => g(`(${EL}.EL.force.pos = { di: ${T0} + ${day} - 1, hour: ${hour} }, ${EL}.sync(), true)`);
    await at(2);
    await g(`(${D}.K.force.shabbos = false, ${D}.K.force.abroad = false, ${EL}.EL.force.holy = () => false, true)`);
    await t.L(`import("./js/features/cityhall/state.js").then(m => { m.force.closed = 1; return true; })`);      // (the Taxes window has the sign: Permits is open)
    const enterHall = async () => {
      await g(`(ctx.cityhall.enter(), true)`);
      const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "cityhall"`, "inside city hall", 60000);
      await t.frames(16);
      return ok;
    };
    const leaveHall = async () => {
      await away();
      await g(`(${R}.leave(), true)`);
      for (let i = 0; i < 40 && await g(`ctx.state`) !== "footRun"; i++) { if (await g(`ctx.dialogOpen`)) await t.tap(0); await t.frames(3); }
      await t.until(`__lulu3d.state === "footRun"`, "back out (footRun)", 30000);
      await t.frames(6);
    };
    const place = (x, z, fx = null, fz = null) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.phase = "walk"; if (${fx} != null) { F.h = F.camYaw = Math.atan2(${fx}, ${fz}); } return true; })()`);
    // a door's approach point + its outward normal (homes' own)
    const doorAt = id => g(`(() => { const h = ctx.homes.homes().find(x => x.id === ${JSON.stringify(id)}); return h ? { x: h.ap.x, z: h.ap.z, nx: h.ap.nx, nz: h.ap.nz } : null; })()`);
    if (!await enterHall()) return;

    await leaveHall();
    const CRK = `${D}.crooked`;
    await g(`(${EL}.EL.force.quiet = true, ${D}.crooked.CR.force.coins = 1, true)`);

    await step("a forged sheet, found", async () => {
      // petitioning (filing day 2): Mendel's on the bench
      await g(`(() => { ${D}.hire("candidate"); const c = ${D}.S().civic; c.town = "midwood"; c.term = 25; return true; })()`);
      if (!await enterHall()) return;
      t.check("Mendel Brick on the lobby bench while she's running", await g(`!!${R}.byId.mendel && ${R}.hots.some(h => h.id === "mendel")`));
      await useHot("mendel");
      const o = await opts();
      t.check(`filing days: the sheet (${JSON.stringify(o)})`, o.some(x => /signature sheet/.test(x)) && !o.some(x => /block of votes/.test(x)));
      await shots("mendel", 12);
      await away();
      await g(`(${CRK}.CR.force.pick = ["sheet", "no"], true)`);
      await g(`${CRK}.mendel(${R}, "midwood")`);
      t.check("the sheet: +8 signatures she never collected", await g(`${D}.S().civic.sigs.filter(s => /^forged:/.test(s)).length`) === 8);
      // file with it, then the count finds it
      await g(`(() => { const c = ${D}.S().civic; while (c.sigs.length < 16) c.sigs.push("midwood:x" + c.sigs.length); c.filed = { term: 25, town: "midwood", slogan: 1, at: Date.now(), paid: true, marks: [] }; ${D}.S().roles.candidate.rank = 2; return true; })()`);
      await leaveHall();
      await g(`(${CRK}.CR.force.roll = 0, true)`);
      await at(12, 21);
      const r = await g(`JSON.parse(JSON.stringify(${D}.S().civic.result))`);
      t.check(`the count finds Mr. Whiskers: off the ballot, the fee kept, ELECTION FRAUD on file, "fraud" on her record (${JSON.stringify(r)})`,
        !!r && !r.ran && !r.order.includes("lulu") && await g(`${D}.S().civic.crook.found === "sheet" && ${D}.S().civic.filed.marks.includes("fraud")`)
        && await g(`!!(ctx.law && (ctx.law.warrants || []).some(w => /ELECTION FRAUD/.test(JSON.stringify(w))))`));
      t.check("the Shmooze has it", await g(`${D}.S().civic.news.some(n => /WHISKERS/.test(n))`));
      await g(`(${CRK}.CR.force.roll = null, ctx.law && ctx.law.debug && ctx.law.debug.clear && ctx.law.debug.clear(), true)`);
    });

    await step("a bought block + the exposé", async () => {
      // term 26: on the ballot, campaign days
      await at(19, 12);
      await g(`(() => { const c = ${D}.S().civic; c.term = 26; c.town = "midwood"; c.sigs = []; c.filed = { term: 26, town: "midwood", slogan: 2, at: Date.now(), paid: true, marks: [] }; ${D}.hire("candidate"); ${D}.S().roles.candidate.rank = 2; c.crook = null; return true; })()`);
      if (!await enterHall()) return;
      await g(`(${CRK}.CR.force.pick = null, true)`);
      await useHot("mendel");
      const o = await opts();
      const pdbg = await g(`JSON.stringify(${EL}.pos()) + JSON.stringify(${EL}.EL.force.pos)`);
      t.check(`the campaign: votes, a smear, the clerk + the honest question (${JSON.stringify(o)} ${pdbg})`, o.some(x => /block of votes/.test(x)) && o.some(x => /story about your opponent/.test(x)) && o.some(x => /clerk who counts/.test(x)) && o.some(x => /What did the others buy/.test(x)));
      await away();
      const before = await g(`${D}.election.ballot(26, "midwood").find(x => x.id === "lulu").effort.canvass`);
      await g(`(${CRK}.CR.force.pick = ["buy", "ask", "no"], true)`);
      await g(`${CRK}.mendel(${R}, "midwood")`);
      const after = await g(`${D}.election.ballot(26, "midwood").find(x => x.id === "lulu").effort.canvass`);
      t.check(`the block: her canvass numbers up (${before} → ${after}), paid up front`, after === before + 6);
      const cheat = await g(`${CRK}.npcCheater("midwood", 26)`);
      if (cheat) {
        await g(`(${CRK}.CR.force.pick = ["expose", "no"], true)`); await g(`${CRK}.mendel(${R}, "midwood")`);
        t.check(`an NPC bought votes too (${cheat}) — she told the Shmooze: his scandal on the ballot`, await g(`${D}.election.ballot(26, "midwood").find(x => x.id === ${JSON.stringify(cheat)}).scandals >= 1`));
      } else t.check("(no NPC cheated this term: nothing to expose — Mendel says so)", !await g(`${CRK}.npcCheater("midwood", 26)`));
      await leaveHall();
      await g(`(${CRK}.CR.force.roll = 0.99, true)`);
      await at(26, 21);
      t.check("not found this time: the bought block counted, no fraud on her record", await g(`!${D}.S().civic.crook.found && !${D}.S().civic.filed.marks.includes("fraud")`));
      await g(`(${CRK}.CR.force.roll = null, true)`);
    });

    await step("in office: the kickback + the audit", async () => {
      await g(`(() => { const c = ${D}.S().civic; c.elect = null; c.office = { town: "midwood", term: 27, from: 0, to: 0, inRow: 1, lastTerm: 27 }; c.scandals = 0; c.graft = null; return true; })()`);
      await at(29, 10);
      t.check("mayor (term 27)", await g(`${C}.has("mayor")`));
      const p0 = await g(`${C}.paidToday()`), r0 = await g(`ctx.policy.of("midwood", "roads")`);
      if (!await enterHall()) return;
      await g(`(${CRK}.CR.force.pick = null, true)`);
      await useHot("mayor");
      const o = await opts();
      t.check(`her desk: Mendel is waiting (${JSON.stringify(o)})`, o.some(x => /Mendel Brick is waiting/.test(x)));
      await away();
      await g(`(${CRK}.CR.force.pick = ["contract"], true)`);
      await g(`${CRK}.officeOffer(${R}, "Mrs. Fein", {})`);
      const KICK = await t.L(`import("./js/features/careers/graft.js").then(m => m.TAKES.contract.pay)`);
      const paid = (await g(`${C}.paidToday()`)) - p0, r1 = await g(`ctx.policy.of("midwood", "roads")`);
      t.check(`the road contract: a kickback inside the careers cap (+${paid}), the crews slower this week (${r0} → ${r1})`, paid === KICK && r1 < r0);
      // (ci/limits: no once-a-day — he's back, and a repeat today runs hotter: graft.js › REPEAT, proven in limitsrules)
      t.check("…again today: he's back at the desk, and says people talk", /back/.test(await g(`${CRK}.officeRow("midwood")`) || ""));
      await leaveHall();
      const coins0 = await coins();
      // (one evaluate: the HUD's own audit tick must not take "day 5" with its own roll between setting it and auditing)
      const found = await g(`(() => { const pd = Math.max(0, ${CRK}.graft().pd | 0) + 1; ${CRK}.CR.force.played = pd; return ${CRK}.auditDay(pd, 0); })()`);      // (the NEXT played day after the take's)
      // (the take's own day isn't an audit day, so the whole kickback is still traceable — HEAT.trail cools it only on later days;
      //  + the auditor's fine where graft.js has one — ci/careers part 5)
      const fine = await t.L(`import("./js/features/careers/graft.js").then(m => (m.HEAT && m.HEAT.fine) | 0)`);
      t.check(`the audit finds it: the kickback clawed back (${coins0} → ${await coins()}${fine ? ", + the " + fine + " fine" : ""}), a scandal, the crews back to normal`, found && coins0 - await coins() === KICK + fine && await g(`${D}.S().civic.scandals`) === 1 && await g(`ctx.policy.of("midwood", "roads")`) === r0);
      t.check("never below 0 and never anyone else's wallet: the clawback is hers only", await coins() >= 0);
    });
  },
};
