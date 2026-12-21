// 📈 THE STOCK MARKET's RULES, pure (features/stocks/rules.js — ci/stocks, roadmap 74 C), run in Node.
//   • the tape: the same instant → the same price (two imports agree, no Math.random), it moves, a year swings ~25 %,
//     history is cheap; her events: a drop is permanent, a declared rise fades, everything squashed into ±CAP.total
//   • fees: buy at the ask, sell at the bid, a commission, rounded for the house; move() caps
//   • depth: a bigger order fills worse, a thin company fills worse, her pressure fades (no hard limits — golden rule 14)
//   • THE SIM: a NATURAL market (the owner, 2026-12-21) — see the block below for what it asserts (each on its own stretch of the 80-year tape, so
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
    t.check(`a year's swing is sensible (sd of a year's log change ${(sd * 100).toFixed(0)} %, booms + crashes included)`, sd > 0.15 && sd < 0.85);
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

    // ── depth (no hard limits: golden rule 14) ──
    const f1 = R.fill("KUMQAT", 100, "buy", 1), f2 = R.fill("KUMQAT", 100, "buy", 50), f3 = R.fill("KUMQAT", 100, "buy", 200, 6000);
    t.check(`a bigger order fills worse: 1 share ${f1.avg}, 100 shares avg ${f2.avg}, 200 more past the float ${f3.avg} (deep ${f3.deep})`, f1.avg < f2.avg && f2.avg < f3.avg && f3.deep && !f2.deep);
    const thin = R.fill("TRAILZ", 10, "buy", 100), fat = R.fill("SHTARK", 10, "buy", 100);
    t.check(`a small company is thin: 1,000 coins of Mazel Trails fill at ${thin.avg}, of Shtark at ${fat.avg}`, thin.avg > fat.avg);
    t.check("her pressure fades (half an hour → ~71 %, a day → ~0)", Math.abs(R.pressure({ x: 1000, at: 0 }, 1800000) - 707) < 5 && R.pressure({ x: 1000, at: 0 }, DAY) < 1);
    t.check("a wild day widens the spread", R.spreadOf(0.15) > 2 * R.spreadOf(0));

    // ── THE SIM: a NATURAL market (the owner: "Don't make the stock market too rigged against players"). Coins are at real
    //    risk both ways: holding sound companies is modestly up on average with losing years; a careless over-trader loses;
    //    a player who reads the world does better than random. Golden rule 5 by economics: no riskless profit (every
    //    strategy that wins on average has a real chance of a losing year), returns only as a RATE on capital over time,
    //    depth bounds a whale, no loop (practice ↔ real, the keynote coin flip, a dividend bought for a day).
    const YEARS = 78 * 365 * DAY, TR = D.LIST, SOUND = TR.filter(r => r.books === "sound").map(r => r.t), SHAKY = TR.filter(r => r.books === "shaky").map(r => r.t);
    const rnd = s => R.h01("sim:" + s);
    function player(kind, id, size) {
        const start = D.TAPE.EPOCH + Math.floor(rnd(kind + size + id) * (YEARS - 370 * DAY) / DAY) * DAY + 15 * 3600e3;
        const H = {}, ev = {}, P = {}; let net = 0, n = 0, capital = 0, out = 0;
        const st = (tk, T) => R.stateAt(R.rowOf(tk), T, ev[tk] || []);
        const settle = (tk, T) => { const h = H[tk]; if (!h) return; for (const d of R.divsBetween(R.rowOf(tk), h.divAt, T, ev[tk] || [])) net += d.per * h.n; h.divAt = T; };
        const trade = (tk, side, k, T) => {
            if (k < 1) return 0;
            const s0 = st(tk, T);
            if (side === "sell") { const h = H[tk]; if (!h || !h.n) return 0; settle(tk, T); if (s0.dead || h.era !== s0.era) { delete H[tk]; return 0; } k = Math.min(k, h.n); }
            else if (s0.dead) return 0;
            const key = tk + side, f = R.fill(tk, s0.price, side, k, R.pressure(P[key], T));
            P[key] = { x: f.x, at: T }; n++;
            if (side === "buy") { const h = H[tk]; if (h && h.era !== s0.era) delete H[tk]; if (H[tk]) settle(tk, T); H[tk] = { n: (H[tk] ? H[tk].n : 0) + k, era: s0.era, divAt: T }; net -= f.paid; out += f.paid; capital = Math.max(capital, out); }
            else { H[tk].n -= k; if (!H[tk].n) delete H[tk]; net += f.paid; out -= f.paid; }
            return f.paid;
        };
        const sz = (tk, T, coins) => { const p = st(tk, T).price; return p > 0 ? Math.max(1, Math.floor(coins / p)) : 0; };
        const buyC = (tk, T, coins) => trade(tk, "buy", sz(tk, T, coins), T);
        const sellAll = (tk, T) => trade(tk, "sell", 1e9, T);
        const last = {};
        for (let d = 0; d < 365; d++) {
            const T = start + d * DAY;
            const tk = TR[Math.floor(rnd(`${kind}${size}${id}:${d}:t`) * TR.length)].t, u = rnd(`${kind}${size}${id}:${d}:u`);
            // the world's public news: a seeded story every ~6 days on a random company, as likely good as bad (±4 %)
            const news = rnd(`news${size}${id}:${d}`) < 0.17 ? { tk: TR[Math.floor(rnd(`nt${size}${id}:${d}`) * TR.length)].t, up: rnd(`nu${size}${id}:${d}`) < 0.5 } : null;
            if (news) (ev[news.tk] = ev[news.tk] || []).push({ at: T, pct: news.up ? 0.04 : -0.04 });
            if (kind === "overtrader") { if (u < 0.5) buyC(tk, T, size * (0.5 + u)); else trade(tk, "sell", sz(tk, T, size), T); }
            else if (kind === "momentum") { for (const r of TR.slice(0, 4)) { const p = st(r.t, T).price, q = st(r.t, T - DAY).price; if (p > q * 1.01) buyC(r.t, T, size / 4); else if (p < q * 0.99) sellAll(r.t, T); } }
            else if (kind.startsWith("hold:")) { if (d === 0) buyC(kind.slice(5), T, size); }
            else if (kind === "sound") { if (d === 0) for (const t2 of SOUND) buyC(t2, T, size / SOUND.length); }
            else if (kind === "shaky") { if (d === 0) for (const t2 of SHAKY) buyC(t2, T, size / SHAKY.length); }
            else if (kind === "diversified") { if (d === 0) for (const r of TR) buyC(r.t, T, size / TR.length); }
            else if (kind === "reader") {          // holds the sound + growth companies; sells one on bad news at once, back a week later; adds on good news
                if (d === 0) for (const r of TR.filter(r => r.books === "sound" || r.books === "growth")) buyC(r.t, T, size / 5);
                if (news && !news.up && H[news.tk]) { sellAll(news.tk, T + 60000); last[news.tk] = d; }
                if (news && news.up && !H[news.tk] && !last[news.tk]) buyC(news.tk, T + 60000, size / 5);
                for (const [k2, d0] of Object.entries(last)) if (d - d0 >= 7) { if (["sound", "growth"].includes(TR.find(r => r.t === k2).books)) buyC(k2, T, size / 5); delete last[k2]; }
            }
            else if (kind === "whale") { if (d === 0) for (const t2 of SOUND) buyC(t2, T, size / SOUND.length); }
            else if (kind === "flip") { buyC(tk, T, size); sellAll(tk, T + 60000); }
            else if (kind === "divgrab") { const x = R.exDates(T, T + DAY)[0]; if (x) { const t2 = SOUND[d % SOUND.length]; buyC(t2, x - 60000, size); sellAll(t2, x + 60000); } }
            else if (kind === "insider") { if (u < 0.17) { buyC(tk, T - 600000, size); (ev[tk] = ev[tk] || []).push({ at: T, pct: 0.06 }); last[tk] = d; } for (const [k2, d0] of Object.entries(last)) if (d - d0 >= 2) { sellAll(k2, start + d * DAY); delete last[k2]; } }
        }
        for (const tk of Object.keys(H)) sellAll(tk, start + 365 * DAY);
        return { net, n, capital };
    }
    const stat = (kind, size, N) => { const xs = [], rates = []; let trades = 0; for (let i = 0; i < N; i++) { const r = player(kind, i, size); xs.push(r.net); trades += r.n; if (r.capital > 0) rates.push(r.net / r.capital); }
        const mean = xs.reduce((a, b) => a + b, 0) / N, sdv = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / N);
        return { mean, se: sdv / Math.sqrt(N), loss: xs.filter(x => x < 0).length / N, rate: rates.reduce((a, b) => a + b, 0) / Math.max(1, rates.length), trades: trades / N }; };
    const rows = {}, line = (k, o) => `${k}: ${o.mean >= 0 ? "+" : ""}${Math.round(o.mean)} coins (${o.rate >= 0 ? "+" : ""}${(o.rate * 100).toFixed(1)} % a year), a losing year ${Math.round(o.loss * 100)} %`;
    for (const [k, sz, N] of [["overtrader", 400, 400], ["momentum", 400, 200], ["diversified", 1000, 600], ["sound", 1000, 600], ["shaky", 1000, 600], ["reader", 1000, 400], ["flip", 400, 200], ["divgrab", 1000, 300], ["insider", 400, 300]]) rows[k] = stat(k, sz, N);
    const byCo = TR.map(r => ({ t: r.t, books: r.books, o: stat("hold:" + r.t, 1000, 300) }));
    t.check(`📊 holding one company a year, by its books: ${byCo.map(x => `${x.t} (${x.books}) ${(x.o.rate * 100).toFixed(0)} %, ${Math.round(x.o.loss * 100)} % losing`).join(" · ")}`, true);
    const soundM = byCo.filter(x => x.books === "sound").reduce((a, x) => a + x.o.rate, 0) / SOUND.length, shakyM = byCo.filter(x => x.books === "shaky").reduce((a, x) => a + x.o.rate, 0) / SHAKY.length;
    t.check(`📈 sound companies beat shaky ones (${(soundM * 100).toFixed(1)} % vs ${(shakyM * 100).toFixed(1)} % a year)`, soundM > shakyM + 0.03);
    t.check(`📈 ${line("a basket of sound companies", rows.sound)} — modestly up, with real losing years`, rows.sound.rate > 0.02 && rows.sound.rate < 0.12 && rows.sound.loss > 0.1 && rows.sound.loss < 0.45);
    t.check(`📈 ${line("diversified + patient (all 9, a year)", rows.diversified)} — ahead more often than not`, rows.diversified.loss < 0.5 && rows.diversified.rate > 0);
    t.check(`💸 ${line("the careless over-trader (every day)", rows.overtrader)} — fees + spread + slippage win`, rows.overtrader.mean + 2 * rows.overtrader.se < 0);
    t.check(`💸 ${line("momentum (chasing yesterday)", rows.momentum)}`, rows.momentum.rate < rows.sound.rate);
    t.check(`🧠 ${line("the reader (sound companies, sells on bad news, adds on good)", rows.reader)} — clearly better than random`, rows.reader.rate > rows.overtrader.rate + 0.05 && rows.reader.rate > rows.diversified.rate);
    t.check(`📉 ${line("shaky companies", rows.shaky)} — busts and crashes`, rows.shaky.rate < rows.sound.rate);
    t.check(`🔁 ${line("pump-and-dump her own order", rows.flip)} — no per-press step`, rows.flip.mean < 0);
    t.check(`🔁 ${line("buying for the dividend, selling the next minute", rows.divgrab)} — the price drops by it`, rows.divgrab.mean < 0);
    t.check(`🕵️ ${line("the insider (before a 6 % move only she knows)", rows.insider)} — the edge ci/finance prices as a crime`, rows.insider.mean > 0);
    const winners = Object.entries(rows).filter(([k, o]) => o.mean > 0 && k !== "insider").concat(byCo.filter(x => x.o.mean > 0).map(x => ["hold:" + x.t, x.o]));
    t.check(`⚖️ no riskless profit: every strategy that wins on average loses in ≥ 10 % of years (${winners.map(([k, o]) => `${k} ${Math.round(o.loss * 100)} %`).join(", ")})`, winners.every(([, o]) => o.loss >= 0.1));
    const w1 = stat("whale", 1000, 300), w2 = stat("whale", 50000, 300), w3 = stat("whale", 500000, 100);
    t.check(`🐋 depth bounds a whale: the sound basket at 1,000 / 50,000 / 500,000 coins → ${(w1.rate * 100).toFixed(1)} % / ${(w2.rate * 100).toFixed(1)} % / ${(w3.rate * 100).toFixed(1)} % a year`, w2.rate < w1.rate && w3.rate < w2.rate);
    // the whale exploit we fixed (one pressure for both sides): a big buy, a 6 % tip, a big sell must LOSE
    const perTip = TR.map(r => { const kb = Math.floor(2e6 / 50); return R.fill(r.t, 53, "sell", kb).paid - R.fill(r.t, 50, "buy", kb).paid; });
    t.check("🐋 a whale's 2,000,000-coin round trip on a 6 % tip loses on every ticker (bid / ask pressure apart)", perTip.every(x => x < 0));
    // the year-end spread (the coordinator asked): a ticker a year later, 10th / median / 90th
    const ends = [];
    for (let i = 0; i < 600; i++) { const a = D.TAPE.EPOCH + (i * 61 % 76) * 365 * DAY + i * 3600e3, r = TR[i % TR.length], s0 = R.stateAt(r, a, []), s1 = R.stateAt(r, a + 365 * DAY, []); if (s0.dead) continue; ends.push(s1.era !== s0.era || s1.dead ? 0 : s1.price / s0.price); }
    const pc = (xs, q) => xs.slice().sort((x, y) => x - y)[Math.floor(q * (xs.length - 1))];
    t.check(`📊 a year later a ticker is ${Math.round((pc(ends, 0.1) - 1) * 100)} % / ${Math.round((pc(ends, 0.5) - 1) * 100)} % / +${Math.round((pc(ends, 0.9) - 1) * 100)} % (10th / median / 90th); ${ends.filter(x => x === 0).length} of ${ends.length} went bust, ${ends.filter(x => x > 1.5).length} boomed past +50 %`, ends.some(x => x === 0) && ends.some(x => x > 1.5) && pc(ends, 0.5) > 0.95);
  },
};
