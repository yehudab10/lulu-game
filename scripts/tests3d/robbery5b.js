// 🦹 ROBBERY, LANDING 5b, played (features/robbery — ci/robbery, roadmap 73):
//   • 🎰 the casino cage (cage.js): a ✋ at the cage's side door; case it (count night: fat · any other night: thin); Feivel
//     only for the family; the cart while he looks away → HOT (the eye in the sky may have her face); wrong → SECURITY walks
//     her out (nothing taken), the cops outside; 🎰 chips for the hot money (the house edge) or the eye calls it in
//   • ☂️ Nebech Mutual (links.js): a robbed till files a claim on the insurer's books (ctx.corp.effect); the fraud at her own
//     shop: a cheque — or the adjuster sees through it (a warrant); the adjuster remembers (the risk grows with her claims)
//   • 🏦 the bank again: after her heist the bank remembers her (bank@town)
// Pictures (ROBBERY_PICS=1): 3d/docs/qa/robbery-l5b-<what>-<side>.png at 844×390 + 390×844.
const path = require("path");
const PICS = process.env.ROBBERY_PICS === "1";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "robbery5b",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: PICS ? 2 : 1,
  fast: !PICS,
  query: "&enable=foot,atmos,law,underworld,react,seasons,corporate,careers,robbery",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, RB = `ctx.rob.debug`, C = `ctx.rob.debug.cage`, LK = `ctx.rob.debug.links`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const pic = async what => {
      if (!PICS) return;
      for (const [w, h, side] of [[390, 844, "up"], [844, 390, "side"]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.page.screenshot({ path: path.join(DIR, `robbery-l5b-${what}-${side}.png`) }); console.log("   · shot", what, side); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    await t.L(`import("./js/features/seasons/calendar.js").then(m => (m.setDate("2026-11-24T11:00"), true))`);
    t.check("🦹 live", await g(`!!ctx.rob && ctx.rob.live`));
    // ── the world's schedule (pure) ──
    const cn = await g(`(() => { const R = ctx.rob.debug.R; for (let d = 20786; d < 20800; d++) if (R.countNight(d)) return d; return 0; })()`);
    t.check(`📅 count night: one night a week (day ${cn})`, cn > 0 && await g(`(() => { const R = ctx.rob.debug.R; let n = 0; for (let d = 20786; d < 20786 + 28; d++) if (R.countNight(d)) n++; return n === 4; })()`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "cruise starts");
    await g(`ctx.foot.start("droveOff")`);
    await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000);
    await g(`(${RB}.RB.force.day = ${cn}, ${RB}.RB.force.hour = 2, ${RB}.S.places = {}, ${RB}.S.cageDay = null, true)`);
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    t.check("🎰 inside the casino", await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000));
    await t.until(`__interiors.room.hots.some(h => h.id === "robCage")`, "the cage's side door ✋", 10000);
    const lab = await t.L(`(() => { const h = __interiors.room.hots.find(h => h.id === "robCage"); return h.label(); })()`);
    t.check(`✋ at the cage's side door: "${lab}"`, /side door/.test(lab));
    const fat = await g(`${C}.cageHere()`);
    t.check(`💵 count night after midnight: the cage is fat (${fat})`, fat >= 380);
    await g(`(${RB}.RB.force.hour = 15, true)`);
    t.check(`💵 …any other time: change for the slots (${await g(`${C}.cageHere()`)})`, await g(`${C}.cageHere()`) < 100);
    await g(`(${RB}.RB.force.hour = 2, true)`);
    const R = `__interiors.room`;
    t.check("🃏 Feivel only knows the family", await g(`(${RB}.RB.force.menu = 3, ${C}.menu(window.__interiors.room))`) === "nofeivel");
    // walk her to the side door for the picture
    await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "robCage"); r.lulu.obj.position.set(h.x + 0.3, 0, h.z + 0.4); return true; })()`);
    const hot0 = await g(`${RB}.S.hot`), w0 = await g(`ctx.law.warrants.length`);
    const r1 = g(`(${RB}.RB.force.menu = 1, ${RB}.RB.force.roll = false, ${RB}.RB.force.eye = true, ${C}.menu(window.__interiors.room))`);
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "cageTry")`, "the cart job", 10000);
    await t.frames(PICS ? 20 : 4); await pic("cage");
    t.check("🤫 the count cart: it's hers", await r1 === "ok-seen");
    const got = (await g(`${RB}.S.hot`)) - hot0;
    t.check(`🔥 +${got} hot (count night: the top job)`, got === fat);
    t.check("👁️ the eye in the sky had her face: a warrant (CASINO CAGE ROBBERY)", await g(`ctx.law.warrants.includes("CASINO CAGE ROBBERY (COUNT NIGHT)")`) && await g(`ctx.law.warrants.length`) > w0);
    t.check("💵 robbed: tonight it's empty-ish (no counter: the house banked it)", await g(`${C}.cageHere()`) < 60);
    t.check("🧠 the casino keeps her photo (forgets slowly)", await g(`ctx.rob.debug.R.alertNow(${RB}.S.places["cage@jfk"], Date.now() + 7 * 86400000, 0.012) > ctx.rob.debug.R.alertNow(${RB}.S.places["cage@jfk"], Date.now() + 7 * 86400000)`));
    // 🎰 chips: the eye looks away → clean at the house edge
    const c0 = await coins(), n0 = await g(`${RB}.S.hot`);
    t.check("🎰 chips for the hot money: clean at the house edge", await g(`(${RB}.RB.force.roll = false, ${C}.chips(window.__interiors.room))`) === "ok" && await g(`${RB}.S.hot`) === 0);
    t.check(`🧺 …${n0} hot → +${(await coins()) - c0} clean (less than it was)`, (await coins()) - c0 > 0 && (await coins()) - c0 < n0);
    await g(`${RB}.addHot(100)`);
    t.check("👁️ the eye doesn't look away → seized + a warrant (MONEY LAUNDERING)", await g(`(${RB}.RB.force.roll = true, ${C}.chips(window.__interiors.room))`) === "seized" && await g(`${RB}.S.hot`) === 0 && await g(`ctx.law.warrants.includes("MONEY LAUNDERING (CASINO CHIPS)")`));
    // ❌ wrong: security
    await g(`(${RB}.S.cageDay = null, true)`);
    const r2 = g(`(${RB}.RB.force.menu = 2, ${RB}.RB.force.roll = true, ${C}.menu(window.__interiors.room))`);
    await t.until(`__lulu3d.ctx.rob.debug.RB.log.some(l => l.ev === "cageTry" && l.way === "talk")`, "the audit bluff", 10000);
    await t.frames(PICS ? 50 : 6); await pic("cage-security");
    t.check("🗣️ the audit bluff fails → SECURITY walks her out, nothing taken", await r2 === "security" && await g(`${RB}.S.hot`) === 0);
    t.check("🚓 …into the cops' arms (fast)", await t.until(`!!(__lulu3d.ctx.rob.debug.RB.outside && __lulu3d.ctx.rob.debug.RB.outside.fast) || __lulu3d.state !== "interior"`, "out of the casino", 15000));

    // ── ☂️ Nebech Mutual ──
    t.check("☂️ Nebech Mutual is a company (ctx.corp)", await g(`!!(ctx.corp && ctx.corp.company("nebech"))`));
    const fx0 = await g(`(ctx.corp.debug.SAVE.fx.nebech || []).length`);
    await g(`(${RB}.record({ place: "pizza@midwood", way: "sneak", take: 30, till: true, seen: false }), true)`);
    t.check("☂️ a robbed till files a claim on the insurer's books", await g(`(ctx.corp.debug.SAVE.fx.nebech || []).length`) === fx0 + 1 && await g(`ctx.corp.debug.SAVE.fx.nebech.slice(-1)[0][2]`) === 30);
    await g(`(${RB}.S.claims = [], true)`);
    const p1 = await g(`ctx.rob.debug.R.claimRisk([], Date.now(), 0)`), p3 = await g(`ctx.rob.debug.R.claimRisk([Date.now() - 86400000, Date.now() - 2 * 86400000], Date.now(), 0)`);
    t.check(`☂️ the adjuster remembers: the first claim ${p1.toFixed(2)} → after two this month ${p3.toFixed(2)}`, p3 > p1 + 0.3);
    const c1 = await coins();
    t.check("☂️ the fraud at her shop: a cheque (clean coins)", await g(`(${RB}.RB.force.roll = false, ${LK}.claim(null))`) === "paid" && (await coins()) > c1);
    t.check("☂️ …or the adjuster sees through it: a warrant (INSURANCE FRAUD)", await g(`(${RB}.RB.force.roll = true, ${LK}.claim(null))`) === "fraud" && await g(`ctx.law.warrants.includes("INSURANCE FRAUD (THE ROBBERY THAT WASN'T)")`));

    // ── 🏦 the bank again ──
    await g(`(${RB}.S.places = {}, true)`);
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("heist:job", { phase: "escaped", town: "lakewood", plan: "classic", pay: 300 }), true))`);
    t.check("🏦 after her heist the bank remembers her (bank@lakewood: the ATM, the envelope, the truck get harder)", await g(`ctx.rob.debug.R.alertNow(${RB}.S.places["bank@lakewood"]) > 0.45`));
    await g(`(${RB}.RB.force.menu = null, ${RB}.RB.force.roll = null, ${RB}.RB.force.day = null, ${RB}.RB.force.hour = null, ${RB}.RB.force.eye = null, true)`);
  },
};
