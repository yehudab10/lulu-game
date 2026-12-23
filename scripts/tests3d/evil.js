// 😈 A TERRIBLE BUSINESS, from the key to the till (features/evil, roadmap 98), played on a sideways phone:
//   Mr. Gesheft by a dead shop → the key (paid once) → the front stands there under its sign → in → the dial, one notch a press, and the sign outside goes with it →
//   customers fill the TILL, not her pocket → she empties it → somebody comes back in person, somebody asks questions → a buyer · off on Shabbos, `?evil=0`
const { base, kit } = require("../lib/evil.js");
module.exports = Object.assign(base(), {
  name: "evil",
  async run(t) {
    const K = kit(t), g = t.game, D = K.D; await K.boot(); const coins = () => g(`L3.wallet.coins`);
    // ── the man with the idea ──
    await K.at(1.35, 2.3); t.check("a man stands by an empty shop", await t.until(`__lulu3d.ctx.evil.debug.front.F.people.some(p => p.key.startsWith("gesheft"))`, "him", 20000)); await t.frames(20);
    t.check("✋ is him", /GESHEFT/.test(await g(`${D}.front.spot.pos() ? ${D}.front.spot.label() : ""`)));
    const c0 = await coins(); await t.shot("gesheft"); await g(`(${D}.front.spot.act(), 1)`);
    t.check("three ideas", await K.answer(/Miracle Cure/)); t.check("…a price, said out loud", await K.answer(/Give me the key/)); await K.over();
    t.check("the key costs 220, once", c0 - await coins() === 220 && !!(await K.run("cure")));
    t.check("nothing opens on an empty pocket", await g(`(() => { const n = L3.wallet.coins; L3.wallet.spend(n); const w = ctx.evil.open("loans", null); L3.wallet.add(n); return w === "coins" && !${D}.S.runs.loans; })()`));
    await K.at(0, 6, K.front("cure"), 50);
    t.check("the dead shop has her sign on it, and its door is hers", await g(`(() => { const f = ${D}.front.frontOf("cure"), G = ${D}.front.F.group; return !!G && G.children.some(o => o.name === "EvilSign") && ctx.storefronts.fronts().find(x => x.id === f.id).state === "claimed"; })()`)); await t.shot("front");
    t.check("it's on her Map, and in 🔑 My stuff", await g(`!!ctx.pins.get("midwood:evil_cure")`) && await t.L(`import("./js/features/evil/links.js").then(m => m.word("cure").length > 3)`));
    // ── inside ──
    t.check("in", await K.enter("cure")); await t.frames(30); await t.shot("room");
    const g0 = (await K.run("cure")).greed; t.check("the dial says what comes next", /shameless/i.test(await K.hot("evilDial", true, 45))); await t.shot("dial"); await t.frames(60);
    t.check("one press, one notch; the sign in the shop says so", (await K.run("cure")).greed === g0 + 1 && await g(`__interiors.room.data.r === ${D}.S.runs.cure`));
    t.check("the horn, the terms, the mail: nothing breaks", await (async () => { await K.hot("evilHorn", true, 60); await K.hot("evilTerms", true, 20); await K.hot("evilBoss"); const ok = await K.answer(/Read me the mail/); await K.over(`__interiors.room.busy`); return ok; })());
    // ── customers ──
    const w0 = await coins(); await g(`(() => { for (let i = 0; i < 3; i++) ${D}.beat("cure"); return 1; })()`); const r1 = await K.run("cure");
    t.check(`three customers: ${r1.till} in the till, nothing in her pocket`, r1.till > 20 && await coins() === w0);
    t.check("the clock does the same by itself, a customer a minute", await g(`(() => { const n = ${D}.S.runs.cure.beats, W = ${D}.W; W.t = ${D}.TUNE.beat - 0.05; return n; })()`) === r1.beats && await t.until(`__lulu3d.ctx.evil.debug.S.runs.cure.beats === ${r1.beats + 1}`, "a beat", 8000));
    const r2 = await K.run("cure"); t.check("the label says how much, and she takes it", (await K.hot("evilTill")).includes(String(r2.till)) && await coins() === w0 + r2.till && (await K.run("cure")).till === 0);
    // ── the second act ──
    await g(`(${D}.S.runs.cure.served = 30, 1)`); await K.hot("evilBoss"); t.check("she buys the one thing that works", await K.answer(/thing that works/) && await K.answer(/^\W*Do it/)); await K.over(`__interiors.room.busy`);
    t.check("…180, and the price goes up a hundred times", (await K.run("cure")).turn === 1 && await coins() === w0 + r2.till - 180);
    await K.leave(); await K.at(-0.9, 3.4, K.front("cure"));
    // ── somebody comes back ──
    await g(`(${D}.S.runs.cure.visit = 1, ${D}.S.runs.cure.heat = 40, ${D}.S.runs.cure.asks = 2, ${D}.S.runs.cure.anger = 30, 1)`);
    t.check("a customer who hums, and a lady with a notebook", await t.until(`__lulu3d.ctx.evil.debug.front.F.people.filter(p => /^(v|det):/.test(p.key)).length === 2`, "both", 20000)); await t.frames(30); await t.shot("people");
    const c3 = await coins(); await g(`(${D}.front.talk(${D}.front.F.people.find(p => p.key.startsWith("v:"))), 1)`); await t.frames(50); await t.shot("visitor"); await K.answer(/money back/); await K.over();
    t.check("his money back: 14 coins, and he's calmer", await coins() === c3 - 14 && (await K.run("cure")).anger === 21 && (await K.run("cure")).visit === null);
    await g(`(${D}.front.talk(${D}.front.F.people.find(p => p.key.startsWith("det:"))), 1)`); await K.answer(/Pickle juice/); await K.over(); const h1 = (await K.run("cure")).heat;
    t.check("the truth disarms her… once", h1 === 31.5 && (await K.run("cure")).asks === 0);
    await g(`(${D}.EV.force.roll = 0, ${D}.S.runs.cure.asks = 2, 1)`); await g(`(${D}.front.talk(${D}.front.F.people.find(p => p.key.startsWith("det:"))), 1)`); await K.answer(/fruit basket/); await K.over();
    t.check("a fruit basket can be evidence", (await K.run("cure")).heat > h1 && (await K.run("cure")).gifts === 1); await g(`(${D}.EV.force.roll = null, 1)`);
    // ── somebody who also pays her rent ──
    await g(`(${D}.S.runs.cure.visit = "t0", 1)`); t.check("a tenant of hers can turn out to be a customer", await t.until(`__lulu3d.ctx.evil.debug.front.F.people.some(p => p.key.startsWith("v:cure:t0") && !/undefined/.test(p.W.name))`, "a tenant", 20000));
    // ── a buyer ──
    await g(`(${D}.S.runs.cure.visit = "offer", ${D}.S.runs.cure.bid = 300, ${D}.S.runs.cure.till = 40, 1)`); await t.until(`__lulu3d.ctx.evil.debug.front.F.people.some(p => p.key.startsWith("offer"))`, "a briefcase", 20000);
    const c4 = await coins(); await g(`(${D}.front.talk(${D}.front.F.people.find(p => p.key.startsWith("offer"))), 1)`); await K.answer(/Sell it to them/); await K.over(); await t.frames(30);
    t.check("bought out: 300 + the till, and it's somebody else's name on the shop", await coins() === c4 + 340 && !(await K.run("cure")) && await g(`${D}.S.after.cure.how === "sold"`)); await K.at(0, 6, K.front("cure")); await t.shot("sold");
    // ── not today ──
    await K.open("loans"); await g(`(${D}.EV.force.holy = true, ${D}.W.t = 1e6, 1)`); await t.frames(40);
    t.check("on Shabbos nobody stands there, nobody buys, and the door is shut", await g(`!${D}.front.F.people.length && ${D}.S.runs.loans.beats === 0 && ${D}.front.enter("loans") === true && ctx.state === "footRun"`));
  },
});
