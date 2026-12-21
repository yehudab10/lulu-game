// 📈 THE STOCK MARKET's RULES, pure (features/stocks/rules.js — ci/stocks, roadmap 74 C), run in Node.
//   • the tape: the same instant → the same price (two imports agree, no Math.random), it moves, a year swings ~25 %,
//     history is cheap; her events: a drop is permanent, a declared rise fades, everything squashed into ±CAP.total
//   • fees: buy at the ask, sell at the bid, a commission, rounded for the house; move() caps
//   • THE SIM (golden rule 5's market exception): players over a YEAR each (each on its own stretch of the 80-year tape, so
//     their luck is independent) — random, momentum, dip buyer, buy-and-hold, "trade every public event", "trade ahead of
//     my own deeds" — every one nets ≤ 0 on average after fees (mean + 2 standard errors < a few coins); the best single
//     player's year is bounded by the limits; only the INSIDER (buys right before a move she alone knows) is positive —
//     its size is printed for ci/finance to set the risk against.
module.exports = {
  name: "stocksrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "stocks");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    const DAY = 86400000, T0 = Date.UTC(2026, 11, 21, 15), row = D.LIST[4];

    // ── the tape ──
    const R2 = await import(url.pathToFileURL(path.join(base, "rules.js")).href + "?again");
    t.check("the same instant, the same price (two imports of the module agree)", R.priceAt(row, T0, []) === R2.priceAt(row, T0, []), `${R.priceAt(row, T0, [])}`);
    const src = require("fs").readFileSync(path.join(base, "rules.js"), "utf8");
    t.check("no Math.random in the market's maths", !/Math\.random/.test(src.replace(/\/\/.*$/gm, "")));
    let moves = 0; for (let k = 1; k < 200; k++) if (R.priceAt(row, T0 + k * D.TAPE.TICK, []) !== R.priceAt(row, T0 + (k - 1) * D.TAPE.TICK, [])) moves++;
    t.check(`the price moves tick to tick (${moves}/199)`, moves > 150);
    const rets = []; for (let y = 0; y < 300; y++) { const a = D.TAPE.EPOCH + y * 0.25 * 365 * DAY; rets.push(Math.log(R.priceAt(row, a + 365 * DAY, []) / R.priceAt(row, a, []))); }
    const sd = Math.sqrt(rets.reduce((s, x) => s + x * x, 0) / rets.length);
    t.check(`a year's swing is sensible (sd of a year's log change ${(sd * 100).toFixed(0)} %)`, sd > 0.15 && sd < 0.6);
    const t1 = Date.now(); for (let i = 0; i < 5000; i++) R.priceAt(row, T0 - i * D.TAPE.TICK, []); const ms = Date.now() - t1;
    t.check(`5,000 prices in ${ms} ms (nothing stored, any instant)`, ms < 1500);

    const K = row.key, bow = D.TAPE.EPOCH + 5000 * K.every + K.at;
    t.check(`🎤 Kumquat jumps at a keynote's bow (${R.priceAt(row, bow - 1000, [])} → ${R.priceAt(row, bow + 1000, [])}), not between`, R.keyLog(row, bow - 1000) !== R.keyLog(row, bow + 1000) && R.keyLog(row, bow + 1000) === R.keyLog(row, bow + K.every - 2000));
    // a keynote trader: buys Kumquat just before every bow, sells just after — a fair coin, minus the fees
    { let net = 0; for (let i = 0; i < 4000; i++) { const T = D.TAPE.EPOCH + (100 + i * 7) * K.every + K.at; const b = R.buyCost(R.priceAt(row, T - 60000, []), 4), s2 = R.sellGot(R.priceAt(row, T + 60000, []), 4); net += s2.paid - b.paid; }
      t.check(`🎤 betting on keynotes loses: ${(net / 4000).toFixed(2)} coins a try`, net < 0); }
    // ── her events ──
    const drop = [{ at: T0, pct: -0.06 }], pump = [{ at: T0, pct: 0.06, fade: 5 }];
    const base0 = R.priceAt(row, T0 + 20 * DAY, []);
    t.check("a drop is in the price at once and stays (no 'it always comes back')", Math.abs(R.priceAt(row, T0 + 20 * DAY, drop) / base0 - 0.94) < 0.01 && R.priceAt(row, T0 - 1, drop) === R.priceAt(row, T0 - 1, []));
    t.check("a declared rise (a pump) fades away", Math.abs(R.priceAt(row, T0 + 1, pump) / R.priceAt(row, T0 + 1, []) - 1.06) < 0.01 && R.priceAt(row, T0 + 6 * DAY, pump) === R.priceAt(row, T0 + 6 * DAY, []));
    const many = Array.from({ length: 30 }, (_, i) => ({ at: T0, pct: -0.08 }));
    t.check(`a pile of events is squashed into ±${D.CAP.total * 100} % (30 × −8 % → ${((Math.exp(R.eventLog(many, T0 + 1)) - 1) * 100).toFixed(0)} %)`, R.eventLog(many, T0 + 1) >= -D.CAP.total - 1e-9);
    t.check("move caps: one jump, a day, her own deed", R.clampMove(0.5) === D.CAP.move && R.clampMove(0.05, D.CAP.day - 0.01) <= 0.0100001 && R.clampMove(0.05, 0, true) === D.CAP.self && R.clampMove(-0.05, 0, true) === -0.05);
    const bc = R.buyCost(25, 4), sg = R.sellGot(25, 4);
    t.check(`fees: 4 × 25 costs ${bc.paid} (fee ${bc.fee}), sells for ${sg.paid} — a round trip loses ${bc.paid - sg.paid}`, bc.paid > 100 && sg.paid < 100 && bc.fee >= 1);
    t.check("hours: Sunday–Friday 9–17, shut at night, Saturday, Shabbos / Yom Tov", R.hoursAt(new Date(2026, 11, 21, 10)).open && !R.hoursAt(new Date(2026, 11, 21, 20)).open && !R.hoursAt(new Date(2026, 11, 26, 11)).open && R.hoursAt(new Date(2026, 11, 20, 11)).open && !R.hoursAt(new Date(2026, 11, 22, 11), "yomtov").open);

    // ── THE SIM ──
    const L = D.LIMITS, YEARS = 79 * 365 * DAY, TR = D.LIST;
    const rnd = s => R.h01("sim:" + s);
    function player(kind, id, players) {
        const start = D.TAPE.EPOCH + Math.floor(rnd(kind + id) * (YEARS - 370 * DAY) / DAY) * DAY + 15 * 3600e3;
        const H = {}, ev = {}; let net = 0, n = 0, buysDay = 0;
        const px = (tk, T) => R.priceAt(R.rowOf(tk), T, ev[tk] || []);
        const cost = () => Object.values(H).reduce((a, h) => a + h.cost, 0);
        const buy = (tk, k, T) => { if (k < 1) return; const c = R.buyCost(px(tk, T), k), h = H[tk] || { n: 0, cost: 0 }; if (h.cost + c.paid > L.perTicker || cost() + c.paid > L.total || buysDay + c.paid > L.buysDay) return; H[tk] = { n: h.n + k, cost: h.cost + c.paid }; net -= c.paid; buysDay += c.paid; n++; };
        const sell = (tk, k, T) => { const h = H[tk]; if (!h || !h.n) return; k = Math.min(k, h.n); const g = R.sellGot(px(tk, T), k); h.cost -= Math.round(h.cost * k / h.n); h.n -= k; if (!h.n) delete H[tk]; net += g.paid; n++; };
        const sz = (tk, T, coins) => Math.max(1, Math.floor(coins / px(tk, T)));
        let last = {};
        for (let d = 0; d < 365; d++) {
            const T = start + d * DAY; buysDay = 0;
            const tk = TR[Math.floor(rnd(`${kind}${id}:${d}:t`) * TR.length)].t, u = rnd(`${kind}${id}:${d}:u`);
            if (kind === "random") { if (u < 0.5) buy(tk, 1 + Math.floor(u * 10), T); else sell(tk, 1 + Math.floor(u * 10), T); }
            else if (kind === "momentum") { for (const r of TR.slice(0, 4)) { const p = px(r.t, T), q = px(r.t, T - DAY); if (p > q * 1.01) buy(r.t, sz(r.t, T, 100), T); else if (p < q * 0.99) sell(r.t, 999, T); } }
            else if (kind === "dip") { for (const r of TR.slice(4)) { let m = 0; for (let k = 1; k <= 5; k++) m += px(r.t, T - k * DAY) / 5; const p = px(r.t, T); if (p < m * 0.97) buy(r.t, sz(r.t, T, 150), T); else if (p > m * 1.02) sell(r.t, 999, T); } }
            else if (kind === "hold") { if (d === 0) for (const r of TR.slice(0, 3)) buy(r.t, sz(r.t, T, 380), T); }
            else if (kind === "event" || kind === "self" || kind === "insider") {
                // a public / her / an inside event every ~6 days on a random ticker (the sizes the hooks use)
                if (u < 0.17) {
                    const up = rnd(`${kind}${id}:${d}:s`) < 0.5, pct = kind === "self" ? D.CAP.self : kind === "insider" ? (up ? 0.06 : -0.06) : (up ? 0.03 : -0.06);
                    if (kind === "self" || kind === "insider" && up) buy(tk, sz(tk, T, 380), T - 600000);        // (before: she knew)
                    (ev[tk] = ev[tk] || []).push({ at: T, pct: R.clampMove(pct, 0, kind === "self") });
                    if (kind === "event" && up) buy(tk, sz(tk, T, 380), T + 1);                                 // (after: it's in the price)
                    last[tk] = d;
                }
                for (const [k2, d0] of Object.entries(last)) if (d - d0 >= 2) { sell(k2, 999, T); delete last[k2]; }
            }
        }
        for (const tk of Object.keys(H)) sell(tk, 999, start + 365 * DAY);
        return { net, n };
    }
    const out = {};
    for (const [kind, N] of [["random", 1500], ["momentum", 600], ["dip", 600], ["hold", 1500], ["event", 1500], ["self", 1500], ["insider", 1500]]) {
        const xs = []; let trades = 0; for (let i = 0; i < N; i++) { const r = player(kind, i); xs.push(r.net); trades += r.n; }
        const mean = xs.reduce((a, b) => a + b, 0) / N, sdv = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / N), se = sdv / Math.sqrt(N);
        out[kind] = { mean, se, best: Math.max(...xs), worst: Math.min(...xs), trades: trades / N };
    }
    for (const kind of ["random", "momentum", "dip", "hold", "event", "self"]) {
        const o = out[kind];
        t.check(`🪙 ${kind}: ${o.mean.toFixed(1)} coins a year on average (± ${o.se.toFixed(1)}), ${o.trades.toFixed(0)} trades, best ${o.best.toFixed(0)}, worst ${o.worst.toFixed(0)} — public knowledge loses to the fees`, o.mean + 2 * o.se < 3, JSON.stringify(o));
    }
    const all = ["random", "momentum", "dip", "hold", "event", "self"].map(k => out[k]);
    t.check(`no strategy's best year is a faucet (best of all: ${Math.max(...all.map(o => o.best)).toFixed(0)} coins vs ${D.LIMITS.total} the limit lets her hold)`, Math.max(...all.map(o => o.best)) < 3 * D.LIMITS.total);
    t.check(`🕵️ the insider (buys before a move only she knows) is the only edge: ${out.insider.mean.toFixed(0)} coins a year on average — ci/finance prices the risk against this`, out.insider.mean > 0, JSON.stringify(out.insider));
  },
};
