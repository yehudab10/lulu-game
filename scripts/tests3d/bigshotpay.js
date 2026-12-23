// 🕴️ WHAT HER PEOPLE COST (features/bigshot ↔ highlife's bills, underworld, spoons.js — ci/bigshot), played on a phone on its side:
//   the wage is one line on THE BILLS · Berish sees the pickpocket first · the black minivan: behind her, never on her, never a heart · nobody paid: they go
//   one a played day and the last one takes the silverware: Ima, a folding table on the avenue, four ends
const B = require("../lib/bigshot.js");
module.exports = {
  name: "bigshotpay", viewport: { width: 844, height: 390 }, hasTouch: true, query: B.query, save2d: B.save2d, save3d: B.save3d,
  async run(t) {
    const H = B.tools(t), g = H.g, D = B.D, coins = () => g(`L3.wallet.coins`);
    t.check("▶ PLAY → in the world", await H.play()); await g(`(ctx.atmos.debug.time("noon"), 1)`);
    for (const id of ["berish", "lemel", "feitel", "nobody"]) await g(`${D}.hire("${id}")`);

    // ── 🧾 the bills ──
    await g(`(${D}.days(3), 1)`); const st = await g(`ctx.highlife.keeps().extra`);
    t.check("three days of four men are one line on the bills", st.length === 1 && /follow you · 3 days/.test(st[0][0]) && st[0][1] === 915, JSON.stringify(st));
    const c0 = await coins(); await g(`(ctx.highlife.debug.bill(), 1)`); t.check("…Mr. Zeitlin pays it, once", (await coins()) === c0 - 915 && await g(`ctx.highlife.keeps().extra.length === 0`));

    // ── 🫳 Berish saw him first ──
    await H.stand(-2, 2.4); await t.frames(30); await g(`(${D}.FORCE.roll = 0, 1)`);
    await g(`(ctx.underworld.debug.spawn ? 1 : 1)`); const before = await coins();
    await g(`(async () => { window.__E = await ctx.underworld.spawn("pickpocket"); return 1; })()`);
    t.check("a pickpocket comes for her: Berish sees him first, he goes, nothing is gone", await t.until(`__lulu3d.ctx.bigshot.debug.LOG.some(l => l.ev === "foil")`, "Berish sees him", 60000) && (await coins()) === before); await t.frames(20); await t.shot("foil"); await g(`(${D}.FORCE.roll = null, 1)`);

    // ── 🚐 the second car ──
    await g(`(ctx.foot.debug.getIn(), 1)`); await t.until(`__lulu3d.state === "playing"`, "at the wheel", 30000); const hearts = await g(`ctx.G.hearts`);
    await t.hold(7, 0.45); for (let i = 0; i < 14 && !(await g(`!!${D}.V.car`)); i++) await t.frames(30);
    t.check("a long black minivan comes up behind her", await g(`!!${D}.V.car`)); const gap = [];
    for (let i = 0; i < 6; i++) { await t.frames(20); gap.push(await g(`${D}.V.car ? Math.hypot(${D}.V.car.x - ctx.car.pos.x, ${D}.V.car.z - ctx.car.pos.z) : -1`)); }
    await t.hold(7, 0); await t.hold(6, 1); await t.frames(70); const stop = await g(`${D}.V.car ? Math.hypot(${D}.V.car.x - ctx.car.pos.x, ${D}.V.car.z - ctx.car.pos.z) : -1`); await t.hold(6, 0); await t.frames(10); await t.shot("car");
    t.check("…it keeps behind her, she brakes hard and backs up, it never touches her", gap.every(d => d > 5 && d < 60) && stop > 4.4 && (await g(`ctx.G.hearts`)) === hearts, gap.map(d => d.toFixed(1)).join() + " | " + stop.toFixed(1));
    await t.frames(40); await g(`(ctx.foot.exitCar(), 1)`); t.check("she gets out: they get out", await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.bigshot.debug.C.figs.size === 4`, "on the sidewalk", 30000));

    // ── not paid ──
    await g(`(ctx.highlife.debug.S.behind = 1, ${D}.S.crew.berish.mood = ${D}.S.crew.lemel.mood = ${D}.S.crew.nobody.mood = 3, ${D}.S.crew.feitel.mood = 1, ${D}.days(1), 1)`); t.check("a week behind: they stay, and say so", await g(`${D}.crew().length === 4 && !!${D}.S.grumble`));
    await g(`(ctx.highlife.debug.S.behind = 2, ${D}.days(1), 1)`); t.check("two weeks: the unhappiest one goes", await g(`${D}.crew().length === 3 && !${D}.S.crew.feitel`));
    await g(`(${D}.days(3), 1)`); t.check("…one a day, and the last one took the silverware", await g(`${D}.crew().length === 0 && !!${D}.S.spoons`)); const who = await g(`${D}.S.spoons.who`);
    t.check("Ima opened the drawer", await t.until(`__lulu3d.ctx.phone.inbox.msgs.some(m => /ONE fork/.test(m.msg || m.text || ""))`, "Ima writes", 30000));
    const sell = async () => { await g(`ctx.town.active ? 1 : 0`); await H.stand(-13, 2.5); return t.until(`!!__lulu3d.ctx.bigshot.debug.SP.p`, "the folding table", 30000); };
    t.check("he's on the avenue with a folding table", await sell()); const S = await g(`${D}.SP.at`); await H.at(S.x + S.nx * 2.2, S.z + S.nz * 2.2); await t.frames(10); await t.shot("spoons");
    const c1 = await coins(); await g(`(${D}.spoonTalk(), 1)`); await H.answer(/come back/); await H.over(); const back = c1 - await coins();
    t.check("paid what he was owed, he comes back", back > 0 && await g(`!!${D}.S.crew.${who} && !${D}.S.spoons && ${D}.S.crew.${who}.mood === 3`), String(back));
    await g(`(${D}.drop("${who}", "unpaid"), ${D}.took("${who}"), 1)`); await t.frames(30); await sell(); const c2 = await coins(); await g(`(${D}.spoonTalk(), 1)`); await H.answer(/Keep them/); await H.over();
    t.check("…or he keeps them: it costs nothing and people hear of it", (await coins()) === c2 && await g(`!${D}.S.spoons && !!ctx.talk.has("bigshotSpoons")`));
  },
};
