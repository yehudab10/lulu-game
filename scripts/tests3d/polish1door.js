// ✨ POLISH 1 — THE TOWNHOUSE-DOOR CAMERA (ci/polish1; 3d/docs/next/ci-redsweep6.md › Left): at lakewood:216:107 she stands
// at the front door and the free camera looks back from the house — the lens went through the front wall (one flat brick
// colour). Check: at every town house door, with the camera swung to each side of her, the lens stays on HER side of the
// door's wall. (--shots: the door at 216:107, upright and sideways; POLISH1_TAG=before on the old code.)
const TAG = process.env.POLISH1_TAG || "after";
module.exports = {
  name: "polish1door",
  fast: false,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town",
  save2d: { totalCoins: 60000, ownedSkins: ["pink"], selectedSkin: "pink", cruiseUnlocked: true, cruisePlayed: true },
  async run(t) {
    const g = t.game;
    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`__lulu3d.state === "playing"`, "a run", 60000);
    await g(`(ctx.town.load("lakewood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood's models load", 90000);
    await g(`ctx.town.enter({ town: "lakewood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood" && __lulu3d.ctx.realestate.homes().length > 20`, "into Lakewood (its homes)", 20000)) return;
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "out on foot", 8000);
    // she stands at a door facing it; the free camera is swung to look back FROM the house (yaw = the way out), then a little to each side
    const at = (id, swing) => g(`(() => { const rec = ctx.realestate.home(${JSON.stringify(id)}); if (!rec) return null; const F = ctx.foot.debug.F, x = rec.ap.x + rec.nx * 0.4, z = rec.ap.z + rec.nz * 0.4;
      F.pos.set(x, 0.05, z); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.foot.obj.rotation.y = Math.atan2(rec.door.x - x, rec.door.z - z);
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = Math.atan2(rec.nx, rec.nz) + ${swing}; ctx.cam.free.pitch = 0.2; } ctx.cam.snap && ctx.cam.snap(); window.__rec = rec; return true; })()`);
    const lens = () => g(`(() => { const rec = window.__rec, c = ctx.camera.position, F = ctx.foot.debug.F; return { out: +((c.x - rec.door.x) * rec.nx + (c.z - rec.door.z) * rec.nz).toFixed(2), boom: +Math.hypot(c.x - F.pos.x, c.z - F.pos.z).toFixed(2), drive: !!(ctx.town.onDrive && (ctx.town.onDrive(c.x, c.z) || ctx.town.onDrive((c.x + F.pos.x) / 2, (c.z + F.pos.z) / 2))), side: +Math.abs((c.x - rec.door.x) * rec.nz - (c.z - rec.door.z) * rec.nx).toFixed(1), her: +((F.pos.x - rec.door.x) * rec.nx + (F.pos.z - rec.door.z) * rec.nz).toFixed(2), yaw: +(ctx.cam.free ? ctx.cam.free.yaw : 0).toFixed(2), want: +Math.atan2(rec.nx, rec.nz).toFixed(2) }; })()`);
    const ID = "lakewood:216:107";
    await at(ID, 0); await t.frames(40);
    const L0 = await lens();
    t.check(`${ID}: looking back from the house, the lens is on HER side of the front wall (${JSON.stringify(L0)})`, L0.out > 0.15, JSON.stringify(L0));
    for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(20); await t.shot(`${TAG}-townhouse-door-${w}x${h}`); }
    await t.page.setViewportSize({ width: 390, height: 844 });
    if (process.env.POLISH1_DBG) {
      console.log("   · dbg:", JSON.stringify(await g(`(() => { const rec = window.__rec, pl = ctx.town.plan, F = ctx.foot.debug.F, L = pl.local(F.pos.x, F.pos.z, {}), D = pl.local(rec.door.x, rec.door.z, {});
        const near = pl.OCCLUDERS.map(r => ({ r: [r.x0, r.x1, r.z0, r.z1].map(v => +v.toFixed(1)), d: Math.max(r.x0 - L.x, L.x - r.x1, r.z0 - L.z, L.z - r.z1) })).sort((a, b) => a.d - b.d).slice(0, 2);
        return { her: [+L.x.toFixed(2), +L.z.toFixed(2)], door: [+D.x.toFixed(2), +D.z.toFixed(2)], key: rec.key || rec.kind, near, n: [rec.nx, rec.nz], rec: Object.keys(rec) }; })()`)));
      return;
    }
    if (process.env.POLISH1_AT) { const [id, sw] = process.env.POLISH1_AT.split("@"); await at(id, +sw); await t.frames(40); console.log("   · at:", JSON.stringify(await lens()), JSON.stringify(await g(`(() => { const c = ctx.camera.position; return { drive: !!(ctx.town.onDrive && ctx.town.onDrive(c.x, c.z)), fam: !!(ctx.home && ctx.home.isFamily && ctx.home.isFamily(c.x, c.z)) }; })()`))); for (const [w, h] of [[390, 844], [844, 390]]) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(30); console.log(`   · at ${w}x${h}:`, JSON.stringify(await lens()), "crane", await g(`ctx.cam.free.crane`), JSON.stringify(await g(`(() => { const c = ctx.camera.position, F = ctx.foot.debug.F; return { camY: +c.y.toFixed(2) }; })()`))); await t.shot(`at-${(process.env.POLISH1_AT_TAG || "")}${w}x${h}`); } return; }
    // every house in town, three swings
    const ids = await g(`ctx.realestate.homes().map(r => r.id)`);
    const bad = [];
    let n = 0;
    for (const id of ids.filter((_, i) => i % 3 === 0)) for (const sw of [0, 0.6, -0.6]) {
      if (!await at(id, sw)) continue;
      await t.frames(8); n++;
      const L = await lens();
      // (bad = behind the wall, IN that house: over its driveway or past its side — ≥ 3.5 m along the front from the door — the lens is in open air beside it)
      if (!(L.out > 0.1) && !L.drive && L.side < 3.5) bad.push(`${id}@${sw}:${L.out}/side ${L.side}/boom ${L.boom}`);
    }
    t.check(`${n} looks back from every third of ${ids.length} front doors: the lens never goes behind the door's wall (${bad.length} bad)`, bad.length === 0, bad.slice(0, 12).join(" "));
  },
};
