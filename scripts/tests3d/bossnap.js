// 💤 THE BOSS WON'T WAKE UP (features/bossnap, roadmap 115) on a phone held upright: he's asleep, the chair rolls, her hands in his sleeves by finger, what he "said" is on the books, the elevator, he wakes.
module.exports = {
  name: "bossnap", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&corporate=1&careers=1&enable=bossnap,corporate,careers,interiors,town,foot,law,react,phone,storefronts",
  save2d: { totalCoins: 900, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) { const r = await require("../lib/bossnap.js").whole(t, { co: "paving", shots: true }), g = t.game;
    t.check(`he loved it, and what "he" said is what the company did (${JSON.stringify([r.S.co, r.books0.income, r.b1.income])})`, r.S.co.paving.how === "love" && r.b1.income > r.books0.income + 400);
    t.check("he's awake, and the office is itself again", await g(`!ctx.bossnap.debug.N.on && !ctx.corp.debug.ST.people.boss.busy && !__interiors.room.lock && !ctx.bossnap.debug.asleep("paving")`));
    t.check("four days later he's out again; and tomorrow he reads what he said", await g(`(() => { const S = ctx.bossnap.debug.S; S.co.paving.day -= 4; const again = ctx.bossnap.debug.asleep("paving"); S.co.paving.day += 4; if (S.letter) S.letter.day -= 1; ctx.bossnap.debug.letter(); return again && S.letter === null; })()`)); },
};
