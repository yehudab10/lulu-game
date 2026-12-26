// 🔔 GOING PUBLIC with TWO players (features/ipo + server/stocks.mjs v2 through the local relay, STOCKS=1): she (this page)
// lists her shop after four weeks of real sales; her friend (a second game page) sees the SAME ticker at the SAME price on
// the market's board, buys 5 shares (his coins → the float, a fee), real customers buy at her counter → he is paid his part
// of the margin as a dividend (collected into HIS wallet), she can't touch his shares, and a week later the funds pay her
// that week's part of the escrow. Nothing moves from one player's wallet to the other's.
const { startRelay, guestPage } = require("../lib/party3d.js");
const IPO = require("./ipo.js");
const PORT = 34500 + (process.pid % 20000), URL = `ws://127.0.0.1:${PORT}`;
const DAY = 86400000;
module.exports = {
  name: "ipomp",
  viewport: { width: 640, height: 360 },
  query: `&enable=phone,stocks,playershops,ipo&stocks=1&ipo=1&mpurl=${encodeURIComponent(URL)}`,
  save2d: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    Object.assign(process.env, { STOCKS: "1", ACCT_FAST: "1" });
    const relay = await startRelay(PORT);
    const HTTP = `http://127.0.0.1:${PORT}`;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const api = async (p, body) => { await sleep(40); const r = await fetch(HTTP + p, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}); return { st: r.status, j: await r.json().catch(() => null) }; };
    let B = null;
    try {
      const g = c => t.game(c);
      await t.until(`__lulu3d.state === "title"`, "her title", 90000);
      await t.until(`(__lulu3d.ctx.accounts.hello(true), !!__lulu3d.ctx.accounts.on)`, "her account", 30000);
      t.check("she takes a username", (await g(`ctx.accounts.setName("${IPO.nm("zz_Her")}")`) || {}).ok === true);
      B = await guestPage(t, "friend", { totalCoins: 6000, cruiseUnlocked: true, cruisePlayed: true }, `&enable=phone,stocks,playershops,ipo&stocks=1&ipo=1&mpurl=${encodeURIComponent(URL)}`, { width: 640, height: 360 }, { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } });
      await B.until(`__lulu3d.state === "title"`, "his title", 90000);
      await B.until(`(__lulu3d.ctx.accounts.hello(true), !!__lulu3d.ctx.accounts.on)`, "his account", 30000);
      t.check("he takes a username", (await B.game(`ctx.accounts.setName("${IPO.nm("zz_Him")}")`) || {}).ok === true);
      // her shop: four weeks of real sales on the relay (through ipo.js' helper, on THIS relay)
      const me = await g(`({ pid: ctx.player.id(), sec: ctx.player.secret() })`);
      const seed = async (owner, id, kind, good, price, days) => {
        await api("/shops/claim", Object.assign({ id, kind }, owner)); await api("/shops/clerk", Object.assign({ id, on: true }, owner));
        const buyers = [];
        for (let i = 0; i < 4; i++) { const X = { pid: IPO.rid(), sec: IPO.rsec() }; await api("/acct/hello", X); await api("/acct/name", Object.assign({ name: IPO.nm("zz_c") }, X)); await api("/shops/_made", { pid: X.pid, ago: 60 * DAY }); buyers.push(X); }
        for (let d = 1; d <= days; d++) { OFF += DAY; await api("/shops/_clock", { offset: OFF }); await api("/shops/stock", Object.assign({ id, shelf: [0, 1, 2].map(s => ({ s, g: good, n: 6, p: price })) }, owner)); for (const X of buyers) for (let k = 0; k < 3; k++) await api("/shops/buy", Object.assign({ id, slot: k % 3, p: price }, X)); }
        await api("/stocks/_since", { ref: id, ago: (days + 5) * DAY });
        return buyers;
      };
      let OFF = 0;
      const REF = "lakewood:57:133", buyers = await seed(me, REF, "kugel", "kugelSweet", 25, 30);
      t.check("both pages see the market's relay", (await g(`ctx.ipo.debug.N.probe(true)`)) === true && (await B.game(`ctx.ipo.debug.N.probe(true)`)) === true);
      await g(`(() => { const D = ctx.ipo.debug; D.RD.quiet = true; D.RD.force = { file: 0, auditor: 0, auditPay: 0, lawyerPay: 0, risks: 0, f: 2, rumour: 0, pitch0: 1, pitch1: 1, pitch2: 1, ticker: 0, bell: 0 }; window.__rt = { say: async () => {}, choose: async () => 0 }; return true; })()`);
      await g(`ctx.ipo.debug.RO.commission(window.__rt)`); await g(`ctx.ipo.debug.RO.audit(window.__rt, ${JSON.stringify(REF)})`); await g(`ctx.ipo.debug.RO.lawyer(window.__rt)`);
      const r = await g(`ctx.ipo.debug.RO.kessler(window.__rt)`);
      t.check(`she rings the bell: ${r && r.t} at ${r && r.p} (45 % sold)`, r && r.ok && r.own === 550);
      // the friend's board: the same ticker, the same price
      await B.game(`ctx.ipo.poll(true)`); await g(`ctx.ipo.poll(true)`);
      const pa = await g(`(ctx.stocks.board().rows.find(x => x.t === "KUGELZ") || {}).price`), pb = await B.game(`(ctx.stocks.board().rows.find(x => x.t === "KUGELZ") || {}).price`);
      t.check(`ONE price for both players (hers ${pa}, his ${pb})`, pa > 0 && pa === pb);
      const hc0 = await B.game(`L3.wallet.coins`), sc0 = await g(`L3.wallet.coins`);
      // (the line drops just as the relay has said yes, buying now and selling below: the order is asked for again, it isn't done twice)
      await B.game(`(() => { const f = window.fetch; window.__lose = 1; window.__lost = 0; window.fetch = async (u, o) => { const r = await f(u, o); if (window.__lose && /stocks\\/(order|collect)/.test(String(u)) && r.status === 200) { window.__lose = 0; window.__lost++; throw new Error("the line dropped"); } return r; }; return true; })()`);
      const bb = await B.game(`ctx.ipo.buy("KUGELZ", 200)`);
      const hc1 = await B.game(`L3.wallet.coins`), sc1 = await g(`L3.wallet.coins`);
      t.check(`he buys 200 from the float at the ask + a fee (${bb && bb.paid}; his coins ${hc0} → ${hc1})`, bb && bb.ok && hc0 - hc1 === bb.paid);
      t.check(`…not one of his coins reaches her wallet (${sc0} → ${sc1})`, sc0 === sc1);
      t.check("she can't sell HIS shares, nor buy her own", (await g(`ctx.ipo.buy("KUGELZ", 1).then(r => r.why)`)) === "own");
      // real customers at her counter → his dividend
      for (let d = 0; d < 3; d++) { OFF += DAY; await api("/shops/_clock", { offset: OFF }); await api("/shops/stock", Object.assign({ id: REF, shelf: [0, 1, 2].map(s => ({ s, g: "kugelSweet", n: 6, p: 25 })) }, me)); for (const X of buyers) for (let k = 0; k < 6; k++) await api("/shops/buy", Object.assign({ id: REF, slot: k % 3, p: 25 }, X)); }
      const due = await B.game(`ctx.ipo.debug.N.mine(true).then(m => m.due)`);
      t.check(`real sales at her shop pay HIM a dividend (${due} due)`, due > 0);
      const col = await B.game(`(window.__lose = 1, ctx.ipo.collect())`), hc2 = await B.game(`L3.wallet.coins`);
      t.check(`…collected into HIS wallet (+${col && col.coins}: ${hc1} → ${hc2})`, col && col.coins === due && hc2 - hc1 === due);
      // a week on: the funds pay her this week's part of the escrow
      OFF += 5 * DAY; await api("/shops/_clock", { offset: OFF });
      for (const X of buyers) await api("/shops/buy", Object.assign({ id: REF, slot: 0, p: 25 }, X));
      const myDue = await g(`ctx.ipo.debug.N.mine(true).then(m => m.due)`);
      t.check(`a week on, the funds pay her this week's part (${myDue})`, myDue > 0);
      const hc3 = await B.game(`(window.__lose = 1, L3.wallet.coins)`), sl = await B.game(`ctx.ipo.sell("KUGELZ", 200)`), hc4 = await B.game(`L3.wallet.coins`);
      t.check(`he sells his 200 back to the float, and has the coins (${hc3} → ${hc4})`, sl && sl.ok && hc4 - hc3 === sl.paid, JSON.stringify(sl));
      t.check("…all three answers (bought, collected, sold) were lost on the way once, and he had 200, not 400", (await B.game(`window.__lost`)) === 3 && (await B.game(`new Promise(k => setTimeout(k, 1500)).then(() => ctx.ipo.sell("KUGELZ", 1)).then(r => r.ok)`)) !== true);
      t.check("friend: no page errors", B.errors.length === 0, B.errors.slice(0, 2).join(" | "));
    } catch (e) { t.check("ipomp threw", false, String(e && e.stack || e).slice(0, 600)); }
    finally { if (B) await B.page.close().catch(() => {}); relay.kill(); }
  },
};
