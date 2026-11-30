// 🚪 ci/realdoors type 5 — IMA'S HOUSE (features/world/home.js): the garage door rolls UP as she walks onto the
// driveway and back down when she's gone; the pink front door swings out when she goes in / comes out, cut out of the
// piece it shared with the mailbox flag (the flag stays). REALDOORS_SHOTS=1: 3d/docs/qa/realdoors4-garage.png.
const fs = require("fs"), path = require("path");
module.exports = {
  name: "realdoors4",
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot,town,decor,interiors",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    // ▶ PLAY: on foot at home (the house on its Midwood lot)
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 60000);
    if (!await t.until(`!!(__lulu3d.ctx.doors && __lulu3d.ctx.doors.ima.debug.g)`, "Ima's garage door found", 60000)) return;
    t.check("Ima's front door is its own leaf now", await g(`!!ctx.doors.ima.debug.f`));
    t.check("…and the mailbox flag kept its piece", await g(`(() => { const f = ctx.doors.ima.debug.f, G = f.mesh.geometry; G.computeBoundingBox(); return G.boundingBox.max.z - G.boundingBox.min.z > 3; })()`));
    if (await g(`!ctx.foot.active`)) { await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000); }
    const at = (d) => g(`(() => { const G = ctx.doors.ima.debug.g, c = G.c.clone().applyMatrix4(G.m.matrixWorld), F = ctx.foot.debug.F, H = ctx.doors.ima.debug.house;
      const fx = Math.sin(H.rotation.y), fz = Math.cos(H.rotation.y);
      F.pos.set(c.x + fx * ${d}, 0.05, c.z + fz * ${d}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = Math.atan2(-fx, -fz); F.camYaw = F.lulu.obj.rotation.y;
      if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = F.camYaw; ctx.cam.snap(); } return true; })()`);
    // away → down; onto the driveway → up; away again → down
    await at(20); await t.frames(120);
    t.check("away from the driveway: the garage is shut", await g(`ctx.doors.ima.debug.g.t === 0 && Math.abs(ctx.doors.ima.debug.g.m.scale.y - 1) < 1e-3`));
    await at(5); await t.frames(20);
    const mid = await g(`+ctx.doors.ima.debug.g.t.toFixed(2)`);
    await t.frames(100);
    const up = await g(`({ t: ctx.doors.ima.debug.g.t, k: +ctx.doors.ima.debug.g.m.scale.y.toFixed(2) })`);
    t.check(`onto the driveway: the garage door rolls up (part-way ${mid}, then ${up.t}; height ×${up.k})`, mid > 0 && mid < 1 && up.t === 1 && up.k < 0.2, JSON.stringify({ mid, up }));
    if (process.env.REALDOORS_SHOTS) { await at(9); await t.frames(10);
      const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa"); fs.mkdirSync(dir, { recursive: true }); await t.page.screenshot({ path: path.join(dir, "realdoors4-garage.png") }); }
    await at(20); await t.frames(160);
    t.check("…and back down once she's gone", await g(`ctx.doors.ima.debug.g.t === 0`));
    // the front door: going in / out swings it, then it shuts
    await g(`(() => { const f = ctx.doors.ima.debug.f, c = f.c.clone().applyMatrix4(f.mesh.matrixWorld), F = ctx.foot.debug.F; F.pos.set(c.x, 0.05, c.z); return true; })()`);
    t.check("going inside: Ima's front door opens", await g(`ctx.doors.ima.front()`));
    await t.frames(30);
    const rot = await g(`+Math.abs(ctx.doors.ima.debug.f.pivot.rotation.y).toFixed(2)`);
    t.check(`…it swings (${(rot * 180 / Math.PI).toFixed(0)}°)`, rot > 1.0 && rot < 1.5, String(rot));
    await t.until(`__lulu3d.ctx.doors.ima.debug.f.t === 0`, "…and shuts behind her", 20000);
  },
};
