const R = ["bank","police","hospital","cityhall"];
module.exports = { name: "geodiag", viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables", save2d: { totalCoins: 500 }, fast: false,
  async run(t) { const g = t.game;
    const cyc = async () => { for (const room of R) {
      await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(room)}`, "in", 90000);
      await t.frames(30);
      await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "title"`, "out", 30000); await t.frames(6); } };
    await t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = "medium"; __lulu3d.ctx.applySettings(); return 1; })`);
    await t.frames(10); await cyc(); await cyc(); await cyc();
    await t.L(`import("three").then(T => { const S = window.__geoS = new Map(), P = T.BufferGeometry.prototype, oa = P.addEventListener;
      P.addEventListener = function (type, fn) { if (type === "dispose" && !S.has(this)) S.set(this, "?"); return oa.apply(this, arguments); };
      const od = P.dispose; P.dispose = function () { S.delete(this); return od.apply(this, arguments); };
      const r = __lulu3d.renderer, rb = r.renderBufferDirect; r.renderBufferDirect = function (c, s, geo, mat, obj) { if (S.get(geo) === "?") { let p = obj, path = []; while (p && path.length < 5) { path.push(p.name || p.type); p = p.parent; } S.set(geo, path.join("<") + " | " + (mat.name || mat.type) + " | v" + (geo.attributes.position ? geo.attributes.position.count : 0)); } return rb.apply(this, arguments); };
      return 1; })`);
    const m0 = await t.L(`__lulu3d.renderer.info.memory.geometries`);
    await cyc(); await cyc();
    const m1 = await t.L(`__lulu3d.renderer.info.memory.geometries`);
    console.log("GEO", m0, "->", m1);
    const out = await t.L(`(() => { const C = {}; for (const v of window.__geoS.values()) C[v] = (C[v] || 0) + 1; return Object.entries(C).sort((a, b) => b[1] - a[1]); })()`);
    for (const [k, n] of out) console.log("GEOSRC", n, k);
  } };
