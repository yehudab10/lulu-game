// 🔑 MY STUFF KNOWS WHAT IS HERS (ci/polish-connect part 9): her homes + her shop have a row near the top with what's going on there and
// the way there; what she hasn't got (a share, a ticket, a secretary, the big idea) stands below, as an invitation, and moves up once she has it.
module.exports = {
  name: "mystuff", viewport: { width: 390, height: 844 }, hasTouch: true, query: "&enable=all,bank,stocks,power&randomCalls=0",
  save2d: { totalCoins: 90000, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 5, drives: 3, wayHint: 1 } } },
  async run(t) {
    const g = t.game, L = t.L;
    await t.click(/PLAY/); if (!await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.realestate.listings().length > 1`, "on foot in Midwood", 60000)) return;
    const open = async pin => { await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("mine"${pin ? `, { pin: "${pin}" }` : ""}), 1)`); await t.frames(5); };
    const seen = () => L(`(q => ({ hers: q(".lp-mine:not(.lp-notyet) [data-pin]"), not: q(".lp-notyet [data-pin]"), text: document.querySelector("#lpApp").innerText }))(s => [...document.querySelectorAll("#lpApp " + s)].map(b => b.dataset.pin))`);
    const page = () => L(`document.querySelector("#lpApp").innerText.replace(/\\s+/g, " ")`);

    await open(); let s = await seen();
    t.check("no house, no shop: no such row", !s.hers.includes("homes") && !s.hers.includes("myshops"), JSON.stringify(s.hers));
    t.check("what she hasn't got isn't among her things", ["stocks", "abroad", "bigidea"].every(k => s.not.includes(k) && !s.hers.includes(k)), JSON.stringify(s));
    t.check("…and says what it is, not what she lacks", !/No ticket|not your adviser|none/i.test(s.text), s.text.replace(/\n/g, " | "));

    const ids = await g(`(() => { const D = ctx.realestate.debug; return ctx.realestate.listings().slice(0, 2).map(h => (D.buyNow(h.id), h.id)); })()`);
    await open(); s = await seen();
    t.check("two homes: one row, right under the Wallet", s.hers.indexOf("homes") === 1 && /My homes \(2\)/.test(s.text), JSON.stringify(s.hers));
    await g(`(() => { const D = ctx.realestate.debug, T = ctx.realestate.today(); ctx.realestate.findTenant("${ids[1]}"); D.S.rent["${ids[1]}"].since = T - 2; D.S.rent["${ids[1]}"].pile = 84; return 1; })()`);
    await open("homes"); let p = await page();
    t.check("the page: who lives there, what's in the mailbox, the way to each", /84 coins in the mailbox/.test(p) && /lives here/.test(p) && /Go there now/.test(p) && /Show me the way/.test(p), p);
    await L(`document.querySelector("#lpApp [data-base]").click()`); await t.frames(4); p = await page();
    t.check("her days can start there, said from the phone", await g(`!!ctx.home.startAt && ctx.home.startAt.key === "${ids[0]}"`) && /Your days start here/.test(p), p);
    await L(`document.querySelector("#lpApp [data-way]").click()`); await t.frames(4);
    t.check("Show me the way: on the Map, the phone away", await g(`ctx.pins.current === "mine:${ids[1]}" && !ctx.phone.isOpen`));
    await g(`(ctx.realestate.debug.S.rent["${ids[1]}"].pile = -30, 1)`); await open(); s = await seen();
    t.check("a bill waits: the row says which house", /A bill in the mailbox: 30 coins/.test(s.text), s.text.slice(0, 200));

    if (await g(`(() => { const f = ctx.playershops.leasable()[0]; if (!f) return false; ctx.playershops.debug.open(f, "kugel", { how: "lease", deposit: 100 }); return true; })()`)) {
      await open(); s = await seen(); t.check("her shop has a row, third", s.hers.indexOf("myshops") === 2 && /shelves are empty/.test(s.text), JSON.stringify(s.hers));
      await open("myshops"); await t.frames(20); await L(`document.querySelector("#lpApp [data-way]").click()`); await t.frames(4); t.check("…and the way there", await g(`/^pshop:/.test(ctx.pins.current || "")`));
    }
    await g(`(ctx.stocks.account(true), 1)`); await open(); s = await seen();
    t.check("an account: Stocks moves up to her things", s.hers.includes("stocks") && !s.not.includes("stocks"), JSON.stringify(s));
    await open("homes"); await L(`document.querySelector("#lpApp [data-go]").click()`);
    t.check("Go there now: at her own front door", await t.until(`(() => { const f = __lulu3d.ctx.foot, h = __lulu3d.ctx.realestate.home("${ids[0]}"); return __lulu3d.state === "footRun" && f.pos && h && Math.hypot(f.pos.x - h.ap.x, f.pos.z - h.ap.z) < 6; })()`, "at the door", 40000));
  },
};
