// temp diagnostic (not committed)
const ROOMS = (process.env.RP_ROOMS || "bank,courthouse,police,hospital,bank").split(",");
const Q = (process.env.RP_Q || "medium").split(",");
module.exports = {
  name: "roomperfdiag", viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables", save2d: { totalCoins: 500 }, fast: false,
  async run(t) {
    const g = t.game;
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    await t.L(`(() => { const r = __lulu3d.renderer; const o = r.renderBufferDirect; r.renderBufferDirect = function (cam, scene, geo, mat, obj, group) { const D = window.__dg; if (D) { const k = (r.getRenderTarget() ? "RT:" : "") + (obj.name || obj.type) + "|" + (mat.name || mat.type) + (obj.isInstancedMesh ? "#I" : ""); D[k] = (D[k] || 0) + 1; } return o.apply(this, arguments); };
      const rr = r.render.bind(r); r.render = (s, c) => { if (window.__dgArm && s === (__lulu3d.ctx.view && __lulu3d.ctx.view.scene)) { window.__dg = {}; window.__dgArm = false; rr(s, c); window.__dgOut = window.__dg; window.__dg = null; window.__dgInfo = { calls: r.info.render.calls, tris: r.info.render.triangles, shadow: r.shadowMap.enabled, geos: r.info.memory.geometries, tex: r.info.memory.textures, progs: r.info.programs.length }; return; } rr(s, c); }; })()`);
    await t.frames(10);
    for (const q of Q) for (const room of ROOMS) {
      await quality(q);
      await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(room)}`, "in", 90000);
      await t.frames(40);
      await t.L(`window.__dgArm = true`); await t.frames(3);
      const out = await t.L(`(() => ({ info: window.__dgInfo, d: window.__dgOut, nLights: (() => { let n = 0, sh = 0; __lulu3d.ctx.view.scene.traverse(o => { if (o.isLight) { n++; if (o.castShadow) sh++; } }); return n + "/" + sh; })(), kids: __lulu3d.ctx.view.scene.children.length, npc: { live: __lulu3d.ctx.lulu.npc.live.size, fb: __lulu3d.ctx.lulu.npc.fallback, sp: __lulu3d.ctx.lulu.npc.spawned }, lulu: __lulu3d.ctx.lulu.info(), people: window.__interiors.room.people.map(r => r.id + ":" + (r.p.npc ? "npc" : r.p.obj.userData.personKey)).join(",") }))()`);
      const top = Object.entries(out.d || {}).sort((a, b) => b[1] - a[1]).slice(0, 400);
      console.log("DIAG", q, room, JSON.stringify(out.info), "lights", out.nLights, "kids", out.kids, JSON.stringify(out.npc), JSON.stringify(out.lulu), out.people);
      console.log("DIAGTOP", JSON.stringify(top));
      await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "title"`, "out", 30000);
      await t.frames(10);
    }
  },
};
