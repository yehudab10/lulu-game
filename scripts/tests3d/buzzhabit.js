// 🍺 BUZZ, LANDING 4 — overdoing it, the habit, the way back (features/buzz/habit.js; the owner 2026-12-06: "What about
// addiction and stuff? Or overdoing something?"), in the browser, on a test clock that moves days (ctx.buzz.debug.BZ.clock):
//   • THE CEILINGS: the 6th drink in a row → Sol cuts her off → a blackout: home, a receipt (a sink, capped, never below 0) +
//     the hangover; the 8th → the ER; the 3rd Shvitz in 20 min → the ER + the doctor's text; a 2nd brownie while Mellow →
//     asleep → home in the morning; a 2nd real Zoom → the ER + a POSSESSION warrant (the rest found)
//   • THE HABIT: a dose a day → stage 2 (Sol: "the usual?"; the price × 1.25; the dose × 0.6) → stage 3 (× 1.6, × 0.3,
//     🌀 Craving in the ✨ row; slower on foot without it) · days off wind it down
//   • THE WAY BACK: Ima at dinner (a sober night), the check-up, Hatzalah's "I just need to talk", the weekly meeting (once a
//     week) · 5 played days clean → Ima's text + the 🪑 badge
//   • DUI ESCALATES: fine → the licence suspended 3 played days (stopped driving anyway → booked, the car impounded; ⚡ AUTO
//     is fine) → the judge's meetings instead of the clink
//   • TOO MUCH OF A GOOD THING: a 3rd coffee → jitters; eating while Fed → a food coma
//   • ?adult=0: none of it (no meeting, no talk line, no badge)
const W = require("../lib/qawatch.js");

