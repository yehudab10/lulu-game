module.exports = { name: "towndiag", viewport: { width: 844, height: 390 },
  query: "&enable=all", save2d: { totalCoins: 500 }, fast: false,
  async run(t) { const g = t.game;
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    const st = () => g(`L3.state`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const town = async (id) => {
      await playing();
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("reset"), true)`); await t.frames(10); await playing(); }
      await g(`(ctx.town.load(${JSON.stringify(id)}), true)`);
      await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id} load`, 90000);
      await g(`ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 })`);
      return t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(id)}`, `into ${id}`, 8000);
    };
    const carAt = (kind, dist = 16) => g(`(() => { const sp = ctx.civic.spot(${JSON.stringify(kind)}); if (!sp) return false; const car = ctx.car;
        const x = sp.x + sp.nx * ${dist}, z = sp.z + sp.nz * ${dist}; const h = Math.atan2(sp.ux, sp.uz);
        car.place(x, z, h); car.vx = car.vz = 0; const n = ctx.world.road.nearest(x, z, car.s, {}); car.s = n.s; car.d = n.d; ctx.cam.snap(); return true; })()`);
    await t.L(`(() => { const r = __lulu3d.renderer, o = r.render.bind(r); r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P || s !== __lulu3d.ctx.scene) return; P.n++; P.calls = Math.max(P.calls, r.info.render.calls); P.tris = Math.max(P.tris, r.info.render.triangles); }; return 1; })()`);
    const perf = async () => { await t.L(`(window.__pf = { n: 0, calls: 0, tris: 0 }, 1)`); await t.frames(20); return t.L(`(() => { const P = window.__pf; window.__pf = null; const r = __lulu3d.renderer; return Object.assign(P, { geos: r.info.memory.geometries, tex: r.info.memory.textures, progs: r.info.programs.length, npc: __lulu3d.ctx.lulu.npc.live.size, fb: __lulu3d.ctx.lulu.npc.fallback }); })()`); };
    await t.frames(10);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "run", 60000);
    await quality("medium");
    let i = 0;
    for (const id of ["midwood", "lakewood", "midwood", "lakewood", "midwood"]) {
      i++;
      await town(id); await carAt("precinct"); await t.frames(40);
      const m = await perf(); await quality("low"); await t.frames(10); const l = await perf(); await quality("medium"); await t.frames(10);
      console.log("TOWN", i, id, "MED", JSON.stringify(m), "LOW", JSON.stringify(l));
    }
    await playing(); await g(`(ctx.town.leave("reset"), true)`); await t.frames(60);
    for (let k = 0; k < 3; k++) {
      const m = await perf(); await quality("low"); await t.frames(10); const l = await perf(); await quality("medium"); await t.frames(30);
      console.log("HWY", k, "MED", JSON.stringify(m), "LOW", JSON.stringify(l));
    }
  } };
