// 🏚️ WRECKS, THE ARITHMETIC AND THE WORDS, pure (features/wrecks/rules.js + data + people; roadmap 105 A), in Node, seconds.
//   careful comes out ahead, careless about even, greedy loses; the world runs out of wrecks, not a counter; whom she fixes it for decides the price; every line is whole
module.exports = {
  name: "wrecksrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), imp = f => import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", f)).href);
    const R = await imp("wrecks/rules.js"), D = await imp("wrecks/data.js"), P = await imp("wrecks/people.js"), BAR = 951, T = D.TUNE;
    const W = Object.fromEntries(Object.keys(R.PLAYERS).map(who => [who, R.simulate({ who, careers: 250 })])), n = k => Math.round(W[k].per), honest = BAR * W.careful.mins / 60;
    // ── every wreck that can fall down has every job it is made of, and a price that is a number, untouched or done ──
    { const bad = []; for (let i = 0; i < 400; i++) { const r = R.blank("x" + i, "seed" + i, i % 5); for (const j of R.jobsOf(r)) if (j !== "junk" && !r.ways[j]) bad.push(`${i}:${j}`); for (const b of r.buyers) if (!Number.isFinite(R.offer(r, b))) bad.push(`${i}:${b}`); { const k = R.kept(r); if (!Number.isFinite(k.worth) || !Number.isFinite(k.good)) bad.push(`${i}:kept`); } } t.check(`400 wrecks: no job missing, no price that isn't a number${bad.length ? " ✗ " + bad.slice(0, 4).join(", ") : ""}`, !bad.length); }
    // ── the three players, twelve wrecks in a row ──
    t.check(`careful: ${n("careful")} ahead a wreck (1,200–2,500), ≥ 1.1 × the ${Math.round(honest)} honest coins of its ~${W.careful.mins} minutes, under 3 honest hours`, W.careful.per > 1200 && W.careful.per < 2500 && W.careful.per > 1.1 * honest);
    t.check(`careless: about even (${n("careless")})`, W.careless.per < 1.1 * BAR * W.careless.mins / 60 + 60 && W.careless.per > -300);
    t.check(`greedy, painted over, back to back: loses (${n("greedy")}), and the twelfth more than the first (${Math.round(W.greedy.first)} → ${Math.round(W.greedy.last)})`, W.greedy.per < -300 && W.greedy.last < W.greedy.first);
    const four = R.simulate({ who: "careful", hours: 4, careers: 200 }); t.check(`playing four hours a day pays a little less each, never nothing (${Math.round(four.per)})`, four.per > 1000 && four.per <= W.careful.per + 60);
    t.check("nothing is capped: every step of being tired of her takes a little, never all", [0, 1, 2, 3, 5, 9, 30].every((h, i, L) => !i || (R.tired(h) <= R.tired(L[i - 1]) && R.tired(h) >= T.hot.floor)) && R.waitFor(3) > R.waitFor(0));
    // ── more work never makes it worth less ──
    let s = 9; const u = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; let bad = 0, up = 0, cheap = 1e9, dear = 0;
    for (let i = 0; i < 300; i++) { const r = R.blank("x", "w" + i); cheap = Math.min(cheap, r.ask); dear = Math.max(dear, r.ask); const b = r.buyers[0], B = R.bestFor(r, b), seen = [R.offer(r, b)]; for (const j in B.ways) { r.ways[j] = B.ways[j]; r.marks[j] = 1; seen.push(R.offer(r, b)); } r.kept = B.kept; r.out = r.junk.filter(k => !B.kept.includes(k)); seen.push(R.offer(r, b)); for (const m of D.ROOMS) { r.paint[m] = [B.color, 1]; seen.push(R.offer(r, b)); } for (const q of D.SLOTS) { r.put[q] = B.put[q]; seen.push(R.offer(r, b)); } for (let k = 1; k < seen.length; k++) if (seen[k] < seen[k - 1] - 15) bad++; if (seen[seen.length - 1] > r.ask) up++; if (R.quality(r, b) < 0.95 || R.taste(r, b) < 0.95) bad += 10; }
    t.check(`every job done the way the buyer likes it raises the offer, in 300 houses (${bad} exceptions); done right it always sells for more than the house cost (${up})`, bad === 0 && up === 300);
    t.check(`a first wreck is ${cheap}–${dear} coins`, cheap >= 1500 && dear <= 2900);
    // ── whom for ──
    let other = 0, mine = 0; for (let i = 0; i < 200; i++) { const r = R.blank("x", "t" + i), b = r.buyers[0], c = r.buyers[1], B = R.bestFor(r, b); Object.assign(r.ways, B.ways); r.kept = B.kept; r.out = r.junk.filter(k => !B.kept.includes(k)); for (const m of D.ROOMS) r.paint[m] = [B.color, 1]; r.put = B.put; mine += R.offer(r, b); other += R.offer(r, c); }
    t.check(`the same house: ${Math.round(mine / 200)} from the one it was made for, ${Math.round(other / 200)} from somebody else`, mine > other * 1.25);
    t.check("cousin Fishel never pays more than somebody who looks and likes it, and a house nobody touched sells at a loss", (() => { for (let i = 0; i < 200; i++) { const r = R.blank("x", "g" + i); if (R.getzel(r) >= r.ask || r.buyers.some(b => R.offer(r, b, { haggle: "good" }) > r.ask + 250)) return false; } return true; })());
    // ── cover-ups ──
    const r = R.blank("x", "cover"); r.kind = 0; r.ways = { carpet: "wood", wall: "broom", leak: "painted", lights: "steady" }; r.marks = { carpet: 1, wall: 1, leak: 1, lights: 1 };
    t.check("paint over a leak looks almost dry at the open house, and isn't: kept, it's worth what it is", R.jobQ(r, "leak") === 0.85 && R.jobQ(r, "leak", null, true) === 0 && R.covers(r).length === 2 && R.pBack(1) > 0.5 && R.pBack(2) > R.pBack(1) && R.pBack(0) === 0);
    r.found = { leak: 1 }; t.check("…and once somebody knocked on it, everybody knows", R.jobQ(r, "leak") === 0);
    // ── kept ──
    const k = R.blank("x", "keep"), B0 = R.kept(k); for (const j in k.ways) { k.ways[j] = Object.entries(D.JOBS[j].ways).sort((a, b) => b[1] - a[1])[0][0]; k.marks[j] = 1; } k.out = k.junk.slice(); for (const m of D.ROOMS) k.paint[m] = ["oat", 1]; for (const q of D.SLOTS) k.put[q] = Object.keys(D.THINGS[q].o)[0]; const K = R.kept(k), RE = await imp("realestate/data.js");
    t.check(`kept: worth ${B0.worth} as it was, ${K.worth} fixed, and it rents at ${K.good} × an ordinary house of that price (${Math.round(K.worth * RE.RENT.share * K.good)} a day)`, K.worth > B0.worth + 1200 && K.good > 1.7 && K.good <= 2);
    t.check("keeping it to sell through the realtor is never the better sale", (() => { for (let i = 0; i < 200; i++) { const q = R.blank("x", "k" + i), b = q.buyers[0], W2 = R.bestFor(q, b); Object.assign(q.ways, W2.ways); q.kept = W2.kept; q.out = q.junk.filter(x => !W2.kept.includes(x)); for (const m of D.ROOMS) q.paint[m] = [W2.color, 1]; q.put = W2.put; if (R.kept(q).worth * 1.035 * (1 - RE.SALE.fee) >= R.offer(q, b)) return false; } return true; })());
    // ── the words ──
    const L = []; const walk = (o, p) => { if (typeof o === "string") L.push([p, o]); else if (o && typeof o === "object") for (const q in o) if (!/^(colors|key|color|emoji|mate|likes|hates|fine)$/.test(q)) walk(o[q], p + "." + q); }; for (const q of ["BUYERS", "GETZEL", "SELLER", "REALTOR", "HER", "PINSKY", "SHIRLEY", "PIGEON", "WIRES", "UNDER", "BACK", "HEARD"]) walk(P[q], q); walk(D.JUNK, "JUNK");
    const odd = L.filter(([p, l]) => /undefined|\bTODO\b|—|–/.test(l) || l.length > 210); t.check(`${L.length} lines: whole, short, no dashes${odd.length ? " ✗ " + odd.slice(0, 4).map(x => x.join(": ")).join(" | ") : ""}`, L.length > 200 && !odd.length);
    const need = Object.entries(P.BUYERS).flatMap(([id, B]) => [B.pop.length === 2 && B.sum.length === 3 && B.deal.a.length === 3 && ["good", "plain", "bad"].every(x => B.deal.a.some(a => a[1] === x)) && B.door && B.back ? null : id, ...Object.keys(B.likes).concat(Object.keys(B.hates || {})).filter(f => f !== "k:door" && !B.tour[f] && !/^(tubout|box|k:|cousins|tubin|dry|walls|soft|plain|wood|drip|open|dark|steady)/.test(f)).map(f => `${id}: no word about ${f}`)]).filter(Boolean);
    t.check(`everybody has two hints, three answers and a word for what they care about${need.length ? " ✗ " + need.join(", ") : ""}`, !need.length);
    const tags = new Set([...Object.values(D.COLORS).map(c => c.tag), ...Object.values(D.THINGS).flatMap(s => Object.values(s.o).flatMap(o => o.tags)), ...Object.values(D.JOBS).flatMap(j => Object.keys(j.ways || {})), "carp", ...Object.keys(D.JUNK).map(x => "k:" + x)]);
    t.check("…and wants only things that exist", Object.values(P.BUYERS).every(B => Object.keys(B.likes).concat(Object.keys(B.hates || {}), Object.keys(B.fine || {}), Object.keys(B.tour)).every(f => tags.has(f))));
  },
};
