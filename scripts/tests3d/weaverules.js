// 🕸️ The connector on paper (ci/weave; pure, plays no page): the back page, the card, the flower, old saves, the words, and the one combination that could make odd jobs free.
const path = require("path"), U = p => "file://" + path.join(__dirname, "../../3d/js/features", p);
module.exports = {
  name: "weaverules", viewport: { width: 640, height: 400 }, query: "", async run(t) {
    const R = await import(U("weave/rules.js")), D = await import(U("weave/data.js")), G = await import(U("computer/gigrules.js")), E = await import(U("computer/evidence.js"));
    // the page
    const S = R.blank(7), rows = D.ADS.map(a => ({ id: a.id, bait: a.bait, first: a.first, dark: a.dark })), ids = P => P.map(a => a.id).join();
    t.check("four ads at the most, the names on top, nobody's bait while her computer is clean", R.page(S, rows, 0).length === R.T.ads && R.page(S, rows, 0)[0].id === "presser" && !R.page(S, rows, 0).some(a => a.bait));
    t.check("something in her computer: exactly one of them is the Bureau's", R.page(S, rows, 5).filter(a => a.bait).length === 1 && R.page(S, rows, 5).length === R.T.ads);
    t.check("at most one more crooked one beside the names: the page stays odd", [...Array(20)].every((_, d) => { const q = R.blank(d); return R.page(q, rows.concat([{ id: "a", dark: 1 }, { id: "b", dark: 1 }]), 5).filter(x => x.dark).length <= 1; }));
    const day = ids(R.page(S, rows, 5)); S.t = 900; const same = ids(R.page(S, rows, 5)) === day; const seen = new Set(); for (let d = 0; d < 12; d++) { S.t = d * R.DAY; seen.add(ids(R.page(S, rows, 5))); } t.check(`the page keeps for a played day and then turns (${seen.size} pages in 12 days)`, same && seen.size >= 4);
    t.check("the Bureau's ads can be told by reading them", D.ADS.filter(a => a.bait).every(a => /nine to five|receipt|dental|paid holidays|form 14-b|refreshments|cake/i.test(a.body)) && D.ADS.filter(a => !a.bait).every(a => !/nine to five|receipt|dental|form/i.test(a.body)));
    t.check("everybody she can write to stands somewhere", D.ADS.every(a => !a.who || D.WHO[a.who]) && Object.values(D.WHO).every(w => w.at.town === "midwood" && w.at.local.length === 2));
    // the card
    const avg = o => { let s = 0; for (let i = 0; i < 200; i++) s += R.robot(Object.assign({ seed: i * 0.37 }, o)); return s / 200; }, good = avg({ late: 0.2, dead: 0.06 }), ok = avg({ late: 0.33, dead: 0.12 }), none = avg({ hands: false });
    t.check(`the card: careful hands ${good.toFixed(2)}, ordinary ones ${ok.toFixed(2)}, none ${none.toFixed(2)}`, good > 0.85 && ok > 0.4 && ok < good && none < 0.25);
    const p = (q, used, plain) => R.passP({ q, used, plain }); t.check("a straight one passes about two times in three, wears out with every look, and is never safe", p(1, 0) > 0.6 && p(1, 0) < 0.75 && p(1, 3) < p(1, 1) && p(0, 9) > 0 && p(1, 0, true) < p(1, 0));
    S.name = { id: "mildred", q: 1, used: 0 }; R.shown(S, true); const used = S.name.used; R.shown(S, false); t.check("shown once = worn once; the one that failed is gone", used === 1 && S.name === null);
    // looks, the mailbox, the flower, what is due
    const L = R.blank(3); L.t = 100; R.look(L, "a", "Adlers", true); R.look(L, "a", "Adlers", true); R.look(L, "b", "Blums", false); t.check("her own computer remembers whom she looked at, a public one only that somebody did", L.looks.a.n === 2 && !L.looks.b && L.hall === 1 && !!R.looked(L, "a")); L.t += R.T.lookFor + 1; t.check("…and not for ever", !R.looked(L, "a")); for (let i = 0; i < 60; i++) { L.t++; R.look(L, "k" + i, "x", true); } t.check("a short list", Object.keys(L.looks).length <= R.T.looks);
    L.addr = { t: 0 }; const m1 = R.mailbox(L, 0.7); L.addr = { t: 0 }; t.check("the mailbox fools them less every time, one address one time", m1 && !L.addr === false && !R.mailbox(L, 0.7) && !L.addr);
    const F = R.blank(1); R.heard(F); t.check("after a flower the street is cold for days, and the next man looks more often", R.cold(F) && R.beat(F, 0) < R.beat(R.blank(1), 0)); F.t = F.cold + 1; t.check("…and then it isn't", !R.cold(F));
    R.later(F, "x", 0); R.later(F, "x", 1, "v"); R.later(F, "y", 0.5); t.check("one of a kind waits, and they come in their order", F.later.length === 2 && !R.due(F) && (F.t += 2 * R.DAY, R.due(F).id === "y") && R.due(F).v === "v" && !R.due(F));
    // saves
    t.check("any save holds", [null, 7, "x", [], { looks: 3, later: "q", name: { id: "nobody" }, flower: { on: "ima" }, book: "roof", t: "a" }, { looks: { a: null, b: { n: 1e9, t: 1e9 } }, meet: {}, ask: 4 }].every(x => { const s = R.sane(x, 5); return Number.isFinite(s.t) && !s.name && !s.flower && s.book === "" && Array.isArray(s.later) && !s.meet && !s.ask && Object.values(s.looks).every(l => l.n <= 99); }));
    const full = R.blank(9); Object.assign(full, { t: 5000, name: { id: "regular", q: 0.5, used: 2 }, addr: { t: 1 }, flower: { on: "feivel", t: 2 }, book: "flour", meet: { id: "chair", t: 3, v: "" }, ask: { what: "Q", t: 4 }, cold: 9000, told: { a: 1 } }); R.look(full, "a", "Adlers", true); R.later(full, "clip", 1, "z"); t.check("a full one comes back the same", JSON.stringify(R.sane(JSON.parse(JSON.stringify(full)))) === JSON.stringify(full));
    // the combination: the flower instead of a raid. At its very best it makes raids never happen, so the ceiling is what the odd jobs pay when nobody ever comes: the best hands, the best moment to stop, any length of sitting
    const best = q => Math.max(...[1.2, 1.35, 1.5, 1.7, 1.85, 2].flatMap(k => [60, 240].map(mins => Math.round(G.simulate({ n: 150, mins, q, k, blank: E.blank }).perHour)))), top = best(1), good_ = best(0.9), so = best(0.75);
    // (the case needs three played days, an hour and a half, from the first word to the knock: that long she can sit there, then a flower, then three hours of honest work, and again)
    const sit = 3 * R.DAY / 3600, shut = R.T.cold / 3600, mix = b => Math.round((sit * Math.max(b, 900) + shut * 900) / (sit + shut));
    t.check(`odd jobs with no raid ever, coins an hour: ordinary hands ${so}, very good ${good_}, perfect ${top}; with the hours the flower costs, a perfect player makes ${mix(top)} against 900 honest ones (a third more is the most a crook may)`, so < good_ && good_ < 900 && mix(top) < 1200 && top < 1200);
    const J = R.blank(1); R.heard(J); t.check("…and the flower shuts them for three played hours", J.cold - J.t === 6 * R.DAY);
    // the words
    const all = [], walk = o => { if (typeof o === "string") all.push(o); else if (typeof o === "function") { try { walk(o("The Adlers", 2, "x")); } catch (e) { /* needs another shape */ } } else if (o && typeof o === "object") Object.values(o).forEach(walk); }; walk(D.L); walk(D.ADS); walk(D.USED); walk(await import(U("weave/links-data.js")));
    t.check("never a notice about somebody missing", !all.some(x => /\bmissing\b|last seen|have you seen|disappeared/i.test(x)), all.find(x => /\bmissing\b|last seen|have you seen|disappeared/i.test(x)));
    t.check(`${all.length} lines: none too long for a mouth, none about what we don't joke about`, all.every(x => x.length < 420) && !all.some(x => /\b(kill|dead|death|gun|suicide|nose|rabbi|shul|kaddish|password|hack|phish)/i.test(x)), all.find(x => x.length >= 420 || /\b(kill|dead|death|gun|suicide|nose|rabbi|shul|kaddish|password|hack|phish)/i.test(x)));
  },
};