module.exports = {
  name: "buzzhabit",
  viewport: { width: 1280, height: 720 },
  query: "&enable=world,foot,town,interiors,day,law,houseitems,cars,garage,phone,homes,perks,shops,community,underworld,cameos,meta,buzz",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    try { await this.body(t); } finally { W.dropRelayErrors && W.dropRelayErrors(t); }
  },
  async body(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const B = `ctx.buzz.debug`;
    const coins = () => g(`L3.wallet.coins`);
    const has = id => g(`ctx.perks.has(${JSON.stringify(id)})`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const onFoot = async () => { if (await g(`ctx.foot.active && L3.state === "footRun"`)) return true; await g(`ctx.foot.start("droveOff", { noIntro: true })`); return t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 20000); };
    const footMul = () => t.L(`import("./js/features/foot/bounds.js").then(m => m.speedMul(__lulu3d.ctx.foot.debug.F))`);
    const HB = `${B}.HB`;
    // the test clock: day d (noon, local) — perks keep their own real clock
    const T0 = Date.UTC(2026, 11, 6, 12, 0, 0);
    const day = d => g(`(${B}.BZ.clock = () => ${T0} + ${d} * 86400000 + (window.__min || 0) * 60000, window.__min = 0, true)`);
    const mins = m => g(`(window.__min = (window.__min || 0) + ${m}, true)`);
    const tick = () => g(`(${B}.tick(), true)`);
    const clearAll = () => g(`(["charm","tipsy","nerve","drunk","hangover","shvitz","crash","mellow","hungry","sleepy","zoom","dud","jitters","coma","craving","coffee","fed","rested"].forEach(k => ctx.perks.clear(k)), ${B}.S.after = {}, ${B}.S.doses = {}, true)`);
    const fakeRt = `({ inHand: true, disposed: false, byId: {}, pay: () => true, luluHold() {}, leave() { window.__left = (window.__left || 0) + 1; }, say: async (w, x) => { (window.__said = window.__said || []).push(x); } })`;
    const backToWorld = async label => {
      await g(`(L3.setState("title"), true)`); await t.frames(6);
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = []; s.lockup = null; }); return true; })`);
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, label, 60000);
      await playing();
      await g(`(ctx.law.hold(99999), ctx.traffic.clear(), true)`);
    };

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 60000)) return;
    await playing();
    await g(`(ctx.law.hold(99999), ctx.traffic.clear(), ctx.perks.debug.reset(), ${B}.reset(), true)`);
    await t.L(`import("./js/core/ctx.js").then(m => { window.__coin = []; m.on("coin", e => __coin.push(e)); window.__stat = []; m.on("stat", e => __stat.push(e)); return true; })`);
    // (the ER + the cut home are other features' scenes: counted here, the real cut home run once below)
    // (a text she got: still queued, or already sent — the HUD's tick sends them as soon as she's in the world)
    await g(`(window.__sent = re => __lulu3d.ctx.buzz.debug.HB.msg.some(m => re.test(m[2])) || __lulu3d.ctx.buzz.debug.log.some(e => e.ev === "text" && re.test(e.msg)), true)`);
    await g(`(window.__er = [], window.__erWas = ctx.er.admit, ctx.er.admit = r => (__er.push(r), true), true)`);
    await day(0);

    // ── (A) the ceilings ──
    await step("blackout", async () => {
      await g(`(${B}.S.doses.drink = [1, 2, 3, 4, 5].map(k => ${B}.BZ.clock() - k * 6 * 60000), true)`);
      await g(`(window.__said = [], window.__left = 0, window.__p = ctx.buzz.bar(${fakeRt}), true)`);
      await t.frames(4);
      t.check("the 6th drink in a row: Sol cuts her off (the pickle line) and walks her out", await g(`window.__said.some(s => /pickle/.test(s)) && window.__left === 1`), JSON.stringify(await g(`window.__said`)));
      t.check("…the night's over: a blackout is pending", await g(`${HB}.pend === "blackout"`));
      await g(`(${B}.S.marks = {}, true)`);
      const c0 = await coins();
      await tick();
      await t.until(`__lulu3d.ctx.buzz.debug.HB.pend === null`, "the blackout ran", 5000);
      const r = await g(`${HB}.receipt`);
      const spent = c0 - await coins();
      t.check(`a receipt of daft buys: ${r && r.items.join(", ")} — a SINK of 15–60, here ${spent}`, r && spent === r.n && spent >= 15 && spent <= 60, JSON.stringify(r));
      t.check("…she wakes at home (Ima's couch / a bench) with the receipt in the line", await g(`${HB}.last.how === "home" && /receipt/.test(${HB}.last.line)`), await g(`${HB}.last.line`));
      await t.until(`(__lulu3d.state === "playing" || __lulu3d.state === "footRun")`, "home", 30000);
      await t.frames(40);
      await t.shot("blackout-home");
      t.check("…with 🤕 the hangover, and nothing of the drinks left in her", await has("hangover") && !(await has("drunk")) && !(await has("tipsy")));
      // the receipt never takes her below 0
      await t.L(`import("./js/core/save.js").then(m => m.wallet.spend(m.wallet.coins - 7))`);
      await g(`${B}.receipt()`);
      t.check("…never below 0 (7 coins → a receipt of ≤ 7)", await coins() >= 0 && await g(`${HB}.receipt.n`) <= 7, String(await coins()));
      await t.L(`import("./js/core/save.js").then(m => m.wallet.add ? m.wallet.add(5000, "test") : m.shared.update(s => { s.totalCoins = 5000; }))`);
      await playing(); await clearAll();
    });
    await step("drinkER", async () => {
      await mins(1);
      await g(`(${B}.S.doses.drink = [1, 2, 3, 4, 5, 6, 7].map(k => ${B}.BZ.clock() - k * 6 * 60000), true)`);
      const r = await g(`ctx.buzz.take("drink")`);
      t.check("the 8th in a row (she kept going somewhere else): the ER instead", r.ceiling === "drinkER", JSON.stringify(r));
      await tick();
      t.check("…admitted (cameos' ER flow) + the ER's text after", await g(`__er.length === 1 && __sent(/NOT singing/)`), JSON.stringify(await g(`${HB}.msg`)));
      await g(`(${HB}.msg.length = 0, ${B}.log.length = 0, true)`); await clearAll();
    });
    await step("heart", async () => {
      await mins(1);
      await g(`ctx.buzz.take("shvitz")`); await mins(3); await g(`ctx.buzz.take("shvitz")`); await mins(3);
      const r = await g(`ctx.buzz.take("shvitz")`);
      t.check("the 3rd Shvitz in 20 min: her heart races", r.ceiling === "heart", JSON.stringify(r));
      await tick();
      t.check("…the ER + the doctor's one line (a drum solo)", await g(`__er.length === 2 && __sent(/drum solo/)`));
      t.check("…and the crash, not the buzz", await has("crash") && !(await has("shvitz")));
      await g(`(${HB}.msg.length = 0, ${B}.log.length = 0, true)`); await clearAll();
    });
    await step("sleep", async () => {
      await g(`(window.__home = [], window.__homeWas = ctx.onegame.home, ctx.onegame.home = o => (__home.push(o), true), true)`);
      await g(`ctx.buzz.take("brownie")`);
      t.check("one brownie: mellow", await has("mellow"));
      const r = await g(`ctx.buzz.take("brownie")`);
      t.check("a 2nd while still Mellow: she falls asleep where she is", r.ceiling === "sleep", JSON.stringify(r));
      await tick();
      t.check("…wakes at home in the morning (a pigeon ate the brownie)", await g(`__home.length === 1 && /morning/.test(__home[0].line)`), JSON.stringify(await g(`__home`)));
      await g(`(ctx.onegame.home = window.__homeWas, true)`); await clearAll();
    });
    await step("zoomER", async () => {
      await g(`(${B}.BZ.force.fake = false, ${B}.S.pills = 0, ctx.buzz.buyZoom(), ctx.buzz.buyZoom(), true)`);
      await g(`ctx.buzz.take("zoom")`);
      const r = await g(`ctx.buzz.take("zoom")`);
      t.check("a 2nd real Zoom while one's on: the ceiling", r.ceiling === "zoomER", JSON.stringify(r));
      await tick();
      t.check("…the ER, and the police find the rest: a POSSESSION warrant, the pocket empty", await g(`__er.length === 3 && ctx.law.warrants.some(w => /POSSESSION OF ZOOM/.test(w)) && ctx.buzz.pills === 0`), JSON.stringify(await g(`ctx.law.warrants`)));
      await t.L(`import("./js/core/save.js").then(m => { m.shared.update(s => { s.wanted = []; }); return true; })`);
      await g(`(${HB}.msg.length = 0, ${B}.log.length = 0, true)`); await clearAll();
    });

    // ── (B) the habit ──
    await step("habit", async () => {
      await g(`(${B}.S.rec = {}, ${B}.S.played = {}, true)`);
      const base = await g(`ctx.buzz.priceOf("shvitz")`);
      for (let d = 1; d <= 4; d++) { await day(d); await clearAll(); await g(`ctx.buzz.take("shvitz")`); await tick(); }
      t.check("a Shvitz a day for 4 days → stage 2, 'a habit'", await g(`ctx.buzz.stageOf("shvitz")`) === 2, String(await g(`${B}.S.rec.shvitz.H`)));
      t.check(`…the regulars' price: ${base} → ${Math.round(base * 1.25)}`, await g(`ctx.buzz.priceOf("shvitz")`) === Math.round(base * 1.25));
      await g(`(ctx.perks.clear("shvitz"), ${B}.S.after = {}, true)`); await tick();
      t.check("…without it: a little under normal (WO.shvitz)", await g(`${B}.WO.shvitz === true`));
      await onFoot();
      // (one evaluation: the HUD's tick would put WO back between two)
      const [a, b] = await t.L(`import("./js/features/foot/bounds.js").then(m => { const F = __lulu3d.ctx.foot.debug.F, D = __lulu3d.ctx.buzz.debug; D.WO.shvitz = true; const a = m.speedMul(F); D.WO.shvitz = false; const b = m.speedMul(F); D.WO.shvitz = true; return [a, b]; })`);
      t.check("…slower on foot without it (× 0.92)", Math.abs(a / b - 0.92) < 0.01, `${b} → ${a}`);
      await tick();
      for (let d = 5; d <= 7; d++) { await day(d); await clearAll(); await g(`ctx.buzz.take("shvitz")`); await tick(); }
      // (a dose counts the stage she was at BEFORE it: the 7th day's dose made her hooked, the next one pays for it)
      await clearAll(); await mins(30); await g(`ctx.buzz.take("shvitz")`);
      const last = await g(`${B}.log.filter(e => e.ev === "take" && e.id === "shvitz").slice(-1)[0]`);
      t.check("7 days → stage 3, 'hooked': a dose now gives 0.3 of its time", await g(`ctx.buzz.stageOf("shvitz")`) === 3 && Math.abs(last.mul - 0.3) < 1e-9, JSON.stringify(last));
      t.check(`…and costs × 1.6 (${Math.round(base * 1.6)})`, await g(`ctx.buzz.priceOf("shvitz")`) === Math.round(base * 1.6));
      await g(`(ctx.perks.clear("shvitz"), ${B}.S.after = {}, true)`); await tick();
      t.check("…🌀 Craving in the ✨ Boosts row, saying what she misses", await has("craving") && /Shvitz/.test(await g(`ctx.perks.BOOSTS.craving.does`)), await g(`ctx.perks.BOOSTS.craving.does`));
      await g(`(ctx.phone.openPhone("messages"), true)`); await t.frames(20);
      await t.shot("craving-row");
      await g(`(ctx.phone.closePhone(), true)`);
      // Sol knows her order (the drink habit)
      await playing();
      for (let d = 1; d <= 7; d++) { await day(d); await g(`(${B}.S.doses = {}, ctx.buzz.take("drink"), true)`); }
      await clearAll();
      await g(`(window.__said = [], ${B}.S.doses = {}, window.__p = ctx.buzz.bar(${fakeRt}), true)`); await t.frames(4);
      t.check("a drink habit: Sol — 'The usual?'", await g(`window.__said.some(s => /usual/.test(s))`), JSON.stringify(await g(`window.__said`)));
      await clearAll(); await tick();
      t.check("…without one, people open up a touch less at a door", (await g(`ctx.buzz.talk()`)) < 0);
      // the Fixer
      for (let d = 1; d <= 4; d++) { await day(d); await g(`(${B}.S.pills = 2, ${B}.S.fake = true, ctx.buzz.take("zoom"), true)`); }
      t.check("a Zoom habit: the Fixer's 'regulars pay more' + his price × 1.25", await g(`ctx.buzz.stageOf("zoom") === 2 && ctx.buzz.priceOf("zoom") === 50`));
      // days off
      await day(7); await tick();
      const h7 = await g(`${B}.S.rec.shvitz.H`);
      await day(11); await tick();
      const h11 = await g(`${B}.S.rec.shvitz.H`);
      t.check("3 days off wind the Shvitz meter down 0.8 a day", Math.abs((h7 - h11) - 2.4) < 1e-6, `${h7} → ${h11}`);
    });

    // ── (C) the way back ──
    await step("way back", async () => {
      await clearAll();
      const H = () => g(`${B}.S.rec.shvitz.H`);
      let h = await H();
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("day:home", { pay: 0, good: true }); return true; })`);
      t.check("👩 a sober dinner with Ima: −1 (and her text)", Math.abs(h - await H() - 1) < 1e-6 && await g(`__sent(/Tea/)`), `${h} → ${await H()}`);
      h = await H();
      await t.L(`import("./js/core/ctx.js").then(m => { m.emit("day:home", { pay: 0, good: true }); return true; })`);
      t.check("…once a real day", await H() === h);
      t.check("☎️ Hatzalah has a line: 'I just need to talk'", await g(`ctx.community.call("hatzalah", "buzzTalk")`));
      t.check("…−0.7", Math.abs(h - await H() - 0.7) < 1e-6, `${h} → ${await H()}`);
      h = await H();
      await g(`ctx.buzz.helpAll("clinic")`);
      t.check("🩺 the check-up's doctor asks: −1.5", Math.abs(h - await H() - 1.5) < 1e-6 || await H() === 0, `${h} → ${await H()}`);
      await day(12); await tick();
      h = await H();
      t.check("🪑 the meeting is on City Hall's board", await t.L(`import("./js/features/buzz/habit.js").then(m => m.meetingOpen())`));
      t.check("…she sits in: −2.5", await g(`ctx.buzz.meeting(null)`) === true && Math.abs(h - await H() - Math.min(h, 2.5)) < 1e-6, `${h} → ${await H()}`);
      t.check("…once a week", await g(`ctx.buzz.meeting(null)`) === false);
      // clean: 5 played days after the last dose
      await g(`(${B}.S.marks = {}, ${HB}.msg.length = 0, ${B}.log.length = 0, true)`);
      const lastDose = await g(`${B}.S.rec.shvitz.last`);
      for (let d = lastDose + 1; d <= lastDose + 5; d++) await g(`(${B}.S.played[${d}] = 1, true)`);
      await day(13); await tick();
      t.check("5 played days clean after a habit: a lasting mark + Ima's text + the 🪑 stat", await g(`!!${B}.S.marks.shvitz && __sent(/noticed/) && __stat.some(s => s.id === "buzzClean")`), JSON.stringify(await g(`${HB}.msg`)));
      t.check("…the 🪑 Folding Chair badge exists (no coins)", await t.L(`import("./js/features/meta/badges.js").then(m => m.BADGES.some(b => b.id === "buzzClean"))`));
      await g(`(${HB}.msg.length = 0, ${B}.log.length = 0, true)`);
    });

    // ── (D) DUI escalates ──
    await step("dui escalates", async () => {
      await day(20);
      const verdict = () => t.L(`import("./js/core/ctx.js").then(m => { m.emit("law:verdict", { verdict: "fine", fine: 40, paid: 40, charges: ["DRIVING UNDER THE INFLUENCE"] }); return true; })`);
      await verdict();
      t.check("1st DUI: the fine, nothing more", await g(`${B}.S.dui.length === 1 && !${B}.S.licence`));
      await day(22); await verdict();
      t.check("2nd in 14 days: the licence suspended 3 played days (the DMV's text)", await g(`${B}.S.licence && ${B}.S.licence.left === 3 && __sent(/SUSPENDED/)`), JSON.stringify(await g(`${B}.S.licence`)));
      await g(`(${HB}.msg.length = 0, ${B}.log.length = 0, true)`);
      // driving anyway (on the highway: the blackout left her at home, in town)
      await backToWorld("a run on the highway");
      for (let k = 0; k < 40 && await g(`ctx.car.speed < 12`); k++) { await t.hold(7, 1); await t.frames(8); }
      await g(`(ctx.G.selfDriving = true, true)`);
      t.check("⚡ AUTO with a suspended licence: fine (the Tushla has its own)", (await g(`${B}.licBlocked()`)) === "auto");
      await g(`(ctx.G.selfDriving = false, ${B}.BZ.force.licence = false, true)`);
      t.check("driving herself: a stop can happen", (await g(`${B}.licBlocked()`)) === "", await g(`${B}.licBlocked() + " law:" + !!ctx.law + " stop:" + !!(ctx.law && ctx.law.stop) + " en:" + ctx.enabled("law") + " st:" + L3.state + " q:" + location.search`));
      await g(`${B}.licenceStop()`);
      await t.until(`__lulu3d.state === "lawBust"`, "pulled over (licence)", 5000);
      const ride = await t.L(`import("./js/features/law/service.js").then(m => m.run.ride)`);
      t.check("…the car goes to the impound (she walks out of the precinct)", ride === "impounded", String(ride));
      let shot = false;
      for (let k = 0; k < 150 && await g(`L3.state === "lawBust"`); k++) {
        await t.frames(10);
        if (!shot && /library card/.test(await t.L(`document.body.innerText`))) { shot = true; await t.shot("licence-stop"); }
      }
      await t.until(`__lulu3d.state === "lawArrest" || __lulu3d.state === "lawJail"`, "booked (licence)", 30000);
      t.check("…DRIVING WITH A SUSPENDED LICENCE on the sheet", await g(`(ctx.stateData.charges || []).includes("DRIVING WITH A SUSPENDED LICENCE")`), JSON.stringify(await g(`ctx.stateData.charges`)));
      await backToWorld("a run (after the licence stop)");
      await day(23);
      t.check("3rd: the judge's line is the meetings, not the clink", /Room 4B/.test(await g(`ctx.buzz.courtOrder(["DRIVING UNDER THE INFLUENCE"])`)));
      await verdict();
      t.check("…court-ordered: the meeting's on the board", await g(`${B}.S.ordered === true`));
      // the licence comes back after 3 played days
      for (let d = 24; d <= 26; d++) { await day(d); await tick(); }
      t.check("3 played days on: the licence is back", await g(`!${B}.S.licence && __sent(/Licence back/)`), JSON.stringify(await g(`${B}.S.licence`)));
      await g(`(${HB}.msg.length = 0, ${B}.log.length = 0, true)`);
    });

    // ── (E) too much of a good thing ──
    await step("good thing", async () => {
      await clearAll();
      for (let k = 0; k < 3; k++) { await g(`ctx.perks.give("coffee", { quiet: true })`); await mins(2); }
      t.check("a 3rd coffee in 20 min: 🫨 jitters (timing harder)", await has("jitters") && await g(`ctx.buzz.timing().speed > 1`));
      await g(`ctx.perks.give("fed", { quiet: true })`);
      t.check("one meal: no coma", !(await has("coma")));
      await mins(5);
      await g(`ctx.perks.give("fed", { quiet: true })`);
      t.check("eating again while Fed: 🥱 a food coma", await has("coma"));
      await clearAll();
    });

    await step("no coins", async () => {
      const paid = await g(`window.__coin.filter(e => e.n > 0).map(e => e.why)`);
      t.check("nothing in landing 4 pays a coin", !paid.some(w => /buzz|drink|shvitz|brownie|zoom|meeting|receipt/i.test(String(w))), JSON.stringify(paid));
      await g(`(ctx.er.admit = window.__erWas, true)`);
    });

    // ── ?adult=0 ──
    await step("adult off", async () => {
      if (!await t.boot(module.exports.query + "&adult=0")) return;
      t.check("?adult=0: ctx.adult off → buzz isn't live", await g(`ctx.adult === false && ctx.buzz.live() === false`));
      t.check("…nothing to take", (await g(`ctx.buzz.take("drink").ok`)) === false);
      t.check("…no meeting on the board, no talk line, no badge", !(await t.L(`import("./js/features/buzz/habit.js").then(m => m.meetingOpen())`))
        && !(await t.L(`import("./js/features/meta/badges.js").then(m => m.BADGES.some(b => b.id === "buzzClean"))`)));
      t.check("…no court order", (await g(`ctx.buzz.courtOrder(["DRIVING UNDER THE INFLUENCE"])`)) === "");
    });
  },
};
