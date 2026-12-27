// 🚜 CAREERS — THE FARMER'S LEFTOVERS (plan §6.10; features/careers/tractor.js, crows.js, market.js; SWITCH.farmx):
//   • the TRACTOR: the farm's scenery tractor is careers' live one by the barn; a farmer ✋ → she drives it (very slow);
//     on the highway's lanes long enough → a trooper's IMPEDING TRAFFIC, a small fine ONCE a ride (a sink), one line;
//     out of it → it stays where she left it (the barn's spot stays empty: never two tractors). Not a farmer: no ✋ at it.
//   • CROWS: a growing bed of hers the crows picked today → three drawn crows land on it; she walks up → they scatter
//     (nothing lost); she lets them be → one unit off that bed's harvest (at most two), never the whole bed; once a day
//   • the SUNDAY MARKET in Midwood: up only on a Sunday morning (world clock), five stalls with stallholders; Kugel
//     Acres' stall sells her crates at the better Sunday price through the same career cap; a weekday: no stalls
// + the pictures (--shots): smoke-shots/3d-careersfarm2-*.png
const S0 = 4650;
const SHOTS = process.argv.includes("--shots");
module.exports = {
  name: "careersfarm2",
  fast: !SHOTS,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=world,farm,foot,useit,atmos,careers,clothes,earn,phone,pets,law,town,homes,storefronts" + (SHOTS ? ",highwaylook,horizon" : ""),
  save2d: { totalCoins: 2000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: SHOTS ? "high" : "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 400)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const LV = `ctx.farm.debug.live`, D = `ctx.careers.debug`, FW = `ctx.careers.debug.farm`, TR = `ctx.careers.debug.tractor`, CW = `ctx.careers.debug.crows`, MK = `ctx.careers.debug.market`, C = `ctx.careers`;
    const DAY = 86400000;
    const shots = async (name, settle = 12) => {
      if (!SHOTS) return;
      for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(settle); await t.shot(`${name}-${w}x${h}`); }
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };
    const stand = (x, z) => g(`(() => { const sp = ${LV}.L.spot, w = ctx.farm.debug.local(sp, ${x}, ${z}, {}), F = ctx.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.vel && F.vel.set && F.vel.set(0, 0, 0); return true; })()`);
    const closeDlg = async () => { for (let i = 0; i < 20 && await g(`ctx.dialogOpen`); i++) { await t.L(`import("./js/core/dialog.js").then(m => { m.dialogFastForward(); if (m.isChoiceOpen()) { const b = [...document.querySelectorAll("#dialog .opt")].pop(); b && b.click(); } else m.closeDialog(); return true; })`); await t.frames(4); } };

    await g(`(${D}.SWITCH.farmx = true, true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 999, ctx.G.tutorial = false, ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`(() => { const s = ${S0} - 30, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = ctx.car.vz = 0; ctx.world.prebuild && ctx.world.prebuild(s); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
    if (!await t.until(`!!__lulu3d.ctx.farm.debug.live.L.herd && !!__lulu3d.ctx.farm.debug.live.L.yankel`, "the farm is alive", 90000)) return;
    const T0 = Date.UTC(2026, 11, 14, 12) + new Date(Date.UTC(2026, 11, 14, 12)).getTimezoneOffset() * 60000;     // a Monday noon
    await g(`(${D}.K.clock = ${T0}, ${LV}.L.force.rest = false, ${FW}.W.force.rest = false, ${D}.K.quiet = true, true)`);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun" && !!__lulu3d.ctx.foot.debug.F`, "on foot", 10000);
    await t.frames(10);

    await step("tractor", async () => {
      t.check("the farm's scenery tractor is careers' live one now (by the barn)", await g(`!!${TR}.TC.obj && ${TR}.TC.obj.parent === ${LV}.L.spot.obj && ${TR}.TC.obj.visible`));
      const A = await g(`(() => { const a = ${TR}.parkedAt(); return a; })()`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${A.x} + 1.5, 0.05, ${A.z} + 1.5); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      t.check("not a farmer: no ✋ at the tractor", await g(`${TR}.spot.pos() === null`));
      await g(`(${D}.hire("farmer"), true)`);
      t.check("a farmer: ✋ DRIVE THE TRACTOR", await g(`!!${TR}.spot.pos() && /TRACTOR/.test(${TR}.spot.label())`));
      await shots("tractor-parked");
      await g(`(${TR}.spot.act(), true)`);
      if (!await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.foot.vehicle && __lulu3d.ctx.foot.vehicle.kind === "farm_tractor"`, "on the tractor", 10000)) return;
      await t.frames(6);
      t.check("she drives it: the tractor's shell (four wheels that turn), very slow handling, the parked one hidden", await g(`ctx.foot.shellObj && ctx.foot.shellObj.getObjectByName("Wheel_RL") && ctx.car.stats.top <= 0.35 && !${TR}.TC.obj.visible`));
      t.check("…Lulu sits on it (an open seat: it drove by itself)", await g(`(() => { const o = ctx.foot.shellObj.getObjectByName("TractorLulu"); return !!o && o.visible && Math.abs(o.position.x) < 0.1; })()`));
      t.check("a two-sided farm sign reads the right way from behind too", await t.L(`import("./js/features/farm/geo.js").then(m => { const T = new m.Geo(1); T.face([0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1,1],true); const at = i => T.uv[i * 2], x = i => T.pos[i * 3]; return [0,1,2,3,4,5].every(i => at(i) === x(i)) && [6,7,8,9,10,11].every(i => at(i) === 1 - x(i)); })`));
      await shots("tractor-drive");
      const c0 = await coins();
      await g(`(${TR}.TC.force.lanes = true, true)`);
      await t.until(`__lulu3d.ctx.careers.debug.tractor.TC.cited`, "the trooper", 60000);
      const c1 = await coins();
      t.check(`on the lanes: IMPEDING TRAFFIC, a small fine (${c0} → ${c1})`, c1 === c0 - 25 && await g(`${TR}.TC.cites === 1`));
      await t.frames(30);
      t.check("…once a ride (no second fine)", await coins() === c1 && await g(`${TR}.TC.cites === 1`));
      await g(`(${TR}.TC.force.lanes = null, true)`);
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "out of the tractor", 10000);
      await t.frames(4);
      t.check("out of it: it stays where she parked it (her ride now), the barn's spot stays empty — never two tractors", await g(`ctx.foot.vehicle && ctx.foot.vehicle.kind === "farm_tractor" && !${TR}.TC.obj.visible`));
    });

    await step("crows", async () => {
      // her lease + a potato bed planted yesterday (growing, not ripe)
      const day = await g(`${FW}.FM.dayNo(${T0})`);
      await g(`(() => { const F = ${FW}.F(); F.until = ${T0} + 7 * ${DAY}; F.beds[0] = { c: "potato", d: ${day} - 1, w: [${day} - 1] }; F.crow = { d: -1, done: [] }; return true; })()`);
      await g(`(${CW}.CW.force.bed = 0, true)`);
      const b0 = await g(`(() => { const b = ctx.farm.plots()[0]; return { x: b.x1 + 3.6, z: (b.z0 + b.z1) / 2 }; })()`);
      await stand(b0.x, b0.z);
      await g(`(() => { const F = ctx.foot.debug.F, sp = ${LV}.L.spot, b = ctx.farm.plots()[0], w = ctx.farm.debug.local(sp, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, {}); const h = Math.atan2(w.x - F.pos.x, w.z - F.pos.z); F.h = h; F.lulu.obj.rotation.y = h; return true; })()`);
      // (a poplar behind the beds stood between the lens and her: a green wall on a phone)
      const TREE = await t.L(`import("./js/core/seethrough.js").then(m => { let o = null; __lulu3d.ctx.scene.traverse(x => { if (x.name === "FarmStatic") o = x; }); if (!o) return null; const c = o.geometry.attributes.color; let n = 0; for (let i = 0; i < c.count; i++) if (c.getX(i) > 3) n++; return { cut: m.isSeeThrough(o.material), n, all: c.count }; })`);
      t.check("the farm's trees are cut away between the lens and her, like every tree", !!TREE && TREE.cut && TREE.n > 500 && TREE.n < TREE.all / 2, JSON.stringify(TREE));
      await t.until(`!!__lulu3d.ctx.careers.debug.crows.CW.flock`, "the crows come", 15000);
      await t.until(`__lulu3d.ctx.careers.debug.crows.CW.flock && __lulu3d.ctx.careers.debug.crows.CW.flock.phase === "peck"`, "they land", 10000);
      const n = await g(`(() => { let n = 0; ${CW}.CW.flock.G.traverse(o => { if (o.name === "Crow") n++; }); return n; })()`);
      t.check(`three drawn crows on her bed (${n})`, n === 3);
      await shots("crows");
      const b = await g(`(() => { const b = ctx.farm.plots()[0]; return { x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 }; })()`);
      await stand(b.x, b.z + 1);
      await t.until(`!__lulu3d.ctx.careers.debug.crows.CW.flock || __lulu3d.ctx.careers.debug.crows.CW.flock.phase === "out"`, "they scatter", 10000);
      t.check("she walks up: they scatter, nothing lost", await g(`(${FW}.F().beds[0].k | 0) === 0 && ${FW}.F().crow.done.includes(0) && ${CW}.CW.stats.scared === 1`));
      await t.until(`!__lulu3d.ctx.careers.debug.crows.CW.flock`, "they're gone", 10000);
      // a second visit she ignores → a peck (the rule, pure, with the flock's own timer)
      await g(`(${FW}.F().crow.done = [], true)`);
      await stand(0, 40);
      await t.until(`!!__lulu3d.ctx.careers.debug.crows.CW.flock`, "the crows again", 15000);
      await g(`(${CW}.CW.flock.phase = "peck", ${CW}.CW.flock.t = 999, true)`);
      await t.frames(4);
      t.check("let be: one unit off that bed (never the whole bed)", await g(`(${FW}.F().beds[0].k | 0) === 1 && ${CW}.CW.stats.pecked === 1`));
      await g(`(${CW}.CW.force.bed = null, true)`);
      await t.frames(80);
      t.check("settled for today: the crows don't come back to it", await g(`!${CW}.CW.flock || ${CW}.CW.flock.i !== 0`));
    });

    await step("market", async () => {
      await g(`(${MK}.MK.force.date = ${T0}, true)`);
      t.check("a Monday: no market", await g(`${MK}.open() === false`));
      await g(`(${MK}.MK.force.date = ${T0 - DAY} + 1 * 3600000 - 3 * 3600000 + 0, true)`);      // (Sunday 10:00)
      t.check("a Sunday morning: the market is up (world clock)", await g(`${MK}.open() === true`));
      await g(`(${MK}.MK.force.date = ${T0 - DAY} + 6 * 3600000, true)`);                       // (Sunday 18:00)
      t.check("…and packed up by the evening", await g(`${MK}.open() === false`));
      await g(`(${MK}.MK.force.open = true, true)`);
      await g(`(ctx.foot.active && ctx.foot.end("test"), true)`);
      await g(`(ctx.town.load("midwood"), true)`);
      await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "midwood loads", 120000);
      await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 30000)) return;
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
      await t.until(`__lulu3d.ctx.careers.debug.market.MK.built`, "the stalls go up", 10000);
      await t.until(`__lulu3d.ctx.careers.debug.market.MK.people.length >= 4`, "the stallholders", 20000);
      t.check("five stalls, four stallholders (Yankel's stall is hers)", await g(`${MK}.MK.stalls.length === 5 && ${MK}.MK.people.length === 4`));
      const st = await g(`${MK}.MK.stalls[2].front`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${st.x}, 0.05, ${st.z}); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      t.check("✋ at Kugel Acres' stall: SELL", await g(`!!${MK}.spot.pos() && /SELL AT KUGEL ACRES/.test(${MK}.spot.label())`));
      await shots("market");
      await g(`(${FW}.F().crates = { cucumber: 6 }, ${MK}.MK.force.date = ${T0}, true)`);
      const q = await g(`(() => { const F = JSON.parse(JSON.stringify(${FW}.F())); return ${FW}.FM.sell(F, ${T0}, "2026-12-14", 9999, 1).coins; })()`);
      const c0 = await coins(), p0 = await g(`${C}.paidToday()`);
      const r = await g(`${MK}.sellHere()`);
      const got = (await coins()) - c0;
      t.check(`her crates sell at the Sunday price: ${got} for 6 (Yankel's stand: ${q}) — through the career cap`, r && r.units === 6 && got > q && got === (await g(`${C}.paidToday()`)) - p0);
      await g(`(${MK}.MK.force.open = false, true)`);
      await t.frames(4);
      t.check("the market packs up: the stalls go", await g(`!${MK}.MK.built`));
    });
  },
};
