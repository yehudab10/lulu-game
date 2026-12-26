// 🏛️ ROOMS THAT LOOK LIKE THEIR PLACE (ci/roomdress): the civic rooms (the precinct, the courthouse, the hospital, city hall…)
// are set-dressed — a front counter, a wanted board, filing cabinets, desks, lamps, pools of light — so each reads at a glance
// as THAT place. This file walks into each dressed room on MEDIUM and LOW and checks:
//   • the dressing is there on MEDIUM (rt.data.dress.pieces), lighter on LOW (fewer pieces, still the big shapes);
//   • the DRESSING's own cost stays inside its budget (BUDGET below: its meshes — one draw each, plus a shadow pass for the
//     clusters that cast — and its triangles). The room's whole frame is logged ("roomdress perf"), not checked: in one page
//     the 3rd–4th room visited draws ~2× the calls of a fresh visit, same triangles, with or without the dressing (a
//     per-session leak elsewhere — 3d/docs/next/ci-roomdress.md);
//   • every ✋ spot and the door are still reachable (nothing new stands on them: the dressing's colliders keep clear).
// Pictures: ROOMDRESS_QA=before|after writes 3d/docs/qa/roomdress-<room>-<tag>-{side,up}[-low]-2026-12-05.png at
// deviceScaleFactor 2 (a phone sideways 844×390 and upright 390×844); otherwise --shots as usual.
const fs = require("fs"), path = require("path");
const QA = process.env.ROOMDRESS_QA || "";
const DATE = "2026-12-05";
const ROOMS = (process.env.ROOMDRESS_ROOMS || "police").split(",");
// the dressing's draw calls (its meshes + the shadow-casting ones again) + triangles, MEDIUM. Whole room, a fresh visit, before →
// after: precinct 86 → 101 calls · courthouse 60 → 72 · hospital 103 → 113 · city hall 74 → 80 · bank 65 → 73 · school 62 → 67.
const BUDGET = { police: { calls: 24, tris: 6000 }, courthouse: { calls: 18, tris: 5000 }, hospital: { calls: 16, tris: 6000 },
    cityhall: { calls: 12, tris: 6000 }, bank: { calls: 14, tris: 6000 }, school: { calls: 12, tris: 4000 } };

module.exports = {
  name: "roomdress",
  viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables",
  save2d: { totalCoins: 500 },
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
    const shot = async (room, view) => {
      if (QA) {
        const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa");
        fs.mkdirSync(dir, { recursive: true });
        await t.page.screenshot({ path: path.join(dir, `roomdress-${room}-${QA}-${view}-${DATE}.png`) });
      } else await t.shot(`${room}-${view}`);
    };
    const perf = async frames => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { const P0 = window.__pf; if (P0 && s === (__lulu3d.ctx.view && __lulu3d.ctx.view.scene)) r.info.reset(); o(s, c); const P = window.__pf; if (!P || s !== (__lulu3d.ctx.view && __lulu3d.ctx.view.scene)) return; P.n++; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
        window.__pf = { n: 0, maxCalls: 0, maxTris: 0 }; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return P; })()`);
    };
    // Lulu in the middle of the room facing the back wall (the classic dollhouse view: the camera on the cut-away side)
    const pose = (x, z, ry) => g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${ry};
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${ry}; ctx.cam.free.pitch = 0.32; } r.updateCamera(0, true); return true; })()`);
    const VIEWS = { police: [[-1.2, 2.6, Math.PI], [4.6, 0.6, -Math.PI * 0.62]], courthouse: [[0, 2.6, Math.PI], [-1.0, 1.0, 2.5], [3.3, 3.7, Math.PI]],
      hospital: [[0, 1.6, Math.PI], [-1.5, 0.6, 2.3]], cityhall: [[0, 1.6, Math.PI], [5.0, 1.4, Math.PI]],
      bank: [[-1.0, 3.4, Math.PI], [-1.5, 1.2, 2.3]],
      school: [[0, 2.2, Math.PI], [-3.0, 1.0, 2.3]], storefront: [[0.6, -1.6, 0], [1.6, -0.6, -0.6]], shopsPizza: [[1.0, 2.4, Math.PI], [2.6, 1.0, -2.4]], shopsBakery: [[1.0, 2.4, Math.PI], [2.6, 1.0, -2.4]], bar: [[0, 2.4, Math.PI], [2.0, 1.0, -2.3]], beach: [[0, 1.5, Math.PI], [3.0, 0.5, -2.3]], clothesShop: [[1.6, 2.4, Math.PI], [2.4, 0.8, -2.4]], realty: [[0, 1.6, Math.PI], [3.0, 0.8, -2.4]] };
