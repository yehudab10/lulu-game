// 🎥 The room follow camera (ci/talkcam step 3): in four rooms — the pizza shop, the bar, a house, the TKA lobby — Lulu
// walks up to someone; the play camera (not a talk shot) must show the room and the person over her shoulder, her own
// height ≤ ~⅓ of the screen (a phone sideways), never see-through, the lens under the ceiling and clear of the walls.
//   • measures: her on-screen height share, the person in view, the room's debugBlocked (a wall between lens and her)
//   • ROOMCAM_SHOTS=1: pictures phone sideways + upright at 2× → 3d/docs/qa/roomcam-<before|after>-<room>-<land|port>-2026-12-05.png
//     (ROOMCAM_BEFORE=1 names them "before", for a run on the old camera)
const path = require("path");
const ROOT = path.resolve(__dirname, "..", "..");
const DATE = "2026-12-05";

module.exports = {
  name: "roomcam",
  viewport: { width: 844, height: 390 },
  query: `&enable=world,foot,town,decor,homes,interiors,airport,play&talkcam=0`,
  save2d: { totalCoins: 500 },
  async run(t) {
    const g = t.game, L = t.L;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const TAG = process.env.ROOMCAM_BEFORE ? "before" : "after";
    await L(`import("three").then(m => (window.__THREE = m, 1))`);
    const MEASURE = `(() => {
      const r = window.__interiors.room, cam = r.set.camera, THREE = window.__THREE, o = r.lulu.obj;
      cam.updateMatrixWorld(true);
      const feet = o.position.clone().project(cam), head = o.position.clone().setY(o.position.y + 1.75).project(cam);
      const who = window.__who ? r.byId[window.__who] : null;
      let p = null; if (who) { const h = who.p.obj.position.clone().setY(who.p.obj.position.y + 1.55).project(cam); p = { x: +h.x.toFixed(2), y: +h.y.toFixed(2), in: Math.abs(h.x) < 0.95 && Math.abs(h.y) < 0.95 && h.z < 1 }; }
      return { share: +((head.y - Math.max(-1, feet.y)) / 2).toFixed(2), headY: +head.y.toFixed(2), faded: !!o.userData.fadedNow, wall: r.debugBlocked(), who: p,
        D: +cam.position.distanceTo(o.position).toFixed(2), camY: +cam.position.y.toFixed(2) };
    })()`;
    const shots = async (name) => {
      const out = {};
      for (const [w, h, tag] of [[844, 390, "land"], [390, 844, "port"]]) {
        await t.page.setViewportSize({ width: w, height: h });
        const cdp = await t.page.context().newCDPSession(t.page);
        await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: false });
        await t.frames(30);
        out[tag] = await g(MEASURE);
        if (process.env.ROOMCAM_SHOTS) await t.page.screenshot({ path: path.join(ROOT, "3d", "docs", "qa", `roomcam-${TAG}-${name}-${tag}-${DATE}.png`) });
        await cdp.send("Emulation.clearDeviceMetricsOverride");
        await t.page.setViewportSize({ width: 844, height: 390 });
        await t.frames(4);
      }
      console.log(`   ${name}: ${JSON.stringify(out)}`);
      for (const tag of ["land", "port"]) {
        const m = out[tag];
        t.check(`${name} (${tag}): she's solid, no wall between the lens and her, the person in view`, !m.faded && !m.wall && (!m.who || m.who.in), JSON.stringify(m));
      }
      return out;
    };
    // walk up to a person: stand 2.2 m behind the ✋ spot, facing it, and walk in on the stick (the camera follows as in play)
    const walkUp = async (hot) => {
      const ok = await g(`(() => { const r = window.__interiors.room, h = r.hots.find(h => h.id === ${JSON.stringify(hot)}); if (!h) return false;
        const who = h.who && r.byId[h.who]; window.__who = h.who || null; const tx = h.x != null && !h.track ? h.x : who.p.obj.position.x, tz = h.x != null && !h.track ? h.z : who.p.obj.position.z + 0.7;
        const wx = who ? who.p.obj.position.x : tx, wz = who ? who.p.obj.position.z : tz, a = Math.atan2(tx - wx, tz - wz);
        const o = r.lulu.obj; o.position.set(tx + Math.sin(a) * 1.6, 0, tz + Math.cos(a) * 1.6); r.collide(o.position, 0.32);
        const f = Math.atan2(wx - o.position.x, wz - o.position.z); o.rotation.y = f; ctx.cam.free.yaw = f; ctx.cam.free.pitch = 0.29; ctx.cam.free.release(); return true; })()`);
      if (!ok) return false;
      await t.frames(20);
      await t.stick(0, -0.6); await t.frames(16); await t.stick(0, 0);
      await t.frames(30);
      return true;
    };

    await step("the house (Ima's kitchen)", async () => {
      await t.click(/PLAY/);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 60000)) return;
      const door = await g(`ctx.decor.debug.spotAt("door")`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); return true; })()`);
      await t.frames(3);
      await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "house warmed", 60000);
      await g(`ctx.decor.enter()`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "inside", 30000)) return;
      if (await walkUp("ima")) await shots("house");
      await g(`(window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
      await t.frames(10);
    });
    await step("the pizza shop", async () => {
      await g(`(() => { const sp = ctx.town.spot("pizza"); const F = ctx.foot.debug.F; F.pos.set(sp.x + sp.nx * 0.3, 0.05, sp.z + sp.nz * 0.3); F.phase = "walk"; return true; })()`);
      await t.frames(4);
      await g(`ctx.shops.enterShop("pizza")`);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && __interiors.room.ready && __interiors.room.fadeIn >= 1`, "inside", 60000)) return;
      await t.frames(40);
      const hot = await g(`(() => { const r = __interiors.room; const h = r.hots.find(h => h.who && r.byId[h.who]); return h ? h.id : null; })()`);
      if (hot && await walkUp(hot)) await shots("pizza");
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out", 30000);
      await t.frames(10);
    });
    await step("the bar", async () => {
      await g(`ctx.interiors.bar.enter({ exit: () => L3.setState("footRun") })`);
      if (!await t.until(`window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "the bar", 60000)) return;
      await t.frames(20);
      if (await walkUp("bartender")) await shots("bar");
      // (she walked at the lens until the wall stopped it at her head: only hair in the picture, for as long as she stood there)
      const hd = `(r => Math.hypot(r.set.camera.position.x - r.lulu.obj.position.x, r.set.camera.position.z - r.lulu.obj.position.z))(__interiors.room)`;
      const put = (x, z, yaw) => g(`(() => { const r = __interiors.room, o = r.lulu.obj, B = r.bounds, d = r.spots.door; o.position.set(${x}, 0, ${z}); r.collide(o.position, 0.32); o.rotation.y = ${yaw} + Math.PI; r.vel.set(0, 0, 0); ctx.cam.free.yaw = ${yaw}; ctx.cam.free.pitch = 0.29; ctx.cam.free.release(); r.roomy = null; return !d || Math.hypot(d.x - o.position.x, d.z - o.position.z) > 2; })()`);
      let seen = 0; const bad = [];
      for (const k of [0.3, 0.5, 0.7]) for (const [x, z, yaw] of [["B.x0", `B.z0 + (B.z1 - B.z0) * ${k}`, Math.PI / 2], ["B.x1", `B.z0 + (B.z1 - B.z0) * ${k}`, -Math.PI / 2], [`B.x0 + (B.x1 - B.x0) * ${k}`, "B.z0", 0]]) {
        const far = await put(x, z, yaw); await t.frames(2); const h0 = await g(hd); if (!far || h0 > 0.9) continue;
        seen++; await t.frames(130); const h1 = await g(hd); if (h1 < 1.5) bad.push(`${k} ${yaw.toFixed(1)}: ${h0.toFixed(1)} → ${h1.toFixed(1)}`);
      }
      t.check("the lens pinned at the wall against her head: it goes round to where there's room", seen > 0 && !bad.length, `${seen} places; ${bad.join(", ")}`);
      // (…and the same while she uses something that stands in front of her, her back to the wall: a chair in a tea shop. The camera
      //  turned to have the thing before her, into the wall and her head, and stayed there for all the words)
      let used = 0; const stuck = [];
      for (const k of [0.3, 0.5, 0.7]) for (const [x, z, yaw] of [["B.x0", `B.z0 + (B.z1 - B.z0) * ${k}`, Math.PI / 2], ["B.x1", `B.z0 + (B.z1 - B.z0) * ${k}`, -Math.PI / 2], [`B.x0 + (B.x1 - B.x0) * ${k}`, "B.z0", 0]]) {
        const far = await put(x, z, yaw); await g(`(() => { const r = __interiors.room, o = r.lulu.obj; o.rotation.y = ${yaw}; r.active = { id: "a chair", x: o.position.x + Math.sin(${yaw}) * 0.7, z: o.position.z + Math.cos(${yaw}) * 0.7 }; return 1; })()`);
        await t.frames(2); const h0 = await g(hd); if (far && h0 <= 0.9) { used++; await t.frames(130); const h1 = await g(hd); if (h1 < 1.2) stuck.push(`${k} ${yaw.toFixed(1)}: ${h0.toFixed(1)} → ${h1.toFixed(1)}`); }
        await g(`(__interiors.room.active = null, 1)`); await t.frames(4);
      }
      t.check("…nor while she uses something with her back to the wall", used > 0 && !stuck.length, `${used} places; ${stuck.join(", ")}`);
      // (📸 turned round in a room, the photo's lens went through the wall: a picture of the back of it)
      await put(0, 0, 0); await t.frames(20);
      const out = []; let shotsN = 0;
      if (await g(`!!ctx.play && ctx.play.openPhoto("test")`)) {
        for (let k = 0; k < 12; k++) {
          await g(`(() => { const s = ctx.play.photo.state; s.t = 2; s.yaw = ${k} * Math.PI / 6; s.pitch = 0.25; s.dist = 12; return 1; })()`); await t.frames(3); shotsN++;
          const q = await g(`(() => { const r = __interiors.room, B = r.bounds, p = r.set.camera.position; return [p.x, p.z, p.x > B.x0 - 0.7 && p.x < B.x1 + 0.7 && p.z > B.z0 - 0.7 && p.z < B.z1 + 0.7]; })()`); if (!q[2]) out.push(`${k}: ${q[0].toFixed(1)}/${q[1].toFixed(1)}`);
        }
        const nm = await g(`[ctx.play.photo.state.info.place, __interiors.room.def.name]`); t.check("📸 …and it's called what the room is called, not the open road", nm[0] === nm[1] && !!nm[0], nm.join(" / "));
        await g(`(ctx.play.photo.close(), 1)`); await t.frames(10);
      }
      t.check("📸 in a room: the lens stays inside its walls, whichever way she's turned", shotsN === 12 && !out.length, `${shotsN} looks; ${out.join(", ")}`);
      await g(`(window.__interiors.room.leave(), true)`);
      await t.frames(60);
    });
    await step("the TKA lobby", async () => {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      if (!await t.until(`__lulu3d.state === "playing"`, "a run", 30000)) return;
      if (!await t.until(`!!__lulu3d.ctx.airport && !!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
      const E = await g(`ctx.airport.planned.s`);
      await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
      await t.frames(10);
      await g(`ctx.airport.debug.buildNow()`);
      if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside", 90000)) return;
      if (!await t.until(`__lulu3d.ctx.hotel && __lulu3d.ctx.hotel.ready`, "the hotel", 20000)) return;
      await g(`(() => { const p = ctx.airport.debug.world(-121, 193.5), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.cam.snap(); return true; })()`);
      if (!await t.until(`__lulu3d.ctx.airport.inside`, "landside", 20000)) return;
      await g(`ctx.foot.start("droveOff")`);
      if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000)) return;
      await t.frames(20);
      const door = await g(`ctx.hotel.debug.H.door`);
      await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${door.x}, 0.05, ${door.z}); F.phase = "walk"; ctx.foot.obj.position.copy(F.pos); ctx.cam.snap(); return true; })()`);
      await t.frames(6);
      await t.tap(0);
      if (!await t.until(`__lulu3d.state === "interior" && window.__interiors && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "the lobby", 60000)) return;
      await t.frames(40);
      if (await walkUp("desk")) await shots("lobby");
    });
  },
};
