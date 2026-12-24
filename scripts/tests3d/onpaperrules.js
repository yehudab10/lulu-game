// 📄 An apartment on paper, the arithmetic (roadmap 111 · 11, ci/il-sea): three buyers over a long run; nothing pays while she does nothing;
// every bad deal can be seen before it goes bad; the seventh floor with no permit is a gamble that loses.
module.exports = {
  name: "onpaperrules", viewport: { width: 320, height: 240 }, query: "&enable=onpaper",
  async run(t) {
    const r = await t.L(`(async () => {
      const R = await import("./js/features/onpaper/rules.js"), D = await import("./js/features/onpaper/data.js"), T = D.TUNE, out = {};
      out.sim = Object.fromEntries(Object.entries(R.PLAYERS).map(([k, P]) => { const a = R.simulate(P, { runs: 150 }), b = R.simulate(P, { runs: 150, seed: 991 }); return [k, { per: Math.round((a.per + b.per) / 2), once: Math.round((a.once + b.once) / 2), perHour: Math.round((a.perHour + b.perHour) / 2), mins: Math.round(a.mins), days: +a.days.toFixed(1), lost: +a.lost.toFixed(2) }]; }));
      out.shares = +(T.deposit + T.floors * T.floor + T.keys).toFixed(4);
      // nothing pays while she does nothing: bought and left alone, and sold on the spot
      const p = R.blank("a"); p.kind = "solid"; p.goneAt = 99; R.buy(p, false); out.idle = R.worth(p, { haggle: "good" }) - p.paid; const w0 = R.worth(p); out.same = w0 === R.worth(p);
      // each floor won is worth a little more to somebody; each fault less
      const gains = []; let prev = R.worth(p) - p.paid; for (let i = 0; i < T.floors; i++) { R.floor(p, true); R.settle(p, "fix"); const g = R.worth(p) - p.paid; gains.push(g - prev); prev = g; } out.gains = gains; p.flaws = [1, 2]; out.flaw = R.worth(p, { found: 2 }) < R.worth(p, { found: 1 }) && R.worth(p, { found: 1 }) < R.worth(p);
      // a floor lost to the holidays costs nothing today and a little at the keys
      const q = R.blank("b"); q.goneAt = 99; R.buy(q, false); out.lost = R.floor(q, false); q.f = T.floors; const d0 = R.due(q); q.late = 0; out.late = d0 > R.due(q);
      // the deals: how many of each; the bad one shows its suitcase before he goes; the bank's paper gives it back
      const n = { solid: 0, thin: 0, gone: 0 }; let seen = 0, gone = 0, tan = 0; for (let i = 0; i < 4000; i++) { const b = R.blank("s" + i); n[b.kind]++; if (b.kind === "gone") { gone++; if (R.signs(b).tan) tan++; b.f = b.goneAt - 1; const s = R.signs(b); if (s.bags && s.crew === 1 && !s.crane) seen++; } else if (R.signs(b).bags || R.signs(b).tan) seen = -1e9; } out.kinds = n; out.seen = seen / gone; out.tan = tan / gone; out.first = [1, 2, 3, 4, 5].every(i => R.blank("f" + i, true).kind === "thin");
      const g = R.blank("g"); g.kind = "gone"; g.goneAt = 3; R.buy(g, true); g.f = 3; R.floor(g, true); out.back = [R.worth(g) / g.paid, (g.bank = false, R.worth(g) / g.paid)];
      // the seventh floor: expected value a coin put in, by paper
      const ev = k => { const pd = T.extra.down[k]; return (1 - pd) * T.extra.worth - pd * (T.extra.cost + T.extra.fine); }; out.ev = { none: ev("none"), homemade: ev("homemade"), real: ev("real") * T.price[0] - T.permit };
      out.excuses = D.EXCUSES.every(x => x.o.length === 3 && x.a >= 0 && x.a < 3 && x.y) && new Set(D.EXCUSES.map(x => x.x)).size === 12; out.words = (JSON.stringify(D).match(/border|army|arab|jew[^e]|bikini|\\bbet\\b|black|settle/gi) || []);
      return out; })()`), S = r.sim;
    console.log("   " + Object.entries(S).map(([k, v]) => `${k}: ${v.per} a building (${v.perHour}/h played, ${v.mins} min over ${v.days} days, ${Math.round(v.lost * 100)} % lost coins)`).join("\n   "));
    t.check("careful: clearly ahead, once and over a long run", S.careful.per > 380 && S.careful.once > 380 && S.careful.lost < 0.15, JSON.stringify(S.careful));
    t.check("…about a good hour at home, not more", S.careful.perHour > 894 && S.careful.perHour < 1450, String(S.careful.perHour));
    t.check("careless: about even", Math.abs(S.careless.per) < 200, String(S.careless.per)); t.check("greedy: loses", S.greedy.per < -120 && S.greedy.lost > 0.5, JSON.stringify(S.greedy));
    t.check("deposit + floors + keys = the price", r.shares === 1, String(r.shares)); t.check("bought and left alone it's worth less than she paid, and it stays so", r.idle < 0 && r.same, String(r.idle));
    t.check("every floor she wins adds a little", r.gains.every(g => g > 0), r.gains.join()); t.check("a found fault takes some off", r.flaw); t.check("a day lost: free today, a little at the keys", r.lost === 0 && r.late);
    t.check("one deal in five or so goes bad, and every one of them shows it first", r.kinds.gone / 4000 > 0.15 && r.kinds.gone / 4000 < 0.3 && r.seen === 1 && r.tan === 1, JSON.stringify([r.kinds, r.seen])); t.check("her first hole is never the vanishing kind", r.first);
    t.check("the bank's paper gives nearly all of it back; without it a third", r.back[0] > 0.9 && r.back[1] < 0.45, r.back.join()); t.check("the seventh floor on nobody's paper loses on average; with a real permit it pays", r.ev.none < 0 && r.ev.homemade < 0 && r.ev.real > 0, JSON.stringify(r.ev));
    t.check("twelve excuses, each with one good answer; words that belong here", r.excuses && !r.words.length, r.words.join());
  },
};
