// 🐐 RICH PEOPLE'S CRIMES, pure (features/richcrime/rules.js + data.js), in Node, seconds: the hours a fine is worth, what buying herself out
// costs, Lola's odds; NOTHING HERE PAYS (golden rule 5); every line short enough, in American, and no road without a way out.
module.exports = {
  name: "richcrimerules", viewport: { width: 640, height: 400 }, query: "",
  async run(t) {
    const path = require("path"), url = require("url"), dir = path.join(__dirname, "..", "..", "3d", "js", "features"), imp = f => import(url.pathToFileURL(path.join(dir, f)).href);
    const R = await imp("richcrime/rules.js"), D = await imp("richcrime/data.js");

    // ── 🦺 the vest ──
    const hs = [10, 40, 80, 150, 250, 400].map(f => R.hoursFor(f));
    t.check(`a bigger fine is never fewer hours, 8 to 20 (${hs})`, hs.every((h, i) => h >= 8 && h <= 20 && (!i || h >= hs[i - 1]))); t.check("a longer file is more hours", R.hoursFor(80, 4) > R.hoursFor(80, 0));
    t.check("buying herself out: the whole fine at 0, always less after an hour, never more than the fine", R.buyOut(120, 12, 0) === 120 && [...Array(12)].every((_, i) => R.buyOut(120, 12, i + 1) < R.buyOut(120, 12, i) || i === 11));
    t.check("nobody turning up: nothing, then a letter, then a charge", R.lateness(0) === "" && R.lateness(D.VEST.late) === "late" && R.lateness(D.VEST.skipped) === "skipped");
    // ── 👯 Lola ──
    t.check("Lola is dearer every time", [0, 1, 2, 3].every(n => R.lolaPrice(12, n + 1) > R.lolaPrice(12, n)));
    for (const how of ["nice", "quiet", "me"]) { const c = {}; for (let i = 0; i < 5000; i++) { const f = R.lolaFate(how, i / 5000); c[f] = (c[f] | 0) + 1; } t.check(`told to be "${how}": more than one ending (${JSON.stringify(c)})`, Object.keys(c).length >= 3 && Object.values(c).every(n => n > 200)); }
    const photo = n => { let c = 0; for (let i = 0; i < 5000; i++) if (R.lolaFate("quiet", i / 5000, n) === "photo") c++; return c; }; t.check("the paper is likelier every time", photo(1) > photo(0) && photo(4) > photo(1));
    t.check("a bluff wears out, and never quite to nothing", ["sisters", "fake", "back"].every(w => R.bluffP(w, 0) > R.bluffP(w, 2) && R.bluffP(w, 20) >= D.LOLA.bluff.min && R.bluffP(w, 0) < 0.75));
    for (const f of [40, 90, 160, 300]) { const c = R.costs(f); t.check(`a fine of ${f}: the vest costs nothing, Lola costs coins (${Math.round(c.lola)}) — neither pays`, c.vest === 0 && c.lola > 0); }
    t.check("…she is worth a thought on a big fine, never on a small one, and never twice as good", R.costs(300).lola < 300 && R.costs(60).lola > 60 && R.costs(300, "quiet", 4).lola > R.costs(300).lola * 1.5);

    // ── 🐐 the island ──
    { let q = 7; const u = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, N = 1500; let most = 0; const avg = [];
        for (const n of [500, 2000, 10000, 60000]) for (const days of [1, 5, 15, 40]) for (const how of ["pay", "deny"]) { let sum = 0; for (let i = 0; i < N; i++) { const b = R.simIsle(n, days, u, { how }); most = Math.max(most, b / n); sum += b; } avg.push(sum / N / n); }
        t.check(`🐐 hidden money never comes home bigger: at best ${(most * 100).toFixed(1)} %, on average ${(100 * avg.reduce((a, b) => a + b, 0) / avg.length).toFixed(1)} %`, most < 0.9 && avg.every(a => a < 0.9)); }
    t.check("🐐 the more and the longer, the likelier it comes out; a leaky secretary and a goat full of paper help", R.dayP({ n: 20000, days: 3 }) > R.dayP({ n: 500, days: 3 }) && R.dayP({ n: 2000, days: 12 }) > R.dayP({ n: 2000, days: 1 }) && R.dayP({ n: 2000, days: 3, leak: 0.7 }) > R.dayP({ n: 2000, days: 3 }) && R.dayP({ n: 2000, days: 3, goat: true }) > R.dayP({ n: 2000, days: 3 }) && R.dayP({ n: 0, days: 30 }) === 0);
    { const c = {}; for (let i = 0; i < 4000; i++) { const w = R.outHow(i / 4000, { leak: 0.6 }); c[w] = (c[w] | 0) + 1; } t.check(`🐐 five ways out (${JSON.stringify(c)})`, Object.keys(c).length === 5); t.check("🐐 a goat who has the paper can't eat it again", ![...Array(400)].some((_, i) => R.outHow(i / 400, { goat: true }) === "ate")); }
    t.check("💼 paying up costs less than a judge does", [500, 2000, 20000].every(h => h - R.taxOn(h) > R.afterCourt(h, true))); t.check("💼 every other way gets worse, never to nothing", ["deny", "envelope", "goat"].every(w => R.wayP(w, 0) > R.wayP(w, 2) && R.wayP(w, 30) > 0 && R.wayP(w, 0) < 0.6));

    // ── ✉️ carrying (the owner, 2026-12-23: such jobs were too strict) — three players over a long run; a trip is about five minutes, 80 honest coins ──
    { let q = 11; const u = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, N = 6000, sim = o => R.simRun(N, u, o), neat = [0.75, 0.2, 0.05, 0], sloppy = [0.3, 0.35, 0.25, 0.1], HONEST = 80;
        for (const size of [0, 1, 2]) { const careful = sim({ size, hat: true, gap: 1200, bites: neat }), greedy = sim({ size, gap: 90, bites: sloppy }); t.check(`✉️ ${D.RUN.sizes[size][0]}: careful +${Math.round(careful)} a job, back to back ${Math.round(greedy)}`, careful > HONEST * 1.25 && greedy < 0); }
        const careless = sim({ size: 1, gap: 480, bites: sloppy }); t.check(`✉️ a careless one is about even (${Math.round(careless)})`, careless > -60 && careless < HONEST);
        t.check("✉️ greedy loses even with a hat and quick feet", [0, 1, 2].every(size => sim({ size, hat: true, gap: 90, bites: neat }) < 0)); t.check("✉️ caught hurts less than a job pays", [0, 1, 2].every(k => R.runFine(k) < R.runPay(k)));
        t.check("✉️ every bite costs, three are the lot; warmth cools by itself", R.runPay(1, 0) > R.runPay(1, 1) && R.runPay(1, 1) > R.runPay(1, 2) && R.runPay(1, 3) === 0 && Math.abs(R.coolRun(4, D.RUN.cool) - 2) < 1e-9 && R.runP(1, 0, true) < R.runP(1, 0, false) && R.runP(1, 3) > R.runP(1, 0)); }

    // ── 🎓 cousin Dudi ──
    { const h = { know: 5, act: "birds", gift: -1, said: 2 }, c = { sat: 1, act: "boat", clues: 0, gift: 2, said: 1 }; t.check(`🎓 the honest road is as good as the dear one (${R.deanP(h).toFixed(2)} / ${R.deanP(c).toFixed(2)}), and nobody gets in with nothing (${R.deanP({ gift: -1 }).toFixed(2)})`, R.deanP(h) > 0.8 && R.deanP(c) > 0.8 && R.deanP({ gift: -1 }) < 0.2);
        t.check("🎓 what she teaches him, a dearer gift and trying again all help; clues hurt", R.deanP({ know: 4, gift: -1 }) > R.deanP({ know: 2, gift: -1 }) && R.deanP({ sat: 1, gift: 1 }) > R.deanP({ sat: 1, gift: 0 }) && R.deanP({ know: 2, gift: -1, tries: 3 }) > R.deanP({ know: 2, gift: -1 }) && R.deanP({ sat: 1, act: "boat", clues: 3, gift: -1 }) < R.deanP({ sat: 1, act: "boat", clues: 0, gift: -1 }));
        t.check("🎓 nobody looks twice at an honest student; the more clues, the sooner they do", R.noticedP({ act: "birds" }) === 0 && R.noticedP({ sat: 1, act: "boat", clues: 3 }) > R.noticedP({ sat: 1, act: "boat", clues: 0 })); t.check("🎓 studying is what makes a professor", R.wonderP({ know: 5 }) > R.wonderP({ know: 1 }) && R.wonderP({ know: 3 }) > R.wonderP({ sat: 1, act: "boat" })); t.check("📓 every question has one answer that sticks", D.DUDI_L.quiz.length > D.DUDI.ask && D.DUDI_L.quiz.every(q => q.a.length === 3 && q.a[q.right])); }

    // ── the words ──
    const lines = [], walk = (o, k) => { if (typeof o === "string") lines.push([k, o]); else if (typeof o === "function") { try { const s = o(9, 9, "x"); (Array.isArray(s) ? s : [s]).forEach(x => typeof x === "string" && lines.push([k, x])); } catch (e) { /* needs more */ } } else if (o && typeof o === "object") for (const q of Object.keys(o)) walk(o[q], k + "." + q); };
    for (const k of Object.keys(D)) walk(D[k], k);
    const long = lines.filter(([, l]) => l.replace(/\*[^*]*\*/g, "").length > 235); t.check(`${lines.length} lines, none of them a speech`, !long.length, long.map(l => l[0]).join());
    t.check("nothing holy, nobody's child, in any of it", !lines.some(([, l]) => /\b(torah|shul|rabbi|rebbe|tefillin|mezuzah|G-d|God|baby|toddler)\b/i.test(l)), lines.filter(([, l]) => /\b(torah|shul|rabbi|rebbe|God|baby)\b/i.test(l)).map(l => l[0]).join());
    const all = require("fs").readdirSync(path.join(dir, "richcrime")).map(f => [f, require("fs").readFileSync(path.join(dir, "richcrime", f), "utf8")]);
    t.check("no file here ever adds a coin on its own (her own hidden money, and the pay for a job)", all.every(([f, s]) => !/addCoins\(|\.coins\(/.test(s) && (/^(hidden|run)\.js$/.test(f) || !/wallet\.add\(/.test(s))));
  },
};
