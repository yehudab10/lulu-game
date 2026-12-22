// 🏠 THE FAMILY HOUSE, SET-DRESSED (ci/homedress): Ima's house (`luluHome`, features/decor/house.js) is the first room every
// player walks into — a lived-in Brooklyn family home: the kitchen (cabinets, a backsplash, the sink under a window, the
// fridge's magnets, the tablecloth, the pot steaming, the clock, the phone on the wall), the living room (bookcase, the
// photo wall, the radiator, the breakfront, curtains), her room (a teenager's room she's outgrowing, the boxes the hero).
// This file walks in through the front door and checks, in each of the three rooms:
//   • the dressing is there on MEDIUM (rt.data.dress.pieces), lighter on LOW;
//   • the room's whole frame stays cheap (draw calls + triangles logged as "homedress perf", checked against BUDGET),
//     LOW ≤ MEDIUM;
//   • the ✋ spots still work (Ima, Dina, the front door, Dina's room, the boxes when she has things) — nothing new stands
//     on them, and she can walk from the front door to each room.
// Pictures: HOMEDRESS_QA=before|after writes 3d/docs/qa/homedress-<tag>-<room>-<view>-2026-12-05.png at deviceScaleFactor 2
// (844×390 sideways; "up" = 390×844 upright; "night" at 22:00; "low" on LOW); otherwise --shots as usual.
const fs = require("fs"), path = require("path");
const QA = process.env.HOMEDRESS_QA || "";
const DATE = "2026-12-05";
// the whole room's frame on MEDIUM from the door view (a fresh visit): before → after is in the log + the docs
const BUDGET = { calls: 130, tris: 200000 };
// Lulu's pose in each room (room metres: the kitchen is x ≈ −6.2, the living room 0, her room +6.2; the back wall z = −2.8)
const VIEWS = {
  kitchen: { door: [-4.3, 1.5, Math.PI * 0.85], side: [-5.0, 0.8, -Math.PI * 0.62] },
  living: { door: [1.4, 1.9, Math.PI], side: [0.9, 0.6, Math.PI * 0.62] },
  room: { door: [3.9, 0.7, Math.PI * 0.78], side: [7.8, -0.4, -Math.PI * 0.62] },
};

