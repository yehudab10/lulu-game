// 🚁 Hoch Air (features/chopper, roadmap 102): the whole trip played — his desk on E 34th St, up the stairs, into the seat, over the real road to
// Lakewood with her hand on the stick, down behind the trees; the coins go out and never come in. Pictures: CH_SHOTS=1 --shots · CH_UP=1 upright.
const UP = !!process.env.CH_UP;
module.exports = {
  name: "chopper", viewport: UP ? { width: 390, height: 844 } : { width: 844, height: 390 },
  query: "&enable=chopper,foot,town,world,atmos,airport,homes,life,manhattan&randomCalls=0",
  save2d: { totalCoins: 1000 }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = `__lulu3d.ctx.chopper.debug.R.on`, tag = UP ? "up-" : "", coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const phase = (p, label, ms = 60000) => t.until(`${R} && ${R}.phase === "${p}"`, label || p, ms), shot = n => t.shot(tag + n);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), ctx.G.invT = 9999, ctx.law && ctx.law.hold && ctx.law.hold(3600), ctx.town.load("midwood"), ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`(ctx.town.enter({ town: "midwood", exitS: ctx.town.exitOf("midwood"), speed: 0 }), true)`); await t.until(`__lulu3d.ctx.town.active`, "in Midwood", 60000);
    await g(`(ctx.foot.start("droveOff"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.weather("clear", 0, true), ctx.chopper.debug.C.force.shut = false, ctx.chopper.debug.C.force.storm = false, true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F.phase === "walk" && !!__lulu3d.ctx.chopper.site()`, "on foot, Hoch Air stands", 30000)) return;
    const stand = (x, z) => g(`(() => { const T = ctx.chopper.site(), w = T.w(${x}, 0, ${z}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = T.h + Math.PI; ctx.cam.free && ctx.cam.free.reset(T.h + Math.PI); return true; })()`);
    await stand(-4.4, 14); await t.frames(20); await shot("front"); await stand(-5.4, 9.2); await t.frames(12);
    t.check("✋ is Captain Hoch, at his desk on the ground floor", /Captain Hoch/.test(await g(`(p => p ? p.label : "")(ctx.foot.debug.interactables())`)));
    const O = await g(`ctx.chopper.offers()`); t.check("he offers Lakewood, JFK, Manhattan, once around and the roof he may not land on", O.map(o => o.id + ":" + o.to).join() === "far:lakewood,jfk:jfk,manhattan:manhattan,round:midwood,hall:midwood", JSON.stringify(O));
    const c0 = await coins(); if (!t.check("she books it", await g(`ctx.chopper.book("far").then(r => r === "")`))) return;
    t.check("the fare is taken (260)", await coins() === c0 - 260);
    await t.frames(70); await shot("stairs"); await t.until(`${R}.w1.i >= 3`, "at the top", 30000); await t.frames(20); await shot("roof");
    await phase("board", "at the door"); await t.frames(30); await phase("spool"); await t.frames(60); await shot("seat"); await phase("lift"); await t.frames(110); await shot("lift"); await phase("fly");
    t.check("up here she is busy: nobody robs, rings or stops her", await g(`ctx.engaged()`) === "flight");
    await t.frames(60); await shot("town"); const M = await g(`(i => ({ y: ctx.chopper.debug.R.on.heli.obj.position.y, len: ctx.chopper.debug.R.on.path.len, dur: ctx.chopper.debug.R.on.path.dur }))()`);
    t.check(`it is a trip of its own: ${Math.round(M.len)} m in ${Math.round(M.dur)} s`, M.len > 7000 && M.dur > 110 && M.dur < 190);
    const seen = { out: 0, back: 0, low: 999, high: 0, town: "" }; let asked = false, n = 0, hold = false;
    for (let i = 0; i < 260; i++) {
      await t.frames(24); if (!await g(`!!ctx.chopper.flying`)) break; const q = await g(`(r => ({ ph: r.phase, s: r.s / r.path.len, y: r.heli.obj.position.y, held: r.held, roll: r.roll, act: ctx.town.active ? ctx.town.id : "", wait: !!r.wait, d: Math.abs(ctx.foot.debug.F.d) }))(ctx.chopper.debug.R.on)`);
      if (q.ph !== "fly") break; seen.low = Math.min(seen.low, q.y); seen.high = Math.max(seen.high, q.y); if (!q.act && !seen.gone) { seen.gone = true; await shot("road"); } if (q.wait) seen.wait = (seen.wait || 0) + 1;
      if (!asked && await g(`ctx.dialogOpen`)) { asked = true; await t.frames(30); await shot("ask"); await t.click(/The truth/); }
      if (q.held > 0) { if (!hold) { hold = true; await t.frames(20); await shot("hold"); } await t.page.keyboard.up("ArrowLeft"); await t.page.keyboard.up("ArrowRight"); if (Math.abs(q.roll) > 0.05) await t.page.keyboard.down(q.roll > 0 ? "ArrowLeft" : "ArrowRight"); } else if (hold) { await t.page.keyboard.up("ArrowLeft"); await t.page.keyboard.up("ArrowRight"); }
      if (++n % 26 === 0) { await g(`(ctx.chopper.debug.R.on.view = ${(n / 26) % 3 | 0}, ctx.chopper.debug.R.on.viewT = 99, ctx.chopper.debug.R.on.snap = true)`); await t.frames(8); await shot("way" + n / 26); }
    }
    t.check("Hoch asked, and she told him", asked); t.check("the stick was hers for a while", hold); t.check(`the town ahead stood in time (${seen.wait || 0} waits)`, !(seen.wait > 2)); t.check(`never on the ground, never in the clouds (${seen.low.toFixed(0)}–${seen.high.toFixed(0)} m)`, seen.low > 8 && seen.high < 95);
    if (!await phase("land", "over the field", 90000)) return; await g(`(ctx.chopper.debug.R.on.view = 0, true)`); await t.frames(50); await shot("land"); t.check("Lakewood is the town under her", await g(`ctx.town.active && ctx.town.id === "lakewood" && !!ctx.chopper.site()`));
    await phase("down", "down", 40000); await t.frames(40); await shot("down"); await t.until(`!${R}`, "out", 60000); await t.frames(30); await shot("out");
    const E = await g(`({ st: ctx.state, ph: ctx.foot.debug.F.phase, y: ctx.foot.person.obj.position.y, vis: ctx.foot.person.obj.visible, shoe: !!ctx.chopper.debug.C.shoe, heli: ctx.scene.children.filter(o => o.name === "Chopper").length, S: Object.assign({}, ctx.chopper.debug.S), up: (r => [r.x, r.z])(ctx.foot.person.obj.rotation) })`);
    t.check("on her own two feet in Lakewood, one helicopter, one of it", E.st === "footRun" && E.ph === "walk" && Math.abs(E.y) < 0.12 && E.vis && E.heli === 1 && Math.abs(E.up[0]) + Math.abs(E.up[1]) < 0.02, JSON.stringify(E));
    t.check("a shoe is gone, or she put it on the letter", E.shoe !== (E.S.perfect > 0));
    if (E.shoe) { await g(`(() => { const o = ctx.chopper.debug.C.shoe.obj.position, F = ctx.foot.debug.F; F.pos.set(o.x + 0.8, 0, o.z + 0.8); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(16); await shot("shoe"); await t.key("KeyE"); await t.frames(10); t.check("she finds it", await g(`!ctx.chopper.debug.C.shoe`)); }
    t.check("coins only went out", await coins() === c0 - 260);
    const back = await g(`ctx.chopper.offers()`); t.check("and he'd take her home", back.map(o => o.id + ":" + o.to).join() === "far:midwood,jfk:jfk,round:lakewood,hall:lakewood", JSON.stringify(back));
    // a trip that never came down (the game closed in the air, the title): he owes her that trip, one free one. Never coins
    const c1 = await coins(), T = () => g(`JSON.stringify([ctx.chopper.debug.S.air, ctx.chopper.debug.S.ticket])`); t.check("the trip that landed owes her nothing", await T() === '["",""]', await T());
    await g(`(ctx.chopper.debug.S.air = "far", true)`); await t.frames(2); const F = await g(`(ctx.chopper.debug.landed(null), ctx.chopper.offers().find(o => o.id === "far"))`);
    t.check("a trip cut off in the air: the same one again is free, the others aren't, and no coins", F && F.price === 0 && /owes you/.test(F.label) && await g(`ctx.chopper.offers().every(o => o.id === "far" || o.price > 0)`) && await coins() === c1 && await T() === '["","far"]', JSON.stringify(F));
    t.check("she flies it: nothing paid, and the ticket is used", await g(`ctx.chopper.book("far").then(r => r === "")`) && await coins() === c1 && await T() === '["far",""]', await T());
    await g(`(ctx.chopper.debug.abort("title"), true)`); await t.frames(4); t.check("cut off again: still owed, still no coins", await T() === '["","far"]' && await coins() === c1, await T());
  },
};
