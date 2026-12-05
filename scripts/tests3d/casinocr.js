// 🎲 Craps at Resorts Whirled (features/casino/craps.js — roadmap 48, landing 3):
//   • the house edge is real (pass line 1.41 %, field 2.78 %, exact) and the rules pay right
//   • a pass bet: the stake leaves the wallet before the dice show; 7 on the come-out wins; a point rides until it comes back
//     (win) or a 7 (lose); the field is one roll (2 pays 2 : 1, 12 pays 3 : 1)
//   • a pass bet riding on a point when she reloads is decided at the next boot (the dice roll on) — never re-rolled
module.exports = {
  name: "casinocr",
  viewport: { width: 1280, height: 720 },
  query: "&enable=foot,atmos",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const D = `ctx.casino.debug`, DD = "__lulu3d.ctx.casino.debug";
    const pure = await t.L(`import("./js/features/casino/odds.js").then(O => ({ e: O.crapsEdge(), co7: O.passStep(0, 7).state, co2: O.passStep(0, 2).state, co6: O.passStep(0, 6), hit: O.passStep(6, 6).state, out: O.passStep(6, 7).state, f2: O.fieldPay(10, 2), f12: O.fieldPay(10, 12), f9: O.fieldPay(10, 9), f7: O.fieldPay(10, 7) }))`);
    t.check(`craps keeps a real house edge: pass ${(pure.e.pass * 100).toFixed(2)} %, field ${(pure.e.field * 100).toFixed(2)} %`, Math.abs(pure.e.pass - 0.01414) < 0.0002 && pure.e.field > 0.02 && pure.e.field < 0.06);
    t.check("the rules: 7 on the come-out wins, 2 loses, 6 is the point, the point again wins, a 7 after the point loses; field 2 → 2 : 1, 12 → 3 : 1, 9 → 1 : 1, 7 loses",
      pure.co7 === "win" && pure.co2 === "lose" && pure.co6.state === "point" && pure.co6.point === 6 && pure.hit === "win" && pure.out === "lose" && pure.f2 === 30 && pure.f12 === 40 && pure.f9 === 20 && pure.f7 === 0, JSON.stringify(pure));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000)) return;
    t.check("Stickman Shloimy is at his table", await g(`!!__interiors.room.byId.stick`));
    await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "craps"); h.action(r, h); return true; })()`);
    if (!await t.until(`!!document.querySelector("#screenCard .cz-cr") && !document.getElementById("screen").classList.contains("hidden")`, "the craps table's card", 20000)) return;
    const idle = () => t.until(`${DD}.craps.CR.cur && !${DD}.craps.CR.cur.rolling`, "the dice land", 20000);
    await g(`(${D}.craps.CR.cur.bet = 10, true)`);
    // ① come-out 7: wins even money
    let c0 = await coins();
    await g(`(${D}.craps.CR.force = [3, 4], ${D}.craps.bet("pass"))`);
    t.check("PASS: the stake left the wallet before the dice landed", await t.L(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`) === c0 - 10 && await g(`${D}.craps.CR.cur.rolling`));
    await idle();
    t.check("a 7 on the come-out wins: +20 back", await coins() === c0 + 10);
    // ② point 6, then 8, then 6 again: wins
    c0 = await coins();
    await g(`(${D}.craps.CR.force = [2, 4], ${D}.craps.bet("pass"))`); await idle();
    t.check("a 6 sets the point (saved — it rides)", await g(`${D}.craps.CR.cur.point === 6 && ${D}.S.craps && ${D}.S.craps.point === 6`));
    await t.shot("craps-point");
    await g(`(${D}.craps.CR.force = [5, 3], ${D}.craps.rollPoint())`); await idle();
    await g(`(${D}.craps.CR.force = [1, 5], ${D}.craps.rollPoint())`); await idle();
    t.check("…an 8, then the 6 again: the point wins (+20 back), nothing riding", await coins() === c0 + 10 && await g(`!${D}.S.craps && !${D}.craps.CR.cur.point`));
    // ③ point 5, then a 7: seven out
    c0 = await coins();
    await g(`(${D}.craps.CR.force = [1, 4], ${D}.craps.bet("pass"))`); await idle();
    await g(`(${D}.craps.CR.force = [3, 4], ${D}.craps.rollPoint())`); await idle();
    t.check("a point of 5, then a 7: seven out, the stake is gone", await coins() === c0 - 10);
    // ④ the field: a 12 pays 3 : 1
    c0 = await coins();
    await g(`(${D}.craps.CR.force = [6, 6], ${D}.craps.bet("field"))`); await idle();
    t.check("FIELD: a 12 pays 3 : 1 (+40 back)", await coins() === c0 + 30);
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(8);
    await t.shot("craps-phone");
    const fit = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
    t.check(`the control strip is one slim row at the bottom of a phone held sideways (${fit.top}…${fit.bottom} of 390)`, fit.top >= 300 && fit.bottom <= 390, JSON.stringify(fit));
    // (the same at 390 × 844 — a phone held upright)
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(10);
    await t.shot("craps-up");
    const fitU = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
    t.check(`upright (390 × 844): the strip sits at the bottom and fits (${fitU.top}…${fitU.bottom}, ${fitU.w} wide)`, fitU.top >= 600 && fitU.bottom <= 844 && fitU.w <= 390, JSON.stringify(fitU));
    await t.page.setViewportSize({ width: 1280, height: 720 });
    // ⑤ reload with a point riding: decided at the next boot
    await g(`(${D}.craps.CR.force = [2, 2], ${D}.craps.bet("pass"))`); await idle();
    const c1 = await coins();
    t.check("a point of 4 rides", await g(`${D}.S.craps && ${D}.S.craps.point === 4`));
    if (!await t.boot()) return;
    const c2 = await coins();
    t.check(`reloaded with the point riding: decided at boot (${c1} → ${c2}: +20 or nothing), nothing left riding`, (c2 === c1 || c2 === c1 + 20) && await g(`!${D}.S.craps`));
  },
};
