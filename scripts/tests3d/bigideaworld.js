// 🌍 THE BIG IDEA, OUT IN THE WORLD (features/bigidea — ci/bigidea, roadmap 88 step 2): the town feels it.
//   • frozen rents: a board on the street says so, her tenant pays less and says why, her shop's lease is lower
//   • free pizza / dear food: the card, the till and the keeper's line are the same number and the same reason
//   • fares, meters, road crews, patrols and the next election read it; everything is back when the idea ends
//   • a lawsuit is a case in Courtroom 2B (the right defence wins it); a forged order: the paper, a judge, a warrant
//   • nothing standing = every number exactly as always · --shots: the boards by day and by night
const Q = "&enable=atmos,town,foot,homes,phone,clothes,cityhall,careers,power,react,bigidea,shops,realestate,playershops,coach,law,places,scandal,stocks,storefronts";
module.exports = {
  name: "bigideaworld",
  viewport: { width: 844, height: 390 },
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), B = "ctx.bigidea.debug", E = B + ".E", S = B + ".S";
    const imp = (p, body) => t.L(`import(${JSON.stringify("./js/features/" + p)}).then(m => (${body}))`);
    const stand = (d, w, p, how = "own", st = "stands", opts = {}) => g(`(() => { const I = ctx.bigidea.ideas, i = I.clean({ do: "${d}", what: "${w}", where: "${p}", how: "${how}", seed: 77, opts: ${JSON.stringify(opts)} }); const W = ${E}.worldOf(i), r = I.start(i, W, 0, "t" + ${S}.next++); Object.assign(r, { w: I.packWorld(i, W), i0: i, a: [], c: [], at: Date.now(), age: 1, town: I.WHERE[i.where].town, t: 1e6, st: "${st}", b: 2 }); if (r.st === "stands") r.fights.forEach(f => f.left = 0); ${S}.runs.unshift(r); return r.id; })()`);
    const clear = () => g(`(${S}.runs = [], ${S}.nums = {}, ${S}.court = [], true)`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000);
    if (await g(`!(ctx.town.active && ctx.town.id === "midwood")`)) await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 20000);

    // ── nothing going: everything as always ──
    const kit = (place, id) => imp("shops/kit.js", `(o => [o.price, o.was, o.chip])(m.kitDebug.offer("${place}", m.goodOf("${id}")))`);
    await g(`(ctx.bigidea.debug.S.runs = [], true)`);
    const pie0 = await kit("pizza", "pie");
    t.check("no idea: prices, levers, votes and signs exactly as always", await g(`ctx.bigidea.till(12, "fare", "midwood").n === 12 && ctx.bigidea.price("rent", "midwood").x === 1 && ctx.policy.of("midwood", "meters") === 1 && ctx.bigidea.record("midwood").endorse === 0 && ${B}.SG.sites.length === 0`) && pie0[1] === null, JSON.stringify(pie0));

    // ── the rents are frozen ──
    await t.until(`__lulu3d.ctx.realestate.listings().length > 0`, "homes for sale", 20000);
    const homes = await g(`ctx.realestate.listings().slice(0, 1).map(h => h.id)`);
    if (homes[0]) {
      await g(`(async () => { const { wallet } = await import("./js/core/save.js"); wallet.add(200000); return ctx.realestate.debug.buyNow(${JSON.stringify(homes[0])}); })()`);
      await g(`(ctx.realestate.findTenant(${JSON.stringify(homes[0])}), ctx.realestate.debug.S.rent[${JSON.stringify(homes[0])}].since = 0, true)`);
    }
    const rent = async () => (await g(`ctx.realestate.debug.RN.rentToday().map(r => r.n)`))[0];
    const r0 = await rent();
    const fr = await stand("freeze", "rents", "midwood");
    const r1 = await rent();
    t.check("her tenant pays last month's rent, and says so with the envelope", r1 === Math.round(r0 * 0.9) && r0 > 0 && /[Ff]rozen/.test(await g(`ctx.realestate.debug.RN.rentWord(${JSON.stringify(homes[0] || "")})`)), `${r0} → ${r1}`);
    t.check("her shop's lease is frozen too", (await imp("playershops/index.js", `m.leaseDay("midwood").n`)) === 54 && (await imp("playershops/index.js", `m.leaseDay("lakewood").n`)) === 60);
    await t.until(`__lulu3d.ctx.bigidea.debug.SG.sites.length >= 3`, "boards go up around town", 8000);
    t.check("the boards say it", await g(`${B}.SG.sites.every(s => /RENTS FROZEN/.test(s.lines[0]))`), JSON.stringify(await g(`${B}.SG.sites.map(s => s.street)`)));
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    const goTo = (k, d = 4.4) => g(`(() => { const s = ${B}.SG.sites[${k}], F = ctx.foot.debug.F, a = s.h, x = s.x + Math.sin(a) * ${d}, z = s.z + Math.cos(a) * ${d}; F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.phase = "walk"; const yaw = Math.atan2(s.x - x, s.z - z); F.h = yaw; ctx.cam.free.reset(yaw, 0.6); return true; })()`);
    const look = async name => { await t.frames(30); for (const [w, h] of [[844, 390], [390, 844], [1920, 1080]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); await t.shot(`${name}-${w}`); } await t.page.setViewportSize({ width: 844, height: 390 }); };
    await goTo(0); await look("frozen-day");
    await g(`(ctx.atmos.debug.freeze(false), ctx.atmos.debug.time("night"), true)`); await look("frozen-night"); await g(`(ctx.atmos.debug.time("noon"), true)`);
    await clear();

    // ── free pizza, dear food ──
    await stand("free", "slice", "midwood"); const p1 = await kit("pizza", "knots"), p2 = await kit("bakery", "babka");
    t.check("free pizza: free on the card; the bakery is as always", p1[0] === 0 && p1[1] === 8 && /FREE/.test(p1[2]) && p2[1] === null, JSON.stringify([p1, p2]));
    const line = await imp("shops/kit.js", `(() => { let s = ""; m.react(null, "pizza", "enter", x => { s = x; }); return s; })()`);
    t.check("and the man behind the counter says so", /free/i.test(line), line);
    await clear(); await g(`(${S}.nums.midwood = { food: 15 }, true)`); const p3 = await kit("bakery", "babka");
    t.check("food got dear in town: a little more at the till (inside the band)", p3[0] === 12 && p3[1] === 10, JSON.stringify(p3));

    // ── fares, meters, crews, the vote ──
    await clear(); await stand("free", "rides", "midwood"); await stand("cut", "meters", "midwood"); await stand("fund", "potholes", "midwood"); await stand("fund", "nightwatch", "midwood");
    t.check("free fares here, not in Lakewood; the meters, the road crews and the night watch", await g(`ctx.bigidea.till(12, "fare", "midwood").n === 0 && ctx.bigidea.till(12, "fare", "lakewood").n === 12 && ctx.policy.of("midwood", "meters") === 0.75 && ctx.policy.of("midwood", "roads") === 1.25 && ctx.policy.of("midwood", "patrol") === 1.25 && ctx.policy.of("lakewood", "roads") === 1`));
    await g(`(${S}.nums.midwood = { trust: 20, fun: 20 }, ${S}.nums.lakewood = { rents: 30, food: 20 }, true)`);
    t.check("people vote about what she did to their town", await g(`ctx.bigidea.record("midwood").endorse >= 1 && ctx.bigidea.record("lakewood").against >= 1`));
    await clear(); const tue = await stand("free", "slice", "midwood", "own", "stands", { tue: 1 });
    t.check("only on Tuesdays is only on Tuesdays", await g(`(() => { const W = ctx.worldDate; const out = []; for (const d of [22, 23]) { ctx.worldDate = () => new Date(2026, 11, d); out.push(ctx.bigidea.till(6, "slice", "midwood").n); } ctx.worldDate = W; return out.join() === "0,6"; })()`));

    // ── a lawsuit is a case ──
    await clear(); const id = await stand("free", "rents", "midwood", "own", "on");
    await g(`(() => { const r = ${S}.runs[0]; r.up = 60; r.fights = [{ who: "landlords", name: "Mendel Brick", k: "lawsuit", at: 1, left: 5, push: 3, on: 0 }]; ${E}.beatRun(r); return true; })()`);
    const cid = `bigidea:${id}:landlords`;
    t.check("he sues: a case in Courtroom 2B, and a way there on her screen", await g(`(() => { const c = ctx.civic.courts.caseById(${JSON.stringify(cid)}); return !!c && c.available() && ctx.bigidea.ideas.acts(${S}.runs[0], "landlords", {}).some(a => a.id === "court"); })()`));
    const D = await g(`ctx.bigidea.ideas.defences(${S}.runs[0], "landlords", ${E}.worldOf(${S}.runs[0])).map(d => d.tag)`);
    t.check("three defences, one of them about what he's afraid of", D.length === 3 && D.includes("rent"), D.join());
    await g(`(${E}.FORCE.roll = 0.5, true)`);
    t.check("the wrong one: he goes on", await g(`${E}.answerFight(${S}.runs[0], "landlords", "court", ${(D.indexOf("rent") + 1) % 3}).ok`) === false);
    t.check("the right one: case closed, and there's nothing left to walk in on", await g(`${E}.answerFight(${S}.runs[0], "landlords", "court", ${D.indexOf("rent")}).ok`) === true && await g(`!ctx.civic.courts.caseById(${JSON.stringify(cid)}).available()`));

    // ── a forged order found out ──
    await clear(); await g(`(${E}.FORCE.roll = undefined, true)`); const f = await stand("freeze", "rents", "midwood", "order", "on");
    await t.L(`import("./js/core/ctx.js").then(m => (m.emit("bigidea:event", { id: ${JSON.stringify(f)}, town: "midwood", ev: { t: "risk", id: "forged", tie: "forgery" } }), true))`);
    t.check("the paper has it, and a judge wants to see her", await g(`${S}.court.length === 1 && ctx.civic.courts.caseById("bigidea:forged:${f}").available() && ctx.scandal.stories().some(s => /SIGNED FOR THE MAYOR/.test(s.head || ""))`));
    const c0 = await t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`), rl = await g(`${B}.CT.rule(${JSON.stringify(f)}, false)`);
    t.check("a fine, never more than the top one, and the case is over", rl.n > 0 && rl.n <= 400 && await g(`${S}.court.length === 0`), JSON.stringify([c0, rl]));
    await g(`(${S}.court.push({ id: "late", town: "midwood", n: 0, gist: "x" }), true)`); await g(`(${E}.calmBeat(), ${E}.calmBeat(), true)`);
    t.check("a judge who waits too long sends somebody", await g(`${S}.court[0].warrant === 1 && ctx.law.warrants.some(w => /MAYOR/.test(w.name || w))`), JSON.stringify(await g(`ctx.law.warrants`)));

    // ── and gone again ──
    await clear(); await t.until(`__lulu3d.ctx.bigidea.debug.SG.sites.length === 0`, "no idea, no boards", 5000);
    t.check("the rents are what they were", (await rent()) === r0);
  },
};
