// 🐕 THE PETS HAVE JOBS + MRS. GANZ (roadmap 89 ③, features/animals/jobs.js · parrot.js · goose.js), played:
//   dog: runs a pickpocket down (the coins come back, no bonus), a new dog brings his hat; the moped; its nose stops at a door with something behind it
//   cat: the one about to spot her looks at the cat; the mouse is seen out of the shop · parrot: heard → told once, in front of somebody; a door
//   Malka: a rabbit, a cat · goose: a thief, the neighbours, on guard by the car / a machine / on the pavement, called back, the next day home
//   nothing pays a coin.   AJOBS=<names> runs only those (each stands alone).
const PART = (process.env.AJOBS || "").split(",").filter(Boolean);
module.exports = {
  name: "animalsjobs", viewport: { width: 390, height: 844 },
  query: "&enable=world,town,life,storefronts,playershops,foot,moves,homes,interiors,places,cityhall,crime,law,underworld,heist,shops,route,secrets,pets,farm,animals",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, X = `ctx.animals.debug`, UD = `ctx.underworld.debug`;
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const U = (c, l, ms = 12000) => t.until(c.replace(/\bctx\./g, "__lulu3d.ctx."), l, ms);
    const coins = () => g(`ctx.pets.debug.coins()`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "midwood"`)) { await g(`(ctx.town.load("midwood"), true)`); await U(`ctx.town.loaded("midwood")`, "Midwood's models", 60000); await g(`ctx.town.enter({ town: "midwood", speed: 0 })`); await U(`ctx.town.active`, "Midwood", 20000); }
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law && ctx.law.hold && ctx.law.hold(9999), ${X}.ST.force = { key: "none", name: "Latke", i: 999 }, true)`);
    const walk = async () => { if (await g(`ctx.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await U(`ctx.foot.phase === "walk"`, "on foot"); };
    const pet = async (sp, look) => { await g(`(ctx.animals.home(false), ctx.pets.debug.reset(), ctx.pets.adopt("${sp}", { free: true${look ? `, look: "${look}"` : ""} }), true)`); await t.frames(20); };
    const stand = (x, z, h = 0) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; const c = ${X}.W.comp; if (c) c.placed = false; return true; })()`);
    const thief = async (label, d = 2.5) => {
      await g(`(${UD}.UW.enc = null, ctx.underworld.spawn("pickpocket"))`); if (!await U(`!!ctx.underworld.debug.E && !!ctx.underworld.debug.E.p`, label + ": a pickpocket", 20000)) return false;
      await g(`(() => { const E = ${UD}.E, F = ctx.foot.pos; E.x = F.x + ${d}; E.z = F.z + 0.3; return true; })()`); return true;
    };
    const enter = (id, spot) => g(`(ctx.foot.handoff("${id}", (() => { const d = ctx.town.spot("${spot}"); return () => ctx.interiors["${id}"].enter({ from: "foot", exit: () => __lulu3d.setState("footRun", { resume: true }) }); })()), true)`);
    const inRoom = async (id, fn) => { await g(`(${X}.D.answers = 0, ctx.interiors["${id}"].enter({ from: "foot", exit: () => __lulu3d.setState("footRun", { resume: true }) }), true)`); if (!await U(`!!ctx.animals.debug.room() && ctx.animals.debug.room().ready`, id, 20000)) return; await fn(); await g(`(${X}.room() && ${X}.room().leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out again", 12000); }; void enter;

    await step("rules", async () => {
      const r = await g(`[0, 1, 2, 3, 4, 9].map(${X}.dogOdds)`); t.check("a dog learns by doing, and is never a sure thing", r[0] >= 0.5 && r.every((v, i) => !i || v >= r[i - 1]) && r[5] < 1, JSON.stringify(r));
    });
    await step("dog", async () => {
      await walk(); await pet("dog", "goofy"); const c0 = await coins();
      await g(`(${UD}.force.dog = false, ${X}.JB.force.dog = true, true)`); if (!await thief("the dog")) return;
      await U(`(ctx.underworld.debug.E || {}).phase === "run"`, "he takes some coins", 30000); const took = c0 - await coins(); t.check("coins are gone", took > 0, `${took}`);
      await U(`!!ctx.animals.debug.W.errand && ctx.animals.debug.W.errand.kind === "hunt"`, "the dog goes after him by itself", 9000);
      await U(`(ctx.underworld.debug.E || {}).phase === "tackled"`, "…and has him", 15000); t.check("exactly what he took comes back (one first-time gift aside)", Math.abs(await coins() - c0) <= 60 && await coins() >= c0, `${c0} → ${await coins()}`);
      await U(`!ctx.underworld.debug.E`, "he slinks off", 20000); await U(`!ctx.animals.debug.W.errand`, "the dog comes back to her", 9000);
      const c1 = await coins(); await g(`(${X}.JB.force.dog = false, true)`); if (!await thief("a new dog")) return;
      await U(`(ctx.underworld.debug.E || {}).phase === "run"`, "again he takes some", 30000); await U(`ctx.animals.debug.JB.log.some(l => l.ev === "caught" && !l.back) || ctx.animals.debug.JB.log.filter(l => l.ev === "hunt").length > 1`, "a new dog runs too", 9000);
      await U(`!ctx.animals.debug.W.errand`, "…and comes home with a hat", 20000); t.check("a hat isn't coins", await coins() < c1 || await g(`(${UD}.E || {}).phase !== "tackled"`));
      await g(`(ctx.underworld.reset && ctx.underworld.reset(), ${UD}.reset && ${UD}.reset(), true)`);
    });
    await step("moped", async () => {
      await walk(); await pet("dog", "goofy"); await g(`(${UD}.reset && ${UD}.reset(), ${X}.JB.force.dog = true, true)`); const c0 = await coins();
      let on = false; for (let i = 0; i < 40 && !on; i++) { on = await g(`ctx.heist.debug.snatch("foot")`); if (!on) await t.frames(20); } if (!t.check("a moped creeps up", on)) return;
      await U(`(ctx.heist.snatcher || {}).phase === "flee"`, "he grabs some coins", 30000); await U(`ctx.animals.debug.JB.log.some(l => l.ev === "hunt" && l.moped)`, "the dog runs after a MOPED", 9000);
      await U(`!ctx.heist.snatcher`, "…and gets it back", 30000); const c1 = await coins(); t.check("all of it, and no bonus", c1 >= c0 && c1 <= c0 + 60, `${c0} → ${c1}`);
    });
    await step("nose", async () => {
      await walk(); await pet("dog"); const d = await g(`(() => { const h = ctx.homes.doors()[4]; ctx.secrets.debug.force(h.id, "fence"); return h; })()`);
      await stand(d.ap.x + 6, d.ap.z + 2); await g(`(${X}.JB.noseT = 0.5, ${X}.JB.noseGap = 0, true)`); await U(`!!ctx.animals.debug.W.errand && ctx.animals.debug.W.errand.kind === "point"`, "the dog smells something", 12000);
      if (!await U(`(() => { const c = ctx.animals.debug.W.comp; return c.animal.clip === "sit" && Math.hypot(c.x - ${d.ap.x}, c.z - ${d.ap.z}) < 2.5; })()`, "it sits down at THAT door", 15000)) return;
      await U(`!ctx.animals.debug.W.errand`, "then it comes along again", 16000); await t.frames(120); t.check("once a door", await g(`${X}.JB.log.filter(l => l.ev === "nose").length`) === 1);
    });
    await step("cat", async () => {
      await walk(); await pet("cat"); const id = await g(`ctx.homes.doors()[3].id`); await g(`(ctx.homes.debug.scene("dinner"), true)`);
      await stand(...Object.values(await g(`ctx.homes.doors()[3].ap`))); await g(`ctx.homes.enter(${JSON.stringify(id)}, "sneak", "door")`); if (!await U(`!!ctx.homes.debug.VISIT.cur && ctx.animals.debug.room() && ctx.animals.debug.room().ready`, "sneaking in", 30000)) return;
      await t.frames(30); t.check("the cat is in with her", await g(`!${X}.W.room.waits`));
      const r = await g(`(() => { const V = ctx.homes.debug.VISIT.cur.V, r = V.res.find(r => !r.K.animal && r.kind !== "baby"); r.sleep = false; r.meter = 0.6; r.state = "suspicious"; return r.kind; })()`);
      await U(`ctx.animals.debug.JB.log.some(l => l.ev === "charm")`, "whoever was about to spot her looks at the cat", 5000); t.check("…and not at her", await g(`(() => { const r = ctx.homes.debug.VISIT.cur.V.res.find(r => r.charmed); return r && r.fx === "fooled" && r.meter < 0.3; })()`), r);
      await g(`(${X}.room().leave(), true)`); await t.until(`__lulu3d.state === "footRun"`, "out", 15000);
    });
    await step("mouse", async () => {
      await walk(); await pet("cat"); await g(`(${X}.JB.force.mouse = true, true)`); const c0 = await coins();
      await inRoom("shopsPizza", async () => {
        if (!await U(`!!ctx.animals.debug.JB.mouse`, "a mouse", 40000)) return; if (process.argv.includes("--shots")) for (let i = 0; i < 9; i++) { await t.shot(`mouse-${i}`); await t.frames(18); } const a = await g(`({ x: ${X}.JB.mouse.x, z: ${X}.JB.mouse.z })`); let min = 9;
        for (let i = 0; i < 12; i++) { await t.frames(8); const d = await g(`(() => { const m = ${X}.JB.mouse, c = ${X}.W.comp; return m ? Math.hypot(m.x - c.x, m.z - c.z) : 9; })()`); min = Math.min(min, d); }
        await U(`!ctx.animals.debug.JB.mouse`, "it's out of the door", 20000); t.check("the cat never touched it", min > 0.35, `${min.toFixed(2)} m`); void a;
      });
      t.check("no coins for it", await coins() === c0);
    });
    await step("parrot", async () => {
      await walk(); await pet("parrot"); await g(`(ctx.perks && ctx.perks.reset && ctx.perks.reset(), ${X}.PR.force.talk = true, ${X}.LS.store.heard = [], true)`);
      t.check("it remembers what it heard, three things at most", await g(`(ctx.animals.hear("sneak"), ctx.animals.hear("lift"), ctx.animals.hear("arrest"), ctx.animals.hear("lift"), ctx.animals.hear("secret"), ${X}.LS.store.heard.map(m => m.k).join())`) === "arrest,lift,secret");
      await g(`(window.__told = [], __lulu3d.on ? 0 : 0, true)`);
      await inRoom("shopsPizza", async () => { await U(`ctx.animals.debug.PR.log.some(l => l.told === "secret")`, "…and says it in front of the counter", 30000); });
      t.check("said once, then it's out", await g(`${X}.LS.store.heard.map(m => m.k).join()`) === "arrest,lift");
      await g(`(${X}.PR.force.talk = false, ctx.pets.give("seeds"), ctx.pets.feed(ctx.pets.active().id), true)`); t.check("a fed parrot has its mouth full", await g(`${X}.repeat()`) === null);
      const d = await g(`(() => { const h = ctx.homes.doors()[6]; ctx.secrets.debug.force(h.id, "fence"); ${X}.PR.quiet = -1e9; ${X}.PR.gossipT = 0.3; ${X}.PR.doors.clear(); return h; })()`);
      for (const h of await g(`ctx.homes.doors().map(h => h.id)`)) if (h !== d.id) await g(`(${X}.PR.doors.set(${JSON.stringify(h)}, ctx.time), true)`);
      await stand(d.ap.x + 1, d.ap.z); await U(`ctx.animals.debug.PR.log.some(l => l.gossip === "secret")`, "on the sidewalk it repeats what's behind that door", 15000);
    });
    await step("malka", async () => {
      const r = {}; await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), true)`);
      for (const sp of ["rabbit", "cat", "dog", "parrot"]) { await pet(sp); r[sp] = [await g(`(${X}.force.malka = true, ctx.animals.malka(null))`), await g(`(${X}.force.malka = false, ctx.animals.malka(null))`)]; }
      t.check("Malka has an answer for each of them, both ways", Object.values(r).every(([a, b]) => a && a.up && a.line && b && !b.up && b.line), JSON.stringify(r).slice(0, 300));
    });
    await step("goose", async () => {
      await walk(); await pet("dog"); const c0 = await coins(); t.check("Mrs. Ganz comes along", await g(`ctx.animals.take("Mrs. Ganz", "yankel") && ctx.animals.along().species === "goose"`)); await t.frames(20);
      t.check("the farm doesn't draw her twice; others get her in the bytes a pet uses", await g(`ctx.animals.gone("ganz") && ctx.pets.fromWire(ctx.pets.wireNow()[0]).sp === "goose"`)); t.check("no rope: she comes because she wants to", await g(`!${X}.W.comp.leash`));
      await g(`(${UD}.reset && ${UD}.reset(), true)`); if (!await thief("the goose", 9)) return;
      await U(`!!ctx.animals.debug.W.errand && ctx.animals.debug.W.errand.kind === "charge"`, "she sees him before anybody", 12000); await U(`["foiled", "tackled"].includes((ctx.underworld.debug.E || {}).phase)`, "he's met geese before", 15000);
      t.check("not a coin moved", await coins() === c0, `${c0} → ${await coins()}`); await U(`!ctx.underworld.debug.E`, "he's gone", 25000); await U(`!ctx.animals.debug.W.errand`, "she's back at her side", 9000);
    });
    await step("guard", async () => {
      await walk(); await pet("dog"); await g(`(ctx.animals.take("Mrs. Ganz", "yankel"), true)`); await t.frames(10);
      const s = await g(`(() => { const s = ctx.town.stores[6]; return { x: s.x + s.nx * 7, z: s.z + s.nz * 7 }; })()`); await stand(s.x, s.z); await t.frames(30);
      t.check("she stays on the pavement", await g(`ctx.animals.guard()`) === "spot"); await t.frames(20); t.check("her own dog is back at her side", await g(`ctx.pets.active().species === "dog" && !!${X}.GS.body`));
      const at = await g(`({ x: ${X}.GS.body.x, z: ${X}.GS.body.z, p: ctx.animals.post() })`); t.check("where she was put, in the town's own terms", Array.isArray(at.p.s) && Math.hypot(at.x - s.x, at.z - s.z) < 4, JSON.stringify(at));
      await stand(s.x + 300, s.z); await t.frames(60); t.check("nothing is drawn when nobody's near", await g(`!${X}.GS.body`)); await stand(s.x + 2, s.z); await U(`!!ctx.animals.debug.GS.body`, "still there", 9000);
      await g(`ctx.foot.spots().find(s => s.short === "COME").act()`); await t.frames(10); t.check("✋ COME, MRS. GANZ", await g(`ctx.animals.along() && ctx.animals.along().species === "goose" && !ctx.animals.post()`));
      const c = await g(`(() => { const s = ctx.foot.debug.F.car.stub; return s && { x: s.x, z: s.z, h: s.h }; })()`); if (t.check("her car is parked", !!c)) {
        await g(`(ctx.animals.debug.W.errand = { kind: "charge", step: () => true }, true)`); /* (in the middle of an errand: it stayed 535 m behind whenever a neighbour happened to walk by just then) */ await stand(c.x + 2.4, c.z); await t.frames(30); const how = await g(`({ where: ${X}.W.where, comp: !!${X}.W.comp, along: ctx.animals.along(), state: ctx.state, phase: ctx.foot.phase, at: [ctx.foot.pos.x - ${c.x}, ctx.foot.pos.z - ${c.z}], goose: ${X}.W.comp && [${X}.W.comp.x - ${c.x}, ${X}.W.comp.z - ${c.z}] })`), what = await g(`ctx.animals.guard()`); t.check("on the hood of her car", what === "car", JSON.stringify({ what, ...how })); await t.frames(20); t.check("ON it", await g(`${X}.GS.body.y > 0.5`));
        await g(`(ctx.foot.end("test"), L3.setState("playing"), true)`); await U(`!!ctx.animals.along() && ctx.animals.debug.W.where === "car"`, "she drives off: the goose rides along", 9000); await walk(); }
      await g(`(ctx.animals.take("Mrs. Ganz", "yankel"), true)`); await t.frames(10); await g(`ctx.animals.guard()`); await g(`(ctx.animals.post().day = 1, true)`); await U(`!ctx.animals.post() && !ctx.animals.gone("ganz")`, "the next day she's back at the farm by herself", 9000);
    });
    await step("machine", async () => {
      const r = await t.L(`Promise.all([import("./js/features/route/rules.js"), import("./js/features/route/data.js")]).then(([R, D]) => { const run = (o, share) => { let rob = 0, sold = 0; for (let k = 0; k < 40; k++) { const m = { id: "m" + k, kind: "fresh", spot: "midwood:court", price: 4, stock: 900, hold: 900, box: 300, at: 0, owed: 0, carry: 0, n: 0, sold: 0, rent: {} }; const q = R.settle(m, "court", D.HOUR_MS * 24 * 3, Object.assign({ hourAt: ms => (ms / D.HOUR_MS) % 24, holyAt: () => false }, o), share); rob += q.robbed; sold += q.sold; } return { rob, sold }; }; return [run({}, 1), run({ noTheft: true }, 0.85)]; })`);
      t.check("by a machine: nobody touches the box, and a few customers walk on by", r[0].rob > 0 && r[1].rob === 0 && r[1].sold < r[0].sold && r[1].sold > r[0].sold * 0.75, JSON.stringify(r));
    });
  },
};
