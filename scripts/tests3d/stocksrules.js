// 📈 THE STOCK MARKET's RULES, pure (features/stocks/rules.js — ci/stocks, roadmap 74 C), run in Node.
//   • the tape: the same instant → the same price (two imports agree, no Math.random), it moves, a year swings ~25 %,
//     history is cheap; her events: a drop is permanent, a declared rise fades, everything squashed into ±CAP.total
//   • fees: buy at the ask, sell at the bid, a commission, rounded for the house; move() caps
//   • depth: a bigger order fills worse, a thin company fills worse, her pressure fades (no hard limits — golden rule 14)
//   • THE SIM (golden rule 5's market exception): players over a YEAR each, at 50 … 30,000 coins an order (each on its own stretch of the 80-year tape, so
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

    // ── depth (no hard limits: golden rule 14) ──
    const f1 = R.fill("KUMQAT", 100, "buy", 1), f2 = R.fill("KUMQAT", 100, "buy", 50), f3 = R.fill("KUMQAT", 100, "buy", 200, 6000);
    t.check(`a bigger order fills worse: 1 share ${f1.avg}, 100 shares avg ${f2.avg}, 200 more past the float ${f3.avg} (deep ${f3.deep})`, f1.avg < f2.avg && f2.avg < f3.avg && f3.deep && !f2.deep);
    const thin = R.fill("TRAILZ", 10, "buy", 100), fat = R.fill("SHTARK", 10, "buy", 100);
    t.check(`a small company is thin: 1,000 coins of Mazel Trails fill at ${thin.avg}, of Shtark at ${fat.avg}`, thin.avg > fat.avg);
    t.check("her pressure fades (half an hour → ~71 %, a day → ~0)", Math.abs(R.pressure({ x: 1000, at: 0 }, 1800000) - 707) < 5 && R.pressure({ x: 1000, at: 0 }, DAY) < 1);
    t.check("a wild day widens the spread", R.spreadOf(0.15) > 2 * R.spreadOf(0));

    // ── THE SIM: no public-knowledge strategy nets > 0 at ANY size; a whale's take is bounded by depth ──
    const YEARS = 79 * 365 * DAY, TR = D.LIST;
    const rnd = s => R.h01("sim:" + s);
    function player(kind, id, size) {
        const start = D.TAPE.EPOCH + Math.floor(rnd(kind + size + id) * (YEARS - 370 * DAY) / DAY) * DAY + 15 * 3600e3;
        const H = {}, ev = {}, P = {}; let net = 0, n = 0;
        const px = (tk, T) => R.priceAt(R.rowOf(tk), T, ev[tk] || []);
        const trade = (tk, side, k, T) => {
            if (k < 1) return 0;
            if (side === "sell") { const h = H[tk]; if (!h || !h.n) return 0; k = Math.min(k, h.n); }
            const key = tk + side, f = R.fill(tk, px(tk, T), side, k, R.pressure(P[key], T));
            P[key] = { x: f.x, at: T }; n++;
            if (side === "buy") { H[tk] = { n: (H[tk] ? H[tk].n : 0) + k }; net -= f.paid; }
            else { H[tk].n -= k; if (!H[tk].n) delete H[tk]; net += f.paid; }
            return f.paid;
        };
        const sz = (tk, T, coins) => Math.max(1, Math.floor(coins / px(tk, T)));
        const buyC = (tk, T, coins) => trade(tk, "buy", sz(tk, T, coins), T);
        const sellAll = (tk, T) => trade(tk, "sell", 1e9, T);
        let last = {};
        for (let d = 0; d < 365; d++) {
            const T = start + d * DAY;
            const tk = TR[Math.floor(rnd(`${kind}${size}${id}:${d}:t`) * TR.length)].t, u = rnd(`${kind}${size}${id}:${d}:u`);
            if (kind === "random") { if (u < 0.5) buyC(tk, T, size * (0.5 + u)); else trade(tk, "sell", sz(tk, T, size), T); }
            else if (kind === "momentum") { for (const r of TR.slice(0, 4)) { const p = px(r.t, T), q = px(r.t, T - DAY); if (p > q * 1.01) buyC(r.t, T, size); else if (p < q * 0.99) sellAll(r.t, T); } }
            else if (kind === "dip") { for (const r of TR.slice(4)) { let m = 0; for (let k = 1; k <= 5; k++) m += px(r.t, T - k * DAY) / 5; const p = px(r.t, T); if (p < m * 0.97) buyC(r.t, T, size); else if (p > m * 1.02) sellAll(r.t, T); } }
            else if (kind === "hold") { if (d === 0) for (const r of TR.slice(0, 3)) buyC(r.t, T, size); }
            else if (kind === "slices") {        // a whale who splits: a tenth an hour for 10 hours, holds a week, sells a tenth an hour
                if (d % 14 === 0) for (let k = 0; k < 10; k++) buyC(tk, T + k * 3600e3, size / 10);
                if (d % 14 === 7) for (const k2 of Object.keys(H)) for (let k = 0; k < 10; k++) trade(k2, "sell", Math.ceil((H[k2] ? H[k2].n : 0) / (10 - k)), T + k * 3600e3);
            }
            else if (kind === "flip") { buyC(tk, T, size); sellAll(tk, T + 60000); }         // pump her own price, dump at once
            else if (kind === "event" || kind === "self" || kind === "insider" || kind === "good") {
                if (u < 0.17) {
                    const up = rnd(`${kind}${size}${id}:${d}:s`) < 0.5;
                    const pct = kind === "self" ? D.CAP.self : kind === "insider" ? (up ? 0.06 : -0.06) : kind === "good" ? 0.03 : (up ? 0.03 : -0.06);
                    if (kind === "self" || kind === "insider" && up) buyC(tk, T - 600000, size);           // (before: she knew)
                    (ev[tk] = ev[tk] || []).push({ at: T, pct: R.clampMove(pct, 0, kind === "self") });
                    if (kind === "event" && up || kind === "good") buyC(tk, T + 1, size);                     // (after: it's in the price)
                    last[tk] = d;
                }
                for (const [k2, d0] of Object.entries(last)) if (d - d0 >= 2) { sellAll(k2, start + d * DAY); delete last[k2]; }
            }
        }
        for (const tk of Object.keys(H)) sellAll(tk, start + 365 * DAY);
        return { net, n };
    }
    const SIZES = [50, 400, 3000, 30000], out = {};
    const stat = (kind, size, N) => { const xs = []; let trades = 0; for (let i = 0; i < N; i++) { const r = player(kind, i, size); xs.push(r.net); trades += r.n; }
        const mean = xs.reduce((a, b) => a + b, 0) / N, sdv = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / N);
        return { mean, se: sdv / Math.sqrt(N), best: Math.max(...xs), trades: trades / N }; };
    const PUBLIC = ["random", "momentum", "dip", "hold", "slices", "flip", "event", "good", "self"];
    for (const kind of PUBLIC) {
        const rows = SIZES.map(sz => ({ sz, o: stat(kind, sz, kind === "momentum" || kind === "dip" ? 150 : 300) }));
        out[kind] = rows;
        t.check(`🪙 ${kind}: a year at 50 / 400 / 3,000 / 30,000 coins an order → ${rows.map(r => Math.round(r.o.mean)).join(" / ")} coins on average — public knowledge loses at every size`,
            rows.every(r => r.o.mean + 2 * r.o.se < 3), rows.map(r => `${r.sz}: ${Math.round(r.o.mean)} ± ${Math.round(r.o.se)} best ${Math.round(r.o.best)}`).join(" · "));
    }
    const ins = SIZES.map(sz => ({ sz, o: stat("insider", sz, 300) }));
    t.check(`🕵️ the insider is the only edge, and depth bounds it: ${ins.map(r => `${r.sz}/order → ${Math.round(r.o.mean)}`).join(", ")} coins a year — a whale's insider take does not grow with size`,
        ins[1].o.mean > 0 && ins[3].o.mean < Math.max(ins[1].o.mean, ins[2].o.mean), JSON.stringify(ins.map(r => Math.round(r.o.mean))));
    // the most an inside tip on one +6 % move can make at the best size, per ticker (for ci/finance)
    const perTip = TR.map(r => { let bestV = 0, bestG = -1e9; for (let V = 100; V <= 2e6; V *= 1.25) { const p = 50, k = Math.floor(V / p), b = R.fill(r.t, p, "buy", k), s2 = R.fill(r.t, p * 1.06, "sell", k); if (s2.paid - b.paid > bestG) { bestG = s2.paid - b.paid; bestV = V; } } const kb = Math.floor(2e6 / 50), big = R.fill(r.t, 53, "sell", kb).paid - R.fill(r.t, 50, "buy", kb).paid; return { t: r.t, g: bestG, big, s: `${r.t} ${Math.round(bestG)} (at ${Math.round(bestV)})` }; });
    t.check(`one inside tip (+6 %) at the best size, by ticker: ${perTip.map(x => x.s).join(", ")} — bounded by depth (the biggest order loses)`, perTip.every(x => x.g < 0.05 * R.depthOf(x.t) && x.big < 0), perTip.map(x => x.big).join(","));
    // the year-end spread: the shared tape alone, and with a year of her world (a scandal a month, a good day a week, a contract a month)
    const ends = [], endsEv = [];
    for (let i = 0; i < 400; i++) { const a = D.TAPE.EPOCH + (i * 61 % 70) * 365 * DAY + i * 3600e3, r = TR[i % TR.length], ev = [];
        for (let d = 0; d < 365; d++) { if (d % 30 === 3) ev.push({ at: a + d * DAY, pct: -0.06 }); if (d % 7 === 1) ev.push({ at: a + d * DAY, pct: 0.015 }); if (d % 30 === 17) ev.push({ at: a + d * DAY, pct: 0.03 }); }
        ends.push(R.priceAt(r, a + 365 * DAY, []) / R.priceAt(r, a, [])); endsEv.push(R.priceAt(r, a + 365 * DAY, ev) / R.priceAt(r, a, [])); }
    const pc = (xs, q) => xs.slice().sort((x, y) => x - y)[Math.floor(q * (xs.length - 1))];
    const spr = xs => `10 % ${Math.round((pc(xs, 0.1) - 1) * 100)} %, median ${Math.round((pc(xs, 0.5) - 1) * 100)} %, 90 % +${Math.round((pc(xs, 0.9) - 1) * 100)} %`;
    t.check(`📊 a year later a ticker is: ${spr(ends)} (the shared tape) · ${spr(endsEv)} (with a busy year of her world) — no grind to the floor`, pc(endsEv, 0.5) > 0.8 && pc(ends, 0.9) > 1.15 && pc(ends, 0.1) < 0.85);
  },
};
