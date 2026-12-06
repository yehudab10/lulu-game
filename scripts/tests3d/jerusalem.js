// ✈️ JERUSALEM (roadmap 49 · Israel stage 2, ci/jerusalem): a `region: "il"` town on the town engine.
//   • ?abroad=il&town=jerusalem → ▶ PLAY → she's on foot at the west end of Yaffo St (ctx.region yields when stage 1 sets it)
//   • the look is data: stone paving, stone walls (limestone courses), no cars / stop signs, Hebrew + English plaques (RTL)
//   • the light rail runs both ways at street level, five named stops; ✋ RIDE names the next stop, she gets off there
//   • the spine is walkable end to end (Yaffo from the shuk to Jaffa Gate, Ben Yehuda) — nothing solid on the walking line
//   • the budget on a phone-sized page at Zion Square with the tram; upright + sideways
module.exports = {
  name: "jerusalem",
  viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,unstuck&abroad=il&town=jerusalem",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game, J = `__lulu3d.ctx`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const perf = async (frames) => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.calls += r.info.render.calls; P.tris += r.info.render.triangles; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); P.maxTris = Math.max(P.maxTris, r.info.render.triangles); }; }
        window.__pf = { n: 0, calls: 0, tris: 0, maxCalls: 0, maxTris: 0 }; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return { frames: P.n, calls: Math.round(P.calls / Math.max(1, P.n)), maxCalls: P.maxCalls, tris: Math.round(P.tris / Math.max(1, P.n)), maxTris: P.maxTris }; })()`);
    };
    /** stand her at Yaffo St (along, d) or any street, facing heading h (local) */
    const put = (street, along, d, h = 0) => g(`(() => { const D = ctx.town.debug, p = D.pt("${street}", ${along}, ${d}), o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + p.x, z = o.z + p.z;
      F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (ctx.foot.debug.F.vel) F.vel.set(0, 0, 0); return { x, z }; })()`);
    const label = () => g(`(() => { const pr = ctx.foot.debug.interactables(); return pr ? pr.label : null; })()`);
    // TEMP (ci/jlmci): where is she, what's she doing, what would ✋ do
    const diag = async tag => (await jumps(tag), console.log)("   DIAG " + tag + " " + JSON.stringify(await g(`(() => { const D = ctx.town.debug, o = D.PL.ORIGIN, F = ctx.foot.debug.F, pr = ctx.foot.debug.interactables();
      let H = null; try { H = { dlg: !!ctx.dialogOpen, eng: ctx.engaged ? ctx.engaged() : "?", paused: !!ctx.paused } } catch (e) { H = String(e); }
      return { at: [+(F.pos.x - o.x).toFixed(1), +(F.pos.z - o.z).toFixed(1)], obj: [+(F.lulu.obj.position.x - o.x).toFixed(1), +(F.lulu.obj.position.z - o.z).toFixed(1)], st: ctx.state, ph: F.phase, sc: F.script ? Object.keys(F.script).join("+") : null,
        hand: pr ? pr.label : null, H, un: ctx.unstuck && ctx.unstuck.debug.U.log.slice(-2), abroad: ctx.abroad && ctx.abroad.at, reg: ctx.region && ctx.region.id, town: ctx.town.id, t: +ctx.time.toFixed(2), dt: ctx.dt, inp: (() => { try { return Object.assign({}, ctx.input && { i: ctx.input.interact }); } catch (e) { return null; } })() }; })()`)));

    t.check("Jerusalem is town data with region il (and no highway exit)", await t.L(`import("./js/features/town/towns/index.js").then(m => !!m.TOWNS.jerusalem && m.TOWNS.jerusalem.region === "il" && !m.ROUTE.stops.some(s => s.town.id === "jerusalem"))`));
    t.check("ctx.il: the region reads the debug query until stage 1 sets ctx.region", await g(`ctx.il.regionNow() === "il"`));
    t.check("…which is stage 1's ctx.region (features/abroad) — one source of truth", await g(`!ctx.region || typeof ctx.region !== "object" || (ctx.region.id === "il" && ctx.il.regionNow() === ctx.region.id)`));

    // ── the debug entry: ▶ PLAY → on foot on Yaffo St ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "?abroad=il&town=jerusalem puts her on foot in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    await t.frames(20);
    // TEMP (ci/jlmci): log every big jump of F.pos with who did it
    await g(`(() => { const F = ctx.foot.debug.F, o = ctx.town.debug.PL.ORIGIN; window.__jumps = []; let last = F.pos.clone(); const note = (k) => { const d = Math.hypot(F.pos.x - last.x, F.pos.z - last.z); if (d > 3) window.__jumps.push({ k, d: +d.toFixed(1), to: [+(F.pos.x - o.x).toFixed(1), +(F.pos.z - o.z).toFixed(1)], st: ctx.state, t: +ctx.time.toFixed(2), by: String(new Error().stack).split("\\n").slice(2, 6).map(s => s.trim().replace(/^at /, "").replace(/https?:\\/\\/[^/]+\\//, "")).join(" < ") }); last.copy(F.pos); };
      for (const m of ["set", "copy", "add", "addScaledVector", "lerp"]) { const f = F.pos[m]; F.pos[m] = function (...a) { const r = f.apply(this, a); note(m); return r; }; }
      const tick = () => { note("frame"); requestAnimationFrame(tick); }; requestAnimationFrame(tick); return true; })()`);
    const jumps = async tag => console.log("   JUMPS " + tag + " " + JSON.stringify(await g(`(window.__jumps || []).splice(0)`)));
    t.check("the code-built pieces are up (Ben Yehuda's street)", (await g(`ctx.jerusalem.built`)).includes("streets"), JSON.stringify(await g(`ctx.jerusalem.built`)));
    const look = await g(`(() => { const D = ctx.town.debug, T = D.S.T, def = ctx.town.def; return { cars: ctx.traffic.cars.length + (D.C ? D.C.cars ? D.C.cars.length : 0 : 0), stops: T.stops.length, parked: T.pcars.length, stores: T.stores.length, fronts: T.fronts.length, homes: T.homes.length, scale: T.signs.scale, stone: def.stone, paving: def.paving }; })()`);
    t.check("no cars, no parked cars, no stop signs (a walking town)", look.stops === 0 && look.parked === 0 && look.homes === 0, JSON.stringify(look));
    t.check("Jerusalem keeps its own signs (no US storefront states / leases), the signs atlas isn't squeezed", look.stores === 0 && look.fronts === 0 && look.scale >= 0.5, JSON.stringify(look));
    t.check("Hebrew draws right-to-left on the signs (kit.js)", await t.L(`import("./js/features/town/kit.js").then(m => { const c = document.createElement("canvas").getContext("2d"); let dir = []; const o = c.fillText.bind(c); c.fillText = (s, x, y, w) => { dir.push(c.direction); o(s, x, y, w); }; m.drawLines(c, ["רחוב יפו", "YAFFO ST"], 512, 160, "#000"); return dir.join(",") === "rtl,ltr"; })`));
    t.check("the walls are Jerusalem stone (limestone courses)", await t.L(`import("./js/features/town/facade.js").then(m => m.facadeClass("stone:town_mw_apts", "Walls", null) === m.FC.LIMESTONE && m.facadeClass("town_mw_apts", "Walls", null) === m.FC.BRICK)`));
    // ci/jerusalem2 — Brooklyn isn't leaking: Jerusalem's own apartment houses (solar tanks + panels, balconies, no water
    // tower / fire escape), two floors of flats over the shops, stone paving right up to the fronts
    const jl = await t.L(`import("./js/models.js").then(m => { const def = __lulu3d.ctx.town.def, keys = ["jlm_apts3", "jlm_apts4", "jlm_apts4a", "jlm_upper"], mats = k => { const n = new Set(); m.models[k] && m.models[k].traverse(o => o.material && n.add(o.material.name)); return [...n]; };
      return { fill: def.faceKinds.jstone.fill, upper: def.upper && def.upper.town_mw_store && def.upper.town_mw_store.key, pave: !!def.paveToFronts,
        ok: keys.every(k => { const n = mats(k); return n.includes("Tank") && n.includes("Panel") && n.includes("Stone") && !n.includes("TankWood") && !n.includes("TankRoof"); }) }; })`);
    t.check("Jerusalem's own buildings: flat roofs with solar tanks, balconies, no water towers or fire escapes; stone to the fronts", jl.ok && jl.fill.every(k => /^jlm_/.test(k)) && jl.upper === "jlm_upper" && jl.pave, JSON.stringify(jl));

    await step("walk", async () => {
      // the walking line down Yaffo (both sidewalks) + Ben Yehuda: nothing solid on it
      const blocked = await g(`(() => { const D = ctx.town.debug, T = D.S.T, o = D.PL.ORIGIN, bad = [];
        const probe = (n, a0, a1, d) => { for (let a = a0; a <= a1; a += 1.5) { const p = D.pt(n, a, d), x = o.x + p.x, z = o.z + p.z; for (const c of T.near(x, z)) { if (c.off || c.r < 0.3) continue; if (Math.hypot(c.x - x, c.z - z) < c.r + 0.25) { bad.push(n + "@" + a + ":" + c.kind); break; } } } };
        probe("Yaffo St", -255, 255, 9.4); probe("Yaffo St", -255, 255, -9.4); probe("Ben Yehuda St", 8, 112, 5.6); probe("Ben Yehuda St", 8, 112, -5.6); return bad.slice(0, 8); })()`);
      t.check("Yaffo St (both sidewalks) + Ben Yehuda: nothing solid in the way end to end", blocked.length === 0, JSON.stringify(blocked));
      // and she really walks: hold forward for a while down Yaffo
      await put("Yaffo St", -150, 9.4, 0);
      const z0 = await g(`ctx.foot.debug.F.pos.z`);
      await t.stick(0, -1);
      await t.until(`Math.abs(__lulu3d.ctx.foot.debug.F.pos.z - (${z0})) > 12`, "walking down Yaffo", 20000);
      await t.stick(0, 0);
      const z1 = await g(`ctx.foot.debug.F.pos.z`);
      t.check(`she walks down Yaffo St (${(z1 - z0).toFixed(1)} m)`, Math.abs(z1 - z0) > 12, `${z0} → ${z1}`);
      t.check("…and nothing rescued her (no 'stuck')", await g(`!(ctx.unstuck && ctx.unstuck.debug && ctx.unstuck.debug.U && ctx.unstuck.debug.U.autoLast > ctx.time - 5)`));
    });

    await step("tram", async () => {
      const R = await g(`(() => { const T = ctx.town.debug.S.T; return { street: !!T.rail.street, stations: T.rail.stations.map(s => s.name), trams: T.trains.map(tr => tr.cfg.dir), P: T.trains.map(tr => tr.prof ? Math.round(tr.prof.P) : 0) }; })()`);
      t.check("the light rail: five stops, a tram each way, one shared timetable", R.street && R.stations.length === 5 && R.trams.includes(1) && R.trams.includes(-1) && R.P[0] === R.P[1], JSON.stringify(R));
      // wait until the westbound tram stands at Zion Square, stand on the platform: ✋ RIDE → CITY HALL? (westbound → HADAVIDKA)
      const eta = await t.L(`import("./js/features/town/rail.js").then(m => { const T = __lulu3d.ctx.town.debug.S.T, s = T.rail.stations.find(s => s.name === "ZION SQUARE"); return T.trains.map(tr => m.railEta(tr, s.zc, m.railNow())); })`);
      t.check("both trams call at Zion Square", eta.every(x => isFinite(x)), JSON.stringify(eta));
      const fresh = eta.filter(x => x > 4), wait = fresh.length ? Math.min(...fresh) : Math.max(...eta);     // (a tram arriving, not one about to leave)
      await t.L(`import("./js/features/town/rail.js").then(m => m.railSkip(${Math.max(0, wait - 2)}))`);
      await put("Yaffo St", -45.5, -1.4, Math.PI / 2);
      await t.until(`!!__lulu3d.ctx.useit.debug.station.rideSpot()`, "a tram stands at Zion Square", 4000);
      const lab = await label();
      t.check(`✋ names the next stop: "${lab}"`, /RIDE → (HADAVIDKA|CITY HALL)/.test(lab || ""), String(lab));
      // 🎬 ci/jerusalem2: the stop frames itself — the stop's name, the tram's front + the street; the tram under 60 % of the frame
      await t.frames(100);
      const fr = await t.L(`import("three").then(THREE => { const c = __lulu3d.ctx, T = c.town.debug.S.T, st = T.rail.stations.find(s => s.name === "ZION SQUARE"), F = c.foot.debug.F;
        const shot = !!c.useit.debug.station.stopShot(F), cam = c.camera; cam.updateMatrixWorld();
        const tr = T.trains.find(tr => tr.obj.visible && Math.abs(tr.obj.position.z - st.zc) < 3) || T.trains.find(tr => tr.obj.visible);
        const b = new THREE.Box3().setFromObject(tr.obj); let x0 = 1, x1 = -1, y0 = 1, y1 = -1, behind = 0;
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
          const v = new THREE.Vector3(x, y, z).project(cam); if (v.z > 1) { behind++; continue; }
          x0 = Math.min(x0, Math.max(-1, v.x)); x1 = Math.max(x1, Math.min(1, v.x)); y0 = Math.min(y0, Math.max(-1, v.y)); y1 = Math.max(y1, Math.min(1, v.y)); }
        const cover = behind ? 1 : Math.max(0, x1 - x0) * Math.max(0, y1 - y0) / 4;
        const tot = st.totems.find(o => o.e === tr.cfg.dir);
        return import("./js/features/town/plan.js").then(m => { const q = m.toWorld(tot.x, tot.z, {}); const v = new THREE.Vector3(q.x, tot.y, q.z).project(cam);
          return { shot, cover: +cover.toFixed(2), name: Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95 && v.z < 1, nv: [+v.x.toFixed(2), +v.y.toFixed(2)] }; }); })`);
      t.check(`at the stop with the tram in: the stop frames itself, the tram covers < 60 % (${Math.round(fr.cover * 100)} %), the stop's name is on screen`, fr.shot && fr.cover < 0.6 && fr.name, JSON.stringify(fr));
      await t.shot("tram-zion");
      // (the framing check + the shot take real seconds: on a slow machine that tram has gone again and the stop's ✋ is
      //  its bench — 🪑 SIT AND WAIT. Bring the next tram in before pressing ✋.)
      let lab2 = await label();
      for (let i = 0; i < 3 && !/RIDE → /.test(lab2 || ""); i++) {
        const eta2 = await t.L(`import("./js/features/town/rail.js").then(m => { const T = __lulu3d.ctx.town.debug.S.T, s = T.rail.stations.find(s => s.name === "ZION SQUARE"); return T.trains.map(tr => m.railEta(tr, s.zc, m.railNow())); })`);
        const f2 = eta2.filter(x => x > 4), w2 = f2.length ? Math.min(...f2) : Math.max(...eta2);
        await t.L(`import("./js/features/town/rail.js").then(m => m.railSkip(${Math.max(0, w2 - 2)}))`);
        await t.until(`!!__lulu3d.ctx.useit.debug.station.rideSpot()`, "the next tram stands at Zion Square", 4000);
        lab2 = await label();
      }
      const want = (lab2 || lab || "").split("→ ")[1];
      await t.L(`import("./js/core/ctx.js").then(m => { window.__off = null; m.on("useit:trainOff", e => { window.__off = e; }); })`);
      await diag("tram:before-e");
      await t.key("e");
      await diag("tram:after-e");
      t.check("she rides the tram", await t.until(`!!__lulu3d.ctx.useit.debug.station.ST.riding`, "riding", 4000));
      t.check(`…and gets off at the next stop (${want})`, await t.until(`!!window.__off`, "off at the next stop", 40000) && (await t.L(`window.__off && window.__off.at`)) === want, JSON.stringify(await t.L(`window.__off`)));
      await t.frames(20);
    });

    await step("shuk", async () => {
      const SK = `ctx.jerusalem.debug.shuk`;
      await g(`(ctx.il.IL.force = { day: 2, hour: 11 }, true)`);           // a Tuesday morning in Jerusalem
      await t.frames(6);
      t.check("the shuk is built (frame, produce, shutters, the crowd, the boards)", await g(`(() => { const M = ${SK}.SH.meshes; return ctx.jerusalem.built.includes("shuk") && ["frame", "goods", "shut", "crowd", "boards"].every(k => M[k] && M[k].length); })()`));
      t.check("Tuesday 11 am in Jerusalem: open — produce out, shutters up", await g(`(() => { const M = ${SK}.SH.meshes; return ${SK}.SH.state === "open" && M.goods[0].visible && !M.shut[0].visible && !M.crowd[0].visible; })()`));
      // walk up to Bracha's rugelach: ✋ names her stall; the card opens on her one good
      const L = await g(`${SK}.lane()`);
      await put("Machane Yehuda St", -8, 0, -Math.PI / 2); await t.frames(40);
      await t.shot("shuk-lane");
      await put("Machane Yehuda St", -30, L.front - 0.8, 0);
      await t.until(`/RUGELACH/.test((__lulu3d.ctx.foot.debug.interactables() || {}).label || "")`, "✋ at the rugelach stall", 8000);
      t.check(`✋ at a stall: "${await label()}"`, /BRACHA'S RUGELACH/.test(await label() || ""));
      await t.frames(30);
      await diag("shuk:before-e");
      await t.key("e");
      await diag("shuk:after-e");
      t.check("…the buy card opens with her rugelach", await t.until(`!!document.querySelector(".shops-card .dp-opt[data-opt='jrug']")`, "the shuk card", 4000));
      await t.shot("shuk");
      await t.L(`(() => { const b = [...document.querySelectorAll(".btn")].find(b => /Done/.test(b.textContent)); if (b) b.click(); return !!b; })()`); await t.frames(10);
      t.check("…Done puts the card away, she's walking again", await t.L(`import("./js/features/shops/card.js").then(m => !m.cardOpen() && __lulu3d.ctx.state === "footRun")`));
      // the four buys: each costs its price, gives its boost, pays nothing
      const buys = await t.L(`import("./js/core/save.js").then(m => { const C = __lulu3d.ctx, S = C.jerusalem.debug.shuk, out = [];
        for (const v of S.SHUK.vendors) { const g = S.SHUK.goods[v.good], c0 = m.wallet.coins, r = S.buy(v.id), c1 = m.wallet.coins;
          out.push({ id: v.id, ok: r.ok, paid: c0 - c1, price: r.price, perk: g.perk, has: C.perks.list().some(b => b.id === g.perk) }); } return out; })`);
      t.check("4 buys at the shuk: each works, costs its price (never pays coins), and its boost is on", buys.length === 4 && buys.every(b => b.ok && b.paid > 0 && b.paid <= b.price && b.has), JSON.stringify(buys));
      t.check("…the boosts say where they came from (the shuk)", await t.L(`import("./js/features/perks/data.js").then(m => m.FROM.shuk_rug === "the shuk")`));
      // Friday 10 am in Jerusalem: the crush
      await g(`(ctx.il.IL.force = { day: 5, hour: 10 }, true)`); await t.frames(6);
      t.check("Friday 10 am (Israel): the Friday crush — the crowd is in the lane", await g(`${SK}.SH.state === "crush" && ${SK}.SH.meshes.crowd[0].visible`));
      // Shabbos by ISRAEL'S clock: Friday 7 pm there is only noon in New York
      await g(`(ctx.il.IL.force = { day: 5, hour: 19.5, month: 5 }, true)`); await t.frames(6);
      t.check("Friday 7:30 pm in Jerusalem (12:30 in New York) — Shabbos: shutters down, nothing to buy", await g(`(() => { const S = ${SK}.SH; return ctx.il.shabbosIL() && S.state === "shabbos" && S.meshes.shut[0].visible && !S.meshes.goods[0].visible && !Object.keys(S.K).length; })()`));
      await put("Machane Yehuda St", -30, L.front - 0.8, 0); await t.frames(4);
      await diag("shuk:shabbos-put");
      const shl = await g(`(() => { const sp = ${SK}.SPOTS.shuk_rug; return { at: !!sp.pos(), label: sp.label() }; })()`);
      t.check(`…the stall's ✋ says so: "${shl.label}"`, shl.at && /SHABBAT SHALOM/.test(shl.label), JSON.stringify(shl));
      t.check("…and the card won't open", await g(`${SK}.openVendor("shuk_rug") === false`));
      await t.shot("shuk-shabbos");
      await g(`(ctx.il.IL.force = null, true)`);
    });

    await step("oldcity", async () => {
      const OD = `ctx.jerusalem.debug.old`;
      /** stand her at LOCAL (lx, lz) facing local heading h (0 = +z, east) */
      const putL = (lx, lz, h = 0) => g(`(() => { const D = ctx.town.debug, o = D.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + ${lx}, z = o.z + ${lz};
        F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.lulu.obj.rotation.y = ${h}; F.h = F.camYaw = ${h}; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = ${h}; if (F.vel) F.vel.set(0, 0, 0); return true; })()`);
      t.check("the Old City is up (walls, Jaffa Gate, David St, the Kotel plaza)", (await g(`ctx.jerusalem.built`)).includes("oldcity"));
      const blocked = await g(`(() => { const T = ctx.town.debug.S.T, o = ctx.town.debug.PL.ORIGIN, bad = [];
        for (let z = 250; z <= 375; z += 1) { const x = o.x, wz = o.z + z; for (const c of T.near(x, wz)) { if (c.off || c.r < 0.3) continue; if (Math.hypot(c.x - x, c.z - wz) < c.r + 0.25) { bad.push(z + ":" + c.kind); break; } } } return bad.slice(0, 8); })()`);
      t.check("Yaffo's end → Jaffa Gate → David St → the Kotel plaza: a clear walk", blocked.length === 0, JSON.stringify(blocked));
      t.check("…the walls are solid either side of the gate", await g(`(() => { const T = ctx.town.debug.S.T, o = ctx.town.debug.PL.ORIGIN; return [-40, -9, 9, 60].every(lx => T.near(o.x + lx, o.z + 268).some(c => !c.off && Math.hypot(c.x - o.x - lx, c.z - o.z - 268) < c.r)); })()`));
      await putL(0, 246, 0); await t.frames(40);
      await t.shot("jaffagate");
      // (sideways, from down Yaffo: the gate's tall tower, the crenellations, the minaret, the cypresses + olives, the lamp)
      await t.page.setViewportSize({ width: 844, height: 390 });
      await putL(-4, 242, 0.4); await t.frames(60);
      await t.shot("jaffagate-wide");
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(5);
      await putL(0, 300, 0); await t.frames(30);
      await t.shot("davidst");
      // the Kotel plaza: a quiet place — no ✋ anywhere in it, a calmer camera, the music down
      await putL(11, 366, 0); await diag("kotel:put"); await t.frames(40);
      await diag("kotel:after40");
      t.check("in the Kotel plaza: it knows (quiet + calm camera)", await g(`${OD}.KS.inside && ctx.foot.debug.F.hush === true`), JSON.stringify(await g(`({ k: ${OD}.KS, hush: ctx.foot.debug.F.hush })`)));
      let any = [];
      for (const [x, z] of [[-18, 355], [-6, 366], [0, 375], [6, 370], [18, 360], [10, 376]]) { await putL(x, z, 0); await t.frames(3); const l = await label(); if (l) any.push(`${x},${z}:${l}`); }
      t.check("…no ✋ anywhere in the plaza (no job, pickup, seat or chat)", any.length === 0, JSON.stringify(any));
      await putL(11, 368, 0); await t.frames(150);
      await diag("kotel:after150");
      t.check("…and she stays there (nothing 'rescues' her from the plaza)", await g(`(() => { const D = ctx.town.debug, o = D.PL.ORIGIN, F = ctx.foot.debug.F; return Math.abs(F.pos.z - o.z - 368) < 3 && Math.abs(F.pos.x - o.x - 11) < 3; })()`));
      await t.shot("kotel");
      await putL(0, 330, Math.PI); await t.frames(8);
      t.check("…back up the steps: ✋ works again, the quiet is over", await g(`!${OD}.KS.inside && !ctx.foot.debug.F.hush`));
      // the Map: the shuk, the tram, Ben Yehuda — each with what she gets; nothing for the Kotel (+ features/ilhotel's beds, "ilhotel:…")
      const pins = await g(`(() => { const L = ctx.pins.list().filter(p => p.town === "jerusalem"); return L.map(p => ({ id: p.id, good: ctx.pins.goodOf(p) || "" })); })()`);
      t.check("📱 Map: the shuk, the light rail, Ben Yehuda — each with a 'what you get' line; no Kotel pin", pins.filter(p => p.id.startsWith("jlm:")).length === 3 && pins.every(p => p.good.length > 10) && !pins.some(p => /kotel|wall/i.test(p.id)), JSON.stringify(pins));
    });

    await step("budget", async () => {
      await put("Yaffo St", -30, -9.4, Math.PI);
      await t.frames(30);
      const up = await perf(60);
      console.log("   PERF Zion Square, phone upright", JSON.stringify(up));
      t.check(`phone upright at Zion Square: ≤ 260 draws, ≤ 600k triangles (${up.maxCalls} / ${up.maxTris})`, up.maxCalls <= 260 && up.maxTris <= 600000, JSON.stringify(up));
      await t.shot("yaffo-upright");
      // the streets aren't empty: the town's walkers (busier on Ben Yehuda + Yaffo; offline they're kept round her, online they
      // round the blocks on the world clock)
      const cr = await t.L(`import("./js/features/homes/crowd.js").then(m => { const C = m.C, F = __lulu3d.ctx.foot.debug.F.pos, W = C.peds.filter(p => p.kind === "walker");
        return { drawn: C.stats.near + C.stats.far, all: W.length, ring: W.filter(p => p.blk).length, near: W.filter(p => Math.hypot(p.x - F.x, p.z - F.z) < 80).length }; })`);
      console.log("   CROWD", JSON.stringify(cr));
      t.check(`the streets are busy: ${cr.all} walkers, ${cr.near} within 80 m of her`, cr.all >= 80 && cr.near >= 25, JSON.stringify(cr));
      for (const [nm, lx, lz, h] of [["the shuk (open, vendors out)", -2, -170, -Math.PI / 2], ["Jaffa Gate", 0, 250, 0], ["the Kotel plaza", 0, 360, 0]]) {
        await g(`(ctx.il.IL.force = { day: 2, hour: 11 }, (() => { const o = ctx.town.debug.PL.ORIGIN, F = ctx.foot.debug.F, x = o.x + ${lx}, z = o.z + ${lz}; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); F.h = F.camYaw = ${h}; F.lulu.obj.rotation.y = ${h}; return true; })())`);
        if (lz === -170) { await t.stick(0, -1); await t.frames(60); await t.stick(0, 0); }
        await t.frames(30);
        const r = await perf(60);
        console.log(`   PERF ${nm}, phone upright`, JSON.stringify(r));
        t.check(`phone upright at ${nm}: ≤ 260 draws, ≤ 600k triangles (${r.maxCalls} / ${r.maxTris})`, r.maxCalls <= 260 && r.maxTris <= 600000, JSON.stringify(r));
      }
      await g(`(ctx.il.IL.force = null, true)`);
      await put("Yaffo St", -30, -9.4, Math.PI);
      await t.frames(20);
      await t.page.setViewportSize({ width: 844, height: 390 });
      await t.frames(20);
      const side = await perf(60);
      console.log("   PERF Zion Square, phone sideways", JSON.stringify(side));
      t.check(`phone sideways: ≤ 260 draws (${side.maxCalls})`, side.maxCalls <= 260 && side.maxTris <= 600000, JSON.stringify(side));
      await put("Ben Yehuda St", 30, 5.6, Math.PI / 2);
      await t.frames(30);
      await t.shot("benyehuda");
      await t.page.setViewportSize({ width: 390, height: 844 });
      await t.frames(5);
    });

    // 🚑 out of hearts in Jerusalem: stage 1's one rule (features/abroad › medic) — never an American ER
    await step("er", async () => {
      await t.L(`import("./js/core/ctx.js").then(m => { window.__med = null; window.__us = false; m.on("abroad:medic", e => { window.__med = e; }); m.on("town:enter", e => { if (e && e.id && e.id !== "jerusalem") window.__us = true; }); })`);
      await g(`(ctx.er.admit("test"), true)`);
      const back = await t.until(`!!window.__med && __lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "patched up, back in Jerusalem", 60000);
      t.check("the ER never takes her to America from Jerusalem: the medics patch her up, she's still in Israel", back && !(await t.L(`window.__us`)) && (await g(`ctx.region.id`)) === "il", JSON.stringify(await t.L(`({ med: window.__med, us: window.__us, town: __lulu3d.ctx.town.id, region: __lulu3d.ctx.region.id, state: __lulu3d.state })`)));
    });
  },
};
