// 🎡 Roulette at Resorts Whirled (features/casino/roulette.js — roadmap 48): ONE wheel for the room on the shared clock.
//   • single zero: every bet keeps 2.70 % for the house; the payouts (even money, dozens 2 : 1, a number 35 : 1, zero beats
//     the outside bets)
//   • a spin: her chips leave the wallet as she places them; at "no more bets" the number is drawn; the ball runs and drops
//     into its pocket; she's paid when it lands
//   • WHO DRAWS (the coordinator's rules): nobody betting → no number, the wheel just turns; the bettor longest in the room
//     draws; the next in line takes over only if nothing came after `takeover` s; a number that arrives first is THE number
//   • a reload with chips on the felt → settled at the next boot, never re-placed
module.exports = {
  name: "casinorl",
  viewport: { width: 1280, height: 720 },
  query: "&enable=foot,atmos",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const R = `ctx.casino.debug.roul`, RR = "__lulu3d.ctx.casino.debug.roul";
    const pure = await t.L(`import("./js/features/casino/odds.js").then(O => ({ edges: O.TARGETS.map(t => +(O.roulEdge(t) * 100).toFixed(2)), red1: O.roulPay("red", 10, 1), red0: O.roulPay("red", 10, 0), n17: O.roulPay("n17", 10, 17), d2: O.roulPay("d2", 10, 13), even2: O.roulPay("even", 10, 2), order: O.drawOrder([{ id: "b", joined: 50 }, { id: "a", joined: 50 }, { id: "c", joined: 10 }]).join("") }))`);
    t.check(`every bet keeps 2.70 % (${[...new Set(pure.edges)].join(", ")} %)`, pure.edges.every(e => e === 2.7));
    t.check(`it pays right: red on 1 → ${pure.red1}, red on 0 → ${pure.red0}, 17 on 17 → ${pure.n17}, 2nd 12 on 13 → ${pure.d2}, even on 2 → ${pure.even2}`, pure.red1 === 20 && pure.red0 === 0 && pure.n17 === 360 && pure.d2 === 30 && pure.even2 === 20);
    t.check(`who draws: the longest in the room first, ties by id (${pure.order})`, pure.order === "cab");

    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000)) return;
    t.check("the wheel, the ball, the felt and Pinny are at the table", await g(`!!(${R}.RL.rotor && ${R}.RL.ball && ${R}.RL.felt && __interiors.room.byId.croupier)`));
    // nobody betting: the wheel turns, no number is drawn
    const sNow = () => g(`${R}.spinOf(${R}.now().t)`);
    const phase = () => g(`${R}.phaseOf(${R}.now().t)`);
    await t.until(`${RR}.phaseOf(${RR}.now().t) === "spin"`, "a spin with no bets", 70 * 1000);
    await t.frames(30);
    t.check("nobody betting: no number drawn, no ball (the wheel just turns)", await g(`${R}.RL.num[${R}.spinOf(${R}.now().t)] == null && !${R}.RL.ball.visible`));
    // sit + a bet on RED
    await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "roulette"); h.action(r, h); return true; })()`);
    if (!await t.until(`!!document.querySelector("#screenCard .cz-rl") && !document.getElementById("screen").classList.contains("hidden")`, "at the roulette table", 20000)) return;
    await t.until(`${RR}.phaseOf(${RR}.now().t) === "bet"`, "bets open", 70 * 1000);
    let c0 = await coins();
    const s1 = await sNow();
    await g(`(${R}.RL.chip = 10, ${R}.RL.sel = 0, ${R}.RL.force = 1, ${R}.placeBet())`);
    t.check("a chip on RED: it leaves the wallet at once (saved)", await t.L(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`) === c0 - 10 && await g(`!!(ctx.casino.debug.S.roul && ctx.casino.debug.S.roul.bets.length === 1)`));
    await t.frames(10);
    await t.shot("roulette-bet");
    await t.until(`${RR}.RL.num[${s1}] != null`, "no more bets → the number is drawn", 70 * 1000);
    t.check("the number came only after the lock (bets closed)", await phase() !== "bet");
    await t.until(`${RR}.RL.ballShown && ${RR}.RL.lastS === ${s1}`, "the ball drops into its pocket", 30 * 1000);
    await t.frames(6);
    await t.shot("roulette-result");
    t.check(`1, red: paid 20 back (${c0} → ${await coins()})`, await coins() === c0 + 10);
    // the drawing order with another bettor who walked in earlier: I wait; nothing comes → I take over after 2 s
    await t.until(`${RR}.phaseOf(${RR}.now().t) === "bet"`, "bets open", 70 * 1000);
    const s2 = await sNow();
    await g(`(${R}.RL.force = 2, ${R}.RL.fakePeers = [{ id: "zzz-older", cr: [${R}.RL.joined - 500, ${s2} % 1e6] }], ${R}.placeBet())`);
    await t.until(`${RR}.phaseOf(${RR}.now().t) === "spin"`, "no more bets", 70 * 1000);
    await t.frames(15);       // (~0.5 s after the lock)
    t.check("an older bettor is first in line: I don't draw at the lock", await g(`${R}.RL.num[${s2}] == null`));
    await t.frames(75);       // (> 2 s)
    t.check("…their number never came: I took over after 2 s (no stuck wheel)", await g(`${R}.RL.num[${s2}] === 2`));
    // a number that arrives first is THE number
    await t.until(`${RR}.phaseOf(${RR}.now().t) === "bet"`, "bets open", 70 * 1000);
    const s3 = await sNow();
    await g(`(${R}.RL.force = 3, ${R}.RL.fakePeers = [{ id: "zzz-older", cr: [${R}.RL.joined - 500, ${s3} % 1e6] }], ${R}.placeBet())`);
    await t.until(`${RR}.phaseOf(${RR}.now().t) === "spin"`, "no more bets", 70 * 1000);
    await t.L(`import("./js/core/ctx.js").then(m => m.emit("mp:event", { k: "croul", d: { s: ${s3} % 1e6, n: 17 } }))`);
    await t.frames(80);
    t.check("the drawer's number arrived first: 17 is THE number (mine wasn't drawn)", await g(`${R}.RL.num[${s3}] === 17`));
    await g(`(${R}.RL.fakePeers = null, ${R}.RL.force = null, true)`);
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(8);
    await t.shot("roulette-phone");
    const fit = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
    t.check(`the strip is one slim row at the bottom of a phone held sideways (${fit.top}…${fit.bottom}, ${fit.w} wide)`, fit.top >= 300 && fit.bottom <= 390 && fit.w <= 844, JSON.stringify(fit));
    // (the same at 390 × 844 — a phone held upright)
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(10);
    await t.shot("roulette-up");
    const fitU = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
    t.check(`upright (390 × 844): the strip sits at the bottom and fits (${fitU.top}…${fitU.bottom}, ${fitU.w} wide)`, fitU.top >= 600 && fitU.bottom <= 844 && fitU.w <= 390, JSON.stringify(fitU));
    await t.page.setViewportSize({ width: 1280, height: 720 });
    // a reload with chips on the felt: settled at the next boot
    await t.until(`${RR}.phaseOf(${RR}.now().t) === "bet"`, "bets open", 70 * 1000);
    await g(`(${R}.RL.chip = 10, ${R}.placeBet())`);
    const c1 = await coins();
    if (!await t.boot()) return;
    await t.frames(10);
    const c2 = await coins();
    t.check(`reloaded with a chip on the felt: settled at boot (${c1} → ${c2}: nothing or +20), nothing left on it`, (c2 === c1 || c2 === c1 + 20) && await g(`!ctx.casino.debug.S.roul`));
  },
};