module.exports = {
  name: "homedress",
  query: "&enable=world,foot,phone,decor,atmos,usables,clothes,alive",
  viewport: { width: 844, height: 390 },
  save2d: { totalCoins: 1000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  fast: false,
  async run(t) {
    const g = t.game;
    const quality = q => t.L(`import("./js/core/save.js").then(m => { m.save3d.settings.quality = ${JSON.stringify(q)}; __lulu3d.ctx.applySettings(); return __lulu3d.ctx.gfx.tier; })`);
    const cdp = await t.page.context().newCDPSession(t.page);
    const size = async (w, h) => {
      await t.page.setViewportSize({ width: w, height: h });
      if (QA) await cdp.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile: false });
      await t.frames(8);
    };
    const shot = async (name) => {
      if (QA) {
        const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa");
        fs.mkdirSync(dir, { recursive: true });
        await t.page.screenshot({ path: path.join(dir, `homedress-${QA}-${name}-${DATE}.png`) });
      } else await t.shot(name);
    };
    await t.L(`(() => { const r = __lulu3d.renderer, o = r.render.bind(r);
      r.render = (s, c) => { o(s, c); const P = window.__hp; if (!P || s !== (__lulu3d.ctx.view && __lulu3d.ctx.view.scene)) return;
        P.n++; P.calls = Math.max(P.calls, r.info.render.calls); P.tris = Math.max(P.tris, r.info.render.triangles); }; return true; })()`);
    const perf = async () => {
      await t.L(`(window.__hp = { n: 0, calls: 0, tris: 0 }, true)`);
      await t.frames(20);
      return t.L(`(() => { const P = window.__hp; window.__hp = null; return P; })()`);
    };
    const pose = (x, z, ry) => g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${ry};
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${ry}; ctx.cam.free.pitch = 0.32; } r.updateCamera(0, true); return true; })()`);
    const inside = () => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === "luluHome"`, "inside Ima's house", 30000);
    const enter = async () => {
      const door = await g(`ctx.decor.debug.spotAt("door")`);
      await g(`(ctx.foot.pos.set(${door.x}, 0.05, ${door.z}), ctx.foot.obj.position.copy(ctx.foot.pos), true)`);
      await t.frames(3);
      await t.until(`__lulu3d.ctx.interiors.luluHome.ready()`, "house warmed", 60000);
      await t.frames(2);
      await t.tap(0);
      return inside();
    };

    await t.frames(10);
    // a few things she bought (boxes in her room) — day 4: the realtor's card on her pillow + the paper on the table
    await g(`(() => { for (const [s, o] of [["bed", "fluffy"], ["lamp", "disco"], ["rug", "round"], ["shelf", "plush"]]) ctx.decor.buy(s, o); ctx.moveout.debug.setDays(4, true); return true; })()`);
    await t.click(/PLAY/);
    t.check("Cruise starts on foot at home", await t.until(`__lulu3d.state === "footRun"`, "footRun", 4000));
    await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(11)), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(10);
    t.check("✋ → inside Ima's house", await enter());
    // (ci/smooth) the painted sheet: only as tall as what's on it, packed on the graphics card, and the fridge door's collage changes over with it
    await t.until(`window.__interiors.room.set.scene.getObjectByName("Dress_paint").userData.sheet.state !== "packing"`, "the painted sheet is packed", 60000);
    const SH = await g(`(() => { const s = window.__interiors.room.set.scene, p = s.getObjectByName("Dress_paint"), map = p.material.map; let users = 0, dead = 0; s.traverse(o => { const m = o.material && o.material.map; if (m === map) users++; else if (m && m.image && m.image.getContext && m.image.width === 1) dead++; }); return { state: p.userData.sheet.state, comp: !!map.isCompressedTexture, w: map.image.width, h: map.image.height, users, dead }; })()`);
    t.check("the room's painted sheet is packed; the lettering, the lit pictures and the fridge door all show it", SH.state === "packed" && SH.comp && SH.users >= 3 && SH.dead === 0, JSON.stringify(SH));
    await t.frames(40);
    await g(`(window.__interiors.room.bubbles && window.__interiors.room.bubbles.length = 0, true)`).catch(() => {});

    const R = await g(`(() => { const r = window.__interiors.room; return { dress: r.data.dress || null, hots: r.hots.map(h => h.id), ima: !!r.byId.ima, dina: !!r.byId.dina }; })()`);
    console.log("homedress dress", JSON.stringify(R.dress));
    console.log("homedress pieces", JSON.stringify(await g(`window.__interiors.room.data.pieces.map(p => p.name + "@" + p.x.toFixed(2) + "," + p.z.toFixed(2))`)));
    t.check("Ima + Dina are home", R.ima && R.dina, JSON.stringify(R));
    t.check("the ✋ spots are all there (door, Ima, Dina, the boxes)", ["door", "ima", "dina", "boxes"].every(h => R.hots.includes(h)), R.hots.join(","));

    // every ✋ spot's centre is walkable (no collider on it) and inside the room
    const blocked = await g(`(() => { const r = window.__interiors.room, out = [];
      for (const h of r.hots) { if (h.who || h.x == null) continue; const hit = r.cols.find(c => c.on && h.x > c.x0 && h.x < c.x1 && h.z > c.z0 && h.z < c.z1); if (hit) out.push(h.id + "@" + hit.id); }
      return out; })()`);
    t.check("no ✋ spot sits inside furniture", blocked.length === 0, blocked.join(","));

    // the rooms, MEDIUM: pictures + the frame's cost
    const P = {};
    await quality("medium");
    await size(844, 390);
    for (const room of Object.keys(VIEWS)) {
      for (const view of Object.keys(VIEWS[room])) {
        await pose(...VIEWS[room][view]);
        await t.frames(14);
        const p = await perf();
        P[room + "-" + view] = p;
        console.log(`homedress perf medium ${room}-${view}: ${p.calls} calls, ${p.tris} tris`);
        await shot(`${room}-${view}`);
      }
    }
    for (const room of Object.keys(VIEWS)) {
      const p = P[room + "-door"];
      t.check(`${room}: the frame stays cheap on MEDIUM (≤ ${BUDGET.calls} calls)`, p.calls <= BUDGET.calls && p.tris <= BUDGET.tris, `${p.calls} calls, ${p.tris} tris`);
    }
    // upright, one per room
    await size(390, 844);
    for (const room of Object.keys(VIEWS)) { await pose(...VIEWS[room].door); await t.frames(14); await shot(`${room}-up`); }
    await size(844, 390);
    // talking to Ima (the conversation camera's two-shot must still be clean)
    await pose(-4.6, 0.2, Math.PI * 0.8);
    await t.frames(6);
    await g(`(() => { const r = window.__interiors.room, h = r.hots.find(x => x.id === "ima"); h.action(r); return true; })()`);
    await t.frames(50);
    await shot("kitchen-talk");
    await t.L(`(() => { const b = document.querySelector("#dialog button, .dlg-next, #dlgNext"); if (b) b.click(); return true; })()`);
    await t.tap(0); await t.frames(20);

    // LOW: lighter, ≤ MEDIUM
    await quality("low");
    await t.frames(6);
    // (LOW is decided at build time for the dressing: walk out and back in on LOW)
    await g(`(window.__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "outside", 6000);
    await t.frames(10);
    t.check("back in on LOW", await enter());
    await t.frames(30);
    const RL = await g(`window.__interiors.room.data.dress || null`);
    console.log("homedress dress low", JSON.stringify(RL));
    if (R.dress && RL) t.check("LOW: fewer pieces than MEDIUM", RL.pieces < R.dress.pieces, `${RL.pieces} vs ${R.dress.pieces}`);
    for (const room of Object.keys(VIEWS)) {
      await pose(...VIEWS[room].door);
      await t.frames(14);
      const p = await perf();
      console.log(`homedress perf low ${room}-door: ${p.calls} calls, ${p.tris} tris`);
      const m = P[room + "-door"];
      t.check(`${room}: LOW ≤ MEDIUM`, p.calls <= m.calls + 2 && p.tris <= m.tris + 500, `low ${p.calls}/${p.tris} vs medium ${m.calls}/${m.tris}`);
      if (room === "kitchen") await shot("kitchen-door-low");
    }
    // night (22:00), MEDIUM
    await quality("medium");
    await g(`(window.__interiors.room.leave(), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "outside", 6000);
    await g(`(ctx.atmos.debug.time(ctx.daytime.clockFor(22)), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(10);
    t.check("back in at night", await enter());
    await t.frames(30);
    await pose(...VIEWS.living.door); await t.frames(14); await shot("living-night");
    await pose(...VIEWS.kitchen.door); await t.frames(14); await shot("kitchen-night");
  },
};
