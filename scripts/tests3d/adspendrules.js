// 💡 WHO IS ON THE SCREENS, the rules (features/adspend/rules.js, ci/adspend; roadmap 85 B) in Node: the bigger the company the more of the wall; one in
// trouble goes dark that hour; everybody sees the same; an ad pays or flops as a fair coin on the shared tape; and golden rule 5: a year of HER ads,
// for the lazy and the busy, sensible and silly, honest and crooked — a judgement, never a faucet; more ads never bring fewer customers.
module.exports = { name: "adspendrules", viewport: { width: 640, height: 400 }, query: "", async run(t) {
  const path = require("path"), url = require("url"), F = path.join(__dirname, "..", "..", "3d", "js", "features"), imp = p => import(url.pathToFileURL(path.join(F, p)).href);
  const [R, D, SR, SD, LY, TD, PD] = await Promise.all(["adspend/rules.js", "adspend/data.js", "stocks/rules.js", "stocks/data.js", "timessq/layout.js", "timessq/data.js", "playershops/data.js"].map(imp));
  const DAY = 86400000, W = R.weekOf(Date.UTC(2026, 11, 28)), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  // ── the words ──
  t.check("every company has its picture in the square, every line can be read from a car (≤ 25 letters), nothing about betting", D.COMPANIES.every(c => TD.ADS.some(a => a.id === c.id) && c.lines.length === 3 && c.lines.every(l => l.length <= 25)) && D.LINES.every(l => l.t.length <= 25) && !/casino|\bbet|lotter|poker|jackpot/i.test(JSON.stringify([D.COMPANIES, D.LINES, D.FIRST])));
  // ── size → screens ──
  const area = LY.SCREENS.map(s => ({ giant: 1200, big: 360, small: 110 })[s.size]), rank = xs => { const o = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = []; o.forEach(([, i], k) => r[i] = k); return r; }, cor = [], empty = [], many = [];
  for (let w = W; w < W + 104; w++) { const A = R.auction(w), T = R.weekAt(w), a = rank(D.COMPANIES.map(c => R.sizeAt(c, T))), b = rank(D.COMPANIES.map(c => A.spent[c.id])), n = a.length; cor.push(1 - 6 * a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0) / (n * (n * n - 1)));
    t.over = t.over || D.COMPANIES.some(c => A.spent[c.id] > A.budget[c.id] + 1e-6); empty.push(A.turns.filter(s => s.every(x => !x)).length); many.push(new Set(A.turns.flat().filter(Boolean)).size); }
  t.check(`the bigger the company, the more it has up (rank agreement ${avg(cor).toFixed(2)} over two years, worst week ${Math.min(...cor).toFixed(2)})`, avg(cor) > 0.8 && Math.min(...cor) > 0.45);
  t.check("nobody spends more than its books gave it", !t.over);
  t.check(`the square stays full: ${avg(many).toFixed(1)} companies up, ${avg(empty).toFixed(1)} screens say YOUR AD HERE`, avg(many) > 12 && avg(empty) < 6);
  const k = D.COMPANIES.find(c => c.id === "kumquat"), giants = w => R.auction(w).turns.filter((s, i) => area[i] === 1200).flat(); let big = 0; for (let w = W; w < W + 104; w++) big += giants(w).filter(id => ["kumquat", "minivan", "glatt", "shtark", "kugelair"].includes(id)).length; t.check(`the giant corners belong to the big five (${Math.round(big / 104 / 18 * 100)} %)`, big / 104 / 18 > 0.75);
  // ── trouble ──
  let cut = null, dark = 0, days = 0, wrong = 0; for (let d = 0; d < 730; d++) { const T = R.weekAt(W) + d * DAY, up = new Set(R.turnsAt(T).flat()); let any = 0; for (const c of D.COMPANIES) { const h = R.healthAt(c, T); if (h.k === 0) { any = 1; if (up.has(c.id)) wrong++; if (!cut && R.auction(R.weekOf(T)).spent[c.id] > 0) cut = { c: c.id, d, why: h.why }; } } dark += any; days++; }
  t.check(`one in trouble is off the screens at once, in the middle of its week (first: ${JSON.stringify(cut)}); somebody is dark ${Math.round(dark / days * 100)} % of the days`, !wrong && !!cut && dark / days > 0.1 && dark / days < 0.6);
  // ── the same for everybody ──
  const R2 = await import(url.pathToFileURL(path.join(F, "adspend/rules.js")).href + "?again"), T1 = R.weekAt(W + 3) + 3.3 * DAY, S1 = n => JSON.stringify([R.rotaNow(R.turnsAt(T1), n), R.boardAt(T1)]), S2 = n => JSON.stringify([R2.rotaNow(R2.turnsAt(T1), n), R2.boardAt(T1)]); t.check("two phones, one square (nothing but the clock)", [1, 2, 50].every(n => S1(n) === S2(n)));
  { const mid = LY.SCREENS.map(S => { const p = S.parts[Math.floor(S.parts.length / 2)]; return LY.on(p[0], (p[1] + p[2]) / 2, 1); }); let same = 0, pairs = 0; for (let n = 0; n < 60; n++) { const o = R.rotaNow(R.turnsAt(T1), n); for (let i = 0; i < o.length; i++) for (let j = 0; j < i; j++) if (o[i] && Math.hypot(mid[i].x - mid[j].x, mid[i].z - mid[j].z) < 45) { pairs++; if (o[i] === o[j]) same++; } } t.check(`the same picture twice in a glance is rare (${(same / pairs * 100).toFixed(1)} % of neighbours)`, same / pairs < 0.035); }
  // ── hit or flop: the shares ──
  { const N = SD.ADNEWS, row = SD.LIST.find(r => r.t === "KUGAIR"), m = 9, at = N.from + (m - 1) * N.every + N.at, a = SR.priceAt(row, at - 1000, []), b = SR.priceAt(row, at + 1000, []), z = SR.adResult("KUGAIR", m);
    t.check(`the figures move the price the moment they are out (${a} → ${b}, z ${z.toFixed(2)})`, Math.sign(b - a) === Math.sign(row.ads * z - row.ads * row.ads / 2) && Math.abs(Math.log(b / a) - (row.ads * z - 0.5 * row.ads * row.ads)) < 0.002);
    t.check("before the first week nothing moved: the market she knows is as it was", SD.LIST.every(r => SR.adLog(r, N.from) === 0 && SR.adLog(r, N.from + N.at - 1) === 0));
    let g = 0, n = 0; for (const r of SD.LIST) for (let i = 1; i < 2000; i++) { g += Math.exp(r.ads * SR.adResult(r.t, i) - 0.5 * r.ads * r.ads) - 1; n++; } t.check(`a fair coin: buying before the figures brings ${(g / n * 100).toFixed(3)} % on average, the fees take 1.8 %`, Math.abs(g / n) < 0.0008);
    const kinds = {}; for (let w = W + 1; w < W + 200; w++) for (const c of D.COMPANIES) { const r = R.campaign(c, w); if (r) kinds[r.kind] = (kinds[r.kind] || 0) + 1; } const all = kinds.hit + kinds.meh + kinds.flop; t.check(`hits and flops both happen (${JSON.stringify(kinds)})`, kinds.hit / all > 0.2 && kinds.flop / all > 0.2); }
  // ── a design is a few picks: everything else is refused ──
  const good = "kugel-1-3-0-7-2"; t.check("a code is an ad, or it's nothing", R.decode(good).name === "GOLDEN KUGEL" && ["", "kugel", "kugel-9-0-0-0-0", "kugel-0-0-0-0-99", "kugel-0-0-0-0-0-0", "kugel-01-0-0-0-0", "x-0-0-0-0-0", "co-casino", "<b>-0-0-0-0-0", "constructor-0-0-0-0-0", null, 7, {}].every(c => R.decode(c) === null));
  { let n = 0, ok = 0; const A = await imp("adspend/art.js"); for (const kd of D.KIND_IDS) for (let p = 0; p < 2; p++) for (let b = 0; b < D.SECOND[kd].length; b++) { n++; const d = R.decode([kd, p, 0, b, 0, 0].join("-")); if (d && A.ART[d.art] && d.name.length <= 28) ok++; } t.check(`every picture she can pick is drawn (${ok} of ${n})`, ok === n); }
  // ── players on the wall ──
  { const T = T1, mk = (i, tier) => ({ id: "p" + i, tier, code: `cake-0-${i % 12}-0-0-${i % 8}`, at: T - 1000 + i, until: T + DAY }), L = Array.from({ length: 30 }, (_, i) => mk(i, ["small", "small", "big", "giant"][i % 4])), up = R.upNow(L, T), tb = R.place(R.turnsAt(T), up); const codes = new Set(tb.flat().filter(x => x && x.startsWith("ad:")));
    t.check(`thirty shops at once: ${codes.size} different ads up, they take turns, the companies keep most of the square`, codes.size <= D.ROOM && codes.size >= 3 && tb.flat().filter(x => x && !x.startsWith("ad:")).length > 80);
    const seen = new Set(); for (let i = 0; i < 40; i++) for (const b of R.upNow(L, T + i * D.SHIFT)) seen.add(b.id); t.check("…and every one of them gets its turn", seen.size === 30);
    t.check("only so many walls: every one sold makes the next dearer", R.priceOf("small", 5) > R.priceOf("small", 0) && R.priceOf("giant", 0, true) < R.priceOf("giant", 0)); }
  // ── golden rule 5: a year of her ads ──
  const O = PD.ORDERS, slope = (await imp("adspend/rules.js"), (x, full, unit) => { if (x <= full) return x; let y = full, r = x - full, k = 1; while (r > 0 && k > 0.3) { k *= 0.8; const s = Math.min(unit, r); y += s * k; r -= s; } return y + Math.max(0, r) * 0.3; });
  const WHO = { lazy: [2, 70], usual: [4, 170], busy: [6, 300], flatout: [7, 520] };          // [days a week she works her shop, the margin of such a day]
  const PLAN = {
    none: () => [], small: () => ["small"], big: () => ["big"], giant: () => ["giant"], everything: () => ["small", "small", "big", "giant"],
  };
  const line = (w, how, i) => { const taste = R.tasteOf(w), s = how === "listens" ? taste[0] : how === "lie" ? (R.h01("x" + w + i) < 0.5 ? "joke" : "proud") : D.STYLES[Math.floor(R.h01(`g${w}:${i}`) * 3)]; const c = D.LINES.map((l, k) => k).filter(k => D.LINES[k].s === s && (how === "lie" ? D.LINES[k].crook === "lie" : !D.LINES[k].crook)); return c[Math.floor(R.h01(`l${w}:${i}`) * c.length)]; };
  function year(who, plan, how, id, envelope = false) {
    const [n, m] = WHO[who]; let net = 0, customers = 0, heat = null; const ran = {};
    for (let w = W; w < W + 52; w++) {
      const ads = PLAN[plan]().map((tier, i) => { const code = ["cake", 0, w % 12, i % 3, line(w, how, i + id * 9), (w + i) % 8].join("-"), kinds = [...(R.decode(code).crook ? [R.decode(code).crook] : []), ...(envelope ? ["envelope"] : [])], price = envelope ? R.priceOf("small", 2) + D.CROOK.cash : R.priceOf(tier, 2); net -= price;
        const a = { tier: envelope ? "big" : tier, q: R.qualityOf({ code, w, seed: `${id}:${w}:${i}`, rep: 1.05, ran: ran[code] || 0 }), kinds, price, bad: false }; ran[code] = (ran[code] || 0) + 1;
        if (kinds.length) { const h = R.heatAt(heat, w); if (R.h01(`c${id}:${w}:${i}`) < R.oddsOf(kinds, h)) { net -= R.fineOf(price); a.bad = true; heat = { n: 0, w }; } else heat = { n: h + kinds.length, w }; } return a; });
      for (let d = 0; d < n; d++) { const live = ads.filter(a => !(a.bad && d >= 2 * n / 7)), base = m * (0.7 + 0.6 * R.h01(`d${id}:${w}:${d}`)), k = R.liftOf(live), y = slope(base * k, O.dayProfit, O.unit) - slope(base, O.dayProfit, O.unit); net += y; customers += y; }
    }
    return { net, customers };
  }
  const sim = (who, plan, how, env) => { const X = Array.from({ length: 40 }, (_, i) => year(who, plan, how, i, env)); return { net: Math.round(avg(X.map(x => x.net)) / 52), cust: avg(X.map(x => x.customers)), lose: X.filter(x => x.net < 0).length / X.length }; };
  const tab = {}; for (const who of Object.keys(WHO)) for (const [plan, how] of [["small", "guesses"], ["small", "listens"], ["big", "listens"], ["giant", "listens"], ["everything", "listens"], ["small", "lie"]]) tab[`${who}/${plan}/${how}`] = sim(who, plan, how);
  for (const who of Object.keys(WHO)) tab[`${who}/envelope`] = sim(who, "small", "guesses", true);
  console.log("   coins a week, after the ad's price: " + Object.entries(tab).map(([k2, v]) => `${k2} ${v.net >= 0 ? "+" : ""}${v.net}`).join(" · "));
  const n = k2 => tab[k2].net; const best = Math.max(...Object.values(tab).map(x => x.net));
  t.check(`a judgement: a shop she hardly opens loses with any ad (${n("lazy/small/listens")}), a busy one that listens to the square gains (+${n("busy/small/listens")})`, ["small/guesses", "small/listens", "big/listens", "giant/listens", "everything/listens"].every(p => n("lazy/" + p) < 0) && n("busy/small/listens") > 20 && n("usual/small/listens") > 0);
  t.check(`silly spending loses: the giant corner for one shop (${n("usual/giant/listens")}, busy ${n("busy/giant/listens")}), everything at once (${n("busy/everything/listens")})`, n("usual/giant/listens") < 0 && n("busy/giant/listens") < 0 && n("busy/everything/listens") < 0);
  t.check(`never a faucet: the best anybody makes of it is ${best} a week on top of a week's work, and not a coin without the work`, best < 0.25 * WHO.flatout[0] * WHO.flatout[1] && year("lazy", "small", "listens", 1).net < 0);
  { let ok = true, small = 9; for (const q of [0.4, 0.9, 1.4]) for (const tier of ["small", "big", "giant"]) { let last = R.liftOf([]), step = 9; for (let i = 1; i < 9; i++) { const v = R.liftOf(Array.from({ length: i }, () => ({ tier, q }))); if (v <= last || v - last > step + 1e-9) ok = false; step = v - last; last = v; small = Math.min(small, step); } } t.check("more ads never bring fewer customers: each adds, a little less than the one before", ok); }
  t.check(`crooked is a gamble: a claim that isn't true every week costs the usual shop (${n("usual/small/lie")} against ${n("usual/small/guesses")} honest), an envelope every week too (${n("usual/envelope")})`, n("usual/small/lie") < n("usual/small/guesses") && n("usual/envelope") < n("usual/small/listens") && tab["usual/small/lie"].lose > 0.5);
  { let once = 0; for (let i = 0; i < 4000; i++) once += R.h01("o" + i) < R.oddsOf(["lie"], 0) ? 1 : 0; t.check(`…once is usually forgiven (${Math.round(once / 40)} % are found), five in a row hardly ever (${Math.round(R.oddsOf(["lie"], 4) * 100)} %)`, once / 4000 < 0.25 && R.oddsOf(["lie"], 4) > 0.55); }
  // ── her face, the box ──
  { const O2 = R.faceOffer(W, 100, []); let yr = 0; const gigs = []; for (let w = W; w < W + 52; w++) { const o = R.faceOffer(w, 100, gigs); if (o) { yr += o.pay * D.FACE.fit[0]; gigs.push(w); } }
    t.check(`a known face is asked once a week, an unknown one never; the most famous girl in town makes ${Math.round(yr / 52)} a week of it, less the more they've seen her`, R.faceOffer(W, 0) === null && O2 && O2.pay > 100 && R.faceOffer(W, 100, [W]) === null && yr / 52 < 75 && R.faceOffer(W + 1, 100, [W]).pay < R.faceOffer(W + 1, 100, []).pay);
    t.check("her face in an ad is a code too; the box takes a shop's ad or its own three pictures, nothing else", R.decode("co-kumquat-f1").art === "lulu1" && ["co-kumquat-f3", "co-kumquat-f", "co-x-f1", "co-kumquat-f1-0"].every(c => R.decode(c) === null) && R.decodeNight("pic-0") && R.decodeNight("cake-0-0-0-0-0") && ["pic-9", "co-kumquat", "co-kumquat-f1", "pic-", "x", null].every(c => !R.decodeNight(c)) && R.decode("pic-0") === null); }
  // ── the companies' books ──
  { const xs = []; for (let d = R.weekAt(W) / DAY; d < R.weekAt(W) / DAY + 600; d++) xs.push(R.booksAds("nebech", d, 14800)); t.check(`the ads are in the books: ${Math.round(avg(xs.map(x => x.ads)))} a day of its costs, income moved ${Math.min(...xs.map(x => x.income))} … ${Math.max(...xs.map(x => x.income))}`, avg(xs.map(x => x.ads)) > 50 && Math.max(...xs.map(x => x.income)) > 0 && Math.min(...xs.map(x => x.income)) < 0 && R.booksAds("none", 1, 1) === null); }
} };
