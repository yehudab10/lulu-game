// 🫱 HER TENANTS + MRS. LUXENBAUM, pure (features/landlady/rules.js + the data — ci/polish-connect), in Node, seconds.
//   one thing a played day, never two waiting · every story told to its end · the data is whole · no coin out of an auction
module.exports = {
  name: "landladyrules",
  viewport: { width: 640, height: 400 },
  query: "",
  async run(t) {
    const path = require("path"), url = require("url"), dir = path.join(__dirname, "..", "..", "3d", "js", "features");
    const imp = f => import(url.pathToFileURL(path.join(dir, f)).href);
    const R = await imp("landlady/rules.js"), P = await imp("landlady/people.js"), V = await imp("landlady/rival.js"), D = await imp("realestate/data.js");
    const T = R.TUNE, JOBS = ["drip", "fuse", "goat", "crib", "paint"];

    // ── the data ──
    t.check("every tenant the realtor can find has a story, and every story a tenant", D.TENANTS.every((x, i) => P.PEOPLE[i]) && Object.keys(P.PEOPLE).every(k => D.TENANTS[k]));
    const Q = {}; { const src = require("fs").readFileSync(path.join(dir, "landlady/posts.js"), "utf8").replace(/^import .*$/m, "const ctx = {};").replace(/export /g, ""); Object.assign(Q, new Function(src + "; return POSTS;")()); }      // (posts.js reads the live game: its words are checked without it)
    t.check("a shop, a machine, a company, the mayor's chair and fame each bring somebody", Object.keys(Q).length === 5 && Object.values(Q).every(p => p.has && p.at && p.look && p.last && p.story.length >= 3));
    const tales = require("fs").readFileSync(path.join(dir, "connect/tales.js"), "utf8");
    const all = Object.entries(Object.assign({}, P.PEOPLE, Q)).flatMap(([w, p]) => p.story.map(c => ({ w, c })));
    const bad = all.filter(({ c }) => !(c.id && c.sms && c.porch && (c.job ? JOBS.includes(c.job) && c.in && c.done && c.bucket : c.q && c.a.length && c.a.every(([l, x]) => l && x.say && l.length <= 34))));
    t.check(`${all.length} chapters: each has its text, its door, and its end`, !bad.length, bad.map(x => x.w + ":" + x.c.id).join());
    const long = all.flatMap(({ w, c }) => [c.sms, c.porch, c.in, c.done, c.bucket, c.q].concat((c.a || []).map(a => a[1].say)).filter(l => l && l.length > 170).map(l => w + ":" + l.slice(0, 30)));
    t.check("no line is a speech (≤ 170 characters)", !long.length, long.join(" | "));
    t.check("somebody can always say no: every choice has a free answer", all.every(({ c }) => !c.a || c.a.some(([, x]) => !x.cost)) && Object.values(V.MOVES).every(m => m.a.some(([, x]) => !x.cost)));
    const told = all.flatMap(({ c }) => (c.a || []).map(([, x]) => x.tale)).filter(Boolean).filter(k => !new RegExp(`\\b${k}: "`).test(tales));
    t.check("every tale they leave behind has its words in connect/tales.js", !told.length, told.join());
    t.check("the handyman has a price for every job", JOBS.every(j => P.HANDYMAN.cost[j] > 0 && P.ASK.leave[j]));

    // ── a landlady of ten, 120 played days ──
    const run = answer => {
      const homes = {}, seen = {}; let open = null, last = "", asked = 0, most = 0, left = 0;
      for (let i = 0; i < 9; i++) homes["h" + i] = R.blankHome(i, 0);
      const rival = { n: 0, next: T.rivalFirst, warm: 0, lost: 0, last: "" }; let peace = 0;
      for (let d = 1; d <= 120; d++) {
        if (!open) {
          const p = R.pickNext({ day: d, homes, chapters: w => P.PEOPLE[w].story.length, rival: { on: !peace, next: rival.next }, last });
          if (!p) continue;
          open = p; last = p.kind; asked++;
        }
        most = Math.max(most, open ? 1 : 0);
        if (open.kind === "rival") {
          const id = R.rivalMove(rival, { poach: 1, sign: 1, rumor: 1, auction: 1, offer: 1 }, "s"); seen[id] = (seen[id] || 0) + 1;
          if (id === "auction") rival.lost++;
          if (id === "peace") peace = d;
          rival.n++; rival.last = id; rival.next = d + T.rivalGap; open = null; continue;
        }
        const h = homes[open.home], r = R.settle(h, P.PEOPLE[h.who].story.length, answer, d); open = null;
        if (r === "left") { left++; delete homes[Object.keys(homes).find(k => homes[k] === h)]; }
      }
      return { asked, left, peace, seen, homes };
    };
    const good = run(1), cold = run(-1);
    t.check(`a good landlady: all nine stories told, nobody leaves (${good.asked} days with somebody at a door)`, !good.left && Object.values(good.homes).every(h => h.ch === P.PEOPLE[h.who].story.length && h.mood >= 3));
    t.check(`Mrs. Luxenbaum came ${Object.values(good.seen).reduce((a, b) => a + b, 0)} times, and it ENDED (played day ${good.peace})`, good.peace > 10 && good.peace < 60 && good.seen.auction >= 3 && good.seen.tape === 1, JSON.stringify(good.seen));
    t.check(`a cold one loses them (${cold.left} of 9), one after the other, never all at once`, cold.left === 9);
    t.check("the first visit is the tape measure; kindness ends it too", R.rivalMove({ n: 0 }, {}) === "tape" && R.rivalMove({ n: 5, lost: 0, warm: T.rivalWarm }, { sign: 1 }) === "peace");

    // ── the auction: no coin comes out of it ──
    let min = 9, max = 0, pearls = 0, n = 0, over = 0;
    for (let i = 0; i < 3000; i++) {
      const v = 5000 + (i % 40) * 600, lim = R.rivalLimit(v, "h" + i); let bid = Math.round(v * T.from / 10) * 10, a;
      for (let k = 0; k < 40 && (a = R.rivalBid(bid, v, lim)); k++) { if (a.pearls) pearls++; if (R.overpaid(a.bid, v)) over++; bid = Math.round((a.bid + v * T.step) / 10) * 10; }
      n++; min = Math.min(min, bid / v); max = Math.max(max, bid / v);
    }
    t.check(`she always goes home in the end: a house is won for ${min.toFixed(2)}–${max.toFixed(2)} × its value`, min >= T.from - 0.01 && max < 1.5);
    t.check("no faucet: won at the cheapest and sold through the realtor on the best day still loses", (1 - D.SALE.fee) * 1.035 / 0.965 <= T.from + 1e-9, String((1 - D.SALE.fee) * 1.035 / 0.965));
    t.check("no faucet: bought on the worst day, sold to HER on the best, is no living", T.offerShare * 1.035 / 0.965 < 1.03);
    t.check(`her pearls give her away (${(pearls / n).toFixed(2)} bids an auction), and she can be talked into too much`, pearls / n > 0.5 && over > 0);
  },
};
