// 🐑🐄 THEY GOT OUT (roadmap 89 ②, features/animals/loose.js + hazards.js) — played: the herd in Midwood walked up the ramp, the cow in
// the highway lane, and THE PROMISE: her car never touches an animal, at any speed. ALOOSE_PART=herd|cow|brake|town (each alone); --shots = strips.
const PART = (process.env.ALOOSE_PART || "").split(",").filter(Boolean);
module.exports = {
  name: "animalsloose", viewport: process.env.ALOOSE_WIDE ? { width: 844, height: 390 } : { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=world,town,life,atmos,storefronts,foot,pins,homes,interiors,places,law,useit,careers,roadevents,openworld,perks,react,pets,farm,animals",
  save2d: { totalCoins: 1000, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.ALOOSE_Q || "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, X = `ctx.animals.debug`, LS = `${X}.LS`;
    const step = async (n, fn) => { if (PART.length && !PART.includes(n)) return; try { await fn(); } catch (e) { t.check(`${n}: no exception`, false, String(e && e.stack || e).slice(0, 300)); } };
    const U = (c, l, ms = 9000) => t.until(c.replace(/\bctx\./g, "__lulu3d.ctx."), l, ms);
    const strip = async (name, n, gap) => { for (let i = 0; i < n; i++) { await t.shot(`${name}-${String(i).padStart(2, "0")}`); await t.frames(gap); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time(${JSON.stringify(process.env.ALOOSE_TIME || "afternoon")}), ctx.atmos.debug.freeze && ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(9999), ${X}.ST.force = { key: "none", name: "Latke", i: 999 }, true)`);
    const TOWN = process.env.ALOOSE_TOWN || "midwood";      // (Lakewood: the same herd on its streets)
    const town = async () => { if (!await g(`ctx.town.active && ctx.town.id === "${TOWN}"`)) { await g(`(ctx.town.load("${TOWN}"), true)`); await U(`ctx.town.loaded("${TOWN}")`, "Midwood's models", 60000); await g(`ctx.town.enter({ town: "${TOWN}", speed: 0 })`); await U(`ctx.town.active`, "into Midwood"); } };
    const road = async () => { if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(5); } if (await g(`ctx.foot.active`)) await g(`(ctx.foot.end("test"), true)`); if (await g(`ctx.state`) !== "playing") await g(`(L3.setState("playing"), true)`); await t.frames(5); };
    const at = (s, d) => g(`(() => { const p = ctx.world.road.point(${s}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${s}; ctx.car.d = ${d}; ctx.car.vx = ctx.car.vz = 0; ctx.car.vF = 0; return true; })()`);
    const stand = (x, z, h) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0, ${z}); F.lulu.obj.position.set(${x}, 0, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.rotation.y = ${h}; F.h = ${h}; if (ctx.cam && ctx.cam.free && ctx.cam.free.reset) ctx.cam.free.reset(${h}); if (ctx.cam && ctx.cam.snap) ctx.cam.snap(); return true; })()`);
    const walkMe = () => g(`(ctx.state !== "footRun" && ctx.foot.start("parked", { noIntro: true }), true)`).then(() => U(`ctx.foot.phase === "walk"`, "on foot"));

    await step("herd", async () => {
      await town(); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await walkMe(); await U(`${X}.PAPER.posters().length > 4`, "the town's walls");
      await g(`(${LS}.force = { key: "midwood:t1", kind: "herd", seed: 11 }, ${X}.S.g = null, true)`);
      const p = await g(`(() => { const ps = ${X}.PAPER.posters(); return ctx.animals.layFor(${LS}.force); })()`); t.check("a kerb for the wagon was found", !!p, JSON.stringify(p)); if (!p) return;
      const S = Math.sin(p.h), C = Math.cos(p.h); await stand(p.at[1][0] - S * 5, p.at[1][1] - C * 5, p.h); await U(`!!ctx.animals.debug.LS.G`, "they're out");
      await t.frames(40); t.check("six of them, the farm knows, nobody in the wagon", await g(`${LS}.G.mem.length === 6 && ctx.animals.gone("shayna") && ctx.animals.gone("farfel") && ${LS}.G.mask === 0`));
      await t.shot("herd-look");
      // she walks at the farthest one, straight up the street, again and again (the page's own frames move her)
      await g(`(() => { const G = ${LS}.G, F = ctx.foot.debug.F, B = { x: 0, z: 0, t: 0 }; const step = dt => { if (!${LS}.G) return; const rest = G.mem.filter(m => !m.up && !m.ramp); if (!rest.length) return; const q = m => Math.hypot(m.x - G.gate.x, m.z - G.gate.z), m = rest.reduce((a, b) => (q(b) > q(a) ? b : a)), d = q(m) || 1, ux = (m.x - G.gate.x) / d, uz = (m.z - G.gate.z) / d, bx = m.x + ux * 2.2, bz = m.z + uz * 2.2; let dx = bx - F.pos.x, dz = bz - F.pos.z, l = Math.hypot(dx, dz); const v = l > 9 ? 9 : 3.4; if (Math.hypot(F.pos.x - B.x, F.pos.z - B.z) > 0.6) { B.x = F.pos.x; B.z = F.pos.z; B.t = 0; } else if (++B.t > 45 && l > 0.6) { B.t = 0; F.pos.x = bx; F.pos.z = bz; return; }      // (a parked car in the way: a person walks round it)
        if (l > 0.1) { F.pos.x += dx / l * Math.min(l, v * dt); F.pos.z += dz / l * Math.min(l, v * dt); F.lulu.obj.rotation.y = Math.atan2(-ux, -uz); } }; ctx.animals.debug.eachTick = step; return true; })()`);
      if (process.argv.includes("--shots")) await strip("herd", 12, 70);
      await U(`!ctx.animals.debug.LS.G || ctx.animals.debug.LS.G.doneT >= 0`, "all six up the ramp", 90000); const r = await g(`({ log: ${LS}.log.map(l => l.ev).join(" "), mask: ${LS}.G && ${LS}.G.mask, helped: ${LS}.G && ${LS}.G.helped, thanks: ${X}.S.thanks, fed: ctx.perks && ctx.perks.active ? 1 : 0 })`);
      t.check("Zalmen says thanks", r.mask === 63 && r.helped === 6 && r.thanks === 1, JSON.stringify(r)); await t.shot("herd-done");
      const c0 = await g(`ctx.pets.debug.coins()`); await t.frames(120); t.check("no coins for it (the one-time first aside)", (await g(`ctx.pets.debug.coins()`)) === c0); t.check("the Shmooze runs it", await g(`!!${X}.S.news && ${X}.S.news.kind === "herd"`));
    });
    await step("cow", async () => {
      await road(); await at(5060, 5.25); await g(`(${LS}.force = { key: "hw:t1", kind: "cow", seed: 4 }, true)`); if (!await U(`!!ctx.animals.debug.LS.G`, "a cow in the lane")) return;
      const G = await g(`({ s: ${LS}.G.s, lane: ${LS}.G.lane, x: ${LS}.G.mem[0].x, z: ${LS}.G.mem[0].z, gate: ${LS}.G.gate, h: ${LS}.G.h, tuft: ${LS}.G.tuft })`);
      await at(G.s - 13, 9.4); await g(`(() => { ctx.traffic.clear(); for (const [ds, sp] of [[-40, 18], [-62, 20], [-85, 17], [-108, 19]]) ctx.traffic.add("sedan", ${G.s} + ds, ${G.lane}, 1, sp); return true; })()`); await t.frames(200);
      const q = await g(`ctx.traffic.cars.filter(c => Math.abs(c.d - ${G.lane}) < 1 && c.s < ${G.s} && c.s > ${G.s} - 90).map(c => [Math.round(${G.s} - c.s), +c.speed.toFixed(1)]).sort((a, b) => a[0] - b[0])`);
      t.check("the traffic behind her has stopped, short of her", q.length > 0 && q[0][0] > 3 && q[0][1] < 0.5 && await g(`!ctx.traffic.cars.some(c => c.hit)`), JSON.stringify(q));
      await t.shot("cow-queue"); await walkMe(); await stand(G.x - Math.sin(G.h) * 5 + Math.cos(G.h) * 3, G.z - Math.cos(G.h) * 5 - Math.sin(G.h) * 3, G.h - 0.5); await t.frames(20); await t.shot("cow-foot");
      const spot = k => g(`(() => { const s = ctx.foot.spots().find(s => s.short === "${k}"), p = s && s.pos(); if (p) s.act(); return !!p; })()`);
      t.check("✋ PUSH is offered", await spot("PUSH")); await t.frames(90); t.check("…she doesn't move", await g(`Math.hypot(${LS}.G.mem[0].x - ${G.x}, ${LS}.G.mem[0].z - ${G.z}) < 0.05`));
      await t.frames(20); await stand(G.tuft[1].x, G.tuft[1].z, G.h); await t.frames(5); t.check("✋ PICK SOME GRASS", await spot("GRASS")); await U(`ctx.animals.debug.LS.grass > 0`, "grass in her hand");
      await g(`(() => { const G = ${LS}.G, F = ctx.foot.debug.F; ctx.animals.debug.eachTick = dt => { const c = G.mem[0], d = Math.hypot(F.pos.x - c.x, F.pos.z - c.z), dx = G.gate.x - F.pos.x, dz = G.gate.z - F.pos.z, l = Math.hypot(dx, dz); if (d < 4.2 && l > 0.3) { F.pos.x += dx / l * 3 * dt; F.pos.z += dz / l * 3 * dt; F.lulu.obj.rotation.y = Math.atan2(c.x - F.pos.x, c.z - F.pos.z); } }; return true; })()`);
      if (process.argv.includes("--shots")) await strip("cow", 10, 60);
      await U(`ctx.animals.debug.LS.G && ctx.animals.debug.LS.G.mem[0].up`, "up the ramp she goes", 30000); await t.frames(40); await t.shot("cow-done"); t.check("the lane is open again", await g(`!${LS}.G.block.active()`));
    });
    await step("brake", async () => {
      await road(); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ${LS}.force = { key: "hw:t2", kind: "cow", seed: 4 }, true)`); await at(5060, 1.75); await g(`(${LS}.G && ${LS}.G.key !== "hw:t2" && ctx.animals.debug.drop(), true)`); await U(`!!ctx.animals.debug.LS.G && ctx.animals.debug.LS.G.key === "hw:t2"`, "a cow ahead");      // (not the one the cow part just put in the wagon)
      const L = await g(`({ s: ${LS}.G.s, lane: ${LS}.G.lane })`), out = [];
      for (const [v, off] of [[25, 0], [42, 0.9], [55, -1.2], [72, 0], [80, 0.4]]) {
        await at(L.s - 145, L.lane + off); await g(`(() => { const c = ctx.car, h = c.h; c.vx = Math.sin(h) * ${v}; c.vz = Math.cos(h) * ${v}; ctx.G.boost = 1; ctx.G.invT = 0; ${X}.HZ.near = 1e9; return true; })()`);
        await g(`(ctx.animals.debug.eachTick = () => { const c = ctx.car, m = ${LS}.G && ${LS}.G.mem[0]; if (!m) return; const dx = m.x - c.pos.x, dz = m.z - c.pos.z, d = Math.hypot(dx, dz), v = Math.hypot(c.vx, c.vz); if (d < 6 || v < 1) return; c.h = Math.atan2(dx, dz); c.vx = dx / d * v; c.vz = dz / d * v; }, true)`);      // (the road bends: she steers right AT her)
        await t.hold(7, 1); await t.hold(5, 1); await t.frames(330); await t.hold(7, 0); await t.hold(5, 0);
        out.push(await g(`({ v: ${v}, near: +${X}.HZ.near.toFixed(2), now: +Math.hypot(ctx.car.vx, ctx.car.vz).toFixed(1), short: +(${L.s} - ctx.car.s).toFixed(1), hearts: ctx.G.lives != null ? ctx.G.lives : ctx.G.hearts })`));
      }
      t.check("flat out at her, foot on the gas and nitro, up to 80 m/s: she always stops short, never a touch", out.every(o => o.near > 3.1 && o.near < 9 && o.now < 1), JSON.stringify(out)); if (process.argv.includes("--shots")) console.log("  brake " + JSON.stringify(out)); await t.shot("brake");
      await g(`(ctx.animals.debug.eachTick = null, true)`); await at(L.s - 60, L.lane === 1.75 ? 5.25 : 1.75); await g(`(() => { const c = ctx.car, h = c.h; c.vx = Math.sin(h) * 25; c.vz = Math.cos(h) * 25; return true; })()`); await t.hold(7, 1); await t.frames(300); await t.hold(7, 0); t.check("…and the lane beside her is free to pass", await g(`ctx.car.s > ${L.s} + 20`), await g(`ctx.car.s - ${L.s}`));
    });
    // what a loose herd costs, in view, on this graphics level (ALOOSE_Q=low|medium): four alternated pairs, with and without it
    if (PART.includes("cost")) await step("cost", async () => {
      await town(); await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`); await walkMe(); await U(`${X}.PAPER.posters().length > 4`, "walls"); await g(`(${LS}.force = { key: "midwood:t4", kind: "herd", seed: 11 }, true)`); const p = await g(`ctx.animals.layFor(${LS}.force)`);
      await stand(p.at[1][0] - Math.sin(p.h) * 7, p.at[1][1] - Math.cos(p.h) * 7, p.h); await U(`!!ctx.animals.debug.LS.G && !!ctx.animals.debug.LS.G.man`, "out"); await t.frames(60);
      const r = await g(`(() => { const G = ${LS}.G, R = ctx.renderer, cam = ctx.camera, L = [...G.mem.map(m => m.a.group), G.wagon.group, G.man.obj], out = []; const draw = () => { const t0 = performance.now(); let c = 0, k = 0; const was = R.info.autoReset; R.info.autoReset = false; R.info.reset(); for (let i = 0; i < 6; i++) R.render(ctx.scene, cam); R.getContext().finish(); c = R.info.render.calls / 6; k = R.info.render.triangles / 6; R.info.autoReset = was; return { ms: +((performance.now() - t0) / 6).toFixed(1), calls: Math.round(c), ktri: Math.round(k / 100) / 10 }; };
        draw(); for (let i = 0; i < 4; i++) { L.forEach(o => (o.visible = false)); const a = draw(); L.forEach(o => (o.visible = true)); out.push([a, draw()]); } return { tier: ctx.gfx.tier, out }; })()`);
      const d = k => r.out.map(([a, b]) => b[k] - a[k]).sort((x, y) => x - y), mid = v => (v[1] + v[2]) / 2; console.log("  cost " + r.tier + ": +" + mid(d("calls")) + " draws, +" + mid(d("ktri")).toFixed(1) + " k triangles, +" + mid(d("ms")).toFixed(1) + " ms of " + r.out[0][0].ms + " (software)");
      t.check("six animals, the wagon and Zalmen stay cheap", mid(d("calls")) <= 40 && mid(d("ktri")) <= (r.tier === "low" ? 20 : 45), JSON.stringify(r.out));
    });
    await step("town", async () => {
      await town(); await walkMe(); await U(`${X}.PAPER.posters().length > 4`, "walls"); await g(`(${LS}.force = { key: "midwood:t3", kind: "herd", seed: 11 }, true)`); const p = await g(`ctx.animals.layFor(${LS}.force)`);
      await stand(p.at[0][0] - 14, p.at[0][1] - 14, 0); await U(`!!ctx.animals.debug.LS.G`, "out"); let worst = 1e9, n = 0;
      for (let i = 0; i < 12; i++) { await t.frames(60); const r = await g(`(() => { let w = 1e9; for (const h of ${X}.HZ.list) for (const c of ctx.traffic.cars) if (c.speed > 1.5 && !(c.data && c.data.footStub)) w = Math.min(w, Math.hypot(c.x - h.x, c.z - h.z) - h.r); return [w, ctx.traffic.cars.length]; })()`); worst = Math.min(worst, r[0]); n = Math.max(n, r[1]); }
      t.check(`no moving car ever comes within 1 m of one (${n} cars, nearest ${worst.toFixed(1)} m)`, worst > 1, String(worst));
    });
  },
};
