// 🌉 The places on the highway (features/landmarks): each stands where the lap says, built ahead + let go behind; nothing of
// them on a lane; the road never runs into the river's cut; the tunnel is a room (light, echo, no rain) and its walls hold her
// car without stopping it; a train on the world's clock; the same places a lap later; budgets on MEDIUM + LOW.
module.exports = {
  name: "landmarks",
  query: "&enable=landmarks,atmos,party",
  save2d: { totalCoins: 100, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" } },
  async run(t) {
    const G = c => t.game(c), LM = "ctx.landmarks";
    await G(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.state === "playing"`, "the drive starts")) return;
    await G(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.atmos.debug.weather("clear"), true)`);
    const go = (s, d = 1.75, v = 0) => G(`(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.G.hearts = 3; ctx.G.invT = 0; if (L3.state !== "playing") L3.setState("playing"); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d};
      ctx.car.vx = Math.sin(p.h) * ${v}; ctx.car.vz = Math.cos(p.h) * ${v}; ctx.car.vF = ${v}; ctx.world.prebuild(${s}); ctx.cam.snap(); return true; })()`);
    const marks = await G(`${LM}.marks.map(m => ({ id: m.id, at: m.at, to: m.to }))`);
    for (const m of marks) {
      await go((m.at + m.to) / 2 - 60);
      await t.frames(16);
      const r = await G(`(() => { const L = ${LM}.debug.LIVE.get("${m.id}"); if (!L) return null; const w = ctx.world.highway, V = ctx.car.pos.clone(), n = {}; let bad = 0, tris = 0, meshes = 0;
        L.group.updateMatrixWorld(true);
        L.group.traverse(o => { if (!o.isMesh || o === L.train || o.isInstancedMesh || o.name === "landmark-glare") return; meshes++; const P = o.geometry.attributes.position, ix = o.geometry.index; tris += (ix ? ix.count : P.count) / 3;
          for (let i = 0; i < P.count; i += 3) { V.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); if (V.y < 0.2 || V.y > 4.6) continue; w.nearest(V.x, V.z, ${(m.at + m.to) / 2}, n); if (Math.abs(n.d) < 8.7 && n.s > ${m.at - 8} && n.s < ${m.to + 8}) bad++; } });
        return { bad, tris: Math.round(tris), meshes }; })()`);
      t.check(`${m.id} stands at lap metre ${m.at}, nothing of it over a lane below 4.6 m`, !!r && r.bad === 0, JSON.stringify(r));
      t.check(`…cheap: ≤ 6 meshes, ≤ 30k triangles`, !!r && r.meshes <= 6 && r.tris <= 30000, JSON.stringify(r));
    }
    await go(3400); await t.frames(16);
    t.check("far from them all: nothing is kept", (await G(`${LM}.debug.info().live`)).filter(x => x !== "viaduct").length === 0, JSON.stringify(await G(`${LM}.debug.info().live`)));
    await go(16000 + 5200); await t.frames(20);
    t.check("a lap later the pickle stands there again", (await G(`${LM}.debug.info().live`)).includes("pickle"));

    // the river: the ground is open under the bridge and nowhere else on the road
    await go(7860); await t.frames(16);
    const cut = await G(`(() => { const L = ${LM}.debug.LIVE.get("river"), c = L.cut, w = ctx.world.highway, p = {}; let inn = 0, out = 0;
      for (let s = 7000; s < 8800; s += 4) { w.at(s, p); const x = p.x - c.x, z = p.z - c.z, a = x * c.fx + z * c.fz, l = x * -c.fz + z * c.fx; const hit = Math.abs(a) < 65 && Math.abs(l) < 640; if (hit) (s > 7788 && s < 7932 ? inn++ : out++); } return { inn, out }; })()`);
    t.check("the creek is cut under the bridge only", cut.inn > 25 && cut.out === 0, JSON.stringify(cut));

    // online the road's plan (crossings, tolls, parades) keeps off them, on every lap
    const plan = await G(`(() => { const R = ctx.party.worldPlan.road; let bad = [], n = 0; for (let k = -80; k < 240; k++) { const sl = R.slot(k); if (!sl) continue; n++; const x = ((sl.s % 16000) + 16000) % 16000;
      if ((x > 6325 && x < 6640) || (x > 7755 && x < 7965) || (x > 2620 && x < 2700)) bad.push([sl.id, Math.round(x)]); } return { n, bad, yes: ${LM}.busy(6400, 6600), lap: ${LM}.busy(22400, 22600), no: ${LM}.busy(4000, 4200) }; })()`);
    t.check("the shared road's plan puts nothing big in the tunnel, on the bridge or under the viaduct", plan.n > 20 && plan.bad.length === 0 && plan.yes && plan.lap && !plan.no, JSON.stringify(plan));

    // the tunnel is a room
    await go(6480, 1.75, 10); await t.frames(30);
    const inn = await G(`({ k: ${LM}.debug.S.inTunnel, sun: ctx.lights.sun.intensity, roof: ${LM}.debug.S.roof })`);
    await go(6900, 1.75, 10); await t.frames(40);
    const outside = await G(`({ k: ${LM}.debug.S.inTunnel, sun: ctx.lights.sun.intensity, roof: ${LM}.debug.S.roof })`);
    t.check("in the tunnel the sun is gone and the rain can't reach her; out again it's back", inn.k > 0.9 && inn.roof && outside.k === 0 && !outside.roof && inn.sun < outside.sun * 0.5, JSON.stringify({ inn, outside }));

    // the wall holds her, and lets her slide on
    await go(6420, 5.25, 24);
    await t.hold(7, 0.6); await t.stick(0.35);
    let maxD = 0; for (let i = 0; i < 20; i++) { await t.frames(3); maxD = Math.max(maxD, Math.abs(await G(`ctx.car.d`))); }
    await t.stick(0); await t.hold(7, 0);
    const w1 = await G(`({ d: ctx.car.d, v: ctx.car.speed, h: ctx.G.hearts, wall: ${LM}.debug.S.wall })`);
    t.check("leaning on the tunnel's wall: she scrapes along it, never through, still rolling, no heart lost", maxD < 9.1 && w1.wall > 0 && w1.v > 10 && w1.h === 3, JSON.stringify({ maxD, ...w1 }));
    await go(6420, 1.75, 0);
    await G(`(() => { const c = ctx.car; c.h -= 1.35; c.vx = Math.sin(c.h) * 27; c.vz = Math.cos(c.h) * 27; return true; })()`);
    await t.frames(24);
    t.check("driving straight INTO it hurts", await G(`ctx.G.hearts`) < 3 && Math.abs(await G(`ctx.car.d`)) < 9.2, JSON.stringify(await G(`[ctx.G.hearts, ctx.car.d]`)));

    // the quiet stretches' places live: the film runs, the balloons sway, the lamp turns and shines at night only
    const twice = async (s, id, f) => { await go(s); await t.frames(16); const get = () => G(`(() => { const L = ${LM}.debug.LIVE.get("${id}"); return L ? ${f} : null; })()`); const a = await get(); await t.frames(40); return [a, await get()]; };
    const film = await twice(12800, "drivein", "L.film.at"); t.check("the drive-in's film runs", film[0] != null && film[1] > film[0], JSON.stringify(film));
    const sway = await twice(9900, "balloons", "+L.balloons.instanceMatrix.array[13].toFixed(3)"); t.check("the balloons sway on their ropes", sway[0] != null && sway[1] !== sway[0], JSON.stringify(sway));
    const day = await twice(15000, "lighthouse", "[+L.lamp.rotation.y.toFixed(2), L.beam.visible]"); await G(`(ctx.atmos.debug.time("night"), true)`); const dark = await twice(15000, "lighthouse", "[+L.lamp.rotation.y.toFixed(2), L.beam.visible]"); await G(`(ctx.atmos.debug.time("noon"), true)`);
    t.check("the lighthouse turns, and shines at night only", day[0] && !day[1][1] && dark[1][1] && dark[1][0] !== dark[0][0], JSON.stringify({ day, dark }));

    // the train
    await go(2560); await t.frames(16);
    const tr = await G(`(() => { const L = ${LM}.debug.LIVE.get("viaduct"), f = ms => ${LM}.debug.trainAt(ms, L.line); let on = 0; for (let i = 0; i < 95; i++) if (f(i * 1000) != null) on++; return { on, same: Math.abs(f(12345) - f(12345 + 95000 * 7)) < 1e-3, step: f(11000) - f(10000), y: L.line.y }; })()`);
    t.check("a freight crosses the viaduct on the clock, the same for everyone, now and then", tr.same && tr.on > 20 && tr.on < 75 && Math.abs(tr.step - 21) < 0.01 && tr.y > 9, JSON.stringify(tr));
  },
};
