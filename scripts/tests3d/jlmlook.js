// 🏛️ JERUSALEM, AS IT LOOKS (ci/jlm3 landing 2 — the owner, 2026-12-06: "the entire city could use more work … the Kotel
// plaza could use more work and expansion to be prettier and more realistic").
//   PIECES   what makes it read as Jerusalem is built: Yaffo's paving pattern + the tram's poles and wires, street trees in
//            grates, stone planters, iron balconies + arched windows, shop signs + awnings, Ben Yehuda's string lights + real
//            café sets (chairs people sit ON), the shuk's roofed lane with coloured shutters, the skyline (walls, the
//            Tower of David, the windmill, the bridge of strings, the hills)
//   KOTEL    the plaza bigger + calmer: the Wall's great courses with plants, the stairs down, the arches on the north side,
//            the mechitza, tables + shtenders — and still NO ✋ anywhere in it
//   SHOTS    Yaffo with a tram · Ben Yehuda · the shuk · Jaffa Gate · the Kotel plaza · the skyline — upright + sideways at
//            noon (+ a café set close up); dusk + night for five of them
//   BUDGET   every view, both ways: ≤ 260 draw calls, ≤ 600k triangles
module.exports = {
  name: "jlmlook",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,unstuck,atmos&abroad=il&town=jerusalem",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(900), ctx.il && ctx.il.IL && (ctx.il.IL.force = { day: 2, hour: 11 }), true)`);
    await t.frames(20);
    const perf = async (frames) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
        window.__pf = { n: 0, maxCalls: 0, maxTris: 0 }; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return { n: P.n, maxCalls: P.maxCalls, maxTris: P.maxTris }; })()`);
    };
    /** stand her at LOCAL (lx, lz) facing local heading h, the free camera's pitch p */
    const putL = (lx, lz, h, p) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + ${lx}, z = o.z + ${lz};
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (F.vel) F.vel.set(0, 0, 0);
      if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${h}; ${p != null ? `ctx.cam.free.pitch = ${p};` : ""} } return true; })()`);
    const street = (name, along, d) => g(`(() => { const p = ctx.town.debug.pt("${name}", ${along}, ${d}); return [p.x, p.z]; })()`);
    const tramIn = async () => {
      await t.L(`import("./js/features/town/rail.js").then(R => { const T = __lulu3d.ctx.town.debug.S.T, now = R.railNow(); let best = 1e9;
        for (const tr of T.trains) { if (tr.cfg.dir !== 1) continue; for (let s = 0; s < 400; s += 0.25) { const r = R.railAt(tr, now + s, {}); if (r.on && Math.abs(r.z - (-40)) < 1.5) { best = s; break; } } }
        if (best < 1e8) R.railSkip(best); return best; })`);
    };
    const [yx, yz] = await street("Yaffo St", -62, -9.4);
    const [bx, bz] = await street("Ben Yehuda St", 22, 4.6);
    const VIEWS = {
      yaffo: [yx, yz, 0, 0.2, tramIn],
      benyehuda: [bx, bz, Math.PI / 2, 0.25],
      shuk: [-2, -170, -Math.PI / 2, 0.22],
      jaffagate: [3, 244, 0, 0.12],
      cafe: [14.6, 6.4, 2.75, 0.5],
      kotel: [0, 352, 0, 0.2],
      // (the skyline: a high shot over Yaffo's roofs to the walls, the Tower of David, the windmill + the hills — a test-only
      //  framing through foot's own addFrame hook; she stands on Yaffo below it)
      skyline: [9.4, 150, 0.15, -0.12, null, { from: [-80, 58, 95], look: [10, 10, 300] }],
    };
    await t.L(`import("three").then(THREE => { const c = __lulu3d.ctx; window.__V3 = THREE.Vector3; if (!window.__skyOn) { window.__skyOn = true; c.foot.addFrame(() => window.__sky || null); } })`);
    const BUD = {};
    const view = async (k, o, tag) => {
      const [x, z, h, p, pre, sky] = VIEWS[k];
      await g(`(() => { const o = ctx.town.debug.PL.ORIGIN, V = window.__V3; window.__sky = ${sky ? `{ from: new V(o.x + ${sky.from[0]}, ${sky.from[1]}, o.z + ${sky.from[2]}), look: new V(o.x + ${sky.look[0]}, ${sky.look[1]}, o.z + ${sky.look[2]}), fov: 52, rate: 30 }` : "null"}; return true; })()`);
      await putL(x, z, h, p); await t.frames(8);
      if (pre) await pre();
      await putL(x, z, h, p); await t.frames(36);
      await putL(x, z, h, p); await t.frames(2);
      if (tag === "noon") { const r = await perf(30); BUD[k + "-" + o] = r; }
      await t.shot(`${k}-${tag}-${o}`);
      await g(`(window.__sky = null, true)`);
    };

    await step("pieces", async () => {
      const names = await g(`(() => { const s = new Set(); ctx.jerusalem.debug.J.group.traverse(o => { if (o.name) s.add(o.name); }); return [...s]; })()`);
      const built = await g(`ctx.jerusalem.built`);
      console.log("    · built: " + built.join(", ") + " · meshes: " + names.join(", "));
      const want = ["streets", "shuk", "oldcity", "look"];
      t.check(`the city's look is built (${built.join(", ")})`, want.every(w => built.includes(w)), JSON.stringify(built));
      const L = await g(`(ctx.jerusalem.debug.look && ctx.jerusalem.debug.look.stats) || null`);
      console.log("    · look: " + JSON.stringify(L));
      t.check(`the look: Yaffo's paving + catenary + trees in grates + planters, Ben Yehuda's string lights, the hills (${JSON.stringify(L && L.n)})`,
        !!L && ["paving", "poles", "wires", "trees", "planters", "lights", "hills", "homes"].every(q => L.n[q] > 0), JSON.stringify(L));
      const kp = await g(`(() => { const C = ctx.homes.debug.CR, P = ctx.town.debug.PL, K = ctx.jerusalem.debug.old.OC.plaza; let pray = 0, quiet = 0, loud = 0;
        for (const p of C.peds) { if (!p.stand) continue; const o = P.ORIGIN, lx = p.x - o.x, lz = p.z - o.z; if (lz < K.z0 || lz > K.z1 + 1 || Math.abs(lx) > K.x) continue; if (p.pray) pray++; if (p.quiet) quiet++; else loud++; } return { pray, quiet, loud }; })()`);
      t.check(`at the Wall: people praying are the crowd's own, and quiet (${JSON.stringify(kp)})`, kp.pray >= 30 && kp.loud === 0, JSON.stringify(kp));
    });

    await step("kotel", async () => {
      const K = await g(`ctx.jerusalem.debug.old.OC.plaza`);
      t.check(`the Kotel plaza is bigger (${K.x * 2} × ${Math.round(K.z1 - K.z0)} m; was 42 × 26)`, K.x * 2 >= 70 && K.z1 - K.z0 >= 40, JSON.stringify(K));
      const any = [];
      for (const [fx, fz] of [[-0.8, 0.2], [-0.4, 0.6], [0, 0.95], [0.3, 0.8], [0.8, 0.3], [0.5, 0.97], [-0.7, 0.9]]) {
        const x = fx * K.x, z = K.z0 + fz * (K.z1 - K.z0);
        await putL(x, z, 0); await t.frames(3);
        const l = await g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
        if (l) any.push(`${x.toFixed(0)},${z.toFixed(0)}:${l}`);
      }
      t.check("…and still no ✋ anywhere in it", any.length === 0, JSON.stringify(any));
      const blocked = await g(`(() => { const T = ctx.town.debug.S.T, o = ctx.town.debug.PL.ORIGIN, bad = [];
        for (let z = 250; z <= ${K.z1 - 2}; z += 1) { const x = o.x, wz = o.z + z; for (const c of T.near(x, wz)) { if (c.off || c.r < 0.3) continue; if (Math.hypot(c.x - x, c.z - wz) < c.r + 0.25) { bad.push(z + ":" + c.kind); break; } } } return bad.slice(0, 8); })()`);
      t.check("Jaffa Gate → David St → the stairs → the Wall: still a clear walk", blocked.length === 0, JSON.stringify(blocked));
    });

    for (const [w, h] of [[390, 844], [844, 390]]) {
      const o = w < h ? "upright" : "sideways";
      await step("noon " + o, async () => {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        for (const k of Object.keys(VIEWS)) await view(k, o, "noon");
      });
    }
    for (const tag of ["dusk", "night"]) {
      await step(tag, async () => {
        await g(`(ctx.atmos.debug.time("${tag}"), true)`); await t.frames(10);
        for (const [w, h] of [[390, 844], [844, 390]]) {
          const o = w < h ? "upright" : "sideways";
          await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
          for (const k of ["yaffo", "benyehuda", "cafe", "kotel", "skyline"]) await view(k, o, tag);
        }
      });
    }
    await t.page.setViewportSize({ width: 390, height: 844 });
    console.log("    · budget: " + JSON.stringify(BUD));
    for (const [k, r] of Object.entries(BUD))
      t.check(`budget, ${k}: ${r.maxCalls} draw calls (≤ 260), ${Math.round(r.maxTris / 1000)}k triangles (≤ 600k)`, r.n > 0 && r.maxCalls <= 260 && r.maxTris <= 600000, JSON.stringify(r));
  },
};
