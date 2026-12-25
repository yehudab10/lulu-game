// 🃏 Blackjack at Resorts Whirled (features/casino/blackjack.js — roadmap 48, landing 2):
//   • the rules have a REAL house edge (computed exactly with perfect play: > 0.2 %, < 3 %) and pay right (3 : 2, a push,
//     a dealer blackjack takes the double too, a bust loses)
//   • a hand: the bet leaves the wallet at DEAL (before a card shows), a double takes a second stake, the win is paid when
//     the dealer's cards are shown
//   • reload mid-hand → the hand finishes as a STAND at the next boot (nothing re-dealt), never below 0
module.exports = {
  name: "casinobj",
  viewport: { width: 1280, height: 720 },
  query: "&enable=foot,atmos",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const D = `ctx.casino.debug`;
    const pure = await t.L(`import("./js/features/casino/odds.js").then(O => { const c = r => ({ r, s: 0 }); return {
      edge: O.bjEdge(),
      bj: O.bjPayout(10, [c(1), c(13)], [c(9), c(7)]), bjPush: O.bjPayout(10, [c(1), c(13)], [c(1), c(12)]),
      dblLostToBJ: O.bjPayout(10, [c(5), c(6), c(10)], [c(1), c(13)], true), dblWin: O.bjPayout(10, [c(5), c(6), c(10)], [c(10), c(7)], true),
      bust: O.bjPayout(10, [c(10), c(6), c(9)], [c(10), c(6), c(10)]), push: O.bjPayout(10, [c(10), c(8)], [c(10), c(8)]), lose: O.bjPayout(10, [c(10), c(7)], [c(10), c(8)]) }; })`);
    t.check(`blackjack keeps a real house edge with perfect play: ${(pure.edge * 100).toFixed(2)} %`, pure.edge > 0.002 && pure.edge < 0.03);
    t.check(`it pays right: blackjack 3 : 2 (${pure.bj}), BJ vs BJ a push (${pure.bjPush}), a dealer BJ takes the double (${pure.dblLostToBJ}), a double wins 2 × 2 (${pure.dblWin}), a bust loses even when the dealer busts (${pure.bust}), a push (${pure.push}), a loss (${pure.lose})`,
      pure.bj === 25 && pure.bjPush === 10 && pure.dblLostToBJ === 0 && pure.dblWin === 40 && pure.bust === 0 && pure.push === 10 && pure.lose === 0, JSON.stringify(pure));

    const enter = async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return false;
      await g(`ctx.foot.start("droveOff")`);
      if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot", 30000)) return false;
      await g(`ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
      return t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "casino"`, "inside the casino", 60000);
    };
    const sit = async () => {
      await t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "blackjack"); h.action(r, h); return true; })()`);
      return t.until(`!!document.querySelector("#screenCard .cz-bj") && !document.getElementById("screen").classList.contains("hidden")`, "Dovi's table: the card opens", 20000);
    };
    const settled = () => t.until(`${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur && ${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur.phase === "done"`, "the hand is settled", 30000);
    const stand = async () => { await t.until(`${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur.phase === "play"`, "her turn", 20000); await g(`${D}.bj.act("stand")`); return settled(); };
    if (!await enter()) return;
    t.check("Dovi the dealer is at his table", await g(`!!__interiors.room.byId.dealer`));
    if (!await sit()) return;
    await g(`(${D}.bj.BJT.cur.bet = 10, true)`);
    // ① 19 vs the dealer's 6 → stand → she turns a 10 (16), draws a 10: bust → +20
    let c0 = await coins();
    await g(`(${D}.bj.BJT.force = [10, 6, 9, 10, 10], ${D}.bj.deal())`);
    const atDeal = await t.L(`(() => ({ saved: JSON.parse(localStorage.getItem("luluSaveV2")).totalCoins, hand: !!JSON.parse(localStorage.getItem("lulu3dSave")).f.casino.hand, shown: __lulu3d.ctx.casino.debug.bj.BJT.cur.cards.list.length }))()`);
    t.check(`DEAL: the bet left the wallet before a card showed (saved ${atDeal.saved} = ${c0} − 10, ${atDeal.shown} cards shown; the hand is in the save)`, atDeal.saved === c0 - 10 && atDeal.shown === 0 && atDeal.hand, JSON.stringify(atDeal));
    if (!await t.until(`${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur.phase === "play"`, "her turn", 20000)) return;
    await t.shot("bj-play");
    await g(`${D}.bj.act("stand")`);
    if (!await settled()) return;
    let c1 = await coins();
    t.check(`19 stands, the dealer busts: +20 back (${c0} → ${c1})`, c1 === c0 + 10, String(c1));
    t.check("…and the save holds no open hand", await g(`!${D}.S.hand && ${D}.S.pending === 0`));
    // ② double on 11: a 10 → 21; the dealer 6 + 10 + 10 busts → 2 × 2 × 10 = 40 back for 20 in
    c0 = c1;
    await g(`(${D}.bj.BJT.force = [5, 6, 6, 10, 10, 10], ${D}.bj.deal())`);
    await t.until(`${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur.phase === "play"`, "her turn", 20000);
    await g(`${D}.bj.act("double")`);
    t.check("DOUBLE takes a second stake at once", await coins() === c0 - 20);
    if (!await settled()) return;
    c1 = await coins();
    t.check(`doubled 21 beats a dealer bust: +40 back (${c0} → ${c1})`, c1 === c0 + 20, String(c1));
    // (ci/bugs-touch) the app put away in the middle of a hand: the pause menu lay over the table, and ▶ Resume found the table gone, the hand played out without her
    c0 = c1; await g(`(${D}.bj.BJT.force = [10, 6, 9, 10, 10], ${D}.bj.deal())`); await t.until(`${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur.phase === "play"`, "her turn", 20000);
    await t.L(`(Object.defineProperty(document, "hidden", { configurable: true, get: () => true }), document.dispatchEvent(new Event("visibilitychange")), true)`); await t.frames(4);
    t.check("the app is put away mid-hand: paused", await g(`ctx.paused`) && await t.L(`!!document.querySelector("#screenCard .pause-menu")`)); await t.L(`(delete document.hidden, document.getElementById("resume").click(), true)`); await t.frames(20);
    t.check("…and back: the table and her hand are still there", await t.L(`!!document.querySelector("#screenCard .cz-bj") && !document.getElementById("screen").classList.contains("hidden")`) && await g(`${D}.bj.BJT.cur && ${D}.bj.BJT.cur.phase === "play"`));
    await g(`${D}.bj.act("stand")`); if (!await settled()) return; c1 = await coins(); t.check("…she plays it out", c1 === c0 + 10, `${c0} → ${c1}`); c0 = c1;
    // ③ blackjack (A + K) vs the dealer's 9 + 7: 3 : 2 → 25 back for 10
    c0 = c1;
    await g(`(${D}.bj.BJT.force = [1, 9, 13, 7], ${D}.bj.deal())`);
    if (!await settled()) return;
    c1 = await coins();
    t.check(`blackjack pays 3 : 2 (${c0} → ${c1})`, c1 === c0 + 15, String(c1));
    await t.page.setViewportSize({ width: 844, height: 390 });
    await t.frames(8);
    await t.shot("bj-phone");
    const fit = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; })()`);
    t.check(`the control strip is one slim row at the bottom of a phone held sideways (${fit.top}…${fit.bottom} of 390)`, fit.top >= 300 && fit.bottom <= 390, JSON.stringify(fit));
    // (the same at 390 × 844 — a phone held upright)
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(10);
    await t.shot("bj-up");
    const fitU = await t.L(`(() => { const r = document.querySelector("#screenCard").getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; })()`);
    t.check(`upright (390 × 844): the strip sits at the bottom and fits (${fitU.top}…${fitU.bottom}, ${fitU.w} wide)`, fitU.top >= 600 && fitU.bottom <= 844 && fitU.w <= 390, JSON.stringify(fitU));
    await t.page.setViewportSize({ width: 1280, height: 720 });
    // ④ a dealer blackjack takes the double too: 11 doubled to 21, she shows A + K
    c0 = c1;
    await g(`(${D}.bj.BJT.force = [5, 1, 6, 10, 13], ${D}.bj.deal())`);
    await t.until(`${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur.phase === "play"`, "her turn", 20000);
    await g(`${D}.bj.act("double")`);
    if (!await settled()) return;
    t.check("a dealer blackjack takes the double too (−20)", await coins() === c0 - 20);
    // 🤵 the host: 1,500 played → Lenny knows her (Bronze Bagel); a big night at Silver Shmear → he waves her over and
    //    invites her to the hotel (ctx.hotel.comp — the hotel agent's hand-off); no hotel yet → a promise he keeps later
    await g(`(${D}.S.bet = 1495, ${D}.S.tier = 0, ${D}.bj.BJT.force = [10, 6, 9, 10, 10], ${D}.bj.deal())`);
    await stand();
    t.check(`1,500 played → Whirled Rewards tier 1 (${await g(`${D}.host.tierName()`)})`, await g(`${D}.S.tier === 1`));
    const saveHotel = await g(`(window.__hotel0 = ctx.hotel, ctx.hotel = null, true)`);
    await g(`(${D}.S.bet = 6000, ${D}.S.tier = 2, ${D}.S.invited = -99, ${D}.host.HV.night = 590, ${D}.host.HV.wave = false, ${D}.bj.BJT.force = [10, 6, 9, 10, 10], ${D}.bj.deal())`);
    await stand();
    t.check("a big night at Silver Shmear: Lenny wants a word", await g(`${D}.host.HV.wave === true`));
    await g(`(${D}.bj.BJT.cur.done = true, true)`);
    await t.until(`document.getElementById("screen").classList.contains("hidden")`, "up from the table", 20000);
    const closeDlg = async () => { for (let i = 0; i < 8 && await g(`ctx.dialogOpen`); i++) { await t.tap(0); await t.frames(12); } t.check("…the line closes", !await g(`ctx.dialogOpen`)); };
    const talk = () => t.L(`(() => { const r = __interiors.room, h = r.hots.find(h => h.id === "host"); h.action(r, h); return true; })()`);
    await talk();
    await t.until(`__lulu3d.ctx.dialogOpen`, "Lenny talks", 20000);
    await closeDlg();
    t.check("no hotel taking comps yet → Lenny promises (kept in the save)", await g(`${D}.S.promise === true`));
    await g(`(ctx.hotel = { name: "the TKA Hotel", comp(c) { (window.__comps = window.__comps || []).push(c); return c; } }, ${D}.host.HV.wave = true, true)`);
    await closeDlg();
    await talk();
    await t.until(`__lulu3d.ctx.dialogOpen`, "Lenny keeps his promise", 20000);
    await closeDlg();
    t.check("…the hotel opens: he keeps the promise (a comped night)", await t.L(`JSON.stringify(window.__comps || [])`) === JSON.stringify([{ nights: 1, suite: false, from: "casino" }]));
    await closeDlg();
    await g(`(${D}.S.bet = 25000, ${D}.S.tier = 3, ${D}.S.invited = -99, ${D}.host.HV.wave = true, true)`);
    await talk();
    await t.until(`__lulu3d.ctx.dialogOpen`, "Lenny's invitation", 20000);
    await t.until(`[...document.querySelectorAll("#dialog button")].some(b => /Accept/.test(b.textContent) && b.style.visibility !== "hidden")`, "the offer's buttons", 30000);
    await t.frames(6);
    await t.shot("host-invite");
    await t.click(/Accept/);
    await t.until(`(window.__comps || []).length >= 2`, "the stay is booked", 20000);
    t.check("Platinum Pickle: the SUITE, two nights, on the house", await t.L(`JSON.stringify((window.__comps || [])[1] || null)`) === JSON.stringify({ nights: 2, suite: true, from: "casino" }));
    t.check("…and not again for a few days", await g(`${D}.host.HV.wave === false && ${D}.S.invited > 0`));
    await g(`(ctx.hotel = window.__hotel0 || null, true)`);
    await closeDlg();
    if (!await sit()) return;
    // ⑤ never below 0: a bet she can't cover deals nothing
    await t.L(`import("./js/core/save.js").then(m => { m.wallet.spend(m.wallet.coins - 30); m.flushShared(); })`);
    await g(`(${D}.bj.BJT.cur.bet = 50, true)`);
    t.check("a 50 bet with 30 coins: no deal, nothing taken", await g(`${D}.bj.deal()`) === false && await coins() === 30);
    // ⑥ reload mid-hand (12 vs a 6): the hand finishes as a STAND at the next boot — no new deal
    await g(`(${D}.bj.BJT.cur.bet = 10, ${D}.bj.BJT.force = [10, 6, 2], ${D}.bj.deal())`);
    await t.until(`${"__lulu3d.ctx.casino.debug"}.bj.BJT.cur.phase === "play"`, "her turn", 20000);
    const seq0 = await g(`${D}.S.seq`);
    if (!await t.boot()) return;
    const back = await g(`({ hand: ${D}.S.hand, seq: ${D}.S.seq, pending: ${D}.S.pending })`);
    const c2 = await coins();
    t.check(`reloaded mid-hand: it finished as a stand (20 − 10 = ${c2 - 20 >= 0 ? "" : ""}${c2}: lost 10, a push or won 10), no open hand left`, !back.hand && back.pending === 0 && [20, 30, 40].includes(c2) && back.seq >= seq0, JSON.stringify(back));
  },
};
