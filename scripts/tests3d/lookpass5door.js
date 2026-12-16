// 🚪 LOOKPASS5 #4 (ci/lookpass5-door) — WALKING INTO A SHOP IS ONE MOVE. On a phone held upright (the worst case —
// lookpass3's open item: the realtor, the Kollege, the pet store, the phone store opened on the back of her head), she walks
// up the pavement into a walk-in shop's doorway with the stick held:
//   · the street's last frame MELTS into the room (the soft-cut canvas is up on the swap frame) — main swapped on one frame
//   · the room's first picture is HER walking in: the lens in front of her, a three-quarter view (her face to the camera),
//     never looking down on her from above 45° (main: behind her in the doorway's wall, pushed up over her head)
//   · the stick held "up" keeps taking her INTO the room while the lens swings round (it never turns her back out)
//   · ~1.6 s in, the lens is behind her as usual (the player's camera)
// ?entryshot=0 puts the old behind-her start back (pictures).
module.exports = {
  name: "lookpass5door",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=town,foot,homes,places,shops,storefronts,realestate,pets,phonestore,yeshiva,interiors&pets=1",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("reset"), true)`);
    await t.frames(5);
    await g(`(ctx.town.load("midwood"), true)`);
    if (!await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood's models", 120000)) return;
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "midwood"`, "into Midwood", 10000)) return;
    await t.frames(10);
    await g(`(ctx.law.hold(99999), ctx.traffic.config.enabled = false, ctx.car.vx = ctx.car.vz = 0, ctx.foot.start("droveOff"), true)`);
    if (!await t.until(`__lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000)) return;
    const spots = await g(`ctx.foot.spots().map((sp, k) => { let at = null; try { at = sp.walkIn && sp.pos ? sp.pos() : null; } catch (e) {} return at && at.nx != null ? { k, short: String(sp.short || ""), id: sp.walkIn.id, x: at.x, z: at.z, nx: at.nx, nz: at.nz } : null; }).filter(Boolean)`);
    console.log("   · walk-in doors", JSON.stringify(spots.map(s => s.short + ":" + s.id)));
    const want = [/REALT/i, /KOLLEG|YESHIV/i, /PET/i, /PHONE/i];
    // (lookpass3's list where this town has them, then the other walk-in rooms with an interior of their own)
    const pickd = want.map(re => spots.find(s => s.id && (re.test(s.short) || re.test(s.id)))).filter(Boolean);
    for (const s of spots) if (pickd.length < 3 && s.id && s.id !== "undefined" && !pickd.includes(s)) pickd.push(s);
    t.check(`three walk-in rooms to try (${pickd.map(s => s.short).join(", ")})`, pickd.length >= 3);
    // every frame: the state, her, the camera that draws, and the soft-cut canvas
    // (a room draws its own scene — the world's prerender hook doesn't run in there: sample each game frame from rAF)
    await t.L(`import("./js/core/ctx.js").then(m => { window.__dr = { on: false, s: [], last: -1 }; const tick = () => { const R = window.__dr, C = m.ctx;
      if (R.on && C.frames !== R.last) { R.last = C.frames; const cam = (C.view && C.view.camera) || C.camera, inRoom = C.state === "interior"; let L = null;
        try { L = inRoom ? __lulu3d.__room().lulu.obj : C.foot.debug.F.lulu.obj; } catch (e) {}
        const sc = document.getElementById("softCut");
        R.s.push({ f: C.frames, st: C.state, room: inRoom && !!L, soft: !!(sc && sc.style.display !== "none" && +sc.style.opacity > 0.05),
          cx: cam.position.x, cy: cam.position.y, cz: cam.position.z, lx: L ? L.position.x : 0, ly: L ? L.position.y : 0, lz: L ? L.position.z : 0, ly2: L ? L.rotation.y : 0 }); }
      requestAnimationFrame(tick); }; requestAnimationFrame(tick); })`);
    await t.L(`import("./js/features/interiors/engine.js").then(m => { __lulu3d.__room = m.current; return true; })`);
    for (const d of pickd) {
      await g(`(() => { const d = ${JSON.stringify(d)}, F = ctx.foot.debug.F, y = Math.atan2(-d.nx, -d.nz); F.pos.set(d.x + d.nx * 3.4, 0.05, d.z + d.nz * 3.4); F.vel.set(0, 0, 0); F.parked = [];
        F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camFree = true; if (ctx.cam.free) ctx.cam.free.yaw = y; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(15);
      await t.L(`(window.__dr.s = [], window.__dr.on = true)`);
      await t.stick(0, -0.7);
      const inn = await t.until(`__lulu3d.state === "interior"`, `walked into ${d.short}`, 8000);
      if (!inn) { await t.stick(0, 0); await t.L(`(window.__dr.on = false)`); continue; }
      await t.frames(60);                 // (2 s in the room, the stick still held)
      await t.stick(0, 0);
      const s = await t.L(`(window.__dr.on = false, window.__dr.s.slice())`);
      const i0 = s.findIndex(x => x.room);
      if (i0 < 0) { t.check(`${d.short}: recorded the room's frames`, false, JSON.stringify([...new Set(s.map(x => x.st))])); continue; }
      const r0 = s[i0];
      const left = s.slice(i0).findIndex(x => !x.room);
      const rs = left < 0 ? s.slice(i0) : s.slice(i0, i0 + left);         // (only the frames she's in the room)
      if (left >= 0) console.log("   · left the room after", left, "frames:", [...new Set(s.slice(i0 + left).map(x => x.st))].join(","));
      // the first room frame: where's the lens relative to her facing? (dot > 0: in front of her) and how steep?
      const view = x => { const dx = x.cx - x.lx, dz = x.cz - x.lz, hd = Math.hypot(dx, dz) || 1e-6; return { front: +((dx * Math.sin(x.ly2) + dz * Math.cos(x.ly2)) / hd).toFixed(2), deg: +(Math.atan2(x.cy - (x.ly + 1.2), hd) * 180 / Math.PI).toFixed(0) }; };
      const v0 = view(r0), steep = Math.max(...rs.map(x => view(x).deg)), soft = s.slice(Math.max(0, i0 - 1), i0 + 3).some(x => x.soft);
      // into the room, the whole time: her distance from where she came in only grows
      const back = rs.reduce((m, x, j, a) => j ? Math.max(m, Math.hypot(a[j - 1].lx - r0.lx, a[j - 1].lz - r0.lz) - Math.hypot(x.lx - r0.lx, x.lz - r0.lz)) : 0, 0);
      const vEnd = view(rs[rs.length - 1]), walked = Math.hypot(rs[rs.length - 1].lx - r0.lx, rs[rs.length - 1].lz - r0.lz);
      console.log("   · door", d.short, JSON.stringify({ first: v0, steepest: steep, soft, walkedIn: +walked.toFixed(2), turnedBack: +back.toFixed(2), end: vEnd }));
      t.check(`${d.short}: the street melts into the room (soft cut on the swap)`, soft);
      t.check(`${d.short}: the first picture faces her (three-quarter front: ${v0.front} ≥ 0.25)`, v0.front >= 0.25);
      t.check(`${d.short}: never looking down on her from above 45° (${steep}°)`, steep <= 45);
      t.check(`${d.short}: the stick keeps her going in while the lens swings (${walked.toFixed(1)} m in, ${back.toFixed(2)} m back)`, walked > 1 && back < 0.15);
      t.check(`${d.short}: …and then the lens is behind her (${vEnd.front} ≤ -0.5)`, vEnd.front <= -0.5);
      // out again: the room's own leave
      await t.L(`(() => { const r = __lulu3d.__room(); if (r) r.leave(); return true; })()`);
      await t.until(`__lulu3d.state === "footRun"`, `back out of ${d.short}`, 15000);
      await t.frames(20);
    }
  },
};
