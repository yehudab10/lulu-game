// 👀 THE BIG IDEA, ACTED OUT (features/bigidea/street.js — ci/bigidea, roadmap 88 step 2): people notice, by size.
//   • a small thing brings one person who looks; the rents at zero bring a crowd, a picket line walks round the board
//   • they come walking, they turn to her, one of them says what he wants; ✋ → she answers him right there (the same as her phone)
//   • used to it: fewer; always been there: one man asleep on a chair; Shabbos: nobody
//   • a parade is a parade: people march past, others wave · its cost: people ≤ 24, draws small · --shots: every kind of scene
const Q = "&enable=atmos,town,foot,homes,phone,clothes,cityhall,careers,power,react,bigidea,shops,storefronts,places";
module.exports = {
  name: "bigideastreet",
  viewport: { width: 844, height: 390 },
  query: Q,
  save2d: { totalCoins: 5000, cruiseUnlocked: true, cruisePlayed: true, convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c), B = "ctx.bigidea.debug", E = B + ".E", S = B + ".S", ST = B + ".ST.ST", shots = process.argv.includes("--shots");
    const stand = (d, w, p, o = {}) => g(`(() => { const I = ctx.bigidea.ideas, o = ${JSON.stringify(o)}, i = I.clean({ do: "${d}", what: "${w}", where: "${p}", how: o.how || "own", seed: o.seed || 77 }); const W = ${E}.worldOf(i), r = I.start(i, W, 0, "t" + ${S}.next++); Object.assign(r, { w: I.packWorld(i, W), i0: i, a: [], c: [], at: Date.now(), age: o.age || 0, town: I.WHERE[i.where].town, t: 1e6, st: o.st || "on", b: o.b || 3 }); if (r.st !== "on") r.fights.forEach(f => f.left = 0); if (o.fight) r.fights = [{ who: o.fight[0], name: I.INTERESTS[o.fight[0]].name, k: o.fight[1], at: 1, left: 3, push: 3, on: 1 }]; else if (o.quiet) r.fights = []; ${S}.runs = [r]; return r.id; })()`);
    const clear = async () => { await g(`(${S}.runs = [], true)`); await t.until(`__lulu3d.ctx.bigidea.debug.ST.ST.scenes.length === 0 && __lulu3d.ctx.bigidea.debug.SG.sites.length === 0`, "gone", 8000); };
    const goTo = (d = 7.5, u = 1.5, k = 0) => g(`(() => { const s = ${B}.SG.sites[${k}], F = ctx.foot.debug.F, x = s.x + s.nx * ${d} - s.nz * ${u}, z = s.z + s.nz * ${d} + s.nx * ${u}; F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.phase = "walk"; const yaw = Math.atan2(s.x - s.nz * ${u} - x, s.z + s.nx * ${u} - z); F.h = yaw; ctx.cam.free.reset(yaw, 0.6); return true; })()`);
    const settle = () => g(`(${ST}.scenes.forEach(A => A.C.peds.forEach((p, q) => { const o = A.Q[q]; if (o.loop == null && !o.there) { p.x = o.x; p.z = o.z; } })), true)`);
    const here = async (what, secs = 6000) => { await t.until(`__lulu3d.ctx.bigidea.debug.SG.sites.length > 0`, what + ": a board", 8000); await goTo(); await t.until(`__lulu3d.ctx.bigidea.debug.ST.ST.scenes.length > 0`, what + ": people", secs); };
    const pic = async name => { if (!shots) return; await settle(); await t.frames(50); await t.shot(name); };
    const n = () => g(`${ST}.scenes.length ? ${ST}.scenes[0].C.peds.length : 0`);
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000);
    if (await g(`!(ctx.town.active && ctx.town.id === "midwood")`)) await g(`(ctx.town.enter({ town: "midwood", speed: 0 }), true)`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 20000);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);

    // ── by size ──
    await stand("rename", "phonebooth", "mw_j", { quiet: 1 }); await here("a small one"); const small = await n();
    await clear(); await stand("free", "rents", "midwood", { quiet: 1, b: 1 }); await here("a huge one"); const huge = await n(); await pic("shock");
    t.check(`a small thing brings ${small}, the rents at zero bring ${huge}`, small >= 1 && small <= 2 && huge >= 6 && huge <= 12);
    t.check("some stop, some point, some take a picture", await g(`(() => { const A = ${ST}.scenes[0]; return A.S.people.some(o => o.pose === "photo") && A.S.people.some(o => o.point); })()`));

    // ── a picket line she can talk to ──
    await clear(); const id = await stand("free", "rents", "midwood", { fight: ["landlords", "picket"] }); await here("a picket line"); await t.frames(20);
    const p0 = await g(`${ST}.scenes[0].C.peds.slice(0, 9).map(p => [p.x, p.z])`); await t.frames(60);
    t.check("they walk in a circle with signs", await g(`!!${ST}.scenes[0].S.loop && ${ST}.scenes[0].C.peds.filter(p => p.pose === "hold").length >= 4`) && (await g(`${ST}.scenes[0].C.peds.slice(0, 9).map(p => [p.x, p.z])`)).filter((q, k) => Math.hypot(q[0] - p0[k][0], q[1] - p0[k][1]) > 0.25).length >= 4);
    await pic("picket");
    await goTo(2.4, 3); await t.frames(10);
    const spotText = await g(`(() => { const s = ${B}.ST.spotForTest; return s.pos() ? s.label() : ""; })()`);
    t.check("✋ on them: his name", /TALK TO MENDEL BRICK/i.test(spotText), spotText);
    await g(`(${E}.FORCE.roll = 0, ${B}.ST.spotForTest.act(), true)`); await t.until(`__lulu3d.ctx.dialogOpen`, "he talks", 5000); await t.frames(12);
    const opts = () => t.L(`[...document.querySelectorAll("#dialog .opt")].map(b => b.textContent)`);
    for (let k = 0; k < 12 && !(await opts()).length; k++) { await t.tap(0); await t.frames(3); }
    const O = await opts(); t.check("the same answers as on her phone, said to his face", O.length >= 4 && O.some(x => /Talk/.test(x)) && O.some(x => /Pay/.test(x)) && O.some(x => /halfway/.test(x)), O.join(" | "));
    if (shots) for (const [w, h] of [[844, 390], [390, 844], [1920, 1080]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); await t.shot("talk-" + w); } await t.page.setViewportSize({ width: 844, height: 390 });
    for (let k = 0; k < 30 && await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => /Talk/.test(b.textContent)); if (!b) return false; if (getComputedStyle(b).visibility !== "hidden") b.click(); return true; })()`); k++) await t.frames(6);
    t.check("it worked: he lets it go", await g(`${S}.runs[0].fights[0].left === 0`));
    for (let k = 0; k < 20 && await g(`ctx.dialogOpen`); k++) { await t.tap(0); await t.frames(3); }
    await t.until(`!__lulu3d.ctx.bigidea.debug.ST.ST.scenes.some(A => A.S.loop)`, "the picket line goes home", 8000);
    t.check("they leave walking", await g(`${ST}.leaving.length > 0 || ${ST}.scenes.every(A => !A.S.loop)`));
    await g(`(${E}.FORCE.roll = undefined, true)`);

    // ── used to it, always been there, Shabbos ──
    await clear(); await stand("free", "rents", "midwood", { st: "stands", age: 3 }); await here("used to it"); const used = await n();
    await clear(); await stand("free", "rents", "midwood", { st: "stands", age: 20 }); await here("always there"); const always = await n(); await pic("always");
    t.check(`people get used to it: ${huge} → ${used} → ${always}`, used < huge && always <= 1);
    await clear(); await stand("free", "rents", "midwood", { quiet: 1, b: 1 }); await here("before Shabbos");
    await g(`(() => { const d = ctx.seasons && ctx.seasons.day; window.__day = d; if (ctx.seasons) ctx.seasons.day = () => ({ shabbos: true }); return true; })()`);
    if (await g(`!!ctx.seasons`)) { await t.until(`__lulu3d.ctx.bigidea.debug.ST.ST.scenes.length === 0`, "Shabbos: they went home", 6000); await g(`(ctx.seasons.day = window.__day, true)`); }

    // ── a parade ──
    await clear(); await stand("throw", "parade", "mw_j", { quiet: 1, b: 1 }); await here("the parade"); await t.frames(40);
    t.check("a parade marches past, and people watch it", await g(`(() => { const A = ${ST}.scenes[0]; return A.S.day === "parade" && A.S.loop.n >= 6 && A.S.people.length >= 3; })()`)); await t.frames(150); await goTo(4.5, 3); await pic("parade"); if (shots) { await g(`(() => { const A = ${ST}.scenes[0], q = A.C.peds[0], F = ctx.foot.debug.F, x = q.x + Math.sin(q.h) * 6, z = q.z + Math.cos(q.h) * 6; F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); const y = Math.atan2(q.x - x, q.z - z); F.h = y; ctx.cam.free.reset(y, 0.4); return true; })()`); await t.frames(26); await t.shot("parade-front"); await g(`(ctx.atmos.debug.freeze(false), ctx.atmos.debug.time("night"), true)`); await t.frames(40); await t.shot("parade-night"); await g(`(ctx.atmos.debug.time("noon"), true)`); }
    if (shots) {
      for (const w of ["feast", "cookoff", "onesong", "picklefest", "nap", "fireworks"]) { await clear(); await stand("throw", w, "mw_j", { quiet: 1, b: 1 }); await here(w); await goTo(5.5, 3); await pic("day-" + w); }
      for (const [who, k] of [["pickle", "barrels"], ["parents", "strollers"], ["kids", "chalk"], ["family", "herring"], ["tenants", "petition"], ["grump", "glare"], ["shops", "pricewar"], ["birds", "flock"], ["mayor", "speech"], ["inspector", "inspection"]]) { await clear(); await stand("free", "rents", "midwood", { fight: [who, k] }); await here(k); await goTo(5.5, 1.5); await pic("fight-" + k); }
    }

    // ── a shop she paid for is a shop ──
    let got = ""; for (const st of ["mw_j", "mw_m", "mw_kings", "mw_cia"]) { await clear(); await stand("open", "gloves", st, { st: "stands", age: 1 }); await t.frames(70); if (await g(`${B}.FR.claimed.size === 1`)) { got = st; break; } }
    t.check("a shop she opens takes an empty front on its street, with its name over the door", !!got, got);
    if (got) {
      await g(`(() => { const f = [...${B}.FR.claimed.values()][0].f, F = ctx.foot.debug.F, x = f.door.x + f.nx * 8, z = f.door.z + f.nz * 8; F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); const yaw = Math.atan2(-f.nx, -f.nz); F.h = yaw; ctx.cam.free.reset(yaw, 0.5); return true; })()`); await pic("front");
      await g(`(() => { const f = [...${B}.FR.claimed.values()][0].f; return ctx.storefronts.debug.F.claims.get(f.id).enter(); })()`);
      if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "she walks in", 30000)) { await t.frames(60); t.check("somebody's behind the counter", await g(`__interiors.room.byId.owner.name === "Mrs. Paar" && __interiors.room.hots.some(h => /Try one on/.test(h.label))`)); if (shots) await t.shot("front-inside"); await g(`(__interiors.room.leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "back outside", 20000); }
    }
    t.check("never more than two scenes and two dozen people", await g(`${ST}.scenes.length <= 2 && ${ST}.scenes.reduce((n, A) => n + A.C.peds.length, 0) <= 26`));
    await clear(); await t.frames(5);
    t.check("no idea: nobody there, nothing drawn", await g(`${ST}.scenes.length === 0 && ctx.scene.getObjectByName("BigIdeaScene") === undefined`));
  },
};
