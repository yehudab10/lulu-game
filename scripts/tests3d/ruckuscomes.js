// 🚪 RUCKUS step 3: it comes to her too. A mugging she can stop (or not), a grudge, the avenue's collector (pay by standing still, or walk);
// not in gentle, not with a child near, not by a quiet place, not when she's busy; nothing pays.
module.exports = {
  name: "ruckuscomes",
  viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&ruckus=1&seasonDate=2026-11-16T12:00&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,react,moves,roll,ruckus",
  save2d: { totalCoins: 200, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, U = (e, ...a) => t.until(e.replace(/(^|[^.\w])ctx\./g, "$1__lulu3d.ctx."), ...a), D = "ctx.ruckus.debug";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await U(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await U(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 240000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await U(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000);
    await g(`(ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), ctx.foot.start("droveOff"), true)`);
    await U(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
    await U(`${D}.peds().length > 20`, "people on the street", 60000);
    await g(`(${D}.FORCE.day = false, window.__ev = [], ${D}.ON.push((e, d) => window.__ev.push([e, d.what || d.how || "", d.at || ""])), window.__c0 = ctx.G.coins, true)`);
    // a street of her own: six grown-ups round her, every child far off
    const meet = () => g(`(() => { const D = ${D}; D.clear(); D.R.dukes = 0; ctx.G.invT = 0; ctx.G.hearts = 3; const f = ctx.foot.debug.F, s = window.__s || (window.__s = { x: f.pos.x, z: f.pos.z }), h = 0; f.pos.x = s.x; f.pos.z = s.z;
      for (const p of D.peds()) if (D.never(p) === "child" && Math.hypot(p.x - s.x, p.z - s.z) < 80) { p.x += 500; p.holdT = 99; p.chatT = 99; }
      const L = D.offers(s.x, s.z, 400).map(o => o.p).filter(p => p.kind === "walker").sort((a, b) => (a.look === "woman") - (b.look === "woman")).slice(0, 6); L.forEach((p, i) => { p.x = s.x + (i % 3) * 2.2 - 1; p.z = s.z + 6 + Math.floor(i / 3) * 2; p.holdT = 6; p.chatT = 6; }); return L.length; })()`);
    const ev = what => g(`window.__ev.filter(e => e[0] === "comes" && e[1] === "${what}").map(e => e[2]).join()`);
    t.check("quiet at first: nothing is due for minutes", await g(`${D}.CM.due >= 180 && ${D}.CM.t < ${D}.CM.due`));
    // 🍌 stopped
    await meet(); await t.frames(2);
    t.check("a mugging, six metres off", await g(`${D}.come("mug")`)); await U(`${D}.ACT.some(a => a.mode === "mug" && a.there)`, "This is a BANANA", 30000);
    t.check("a banana, and his hands are up", await g(`${D}.ACT.some(a => a.mode === "mugged" && a.b.S.pose.armL < -2)`));
    await g(`(() => { const k = ${D}.ACT.find(a => a.mode === "mug"); return !!${D}.hitPed(k.p, ${D}.WEAPONS.hands, 0.8, ctx.foot.pos); })()`);
    await U(`window.__ev.some(e => e[0] === "comes" && e[2] === "saved")`, "saved", 20000); t.check("she stopped it: a thank-you, and no charge for it", /saved/.test(await ev("mug")) && await g(`!(ctx.law.chasing)`), await ev("mug"));
    await U(`${D}.ACT.length === 0`, "everybody goes home", 60000);
    t.check("the banana goes with him: none left on the street", await g(`(() => { let n = 0; ctx.scene.traverse(o => { if (o.name === "ruckusBanana") n++; }); return n === 0; })()`));
    // …or not
    await meet(); await t.frames(2); await g(`(window.__ev.length = 0, ${D}.come("mug"))`); await U(`window.__ev.some(e => e[0] === "comes" && e[2] === "took")`, "nobody did anything", 60000);
    t.check("she only watched: he's off with the rugelach", /took/.test(await ev("mug"))); await U(`${D}.ACT.length === 0`, "gone", 60000);
    // a child comes by
    await meet(); await t.frames(2); await g(`${D}.come("mug")`); await g(`(() => { const D = ${D}, k = D.peds().find(p => D.never(p) === "child" && p.look === "kid"), p = ctx.foot.pos; k.out = true; k.x = p.x + 3; k.z = p.z; k.holdT = 9; k.chatT = 9; return true; })()`);
    t.check("a child near: it's over at once", !!await U(`!${D}.ACT.some(a => a.mode === "mug" || a.mode === "fight")`, "it stops", 8000)); await U(`${D}.ACT.length === 0`, "gone", 60000);
    // 😤 a grudge
    await meet(); await g(`(${D}.S.mem.gr = 1, ${D}.S.mem.grT = Date.now() - 9e6, true)`); await t.frames(2);
    t.check("she sent somebody flying: it's in the cards", await g(`${D}.comesOptions().includes("grudge")`));
    t.check("he remembers", await g(`${D}.come("grudge") && ${D}.ACT.some(a => a.mode === "fight") && ${D}.S.mem.gr === 0`));
    await g(`(ctx.foot.debug.F.pos.x += 40, true)`); t.check("she can always walk away", !!await U(`!${D}.ACT.some(a => a.mode === "fight")`, "he lets it go", 20000)); await U(`${D}.ACT.length === 0`, "gone", 60000);
    // 🧾 the collector: she stands still
    await g(`(window.__s = { x: ctx.foot.pos.x - 40, z: ctx.foot.pos.z }, ${D}.CM.tab.clear(), ${D}.CM.tab.add(45), true)`); await meet(); await t.frames(2); const c0 = await g(`ctx.G.coins`);
    t.check("a tab of 45: the avenue sends somebody", await g(`${D}.comesOptions()[0] === "collect" && ${D}.come("collect")`)); await U(`window.__ev.some(e => e[1] === "collect" && e[2] === "paid")`, "she stands still", 60000);
    t.check("she pays what she owes, once", (await g(`${D}.CM.tab.get()`)) === 0 && (await g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`)) <= 155, `${c0} → ${await g(`ctx.G.coins`)}`);
    t.check("he won't be back today", await g(`(${D}.CM.tab.add(50), !${D}.comesOptions().includes("collect"))`)); await U(`${D}.ACT.length === 0`, "gone", 60000);
    // …or she walks
    await meet(); await g(`(window.__ev.length = 0, ${D}.S.mem.col = 0, true)`); await t.frames(2); await g(`${D}.come("collect")`); await U(`${D}.ACT.some(a => a.mode === "collect" && a.there)`, "his hand's out", 30000);
    await g(`(ctx.foot.debug.F.pos.z -= 6.5, true)`); t.check("she walks: he comes after her", !!await U(`${D}.ACT.some(a => a.mode === "fight" && a.hp === 3)`, "swinging", 10000)); t.check("…and she still owes them", await g(`${D}.CM.tab.get() === 50`));
    await g(`(ctx.foot.debug.F.pos.x += 40, true)`); await U(`${D}.ACT.length === 0`, "gone", 60000);
    // gentle, busy
    await g(`(${D}.S.mode = "gentle", ${D}.S.mem.gr = 2, ${D}.S.mem.grT = 1, ${D}.S.mem.col = 0, true)`); t.check("gentle: nobody comes swinging", await g(`${D}.comesOptions().join() === "mug"`)); await g(`(${D}.S.mode = "full", true)`);
    await g(`(ctx.G.hearts = 1, ${D}.CM.t = 9999, ${D}.CM.ask = 0, true)`); await meet(); await g(`(ctx.G.hearts = 1, true)`); await t.frames(30); t.check("down to her last heart: left alone", await g(`${D}.ACT.length === 0`));
    await g(`(ctx.G.hearts = 3, ${D}.CM.ask = 0, ${D}.R.force.place = null, true)`); await meet(); t.check("…and when it's due it comes by itself", !!await U(`${D}.ACT.length > 0`, "somebody's turn", 30000), await g(`${D}.CM.last`));
    t.check("nothing of it paid a coin", await g(`ctx.G.coins <= window.__c0`));
  },
};
