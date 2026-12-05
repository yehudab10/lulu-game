// 🚪🚗 CAR DOORS on her OTHER parked cars (ci/cardoors landing 2) — features/cars: a car of hers left at a kerb in town
// is a real parked car; ✋ GET IN opens ITS driver's door (the same beat as her own car: the door swings, she steps in,
// it shuts behind her) instead of the hop. The parked car stays on the street until she's in the seat, then her driven
// car takes its place — never two cars, never a blink. MEDIUM tier (cars.js runs on LOW, where it's still the hop).
module.exports = {
  name: "cardoorscars",
  query: "&enable=cars,town,foot,world,day,phone,shops,garage",
  save2d: { totalCoins: 400, cruiseUnlocked: true, ownedSkins: ["pink", "purple"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, D = "ctx.cars.debug";
    const tick = () => g(`(${D}.track(), ${D}.syncProps(), true)`);
    const prop = k => g(`(() => { const p = ${D}.S.props["${k}"]; return p && ctx.traffic.cars.includes(p.c) ? { x: p.c.x, z: p.c.z, h: p.c.h } : null; })()`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 9000);
    await g(`(${D}.S.migrated || ${D}.migrate(), true)`);
    await g(`(ctx.town.load("lakewood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood loads", 120000)) return;
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
    await g(`ctx.town.warp({ town: "lakewood", exitS: ctx.town.exitOf("lakewood", 0), quiet: true })`);
    await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "in Lakewood", 8000);
    await g(`(L3.setState("playing"), ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.traffic.config.enabled = false, true)`);
    await t.frames(6);
    // purple left at a kerb near her; she gets out of pink beside it
    const k = await g(`(() => { const k = ctx.town.curbSpot({ near: { x: ctx.car.pos.x, z: ctx.car.pos.z }, minD: 8, maxD: 120, len: 6 }); return k ? { x: k.x, z: k.z, h: k.h } : null; })()`);
    t.check("a kerb spot for purple", !!k);
    if (!k) return;
    await g(`ctx.cars.leaveAt("purple", Object.assign({ kind: "left" }, (p => ({ town: p.town, lx: p.lx, lz: p.lz, h: p.h }))(${D}.poseOf(${JSON.stringify(k)}))))`);
    await g(`(() => { ctx.car.place(${k.x} + 14 * Math.sin(${k.h}), ${k.z} + 14 * Math.cos(${k.h}), ${k.h}); ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; return true; })()`);
    await g(`(ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 8000)) return;
    await tick(); await tick();
    const p = await prop("purple");
    t.check("purple stands at its kerb", !!p);
    if (!p) return;
    t.check("…its build has a door (MEDIUM)", await g(`ctx.carDoors.has(${D}.S.props.purple.c.obj, 1)`));
    await t.L(`import("./js/core/ctx.js").then(m => { const W = window.__cdw = { getin: [], seated: [] }; m.on("foot:getin", e => W.getin.push(e)); m.on("foot:seated", e => W.seated.push(e)); })`);
    // stand beside its driver's side, a step back
    await g(`(() => { const F = ctx.foot.debug.F; const x = ${p.x} + 2.2 * Math.cos(${p.h}) - 1.6 * Math.sin(${p.h}), z = ${p.z} - 2.2 * Math.sin(${p.h}) - 1.6 * Math.cos(${p.h}); F.pos.x = x; F.pos.z = z; F.vel.set(0, 0, 0); F.lulu.obj.position.set(x, 0, z); return true; })()`);
    await t.frames(6);
    const pr = await t.L(`(() => { const e = document.querySelector(".prompt"); return e ? e.textContent : ""; })()`);
    t.check("✋ says GET IN — your purple car", /GET IN/.test(pr), pr);
    await t.tap(0);
    await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.getin || __lulu3d.state === "playing"`, "the get-in starts", 4000);
    const gi = await t.L(`JSON.stringify(window.__cdw.getin)`);
    t.check("✋ GET IN → through ITS door (not the hop)", /"door":true/.test(gi), gi);
    await t.until(`(() => { const c = __lulu3d.ctx, p = c.cars.debug.S.props.purple; return p && c.carDoors.angle(p.c.obj, 1) > 0.6; })()`, "its door swings open", 3000);
    const mid = await g(`(() => { const p = ${D}.S.props.purple; return { there: !!p && ctx.traffic.cars.includes(p.c), a: p ? +ctx.carDoors.angle(p.c.obj, 1).toFixed(2) : -1 }; })()`);
    t.check("…the parked car stays on the street while its door is open", mid.there && mid.a > 0.6, JSON.stringify(mid));
    const ok = await t.until(`__lulu3d.state === "playing" && __lulu3d.ctx.car.skinKey === "purple"`, "she's driving purple", 4000);
    const se = await t.L(`JSON.stringify(window.__cdw.seated)`);
    t.check("…seated in ≤ 1 s, driving purple", ok && /"door":true/.test(se) && (JSON.parse(se)[0] || {}).secs <= 1.0, se);
    await tick();
    t.check("…the parked copy is gone (one car, not two)", !(await prop("purple")) && await g(`ctx.traffic.cars.filter(c => c.data && c.data.carsKey === "purple").length === 0`));
    await t.frames(20);
    t.check("…nothing left open", await g(`ctx.carDoors.debug.live.size === 0`), String(await g(`ctx.carDoors.debug.live.size`)));
  },
};
