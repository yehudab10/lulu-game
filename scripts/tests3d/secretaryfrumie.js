// 🧶 AUNT FRUMIE, THE DON'S SECRETARY (features/secretary/frumie.js — roadmap 66, ci/smallthings): seated by the counter at
// Shpilkis Appetizing, knitting. "I need to see Zalman": the Sunday delivery (a wait) or the knitting fund (an envelope; a cop
// across the street → a story about HER) → one thing from the Don (the street cools · a word in the family · hello), never coins;
// the Kishke brothers (never Zalman), her bag, the wool; under fire he's resting; she talked in court → he never knew her.
const path = require("path");
const SHOTS = process.argv.includes("--shots") || process.env.FRUMIE_PICS === "1";
module.exports = {
  name: "secretaryfrumie",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  fast: !SHOTS,
  query: "&enable=town,world,foot,homes,interiors,places,law,phone,clothes,earn,hustle,careers,atmos,storefronts,react,power,underworld,scandal,secretary,seasons,community",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), SD = `ctx.secretary.debug`, FR = `ctx.secretary.debug.frumie`, DL = `ctx.secretary.debug.doors.DR.log`, R = `window.__interiors.room`;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const step = () => t.L(`import("./js/core/dialog.js").then(m => { if (!m.isOpen()) return null; m.dialogFastForward(); if (m.isChoiceOpen()) return { o: [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").map(b => b.textContent) }; m.closeDialog(); return { o: [] }; })`);
    let heard = [], menu = [];
    /** ✋ on her, the options named in turn, to the end of the talk (`stop`: at the last choice, still open). */
    const ask = async (res, stop = false) => {
      const list = [...res];
      await g(`(() => { const r = ${R}; window.__heard = []; if (!r.__say) { r.__say = r.say; r.say = function (who, text, o) { window.__heard.push(String(text)); return r.__say.call(r, who, text, o); }; } return true; })()`);
      await g(`(() => { const r = ${R}, h = r.hots.find(x => x.id === "frumie"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`);
      for (let i = 0, quiet = 0; i < 160 && quiet < 6; i++) {
        const s = await step(); await t.frames(3);
        if (!s) { if (!list.length) quiet++; continue; }
        quiet = 0;
        if (!s.o.length) continue;
        menu = s.o;
        if (!list.length && stop) return s.o;
        const k = list.length ? s.o.findIndex(x => list[0].test(x)) : -1;
        if (k < 0) continue;
        list.shift(); await t.L(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k}].click()`);
      }
      heard = await t.L(`window.__heard`);
      if (list.length) t.check(`the talk reaches ${list[0]}`, false, menu.join(" | "));
      return menu;
    };
    const said = re => heard.some(x => re.test(x));
    const shots = async name => { if (!SHOTS) return; for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(40); await t.page.screenshot({ path: path.join(__dirname, "..", "..", "3d", "docs", "qa", `secretary-frumie-${name}-${w}x${h}.png`) }); } };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) {
      if (await g(`ctx.town.active`)) { await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.leave("reset"), true)`); await t.frames(10); }
      await g(`(ctx.town.load("midwood"), true)`); await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 90000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
    }
    if (await g(`ctx.state`) !== "footRun") { await g(`(L3.setState("playing"), ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 8000); }
    await g(`(ctx.scandal.debug.reset(), ctx.scandal.debug.FORCE.holy = false, ${SD}.reset(), ${SD}.FORCE.holy = false, true)`);
    await t.L(`import("./js/features/careers/mafia.js").then(m => { window.__mf = m.mafiaDebug; return true; })`);
    await t.until(`!!(window.__mf && window.__mf.MF.front)`, "the herring shop has its front", 20000);
    await t.L(`(window.__mf.enter(__lulu3d.ctx.storefronts.fronts().find(x => x.id === window.__mf.MF.claimed)), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`, "inside Shpilkis Appetizing", 60000)) return;
    await t.frames(20);
    t.check("🧶 Aunt Frumie sits by the counter, knitting, a ✋ of her own (the Don keeps his)", await g(`(() => { const r = ${R}; return !!r.byId.frumie && !!r.data.frumie && r.hots.some(h => h.id === "frumie") && r.hots.some(h => h.id === "owner"); })()`));
    const m0 = await ask([], true);
    t.check(`🧶 she asks what she needs, one menu (${m0.join(" | ")})`, m0.length === 5 && /Zalman/.test(m0[0]) && /Not now/.test(m0[4]));
    await shots("shop");
    await t.L(`import("./js/core/dialog.js").then(m => { [...document.querySelectorAll("#dialog .opt")].pop().click(); return true; })`); await t.frames(10);
    // the honest road: after the Sunday delivery
    const c0 = await coins();
    const o1 = await ask([/see Zalman/, /Wait for the delivery/]);
    t.check(`🐟 the delivery is free, or the fund with its price and odds (${o1.join(" | ")})`, o1.some(x => /180.*you get caught/.test(x)) && (await coins()) === c0 && await g(`${DL}.some(x => x.ev === "book" && x.co === "zalman")`));
    await ask([/see Zalman/]);
    t.check("…not yet: you can't rush a herring", said(/rush a herring/));
    await g(`${SD}.days(2)`);
    await g(`(ctx.underworld.addHeat(-100), ctx.underworld.addHeat(40, "test"), true)`);
    const h0 = await g(`ctx.underworld.heat`);
    const o2 = await ask([/will see me now/, /hot out there/]);
    const h1 = await g(`ctx.underworld.heat`);
    t.check(`🧊 one thing from the Don (${o2.join(" | ")}): the street cools ${Math.round(h0)} → ${Math.round(h1)}, no coins`, h1 < h0 - 10 && (await coins()) === c0 && !o2.some(x => /word for me/.test(x)));
    t.check("…asked again it's worth less, and that wears off", await g(`(() => { const a = ${FR}.coolNow().off, s = ${SD}.S; s.played += 6; const b = ${FR}.coolNow().off; s.played -= 6; return a < ${FR}.F.cool && b > a; })()`));
    // the knitting fund, quietly — then with a cop across the street
    const len0 = await g(`${FR}.scarfLen(${SD}.doors.D().uses.fund)`);
    await g(`(${SD}.FORCE.roll = 0.99, true)`);
    await ask([/see Zalman/, /knitting fund/, /say hello/]);
    t.check("🧶 180 to the knitting fund: Zalman today, and the scarf is longer", (await coins()) === c0 - 180 && said(/GOOD herring/) && (await g(`${FR}.scarfLen(${SD}.doors.D().uses.fund)`)) > len0);
    await g(`(${SD}.FORCE.roll = 0.01, true)`);
    const h2 = await g(`ctx.underworld.heat`);
    await ask([/see Zalman/, /knitting fund/, /say hello/]);
    t.check("👮 the cop across the street wrote it down: a story about HER, a warmer street", await g(`ctx.scandal.stories().some(s => s.who === "lulu" && /KNITTING FUND/.test(s.head))`) && (await g(`ctx.underworld.heat`)) > h2 + 3);
    // what she says, what she sees
    await g(`(${SD}.FORCE.roll = 0.99, true)`); await ask([/Kishke/]);
    t.check("🗞️ loyal: mostly she says nothing", await g(`!ctx.scandal.held().length`));
    await g(`(${SD}.FORCE.roll = 0, true)`); await ask([/Kishke/]);
    t.check("🗞️ …now and then a word about the Kishke brothers, never about Zalman", await g(`ctx.scandal.held().length === 1 && ctx.scandal.held()[0].who === "kishke"`) && said(/About Zalman I know nothing/));
    await ask([/Kishke/]);
    t.check("…one a day", await g(`ctx.scandal.held().length === 1`) && said(/vitamin/));
    await ask([/Peek/]);
    t.check("👀 the bag: she notices (sharp), and knits AT her for the day", said(/exactly once/) && await g(`${SD}.doors.D().cold.frumie === 1`));
    await g(`(${SD}.FORCE.roll = null, true)`);
    await ask([/Hold the wool/]);
    t.check("🧶 hold the wool", await g(`${DL}.some(x => x.ev === "wool")`));
    if (SHOTS) { await g(`(() => { const r = ${R}; r.lulu.obj.position.set(0.6, 0, -0.9); r.lulu.obj.rotation.y = -0.8; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = -0.6; return true; })()`); await shots("scarf"); }
    // under fire; and the one who talked
    await g(`(ctx.scandal.open({ who: "zalman", size: 2, src: "test" }), true)`);
    await ask([/Zalman/]);
    t.check("📰 the Don in the paper: Zalman's resting", said(/RESTING/));
    await g(`(ctx.scandal.debug.reset(), true)`);
    await t.L(`import("./js/features/careers/engine.js").then(m => { m.S().n.famTalked = 1; return true; })`);
    await ask([/Zalman/]);
    t.check("🗣️ she talked in court: Zalman never knew her", said(/never knew you/));
    await t.L(`import("./js/features/careers/engine.js").then(m => { m.S().n.famTalked = 0; return true; })`);
    await g(`(${SD}.FORCE.holy = true, true)`);
    await ask([]);
    t.check("🕯️ Shabbos: the needles are resting", said(/needles are resting/));
    await g(`(${SD}.FORCE.holy = null, true)`);
  },
};
