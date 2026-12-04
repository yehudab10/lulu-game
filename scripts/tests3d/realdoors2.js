// 🚪 ci/realdoors type 2 — THE BIG DOUBLE DOORS: the shul (Midwood's town_mw_shul, Lakewood's Carpool Lane shul in
// town_yeshiva), City Hall (cityhall_hall) and the big yeshiva (yeshiva_hall) swing BOTH leaves out when she walks in /
// out. Checks per town: each of those walk-in ✋s picks ITS building's double door (a portico's door stands ~9 m behind
// its ✋ — the door lined up in front of her wins over a nearer neighbour's), both leaves turn ~77° outward, mirror
// images of each other, and it shuts again. REALDOORS_SHOTS=1: 3d/docs/qa/realdoors2-<town>-<spot>.png (open).
const fs = require("fs"), path = require("path");

module.exports = {
  name: "realdoors2",
  viewport: { width: 844, height: 390 },
  query: "&enable=town,foot,homes,places,shops,storefronts,shul,cityhall,yeshiva,community",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    const want = { midwood: ["SHUL", "CITY HALL", "HOSPITAL", "POLICE", "COURT"], lakewood: ["SHUL", "CITY HALL", "YESHIVA", "HOSPITAL", "POLICE", "COURT"] };
    for (const id of Object.keys(want)) {
      await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
      await t.frames(5);
      await g(`(ctx.town.load("${id}"), true)`);
      if (!await t.until(`__lulu3d.ctx.town.loaded("${id}")`, `${id}'s models`, 120000)) return;
      await g(`ctx.town.enter({ town: "${id}", speed: 0 })`);
      if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${id}"`, `into ${id}`, 10000)) return;
      await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
      for (const short of want[id]) {
        // her walk-in at that ✋ (where foot records it: the spot, facing in) → the door it opens
        const r = await g(`(() => { const sp = ctx.foot.spots().find(s => s.walkIn && s.short === ${JSON.stringify(short)}); if (!sp) return null;
          const at = sp.pos ? sp.pos() : sp, F = ctx.foot.debug.F;
          F.pos.set(at.x + at.nx * 0.8, 0.05, at.z + at.nz * 0.8);
          F.walkInAt = { x: at.x + at.nx * 0.8, z: at.z + at.nz * 0.8, nx: at.nx, nz: at.nz, town: ctx.town.id };
          ctx.doors.debug.D.log.length = 0; L3.emit("doors:walkIn", { id: "test" }); F.walkInAt = null;
          const e = ctx.doors.debug.D.log.find(x => x.ev === "open"); if (!e) return { none: true };
          const d = ctx.town.debug.S.T.doors[e.i], w = ctx.doors.list()[e.i];
          return { i: e.i, kind: d.kind, leaves: d.leaves.length, w: +d.w.toFixed(2), far: +Math.hypot(w.x - at.x, w.z - at.z).toFixed(1), x: w.x, z: w.z, nx: w.nx, nz: w.nz }; })()`);
        t.check(`${id} ${short}: walking in opens its ${r && r.kind === "slide" ? "sliding" : "double"} door (${r && r.w} m, ${r && r.leaves} leaves, ${r && r.far} m from the ✋)`, r && !r.none && r.leaves === 2 && r.w > 2.2, JSON.stringify(r));
        if (!r || r.none) continue;
        await t.frames(40);
        if (r.kind === "slide") {
          // the hospital: two glass panels part from the middle along the front (no turning)
          const sl = await g(`(() => { const d = ctx.town.debug.S.T.doors[${r.i}]; return d.leaves.map(q => { const M = q.mesh.instanceMatrix.array, o = q.i * 16; return +((M[o + 12] - d.x) * d.nz + (M[o + 14] - d.z) * -d.nx).toFixed(2); }); })()`);
          t.check(`${id} ${short}: the sliding glass doors part (${sl.join(" / ")} m from the middle)`, Math.sign(sl[0]) === -Math.sign(sl[1]) && Math.abs(sl[0] - sl[1]) > 2.5, JSON.stringify(sl));
        } else {
        const ang = await g(`(() => { const d = ctx.town.debug.S.T.doors[${r.i}]; return d.leaves.map(q => { const M = q.mesh.instanceMatrix.array, o = q.i * 16; return +Math.atan2(M[o + 8], M[o + 10]).toFixed(3); }); })()`);
        // both leaves turned from the shut heading by ~77°, in opposite directions (mirror images)
        const shut = await g(`(() => { const d = ctx.town.debug.S.T.doors[${r.i}], q = d.leaves[0], e = q.W.elements; return +Math.atan2(e[8], e[10]).toFixed(3); })()`);
        const dA = ang.map(a => ((a - shut + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        t.check(`${id} ${short}: both leaves swing (${dA.map(a => (a * 180 / Math.PI).toFixed(0) + "°").join(" / ")}), mirror images`, dA.every(a => Math.abs(a) > 1.0 && Math.abs(a) < 1.6) && Math.sign(dA[0]) === -Math.sign(dA[1]), JSON.stringify({ ang, shut }));
        // the free edges came OUT toward the street (the leaves' middles in front of the shut door's plane)
        const out = await g(`(() => { const d = ctx.town.debug.S.T.doors[${r.i}]; return d.leaves.map(q => { const M = q.mesh.instanceMatrix.array, o = q.i * 16; return +((M[o + 12] - d.x) * d.nx + (M[o + 14] - d.z) * d.nz).toFixed(2); }); })()`);
        t.check(`${id} ${short}: …outward, to the street (${out.join(" / ")} m in front)`, out.every(v => v > 0.3), JSON.stringify(out));
        }
        if (process.env.REALDOORS_SHOTS) {
          await g(`(() => { const F = ctx.foot.debug.F, d = ${JSON.stringify(r)}, px = d.x + d.nx * 6 + d.nz * 3.5, pz = d.z + d.nz * 6 - d.nx * 3.5, y = Math.atan2(d.x - d.nz * 2.2 - px, d.z + d.nx * 2.2 - pz);
            F.pos.set(px, 0.05, pz); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camYaw = y; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = y; ctx.cam.snap(); } ctx.doors.open(${r.i}, false, "test"); return true; })()`);
          await t.frames(12);
          const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa"); fs.mkdirSync(dir, { recursive: true });
          await t.page.screenshot({ path: path.join(dir, `realdoors2-${id}-${short.toLowerCase().replace(/ /g, "")}.png`) });
        }
        await t.frames(280);
        const shutNow = await g(`!ctx.doors.debug.D.live.has(${r.i})`);
        t.check(`${id} ${short}: …and it shuts again`, shutNow);
      }
    }
  },
};