for (const id of ["roadsideTrooper", "roadsideCourt", "roadsideHatzalah", "roadsideFirstAid", "roadsideWeigh", "roadsideClinic"]) VIEWS[id] = [[1.2, 2.4, Math.PI], [2.4, 0.8, -2.4]];
    const inRoom = id => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(id)}`, `inside ${id}`, 90000);

    await t.frames(10);
    // SURVEY (ROOMDRESS_SURVEY=1): every room the interiors engine can open, from inside Midwood on foot — one door-view picture
    // each into smoke-shots/ (not the docs): 3d-roomdress-survey-<id>.png
    if (process.env.ROOMDRESS_SURVEY) {
      const town = process.env.ROOMDRESS_TOWN || "midwood";
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "a run");
      await g(`ctx.town.load(${JSON.stringify(town)})`);
      await t.until(`__lulu3d.ctx.town.loaded(${JSON.stringify(town)})`, "town models", 90000);
      await g(`(ctx.town.enter({ town: ${JSON.stringify(town)}, speed: 0 }), true)`);
      await t.until(`__lulu3d.ctx.town.active`, "in town", 60000);
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 20000);
      const ids = await g(`Object.keys(ctx.interiors)`);
      console.log("survey ids", JSON.stringify(ids));
      const fs2 = require("fs"), dir = require("path").join(__dirname, "..", "..", "smoke-shots"); fs2.mkdirSync(dir, { recursive: true });
      for (const id of ids) {
        if (/^(storefront|playershop)$/.test(id)) continue;
        try {
          await g(`(ctx.interiors[${JSON.stringify(id)}].enter({ exit: () => { if (ctx.foot && ctx.foot.active !== undefined) L3.setState("footRun", { resume: "interior" }); } }), true)`);
          const ok = await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(id)}`, `survey ${id}`, 40000);
          if (ok) { await t.frames(40); await t.page.screenshot({ path: require("path").join(dir, `3d-roomdress-survey-${town}-${id}.png`) });
            const pf = await perf(10); console.log("survey", id, JSON.stringify(pf)); }
          await g(`(window.__interiors.force.escape = false, window.__interiors.room && window.__interiors.room.leave(), true)`);
          await t.until(`__lulu3d.state !== "interior"`, `out of ${id}`, 30000);
          if (await g(`ctx.state !== "footRun"`)) { await g(`ctx.foot.start("droveOff", { noIntro: true })`); await t.until(`__lulu3d.state === "footRun"`, "on foot again", 20000); }
          await t.frames(10);
        } catch (e) { console.log("survey fail", id, String(e).slice(0, 120)); }
      }
      return;
    }
    // the arrest flow's own sets (law: the booking room, the cell, Courtroom 2B) — pictures only (ROOMDRESS_ROOMS=court)
    if (ROOMS.includes("court")) {
      const talk = async (until, max = 400) => { for (let i = 0; i < max; i++) { if (await g(until)) return true; await t.tap(0); } return false; };
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "a run");
      await g(`ctx.law.arrest(["JAYWALKING"], { skipCinematic: true })`);
      await t.until(`__lulu3d.state === "lawJail"`, "to the precinct", 60000);
      await t.until(`__lulu3d.ctx.law._dbg.jail() && ["intake", "cell"].includes(__lulu3d.ctx.law._dbg.jail().phase)`, "booking", 400000);
      await t.frames(25); await size(844, 390); await shot("court", "booking");
      if (await talk(`ctx.law._dbg.jail() && ctx.law._dbg.jail().phase === "cell" && !!document.querySelector("#lawEsc")`)) {
        await t.frames(10); await shot("court", "cell");
        await g(`(ctx.law._dbg.FORCE.quietCourt = true, document.querySelector("#lawCourtBtn").click())`);
        await t.until(`__lulu3d.state === "lawCourt"`, "to court", 30000);
        await t.until(`!!document.querySelector("#dialog.open")`, "the trial opens", 120000);
        await t.frames(20); await shot("court", "judge");
        await size(390, 844); await shot("court", "judge-up"); await size(844, 390);
        for (let i = 0; i < 6; i++) { await t.tap(0); await t.frames(30); }
        await shot("court", "wide");
      }
      ROOMS.splice(ROOMS.indexOf("court"), 1);
    }
    // (every room on MEDIUM first, then LOW: once a page has drawn on LOW, MEDIUM's draw count stays LOW's until a reload)
    for (const q of ["medium", "low"]) {
      for (const room of ROOMS) {
        await quality(q);
        // (the one-joke shop room: dressed as a real shop row first — features/storefronts)
        if (room === "storefront") await t.L(`Promise.all([import("./js/features/storefronts/room.js"), import("./js/features/storefronts/data.js")]).then(([R, Dt]) => { const S = Dt.SHOPS; const id = (${JSON.stringify(process.env.ROOMDRESS_SHOP || "")} && S[${JSON.stringify(process.env.ROOMDRESS_SHOP || "")}]) ? ${JSON.stringify(process.env.ROOMDRESS_SHOP || "")} : Object.keys(S).find(k => S[k] && S[k].pal && S[k].act) || Object.keys(S)[0]; R.dress(id, S[id]); return id; })`);
        await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
        if (!await inRoom(room)) continue;
        await t.frames(40);
        const d = await g(`(() => { const D = window.__interiors.room.data.dress; return D ? { pieces: D.pieces, tier: D.tier, gfx: ctx.gfx && ctx.gfx.tier, q: ctx.gfx && ctx.gfx.quality } : null; })()`);
        console.log("roomdress", room, q, JSON.stringify(d));
        if (QA !== "before") t.check(`${room} on ${q.toUpperCase()}: dressed (${d && d.pieces} pieces)`, !!d && d.pieces > (q === "low" ? 8 : /^(roadside|realty)/.test(room) ? 10 : 20));
        // (the traffic court's benches were planks in the air, the ambulance had no wheels: what stands in a roadside room stands on something)
        if (q === "low" && /^roadside/.test(room)) { const air = await require("../lib/floating.js")(t, { room: true }); t.check(`${room}: nothing hangs in the air`, air.length === 0, air.slice(0, 5).join(" | ")); }
        // nothing new on a ✋ spot: each hotspot and the door stay reachable (she can stand within its radius)
        const blocked = await g(`(() => { const r = window.__interiors.room, out = []; for (const h of r.hots) { if (h.x == null) continue;
          const p = { x: h.x, z: h.z }; r.collide(p, 0.32); if (Math.hypot(p.x - h.x, p.z - h.z) > (h.r || 1) * 0.9) out.push(h.id); } return out; })()`);
        t.check(`${room} on ${q.toUpperCase()}: every ✋ spot + the door can still be reached (${blocked.join(",") || "all"})`, blocked.length === 0);
        await size(844, 390);
        await pose(...VIEWS[room][0]); await t.frames(10);
        const pf = await perf(20);
        console.log("roomdress perf", room, q, JSON.stringify(pf), JSON.stringify(await g(`ctx.gfx && ctx.gfx.info()`)));
        const B = BUDGET[room];
        const own = await g(`(() => { let calls = 0, tris = 0; window.__interiors.room.set.scene.traverse(o => { if (!o.isMesh || !/^Dress_/.test(o.name)) return;
          const g = o.geometry; calls += 1 + (o.castShadow ? 1 : 0); tris += (g.index ? g.index.count : g.attributes.position.count) / 3; }); return { calls, tris: Math.round(tris) }; })()`);
        console.log("roomdress own", room, q, JSON.stringify(own));
        if (B && q === "medium" && QA !== "before") t.check(`${room}: the dressing inside its budget (${own.calls} ≤ ${B.calls} draws, ${own.tris} ≤ ${B.tris} tris)`, own.calls <= B.calls && own.tris <= B.tris);
        const tag = q === "low" ? "-low" : "";
        await shot(room, "side" + tag);
        await pose(...VIEWS[room][1]); await t.frames(10);
        await shot(room, "side2" + tag);
        if (VIEWS[room][2]) { await pose(...VIEWS[room][2]); await t.frames(10); await shot(room, "door" + tag); }     // (as she walks in, where that isn't the main view)
        await size(390, 844);
        await pose(...VIEWS[room][0]); await t.frames(10);
        await shot(room, "up" + tag);
        await size(844, 390);
        await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state === "title"`, "back out", 30000);
        await t.frames(10);
      }
    }
    await g(`(delete window.__interiors.force.escape, true)`);
    if (QA) await cdp.send("Emulation.clearDeviceMetricsOverride");
    await quality("auto");
  },
};
