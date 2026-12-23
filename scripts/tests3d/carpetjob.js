// 🧶 THE CARPET JOB (features/fedprison › carpet.js — roadmap 78, the big scheme; ci/smallthings):
//   • the long run (pure): the whole plan played well pays a little ONCE (inside the crooked band), each piece helps, a wrong
//     answer hurts, going back to prison to do it again loses
//   • inside: Sal's idea (on a napkin) → Yossel's badge (a masterpiece wants ink) → Hershy's form + the rehearsal → Marty; a
//     whisper overheard = a write-up and nothing arranged; the evening count finds the napkin; a man she named is out
//   • outside: 📱 the row with the napkin; "Carpet inspection." at the casino cage asks what they told her; right → hot money
//     less the crew's end; wrong → security, the badge eaten or found (a FEDERAL charge on top)
// Pictures (CARPET_PICS=1): 3d/docs/qa/carpetjob-<what>-<side>.png (kept as .jpg)
const path = require("path"), url = require("url");
const PICS = process.env.CARPET_PICS === "1";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa"), FP = path.resolve(__dirname, "..", "..", "3d", "js", "features", "fedprison");
const F = `ctx.fedprison`, FD = `ctx.fedprison.debug`, CP = `ctx.fedprison.debug.carpet`, RB = `ctx.rob.debug`;
module.exports = {
  name: "carpetjob",
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 1,
  fast: !PICS,
  query: "&enable=law,foot,atmos,interiors,phone,onegame,clothes,usables,underworld,react,seasons,robbery,fedprison",
  save2d: { totalCoins: 5000, convictions: 0, offenses: 0, ownedSkins: ["pink"], selectedSkin: "pink", wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async (what, sides = ["side"]) => { if (!PICS) return; for (const s of sides) { const [w, h] = s === "side" ? [844, 390] : [390, 844]; await t.page.setViewportSize({ width: w, height: h }); await t.frames(20); await t.page.screenshot({ path: path.join(DIR, `carpetjob-${what}-${s}.png`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(4); };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    // ── the long run ──
    const CR = await import(url.pathToFileURL(path.join(FP, "carpetrules.js")).href), { CARPET } = await import(url.pathToFileURL(path.join(FP, "carpetdata.js")).href);
    const { BAR } = await import(url.pathToFileURL(path.join(FP, "..", "robbery", "data.js")).href);
    const best = CR.simCarpet({ careers: 8000 }), byPiece = [0, 1, 2, 3, 4].map(pieces => Math.round(CR.simCarpet({ careers: 8000, pieces }).firstJob)), slip = CR.simCarpet({ careers: 8000, slips: 1 }), farm = CR.simCarpet({ careers: 3000, jobs: 6, who: "reckless" }), long = CR.simCarpet({ careers: 3000, jobs: 6 }), loose = CR.simCarpet({ careers: 3000, jobs: 6, who: "careless" });
    t.check(`💰 the whole plan, played well: once ${Math.round(best.firstJob)}, and ${Math.round(long.per)} a job over six with a month and a half between — more than the honest hour it costs (${BAR.hour}); its best clean take ${best.maxClean} = 2–4 honest hours`, best.firstJob > 1.1 * BAR.hour && long.per > 1.05 * BAR.hour && best.maxClean >= 2 * BAR.hour && best.maxClean <= 4 * BAR.hour);
    t.check(`🧩 every piece is worth its cut (${byPiece.join(" → ")}); one wrong answer costs (${Math.round(slip.firstJob)})`, byPiece.every((v, i) => !i || v > byPiece[i - 1]) && slip.firstJob < best.firstJob);
    t.check(`🔁 never a faucet: at every count night, careless ${Math.round(loose.per)} a job; reckless, job by job ${farm.perJob.map(Math.round).join(", ")}`, loose.per < BAR.hour && farm.perJob.slice(1).every(v => v < 0) && farm.mean < 0);
    t.check("🤫 more whispers a day are likelier overheard; no napkin, no cell search", CR.whisperP(3) > CR.whisperP(0) && CR.whisperP(99) < 1 && CR.searchP({ napkin: false }, 9) === 0 && CR.searchP({ napkin: true }, 2) > CR.searchP({ napkin: true }, 0));

    // ── inside ──
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    await g(`L3.startRun({ mode: "cruise" })`);
    await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.fedprison.sentence(["SECURITIES FRAUD"]))`);
    const inRoom = id => `__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "${id}"`;
    // (one step of a talk: finish the typing; a choice waits for us, a plain line is put away)
    const step = () => t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return null; m.dialogFastForward(); if (m.isChoiceOpen()) return [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent); m.closeDialog(); return []; })`);
    /** Play the talk, choosing the option each regex names in turn, until `until`. */
    async function talk(until, res = [], label = "", max = 260) {
      const list = [...res]; let stuck = 0;
      for (let i = 0; i < max; i++) {
        if (!list.length && await g(until)) return true;
        const o = await step();
        if (o && o.length) {
          const k = list.length ? o.findIndex(x => list[0].test(x)) : -1;
          if (k >= 0) { list.shift(); stuck = 0; await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`); }
          else if (++stuck > 25) { t.check(label || until, false, "no option " + list[0] + " in " + o.join(" | ")); return false; }
        }
        await t.frames(3);
      }
      t.check(label || until, false, "never reached; left " + list.join(" ")); return false;
    }
    const idle = `!document.querySelector("#dialog.open") && !(window.__interiors && __interiors.room && __interiors.room.busy)`;
    await t.until(inRoom("fedprison"), "the bus to the camp", 90000);
    t.check("🏛️ inside Shlufy Pines", await g(inRoom("fedprison")));
    await talk(`${F}.term.searched && ${idle}`, [], "the search");
    const visit = async (hot, res, dx = 0) => {
      await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "${hot}"); const p = r.lulu.obj.position; p.x = h.x + ${dx}; p.z = h.z + 0.3; r.__t = Promise.resolve(h.action(r)).then(() => { r.__done = true; }); r.__done = false; return true; })()`);
      return talk(`__interiors.room.__done && ${idle}`, res, hot + " " + res.join(" "));
    };
    const rows = id => g(`${CP}.crewRows("${id}").map(r => r.label)`);
    t.check("🙅 a stranger has no carpet to talk about", (await rows("sal")).length === 0);
    await g(`(${FD}.S.contacts = { sal: { term: 0, day: 1 }, yossel: { term: 0, day: 1 }, hershy: { term: 0, day: 1 }, marty: { term: 0, day: 1 } }, true)`);
    t.check("🧶 Sal has something bigger; nobody else has heard of a carpet yet", (await rows("sal")).length === 1 && (await rows("yossel")).length === 0);
    const tot0 = await g(`${F}.term.total`);
    await g(`(${CP}.CFORCE.overheard = 0, true)`);
    await visit("sal", [/Something bigger/, /No napkins/]);
    t.check("👮 overheard: a write-up, ten more days, no plan", (await g(`${F}.term.total`)) === tot0 + 10 && !(await g(`${CP}.plan()`)));
    await g(`(${CP}.CFORCE.overheard = 0.99, true)`);
    await g(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "sal"); r.lulu.obj.position.x = h.x; r.lulu.obj.position.z = h.z + 0.3; h.action(r); return true; })()`);
    await talk(`[...document.querySelectorAll("#dialog .opt")].some(b => /napkin/.test(b.textContent))`, [/Something bigger/], "Sal's pitch"); await t.frames(20); await shot("pitch", ["side", "up"]);
    await talk(idle, [/Draw it on a napkin/], "Sal's idea");
    t.check("🧻 the idea, on a napkin", await g(`!!${CP}.plan() && ${CP}.plan().napkin`));
    await g(`(Object.assign(${CP}.plan(), { badge: 1, pile: 2, copy: 0 }), true)`);
    await visit("library", [/The badge/, /masterpiece/]);
    t.check("🎨 a masterpiece wants a coffee and stamps: nothing yet", await g(`${CP}.plan().pass`) === 0);
    await g(`(Object.assign(${FD}.S.term.bag, { coffee: 1, stamps: 1 }), ${CP}.CFORCE.overheard = 0.99, true)`);
    await visit("library", [/The badge/, /masterpiece/]);
    t.check("🖋️ Yossel's masterpiece: the coffee and the stamps are in it", await g(`${CP}.plan().pass === 2 && ${FD}.S.term.bag.coffee === 0 && ${FD}.S.term.bag.stamps === 0`));
    await g(`(${CP}.CFORCE.overheard = 0.99, true)`);
    await visit("hershy", [/paperwork/, /Write it up/]);
    await g(`(${CP}.CFORCE.flop = 0, true)`);
    const tot1 = await g(`${F}.term.total`);
    await visit("hershy", [/Rehearse/]);
    t.check("🧺 the towel unrolls at CO Pinsky's feet: a write-up", await g(`!${CP}.plan().rehearsed && ${F}.term.total`) === tot1 + 10);
    await g(`(${CP}.CFORCE.flop = 0.9, true)`);
    await visit("hershy", [/Rehearse/]);
    t.check("📋 Hershy's form, and the rehearsal", await g(`${CP}.plan().page && ${CP}.plan().rehearsed`));
    await visit("marty", [/Marty/, /What carpet/]);
    t.check("🙄 \"What carpet?\" — now everybody's asking", await g(`${CP}.plan().rumor`));
    await g(`(${CP}.CFORCE.overheard = 0.99, true)`);
    await visit("marty", [/Marty/, /You're in/]);
    t.check("📞 Marty's in (and the rumor stops)", await g(`${CP}.plan().phone && !${CP}.plan().rumor`));
    // the evening count
    const eve = async (force, re) => { await g(`(${CP}.CFORCE.search = 0, Object.assign(${CP}.CFORCE, ${JSON.stringify(force)}), __interiors.room.__done = false, ${CP}.evening(__interiors.room).then(() => { __interiors.room.__done = true; }), true)`); return talk(`__interiors.room.__done && ${idle}`, [re], "the cell check"); };
    await eve({ nose: 0.1 }, /Blow my nose/);
    t.check("🤧 the napkin survives a nose", await g(`${CP}.plan().napkin && ${CP}.plan().pass === 2`));
    const snap = await g(`JSON.parse(JSON.stringify(${CP}.plan()))`);
    await eve({}, /Hand it over/);
    t.check("🫳 handed over: the napkin and the badge are gone", await g(`!${CP}.plan().napkin && ${CP}.plan().pass === 0`));
    await g(`(Object.assign(${CP}.plan(), ${JSON.stringify(snap)}), true)`);
    await eve({}, /Eat the napkin/);
    t.check("🍴 eaten: no napkin, the plan stands", await g(`!${CP}.plan().napkin && ${CP}.plan().pass === 2`));
    t.check("🕴️ a man she names takes his piece with him, and it's riskier", await g(`(() => { const P = ${CP}.plan(), R = ${CP}.CR; return R.standing(P, ["yossel"]).pass === 0 && R.baseRisk(P, { informed: ["yossel"] }) > R.baseRisk(P) + 0.25; })()`));
    await g(`(Object.assign(${CP}.plan(), ${JSON.stringify(snap)}), true)`);
    // ── out ──
    await g(`(() => { const T = ${FD}.S.term; T.served = T.total - T.good - T.cut - 1; T.slot = 0; return true; })()`);
    await g(`(__interiors.room.hots.find(h => h.id === "count").action(__interiors.room), true)`);
    await talk(`!${F}.serving && ["playing", "footRun"].includes(__lulu3d.state)`, [], "out at home");
    t.check("✉️ Sal writes: the night of the count", await g(`ctx.phone.inbox.msgs.some(m => /carpet's waiting/.test(m.msg))`));
    // ── at the cage ──
    const cn = await g(`(() => { const R = ${RB}.R; for (let d = 20786; d < 20800; d++) if (R.countNight(d)) return d; return 0; })()`);
    await g(`(${RB}.RB.force.day = ${cn} - 1, true)`);
    t.check(`📱 the row says which day (${await g(`${CP}.when()`)})`, /Mon|Tues|Wednes|Thurs/.test(await g(`${CP}.when()`)));
    await g(`(${RB}.RB.force.day = ${cn}, ${RB}.RB.force.hour = 2, ${RB}.S.places = {}, ${RB}.S.cageDay = null, true)`);
    t.check("🌙 …and tonight when it is", await g(`${CP}.when()`) === "tonight");
    t.check("🧻 the napkin has what they told her on it", await g(`(() => { const s = ${CP}.napkinSvg(${CP}.plan()); return /Shaggy Berber/.test(s) && /fourteen, brushed/.test(s) && /pink copy/.test(s); })()`));
    await g(`(ctx.phone.openPhone("messages", { pin: "fpCarpet" }), true)`); await t.frames(30);
    t.check("📱 …drawn in Messages › the carpet job", await t.L(`[...document.querySelectorAll("svg")].some(s => /plan on a napkin/.test(s.getAttribute("aria-label") || ""))`));
    await shot("napkin", ["up"]);
    await g(`(ctx.phone.closePhone(), true)`); await t.frames(10);
    const enter = async () => {
      if (await g(`__lulu3d.state === "playing"`)) { await g(`ctx.foot.start("droveOff")`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000); }
      await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
      await t.until(inRoom("casino"), "inside the casino", 60000);
      await t.until(`__interiors.room.hots.some(h => h.id === "robCage")`, "the cage's side door", 10000);
      await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "robCage"); r.lulu.obj.position.set(h.x + 0.3, 0, h.z + 0.4); r.lulu.obj.rotation.y = -Math.PI / 2; return true; })()`);
    };
    const start = (roll, o = {}) => g(`(Object.assign(${RB}.RB.force, { roll: ${roll}, eye: false, menu: null, react: null }, ${JSON.stringify(o)}), window.__job = null, ${RB}.cage.menu(__interiors.room).then(r => { window.__job = r || "none"; }), true)`);
    await enter();
    const w0 = await coins(), hot0 = await g(`ctx.rob.hot`), n = await g(`${RB}.cage.cageHere()`);
    await start(false);
    await talk(`true`, [/Carpet inspection/], "the row at the cage");
    await talk(`[...document.querySelectorAll("#dialog .opt")].some(b => /Berber/.test(b.textContent))`, [], "the badge question"); await shot("badge", ["side", "up"]);
    await talk(`true`, [/Shaggy Berber/, /fourteen, brushed/, /All of it/], "the right answers");
    await t.frames(PICS ? 14 : 2); await shot("roll");
    await talk(`true`, [/pink copy/], "the paperwork");
    if (PICS) { await talk(`${FD}.LOG.some(e => e.ev === "cageGo")`, [], "lifted"); await t.frames(4); await shot("lift", ["side", "up"]); }
    await talk(`!!window.__job && ${idle}`, [], "the job ends");
    const got = (await g(`ctx.rob.hot`)) - hot0, cut = CARPET.cut.sal + CARPET.cut.yossel[2] + CARPET.cut.hershy + CARPET.cut.marty;
    t.check(`🧶 out the side door: +${got} hot of ${n} (the crew's ${Math.round(cut * 100)} % is out), not a clean coin`, await g(`window.__job`) === "ok" && Math.abs(got - n * (1 - cut)) <= 2 && (await coins()) === w0);
    t.check("🧾 no wrong answers; the plan is spent, the casino has met a carpet inspector", await g(`${FD}.LOG.filter(e => e.ev === "cageAsk").every(e => e.ok) && !${CP}.plan() && ${CP}.CR.fameNow(${FD}.S.fame) > ${CARPET.famous - 0.01}`));
    t.check("…and the row is gone from the cage and the 📱", await g(`${CP}.ENTRY.label()`) === null);
    // ── wrong: the badge is eaten, then (another plan) found ──
    const again = async (eat, badgeRe) => {
      await g(`(${FD}.S.carpet = Object.assign(${CP}.CR.newPlan(0, false), { badge: 0, pass: 1 }), ${RB}.S.cageDay = null, ${CP}.CFORCE.eat = ${eat}, true)`);
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = []; }); return true; })`);
      await start(true);
      await talk(`true`, [/Carpet inspection/, /Rhoda Runner/, /millimetres/, /Half/], "a wrong name");
      await talk(`true`, [badgeRe], "security");
      await talk(`!!window.__job`, [], "walked out");
      return g(`ctx.law.warrants`);
    };
    const w1 = await again(0.1, /Eat the badge/);
    t.check(`🍴 it unrolls; the badge is eaten: only the cage is on the sheet (${w1.join(", ")})`, await g(`window.__job`) === "security" && w1.some(c => /CASINO CAGE/.test(c)) && !w1.some(c => /CARPET INSPECTOR/.test(c)));
    await t.until(`!!${RB}.RB.outside || __lulu3d.state !== "interior"`.replace(/ctx\./g, "__lulu3d.ctx."), "out of the casino", 15000);
    await t.until(`__lulu3d.state === "footRun"`, "on the street", 20000);
    await g(`(${RB}.RB.outside = null, ctx.foot.debug && ctx.foot.endChase && ctx.foot.endChase(), true)`);
    t.check("🏛️ the forged badge is a federal charge", await g(`${F}.isFederal(${JSON.stringify(CARPET.charge)})`));
    t.check("📱 Sal heard about it", await g(`ctx.phone.inbox.msgs.some(m => /It unrolled/.test(m.msg))`));
    await g(`(Object.assign(${RB}.RB.force, { roll: null, eye: null, day: null, hour: null }), true)`);
  },
};
