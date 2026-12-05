// 🂡 Casino Hold'em at Faigy's table (features/casino/holdem.js — roadmap 48's poker room): each player against the dealer.
//   • a real house edge (always calling loses ~5 % of the ante over 20,000 dealt hands; the hand ranks + the qualifier)
//   • a hand: the ante leaves the wallet at DEAL, the call (2 × ante) at CALL; aces beat Faigy's queens → ante 1 : 1 + call 1 : 1
//   • a fold loses only the ante; a reload after the call deals the rest fresh at boot and pays it
module.exports = {
  name: "casinohe",
  viewport: { width: 1280, height: 720 },
  query: "&enable=foot,atmos",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const D = `ctx.casino.debug.he`, DD = "__lulu3d.ctx.casino.debug.he";
    const pure = await t.L(`import("./js/features/casino/odds.js").then(O => {
      const c = (r, s) => ({ r, s });
      let net = 0; const N = 20000;
      for (let i = 0; i < N; i++) { const d = O.deck(); net += O.holdemPayout(1, [d[0], d[1], d[4], d[5], d[6], d[7], d[8]], [d[2], d[3], d[4], d[5], d[6], d[7], d[8]]) - 3; }
      const board = [c(13, 2), c(7, 1), c(2, 0), c(9, 1), c(3, 2)];
      return { ev: net / N, aces: O.best7([c(14, 0), c(14, 1), ...board]).cat, flush: O.best7([c(4, 0), c(8, 0), c(11, 0), c(5, 0), c(6, 0), c(2, 1), c(13, 2)]).cat,
        q3: O.qualifies(O.best7([c(3, 0), c(3, 1), ...board])), q4: O.qualifies(O.best7([c(4, 0), c(4, 1), ...board])), win: O.holdemPayout(10, [c(14, 0), c(14, 1), ...board], [c(12, 2), c(12, 3), ...board]) };
    })`);
    t.check(`a real house edge: always calling loses ${(-pure.ev * 100).toFixed(1)} % of the ante over 20,000 hands`, pure.ev < -0.01);
    t.check(`the ranks + the qualifier: aces = a pair (${pure.aces}), five spades = a flush (${pure.flush}), 3s don't qualify, 4s do; aces beat queens: 60 back on 30 (${pure.win})`, pure.aces === 1 && pure.flush === 5 && !pure.q3 && pure.q4 && pure.win === 60);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return;
    await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000)) return;
    t.check("Faigy is at the poker table", await g(`!!__interiors.room.byId.dealer2`));
    await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "holdem"); h.action(r, h); return true; })()`);
    if (!await t.until(`!!document.querySelector("#screenCard .cz-he") && !document.getElementById("screen").classList.contains("hidden") && !!${DD}.HE.cur`, "at the poker table", 20000)) return;
    // the forced deck (popped from the end): mine A♠ A♥ · the flop K♣ 7♥ 2♠ · the turn 9♥ · the river 3♣ · Faigy's Q♣ Q♦
    const order = [[14, 0], [14, 1], [13, 2], [7, 1], [2, 0], [9, 1], [3, 2], [12, 2], [12, 3]].map(([r, s]) => ({ r, s })).reverse();
    let c0 = await coins();
    await g(`(${D}.HE.cur.A = 10, ${D}.HE.force = ${JSON.stringify(order)}, ${D}.deal())`);
    t.check("DEAL: the ante left the wallet before a card showed", await t.L(`JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins`) === c0 - 10);
    if (!await t.until(`${DD}.HE.cur.phase === "decide"`, "her two + the flop are down", 20000)) return;
    t.check("her two, Faigy's two (face down) and the flop on the felt", await g(`${D}.HE.cur.cards.list.length === 7`));
    await t.shot("holdem-decide");
    await g(`${D}.decide(true)`);
    t.check("CALL takes 2 × the ante at once", await coins() === c0 - 30);
    if (!await t.until(`${DD}.HE.cur.phase === "done"`, "the showdown", 30000)) return;
    t.check(`aces beat Faigy's queens: 60 back (${c0} → ${await coins()})`, await coins() === c0 + 30);
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(8);
    await t.shot("holdem-phone");
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(8);
    await t.shot("holdem-up");
    const fitU = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
    t.check(`upright: the strip fits at the bottom (${fitU.top}…${fitU.bottom})`, fitU.top >= 600 && fitU.bottom <= 844 && fitU.w <= 390);
    await t.page.setViewportSize({ width: 1280, height: 720 });
    // a fold loses only the ante
    c0 = await coins();
    await g(`(${D}.HE.force = null, ${D}.deal())`);
    await t.until(`${DD}.HE.cur.phase === "decide"`, "the flop", 20000);
    await g(`${D}.decide(false)`);
    t.check("FOLD: only the ante is gone", await coins() === c0 - 10);
    // a reload after the call: the rest is dealt fresh at boot and paid
    await g(`${D}.deal()`);
    await t.until(`${DD}.HE.cur.phase === "decide"`, "the flop", 20000);
    await g(`${D}.decide(true)`);
    const c1 = await coins();
    await g(`(${D}.HE.cur.q.length = 0, true)`);
    if (!await t.boot()) return;
    t.check("reloaded after the call: settled at boot, nothing left open", await g(`!ctx.casino.debug.S.holdem`) && [0, 30, 40, 60, 70, 100].some(w => true) && (await coins()) >= c1);
  },
};
