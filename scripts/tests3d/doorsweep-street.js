// 🚪 ci/doors, round 2 — THE HIGHWAY'S OWN DOORS: Main Street's five (the bar, the school, the clinic, the precinct, the
// beach — features/foot's own door list, not the ✋ registry the other sweeps read) and the campus lab (badge only). In,
// out by the room's own exit → on foot at that door, not somewhere else on the road (runner: scripts/lib/doorsweep.js).
const S = require("../lib/doorsweep.js");
const READY = `L3.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready`;
module.exports = {
  name: "doorsweep-street",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=" + S.ENABLE + "&randomCalls=0",
  save2d: { totalCoins: 5000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { f: { meta: { tutorialDone: true } }, settings: { quality: "low" } },
  async run(t) {
    const g = t.game, miss = [];
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts", 90000)) return;
    await g(S.CALM);
    if (await g(`ctx.town.active`)) await g(`(ctx.foot.active && ctx.foot.end("test"), L3.setState("playing"), ctx.town.leave("reset"), true)`);
    await t.frames(30); await S.countRescues(t);
    const place = async (s, d) => {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
      if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
      await g(`(() => { const p = ctx.world.highway.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(${s}); ctx.cam.snap(); return true; })()`);
      await t.frames(40);
      return S.onFoot(t);
    };
    const s0 = await g(`ctx.car.s`);
    for (const kind of ["bar", "school", "hospital", "police", "beach"]) {
      // (a block the road has no room for is only dropped when its chunk is built — b.ok in foot/street.js —: then the next one)
      let n = null, up = false;
      for (let k = 0, from = s0; k < 4 && !up; k++) {
        n = await g(`ctx.foot.debug.nextDoorAt(${from}, "${kind}")`);
        if (!n) break;
        if (!await place(n.s - 12, n.side * 4)) return;
        up = await S.waitFor(t, `ctx.foot.debug.allDoors().some(d => d.id === "${kind}" && Math.abs(d.s - ${n.s}) < 40)`, 300);
        if (!up) { console.log(`  · ${kind} at ${Math.round(n.s)}: no building stands there`); from = n.s + 1; }
      }
      if (!up) { miss.push(`${kind}: ${n ? "no block of it was built" : "no such door on this road"}`); continue; }
      const d = await g(`(() => { const d = ctx.foot.debug.allDoors().find(d => d.id === "${kind}" && Math.abs(d.s - ${n.s}) < 40), p = ctx.world.road.point(d.s, d.side * (Math.abs(d.d) - 0.6), {}); return { x: d.x, z: d.z, px: p.x, pz: p.z }; })()`);
      await S.standAt(t, d.px, d.pz, d.x - d.px, d.z - d.pz, 12);
      const lab = await g(`((ctx.foot.debug.interactables() || {}).label || "")`);
      if (!/ENTER/.test(lab)) { miss.push(`${kind}: the ✋ says "${lab}"`); continue; }
      const u0 = await g(`window.__unstuckN || 0`);
      await t.tap(0);
      if (!await S.waitFor(t, READY, 1500)) { miss.push(`${kind}: didn't go in (${await g(`L3.state`)})`); await S.clearDialog(t, /leave|no/i); continue; }
      await t.frames(20);
      await g(`(__interiors.room.leave(), true)`);
      const out = await S.waitFor(t, `L3.state === "footRun"`, 900); await t.frames(40);
      const { probs, dist } = await S.outProbs(t, { at: d, world: "road", u0, near: 3.5, out });
      t.check(`Main Street · ${lab}: back out at the door (${dist.toFixed(1)} m)`, probs.length === 0, probs.join(", "));
    }
    // ── the campus lab ──
    const L = "ctx.campus.debug", LB = "ctx.campus.debug.lab";
    await g(`(${L}.LIFE.force.hour = 12, ${L}.LIFE.force.shut = false, ${LB}.LABF && (${LB}.LABF.force.slip = 0.99), true)`);
    if (await place(16000 + 2745 - 30, 20) && await S.waitFor(t, `${L}.C.spots.some(s => s.obj)`, 1500)) {
      const d = await g(`(() => { const f = ${LB}.doorAt(); return { x: f.x, z: f.z }; })()`);
      await S.standAt(t, d.x, d.z, 0, 1, 20);
      const u0 = await g(`window.__unstuckN || 0`);
      await g(`(${LB}.labDoor(), true)`);
      for (let i = 0; i < 8 && !await S.waitFor(t, READY, 90); i++) await S.clearDialog(t, /badge in|wait/i, 3);
      if (await S.waitFor(t, READY, 900)) {
        await g(`(__interiors.room.leave(), true)`);
        const out = await S.waitFor(t, `L3.state === "footRun"`, 900); await t.frames(40);
        const { probs, dist } = await S.outProbs(t, { at: d, world: "road", u0, near: 4.5, out });
        t.check(`the campus lab: back out at its door (${dist.toFixed(1)} m)`, probs.length === 0, probs.join(", "));
      } else miss.push("the campus lab: " + await g(`L3.state`));
    } else miss.push("the campus isn't there");
    t.check("every one of the highway's own doors was gone through", miss.length === 0, miss.join(" | "));
  },
};
