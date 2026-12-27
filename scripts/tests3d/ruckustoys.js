// 🥒 RUCKUS step 4: launchers, traps, Fishel's suitcase and the piano. They hit, they go off the wrong way (never a heart), they cost, they can be had
// crookedly; nothing with a child near, on Shabbos or in gentle; everybody gets up; nothing pays.
const make = part => ({
  name: part === "toys" ? "ruckustoys" : "ruckustraps",
  viewport: { width: 844, height: 390 }, hasTouch: true,
  query: "&ruckus=1&seasonDate=2026-11-16T12:00&enable=homes,town,law,foot,atmos,interiors,seasons,houseitems,crime,react,moves,roll,ruckus",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink", pepperSpray: 0 },
  async run(t) {
    const g = t.game, U = (e, ...a) => t.until(e.replace(/(^|[^.\w])ctx\./g, "$1__lulu3d.ctx."), ...a), D = "ctx.ruckus.debug", Y = `${D}.toys`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await U(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.law.hold(9999), ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.town.load("midwood"), true)`);
    await U(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 240000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await U(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "in Midwood", 60000);
    await g(`(ctx.town.debug.place("Avenue J", 150, 1.75, 0, 1), ctx.foot.start("droveOff"), true)`);
    await U(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 60000);
    await U(`${D}.peds().length > 20 && ${D}.things.length > 0`, "people on the street", 60000);
    await g(`(${D}.FORCE.day = false, ${D}.R.force.place = "", ${D}.CM.due = 1e9, ${Y}.TY.force.back = false, window.__ev = [], ${D}.ON.push((e, d) => window.__ev.push([e, d.what || d.how || "", d.power || 0, !!d.unseen])), window.__c0 = ctx.G.coins, true)`);
    const n = await g(`import("/3d/js/features/houseitems/act.js").then(m => { const W = ${D}.WEAPONS, I = ctx.houseitems.debug.ITEMS, L = Object.keys(W).filter(k => W[k].launch); return [L.length, L.every(k => I[k] && I[k].uses > 0 && W[k].back > 0 && m.WIRE.includes("RK:" + k + ":1") && ctx.ruckus.prop(k)), m.WIRE.length <= 64, ["peel", "rake"].every(k => I[k] && ctx.ruckus.prop(k) && ${D}.weaponOf(k) === "hands")]; })`);
    t.check("five launchers, each with a thing, a way to go wrong, a code friends can see; traps are never swung", n[0] === 5 && n[1] && n[2] && n[3], JSON.stringify(n));
    // a street of her own; `near` = somebody d metres ahead of her
    const meet = (d, id) => g(`(() => { const D = ${D}; D.clear(); ${Y}.clearToys(); D.R.dukes = 0; D.R.boom = null; ctx.G.invT = 0; ctx.G.hearts = 3; window.__ev.length = 0; const f = ctx.foot.debug.F, s = window.__s || (window.__s = { x: f.pos.x, z: f.pos.z, h: ctx.car.h }); f.pos.x = s.x; f.pos.z = s.z; f.vel.set(0, 0, 0); f.lulu.obj.rotation.y = s.h; const sx = Math.sin(s.h), sz = Math.cos(s.h);
      for (const p of D.peds()) if (D.never(p) === "child" && Math.hypot(p.x - s.x, p.z - s.z) < 80) { p.x += 500; p.holdT = 99; p.chatT = 99; }
      const L = D.offers(s.x, s.z, 400).map(o => o.p).filter(p => p.kind === "walker"), p = L[0]; L.slice(1).forEach(q => { if (Math.hypot(q.x - s.x, q.z - s.z) < 25) { q.x += 300; q.holdT = 99; q.chatT = 99; } }); p.x = s.x + sx * ${d}; p.z = s.z + sz * ${d}; p.h = s.h + Math.PI; p.holdT = 30; p.chatT = 30; p.rkNature = "back"; window.__p = p;
      ctx.houseitems.debug.clear(); ${id ? `ctx.houseitems.add("${id}", null, false);` : ""} D.input.itemHeld = false; return D.never(p); })()`);
    const hold = async () => { await U(`${D}.R.mode === "" && !${D}.R.tum`, "ready", 15000); await t.frames(6); await g(`(${D}.R.force.held = true, true)`); await t.page.keyboard.down("KeyG"); await U(`${D}.R.mode === "wind" && ${D}.R.P > 0.5`, "winding up", 20000); await g(`(${D}.R.force.held = false, true)`); await t.page.keyboard.up("KeyG"); };
    const kid = (x, z) => g(`(() => { const k = window.__k = ${D}.peds().find(p => ${D}.never(p) === "child" && p.look === "kid"); k.out = true; k.x = ${x}; k.z = ${z}; k.holdT = 99; k.chatT = 99; return true; })()`), noKid = () => g(`(window.__k.x += 700, true)`);
    const uses = () => g(`(() => { const b = ctx.houseitems.bag[0]; return b ? b.uses : 0; })()`);
    if (part === "toys") {
    await g(`(ctx.crime.debug.CR.force.cop = false, true)`);          // (five hits in a row: when the town's patrol car drove by it saw two of them, and she was in the station instead of winding up. A cop who sees it: tests "crime", "ruckusfly")
    for (const [id, d] of [["sling", 9], ["cannon", 11], ["hose", 5], ["glove", 4], ["cake", 1.6]]) {
      await meet(d, id); await t.frames(4); const u0 = await uses(); await hold();
      const hit = await U(`window.__ev.some(e => e[0] === "hit")`, `${id} lands`, 20000);
      t.check(`${id}: somebody ${d} m off goes flying, and one is gone`, !!hit && (await uses()) === u0 - 1, `${u0} → ${await uses()}`);
      if (id === "cannon") { t.check("everybody gets up", !!await U(`${D}.ACT.length === 0`, "up and off", 40000)); }
    }
    // the wrong way round
    await meet(9, "cannon"); await g(`(${Y}.TY.force.back = true, true)`); await t.frames(4); await hold();
    t.check("it goes off the wrong way: SHE flies, he doesn't", !!await U(`${D}.R.tum`, "over she goes", 20000) && !await g(`window.__ev.some(e => e[0] === "hit")`)); await U(`!${D}.R.tum`, "up again", 30000);
    t.check("…and it never costs a heart", await g(`ctx.G.hearts === 3`)); await g(`(${Y}.TY.force.back = false, true)`);
    // a child over there
    await meet(10, "sling"); await kid("window.__p.x + 1.5", "window.__p.z"); await t.frames(4); const u1 = await uses(); await hold(); await t.frames(30);
    t.check("a child beside him: it never leaves her hand", (await uses()) === u1 && !await g(`window.__ev.some(e => e[0] === "hit")`)); await noKid();
    } else {
    // 🍌
    await meet(12, "peel"); await t.frames(4); await t.page.keyboard.press("KeyG"); t.check("a tap leaves the peel on the sidewalk", !!await U(`${Y}.TR.length === 1`, "it's there", 15000));
    const step = () => g(`(() => { const o = ${Y}.TR[0], p = window.__p, f = ctx.foot.debug.F; o.t = 9; f.pos.x = o.x - Math.sin(window.__s.h) * 4; f.pos.z = o.z - Math.cos(window.__s.h) * 4; p.x = o.x; p.z = o.z; return true; })()`);
    await kid(`${Y}.TR[0].x + 2`, `${Y}.TR[0].z`); await g(`(${Y}.TR[0].kidT = 0, true)`); await step(); await t.frames(25); t.check("a child near: nobody slips", await g(`${Y}.TR.length === 1 && !window.__p.stunt`)); await g(`(window.__p.x += 12, window.__k.x += 700, ${Y}.TR[0].kidT = 0, true)`);          // (he steps off first: with the child gone he slips on the very next frame)
    await step(); t.check("he slips, feet first", !!await U(`window.__ev.some(e => e[0] === "trap" && e[1] === "peel")`, "whoops", 15000) && await g(`${Y}.TR.length === 0`)); await U(`${D}.ACT.length === 0`, "up again", 40000);
    await meet(12, null); await g(`(() => { const s = window.__s, o = ${Y}.put("rake", s.x + Math.sin(s.h) * 1.6, s.z + Math.cos(s.h) * 1.6, 0); o.t = 9; ctx.cam.free.yaw = s.h; return true; })()`); await t.page.keyboard.down("KeyW");          // ("up" is where the camera looks: straight at it)
    t.check("her own rake: it's hers too, no heart", !!await U(`window.__ev.some(e => e[0] === "trap" && e[1] === "rake")`, "thwonk", 20000) && await g(`ctx.G.hearts === 3 && ${Y}.TR.length === 1`)); await t.page.keyboard.up("KeyW"); await U(`!${D}.R.tum`, "up", 30000);
    await g(`(${D}.FORCE.day = true, true)`); await t.frames(20); t.check("Shabbos: what lay there is put away", await g(`${Y}.TR.length === 0 && !ctx.ruckus.canLay()`)); await g(`(${D}.FORCE.day = false, true)`);
    // 🧳
    await g(`(() => { const D = ${D}, o = D.things.find(o => o.kind === "piano"), f = ctx.foot.debug.F; const q = ${Y}.FI.at; window.__fi = q; f.pos.x = q.x + q.n.x * 1.8; f.pos.z = q.z + q.n.z * 1.8; ctx.houseitems.debug.clear(); D.S.fish = null; return !!o; })()`);
    await U(`${Y}.FI.g && ${Y}.FI.g.p && ${Y}.FI.g.p.obj.visible`, "Fishel", 60000);
    for (const p of [0]) await g(`(() => { for (const p of ${D}.peds()) if (${D}.never(p) === "child") { p.x += 900; p.holdT = 99; p.chatT = 99; } return true; })()`);
    await g(`(${Y}.FI.cop = false, ${Y}.FI.copT = 99, true)`);
    const buy = async k => { await g(`(${Y}.FI.cop = false, ${Y}.FI.copT = 99, ${Y}.deal(), true)`); await U(`__lulu3d.ctx.dialogOpen`, "the suitcase", 15000); await U(`[...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden").length >= 5`, "five things to say", 20000); await g(`(() => { const o = [...document.querySelectorAll("#dialog .opt")].filter(b => b.style.visibility !== "hidden")[${k - 1}]; if (o) o.click(); return !!o; })()`); await U(`!__lulu3d.ctx.dialogOpen`, "said", 15000); await t.frames(4); };
    const pr = await g(`[${Y}.onTop()[0], ${Y}.price(${Y}.onTop()[0])]`), w0 = await g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`); await buy(1);
    const w1 = await g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`); t.check("a thing out of the suitcase costs what it says", w0 - w1 === pr[1] && await g(`ctx.houseitems.has("${pr[0]}")`), `${pr} ${w0} → ${w1}`);
    t.check("the next one is dearer; it eases off with time", await g(`(() => { const a = ${Y}.price("${pr[0]}"), t = ${D}.S.fish.t; ${D}.S.fish.t = t - 4 * 36e5; const b = ${Y}.price("${pr[0]}"); ${D}.S.fish.t = t; return a > ${pr[1]} && b === ${pr[1]}; })()`));
    await g(`(${Y}.TY.force.steal = true, true)`); const od = await g(`${Y}.stealOdds()`); await buy(4); t.check("“Is that your MOTHER?”: one for nothing, and he's wiser", (await g(`ctx.houseitems.bag.length`)) === 2 && (await g(`ctx.houseitems.bag[1].stolen`)) && (await g(`${Y}.stealOdds()`)) < od);
    await g(`(${Y}.TY.force.steal = false, ctx.G.hearts = 3, ctx.G.invT = 0, true)`); await buy(4); t.check("…or he invented that one: a glove on a spring, no heart", !!await U(`${D}.R.tum`, "boing", 15000) && await g(`ctx.G.hearts === 3`)); await U(`!${D}.R.tum`, "up", 30000);
    await g(`(${D}.S.mode = "gentle", true)`); await t.frames(10); t.check("gentle: no Fishel, no traps", await g(`!${Y}.FI.g.p.obj.visible && !ctx.ruckus.canLay()`)); await g(`(${D}.S.mode = "full", true)`);
    // 🎹
    const under = `(() => { const D = ${D}; D.clear(); window.__ev.length = 0; ctx.G.invT = 0; ctx.G.hearts = 3; const o = ${Y}.PI.o || D.things.find(o => o.kind === "piano"), c = ${Y}.ropeAt(o), f = ctx.foot.debug.F, p = window.__p; f.pos.x = c.x + o.n.x; f.pos.z = c.z + o.n.z; f.vel.set(0, 0, 0); p.x = o.x; p.z = o.z; p.holdT = 40; p.chatT = 40; for (const q of D.peds()) if (q !== p && q.x != null && Math.hypot(q.x - o.x, q.z - o.z) < 9) { q.x += 300; if (q.dogPos) q.dogPos.x += 300; q.holdT = 99; q.chatT = 99; } window.__an = D.animals().filter(a => Math.hypot(a.x - o.x, a.z - o.z) < 6).length; return o.st; })()`;
    await g(under); await t.frames(12); await kid(`${Y}.PI.o.x + 5`, `${Y}.PI.o.z`); t.check("a child on the block: the rope stays where it is", await g(`${Y}.drop() === false && ${Y}.PI.ph === ""`)); await noKid();
    await g(under); t.check("a dog on its leash by the X: she won't", await g(`(() => { const p = ${D}.peds().find(p => p !== window.__p && p.x != null), o = ${Y}.PI.o, d0 = p.dogPos, x0 = p.x, z0 = p.z; p.x = o.x + 2; p.z = o.z; p.dogPos = { x: o.x + 1, z: o.z }; const t0 = ctx.time; ctx.time = t0 + 9; const r = ${Y}.drop(); ctx.time = t0; p.dogPos = d0; p.x = x0; p.z = z0; return r === false && ${Y}.PI.ph === ""; })()`)); await t.frames(30);
    await g(under); const c2 = await g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`); t.check("she lets go", await g(`${Y}.drop()`), await g(`JSON.stringify([window.__an, ${D}.animals().map(a => [+(a.x - ${Y}.PI.o.x).toFixed(1), +(a.z - ${Y}.PI.o.z).toFixed(1), a.what || "dog"]).filter(a => Math.hypot(a[0], a[1]) < 8), ${Y}.PI.o.st])`));
    t.check("flat as a coin", !!await U(`${D}.ACT.some(a => a.tum && a.tum.ph === "press" && a.b.S.sy < 0.2)`, "plonk", 15000)); t.check("…then an accordion, then he goes home", !!await U(`${D}.ACT.length === 0`, "up", 60000));
    t.check("somebody's mother's piano: sixty coins", !!await U(`window.__ev.some(e => e[0] === "bill")`, "the movers", 60000) && (await g(`import("/3d/js/core/save.js").then(m => m.wallet.coins)`)) <= c2 - 60);
    await g(`(() => { const o = ${Y}.PI.o; o.st = "up"; ${Y}.TY.force.back = true; return true; })()`); await U(`!${D}.keeper().p`, "he's gone in", 60000); await g(under); await t.frames(6); await g(`${Y}.drop()`);
    t.check("her hand's still in the rope: up she goes, and down, no heart", !!await U(`${D}.R.tum && ${D}.R.body && ${D}.R.body.S.y > 2`, "very high up", 15000) && await g(`ctx.G.hearts === 3`)); await U(`!${D}.R.tum`, "down again", 30000);
    }
    t.check("nothing of it paid a coin", await g(`ctx.G.coins <= window.__c0`));
  },});
module.exports = make("toys"); module.exports.make = make;          // (the second half: ruckustraps.js)
