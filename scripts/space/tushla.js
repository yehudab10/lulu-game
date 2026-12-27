// scripts/space/tushla.js: 📈 can anybody earn coins from launches without risk? The real exchange (stocks/rules.js) with Tushla's row and the real steps (space/after/rules.js), players who trade on them for
// `days` played days. "still" = the same exchange with the market's own weather switched off: whatever is left there would be coins without risk. Used by the test `spaceafter`; by hand: node scripts/space/tushla.js
const path = require("path"), url = require("url"), js = path.join(__dirname, "..", "..", "3d", "js", "features"), load = f => import(url.pathToFileURL(path.join(js, f)).href);
const DAY = 86400000, MIN = 60000;
exports.KINDS = {
    watcher: "sells the moment she sees it tip (before the news is out), buys back when the bad news is all in, sells again after a good one",
    tripper: "buys before her own trip every day, sells when she's home",
    tripper3: "buys, goes up three days in a row, sells",
    both: "buys when the bad news is in, goes up every day, sells after three trips or the moment one tips",
    reader: "knows every launch ahead and picks which one she's there for: buys at the bottom, sells at the top, trips in between",
};
/** Her listing stands in the exchange only while this runs: the other tests share this process, and a company more is another market for them. */
exports.run = async function (o) {
    const D = await load("stocks/data.js"), A = await load("space/after/after-data.js"), had = D.LIST.some(r => r.t === A.ROW.t);
    try { return await sim(o); } finally { if (!had) { const i = D.LIST.findIndex(r => r.t === A.ROW.t); if (i >= 0) D.LIST.splice(i, 1); delete D.DEPTH[A.ROW.t]; } }
};
async function sim({ days = 220, seeds = 120, sizes = [60, 250, 1000, 5000, 50000] } = {}) {
    const R = await load("stocks/rules.js"), D = await load("stocks/data.js"), A = await load("space/after/after-data.js"), S = await load("space/after/rules.js"), { ENDS } = await clockEnds();
    if (!D.LIST.some(r => r.t === A.ROW.t)) { D.LIST.push(A.ROW); D.DEPTH[A.ROW.t] = A.DEEP; }
    const calm = Object.assign({}, A.ROW, { beta: 0, vol: 0, mu: 0, bust: 0, boom: 0, crash: 0 }), YEARS = 70 * 365 * DAY;
    // a stretch of the 70 years where a share costs what one costs in the game's first years (8 to 300 coins) and she can afford at least one
    const begin = (u, size, row) => { let T = 0; for (let i = 0; i < 400; i++) { T = D.TAPE.EPOCH + Math.floor(u("s" + i) * YEARS / DAY) * DAY + 15 * 3600e3; const q = R.stateAt(row, T, []); if (!q.dead && q.price >= 8 && q.price <= Math.min(size, 300)) break; } return T; };
    function player(kind, id, size, row) {
        const u = k => R.h01(`tushla:${kind}:${id}:${k}`), start = begin(u, size, row), ev = [], kept = [], P = {}; let net = 0, h = null, n = 0, cap = 0, low = 0, bad = -9, good = -9, since = 0;
        const st = T => R.stateAt(row, T, ev);
        const fill = (side, k, T) => { const s = st(T), dayAgo = st(T - DAY), f = R.fill(row.t, s.price, side, k, R.pressure(P[side], T), dayAgo.price ? s.price / dayAgo.price - 1 : 0); P[side] = { x: f.x, at: T }; n++; return f.paid; };
        const buy = T => { const s = st(T); if (h || s.dead) return; const k = Math.max(1, Math.floor(size / s.price)), paid = fill("buy", k, T); h = { k, era: s.era }; net -= paid; cap = Math.max(cap, paid); since = 0; };
        const sell = T => { if (!h) return; const s = st(T); if (!s.dead && s.era === h.era) net += fill("sell", h.k, T); h = null; };
        const news = (what, T) => { const p = S.step(kept, what, D.KEEP.events); if (!p) return; ev.push({ at: T, pct: p, fade: what === "me" ? S.ME.days : 0 }); if (ev.length > D.KEEP.events) ev.shift(); };
        for (let d = 0; d < days; d++) {
            const T = start + d * DAY, r = u("e" + d); let end = r < ENDS.go ? "go" : r < ENDS.go + ENDS.tip ? "tip" : "scrub"; const c = d % 8; if (kind === "reader") end = c === 0 ? "tip" : c < 4 ? "tip" : "go";
            if (kind === "reader" && c === 3) buy(T - MIN);                                       // (the bottom: all of it is in the price)
            if (end === "tip" && h && kind !== "reader" && !kind.startsWith("trip")) sell(T - 5000);   // (she sees it lean; the news comes when it's down)
            news(end, T); if (end === "tip") bad = d; if (end === "go") good = d;
            if (kind === "watcher") { if (!h && d - bad >= 3 && bad > good - 1 || (!h && bad >= 0 && d - bad === 2)) buy(T + MIN); else if (h && good > bad && d - bad >= 6) sell(T + MIN); }
            if (kind === "tripper") { buy(T + 10 * MIN); news("me", T + 20 * MIN); sell(T + 21 * MIN); }
            if (kind === "tripper3") { if (!h) buy(T + 10 * MIN); news("me", T + 20 * MIN); if (++since >= 3) { sell(T + 21 * MIN); since = 0; } }
            if (kind === "both") { if (!h && d - bad >= 2 && d - bad < 6) buy(T + 10 * MIN); news("me", T + 20 * MIN); if (h && ++since >= 3) sell(T + 21 * MIN); }
            if (kind === "reader") { if (c >= 5) news("me", T + 20 * MIN); if (c === 7) sell(T + 21 * MIN); }
        }
        sell(start + days * DAY); void low; return { net, n, cap };
    }
    const stat = (kind, size, row, N) => { const x = [], r = []; let n = 0; for (let i = 0; i < N; i++) { const p = player(kind, i, size, row); x.push(p.net); n += p.n; r.push(p.cap ? p.net / p.cap : 0); } const m = a => a.reduce((p, q) => p + q, 0) / a.length, rate = m(r), se = Math.sqrt(m(r.map(q => (q - rate) ** 2)) / N); return { net: m(x), best: Math.max(...x), rate, se, ahead: x.filter(q => q > 0).length / N, trades: n / N }; };
    const out = []; for (const kind of Object.keys(exports.KINDS)) for (const size of sizes) out.push({ kind, size, still: stat(kind, size, calm, 12), real: stat(kind, size, A.ROW, seeds) }); return { days, seeds, rows: out, most: S.most(), cost: 2 * (D.FEES.rate + D.FEES.spread) };
}
/** How often each end comes (clock.js stands on the game, so its one line is read, not run). */
async function clockEnds() { const s = require("fs").readFileSync(path.join(js, "space", "clock.js"), "utf8"), m = s.match(/ENDS = \{ go: ([\d.]+), tip: ([\d.]+) \}/); return { ENDS: { go: +m[1], tip: +m[2] } }; }
if (require.main === module) exports.run().then(o => { console.log(o.most, o.cost); for (const r of o.rows) console.log(r.kind.padEnd(9), String(r.size).padStart(6), "still", r.still.net.toFixed(1), "best", r.still.best, "| real", (r.real.rate * 100).toFixed(2) + "%", "±" + (r.real.se * 200).toFixed(2), "ahead", r.real.ahead.toFixed(2), "trades", r.real.trades.toFixed(0)); });
