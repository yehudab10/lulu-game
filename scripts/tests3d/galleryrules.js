// 📉 What art is worth (ci/gallery): pure rules, played 20,000 times a plan. No plan makes coins on average (golden rule 5), a lucky piece does.
module.exports = {
  name: "galleryrules", query: "&enable=gallery",
  async run(t) {
    const r = await t.page.evaluate(async () => {
      const M = await import("/3d/js/features/gallery/rules.js"), rng = s => () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
      const PLANS = { "sell at once": () => "nu", "the rival, at once": (v, s, o) => (o != null ? "rival" : null), "wait for a good offer (95 %)": (v, s, o) => (o != null && o > 0.95 ? "rival" : null), "keep it 40 steps": (v, s, o) => (s >= 40 && o != null ? "rival" : null), "sell when it doubled": (v, s, o) => (v >= 2 && o != null ? "rival" : s > 300 ? "nu" : null), "sell when it's up 20 %, or down to half": (v, s, o) => ((v >= 1.2 || v < 0.5) && o != null ? "rival" : null), "doubled AND a good offer": (v, s, o) => (v >= 2 && o > 0.9 ? "rival" : s > 390 ? "nu" : null), "never let go": () => null };
      const out = {}; for (const [k, p] of Object.entries(PLANS)) { const R = rng(7 + k.length); let sum = 0, win = 0, best = 0; const N = 20000; for (let i = 0; i < N; i++) { const x = M.life(p, R); sum += x; if (x > 1) win++; best = Math.max(best, x); } out[k] = { mean: +(sum / N).toFixed(3), win: +(win / N).toFixed(3), best: +best.toFixed(2) }; }
      let eat = 0; const R = rng(3); for (let i = 0; i < 20000; i++) eat += M.eatV(1, R()); return { mean: M.mean(), out, eat: eat / 20000, sameAsk: M.nuOffer(10000, 4, 9) === M.nuOffer(10000, 4, 9), heads: M.NEWS.every(n => n.head.includes("{A}") && n.head.length < 62) };
    });
    console.log(JSON.stringify(r.out)); t.check("the news averages under 1", r.mean < 1 && r.mean > 0.93, r.mean.toFixed(3)); t.check("no plan makes coins on average", Object.values(r.out).every(p => p.mean < 0.98), JSON.stringify(Object.fromEntries(Object.entries(r.out).map(([k, p]) => [k, p.mean])))); t.check("a lucky one wins: some lives end above what she paid", r.out["sell when it doubled"].win > 0.15 && r.out["sell when it doubled"].best > 2, JSON.stringify(r.out["sell when it doubled"])); t.check("eating the kugel isn't a business", r.eat < 1, r.eat.toFixed(3)); t.check("asking him again gets the same answer", r.sameAsk); t.check("the critic's headlines fit a front page", r.heads);
  },
};
