// 🏛️ ROOMS THAT LOOK LIKE THEIR PLACE (ci/roomdress): the civic rooms (the precinct, the courthouse, the hospital, city hall…)
// are set-dressed — a front counter, a wanted board, filing cabinets, desks, lamps, pools of light — so each reads at a glance
// as THAT place. This file walks into each dressed room on MEDIUM and LOW and checks:
//   • the dressing is there on MEDIUM (rt.data.dress.pieces), lighter on LOW (fewer pieces, still the big shapes);
//   • the room's draw calls + triangles stay inside its budget (BUDGET below — measured on the room as she walks in);
//   • every ✋ spot and the door are still reachable (nothing new stands on them: the dressing's colliders keep clear).
// Pictures: ROOMDRESS_QA=before|after writes 3d/docs/qa/roomdress-<room>-<tag>-{side,up}[-low]-2026-12-05.png at
// deviceScaleFactor 2 (a phone sideways 844×390 and upright 390×844); otherwise --shots as usual.
const fs = require("fs"), path = require("path");
const QA = process.env.ROOMDRESS_QA || "";
const DATE = "2026-12-05";
const ROOMS = (process.env.ROOMDRESS_ROOMS || "police").split(",");
// draw calls (main pass, max over the frames measured) + triangles, MEDIUM — the room with its people, as she walks in
const BUDGET = { police: { calls: 112, tris: 60000 }, courthouse: { calls: 82, tris: 60000 }, hospital: { calls: 122, tris: 70000 }, cityhall: { calls: 92, tris: 80000 }, bank: { calls: 82, tris: 70000 }, school: { calls: 80, tris: 60000 } };      // (before the dressing: precinct 86 calls, 32.5k tris · courthouse 60, 37.3k · hospital 103, 45.4k · city hall 74, 58.5k · bank 65, 48.1k · school 62, 36.8k)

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
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
        window.__pf = { n: 0, maxCalls: 0, maxTris: 0 }; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return P; })()`);
    };
    // Lulu in the middle of the room facing the back wall (the classic dollhouse view: the camera on the cut-away side)
    const pose = (x, z, ry) => g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(${x}, 0, ${z}); o.rotation.y = ${ry};
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${ry}; ctx.cam.free.pitch = 0.32; } r.updateCamera(0, true); return true; })()`);
    const VIEWS = { police: [[-1.2, 2.6, Math.PI], [4.6, 0.6, -Math.PI * 0.62]], courthouse: [[0, 2.6, Math.PI], [-1.0, 1.0, 2.5]],
      hospital: [[0, 1.6, Math.PI], [-1.5, 0.6, 2.3]], cityhall: [[0, 1.6, Math.PI], [5.0, 1.4, Math.PI]],
      bank: [[-1.0, 3.4, Math.PI], [-1.5, 1.2, 2.3]],
      school: [[0, 2.2, Math.PI], [-3.0, 1.0, 2.3]], bar: [[0, 2.4, Math.PI], [2.0, 1.0, -2.3]] };
    const inRoom = id => t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(id)}`, `inside ${id}`, 90000);

    await t.frames(10);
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
    for (const room of ROOMS) {
      for (const q of ["medium", "low"]) {
        await quality(q);
        await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
        if (!await inRoom(room)) continue;
        await t.frames(40);
        const d = await g(`(() => { const D = window.__interiors.room.data.dress; return D ? { pieces: D.pieces, tier: D.tier } : null; })()`);
        console.log("roomdress", room, q, JSON.stringify(d));
        if (QA !== "before") t.check(`${room} on ${q.toUpperCase()}: dressed (${d && d.pieces} pieces)`, !!d && d.pieces > (q === "low" ? 8 : 20));
        // nothing new on a ✋ spot: each hotspot and the door stay reachable (she can stand within its radius)
        const blocked = await g(`(() => { const r = window.__interiors.room, out = []; for (const h of r.hots) { if (h.x == null) continue;
          const p = { x: h.x, z: h.z }; r.collide(p, 0.32); if (Math.hypot(p.x - h.x, p.z - h.z) > (h.r || 1) * 0.9) out.push(h.id); } return out; })()`);
        t.check(`${room} on ${q.toUpperCase()}: every ✋ spot + the door can still be reached (${blocked.join(",") || "all"})`, blocked.length === 0);
        await size(844, 390);
        await pose(...VIEWS[room][0]); await t.frames(10);
        const pf = await perf(20);
        console.log("roomdress perf", room, q, JSON.stringify(pf));
        const B = BUDGET[room];
        if (B && q === "medium") t.check(`${room}: inside its budget (max ${pf.maxCalls} ≤ ${B.calls} calls, ${pf.maxTris} ≤ ${B.tris} tris)`, pf.maxCalls <= B.calls && pf.maxTris <= B.tris);
        const tag = q === "low" ? "-low" : "";
        await shot(room, "side" + tag);
        await pose(...VIEWS[room][1]); await t.frames(10);
        await shot(room, "side2" + tag);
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
