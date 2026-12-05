// 🎞️ NOBODY IN A ROOM STANDS LIKE A POST (ci/idlelife). Walks into rooms and, for every person in each, samples the
// pose (Body / arms / legs) over ~2.5 s of the game's own clock and checks:
//   • everyone moves: each person's pose changes by more than a few degrees between moments a second apart;
//   • someone near Lulu turns toward her (the look-at);
//   • the idle layer adds no draw calls (the room's draws with ?idle=0 semantics — IDLE.on off — vs on, same pose);
//   • the skinned-people budget doesn't grow after 5 visits (ctx.lulu.npc.live).
// Numbers: "idlelife" lines in the log (per room: people, the stillest one's motion in degrees).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const QA = !!process.env.IDLELIFE_QA;      // IDLELIFE_QA=1: a 3-frame strip a room (t, t+1 s, t+2 s) → 3d/docs/qa/idlelife-<room>-strip-2026-12-05.png
const ROOMS = (process.env.IDLELIFE_ROOMS || "bank,police,cityhall,shopsPizza,luluHome,casino,hotelLobby").split(",");

module.exports = {
  name: "idlelife",
  viewport: { width: 844, height: 390 },
  query: "&enable=interiors,town,foot,law,places,usables,shops,decor,storefronts,cityhall",
  save2d: { totalCoins: 500 },
  fast: false,
  async run(t) {
    const g = t.game;
    const ids = await g(`Object.keys(ctx.interiors)`);
    console.log("idlelife rooms available", JSON.stringify(ids));
    await t.L(`(() => { const r = __lulu3d.renderer, o = r.render.bind(r);
      r.render = (s, c) => { o(s, c); if (s !== (__lulu3d.ctx.view && __lulu3d.ctx.view.scene)) return;
        const P = window.__rp; if (P) { P.calls = Math.max(P.calls, r.info.render.calls); }
        const S = window.__idleS; const room = window.__interiors && window.__interiors.room; if (!S || !room) return;
        room.people.forEach((q, i) => { const L = q.p.limbs, row = [q.p.t];
          for (const k of ["Body", "Arm_L", "Arm_R", "Leg_L", "Leg_R"]) { const n = L[k]; row.push(n ? n.quaternion.toArray() : null); }
          (S[i] = S[i] || { id: q.id, sit: !!q.pose.sit, rows: [] }).rows.push(row); }); }; return true; })()`);
    const motion = () => t.L(`(() => { const S = window.__idleS || []; window.__idleS = null;
      const ang = (a, b) => { if (!a || !b) return 0; const d = Math.abs(a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]); return 2 * Math.acos(Math.min(1, d)) * 57.3; };
      return S.map(s => { const R = s.rows; if (R.length < 3) return { id: s.id, n: R.length, deg: 0 };
        // the biggest change between two samples ~1 s apart (game time)
        let best = 0;
        for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const dt = R[j][0] - R[i][0]; if (dt < 0.9 || dt > 1.2) continue;
          let m = 0; for (let k = 1; k <= 5; k++) m = Math.max(m, ang(R[i][k], R[j][k])); best = Math.max(best, m); }
        return { id: s.id, sit: s.sit, n: R.length, deg: Math.round(best * 10) / 10 }; }); })()`);
    const enter = async room => {
      await g(`(ctx.interiors.${room}.enter({ exit: () => { L3.setState("title"); } }), true)`);
      await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.def.id === ${JSON.stringify(room)}`, `inside ${room}`, 90000);
      await t.frames(20);
    };
    const leave = async () => {
      await g(`(window.__interiors.force.escape = false, window.__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "title"`, "back out", 30000);
      await t.frames(6);
    };
    const gameT = () => g(`window.__interiors.room.t`);
    const waitGame = async secs => { const t0 = await gameT(); for (let i = 0; i < 200; i++) { await t.frames(4); if ((await gameT()) - t0 >= secs) return; } };
    const report = {};
    for (const room of ROOMS) {
      if (!ids.includes(room)) { console.log("idlelife skip (no such room)", room); continue; }
      await enter(room);
      if (QA) {
        // from where she walked in, facing the room's people
        const V = { police: [-1.2, 2.6, Math.PI], hospital: [0, 1.6, Math.PI], cityhall: [0, 1.6, Math.PI], bank: [-1.0, 3.4, Math.PI] }[room];      // (roomperf's views)
        if (V) await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(${V[0]}, 0, ${V[1]}); o.rotation.y = ${V[2]};
          if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${V[2]}; ctx.cam.free.pitch = 0.32; } r.updateCamera(0, true); return true; })()`);
        else await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; let x = 0, z = 0; for (const q of r.people) { x += q.p.obj.position.x; z += q.p.obj.position.z; }
          const n = Math.max(1, r.people.length); x /= n; z /= n; let dx = o.position.x - x, dz = o.position.z - z, d = Math.hypot(dx, dz) || 1;
          if (d > 4.5) { o.position.x = x + dx / d * 4.5; o.position.z = z + dz / d * 4.5; }
          const ry = Math.atan2(x - o.position.x, z - o.position.z); o.rotation.y = ry;
          if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ry; ctx.cam.free.pitch = 0.3; } r.updateCamera(0, true); return true; })()`);
        await t.frames(6);
        const dir = path.join(__dirname, "..", "..", "3d", "docs", "qa"), tmp = [];
        const repose = () => g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; window.__ilPose = window.__ilPose || { x: o.position.x, z: o.position.z, ry: o.rotation.y };
          const P = window.__ilPose; o.position.set(P.x, 0, P.z); o.rotation.y = P.ry; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = P.ry; ctx.cam.free.pitch = 0.32; } r.updateCamera(0, true); return true; })()`);
        await t.L(`(window.__ilPose = null, true)`);
        for (let k = 0; k < 3; k++) { await repose(); await t.frames(2); await repose(); const f = path.join(require("os").tmpdir(), `idlelife-${room}-${k}.png`); await t.page.screenshot({ path: f }); tmp.push(f); if (k < 2) await waitGame(1.0); }
        const out = path.join(dir, `idlelife-${room}-strip-2026-12-05.png`);
        cp.execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nims=[Image.open(f) for f in sys.argv[2:]]\nw,h=ims[0].size\nS=Image.new('RGB',(w,h*3))\n[S.paste(im,(0,i*h)) for i,im in enumerate(ims)]\nS.save(sys.argv[1])", out, ...tmp]);
        console.log("idlelife strip", out);
      }
      await t.L(`(window.__idleS = [], true)`);
      await waitGame(2.6);
      const m = await motion();
      report[room] = m;
      console.log("idlelife", room, JSON.stringify(m));
      await leave();
    }
    // ── a person near Lulu turns toward her (the bank's line: they face the window, not her) ──
    await enter("bank");
    const look = await g(`(() => { const r = window.__interiors.room, q = r.byId.line0; if (!q) return null;
      const o = q.p.obj, ry = o.rotation.y, side = ry + Math.PI / 2;     // her LEFT side, 1.6 m away
      r.lulu.obj.position.set(o.position.x + Math.sin(side) * 1.6, 0, o.position.z + Math.cos(side) * 1.6); q.noticeT = 0; return true; })()`);
    await waitGame(1.2);
    const lk = await g(`(() => { const r = window.__interiors.room, q = r.byId.line0, o = q.p.obj, L = r.lulu.obj.position;
      let d = Math.atan2(L.x - o.position.x, L.z - o.position.z) - o.rotation.y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      return { want: d, lookTurn: q.p.lookTurn }; })()`);
    console.log("idlelife look", JSON.stringify(lk));
    t.check(`a person beside Lulu turns head + shoulders toward her (${lk && lk.lookTurn && lk.lookTurn.toFixed(2)} rad, she's at ${lk && lk.want.toFixed(2)})`,
      !!look && !!lk && Math.abs(lk.lookTurn) > 0.25 && Math.sign(lk.lookTurn) === Math.sign(lk.want));
    // ── the idle layer costs no draw calls (the same frame with the layer off / on) ──
    await g(`(() => { const r = window.__interiors.room, o = r.lulu.obj; o.position.set(-1.0, 0, 3.4); o.rotation.y = Math.PI;
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = Math.PI; ctx.cam.free.pitch = 0.32; } r.updateCamera(0, true); return true; })()`);
    const draws = async on => { await t.L(`import("./js/core/idles.js").then(m => { m.IDLE.on = ${on}; return true; })`); await t.frames(8);
      await t.L(`(window.__rp = { calls: 0 }, true)`); await t.frames(16); return t.L(`(() => { const c = window.__rp.calls; window.__rp = null; return c; })()`); };
    // (off → on → off: the snoring guard's Zzz bubble comes and goes on its own beat — one draw — so on ≤ the busier off)
    const off1 = await draws(false), on = await draws(true), off2 = await draws(false), off = Math.max(off1, off2);
    await t.L(`import("./js/core/idles.js").then(m => { m.IDLE.on = true; return true; })`);
    // CPU: the room's people updated 2000 times with the layer off / on (µs per person per frame)
    const cpu = await t.L(`import("./js/core/idles.js").then(m => { const r = window.__interiors.room, run = o => { m.IDLE.on = o; const t0 = performance.now();
      for (let i = 0; i < 2000; i++) for (const q of r.people) q.p.update(1 / 60, q.pose); return (performance.now() - t0) * 1000 / (2000 * r.people.length); };
      run(true); const a = run(false), b = run(true); m.IDLE.on = true; return { off: +a.toFixed(2), on: +b.toFixed(2) }; })`);
    console.log("idlelife cpu µs/person/frame off/on", JSON.stringify(cpu));
    console.log("idlelife draws bank off/on", off, on);
    t.check(`the idle layer adds no draw calls (bank: ${off} → ${on})`, on > 0 && on <= off);
    await leave();
    // ── the skinned-people budget doesn't grow over 5 visits ──
    const live = [];
    for (let i = 0; i < 5; i++) { await enter(i % 2 ? "cityhall" : "bank"); live.push(await g(`ctx.lulu && ctx.lulu.npc ? ctx.lulu.npc.live.size : -1`)); await leave(); }
    console.log("idlelife npc live per visit", JSON.stringify(live));
    t.check(`the skinned-people budget doesn't grow after 5 visits (${live.join(" ")})`, live[4] <= live[0] && live[3] <= live[1]);

    for (const room of Object.keys(report)) {
      const m = report[room];
      const still = m.filter(p => p.deg < 5 && p.n >= 40);      // (someone who walked in during the samples isn't judged)
      t.check(`${room}: every person moves within a second (${m.length} people; stillest ${m.length ? Math.min(...m.map(p => p.deg)) : "-"}°)`, m.length > 0 && still.length === 0, JSON.stringify(still));
    }
  },
};
