// 💼 SHE OWNS ALL OF IT (ci/polish-connect part 13): a yacht, a helicopter, a hole in Lakewood, three men behind her and a necklace, at the same time. What it costs is on ONE
// letter a week (the hangar was only charged when she happened to stand next to it); a letter that comes again is one letter, not five; the jeweler and Mr. Nu have heard
// about the rest and send her on; the street lives next to it; the man who laughs says it twice and then only waves.
module.exports = {
  name: "richlife", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,foot,town,interiors,memory,realestate,phone,homes,perks,law,connect,talk,react,highlife,yacht,chopper,bunker,bigshot,gala,jewels,gallery,coney,manhattan,wallst&randomCalls=0&shabbosDate=2026-12-22T14:00&seasonDate=2026-12-22T14:00",
  save2d: { totalCoins: 3000000, cruiseUnlocked: true, cruisePlayed: true }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true }, worldHome: { starts: 25, drives: 19, wayHint: 1 } } },
  async run(t) {
    const g = t.game, step = async (n, fn) => { try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    await t.click(/PLAY/); if (!await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.pos && __lulu3d.ctx.town.active`, "on foot", 90000)) return;

    await step("it's all hers", async () => {
      const o = await t.L(`import("./js/features/bigshot/state.js").then(B => { const C = __lulu3d.ctx; C.yacht.debug.buy(1, "Second Wind"); Object.assign(C.chopper.debug.S, { mine: 1, trips: 3, day: 1 }); Object.assign(C.bunker.debug.SV, { own: "new", plot: 4, met: 1 });
        C.jewels.give("n3", 14000); for (const id of ["berish", "lemel", "feitel"]) B.hire(id); return [C.yacht.owned, C.chopper.debug.S.mine, C.bunker.own, C.jewels.count(), C.bigshot.people().length]; })`);
      t.check("a yacht, a helicopter, a bunker, a necklace, three men", o[0] && o[1] && o[2] === "new" && o[3] === 1 && o[4] === 3, JSON.stringify(o));
    });
    await step("the bills", async () => {
      const far = await t.until(`__lulu3d.ctx.chopper.debug.S.nights > 0`, "a day in the hangar", 20000), k = await g(`ctx.highlife.keeps().extra.map(l => l[0])`);
      t.check("the hangar counts the day wherever she is, and it's a line on Mr. Zeitlin's bill", far && k.some(l => /helicopter/i.test(l)), JSON.stringify(k));
      const c0 = await g(`L3.wallet.coins`), m = await g(`(ctx.highlife.debug.days(15), ctx.phone.inbox.msgs.map(x => x.title + ": " + x.msg))`), of = re => m.filter(x => re.test(x)).length;
      t.check("two weeks on: one statement, one invitation at most, nothing twice", of(/this week's high life/i) === 1 && of(/round table/) <= 1 && new Set(m).size === m.length, m.map(x => x.slice(0, 60)).join(" | "));
      t.check("…and it was paid out of her purse", (await g(`L3.wallet.coins`)) < c0 && (await g(`ctx.highlife.owing`)) === 0);
    });
    await step("two more bills", async () => {
      await g(`(ctx.gala.debug.S.owed = 4000, Object.assign(ctx.jewels.debug.S.own.n3, { at: "held", since: ctx.jewels.debug.S.days }), 1)`);
      const el = `(() => { const d = document.createElement("div"); const q = ctx.highlife.debug.zeit; q(d); return d.innerText || d.textContent; })()`, card = await g(el);
      t.check("what she owes Mrs. Tischler and what the jeweler is holding are on Mr. Zeitlin's card, with the days left", /Tischler/.test(card) && /4,000/.test(card) && /at the jeweler's/.test(card) && /6,272/.test(card) && /8 days left/.test(card), card.slice(0, 500));
      const c0 = await g(`L3.wallet.coins`), sum = await g(`ctx.highlife.debug.bill().sum`), c1 = await g(`L3.wallet.coins`);
      t.check("the statement pays Mrs. Tischler once; the necklace waits for her to decide", sum >= 4000 && c0 - c1 === sum && (await g(`ctx.gala.debug.S.owed`)) === 0 && (await g(`ctx.jewels.debug.S.own.n3.at`)) === "held" && (await g(`ctx.highlife.debug.bill().sum`)) === 0, JSON.stringify([sum, c0 - c1]));
      await g(`(delete ctx.jewels.debug.S.own.n3.at, delete ctx.jewels.debug.S.own.n3.since, 1)`);
    });
    await step("words that fit her", async () => {
      const w = await g(`["@1", "@2"].map(k => ctx.gala.debug.who(k).hi.concat(ctx.gala.debug.who(k).no).join(" "))`);
      t.check("she owns no house: nobody at her gala calls her their landlady", !w.some(x => /LANDLADY|bought the building/i.test(x)), w[0]);
      const v = await t.L(`import("./js/features/chopper/data.js").then(d => [d.L.luluElse, d.L.luluHarbor])`); t.check("over Lakewood or the harbor nobody sees Ima's laundry", v.flat().length >= 6 && !/our roof|Avenue|Ima/.test(v.flat().join(" ")), v.flat().join(" | "));
    });
    await step("the talk", async () => {
      const s = await t.L(`import("./js/features/connect/standing.js").then(m => { const c = __lulu3d.ctx.talk.debug.LC, on = id => { try { return !!m.STANDING.find(s => s.id === id).has(c); } catch (e) { return String(e); } }; return ["herYacht", "herHelicopter", "herBunker", "herPeople"].map(on); })`);
      t.check("the street lives next to it: the yacht, the helicopter, the bunker, the men", s.every(x => x === true), JSON.stringify(s));
      const l = await g(`["gems", "art", "ima"].map(k => ctx.talk.debug.tale(k, { minAge: 0 }))`);
      t.check("the jeweler, Mr. Nu and Ima have all heard about the yacht, each in their own words", l.every(Boolean) && new Set(l).size === 3 && l.some(x => /yacht|boat|ship/i.test(x)), l.join(" | "));
      const n = await g(`[0, 1].map(() => ctx.talk.debug.lead("gems", { force: true }))`);
      t.check("…and they send her on, to a place her purse fits", n.every(Boolean) && (await g(`ctx.talk.heard().length`)) > 0 && await g(`ctx.talk.debug.tierNow()`) === 4, n.join(" | "));
    });
    await step("the man who laughs", async () => {
      const ok = await t.L(`import("./js/features/bigshot/talk.js").then(m => { m.offer("wrongman"); return !!m.T.next && m.T.next.id; })`);
      await t.L(`(window.__said = 0, window.__was = false, 1)`);
      await t.L(`import("./js/core/ctx.js").then(m => { m.hook("hud", () => { const up = [...document.querySelectorAll(".fbub")].some(b => /This one isn't funny/.test(b.textContent) && !b.classList.contains("hide")); if (up && !window.__was) window.__said++; window.__was = up; }); return 1; })`);
      await t.L(`import("./js/features/bigshot/talk.js").then(m => { window.__T = m.T; return 1; })`); await t.until(`window.__T.told >= 6`, "a minute and a half", 100000);
      const n = await t.L(`import("./js/features/bigshot/talk.js").then(m => [window.__said, m.T.told, m.T.next && m.T.next.id])`);
      t.check("he has something to say: twice in a minute and a half, the rest he waves", ok === "wrongman" && n[0] >= 1 && n[0] <= 2 && n[1] >= 6, JSON.stringify(n));
    });
  },
};
