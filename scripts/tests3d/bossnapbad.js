// 💤 THE BOSS WON'T WAKE UP (features/bossnap, roadmap 115) sideways, and she sits on her hands: the room stops believing, nobody signs, he wakes up and it costs the company its name.
module.exports = {
  name: "bossnapbad", viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&corporate=1&careers=1&enable=bossnap,corporate,careers,interiors,town,foot,law,react,phone,storefronts",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) { const r = await require("../lib/bossnap.js").whole(t, { co: "nebech", shots: true, bad: true }), g = t.game;
    t.check(`nobody moved his arms: found out (${r.doubt} odd moments, ${JSON.stringify(r.S.co)})`, r.S.co.nebech.how === "caught" && r.b1.rep < r.books0.rep && !r.S.letter);
    t.check("…no envelope, everybody back at their desks", await g(`!ctx.bossnap.debug.N.on && !ctx.corp.debug.ST.people.boss.busy && ctx.bossnap.sponsor === null`));
    const R = ctxRules(await import(require("url").pathToFileURL(require("path").join(__dirname, "..", "..", "3d/js/features/bossnap/rules.js")).href)); t.check("the arithmetic: late arms, a lean that falls by itself and can be held, four days", R);
    const W = await import(require("url").pathToFileURL(require("path").join(__dirname, "..", "..", "3d/js/features/bossnap/words.js")).href), l = JSON.stringify([W.BOSS, W.L]).match(/"[^"]{12,}"/g); t.check(`${l.length} lines, none of them a speech; no pill, no drink, nobody did it to him`, l.every(x => x.length < 200) && !l.some(x => /\b(pill|drug|poison|dead|died|kill|drunk|whisky)\b/i.test(x)));
  },
};
function ctxRules(R) { const h = { u: 0, v: 1, du: 0, dv: 0 }; let over = 0; for (let i = 0; i < 90; i++) { R.arm(h, 0.4, 1, 1 / 60); over = Math.max(over, h.u); } const s = { a: 0.05, w: 0, gust: 0 }; let n = 0; while (!R.lean(s, 0, 1 / 60) && n < 2000) n++; const q = { a: 0.05, w: 0, gust: 0 }; let ok = true; for (let i = 0; i < 660; i++) ok = !R.lean(q, Math.max(-1, Math.min(1, -(q.a * 5 + q.w * 1.6))), 1 / 60) && ok; return over > 0.45 && Math.abs(h.u - 0.4) < 0.05 && n > 20 && n < 400 && ok && !R.due({ day: 10 }, 13) && R.due({ day: 10 }, 14) && R.due(null, 1) && R.verdict(4) === "caught" && R.verdict(1) === "love"; }
