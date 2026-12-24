// 🧰 OUT TO WORK, THE ARITHMETIC AND THE WORDS, pure (features/outwork/rules.js + data.js; roadmap 105 B), in Node, a second.
//   more is never less in all; the same people soon after pay less, and never nothing; badly done pays little; nothing pays without her; every line is whole
module.exports = {
  name: "outworkrules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), imp = f => import(url.pathToFileURL(path.join(__dirname, "..", "..", "3d", "js", "features", f)).href);
    const R = await imp("outwork/rules.js"), D = await imp("outwork/data.js"), Y = await imp("yacht/data.js"), C = await imp("chopper/data.js"), T = D.TUNE;
    for (const k of R.KINDS) {
      t.check(`${k}: a perfect go ${R.fair(k)}, badly ${R.pay(k, 0)}, and it takes ${T.mins[k]} minutes`, R.fair(k) >= 300 && R.fair(k) <= 480 && R.pay(k, 0) < R.pay(k, 0.5) && R.pay(k, 0.5) < R.pay(k, 1) && R.pay(k, 0) > 0);
      let last = 0, sum = 0, ok = true; for (let n = 0; n < 60; n++) { const p = R.fair(k, n); if (p < 1 || (n && p > last)) ok = false; last = p; sum += p; } t.check(`${k}: the sixtieth in a row pays less than the first, never nothing (${R.fair(k)} → ${last})`, ok && last < R.fair(k) * 0.1);
    }
    let bad = ""; for (const h of [1, 2, 4, 8]) { let was = 0, per = 1e9; for (const n of [1, 2, 3, 4, 6, 8, 12, 20]) { const r = R.simulate({ per: n, hours: h }); if (r.perDay <= was || r.perGo >= per) bad += ` ${h}h×${n}`; was = r.perDay; per = r.perGo; } } t.check(`more goes a day: more coins in all, a little less each${bad ? " ✗" + bad : ""}`, !bad);
    for (const k of R.KINDS) { const r = R.simulate({ kinds: [k], per: Math.round(60 / T.mins[k]), hours: 1, q: 1, extra: 2 }), n = Math.round(r.perGo / T.mins[k] * 60); t.check(`${k}, nothing else, the whole hour, every day: ${n} an hour, under the honest bar (951)`, n < 951); }
    { let was = 0, one = 1e9, ok = true; for (let n = 3; n <= 13; n++) { const p = R.fair("parade", 0, n - 3); if (p < was || p - was > one + 1) ok = false; if (n > 3) one = Math.max(1, p - was); was = p; } t.check("the parade: a car more is never less", ok); }
    const S = { boat: 3 }; R.forget(S, T.half); t.check("half forgotten in two hours of play", Math.abs(S.boat - 1.5) < 0.01); for (let i = 0; i < 9; i++) R.forget(S, 0, 1); t.check("…and gone after a week", S.boat === 0);
    // the toys stay what they are: things that cost. Twice a day, every day, perfectly, doesn't pay for the crew
    const wk = k => 7 * R.simulate({ kinds: [k], per: 1, q: 1, hours: 2 }).perGo; t.check(`the ship still costs her: a week's dock + crew ${Y.KEEP.dock[0] + Y.KEEP.crew[0]}, a week of a perfect party every day ${Math.round(wk("boat"))}`, wk("boat") < Y.KEEP.dock[0] + Y.KEEP.crew[0]); t.check(`the helicopter: ${C.OWN.hangar} a day, its price ${C.OWN.price}: a perfect trip every day (${Math.round(R.simulate({ kinds: ["sky"], q: 1 }).perGo)}) doesn't even pay the hangar`, R.simulate({ kinds: ["sky"], q: 1 }).perGo < C.OWN.hangar);
    // the words
    const strings = [], walk = (o, p) => { if (typeof o === "string") strings.push([p, o]); else if (typeof o === "function") strings.push([p, String(o(3, 200))]); else if (o && typeof o === "object") for (const k in o) if (!/colors|color|key|emoji/.test(k)) walk(o[k], p + "." + k); }; for (const k of ["BOAT", "SKY", "FILM", "PARADE", "L"]) walk(D[k], k);
    const wrong = strings.filter(([p, s]) => /undefined|NaN|\*/.test(s) || s.length > 230 || /[’‘“”]/.test(s)).map(x => x[0]); t.check(`${strings.length} lines, each whole, none longer than two breaths${wrong.length ? " ✗ " + wrong.join(", ") : ""}`, strings.length > 100 && !wrong.length);
  },
};
