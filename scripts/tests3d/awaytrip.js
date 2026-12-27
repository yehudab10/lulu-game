// 🧳 THE TRIP, PLAYED WITH A FINGER (ci/polish-away, step 16): what a player met on the way to Israel and back, and in Coney's station.
const R = `window.__interiors.room`;
module.exports = {
  name: "awaytrip", viewport: { width: 390, height: 844 },
  query: "&randomCalls=0&enable=town,foot,interiors,homes,airport,abroad,telaviv,jerusalem,ilhotel,atmos,journey,purpose,subway,qtrain,coney,cars,law,cityhall,useit,talkcam",
  save2d: { totalCoins: 6000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, room = id => t.until(`__lulu3d.state === "interior" && ${R} && ${R}.def.id === "${id}" && ${R}.ready`, "in " + id, 60000);
    const T = `ctx.abroad.debug.TK`;
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.frames(6);
    await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "on foot");
    await g(`(ctx.abroad.debug.passport(), (() => { const f = ${T}.onSale("out")[1]; ctx.abroad.buy(f.k, "economy"); ${T}.advance("checkin", ${T}.seatFor(f.k, "economy")); ${T}.advance("security"); })(), ctx.airport.debug.enterTerminal(), true)`);
    // ── passport control is her next step: at the officer's desk the ✋ is his, wherever she faces ──
    if (await room("terminal")) {
      const near = await g(`(() => { const r = ${R}, h = r.hots.find(q => q.id === "tkaPassport"), o = r.lulu.obj, out = []; for (const [dx, dz] of [[0, 0], [0.2, 0.1], [0, -0.3]]) for (let k = 0; k < 8; k++) { o.position.set(h.x + dx, 0, h.z + dz); o.rotation.y = k * Math.PI / 4; const n = r.findNear(); out.push(n && n.id); } return out; })()`);
      t.check("in front of passport control the ✋ is passport control", near.every(id => id === "tkaPassport"), JSON.stringify([...new Set(near)]));
      const lab = await g(`(() => { const h = ${R}.hots.find(q => q.id === "gateDesk"); return h.label(${R}); })()`); t.check("the gate says Gate 18 once", (lab.match(/Gate 18/g) || []).length === 1, lab);
      const backs = await g(`(() => { let n = 0; ${R}.set.scene.traverse(m => { if (m.isMesh && m.material.map && Math.abs(m.position.y - 3.55) < 0.01 && Math.abs(m.rotation.y - Math.PI / 2) < 0.01) n++; }); return n; })()`); t.check("the hanging signs have a back", backs === 2, backs);
    }
    // ── the plane: her face, the attendant out of the lens, the tray, the map on her side of the seat ──
    await g(`(${T}.advance("passport"), ${T}.advance("boarded"), ${R}.opts.exit = () => ctx.abroad.debug.enterCabin(), ${R}.leave(), true)`);
    if (await room("tkaCabin")) {
      await g(`(${R}.data.t = 11, true)`); await t.frames(30);
      const face = () => g(`(() => { const r = ${R}, c = r.set.camera.position, o = r.lulu.obj, dx = c.x - o.position.x, dz = c.z - o.position.z, h = o.rotation.y; return (dx * Math.sin(h) + dz * Math.cos(h)) / Math.hypot(dx, dz); })()`);
      t.check("in her seat: the lens sees her face", await face() > 0.7, await face()); t.check("no goal line from home up here", await g(`ctx.abroad.flying && !document.querySelector(".day-chip")`));
      await g(`(${R}.data.t = 25, ${R}.data.cart.position.x = ${R}.data.mine.x - 0.3, true)`); await t.until(`${R}.data.cartHere`, "the cart", 20000);
      const at = await g(`(() => { const d = ${R}.data, c = ${R}.set.camera.position; return Math.hypot(c.x - d.attendant.x, c.z - d.attendant.z); })()`); t.check("the attendant stands clear of the lens", at > 1.2, at);
      const map = await g(`(() => { const d = ${R}.data; let q = null; ${R}.set.scene.traverse(m => { if (m.material && m.material.map === d.mapTex) q = m; }); return q && [q.position.x < d.mine.x, Math.sin(q.rotation.y)]; })()`); t.check("the seat-back map faces her", map && map[0] && map[1] > 0.9, JSON.stringify(map));
      await t.shot("seat");
    }
    // ── Tel Aviv: day is day wherever her car's number stands; out of the hotel the lens isn't in the wall; the balcony has her on it ──
    await g(`(${T}.landed(), ctx.abroad.debug.setRegion("il"), ${R}.opts.exit = () => ctx.abroad.destinations().find(d => d.id === "telaviv").go(), ${R}.leave(), true)`);
    if (await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "telaviv" && __lulu3d.ctx.ilhotel.debug.W.places.length`, "Tel Aviv", 90000)) {
      await t.frames(20); await g(`(ctx.atmos.debug.time("noon"), window.__P = ctx.ilhotel.debug.W.places.find(p => /SeaHotel/.test(p.id)), ctx.interiors.ilRoom.enter({ from: "foot", place: __P, exit: ctx.ilhotel.debug.ST.toStreet(__P) }), true)`);
      if (await room("ilRoom")) {
        await g(`(() => { const r = ${R}, h = r.hots.find(q => q.id === "ilWindow"); r.lulu.obj.position.set(h.x, 0, h.z); r.use(h); return true; })()`); await t.frames(20);
        const b = await g(`(() => { const r = ${R}, o = r.lulu.obj, c = r.set.camera; o.updateWorldMatrix(true, true); const v = o.position.clone(); v.y = 1.1; v.project(c); return { on: r.data.looking, vis: o.visible, x: v.x, y: v.y, z: o.position.z }; })()`);
        t.check("out on the balcony she's in the picture", b.on && b.vis && Math.abs(b.x) < 0.7 && Math.abs(b.y) < 0.8 && b.z < -4, JSON.stringify(b)); await t.shot("balcony");
        await g(`(ctx.ilhotel.debug.stopLook(${R}), ${R}.leave(), true)`);
        if (await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "the street", 30000)) {
          await t.frames(40); const o = await g(`(() => { const F = ctx.foot.debug.F, c = ctx.camera.position; return { d: Math.hypot(c.x - F.pos.x, c.z - F.pos.z), night: ctx.atmos.night, s: ctx.car.s, biome: ctx.world.biomeAt(ctx.car.s).name }; })()`);
          t.check("out of the hotel at noon it's day", o.night < 0.2 && o.biome !== "strip", JSON.stringify(o)); t.check("…and the lens has room behind her", o.d > 2, o.d);
        }
      }
    }
    // ── home: Ima, straight ahead, coming to her with the sign ──
    await g(`(${T}.landed(), ctx.abroad.debug.setRegion("us"), ctx.abroad.debug.JFK.landAtJfk(), true)`);
    if (await room("terminal")) {
      await t.until(`(() => { const r = ${R}, h = r.hots.find(q => q.id === "imaHome"), p = r.lulu.obj.position; return h && Math.hypot(h.x - p.x, h.z - p.z) < h.r; })()`, "Ima comes to her", 30000);
      const n = await g(`(() => { const n = ${R}.findNear(); return n && n.id; })()`); t.check("the ✋ is Ima", n === "imaHome", n); await t.shot("ima");
      const sg = await g(`(() => { let m = null; ${R}.set.scene.traverse(o => { if (o.name === "TerminalSigns") m = o; }); if (!m) return null; const P = m.geometry.attributes.position, S = []; for (let i = 0; i < P.count; i += 4) { const x = [0, 1, 2, 3].map(k => P.getX(i + k)), y = [0, 1, 2, 3].map(k => P.getY(i + k)); S.push([Math.min(...x), Math.max(...x), Math.min(...y)]); } S.sort((a, b) => a[0] - b[0]); return { n: S.length, gap: Math.min(...S.slice(1).map((q, i) => q[0] - S[i][1])), low: Math.max(...S.map(q => q[2])) }; })()`);
      t.check("the greeters' signs stand side by side, in their raised hands", sg && sg.n === 4 && sg.gap > 0 && sg.low < 1.9, JSON.stringify(sg));
    }
    // ── over the turnstile in Coney's terminal, caught: the picture stays under the ceiling the whole way ──
    await g(`(${R}.opts.exit = () => ctx.onegame && ctx.onegame.home ? ctx.onegame.home({ via: "test" }) : L3.setState("footRun", { resume: "interior" }), ${R}.leave(), true)`); await t.until(`/footRun|playing/.test(__lulu3d.state)`, "outside", 60000);
    await g(`(window.__far = null, ctx.coney.go(undefined, "coney").then(v => { window.__far = v; }), true)`);
    if (await t.until(`window.__far === true && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "Coney", 150000)) {
      await g(`(ctx.subway.debug.station.DBG.cop = "post", ctx.subway.far.enter("coney"), true)`);
      if (await room("subwayHall")) {
        await g(`(window.__top = 0, window.__tick = setInterval(() => { const r = ${R}; if (r && r.set) window.__top = Math.max(window.__top, r.set.camera.position.y); }, 10), ctx.subway.debug.station.evade(${R}, "hop", 2).catch(() => 0), true)`);
        await t.until(`__lulu3d.ctx.dialogOpen`, "the officer", 30000); const top = await t.L(`(clearInterval(window.__tick), window.__top)`); t.check("the lens never leaves the hall", top > 0 && top < 3.4, top);
      }
    }
  },
};
