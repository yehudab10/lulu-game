// 📰 SCANDALS — the engine's rules, pure (features/scandal/rules.js + data.js — ci/scandal, roadmap 67), run in Node: fast.
//   • the data: every official has dirt; absurd + local only (nothing holy, nothing sexual, no real politics, no guns)
//   • the world's own stories: seeded by the world's day (the same for everyone), about one a window, each about an official
//   • a story's life: heat fades every day (faster on the way back), stage breaks → runs → hearing → back → gone, the
//     verdict seeded by the story (a solid story is believed more), "under fire" while it runs + while benched
//   • the front page: the hottest story; a bigger one pushes a smaller one to page 6 (a way back)
//   • GOLDEN RULE 5 › Corruption may pay (+ rule 14's No hard limits / More never makes less), a long seeded sim:
//     the honest path (tip solid stories, keep rumours) pays about what the half hour is worth;
//     selling to the rival and hush money LOSE on average and get worse with use (no cap: the odds grow); nothing crooked
//     is riskless; more honest finds never make less in total
module.exports = {
  name: "scandalrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url");
    const base = path.join(__dirname, "..", "..", "3d", "js", "features", "scandal");
    const R = await import(url.pathToFileURL(path.join(base, "rules.js")).href);
    const D = await import(url.pathToFileURL(path.join(base, "data.js")).href);
    let seed = 0x5ca9da1;
    const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };

    t.check("the switch is ON in the source", D.SWITCH.on === true);

    // ── the data ──
    const ids = Object.keys(D.OFFICIALS);
    t.check(`${ids.length} officials, each with dirt (2+), a rival, a deputy and what "under fire" closes`, ids.length >= 10 && ids.every(k => (D.DIRT[k] || []).length >= 2 && D.OFFICIALS[k].rival && D.OFFICIALS[k].deputy && D.LINES.under[D.OFFICIALS[k].under]));
    t.check("every piece of dirt: a size 1–3, a headline ≤ 140, unique ids per official", ids.every(k => D.DIRT[k].every(d => d.size >= 1 && d.size <= 3 && d.head.length <= 140 && d.what.length > 10) && new Set(D.DIRT[k].map(d => d.id)).size === D.DIRT[k].length));
    // the lines that take a name take any name: Mrs. Shtark "told everyone where HE got it"
    const F = await import("../../3d/js/features/finance/data.js"), S0 = D.LINES.said, sh = D.OFFICIALS.shtark, pl = D.OFFICIALS.plotkin, he = s => /\b(he|his|him)\b/i.test(s);
    t.check("nobody is called he who isn't (Mrs. Shtark as the rival and as the one asked; Mrs. Lefkowitz's order)", !he(S0.rivalBad(pl, 900)) && !he(S0.hushBad(sh)) && !he(F.L5.frontAsk({ name: "Mrs. Lefkowitz" })), S0.rivalBad(pl, 900));
    const words = JSON.stringify([D.OFFICIALS, D.DIRT, D.LINES], (k, v) => (typeof v === "function" ? String(v) : v));
    t.check("nothing holy (no shul, sefer, tefillin, davening, Torah, siddur, mezuzah, rabbi)", !/\b(shul|sefer|tefillin|daven|torah|siddur|mezuzah|rabbi|rebbe|kosher certif)\w*/i.test(words));
    t.check("nothing sexual, no affairs", !/\b(affair|mistress|lover|kiss|romance|date with|sex|naked|seduc)\w*/i.test(words.replace(/internal affairs/gi, "")));
    t.check("no real-world politics", !/\b(democrat|republican|liberal|conservative|congress|senat|president|governor|trump|biden|harris|obama|palestin|abortion|immigra|watergate)\w*/i.test(words));
    t.check("no guns, nobody shot, no child in a crime", !/\b(gun|pistol|rifle|shoot|shot|bullet|child|kid|minor)\w*\b/i.test(words.replace(/screenshot/gi, "")));

    // ── the world's own stories ──
    const a = JSON.stringify(R.worldStories(20000)), b = JSON.stringify(R.worldStories(20000));
    t.check("the world's stories are the same for the same day (every device)", a === b);
    let n = 0, whoSeen = new Set(), okRows = true;
    for (let w = 0; w < 4000; w++) {
      const day = w * D.STORY.worldEvery + D.STORY.worldEvery - 1;
      const ss = R.worldStories(day, 1);
      n += ss.length;
      for (const s of ss) { whoSeen.add(s.who); if (!(s.d0 <= day && s.d0 >= w * D.STORY.worldEvery && D.DIRT[s.who].some(d => d.id === s.dirt) && s.clock === "w" && !s.by)) okRows = false; }
    }
    t.check(`about ${D.STORY.worldOdds * 100} % of windows have a story (${(n / 4000 * 100).toFixed(1)} %)`, Math.abs(n / 4000 - D.STORY.worldOdds) < 0.03);
    t.check(`every official turns up in the world's stories (${whoSeen.size}/${ids.filter(k => !D.OFFICIALS[k].quiet).length}), a \`quiet\` one (the Kishke brothers: only what somebody tells her) never; each row well-formed, nobody's "by"`, ids.every(k => whoSeen.has(k) === !D.OFFICIALS[k].quiet) && okRows);

    // ── a story's life ──
    const s = { id: "t1", who: "marxdani", dirt: "hottub", size: 2, solid: true, src: "leak", by: "lulu", clock: "p", d0: 10, head: "X", back: null };
    const hd = R.hearDay(s);
    t.check(`the hearing comes ${D.STORY.hearAt.join("–")} days after (day ${hd})`, hd - s.d0 >= D.STORY.hearAt[0] && hd - s.d0 <= D.STORY.hearAt[1]);
    const hs = []; for (let d = 9; d < 30; d++) hs.push(R.heat(s, d));
    t.check("heat: 0 before it breaks, the size's heat the day it breaks, then always falling", hs[0] === 0 && Math.abs(hs[1] - D.STORY.heat[2]) < 1e-9 && hs.slice(2).every((h, i) => h < hs[i + 1]));
    const sts = []; for (let d = 9; d < 30; d++) sts.push(R.stage(s, d));
    const order = ["", "breaks", "runs", "hearing", "back", "gone"], idx = sts.map(x => order.indexOf(x));
    t.check(`stages in order: ${[...new Set(sts)].join(" → ")}`, idx.every((v, i) => !i || v >= idx[i - 1]) && sts.includes("breaks") && sts.includes("hearing") && sts[sts.length - 1] === "gone");
    const s2 = Object.assign({}, s, { back: 11 });
    t.check("the way back (the apology tour started early) cools it faster", R.heat(s2, 14) < R.heat(s, 14));
    t.check("under fire while it runs; not once it's gone", R.underFire(s, 11) && !R.underFire(s, 29));
    const s3 = Object.assign({}, s, { back: 11, amend: 1 });
    t.check(`making it right (a sink) cools it more: ${R.heat(s2, 13).toFixed(2)} → ${R.heat(s3, 13).toFixed(2)} (× ${D.STORY.amend})`, Math.abs(R.heat(s3, 13) - R.heat(s2, 13) * D.STORY.amend) < 1e-9);
    t.check(`her shop's customers: the margin keeps at least ${Math.round((1 - D.STORY.shoppers) * 100)} % at the hottest (never a loss: the goods' cost always comes back)`, D.STORY.shoppers > 0 && D.STORY.shoppers < 0.5);
    const tally = { solid: [0, 0, 0], shaky: [0, 0, 0] };
    for (let i = 0; i < 9000; i++) for (const sol of [true, false]) tally[sol ? "solid" : "shaky"][["cleared", "censured", "aside"].indexOf(R.verdict({ id: "v" + i, size: 2, solid: sol }))]++;
    t.check(`verdicts follow the weights (solid ${tally.solid.join("/")} · shaky ${tally.shaky.join("/")}) — a solid story is believed more`, Math.abs(tally.solid[2] / 9000 - D.VERDICT.solid[1][2]) < 0.025 && Math.abs(tally.shaky[0] / 9000 - D.VERDICT.shaky[1][0]) < 0.025 && tally.solid[0] < tally.shaky[0]);
    let benchOk = true;
    for (let i = 0; i < 400; i++) { const x = { id: "b" + i, size: 3, solid: true, d0: 5 }; if (R.verdict(x) === "aside") { const h = R.hearDay(x); if (!(R.benched(x, h) && R.benched(x, h + D.STORY.benched - 1) && !R.benched(x, h + D.STORY.benched))) benchOk = false; } }
    t.check(`"steps aside" = benched ${D.STORY.benched} days from the hearing`, benchOk);

    // ── the front page ──
    const small = { id: "a", who: "ostrow", size: 1, solid: true, clock: "w", d0: 100, back: null };
    const big = { id: "b", who: "feffer", size: 3, solid: true, clock: "p", d0: 7, back: null };
    t.check("the front page is the hottest story", R.front([small], { w: 100, p: 6 }) === small && R.front([small, big], { w: 100, p: 7 }) === big);
    t.check("nothing on page one once everything is cold", R.front([small], { w: 140, p: 0 }) === null);

    // ── GOLDEN RULE 5 › Corruption may pay — sized against the measured decent honest hour (money-benchmark: 951) ──
    const N = 60000, H = R.honestPerFind();
    t.check(`the bar: a decent honest hour = ${D.PAY.honestHour}; a piece of dirt costs ~${D.PAY.findHours} h → ${H}`, D.PAY.honestHour === 900 && H > 0);
    const honest = R.simulate(d => (d.solid ? "tip" : "keep"), N, rnd);
    const tipAll = R.simulate(() => "tip", N, rnd);
    const rival = R.simulate(() => "rival", N, rnd);
    const hush = R.simulate(() => "hush", N, rnd);
    t.check(`the honest path (tip what has a paper, keep rumours): ${honest.perFind.toFixed(0)} a find — never a loss, about the honest half-hour it costs her (${H})`, honest.perFind > 0.9 * H && honest.perFind < 1.25 * H && honest.losses === 0);
    const bigD = { who: "marxdani", size: 3, solid: true }, smallD = { who: "pinchas", size: 1, solid: true };
    t.check(`a solid tip to Yenta pays ${R.feeOf("tip", smallD)}–${R.feeOf("tip", bigD)} and never loses`, R.feeOf("tip", bigD) <= 1500 && R.feeOf("tip", { who: "marxdani", size: 1 }) >= 500 && R.ev("tip", bigD) === R.feeOf("tip", bigD));
    t.check(`bigger people pay more (the mayor ${R.feeOf("hush", bigD)} vs the inspector ${R.feeOf("hush", { who: "pinchas", size: 3 })})`, R.feeOf("hush", bigD) > R.feeOf("hush", { who: "pinchas", size: 3 }));
    t.check(`selling to the rival ≈ 1,000–2,300 for the bigD ones (${R.feeOf("rival", { who: "gelt", size: 1 })}–${R.feeOf("rival", bigD)}), 1 in 5 the first time`, R.feeOf("rival", { who: "gelt", size: 1 }) >= 1000 && R.feeOf("rival", bigD) <= 2300 && R.odds("rival", 0) === 0.2);
    t.check(`hush money is a real SCORE for the big ones (${R.feeOf("hush", { who: "gelt", size: 1 })}–${R.feeOf("hush", bigD)} ≈ 2–4 honest hours), about 1 in 4 the first time`, R.feeOf("hush", { who: "gelt", size: 1 }) >= 1500 && R.feeOf("hush", bigD) <= 4 * D.PAY.honestHour && R.odds("hush", 0) > 0.2 && R.odds("hush", 0) < 0.3);
    let firstOk = true, againOk = true;
    for (const who of Object.keys(D.OFFICIALS)) for (let sz = 1; sz <= 3; sz++) for (const how of ["rival", "hush"]) {
      const d = { who, size: sz, solid: true }, e0 = R.ev(how, d, 0), e2 = R.ev(how, d, how === "hush" ? 2 : 3);
      if (!(e0 > 0.5 * H && e0 < 5 * H)) firstOk = false;
      if (!(e2 < 0)) againOk = false;
    }
    t.check("the FIRST crooked use this month pays, small ones about the half hour they cost, the mayor's a real score", firstOk);
    t.check("a habit (the third hush, the fourth sale in a month) LOSES on average", againOk);
    const bust = R.useDirt("hush", bigD, 0, 0.01, 0.5);
    t.check(`a bust scales with the take (${bust.fine} for a ${R.feeOf("hush", bigD)} score) + EXTORTION + her name in the paper`, bust.fine === Math.round(R.feeOf("hush", bigD) * D.PAY.hush.bust) && bust.charge && bust.named);
    t.check(`tipping rumours too is a visible gamble that costs on average (${tipAll.perFind.toFixed(0)} a find < honest ${honest.perFind.toFixed(0)})`, tipAll.perFind < honest.perFind);
    t.check(`selling to the rival every time LOSES on average (${rival.perFind.toFixed(0)} a find; worst ${rival.worst})`, rival.perFind < 0 && rival.losses > N * 0.2);
    t.check(`hush money every time LOSES on average (${hush.perFind.toFixed(0)} a find; worst ${hush.worst})`, hush.perFind < 0 && hush.losses > N * 0.3);
    // 👤👤👤 the three players (ci/paywell): one hush a month + the rest to the paper · a few a month · every time
    const careful = R.simulate((d, u) => (u.hush < 1 && d.size >= 2 ? "hush" : d.solid ? "tip" : "keep"), N, rnd), careless = R.simulate((d, u) => (u.hush + u.rival < 4 ? (d.size >= 2 ? "hush" : "rival") : "keep"), N, rnd);
    t.check(`👤 careful (one hush a month, the rest to the paper) ${careful.perFind.toFixed(0)} a find > honest ${honest.perFind.toFixed(0)} · careless ${careless.perFind.toFixed(0)} is behind · every time ${hush.perFind.toFixed(0)}`, careful.perFind > 1.05 * honest.perFind && careful.perFind > 1.1 * H && careless.perFind < H && careless.perFind > -H);
    const od = [0, 1, 2, 4, 8, 20].map(u => R.odds("hush", u));
    t.check(`no cap — the odds grow with use (hush ${od.map(x => x.toFixed(2)).join(" → ")}), to a ceiling below certain`, od.every((v, i) => !i || v >= od[i - 1]) && od[od.length - 1] <= D.PAY.cap && od[od.length - 1] < 1);
    t.check("nothing crooked is riskless (each has a real chance of going wrong the first time)", R.odds("rival", 0) >= 0.2 && R.odds("hush", 0) >= 0.25);
    // a CEO story moves his ticker: the world's story can never be known before it breaks (no sure profit from the date seed)
    let ahead = false;
    for (let day = 0; day < 6000; day++) for (const st of R.worldStories(day)) if (st.d0 > day) ahead = true;
    t.check("the world's stories are only visible from the day they break (the price moves when the town can know; knowing earlier = a leak she trades on = finance's insider trading)", !ahead);
    // More never makes less: the honest path's running total never goes down, each find adds ≥ 0
    let tot = 0, mono = true;
    for (let i = 0; i < 400; i++) { const d = { size: 1 + (i % 3), solid: i % 2 === 0 }; const r = R.useDirt(d.solid ? "tip" : "keep", d, 0, rnd(), rnd()); const nt = tot + r.paid - r.fine; if (nt < tot) mono = false; tot = nt; }
    t.check(`more honest finds never make less (total after 400: ${tot})`, mono && tot > 0);
    const r1 = R.useDirt("hush", { size: 2, solid: true }, 0, 0.01, 0.5), r2 = R.useDirt("hush", { size: 2, solid: true }, 0, 0.99, 0.5);
    t.check("hush money gone wrong: a fine, a charge, and the story runs with HER name; gone right: coins, no story", r1.fine > 0 && r1.charge && r1.runs && r1.named && r2.paid > 0 && !r2.runs && !r2.named);
    const k = R.useDirt("keep", { size: 3, solid: true }, 0, 0.5, 0.5);
    t.check("keeping it: no coins, no story, trusted", k.paid === 0 && !k.runs && k.trusted);
  },
};
