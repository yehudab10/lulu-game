// 🏠 ci/facades — THE TOWNS' BUILDINGS READ AS REAL HOUSES + SHOPS (the coordinator 2026-12-05, golden rule 12).
//   features/town/facade.js: siding / brick / stucco / limestone / shingles / an awning's stripes, corner boards, the eave
//   shadow + a foundation band, windows with a frame, a mullion cross, curtains + a sky reflection, shop windows with a
//   display — all in the merged looks' SHADERS from one tiny generated texture: ZERO extra triangles + draw calls.
//   • the merged clusters carry the facade attribute (walls, roofs …) and the window attribute (the glow look)
//   • the look materials are patched (solid + glow), the texture is ≤ 256 px, shared, repeat-wrapped
//   • LOW: the detail is off (uniform), the same draws + triangles as MEDIUM's geometry
//   • draws + triangles at fixed views with ?facade=0 vs on: no more than +0 draws, +0 triangles
//   • pictures (FACADE_SHOTS=before|after): 3d/docs/qa/facades-<tag>-<where>-<hour>-2026-12-05.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.FACADE_SHOTS || "";
const TIER = process.env.FACADE_TIER || "medium";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "facades",
  fast: false,
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all" + (SHOTS === "before" || process.env.FACADE_OFF ? "&facade=0" : ""),
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `facades-${SHOTS}-${name}-2026-12-05.png`) }); };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")),
      [...document.querySelectorAll("#hud div, body > div")].filter(d => /Lulu's phone/.test(d.textContent) && d.querySelectorAll("div").length < 6).forEach(d => d.style.visibility = "hidden"), true)`;
    const info = () => t.L(`(() => { const r = __lulu3d.renderer; const o = r.info.autoReset; r.info.autoReset = false; r.info.reset();
      return new Promise(res => requestAnimationFrame(() => requestAnimationFrame(() => { const i = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = o; res(i); }))); })()`);

    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(60);

    // ── the merged clusters carry the facade attributes; the looks are patched ──
    const st = await g(`(() => { const T = ctx.town.debug.S.T; let fac = 0, win = 0, solid = 0, glow = 0;
      T.root.traverse(o => { if (!o.isMesh || !o.userData.townLook) return; const L = o.userData.townLook, a = o.geometry.attributes;
        if (L === "solid" || L === "flat" || L === "far") { solid++; if (a.facade) fac++; } if (L === "glow" || L === "farglow") { glow++; if (a.win) win++; } });
      return { solid, fac, glow, win, patched: !!(T.mats.solid.userData.facade && T.mats.glow.userData.facade) }; })()`);
    t.check(`the town's merged clusters carry the facade (${st.fac}/${st.solid}) + window (${st.win}/${st.glow}) attributes, the looks are patched`,
      SHOTS === "before" || (TIER === "low" ? st.fac === 0 && st.win === 0 : st.fac >= st.solid * 0.25 && st.win >= 1 && st.patched), JSON.stringify(st));

    // ── 🛣️ the highway's roadside houses (merge.js): noon, night (lit windows), snow ──
    const highway = async () => {
      if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.debug.getIn() || ctx.foot.end("test"), true)`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 15000); }
      if (await g(`ctx.town.active`)) { await g(`(ctx.town.leave("quiet"), true)`); await t.frames(5); }
      // a house the highway built: its chunk + spot
      await t.frames(30);
      const hh = await g(`(() => { const W = ctx.world; let best = null; for (const c of W.chunks.values()) for (const h of (c.houses || [])) if (!best || Math.abs(h.s - ctx.car.s) < Math.abs(best.s - ctx.car.s)) best = h;
        return best ? { s: best.s, d: best.d } : null; })()`);
      if (!hh) { console.log("   (no highway house in the built chunks)"); return; }
      const facesP = await g(`(() => { const r = ctx.world.road, side = ${hh.d} > 0 ? 1 : -1, p = r.point(${hh.s} - 22, side * 2.0, {}), q = r.point(${hh.s} + 4, ${hh.d} * 0.75, {});
        return { x: p.x, z: p.z, yaw: Math.atan2(q.x - p.x, q.z - p.z) }; })()`);
      t.check("the highway house carries the facade attribute (merge.js)", SHOTS === "before" || TIER === "low" || await g(`(() => { let n = 0; for (const c of ctx.world.chunks.values()) c.group && c.group.traverse(o => { if (o.isMesh && o.geometry.attributes.facade) n++; }); return n > 0; })()`));
      for (const [h, w] of [["noon", "clear"], ["night", "clear"], ["noon", "snow"]]) {
        await g(`(ctx.atmos.debug.weather("${w}", ${w === "snow" ? 1 : 0}, true), ctx.atmos.debug.time("${h}"), ctx.car.place(${facesP.x}, ${facesP.z}, ${facesP.yaw}), ctx.car.vx = ctx.car.vz = 0, ctx.car.speed = 0, ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`);
        await t.frames(w === "snow" ? 120 : 30);
        await g(hush);
        await shot(`highway${TIER === "low" ? "-low" : ""}-${w === "snow" ? "snow" : h}`);
      }
      await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), true)`);
      // a rest area's shop + Gas 'n' Go's mart (the same hook, other builders)
      const look2 = async (x, z, tx, tz) => { await g(`(ctx.car.place(${x}, ${z}, ${Math.atan2(tx - x, tz - z)}), ctx.car.vx = ctx.car.vz = 0, ctx.car.speed = 0, ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`); };
      const R = await g(`ctx.exits && ctx.exits.debug.restAhead ? ctx.exits.debug.restAhead(400) : null`);
      if (R != null) {
        const r0 = await g(`(() => { const i = ctx.exits.debug.RS.list.findIndex(o => Math.abs(o.s - ${R}) < 1); const o = ctx.exits.debug.pt(i, 0, 0); return o; })()`);
        if (r0) await look2(r0.x, r0.z, r0.x, r0.z + 1);
        await t.frames(240);
        const b = await g(`(() => { const i = ctx.exits.debug.RS.list.findIndex(o => Math.abs(o.s - ${R}) < 1); if (i < 0) return null; const o = ctx.exits.debug.pt(i, 0, 0);
          let best = null; ctx.scene.traverse(m => { const F = m.isMesh && m.geometry.attributes.facade; if (!F) return;
            let n = 0; for (let k = 0; k < F.count; k++) { const v = Math.floor(F.getX(k) + 0.001); if (v === 2 || v === 3 || v === 12) n++; } if (!n) return;
            m.geometry.computeBoundingSphere(); const q = m.geometry.boundingSphere.center; const d = Math.hypot(q.x - o.x, q.z - o.z); if (d < 500 && (!best || n > best.n)) best = { n, x: q.x, z: q.z }; });
          if (!best) return null; const r = ctx.world.road, near = { s: ${R} - 40 }; let bs = null, bd = 1e9; for (let s = ${R} - 300; s < ${R} + 400; s += 5) { const p = r.point(s, 0, {}); const d = Math.hypot(p.x - best.x, p.z - best.z); if (d < bd) { bd = d; bs = s; } }
          const side = r.point(bs, 1, {}), base = r.point(bs, 0, {}); const sd = Math.sign((best.x - base.x) * (side.x - base.x) + (best.z - base.z) * (side.z - base.z)) || 1;
          const c = r.point(bs - 18, sd * 9, {}); return { a: { x: best.x, z: best.z }, c: { x: c.x, z: c.z } }; })()`);
        if (b) { await look2(b.c.x, b.c.z, b.a.x, b.a.z); await t.frames(40); await g(hush); await shot("restarea-noon"); }
        else console.log("   (no rest-area building found)");
      }
      const gs = await g(`(() => { const a = ctx.places.at("gas") || []; return a.length ? a.reduce((x, y) => Math.abs(y - ctx.car.s) < Math.abs(x - ctx.car.s) ? y : x) : null; })()`);
      if (gs != null) {
        const p0 = await g(`(() => { const r = ctx.world.road, p = r.point(${gs} - 30, 2.0, {}); return { x: p.x, z: p.z }; })()`);
        await look2(p0.x, p0.z, p0.x, p0.z + 1);
        for (let k = 0; k < 20 && !(await g(`ctx.places.live("gas").length > 0`)); k++) await t.frames(30);
        const sp = await g(`ctx.places.live("gas")[0] || null`);
        if (sp) { const q = await g(`(() => { const r = ctx.world.road, side = 1, p = r.point(${sp.s} - 26, 3.0, {}); return { x: p.x, z: p.z }; })()`);
          await look2(q.x, q.z, sp.x, sp.z); await t.frames(40); await g(hush); await shot("gas-noon"); }
        else console.log("   (Gas 'n' Go not built)");
      }
    };
    if (process.env.FACADE_ONLY === "hwy") { await highway(); return; }

    // ── views: on foot at a spot facing a yaw (world), or in the car on a street ──
    const footAt = (x, z, yaw) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos);
      F.lulu.obj.rotation.y = ${yaw}; F.camYaw = ${yaw}; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = ${yaw}; ctx.cam.snap && ctx.cam.snap(); } return true; })()`);
    const streetPt = (name, along, d) => g(`(() => { const o = ctx.town.debug.PL.ORIGIN, R = ctx.town.debug.PL.ROT || 0, p = ctx.town.debug.pt ? ctx.town.debug.pt(${JSON.stringify(name)}, ${along}, ${d}) : null;
      if (!p) return null; const c = Math.cos(R), s = Math.sin(R); return { x: o.x + p.x * c + p.z * s, z: o.z - p.x * s + p.z * c }; })()`);
    const hours = SHOTS ? ["noon", "golden", "night"] : ["noon"];
    const views = [];
    const at0 = await g(`(() => { const F = ctx.foot.debug.F; return { x: F.pos.x, z: F.pos.z, yaw: F.camYaw || 0 }; })()`);
    const look = async (name, a, d, a2, d2) => { const p = await streetPt(name, a, d), q = await streetPt(name, a2, d2); return p && q ? { x: p.x, z: p.z, yaw: Math.atan2(q.x - p.x, q.z - p.z) } : null; };

    // 1. Lulu's home street (the PLAY start), then looking down E 34th St at the neighbours
    views.push({ where: "home", foot: at0, hours });
    // 1b. her open garage (the get-in camera looks straight into it): on the driveway, facing the house
    const gar = await t.L(`import("./js/features/world/home.js").then(m => { const H = m.home, p = H.park, h = H.house; if (!p || !h) return null;
      const dx = h.position.x - p.x, dz = h.position.z - p.z, L = Math.hypot(dx, dz) || 1; const x = p.x - dx / L * 4.5, z = p.z - dz / L * 4.5;
      return { x, z, yaw: Math.atan2(p.x - x, p.z - z) }; })`);
    if (gar) views.push({ where: "garage", foot: gar, hours: SHOTS ? ["noon", "night"] : ["noon"] });
    views.push({ where: "homestreet", foot: await look("E 34th St", 150, -9.5, 190, -13), hours });
    // 2. Avenue M's shops, on foot (the sidewalk, looking along the fronts) + 3. Avenue J from the car
    views.push({ where: "avem-foot", foot: await look("Avenue M", 60, 9.5, 90, 12), hours });
    views.push({ where: "avej-car", car: await look("Avenue J", 20, 2.2, 60, 2.2), hours: SHOTS ? ["noon", "night"] : ["noon"] });
    // 4. a long street from the car (far houses down E 8th St: shimmer?)
    views.push({ where: "longstreet-car", car: await look("E 8th St", -150, 2.2, 0, 2.2), hours: ["noon"] });

    if (process.env.FACADE_ONLY === "garage") views.splice(0, views.length, ...views.filter(v => v.where === "garage"));
    const out = {};
    const runViews = async list => { for (const v of list) {
      if (!v.foot && !v.car) { console.log("   (no view " + v.where + ")"); continue; }
      if (v.foot) {
        if (!await g(`ctx.foot.active`)) { await g(`(ctx.foot.start("parked", { noIntro: true }), true)`); await t.until(`__lulu3d.state === "footRun"`, "back on foot", 8000); }
      } else {
        if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.debug.getIn() || ctx.foot.end("test"), true)`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 15000); }
      }
      const put = () => v.foot ? footAt(v.foot.x, v.foot.z, v.foot.yaw) : g(`(ctx.car.place(${v.car.x}, ${v.car.z}, ${v.car.yaw}), ctx.car.vx = ctx.car.vz = 0, ctx.car.speed = 0, ctx.cam && ctx.cam.snap && ctx.cam.snap(), true)`);
      await put(); await t.frames(30); await g(hush);
      for (const h of v.hours) {
        await g(`(ctx.atmos.debug.time("${h}"), true)`);
        await put();
        await t.frames(25);
        if (h === "noon") { out[v.where] = await info(); }
        await shot(`${v.where}${TIER === "low" ? "-low" : ""}-${h}`);
      }
    } };
    await runViews(views);

    if (process.env.FACADE_ONLY === "garage") return;
    // 5. Lakewood: a residential street on foot
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.debug.getIn() || ctx.foot.end("test"), true)`); await t.until(`__lulu3d.state === "playing"`, "in the car", 15000); }
    await g(`(ctx.town.leave("quiet"), true)`); await t.frames(3);
    await g(`(ctx.town.load("lakewood"), true)`);
    if (await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models", 120000)) {
      await g(`(L3.state !== "playing" ? L3.setState("playing") : 0, ctx.town.enter({ town: "lakewood", speed: 0 }))`);
      if (await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "into Lakewood", 10000)) {
        await t.frames(60);
        await runViews([{ where: "lakewood-foot", foot: await look("Madison Ave", 40, 8.5, 75, 12), hours: SHOTS ? ["noon", "golden"] : ["noon"] },
          { where: "lakewood-car", car: await look("Main St", 10, 2.2, 50, 2.2), hours: ["noon"] }]);
      }
    }
    console.log("   FACADES draws/tris " + TIER + " " + JSON.stringify(out));
    await highway();
  },
};
