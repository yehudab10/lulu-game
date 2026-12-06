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

    t.check("Jerusalem is town data with region il (and no highway exit)", await t.L(`import("./js/features/town/towns/index.js").then(m => !!m.TOWNS.jerusalem && m.TOWNS.jerusalem.region === "il" && !m.ROUTE.stops.some(s => s.town.id === "jerusalem"))`));
    t.check("ctx.il: the region reads the debug query until stage 1 sets ctx.region", await g(`ctx.il.regionNow() === "il"`));
    t.check("…and yields to ctx.region once it exists", await g(`(() => { ctx.region = "us"; const a = ctx.il.regionNow(); delete ctx.region; return a === "us" && ctx.il.regionNow() === "il"; })()`));

    // ── the debug entry: ▶ PLAY → on foot on Yaffo St ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "jerusalem" && __lulu3d.state === "footRun"`, "?abroad=il&town=jerusalem puts her on foot in Jerusalem", 120000)) return;
    await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
    await t.frames(20);
    t.check("the code-built pieces are up (Ben Yehuda's street)", (await g(`ctx.jerusalem.built`)).includes("streets"), JSON.stringify(await g(`ctx.jerusalem.built`)));
    const look = await g(`(() => { const D = ctx.town.debug, T = D.S.T, def = ctx.town.def; return { cars: ctx.traffic.cars.length + (D.C ? D.C.cars ? D.C.cars.length : 0 : 0), stops: T.stops.length, parked: T.pcars.length, stores: T.stores.length, fronts: T.fronts.length, homes: T.homes.length, scale: T.signs.scale, stone: def.stone, paving: def.paving }; })()`);
    t.check("no cars, no parked cars, no stop signs (a walking town)", look.stops === 0 && look.parked === 0 && look.homes === 0, JSON.stringify(look));
    t.check("Jerusalem keeps its own signs (no US storefront states / leases), the signs atlas isn't squeezed", look.stores === 0 && look.fronts === 0 && look.scale >= 0.5, JSON.stringify(look));
    t.check("Hebrew draws right-to-left on the signs (kit.js)", await t.L(`import("./js/features/town/kit.js").then(m => { const c = document.createElement("canvas").getContext("2d"); let dir = []; const o = c.fillText.bind(c); c.fillText = (s, x, y, w) => { dir.push(c.direction); o(s, x, y, w); }; m.drawLines(c, ["רחוב יפו", "YAFFO ST"], 512, 160, "#000"); return dir.join(",") === "rtl,ltr"; })`));
    t.check("the walls are Jerusalem stone (limestone courses)", await t.L(`import("./js/features/town/facade.js").then(m => m.facadeClass("stone:town_mw_apts", "Walls", null) === m.FC.LIMESTONE && m.facadeClass("town_mw_apts", "Walls", null) === m.FC.BRICK)`));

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
      const wait = Math.min(...eta);
      await t.L(`import("./js/features/town/rail.js").then(m => m.railSkip(${Math.max(0, wait - 2)}))`);
      await put("Yaffo St", -45.5, -1.4, Math.PI / 2);
      await t.until(`!!__lulu3d.ctx.useit.debug.station.rideSpot()`, "a tram stands at Zion Square", 4000);
      const lab = await label();
      t.check(`✋ names the next stop: "${lab}"`, /RIDE → (HADAVIDKA|CITY HALL)/.test(lab || ""), String(lab));
      await t.shot("tram-zion");
      const want = (lab || "").split("→ ")[1];
      await t.L(`import("./js/core/ctx.js").then(m => { window.__off = null; m.on("useit:trainOff", e => { window.__off = e; }); })`);
      await t.key("e");
      t.check("she rides the tram", await t.until(`!!__lulu3d.ctx.useit.debug.station.ST.riding`, "riding", 4000));
      t.check(`…and gets off at the next stop (${want})`, await t.until(`!!window.__off`, "off at the next stop", 40000) && (await t.L(`window.__off && window.__off.at`)) === want, JSON.stringify(await t.L(`window.__off`)));
      await t.frames(20);
    });

    await step("budget", async () => {
      await put("Yaffo St", -30, -9.4, Math.PI);
      await t.frames(30);
      const up = await perf(60);
      console.log("   PERF Zion Square, phone upright", JSON.stringify(up));
      t.check(`phone upright at Zion Square: ≤ 260 draws, ≤ 600k triangles (${up.maxCalls} / ${up.maxTris})`, up.maxCalls <= 260 && up.maxTris <= 600000, JSON.stringify(up));
      await t.shot("yaffo-upright");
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
  },
};
