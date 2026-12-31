// 🗂️ MORE SECRETARIES AT DOORS (features/secretary/doors.js — ci/scandal part 2, roadmap 66): each a person in the way with a
// character, an official road and a crooked one that can go wrong — their rows join the person's ONE menu (golden rule 13):
//   • a company's RECEPTIONIST (corporate's front desk, DESK_EXTRA): 📅 a meeting with the boss (his opening in a day or two,
//     or 🌷 tulips today — a gamble that comes out as a story about HER), 🗞️ what she says, 👀 the file on the counter
//   • MR. GORNISHT at the Fairness Commission's window (wallst's CLERK_ROWS): 🗞️ / 👀 always; with a listing ban on her file,
//     📝 an appeal (form 7-B: in a few played days the ban is halved) or 📂 the bottom of the pile (the ban is gone — or
//     BRIBING A PUBLIC SERVANT + her name in the paper)
const Q = "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react,power,cityhall,corporate,stocks,finance,wallst,manhattan,scandal,secretary,community,connect";
module.exports = {
  name: "secretarydoors",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    const SHOTS = process.argv.includes("--shots") || process.env.DOOR_SHOTS === "1";
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const SC = `ctx.secretary`, SD = `ctx.secretary.debug`, R = `window.__interiors.room`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const hasOpts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].length > 0`);
    const advance = async () => {
      if (!await g(`ctx.dialogOpen`)) return { closed: true };
      if (await hasOpts()) return { opts: true };
      await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(3);
      return t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return { closed: true }; if (m.isChoiceOpen()) return { opts: true }; const txt = (document.querySelector("#dialog") || {}).textContent || ""; m.closeDialog(); return { txt }; })`);
    };
    const opts = async (max = 60) => { for (let i = 0; i < max; i++) { const r = await advance(); if (r.opts) break; await t.frames(4); } return t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`); };
    const pickOpt = async re => { const o = await opts(); const txt = await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent)); if (!b) return null; b.click(); b.click(); return b.textContent; })()`); if (!txt) t.check(`an option like ${re}`, false, JSON.stringify(o)); await t.frames(6); return txt; };
    const said = [];
    const drain = async (max = 40) => { for (let i = 0; i < max; i++) { await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(2); const tx = await t.L(`(document.querySelector("#dialog") || {}).textContent || ""`); if (tx && said[said.length - 1] !== tx) said.push(tx); const r = await advance(); if (r.txt) said.push(r.txt); if (r.closed) { await t.frames(6); if (!await g(`ctx.dialogOpen`)) return true; } if (r.opts) return false; await t.frames(4); } return false; };
    const useHot = id => g(`(() => { const rt = ${R}, h = rt && rt.hots.find(x => x.id === ${JSON.stringify(id)}); if (!h) return false; rt.lulu.obj.position.set(h.x, 0, h.z); rt.use(h); return true; })()`);
    const shots = async name => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(14); await t.L(`import("./js/core/dialog.js").then(m => (m.dialogFastForward(), true))`); await t.frames(40); await t.page.screenshot({ path: `3d/docs/qa/secretary-doors-${name}-${w}x${h}-2026-12-21.png` }); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };

    const C = `ctx.corp`, CD = `ctx.corp.debug`, DR = `${SD}.doors`;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
    await g(`(ctx.scandal.debug.reset(), ctx.scandal.debug.FORCE.holy = false, ${SD}.reset(), ${SD}.FORCE.holy = false, ${CD}.CF.force.shut = false, ${CD}.ST.force.hour = 11, true)`);
    // (the world's own stories come with the calendar: while Mr. Gelt is on the front page his people say so instead, as they should. A day with nobody under fire: 2026-12-30)
    await g(`(ctx.scandal.debug.FORCE.wday = ${Date.UTC(2026, 11, 30) / 864e5}, true)`);
    t.check("…on a day nobody's in the paper", (await g(`ctx.scandal.under("gelt")`)) === "");

    await step("a company's receptionist", async () => {
      for (let i = 0; i < 6 && !(await g(`!!${CD}.CF.claimed`)); i++) { await g(`(${CD}.claimTick(), true)`); await t.frames(20); }
      await g(`${C}.enter("aba", ${CD}.frontHere())`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "corpOffice"`, "inside Gold Star", 60000)) return;
      await t.frames(30);
      await useHot("front");
      const o = await opts();
      t.check(`🗂️ Shaindy's ONE menu: the meeting, what she says, the counter — beside corporate's own rows (${JSON.stringify(o)})`, o.some(x => /A meeting with Mr\. Gelt/.test(x)) && o.some(x => /Anything interesting/.test(x)) && o.some(x => /file on the counter/.test(x)) && o.some(x => /Something else/.test(x)));
      await shots("receptionist");
      await pickOpt(/A meeting with/);
      const m = await opts();
      t.check(`📅 his next opening in a day or two, or tulips with their odds (${JSON.stringify(m)})`, m.some(x => /Book the opening/.test(x)) && m.some(x => /Tulips.*150.*you get caught/.test(x)));
      await pickOpt(/Book the opening/); await drain();
      const day = await g(`${DR}.D().meet.aba.day`);
      t.check(`🗓️ booked for played day ${day}`, day > (await g(`${SD}.S.played`)));
      await g(`${SD}.days(2)`);
      await useHot("front"); await pickOpt(/will see me now/); await drain();
      t.check("🎩 the meeting: not on his payroll — he'll keep her in mind", await g(`${DR}.DR.log.some(x => x.ev === "hi" && x.co === "aba")`) && !(await g(`${DR}.D().meet.aba`)));
      // tulips that come out → a story about HER
      const c0 = await coins();
      await g(`(${SD}.FORCE.roll = 0.01, true)`);
      await useHot("front"); await pickOpt(/A meeting with/); await pickOpt(/Tulips/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check(`🌷 tulips: 150 (a sink: ${c0 - (await coins())}), he sees her today — and it came out: a story about HER`, c0 - (await coins()) === 150 && await g(`ctx.scandal.stories().some(s => s.who === "lulu" && /TULIPS/.test(s.head))`));
      // a leaky / sloppy one: what she says, the counter
      await g(`(${SD}.FORCE.roll = 0.0, true)`);
      await useHot("front"); await pickOpt(/Anything interesting/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check("🗞️ she talks: dirt on Mr. Gelt (features/scandal)", await g(`ctx.scandal.held().some(h => h.who === "gelt")`));
      const held1 = await g(`ctx.scandal.held().length`);
      await g(`(${SD}.FORCE.roll = 0.0, true)`);
      await useHot("front"); await pickOpt(/Anything interesting/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check("…and once she's said it today, she's said it (nothing more today, however leaky)", (await g(`ctx.scandal.held().length`)) === held1 && (await g(`${DR}.DR.log.filter(x => x.ev === "spill").length`)) === 1);
      await g(`(${R}.leave(), true)`); await t.until(`__lulu3d.state !== "interior"`, "out of the office", 20000); await t.frames(10);
    });

    await step("Mr. Gornisht at the Commission's window", async () => {
      if (!t.check("🏛️ Gelt Street is on in this page", await g(`!!(ctx.wallst && ctx.wallst.on)`))) return;
      await g(`(() => { const id = ctx.wallst.room("regulator"); ctx.interiors[id].enter({ exit: () => {}, from: "foot" }); return true; })()`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === __lulu3d.ctx.wallst.room("regulator")`, "inside the Commission", 60000)) return;
      await t.frames(30);
      await useHot("window");
      const o = await opts();
      t.check(`🪟 his ONE menu: his own rows + what he says + the counter — no ban, no ban rows (${JSON.stringify(o)})`, o.some(x => /What do you do here/.test(x)) && o.some(x => /Anything interesting/.test(x)) && o.some(x => /file on the counter/.test(x)) && !o.some(x => /Appeal|pile/.test(x)));
      await pickOpt(/Not now/); await drain();
      // a listing ban on her file (the Commission's own record)
      await g(`(ctx.finance.commission.case({ ticker: "", ban: { days: 20 }, why: "test" }), true)`);
      const u0 = await g(`ctx.finance.commission.banned().until`);
      await useHot("window");
      const o2 = await opts();
      t.check(`📝📂 with a ban: an appeal and the bottom of the pile, its price + odds (${JSON.stringify(o2)})`, o2.some(x => /Appeal the ban/.test(x)) && o2.some(x => /bottom of the pile.*400.*you get caught/.test(x)));
      await shots("gornisht");
      await pickOpt(/Appeal the ban/); await pickOpt(/form 7-B/); await drain();
      t.check("📝 form 7-B filed: the committee meets in a few played days", !!(await g(`${DR}.D().appeal`)));
      await g(`${SD}.days(3)`);
      await useHot("window"); await pickOpt(/Appeal the ban/); await drain();
      const u1 = await g(`ctx.finance.commission.banned() ? ctx.finance.commission.banned().until : 0`);
      t.check(`📝 …the committee met: the ban is cut in half (until ${u0} → ${u1})`, u1 > 0 && u1 < u0);
      // the bottom of the pile, gone right: the ban is gone
      const c0 = await coins();
      await g(`(${SD}.FORCE.roll = 0.99, true)`);
      await useHot("window"); await pickOpt(/bottom of the pile/); await pickOpt(/Slide it/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check(`📂 400 under the cooler (${c0 - (await coins())}): the ban is gone`, c0 - (await coins()) === 400 && !(await g(`ctx.finance.commission.banned()`)));
      // …gone wrong: a charge + her name in the paper
      await g(`(ctx.finance.commission.case({ ticker: "", ban: { days: 20 }, why: "test" }), true)`);
      const w0 = await g(`ctx.law.warrants.length`);
      await g(`(${SD}.FORCE.roll = 0.01, true)`);
      await useHot("window"); await pickOpt(/bottom of the pile/); await pickOpt(/Slide it/); await drain();
      await g(`(${SD}.FORCE.roll = null, true)`);
      t.check("📂 found: BRIBING A PUBLIC SERVANT on her file, the ban stays, and a story about HER", (await g(`ctx.law.warrants.length`)) > w0 && await g(`ctx.law.warrants.some(w => /FORM 7-B/.test(w))`) && !!(await g(`ctx.finance.commission.banned()`)) && await g(`ctx.scandal.stories().some(s => s.who === "lulu" && /COMMISSION/.test(s.head))`));
    });
  },
};
