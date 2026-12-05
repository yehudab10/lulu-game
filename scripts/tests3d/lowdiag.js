module.exports = { name: "lowdiag", viewport: { width: 844, height: 390 },
  query: "&enable=all", save2d: { totalCoins: 500 }, save3d: { settings: { quality: process.env.TD_Q || "low" } }, fast: false,
  async run(t) { const g = t.game;
    const Q = process.env.TD_Q || "low";
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    const st = () => g(`L3.state`);
    const playing = async () => { if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); } if (await st() !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); } };
    const town = async (id) => {
      await playing();
      await g(`(ctx.town.load(${JSON.stringify(id)}), true)`);
      await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(id)})`, `${id} load`, 90000);
      await g(`ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0 })`);
      return t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === ${JSON.stringify(id)}`, `into ${id}`, 8000);
    };
    const carAt = (kind, dist = 16) => g(`(() => { const sp = ctx.civic.spot(${JSON.stringify(kind)}); if (!sp) return false; const car = ctx.car;
        const x = sp.x + sp.nx * ${dist}, z = sp.z + sp.nz * ${dist}; const h = Math.atan2(sp.ux, sp.uz);
        car.place(x, z, h); car.vx = car.vz = 0; const n = ctx.world.road.nearest(x, z, car.s, {}); car.s = n.s; car.d = n.d; ctx.cam.snap(); return true; })()`);
    await t.L(`(() => { const r = __lulu3d.renderer, rb = r.renderBufferDirect, o = r.render.bind(r);
      r.renderBufferDirect = function (cam, scene, geo, mat, obj, group) { const D = window.__dg; if (D) { D.__all = (D.__all || 0) + 1; const nn = (group ? group.count : (geo.index ? geo.index.count : geo.attributes.position.count)) / 3 * (obj.isInstancedMesh ? obj.count : 1); D.__allT = (D.__allT || 0) + nn; } if (D && !r.getRenderTarget()) {
        let p = obj, top = obj; while (p.parent && p.parent !== scene) { p = p.parent; } top = p;
        const k = (top.name || top.type) + " > " + (obj.parent && obj.parent !== top ? (obj.parent.name || obj.parent.type) + " > " : "") + (obj.name || obj.type) + " [" + (mat.name || mat.type) + "]" + (obj.isInstancedMesh ? "#I" + obj.count : "");
        const n = (group ? group.count : (geo.index ? geo.index.count : geo.attributes.position.count)); const tri = Math.min(n, geo.index ? geo.index.count : geo.attributes.position.count) / 3 * (obj.isInstancedMesh ? obj.count : 1);
        const dd = obj.getWorldPosition ? 0 : 0;
        const e = D[k] || (D[k] = { c: 0, t: 0 }); e.c++; e.t += tri; } return rb.apply(this, arguments); };
      r.render = (s, c) => { if (window.__dgArm && s === __lulu3d.ctx.scene) { window.__dg = {}; window.__dgArm = false; o(s, c); window.__dgOut = { all: window.__dg.__all, allT: Math.round(window.__dg.__allT), d: window.__dg, calls: r.info.render.calls, tris: r.info.render.triangles }; window.__dg = null; return; } o(s, c); }; return 1; })()`);
    const SHOT = process.env.LD_SHOT;
    let cdp = null;
    const dump = async label => {
      if (SHOT) { const fs = require("fs"), path = require("path"); if (!cdp) { cdp = await t.page.context().newCDPSession(t.page); await cdp.send("Emulation.setDeviceMetricsOverride", { width: 844, height: 390, deviceScaleFactor: 2, mobile: false }); await t.frames(8); }
        await t.page.screenshot({ path: path.join(__dirname, "..", "..", "3d", "docs", "qa", `roomperf-${Q}-${SHOT}-${label}-2026-12-05.png`) }); }
      await t.L(`(window.__dgArm = true, 1)`); await t.frames(3);
      const out = await t.L(`window.__dgOut`);
      console.log("LD2", label, JSON.stringify(await t.L(`(() => { const sc = __lulu3d.ctx.scene, cam = __lulu3d.ctx.camera, out = {}; let n = 0; sc.traverseVisible(o => { if (!o.isMesh && !o.isPoints) return; for (const m of [].concat(o.material)) if (m && m.transparent && m.side === 2 && !m.forceSinglePass) { n++; const k = (o.name || o.type) + "[" + (m.name || m.type) + "]"; out[k] = (out[k] || 0) + 1; } }); return { n, out }; })()`)));
      const byTop = {};
      delete out.d.__all; delete out.d.__allT; for (const [k, v] of Object.entries(out.d)) { const tp = k.split(" > ")[0]; const e = byTop[tp] || (byTop[tp] = { c: 0, t: 0 }); e.c += v.c; e.t += v.t; }
      console.log("LD", label, Q, await g(`ctx.gfx.tier`), "calls", out.calls, "tris", out.tris, "WITH SHADOW PASS", out.all, out.allT);
      for (const [k, v] of Object.entries(byTop).sort((a, b) => b[1].t - a[1].t).slice(0, 25)) console.log("LDTOP", label, v.c, Math.round(v.t), k);
      for (const [k, v] of Object.entries(out.d).sort((a, b) => b[1].t - a[1].t).slice(0, 25)) console.log("LDOBJ", label, v.c, Math.round(v.t), k);
      for (const [k, v] of Object.entries(out.d).sort((a, b) => b[1].c - a[1].c).slice(0, 70)) console.log("LDCALL", label, v.c, Math.round(v.t), k);
    };
    await t.frames(10);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "run", 60000);
    await quality(Q);
    await playing(); await t.frames(60);
    await dump("hwy");
    await town("midwood"); await carAt("precinct"); await t.frames(40);
    await dump("midwood");
  } };
