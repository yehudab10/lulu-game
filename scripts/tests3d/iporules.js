// 🔔 GOING PUBLIC — the year-long sim (golden rule 5's market lines, as amended 2026-12-21), run in Node on THE RELAY'S
// OWN CODE (server/stocks.mjs on node:sqlite in memory, its clock pinned, the shop links faked, the books fed the way
// shops.mjs feeds them). Each owner: 28 days of real sales, then a year listed (or not). Checks:
//   • honest owners of a GOOD shop do well: cash + stake ≥ not listing; on a bad shop the market says so (it can go bust)
//   • taking the money and walking away is never ahead of just running the shop (week 2 / 6 / 12, honest or hyped)
//   • frauds (cooked books + the nephew + a rumour + pumps + dumping her stake) lose on average against honesty once the
//     Commission's odds are counted; most are caught within the year
//   • after every caught fraud, NO real holder is short (what they paid ≤ what came back)
//   • an alt loop (her alt buys her goods + wash-trades her ticker) mints nothing: the ring ends below the owner alone
module.exports = {
  name: "iporules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const root = path.join(__dirname, "..", "..");
    const M = await import(url.pathToFileURL(path.join(root, "server", "stocks.mjs")).href);
    const { nodeSql } = await import(url.pathToFileURL(path.join(root, "server", "accounts.mjs")).href);
    const D = await import(url.pathToFileURL(path.join(root, "3d", "js", "features", "ipo", "data.js")).href);
    const SR = await import(url.pathToFileURL(path.join(root, "3d", "js", "features", "stocks", "rules.js")).href);
    const IPO = D.IPO, DAY = 86400000;
    const N = Number(process.env.IPO_SIM_N || 24);                // owners per scenario (IPO_SIM_N=200 for the big run)
    const crypto = require("crypto");
    const sha = s => crypto.createHash("sha256").update(s).digest("hex");
    let uid = 0;
    const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    const mkId = () => { uid++; let s = ""; for (let i = 0, x = uid; i < 16; i++, x = Math.floor(x / 32)) s += B32[x % 32]; return s; };
    let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
    const TYPES = { good: { base: 70, g: 0.001 }, avg: { base: 50, g: 0 }, bad: { base: 40, g: -0.002 } };   // (a good shop grows ~45 % a year, a bad one shrinks ~50 %)

    /** One owner's world: a fresh relay DB, her shop, five customers a day, optional holders / an alt. */
    async function world(k) {
      const q = await nodeSql(":memory:");
      const SECH = new Map(), NAMES = new Map(), SHOPS = new Map(), TILL = new Map();
      const T0 = Date.UTC(2027, 0, 3, 15) + k * 997 * DAY;           // (each owner on its own stretch of the shared tape)
      const W = { now: T0, q, SHOPS, TILL };
      W.S = M.createStocks(q, { clock: () => W.now, sechOf: p => SECH.get(p), nameOf: p => NAMES.get(p),
        businessOf: (kind, ref) => SHOPS.get(ref) || null, shopsOf: p => [...SHOPS.values()].filter(s => s.owner === p).length, shelfOf: () => 1.3,
        tillTake: (p, max) => { const h = TILL.get(p) || 0, x = Math.min(h, max); TILL.set(p, h - x); return x; },
        config: { writeGapMs: 0, ipGapMs: 0, boardCacheMs: 0 } });
      W.acct = (name) => { const X = { pid: mkId(), sec: (name + "_" + uid).padEnd(32, "z").slice(0, 32) }; SECH.set(X.pid, sha(X.sec)); NAMES.set(X.pid, name); return X; };
      W.post = (p, b) => W.S.handle(p, "POST", b, "1.1.1.1").then(r => r.body);
      W.due = X => W.S.handle("/stocks/mine", "POST", { pid: X.pid, sec: X.sec }, "1").then(r => r.body);
      return W;
    }
    /** A day of real sales at her shop: five customers, the day's margin split; returns her shop cash after the market's cut. */
    function dayOfSales(W, ref, owner, cust, m) {
      let cash = 0;
      const parts = 5, each = Math.max(0, m / parts);
      for (let i = 0; i < parts; i++) {
        const mm = Math.round(each), share = mm + 12, cut = W.S.onSale(ref, owner.pid, cust[i].pid, share, mm, W.now);
        cash += mm - cut;
      }
      return cash;
    }
    const FEES = IPO.fees.file + IPO.fees.audit + IPO.fees.lawyer;

    /** strategy: "none" | "honest" | "hype" | "walk" | "fraud" | "alt". → { cash, stake, wealth, caught, holders: [{paid, back}] } */
    async function owner(k, type, strat, o = {}) {
      const W = await world(k), H = W.acct("her"), ref = "lakewood:" + k + ":1";
      const cust = Array.from({ length: 5 }, (_, i) => W.acct("c" + i));
      W.SHOPS.set(ref, { owner: H.pid, thumbs: 0, seized: 0, since: W.now, name: "" });
      const ty = TYPES[type]; let lvl = ty.base, cash = 0, alt = null, altCash = 0;
      let ar = 0; const margin = () => { lvl *= Math.exp(ty.g); ar = 0.9 * ar + 0.05 * gauss(); return Math.max(0, lvl * Math.exp(ar) * (0.8 + 0.4 * rnd())); };
      for (let d = 0; d < 30; d++) { cash += dayOfSales(W, ref, H, cust, margin()); W.now += DAY; }
      const tick = "KUGELZ";                                         // (each owner has her own relay: one word is enough)
      let listed = null, holders = [], fees = 0, phone = 0;
      if (strat !== "none") {
        const fraud = strat === "fraud";
        fees = FEES + (fraud ? IPO.fees.friendly - IPO.fees.audit : 0);
        listed = await W.post("/stocks/list", { ...H, t: tick, ref, f: o.f || 0.3, pitches: strat === "hype" || fraud || strat === "walk" && o.hype ? ["hype", "hype", "hype"] : ["honest", "honest", "honest"],
          cook: fraud ? 2 : 0, friendly: fraud, rumour: fraud });
        if (!listed.ok) throw new Error("list: " + JSON.stringify(listed));
        for (let i = 0; i < 3; i++) { const X = W.acct("h" + i), n = 20 + 20 * i, b = await W.post("/stocks/order", { ...X, t: tick, side: "buy", n }); holders.push({ X, n, paid: b.paid, got: 0 }); }
        if (strat === "alt") { alt = W.acct("alt"); const b = await W.post("/stocks/order", { ...alt, t: tick, side: "buy", n: 30 }); altCash -= b.paid; }
      }
      const days = 365;
      let walked = false, caught = false;
      for (let d = 0; d < days; d++) {
        if (strat === "walk" && d === o.walk * 7) { W.SHOPS.delete(ref); walked = true; W.S.settle(tick); }
        if (!walked) {
          cash += dayOfSales(W, ref, H, cust, margin());
          if (alt) {                                                  // her alt buys her goods every day (a related party) …
            const share = 15, cut = W.S.onSale(ref, H.pid, alt.pid, share, 3, W.now); altCash -= 18; cash += 3 - cut;
            if (d % 7 === 3) { const a = await W.post("/stocks/order", { ...alt, t: tick, side: "buy", n: 20 }), z = await W.post("/stocks/order", { ...alt, t: tick, side: "sell", n: 20 }); if (a.ok) altCash -= a.paid; if (z.ok) altCash += z.paid; }
          }
        }
        if (listed && strat === "sellall" && d === 29) { for (let left = 700; left > 0; left -= 100) { const s = await W.post("/stocks/order", { ...H, t: tick, side: "sell", n: Math.min(100, left) }); if (s.ok) phone += s.paid; } }
        if (listed && strat === "sellslow" && d >= 29 && (d - 29) % 28 === 0) { const s = await W.post("/stocks/order", { ...H, t: tick, side: "sell", n: 50 }); if (s.ok) phone += s.paid; }
        if (listed && strat === "honestsell" && d === 35) { const s = await W.post("/stocks/order", { ...H, t: tick, side: "sell", n: 200 }); if (s.ok) phone += s.paid; }
        if (listed && strat === "pumpdump" && !caught && d === 35) {   // the lighter crime: one rumour, then sell into it
          await W.post("/stocks/move", { ...H, t: tick, m: "pump" });
          const s = await W.post("/stocks/order", { ...H, t: tick, side: "sell", n: 200 }); if (s.ok) phone += s.paid;
        }
        if (listed && strat === "fraud" && !caught) {
          if (d % 21 === 5) await W.post("/stocks/move", { ...H, t: tick, m: "pump" });
          if (d === 40) { const s = await W.post("/stocks/order", { ...H, t: tick, side: "sell", n: 150 }); if (s.ok) phone += s.paid; }
          if (d % 7 === 6) await W.post("/stocks/move", { ...H, t: tick, m: "hide" });
        }
        W.now += DAY;
        if (d % 7 === 0 && listed) { W.S.settle(tick); const c = await W.post("/stocks/collect", { ...H }); phone += c.coins || 0; if (alt) { const ca = await W.post("/stocks/collect", { ...alt }); altCash += ca.coins || 0; } }
        if (listed && !caught && W.q("SELECT 1 FROM stock_case").length) caught = true;
      }
      // the year's end: collect, value what she still holds at the bid, debts count against her
      let stake = 0;
      if (listed) {
        W.S.settle(tick);
        const mine = await W.due(H); phone += (await W.post("/stocks/collect", { ...H })).coins || 0;
        if (mine.listing && mine.listing.state !== "delisted") stake = Math.floor(mine.listing.own * SR.bidOf(mine.listing.price));
        const owe = mine.owe || 0;
        cash -= owe;
        for (const h of holders) {
          const m = await W.due(h.X); h.got = (await W.post("/stocks/collect", { ...h.X })).coins || 0;
          const row = (m.rows || []).find(r => r.t === tick);
          if (row && row.n > 0) { const s = await W.post("/stocks/order", { ...h.X, t: tick, side: "sell", n: row.n }); if (s.ok) h.got += s.paid; else h.got += Math.floor(row.n * SR.bidOf((mine.listing || {}).price || 0)); }
        }
        if (alt) { altCash += (await W.post("/stocks/collect", { ...alt })).coins || 0; const m = await W.due(alt), row = (m.rows || []).find(r => r.t === tick); if (row && row.n > 0) { const s = await W.post("/stocks/order", { ...alt, t: tick, side: "sell", n: row.n }); if (s.ok) altCash += s.paid; } }
      }
      return { cash: Math.round(cash + phone - fees), stake, wealth: Math.round(cash + phone - fees + stake), caught, holders, altCash, listed };
    }
    const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
    const se = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / Math.max(1, a.length - 1) / Math.max(1, a.length)); };
    const f0 = x => Math.round(x);
    const runs = async (type, strat, o = {}) => { const out = []; for (let k = 0; k < N; k++) { seed = 1000 + k * 31; out.push(await owner(k + (o.off || 0), type, strat, o)); } return out; };

    // ── honest owners vs not listing (the same shops: the same seeds) ──
    const lines = [];
    for (const type of ["good", "avg", "bad"]) {
      const none = await runs(type, "none"), hon = await runs(type, "honest");
      const dCash = hon.map((r, i) => r.cash - none[i].cash), dWealth = hon.map((r, i) => r.wealth - none[i].cash);
      lines.push(`${type}: not listing ${f0(mean(none.map(r => r.cash)))} · listed honestly: cash ${f0(mean(hon.map(r => r.cash)))} (${f0(mean(dCash))} vs not listing) + stake ${f0(mean(hon.map(r => r.stake)))} = ${f0(mean(dWealth))} ahead`);
      if (type === "good") t.check(`an honest owner of a GOOD shop does well: cash + her stake ahead of not listing by ${f0(mean(dWealth))} a year (± ${f0(se(dWealth))})`, mean(dWealth) > 0);
      const hold = hon.flatMap(r => r.holders.map(h => h.got - h.paid)), holdPct = hon.flatMap(r => r.holders.map(h => (h.got - h.paid) / Math.max(1, h.paid)));
      lines.push(`   …its patient holders, a year: ${(100 * mean(holdPct)).toFixed(1)} % on what they paid (median ${(100 * holdPct.slice().sort((a, b) => a - b)[holdPct.length >> 1]).toFixed(1)} %)`);
      lines.push(`   …its real holders, a year: ${f0(mean(hold))} each on average (best ${Math.max(...hold)}, worst ${Math.min(...hold)})`);
      if (type === "good") t.check(`…and a holder of a good shop can come out ahead (a market, not a slot machine: mean ${f0(mean(hold))}, best ${Math.max(...hold)})`, Math.max(...hold) > 0);
    }
    // ── walking away with the money is never ahead (the same shop, closed at the same week, unlisted) ──
    async function walkPair(k, w, hype) {
      seed = 9000 + k * 13;
      const W1 = await owner(k, "avg", "walk", { walk: w, hype });
      seed = 9000 + k * 13;
      const W0 = await ownerClosed(k, "avg", w);
      return W1.cash - W0;
    }
    async function ownerClosed(k, type, w) {          // the same shop, not listed, closed at the same week
      const W = await world(k), H = W.acct("her"), ref = "lakewood:" + k + ":1";
      const cust = Array.from({ length: 5 }, (_, i) => W.acct("c" + i));
      W.SHOPS.set(ref, { owner: H.pid, thumbs: 0, seized: 0, since: W.now, name: "" });
      const ty = TYPES[type]; let lvl = ty.base, cash = 0;
      let ar = 0; const margin = () => { lvl *= Math.exp(ty.g); ar = 0.9 * ar + 0.05 * gauss(); return Math.max(0, lvl * Math.exp(ar) * (0.8 + 0.4 * rnd())); };
      for (let d = 0; d < 30; d++) { cash += dayOfSales(W, ref, H, cust, margin()); W.now += DAY; }
      for (let d = 0; d < w * 7; d++) { cash += dayOfSales(W, ref, H, cust, margin()); W.now += DAY; }
      return cash;
    }
    for (const hype of [false, true]) for (const w of [2, 6, 12]) {
      const g = []; for (let k = 0; k < N; k++) g.push(await walkPair(k, w, hype));
      lines.push(`walk away at week ${w}${hype ? " (hyped)" : ""}: ${f0(mean(g))} vs closing the same shop unlisted (best ${Math.max(...g)})`);
      t.check(`taking the money and walking away at week ${w}${hype ? " after a hyped roadshow" : ""} is never ahead (mean ${f0(mean(g))}, best ${Math.max(...g)})`, Math.max(...g) <= 0);
    }
    // ── frauds vs honesty on the same shops ──
    {
      const hon = await runs("avg", "honest"), fr = await runs("avg", "fraud");
      const d = fr.map((r, i) => r.wealth - hon[i].wealth), caught = fr.filter(r => r.caught).length;
      lines.push(`fraud (cooked ×1.6 + the nephew + a rumour + pumps + hiding + dumping): ${f0(mean(d))} vs honest (± ${f0(se(d))}); caught ${caught}/${fr.length} within the year`);
      t.check(`a fraud loses on average against honesty once the Commission's odds are counted (${f0(mean(d))})`, mean(d) < 0);
      const short = fr.filter(r => r.caught).flatMap(r => r.holders.filter(h => h.got < h.paid));
      t.check(`after every caught fraud NO real holder is short (${short.length} short of ${fr.filter(r => r.caught).length * 3})`, short.length === 0, JSON.stringify(short.slice(0, 2).map(h => [h.paid, h.got])));
    }
    {
      const hs = [], ps = [];
      for (let k = 0; k < N; k++) { seed = 3000 + k * 7; const a = await owner(k, "avg", "honestsell"); seed = 3000 + k * 7; const b = await owner(k, "avg", "pumpdump"); hs.push(a); ps.push(b); }
      const d = ps.map((r, i) => r.wealth - hs[i].wealth), c = ps.filter(r => r.caught).length;
      lines.push(`one rumour then selling 200 of hers into it: ${f0(mean(d))} vs selling the same honestly (± ${f0(se(d))}); caught ${c}/${ps.length} — a gamble: best ${Math.max(...d)}, worst ${Math.min(...d)}`);
      t.check(`a pump-and-dump is a gamble that loses on average (${f0(mean(d))}; caught ${c}/${ps.length})`, mean(d) < 0 && c < ps.length);
      const short = ps.filter(r => r.caught).flatMap(r => r.holders.filter(h => h.got < h.paid));
      t.check(`…and its caught cases leave no real holder short (${short.length})`, short.length === 0);
    }
    // ── what she can TAKE OUT in coins (the coordinator's lines): the same shop never listed vs listed + cashed out ──
    {
      for (const type of ["good", "avg"]) {
        const none = [], all = [], slow = [];
        for (let k = 0; k < N; k++) { seed = 7000 + k * 11; none.push(await owner(k, type, "none")); seed = 7000 + k * 11; all.push(await owner(k, type, "sellall")); seed = 7000 + k * 11; slow.push(await owner(k, type, "sellslow")); }
        const sales = none.map(r => r.cash), pc = (a) => a.map((r, i) => (r.cash - none[i].cash) / Math.max(1, sales[i]));
        lines.push(`${type} shop, coins she can spend after a year vs never listing (${f0(mean(sales))}): sells her whole stake at the lock-up's end ${f0(mean(all.map((r, i) => r.cash - none[i].cash)))} (${(100 * mean(pc(all))).toFixed(1)} % of the shop's year) + stake left ${f0(mean(all.map(r => r.stake)))} · sells 50 every 4 weeks ${f0(mean(slow.map((r, i) => r.cash - none[i].cash)))} (${(100 * mean(pc(slow))).toFixed(1)} %) + stake left ${f0(mean(slow.map(r => r.stake)))}`);
        t.check(`${type}: the coins a listing adds stay in proportion to the shop's real year (≤ 40 %: ${(100 * mean(pc(all))).toFixed(1)} % / ${(100 * mean(pc(slow))).toFixed(1)} %)`, mean(pc(all)) <= 0.4 && mean(pc(slow)) <= 0.4);
      }
      // the repeat loop: list → lock-up → sell her whole stake → close the shop → a new shop, four weeks of books → list again…
      const g = [];
      for (let k = 0; k < N; k++) { seed = 8000 + k * 5; const a = await loop(k); seed = 8000 + k * 5; const b = await ownerClosed(k, "avg", 52); g.push(a - b); }
      lines.push(`the repeat loop (list, cash out, close, open a new shop, list again — through Mr. Pinsky after the ban), a year: ${f0(mean(g))} vs running one shop unlisted (best ${Math.max(...g)})`);
      t.check(`the repeat loop loses (mean ${f0(mean(g))}, best ${Math.max(...g)})`, Math.max(...g) < 0);
    }
    async function loop(k) {
      const W = await world(k), H = W.acct("her");
      const cust = Array.from({ length: 5 }, (_, i) => W.acct("c" + i));
      const ty = TYPES.avg; let lvl = ty.base, ar = 0, cash = 0, phone = 0, fees = 0, day = 0, cyc = 0;
      const margin = () => { lvl *= Math.exp(ty.g); ar = 0.9 * ar + 0.05 * gauss(); return Math.max(0, lvl * Math.exp(ar) * (0.8 + 0.4 * rnd())); };
      const run = async (ref, n) => { for (let d = 0; d < n; d++) { cash += dayOfSales(W, ref, H, cust, margin()); W.now += DAY; day++; if (day % 7 === 0) { const c = await W.post("/stocks/collect", { ...H }); phone += c.coins || 0; } } };
      while (day < 30 + 7 * 52 - 60) {
        const ref = "midwood:" + k + ":" + (++cyc), tick = ["KUGELZ", "LOKSHN", "POTATA", "KUGLER"][cyc % 4];
        W.SHOPS.set(ref, { owner: H.pid, thumbs: 0, seized: 0, since: W.now, name: "" });
        await run(ref, 30);
        const banned = ((await W.due(H)).ban || 0) > 0;
        fees += FEES + (banned ? IPO.fees.consultant : 0);
        const L = await W.post("/stocks/list", { ...H, t: tick, ref, f: 0.45, pitches: ["hype", "hype", "hype"], consultant: banned });
        if (!L.ok) break;
        phone += (await W.post("/stocks/collect", { ...H })).coins || 0;
        await run(ref, 29);
        for (let left = L.own; left > 0; left -= 100) { const s = await W.post("/stocks/order", { ...H, t: tick, side: "sell", n: Math.min(100, left) }); if (s.ok) phone += s.paid; }
        W.SHOPS.delete(ref); W.S.settle(tick);
      }
      const end = 30 + 7 * 52 - day; if (end > 0) { const ref = "midwood:" + k + ":end"; W.SHOPS.set(ref, { owner: H.pid, thumbs: 0, seized: 0, since: W.now, name: "" }); await run(ref, end); }
      phone += (await W.post("/stocks/collect", { ...H })).coins || 0;
      const owe = (await W.due(H)).owe || 0;
      return Math.round(cash + phone - fees - owe);
    }
    // ── the reviewer's attack: an owner STACKS moves (400 price cuts, then rumours) while her friend trades the swings ──
    {
      const g = [], caughtN = [];
      for (let k = 0; k < N; k++) {
        seed = 9500 + k * 3; const alone = await owner(k, "avg", "honest");
        seed = 9500 + k * 3; const W = await world(k + 500), H = W.acct("her"), F = W.acct("friend"), ref = "lakewood:" + k + ":9";
        const cust = Array.from({ length: 5 }, (_, i) => W.acct("c" + i));
        W.SHOPS.set(ref, { owner: H.pid, thumbs: 0, seized: 0, since: W.now, name: "" });
        let cash = 0, fc = 0, phone = 0; const ty = TYPES.avg; let lvl = ty.base, ar = 0;
        const margin = () => { ar = 0.9 * ar + 0.05 * gauss(); return Math.max(0, lvl * Math.exp(ar) * (0.8 + 0.4 * rnd())); };
        for (let d = 0; d < 30; d++) { cash += dayOfSales(W, ref, H, cust, margin()); W.now += DAY; }
        const L = await W.post("/stocks/list", { ...H, t: "KUGELZ", ref, f: 0.3, pitches: ["honest", "honest", "honest"] });
        cash -= FEES; phone += (await W.post("/stocks/collect", { ...H })).coins || 0;
        let caught = false;
        for (let d = 0; d < 365 && L.ok; d++) {
          cash += dayOfSales(W, ref, H, cust, margin());
          if (d % 30 === 3 && !caught) {                             // the swing: cuts → the friend buys low → rumours → he sells
            for (let i = 0; i < 400 && !caught; i++) { const r = await W.post("/stocks/move", { ...H, t: "KUGELZ", m: "cut" }); caught = !!r.case || !r.ok && r.why !== "shelf"; }
            const b = await W.post("/stocks/order", { ...F, t: "KUGELZ", side: "buy", n: 100 }); if (b.ok) fc -= b.paid;
            for (let i = 0; i < 50 && !caught; i++) { const r = await W.post("/stocks/move", { ...H, t: "KUGELZ", m: "pump" }); caught = !!r.case || !r.ok; W.now += 60000; }
            const z = await W.post("/stocks/order", { ...F, t: "KUGELZ", side: "sell", n: 100 }); if (z.ok) fc += z.paid;
          }
          W.now += DAY;
          if (d % 7 === 0) { W.S.settle("KUGELZ"); phone += (await W.post("/stocks/collect", { ...H })).coins || 0; fc += (await W.post("/stocks/collect", { ...F })).coins || 0; }
          if (!caught && W.q("SELECT 1 FROM stock_case").length) caught = true;
        }
        const m = await W.due(H), mf = await W.due(F), row = (mf.rows || []).find(r => r.t === "KUGELZ");
        if (row && row.n > 0) { const z = await W.post("/stocks/order", { ...F, t: "KUGELZ", side: "sell", n: row.n }); if (z.ok) fc += z.paid; }
        phone += (await W.post("/stocks/collect", { ...H })).coins || 0; fc += (await W.post("/stocks/collect", { ...F })).coins || 0;
        const stake = m.listing && m.listing.state !== "delisted" ? Math.floor(m.listing.own * SR.bidOf(m.listing.price)) : 0;
        g.push(Math.round(cash + phone + stake - (m.owe || 0) + fc) - alone.wealth); caughtN.push(caught);
      }
      lines.push(`stacked moves (400 cuts, a friend buys, 50 rumours, he sells — monthly): the pair ends ${f0(mean(g))} vs her honest alone (best ${Math.max(...g)}); caught ${caughtN.filter(Boolean).length}/${N}`);
      t.check(`stacked moves + a friend trading the swings mint nothing (mean ${f0(mean(g))}, best ${Math.max(...g)})`, Math.max(...g) < 0);
    }
    // ── the alt loop ──
    {
      const alone = await runs("avg", "honest"), ring = await runs("avg", "alt");
      const d = ring.map((r, i) => (r.wealth + r.altCash) - alone[i].wealth);
      lines.push(`an alt loop (her alt buys her goods every day + wash-trades weekly): the ring ends ${f0(mean(d))} vs her alone (best ${Math.max(...d)})`);
      t.check(`an alt loop mints nothing: the ring always ends below the owner alone (mean ${f0(mean(d))}, best ${Math.max(...d)})`, Math.max(...d) < 0);
    }
    for (const l of lines) t.log ? t.log(l) : console.log("   " + l);
  },
};
