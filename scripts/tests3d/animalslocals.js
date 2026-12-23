// 🦝 THE CITY'S OWN ANIMALS (roadmap 89 ⑤, features/animals/locals.js), played: who is out at which hour · Nudelman's true garbage, the swap, the cans (a racket the
//   house listens to) · Ziskind crosses and the cars wait, his crumb is worth Malka · Perel's three days · Shoko's train and the walk home · the choir.
//   ALOC=<names> runs only those; --shots with ALOC_PICS=1 saves pictures (ALOC_WIDE=1 sideways, ALOC_TOWN=lakewood).
const PART = (process.env.ALOC || "").split(",").filter(Boolean), PICS = !!process.env.ALOC_PICS, TOWN = process.env.ALOC_TOWN || "midwood";
module.exports = {
  name: "animalslocals", viewport: process.env.ALOC_WIDE ? { width: 844, height: 390 } : { width: 390, height: 844 },
  query: "&enable=world,town,life,atmos,storefronts,foot,homes,interiors,places,shops,perks,houseitems,secrets,pets,farm,animals",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.ALOC_Q || "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, X = `ctx.animals.debug`, LC = `${X}.LC`, U = (c, l, ms = 12000) => t.until(c.replace(/\bctx\./g, "__lulu3d.ctx."), l, ms), coins = () => g(`ctx.pets.debug.coins()`), log = ev => g(`${LC}.log.filter(l => l.ev === "${ev}")`);
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    if (!await g(`ctx.town.active && ctx.town.id === "${TOWN}"`)) { await g(`(ctx.town.load("${TOWN}"), true)`); await U(`ctx.town.loaded("${TOWN}")`, "the town's models", 60000); await g(`ctx.town.enter({ town: "${TOWN}", speed: 0 })`); await U(`ctx.town.active && ctx.town.id === "${TOWN}"`, "in town"); }
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("afternoon"), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true), ${X}.ST.force = { key: "none", name: "Latke", i: 999 }, true)`);
    if (await g(`ctx.state`) !== "footRun") await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await U(`ctx.foot.phase === "walk"`, "on foot"); await U(`ctx.animals.debug.PAPER.posters().length > 4 && ctx.homes.doors().length > 6`, "walls and doors", 30000);
    /** Bring her to one of them, at an hour: `off` m in front, a little aside. */
    const go = async (k, hour, off = 1.3, side = 0.9, turn = 0.75) => {
      await g(`(${LC}.force.hour = ${hour}, ${LC}.force.only = "${k}", ctx.atmos.debug.time("${hour > 20 || hour < 6 ? "night" : hour > 16 ? "golden" : "afternoon"}"), true)`); await t.frames(20);
      const at = await g(`${X}.spotsNow()["${k}"]`); if (!t.check(`${k}: has a place`, !!at, JSON.stringify(at && [at.x, at.z]))) return null;
      const h = at.h == null ? 0 : at.h; await g(`(() => { const F = ctx.foot.debug.F, x = ${at.x} + Math.sin(${h}) * ${off} + Math.cos(${h}) * ${side}, z = ${at.z} + Math.cos(${h}) * ${off} - Math.sin(${h}) * ${side}; F.pos.set(x, 0, z); F.vel.set(0, 0, 0); F.lulu.obj.position.set(x, 0, z); const a = Math.atan2(${at.x} - x, ${at.z} - z); F.lulu.obj.rotation.y = a; F.h = a; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = a + ${turn}; return true; })()`);
      if (!await U(`ctx.animals.debug.LC.live.has("${k}")`, `${k} is here`, 6000)) return null; await t.frames(24); return at;
    };
    const press = async re => { await g(`(${LC}.near && (window.__act = ctx.foot.debug.F && ${X}.actLocal()), true)`); if (re) { if (!await U(`ctx.dialogOpen`, "it has something to say", 6000)) return false; for (let i = 0; i < 20; i++) { if (await t.L(`(() => { const b = [...document.querySelectorAll("#dialog .opt")].find(b => ${re}.test(b.textContent) && b.style.visibility !== "hidden"); if (b) b.click(); return !!b; })()`)) break; await t.frames(3); } await U(`!ctx.dialogOpen`, "said", 6000); } await t.frames(8); return true; };
    const strip = async (n, k = 4, gap = 14) => { if (PICS) for (let i = 0; i < k; i++) { await t.shot(`${TOWN[0]}-${n}-${i}`); await t.frames(gap); } };
    await step("hours", async () => {
      const r = await g(`({ noon: ctx.animals.outHere("midwood", 12, false), dusk: ctx.animals.outHere("midwood", 18, false), night: ctx.animals.outHere("midwood", 23, false), rest: ctx.animals.outHere("midwood", 23, true), lake: ctx.animals.outHere("lakewood", 23, false), far: ctx.animals.outHere("manhattan", 23, false) })`);
      t.check("who's out at which hour", r.noon.join() === "pigeon,stray" && r.dusk.join() === "pigeon,stray,waiter" && r.night.join() === "raccoon,stray,choir" && r.lake.join() === "raccoon,choir" && !r.far.length, JSON.stringify(r)); t.check("Shabbos: only a cat, asleep", r.rest.join() === "stray");
    });
    await step("raccoon", async () => {
      if (!await go("raccoon", 22)) return; await strip("raccoon"); const c0 = await coins(); await press(/What's new/); t.check("nothing's free", (await log("wants")).length === 1);
      await press(/crust/); t.check("three coins of crust", await coins() === c0 - 3 && (await log("crust")).length === 1); await press(/What's new/); const tip = (await log("tip")).pop(); await strip("raccoon-tip", 2, 10);
      const ok = tip && await g(`(() => { const id = ${JSON.stringify(tip.id)}, h = ctx.homes.household(id), k = "${tip.kind}"; return h && h.name === ${JSON.stringify(tip.name)} && (k === "secret" ? !!ctx.secrets.findAt(id) : k === "empty" ? ctx.homes.sceneAt(id).id === "out" : true); })()`); t.check("what he says about a house is true", !!ok, JSON.stringify(tip));
      const many = await g(`(() => { const o = {}; ${LC}.told = null; for (let i = 0; i < 60; i++) { const p = ${X}.spotsNow().raccoon, q = ${X}.garbage(p.x, p.z); if (q) { o[q.kind] = (o[q.kind] | 0) + 1; if (q.kind === "secret" && !ctx.secrets.findAt(q.id)) o.lie = 1; } } return o; })()`); t.check("he knows different things, none of them a lie", !many.lie && Object.keys(many).length > 1, JSON.stringify(many));
      await g(`(ctx.houseitems.add("kugel", null, false), true)`); await press(/Swap/); const sw = (await log("swap")).pop(); t.check("a kugel for something he found", !!sw && await g(`ctx.houseitems.bag.some(b => b.id === "${sw && sw.got}") && !ctx.houseitems.bag.some(b => b.id === "kugel")`), JSON.stringify(sw));
      await press(/say hello/); t.check("the cans: a racket for the whole block", await g(`${LC}.racket && ${LC}.racket.t > 50`)); await strip("raccoon-cans", 3, 30);
      const id = await g(`(() => { const r = ${LC}.racket; return ctx.homes.doors().filter(h => { const s = ctx.homes.sceneAt(h.id); return s && s.here && s.here.some(k => !/baby|dog|cat/.test(k)); }).map(h => [h.id, Math.hypot(h.ap.x - r.x, h.ap.z - r.z)]).sort((a, b) => a[1] - b[1])[0][0]; })()`); await g(`(() => { const H = ctx.homes.debug.byId("${id}"), F = ctx.foot.debug.F; F.pos.set(H.ap.x, 0, H.ap.z); return ctx.homes.enter("${id}", "sneak"); })()`);
      if (await U(`ctx.state === "interior"`, "she's in a house", 15000)) await U(`ctx.animals.debug.LC.log.some(l => l.ev === "racket")`, "whoever's home listens to the cans, not to her", 15000) || console.log("   ", JSON.stringify(await g(`({ inside: ${LC}.inside, r: ${LC}.racket, house: ctx.homes.house, id: ctx.animals.debug.room() && ctx.animals.debug.room().def.id, res: ctx.animals.debug.room() && ctx.animals.debug.room().data.V && ctx.animals.debug.room().data.V.res.map(r => r.kind) })`))); await g(`(ctx.animals.debug.room() && ctx.animals.debug.room().leave(), true)`); await U(`ctx.state === "footRun"`, "out", 20000);
      t.check("no coins came out of him", await coins() <= c0);
    });
    await step("pigeon", async () => {
      if (!await go("pigeon", 12, 3, 2)) return; await U(`(() => { const o = ctx.animals.debug.LC.live.get("pigeon"); return o && o.road; })()`, "he crosses", 70000); await strip("pigeon", 5, 24);
      const p = await g(`(() => { const c = ${LC}.live.get("pigeon").c[0]; return { x: c.x, z: c.z, hz: ${X}.HZ.list.some(h => h.what === "pigeon") }; })()`); t.check("every driver has him on the list", p.hz);
      await g(`(() => { const c = ${LC}.live.get("pigeon").c[0], F = ctx.foot.debug.F; F.pos.set(c.x + 1, 0, c.z + 1); return true; })()`); await t.frames(3); const c0 = await coins(); await press(/crumb/); t.check("a crumb: two coins, and he owes her one", await coins() === c0 - 2 && await g(`${X}.S.pal.owed === 1`)); await strip("pigeon-near", 2);
      await g(`(${LC}.force.malka = true, window.__m = null, ctx.animals.malka(null).then(r => window.__m = r), true)`); await U(`window.__m`, "Malka", 9000); t.check("Malka lets it go, once", await t.L(`window.__m.up === true && /Ziskind|pad|shoe/.test(window.__m.line)`) && await g(`${X}.S.pal.owed === 0`) && await g(`ctx.animals.malka(null).then(r => r === null)`));
    });
    await step("stray", async () => {
      if (!await go("stray", 12)) return; await strip("stray"); const n0 = await g(`ctx.pets.mine().length`);
      for (const d of [100, 100, 101, 102]) { await g(`(${LC}.force.day = ${d}, true)`); await press(/tuna/); await t.frames(10); }
      await U(`ctx.pets.mine().some(p => p.name === "Perel")`, "three days of tuna: she's decided", 9000); t.check("the same day counts once; she's home, free, and not at the laundromat", await g(`ctx.pets.mine().length`) === n0 + 1 && (await log("tuna")).length === 3 && await g(`${X}.S.pal.perel === "home" && !ctx.animals.outHere("midwood", 12, false).includes("stray")`)); await t.frames(30); await strip("stray-home", 2);
    });
    await step("waiter", async () => {
      await g(`(${LC}.force.comes = false, true)`); const at = await go("waiter", 18); if (!at) return; await strip("waiter"); await press(/Wait with/); await press(/walk you home/); if (!await g(`!!${LC}.live.get("waiter").walk`)) return t.check("he leads", false);
      const to = await g(`${LC}.live.get("waiter").walk.to`); t.check("a real walk, not next door", Math.hypot(to.x - at.x, to.z - at.z) > 40, Math.hypot(to.x - at.x, to.z - at.z).toFixed(0));
      await g(`(${X}.eachTick = () => { const o = ${LC}.live.get("waiter"), F = ctx.foot.debug.F; if (!o || ctx.__stop) return; const c = o.c[0], dx = c.x - F.pos.x, dz = c.z - F.pos.z, d = Math.hypot(dx, dz); if (d > 2.4) { F.pos.x += dx / d * 0.11; F.pos.z += dz / d * 0.11; } }, true)`); await t.frames(90); await strip("waiter-walk", 3, 40);
      await U(`ctx.animals.debug.LC.log.some(l => l.ev === "home" && l.by === "her")`, "he found his door", 150000); await strip("waiter-door", 3, 16); await g(`(${X}.eachTick = null, true)`); t.check("soup, no coins", await g(`ctx.perks.has("fed")`));
      await U(`!ctx.animals.debug.LC.live.has("waiter")`, "he went in", 30000); await g(`(${LC}.t = 0, ${LC}.force.comes = true, true)`); await go("waiter", 18, 2.6, 1.4); 
      // (the trains go by the device's clock, one in 210 s, and a quick machine plays the 260 s this waited in half as many: the next one is brought
      //  to eight seconds from now. Not in the last half minute of a round, where the count starts over)
      for (let i = 0; i < 40 && await g(`(Date.now() / 1000) % 210 > 180`); i++) await t.page.waitForTimeout(1000);
      await g(`(${LC}.force.train = 112 - (Date.now() / 1000) % 210, true)`);
      await U(`ctx.animals.debug.LC.log.some(l => l.ev === "home" && l.by === "train")`, "the train he's on", 120000); await strip("waiter-man", 6, 26);
    });
    await step("choir", async () => { if (!await go("choir", 22, 1.6, 1.2)) return; await strip("choir", 5, 30); for (let i = 0; i < 3; i++) { await press(); await t.frames(50); } t.check("she sang, they answered", (await log("sing")).length === 3 && await g(`!!${LC}.racket`)); await strip("choir-sing", 3); });
  },
};
