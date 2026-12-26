// 📈 THE STOCK MARKET, played (features/stocks — ci/stocks, roadmap 74 C). The rules + the long-run sim are `stocksrules`.
//   • the listings (9 + Tushla once she flies, six letters, the game's own companies) + every reader's shape; the same price for the same instant
//   • the broker (ctx.stocks.broker.desk(rt) — ci/wallst's desk API, driven by a scripted room): three sentences, a PRACTICE
//     account first, an order he prices and asks again for → paper shares, the wallet untouched
//   • the real account (for everyone): a dry order never spends; a buy takes exactly `paid` from the SAVED wallet; NO caps —
//     a big order fills worse by the share (depth), past a thin company's float much worse; a real event (corp:caught at Kumquat) drops the price at once (stocks:move); sell → coins back,
//     less than paid (the fees); her own good day at the office leaves a `know` mark the regulator can read in trades()
//   • no daily cap (20 trades in a row fill); shut at night / Saturday / Yom Tov / when forced closed (a person's line)
//   • 📱 › 📈: the row, the pin's two-press order (the first press only shows the price + the fee)
//   • 💵 a quarter's dividend; 💀 Kugel Air goes bust (its shares die) and lists again later
// STOCKS_PICS=1 → 3d/docs/qa/stocks-phone-<w>x<h>.png + stocks-broker-<w>x<h>.png
module.exports = {
  name: "stocks",
  viewport: { width: 844, height: 390 },
  query: "&enable=phone,stocks&stocks=1",
  save2d: { totalCoins: 1000, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  async run(t) {
    const g = c => t.game(c), D = "ctx.stocks.debug";
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const savedCoins = () => t.L(`(JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0)`);
    const step = async (name, fn) => { try { await fn(); } catch (e) { t.check(`${name}: no exception`, false, String(e && e.stack || e).slice(0, 400)); } };
    const pics = !!process.env.STOCKS_PICS, path = require("path");
    const pic = async name => { if (!pics) return; for (const [w, h] of [[844, 390], [390, 844]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(12); await t.page.screenshot({ path: path.join(__dirname, "..", "..", "3d", "docs", "qa", `stocks-${name}-${w}x${h}.png`) }); } await t.page.setViewportSize({ width: 844, height: 390 }); };
    await t.until(`__lulu3d.state === "title"`, "title", 90000);

    await step("readers", async () => {
      const r = await g(`(() => { const S = ctx.stocks, T = S.tickers(), own = "STICKR NEBECH SHTARK ASFALT KUMQAT MAHALL KUGAIR TRAILZ SLICES".split(" "), q = S.quote("KUMQAT"), h = S.history("KUMQAT", 10), b = S.board(), o = S.open();
        return { on: S.on, n: T.length, own: own.every(k => T.some(x => x.t === k)), six: T.every(x => /^[A-Z]{6}$/.test(x.t)), q, h: h.length, rows: b.rows.length, idx: b.index, o, same: S.quote("KUMQAT", 1.8e12).price === S.quote("KUMQAT", 1.8e12).price }; })()`);
      t.check(`its own nine listings (+ what another feature lists: Tushla), every ticker six letters (no real listing has one): ${r.n}`, r.on && r.own && r.n >= 9 && r.n <= 10 && r.six);
      t.check(`a quote has its shape (${JSON.stringify(r.q)})`, r.q.price > 0 && r.q.open > 0 && typeof r.q.change === "number" && r.q.ask > r.q.price && r.q.bid < r.q.price && /up|down|flat/.test(r.q.mood));
      const dawn = await g(`(() => { const S = ctx.stocks, d = new Date(2026, 10, 17, 8, 0), f = T => S.tickers().map(x => S.quote(x.t, T)); const a = f(d.getTime()), b = f(d.getTime() + 4 * 36e5); return { moved: a.filter(q => q.change !== 0).length, free: a.every(q => q.cost === 0), noon: b.every(q => q.cost === q.change) }; })()`);
      t.check("at eight in the morning the day's change counts from yesterday's bell (it said +0.0 % from midnight to nine), a trade costs what it did", dawn.moved >= 6 && dawn.free && dawn.noon, JSON.stringify(dawn));
      t.check(`history + the board + the index (${r.idx}) + open() answer`, r.h === 10 && r.rows === r.n && r.idx > 0 && typeof r.o.open === "boolean" && r.same);
    });

    await step("the broker (a practice account)", async () => {
      const r = await g(`(async () => { const S = ctx.stocks; ${D}.FORCE.open = true; const before = S.buy("STICKR", 1, { practice: true }).why;
        const said = [], picks = [0, 0, 0, 0, 0, 99]; const rt = { say: async (w, x) => { said.push(x); }, choose: async (w, x, o) => { said.push("? " + x + " [" + o.join(" | ") + "]"); return picks.shift(); } };
        await S.broker.desk(rt, "Mendy");
        // (at Nickel & Dime the man at the desk himself is handed over: he was called "[object Object]")
        const names = []; await S.broker.desk({ say: async w => { names.push(w); }, choose: async w => { names.push(w); return 99; } }, { name: "Mendy Gelbart (your broker)", p: {} });
        return { names, before, said, h: S.holdings(true), acc: S.accounts() }; })()`);
      const all = r.said.join("\n");
      t.check(`before an account an order says "account" (${r.before})`, r.before === "account");
      t.check("Mendy explains it in three sentences and says it's not advice", /slice of a company/.test(all) && /how I eat/.test(all) && /not advice|Not your adviser/i.test(all), all.slice(0, 600));
      t.check("practice (to learn) and a real account are both offered, side by side", /\[📝 A practice account[^\]]*\| 🪙 A real account/.test(all));
      t.check(`handed the person at the desk, the box says his name (${r.names[0]})`, r.names.length > 0 && r.names.every(n => /Mendy/.test(n)));
      t.check("he prices the order and asks again before it happens", /plus my \d+ — that's \d+ practice coins\. Sure\?/.test(all));
      t.check(`→ 1 Gold Star in paper shares, ${r.h.cash} practice coins left, a practice account only`, r.acc.practice && !r.acc.real && r.h.rows.length === 1 && r.h.rows[0].t === "STICKR" && r.h.cash < 1000, JSON.stringify(r.h));
      t.check("the wallet is untouched by practice", (await coins()) === 1000);
    });

    await step("real coins: buy, an event, sell", async () => {
      const r = await g(`(async () => { const S = ctx.stocks; S.account(false); const c0 = (await import("./js/core/save.js")).wallet.coins;
        const dry = S.buy("KUMQAT", 3, { dry: true }); const c1 = (await import("./js/core/save.js")).wallet.coins;
        const big = S.buy("KUMQAT", 90, { dry: true }), one = S.buy("KUMQAT", 1, { dry: true }); const b = S.buy("KUMQAT", 3); const c2 = (await import("./js/core/save.js")).wallet.coins;
        let moved = null; const off = ctx.on ? null : null; const p0 = S.quote("KUMQAT").price;
        window.__skm = []; (await import("./js/core/ctx.js")).on("stocks:move", e => window.__skm.push(e));
        (await import("./js/core/ctx.js")).emit("corp:caught", { co: "kumquat", play: "pad", claw: 10 });
        const p1 = S.quote("KUMQAT").price; const s = S.sell("KUMQAT", 3); const c3 = (await import("./js/core/save.js")).wallet.coins;
        return { c0, dry, c1, big, one, b, c2, p0, p1, mv: window.__skm, s, c3, h: S.holdings().rows.length }; })()`);
      t.check(`a dry order (${r.dry.paid} coins, fee ${r.dry.fee}) never spends`, r.dry.ok && r.dry.why === "dry" && r.c1 === r.c0);
      t.check(`no cap: a big order is priced, worse per share (1 → ${r.one.price}, 90 → ${r.big.price} avg), and it says "coins" only because she hasn't got them`, r.big.why === "coins" && r.big.price > r.one.price);
      t.check(`buy 3 Kumquat: exactly ${r.b.paid} coins left the wallet (${r.c0} → ${r.c2})`, r.b.ok && r.c0 - r.c2 === r.b.paid);
      t.check(`Kumquat caught padding a bill → the price drops at once (40 % now, the rest over three days) ${r.p0} → ${r.p1} (stocks:move ${JSON.stringify(r.mv[0] || {})})`, r.p1 < r.p0 * 0.985 && r.mv.length === 1 && r.mv[0].t === "KUMQAT");
      t.check(`sell 3: ${r.s.paid} coins back (fee ${r.s.fee}) — less than paid`, r.s.ok && r.c3 - r.c2 === r.s.paid && r.s.paid < r.b.paid && r.h === 0);
      await t.frames(80);
      t.check("the SAVED wallet matches", (await savedCoins()) === (await coins()));
    });

    await step("her own deed + the regulator's tape", async () => {
      const r = await g(`(async () => { const S = ctx.stocks, C = await import("./js/core/ctx.js"), heard = []; C.on("stocks:trade", e => heard.push(e)); S.buy("STICKR", 2); C.emit("corp:work", { co: "aba", id: "x", q: "well" });
        S.buy("STICKR", 1); const k = S.knows("STICKR"), tr = S.trades(); return { k, last: tr[tr.length - 1], n: tr.length, heard: heard.map(e => (e.knew || []).length) }; })()`);
      t.check("…and says so out loud (the Commission listens to stocks:trade)", r.heard.length === 2 && r.heard[1] >= 1, JSON.stringify(r.heard));
      t.check(`a good day at Gold Star leaves a know mark (${r.k.map(m => m.key)}) and the next trade carries it`, r.k.length >= 1 && r.last.knew.length >= 1 && r.last.t === "STICKR");
    });

    await step("limits + hours", async () => {
      const r = await g(`(() => { const S = ctx.stocks; let why = "", n = 0; for (let i = 0; i < 20 && !why; i++) { const x = i % 2 ? S.sell("TRAILZ", 1) : S.buy("TRAILZ", 1); if (!x.ok) why = x.why; else n++; }
        ${D}.FORCE.open = null; const sat = S.open(new Date(2026, 11, 26, 11).getTime()), night = S.open(new Date(2026, 11, 21, 22).getTime()), day = S.open(new Date(2026, 11, 21, 11).getTime());
        ${D}.FORCE.open = false; const shut = S.buy("TRAILZ", 1).why; ${D}.FORCE.open = true; return { why, n, sat, night, day, shut }; })()`);
      t.check(`no daily cap: 20 more trades in a row all fill (${r.n}${r.why ? ", stopped: " + r.why : ""})`, r.n === 20 && !r.why);
      const d = await g(`(() => { const S = ctx.stocks; const q0 = S.quote("TRAILZ").ask; const x = S.buy("TRAILZ", 400, { practice: true, dry: true }); return { q0, x }; })()`);
      t.check(`past the float Mazel Trails gets dearer by the share: ${d.q0} → avg ${d.x.price} for 400 (deep ${d.x.deep})`, d.x.deep && d.x.price > d.q0 * 1.05);
      t.check(`shut on Saturday ("${r.sat.line}"), at night ("${r.night.line}"), open on a weekday morning; a closed market refuses (${r.shut})`, !r.sat.open && r.sat.why === "shabbos" && !r.night.open && r.night.line.length > 5 && r.day.open && r.shut === "closed");
    });

    await step("📱 › 📈", async () => {
      await g(`(${D}.S.day.n = 0, true)`);
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "a run", 60000);
      await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
      await g(`ctx.phone.openPhone("messages", { pin: "stocks" })`);
      await t.frames(30);
      const r = await g(`(async () => { const P = (await import("./js/features/stocks/phone.js")).phoneDebug; const c0 = (await import("./js/core/save.js")).wallet.coins;
        const a = P.press("SLICES", "buy", 1, false); const c1 = (await import("./js/core/save.js")).wallet.coins; const b = P.press("SLICES", "buy", 1, false); const c2 = (await import("./js/core/save.js")).wallet.coins;
        P.PV.open = "SLICES"; ctx.phone.closePhone(); ctx.phone.openPhone("messages", { pin: "stocks" }); await new Promise(r => setTimeout(r, 400)); return { a: a.why, b: b.ok, c0, c1, c2, txt: (document.querySelector(".sk-ph") || {}).innerText || "" }; })()`);
      t.check(`the pin: the first press only shows the price (${r.a}), the second buys (${r.c0} → ${r.c1} → ${r.c2})`, r.a === "dry" && r.c1 === r.c0 && r.b && r.c2 < r.c1);
      t.check("the pin shows Mendy, my account, the board", /Mendy Gelbart/.test(r.txt) && /(My|Practice) account/.test(r.txt) && /KUMQAT/.test(r.txt), r.txt.slice(0, 300));
      await pic("phone");
      await g(`(ctx.phone.closePhone(), true)`);
      await t.frames(10);
      await g(`(ctx.stocks.broker.phone(), true)`);
      await t.frames(40);
      t.check("📞 Call Mendy → he talks in the game's dialog box", await t.L(`import("./js/core/dialog.js").then(m => m.DLG.open || m.isOpen())`));
      await pic("broker");
    });

    await step("💵 dividends + 💀 a listing that dies", async () => {
      const r = await g(`(async () => { const S = ctx.stocks, R = ${D}.R, Dd = ${D}.D, T0 = Date.now(); ${D}.DBG.T = T0; ${D}.FORCE.open = true;
        S.account(true); const c0 = ${D}.S.pr.cash; const b = S.buy("NEBECH", 10, { practice: true });
        const x = R.exDates(T0, T0 + 200 * 864e5)[0]; ${D}.DBG.T = x + 3600e3; const c1 = ${D}.S.pr.cash; const paid = S.settle(); const c2 = ${D}.S.pr.cash;
        const kg = Dd.LIST.find(r => r.t === "KUGAIR"); let bust = null; for (let y = 0; y < 79 && !bust; y++) for (const e of R.yearEvents(kg, y)) if (e.kind === "bust" && e.at > x + 864e5 && !bust) bust = e.at;
        ${D}.DBG.T = bust - 864e5; const kb = S.buy("KUGAIR", 3, { practice: true });
        ${D}.DBG.T = bust + 864e5; const q = S.quote("KUGAIR"), h = S.holdings(true).rows.find(r => r.t === "KUGAIR"), nb = S.buy("KUGAIR", 1, { practice: true }).why, sd = S.sell("KUGAIR", 3, { practice: true });
        ${D}.DBG.T = bust + Dd.LIFE.dark + 864e5; const q2 = S.quote("KUGAIR"); ${D}.DBG.T = null;
        return { b: b.ok, paid, c1, c2, kb: kb.ok, dead: q.dead, h, nb, sd, q2 }; })()`);
      t.check(`a quarter's dividend on 10 Nebech Mutual: ${r.paid} practice coins (${r.c1} → ${r.c2})`, r.b && r.paid > 0 && r.c2 === r.c1 + r.paid);
      t.check(`Kugel Air goes bust: the quote says dead, her 3 shares are 💀 worth 0, no buying ("${r.nb}"), throwing them out pays 0 (${JSON.stringify(r.sd)})`, r.kb && r.dead && r.h && r.h.dead && r.h.value === 0 && r.nb === "dead" && r.sd.paid === 0);
      t.check(`…and a new listing comes back later (era ${r.q2.era}, ${r.q2.price})`, !r.q2.dead && r.q2.era >= 1 && r.q2.price > 0);
    });
  },
};
