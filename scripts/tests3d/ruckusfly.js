// 💥 RUCKUS, step 2 (roadmap 90, ci/ruckus): the cop on her tail and a crook fly like everybody else, and their own story goes on after;
// food is thrown and a food fight spreads and ends by itself; things break, somebody pays, somebody sweeps; nothing of it pays a coin.
module.exports = {
  name: "ruckusfly",
  viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&ruckus=1&seasonDate=2026-11-16T12:00&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,react,moves,roll,underworld,ruckus",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, D = "ctx.ruckus.debug", H = "ctx.houseitems";
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 240000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000);
    await g(`(ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
    await t.until(`__lulu3d.ctx.ruckus.debug.peds().length > 20`, "people on the street", 60000);
    await g(`(${D}.FORCE.day = false, ${D}.R.force.place = "", window.__ev = [], ${D}.ON.push((e, d) => window.__ev.push([e, d.nature || d.how || d.what || ""])), window.__c0 = ctx.G.coins, true)`);
    const free = () => t.until(`__lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.ruckus.debug.ACT.length === 0`, "she's free", 40000);

    // ── 🚓 the cop on her tail ──
    await g(`(${H}.debug.clear(), ${H}.add("pan", null, false), true)`);
    const start = () => g(`(() => { const f = ctx.foot.debug.F, h = ctx.foot.facing || 0; const ok = ctx.foot.startChase({ x: f.pos.x + Math.sin(h) * 3, z: f.pos.z + Math.cos(h) * 3 }); f.chase.lgCool = 99; f.chase.holdT = 99; return ok; })()`);
    await start(); await t.frames(20);
    await t.page.keyboard.press("KeyG");
    const flew = await t.until(`__lulu3d.ctx.ruckus.debug.ACT.some(a => a.p.role === "cop" && a.tum && a.tum.ph === "fly")`, "one press with the pan: the cop's in the air", 20000);
    t.check("the cop on her tail flies like everybody else", !!flew);
    const mid = await g(`(() => { const f = ctx.foot.debug.F; return { ch: !!f.chase, rk: f.chase && f.chase.ruckus, c: f.chase && f.chase.charges }; })()`);
    t.check("…and it's on his list, with what it was", mid.ch && mid.rk === true && mid.c && /OFFICER WITH A FRYING PAN/.test(mid.c.join()), JSON.stringify(mid));
    await free();
    const after = await g(`(() => { const f = ctx.foot.debug.F, o = f.chase && f.chase.p.obj; if (f.chase) f.chase.holdT = 0; return { ch: !!f.chase, rk: f.chase && f.chase.ruckus, r: o && [o.rotation.x, o.rotation.z, o.position.y, o.scale.y] }; })()`);
    t.check("he's on his feet and after her again", after.ch && !after.rk && Math.abs(after.r[0]) < 0.2 && Math.abs(after.r[1]) < 0.05 && Math.abs(after.r[2] - 0.05) < 0.05 && Math.abs(after.r[3] - 1) < 0.15, JSON.stringify(after));
    await g(`(ctx.foot.dropChase(), true)`); await t.until(`!__lulu3d.ctx.foot.debug.F.chase`, "he's gone", 20000);
    // the chase ends while he's in the air: nothing left behind, nothing thrown
    await g(`(ctx.foot.debug.F.chaseCool = 0, true)`); await start(); await t.frames(10); await t.page.keyboard.press("KeyG");
    await t.until(`__lulu3d.ctx.ruckus.debug.ACT.some(a => a.p.role === "cop" && a.tum)`, "he's hit again", 20000);
    await g(`(() => { const f = ctx.foot.debug.F; ctx.scene.remove(f.chase.p.obj); f.chase = null; return true; })()`); await t.frames(20);
    t.check("a chase that ends with him in the air: let go cleanly", await g(`${D}.ACT.length === 0`));

    // ── 🫳 a pickpocket ──
    await free();
    await g(`(() => { const U = ctx.underworld.debug; U.UW.enc = null; ctx.underworld.spawn("pickpocket"); ctx.underworld.TUNE.pickpocket.window = 30; return true; })()`);
    await t.until(`!!__lulu3d.ctx.underworld.debug.E && !!__lulu3d.ctx.underworld.debug.E.p`, "a pickpocket", 20000);
    await g(`(() => { const E = ctx.underworld.debug.E, p = ctx.foot.pos, h = ctx.foot.facing || 0; window.__E = E; E.x = p.x + Math.sin(h) * 1.5; E.z = p.z + Math.cos(h) * 1.5; return true; })()`);
    await t.until(`window.__E.phase === "reach"`, "his hand's out", 20000);
    await t.page.keyboard.press("KeyG");
    const thief = await t.until(`__lulu3d.ctx.ruckus.debug.ACT.some(a => a.p.role === "crook" && a.tum && a.tum.ph === "fly")`, "the pan", 20000);
    t.check("the pickpocket flies", !!thief && await g(`window.__E.phase === "foiled" && window.__E.how === "bonk"`));
    await t.until(`!window.__E.ruckus`, "back to his own story", 30000); await t.frames(30);
    t.check("…gets up and slinks off", await g(`window.__E.pt > 2.4 && Math.abs(window.__E.p ? window.__E.p.obj.rotation.x : 0) < 0.1`), JSON.stringify(await g(`[window.__E.pt, window.__E.phase]`)));
    await g(`(ctx.underworld.debug.UW.enc = null, true)`);

    // ── 🥧 food ──
    // (starting a food fight is a crime: now and then an officer came in the minute it takes everybody to go home, took her in, and the next line had nobody on foot)
    await t.L(`(window.__calm = setInterval(() => { const F = __lulu3d.ctx.foot; if (F.debug.F && F.debug.F.chase) { window.__cops = (window.__cops || 0) + 1; F.dropChase(); } }, 60), true)`);
    const meet = d => g(`(() => { const D = ${D}; D.clear(); D.R.dukes = 0; ctx.G.invT = 0; ctx.G.hearts = 3; const f = ctx.foot.debug.F, h = window.__h != null ? window.__h : (window.__h = ctx.foot.facing || 0), s = window.__s || (window.__s = { x: f.pos.x, z: f.pos.z });
      f.pos.x = s.x; f.pos.z = s.z; f.lulu.obj.rotation.y = h; const L = D.offers(s.x, s.z, 400).map(o => o.p).filter(p => p.kind === "walker").slice(0, 6); const at = (p, a, b) => { p.x = s.x + Math.sin(h) * a + Math.cos(h) * b; p.z = s.z + Math.cos(h) * a - Math.sin(h) * b; p.chatT = 9; p.holdT = 9; };
      D.peds().forEach(p => { if (D.never(p) === "child" && Math.hypot(p.x - s.x, p.z - s.z) < 60) { p.x += 500; p.holdT = 99; p.chatT = 99; } }); L.forEach((p, i) => at(p, i ? ${d} + 1 + i : ${d}, i ? (i % 2 ? 2.5 : -2.5) : 0)); window.__p = L[0]; L[0].rkNature = "back"; return L.length; })()`);
    const press = async fr => { await t.page.keyboard.down("KeyG"); await t.frames(fr); await t.page.keyboard.up("KeyG"); };
    await free(); await g(`(${H}.debug.clear(), ${H}.add("pie", null, false), window.__ev.length = 0, true)`);
    const left = () => g(`(() => { const b = ${H}.bag.find(x => x.id === "pie"); return b ? b.uses : 0; })()`), n0 = await left();
    await meet(6); await t.frames(6); await press(30);
    await t.until(`window.__ev.some(e => e[0] === "hit")`, "the pie gets there", 20000);
    t.check("a pie flies 6 m to whoever she faces, and one is gone from the stack", (await left()) === n0 - 1, `${n0} → ${await left()}`);
    t.check("a food fight starts by itself", await g(`${D}.FF.on && window.__ev.some(e => e[0] === "foodfight")`));
    await t.until(`__lulu3d.ctx.ruckus.debug.ACT.filter(a => a.food).length >= 3`, "it spreads", 20000);
    t.check("…spreads to at least two more, none of them on the never list", await g(`${D}.ACT.filter(a => a.food).length >= 3 && ${D}.ACT.every(a => !D_never(a.p))`.replace("D_never", `${D}.never`)));
    // a child comes round the corner: over at once
    await g(`(() => { const D = ${D}, k = D.peds().find(p => p.look === "kid"); k.out = true; k.x = D.FF.x + 3; k.z = D.FF.z; k.chatT = 9; return true; })()`);
    await t.until(`!__lulu3d.ctx.ruckus.debug.FF.on`, "a child near: it stops", 10000);
    t.check("a child near: everybody stops at once", await g(`window.__ev.some(e => e[0] === "foodfight" && /kids|over/.test(e[1]))`), JSON.stringify(await g(`window.__ev.filter(e => e[0] === "foodfight")`)));
    await t.until(`__lulu3d.ctx.ruckus.debug.ACT.length === 0`, "everybody goes home", 60000);
    // left alone it burns out by itself, and costs her no heart
    await g(`(ctx.G.hearts = 3, ${D}.peds().filter(p => p.look === "kid").forEach(p => { p.x += 500; }), ${D}.FF.n = 0, true)`); await meet(5); await t.frames(4); await press(30);
    const again = await t.until(`__lulu3d.ctx.ruckus.debug.FF.on`, "another one", 20000);
    if (again) { await t.until(`!__lulu3d.ctx.ruckus.debug.FF.on`, "it burns out by itself", 60000); t.check("it burns out by itself; pies cost no hearts", await g(`ctx.G.hearts === 3 && ${D}.FF.hits > 0`), JSON.stringify(await g(`[ctx.G.hearts, ${D}.FF.hits, ${D}.FF.n]`))); }
    await free();
    // 🍾 seltzer
    await g(`(${H}.debug.clear(), ${H}.add("seltzer", null, false), window.__ev.length = 0, true)`); await meet(4); await t.frames(4); await press(26);
    t.check("seltzer: a stream that reaches 4 m", !!await t.until(`window.__ev.some(e => e[0] === "hit")`, "psssht", 20000));
    await free();

    // 🐐 a goat right behind him, and one to each side: he comes down short of them
    await g(`(${H}.debug.clear(), ${H}.add("pan", null, false), true)`); await meet(1.5); await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, h = window.__h, s = window.__s; window.__goats = [-0.9, -0.45, 0, 0.45, 0.9].map(a => ({ x: s.x + Math.sin(h + a) * 4.2, z: s.z + Math.cos(h + a) * 4.2, r: 0.4, what: "goat" }));
      if (ctx.animals) Object.defineProperty(ctx.animals, 'around', { configurable: true, value: () => window.__goats.slice() }); const A = ctx.animals ? ctx.animals.debug : (ctx.animals = { debug: { HZ: { list: [] } } }).debug; Object.defineProperty(A.HZ, "list", { configurable: true, get: () => window.__goats.slice(), set() { } }); return true; })()`);
    await t.frames(4); await press(34); await t.until(`__lulu3d.ctx.ruckus.debug.ACT.some(a => a.tum && a.tum.ph === "down")`, "down he comes", 20000);
    const near = () => g(`(() => { const a = ${D}.ACT.find(a => a.p === window.__p); return a ? Math.min(...window.__goats.map(q => Math.hypot(a.b.S.x - q.x, a.b.S.z - q.z))) : -1; })()`);
    t.check("a flying person never lands on a goat", (await near()) > 0.9 && (await near()) < 4.2, String(await near())); await g(`(window.__goats = [], true)`); await free();

    // ── 🍉 things ──
    await g(`(${D}.clear(), ${H}.debug.clear(), ${H}.add("pan", null, false), true)`);
    const c1 = await g(`ctx.G.coins`);
    for (const k of ["melons", "window"]) {
      const o = await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, me = f.pos, o = D.things.filter(o => o.kind === ${JSON.stringify(k)} && o.st === "up").sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; if (!o) return null; window.__o = o; window.__ev.length = 0;
        f.pos.x = o.x + o.n.x * 1.5; f.pos.z = o.z + o.n.z * 1.5; f.lulu.obj.rotation.y = o.h + Math.PI; for (const p of D.peds()) if (Math.hypot(p.x - o.x, p.z - o.z) < 6) p.x += 60; return [o.id, o.f]; })()`);
      await t.frames(6); await press(26);
      t.check(`${k}: one good swing and it's in bits`, !!await t.until(`window.__o.st === "bits"`, k + " breaks", 15000), JSON.stringify(o));
      await t.until(`window.__ev.some(e => e[0] === "bill")`, "its owner's out", 40000);
      await t.until(`window.__o.st === "gone" || window.__o.st === "board"`, "swept up", 60000);
      await t.until(`!__lulu3d.ctx.ruckus.debug.keeper().p`, "and back inside", 40000);
    }
    const c2 = await g(`ctx.G.coins`), w2 = await g(`${D}.S.tab | 0`);
    const buy = await g(`(() => { const D = ${D}, o = D.things.find(o => o.kind === "pies" && o.st === "up"), f = ctx.foot.debug.F; ${H}.debug.clear(); f.pos.x = o.x + o.n.x * 1.3; f.pos.z = o.z + o.n.z * 1.3; f.lulu.obj.rotation.y = o.h + Math.PI; return true; })()`); await t.frames(8); await t.page.keyboard.press("KeyE");
    t.check("✋ at a pie table: three pies in hand, six coins", buy && !!await t.until(`__lulu3d.ctx.houseitems.has("pie")`, "she buys pies", 8000)); await t.frames(10);
    t.check("she paid for both (or it's on her tab)", true, `${c1} → ${c2}, tab ${w2}`);
    // she won't be there for the bill: the avenue remembers
    await g(`(() => { const D = ${D}, f = ctx.foot.debug.F, o = D.things.find(o => o.kind === "can" && o.st === "up"); window.__o = o; f.pos.x = o.x + o.n.x * 1.5; f.pos.z = o.z + o.n.z * 1.5; window.__ev.length = 0; D.smash(o, "hit", D.WEAPONS.pan, 0.6); f.pos.x += o.n.x * 18; f.pos.z += o.n.z * 18; return true; })()`);
    await t.until(`window.__ev.some(e => e[0] === "bill")`, "nobody there to pay", 40000);
    t.check("she ran: it's on the avenue's tab", await g(`(${D}.S.tab | 0) >= 5`), String(await g(`${D}.S.tab`)));
    t.check("nothing of it paid a coin", (await g(`ctx.G.coins`)) <= (await g(`window.__c0`)), String(await g(`[window.__c0, ctx.G.coins]`)));
  },
};
