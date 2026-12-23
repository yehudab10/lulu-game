// 🛞 Everything on wheels stands on its wheels (ci/polish-road): the bus, the ice-cream truck, the taxi, the box truck, the ambulance,
// a cop car, the sports car, her own: hard on the brakes, flat out in a bend, a knock, the grass: the body moves on its springs, the
// wheels stay on the road; a heavy one dips less far and slower than her convertible; standing still it is still.
module.exports = {
  name: "wheelsroad",
  viewport: { width: 1280, height: 720 },
  query: "&enable=law,rides,world,foot",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const G = c => t.game(c), RIDES = (process.env.WR_ONLY || "own,bus,icecream,truck,ambulance,taxi,cop,sports").split(",");
    await G(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.state === "playing"`, "the drive starts", 60000)) return;
    await G(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.weather("clear"), true)`);
    const place = (s, d, v) => G(`(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.G.hearts = 3; ctx.G.invT = 0; ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.world.prebuild(${s});
      ctx.car.vx = Math.sin(p.h) * ${v}; ctx.car.vz = Math.cos(p.h) * ${v}; ctx.car.vF = ${v}; ctx.car.roll = ctx.car.pitch = 0; ctx.traffic.clear(); ctx.cam.snap(); return true; })()`);
    // every wheel she's standing on: how far its middle is off where it stands at rest
    await t.L(`(() => { const C = __lulu3d.ctx, V = C.car.pos.clone(); window.__wh = () => { C.car.obj.updateMatrixWorld(true); const own = C.car.model.visible, root = own ? C.car.model : C.car.tilt, out = [];
      C.car.tilt.traverse(o => { if (!/^Wheel_/.test(o.name)) return; for (let p = o; p && p !== C.car.obj; p = p.parent) if (!p.visible) return; out.push(o); }); return out.map(o => o.getWorldPosition(V).y); }; return true; })()`);
    const rows = [];
    for (const id of RIDES) {
      if (id !== "own") { await t.L(`__lulu3d.ctx.rides.debug.board(${JSON.stringify(id)})`); if (!await t.until(`__lulu3d.ctx.rides.id === ${JSON.stringify(id)}`, `at the wheel: ${id}`, 40000)) continue; }
      await place(600, 1.75, 0); await t.frames(30);
      const rest = await t.L(`__wh()`);
      const gap = async () => { const [y, p, r, b] = await t.L(`[__wh(), __lulu3d.ctx.car.pitch, __lulu3d.ctx.car.roll, __lulu3d.ctx.car.speed]`); return { g: Math.max(0, ...y.map((v, i) => Math.abs(v - rest[i]))), p, r, v: b }; };
      let brake = 0, dive = 0, bend = 0, lean = 0, knock = 0, set = 0;
      await place(600, 1.75, 24); await t.hold(6, 1);
      for (let i = 0; i < 12; i++) { await t.frames(3); const q = await gap(); brake = Math.max(brake, q.g); dive = Math.max(dive, q.p); if (i === 6) await t.shot(`${id}-brake`); }
      await t.hold(6, 0);
      await place(1500, 1.75, 22); await t.hold(7, 0.7); await t.stick(0.9, 0);
      for (let i = 0; i < 7; i++) { await t.frames(3); const q = await gap(); bend = Math.max(bend, q.g); lean = Math.max(lean, Math.abs(q.r)); if (i === 4) await t.shot(`${id}-bend`); }
      await t.stick(0, 0); await t.hold(7, 0);
      await place(900, 1.75, 0); await t.frames(10); await G(`(ctx.car.applyImpulse(4, 3, 0), true)`);
      for (let i = 0; i < 6; i++) { await t.frames(2); knock = Math.max(knock, (await gap()).g); }
      await t.frames(90); { const q = await gap(); set = Math.max(Math.abs(q.p), Math.abs(q.r)); }
      rows.push([id, brake, dive, bend, lean, knock, set]);
      t.check(`${id}: its ${rest.length} wheels stay on the road, braking / in a bend / knocked`, rest.length >= 3 && Math.max(brake, bend, knock) < 0.045, `off by ${brake.toFixed(3)} / ${bend.toFixed(3)} / ${knock.toFixed(3)} m; nose down ${dive.toFixed(3)}, leans ${lean.toFixed(3)} rad`);
      t.check(`${id}: standing still, it is still`, set < 0.004, set.toFixed(4));
    }
    const own = rows.find(r => r[0] === "own"), bus = rows.find(r => r[0] === "bus");
    if (own && bus) t.check("the bus dips less than her convertible", bus[2] < own[2] * 0.8 && bus[2] > 0.008, `${bus[2].toFixed(3)} against ${own[2].toFixed(3)}`);
  },
};
