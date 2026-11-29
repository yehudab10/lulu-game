// 🏪 ci/shops2 stage 2 — the shops look like what they are: a shop of each kind (kugel, bakery, sushi, handy things, party
// goods, car care) fully stocked, its own interior (per-kind props), the 14 goods as small models (one instanced mesh per
// good), the draw calls inside the phone budget, the animation loop (shelving pops in, the oven door + glow, the till
// drawer, boxes dropping into the back room, the shutter going up), and Feldman's depot as a real little warehouse.
// Phone-sized pictures (--shots → smoke-shots/3d-shops2-*.png) for the owner's before / after in 3d/docs/qa/.
const KINDS = ["kugel", "cake", "sushi", "handy", "party", "carcare"];
module.exports = {
  name: "shops2",
  viewport: { width: 844, height: 390 },
  query: "&enable=world,foot,day,town,decor,cityhall,places,parking,onegame,exits",
  save2d: { totalCoins: 50000 },
  async run(t) {
    const g = t.game;
    const P = "ctx.playershops";
    const perf = async frames => {
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__pfWrap) { const o = r.render.bind(r); window.__pfWrap = true; r.render = (s, c) => { o(s, c); const P = window.__pf; if (!P) return; P.n++; P.maxCalls = Math.max(P.maxCalls, r.info.render.calls); }; } window.__pf = { n: 0, maxCalls: 0 }; return true; })()`);
      await t.frames(frames);
      return t.L(`(() => { const P = window.__pf; window.__pf = null; return P.maxCalls; })()`);
    };
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk" && __lulu3d.ctx.town.id === "midwood"`, "home in Midwood", 60000)) return;
    await g(`(${P}.debug.clear(), true)`);
    await t.frames(30);
    const fid = await g(`(${P}.leasable()[0] || {}).id`);
    t.check("a FOR LEASE front to try each kind in", !!fid);
    if (!fid) return;
    const calls = {};
    const look = await g(`!!${P}.look`);
    for (const kind of KINDS) {
      // a shop of this kind, every shelf slot full of its goods, a stocked back room
      await g(`(() => { const D = ${P}.debug, f = D.frontById(${JSON.stringify(fid)}); if (D.S.shops[f.id]) delete D.S.shops[f.id];
        D.open(f, ${JSON.stringify(kind)}, { how: "lease", deposit: 0 });
        const sh = D.S.shops[f.id], K = ${P}.kinds[${JSON.stringify(kind)}];
        sh.shelf = sh.shelf.map((_, i) => ({ g: K.goods[i % K.goods.length], n: 4, price: 20, stars: 0 }));
        sh.stock = Array.from({ length: 10 }, (_, i) => ({ g: K.goods[i % K.goods.length], n: 4, ing: false }));
        return D.enterShop(f, "owner"); })()`);
      if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "playershop"`, `inside the ${kind} shop`, 30000)) continue;
      await t.frames(40);
      calls[kind] = await perf(12);
      if (look) {
        const st = await g(`${P}.look.stats()`);
        t.check(`${kind}: its own interior (${st.props} props) + the goods as models (${st.instanced} instanced meshes, ${st.units} units)`, st.kind === kind && st.props >= 3 && st.instanced >= 1 && st.instanced <= 6 && st.units > 0, JSON.stringify(st));
      }
      await t.shot(`shop-${kind}`);
      // (a wider view for the owner's pictures: from above the door, the whole shop floor)
      await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__camWrap) { const o = r.render.bind(r); window.__camWrap = true; r.render = (s, c) => { const V = window.__camAt; if (V && (c === __lulu3d.ctx.camera || (window.__interiors && __interiors.room && __interiors.room.set && c === __interiors.room.set.camera))) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } return true; })()`);
      await g(`(() => { const V = __interiors.room.data.V, x = V.SF; window.__camAt = [x + 0.6, 3.9, 4.4, x - 0.1, 0.7, -1.3]; return true; })()`);
      await t.frames(120);
      await t.shot(`wide-${kind}`);
      await t.L(`(window.__camAt = null, true)`);
      await g(`(__interiors.room.leave(), true)`);
      await t.until(`__lulu3d.state === "footRun"`, "back out on the street", 15000);
      await t.frames(6);
    }
    const max = Math.max(...Object.values(calls));
    console.log("   SHOPS2 draw calls: " + JSON.stringify(calls));
    t.check(`the shop rooms stay inside the phone budget (max ${max} draw calls ≤ 140)`, max <= 140, JSON.stringify(calls));

    // ── the animation loop (stage 2) ──
    if (look) {
      await g(`(() => { const D = ${P}.debug, f = D.frontById(${JSON.stringify(fid)}); if (D.S.shops[f.id]) delete D.S.shops[f.id];
        D.open(f, "kugel", { how: "lease", deposit: 0 }); const sh = D.S.shops[f.id];
        sh.stock = [{ g: "kugel", n: 4, ing: false }, { g: "kugel", n: 0, ing: true }]; return D.enterShop(f, "owner"); })()`);
      if (await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready`, "inside again", 30000)) {
        await t.frames(10);
        t.check("🏪 the shutter goes up when she opens for the day", await g(`${P}.look.debug.shutterUp()`));
        await g(`(() => { const D = ${P}.debug, id = D.ROOM.cur.id; return D.shelve(id, 0, 0, 16); })()`);
        await t.frames(2);
        t.check("🧺 goods going onto a shelf pop in (a tween runs)", await g(`${P}.look.debug.moving() > 0`));
        await g(`${P}.look.oven(true)`); await t.frames(10);
        t.check("🔥 the oven: the door opens + it glows", await g(`${P}.look.debug.ovenOpen()`));
        await g(`${P}.look.oven(false)`);
        const z0 = await g(`${P}.look.debug.V().drawer.position.z`);
        await g(`${P}.look.till()`); await t.frames(1);
        const z1 = await g(`${P}.look.debug.V().drawer.position.z`);
        t.check(`💵 the till drawer slides out (${z0.toFixed(2)} → ${z1.toFixed(2)})`, z1 > z0 + 0.01);
        await t.frames(30);
        await g(`(__interiors.room.leave(), true)`);
        await t.until(`__lulu3d.state === "footRun"`, "out", 15000);
      }
    }
    await g(`(() => { const D = ${P}.debug, f = D.frontById(${JSON.stringify(fid)}); delete D.S.shops[f.id]; return true; })()`);

    // ── Feldman's depot at a rest area ──
    await g(`(ctx.foot.active && ctx.foot.end("test"), ctx.town.active && ctx.town.leave("highway"), L3.startRun({ mode: "cruise", quick: true }), true)`);
    await t.until(`!__lulu3d.ctx.town.active && __lulu3d.state === "playing"`, "on the highway (Cruise)", 15000);
    await g(`ctx.exits.debug.restAhead(260)`);
    if (await t.until(`__lulu3d.ctx.parking.debug.courses().length > 0`, "a rest area's lot", 12000)) {
      const bo = (await g(`ctx.parking.debug.courses()`))[0];
      await g(`ctx.foot.start("droveOff", { noIntro: true })`);
      await t.until(`__lulu3d.state === "footRun"`, "on foot", 4000);
      const place = (x, z, hint) => g(`(() => { const F = ctx.foot.debug.F, n = ctx.world.road.nearest(${x}, ${z}, ${hint}, {}); F.pos.set(${x}, 0.05, ${z}); F.s = n.s; F.d = n.d; F.vel.set(0, 0, 0); ctx.foot.obj && ctx.foot.obj.position.copy(F.pos); return true; })()`);
      await place(bo.bx, bo.bz, bo.s + 160);
      await t.frames(40);
      const sp = await g(`(() => { const s = ${P}.debug.depotSpotAt ? ${P}.debug.depotSpotAt() : null; return s; })()`);
      t.check("the depot stands in the rest area's lot", !!sp);
      if (sp) {
        await place(sp.x, sp.z, bo.s + 160);
        await t.frames(30);
        const lab = await g(`((ctx.foot.debug.interactables() || {}).label || "")`);
        t.check("…✋ FELDMAN'S WHOLESALE", /FELDMAN/.test(lab), lab);
        if (look) t.check("…a real little warehouse (walls, a roll-up door, pallets, a forklift, Feldman)", await g(`${P}.look.depotParts() >= 5`));
        if (look) t.check("…its roll-up door goes up as she walks up", await g(`${P}.look.debug.depotDoor() > 0.5`));
        await g(`(() => { const s = ${P}.debug.depotSpotAt(), D = ${P}.debug.DEPOT_STATE; const c = D.at; const R = __lulu3d.renderer;
          window.__camAt = [s.x - Math.cos(c.phi) * 7 + Math.sin(c.phi) * 3.5, 3.4, s.z + Math.sin(c.phi) * 7 + Math.cos(c.phi) * 3.5, s.x + Math.cos(c.phi) * 1.5, 1.4, s.z - Math.sin(c.phi) * 1.5]; return true; })()`);
        await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__camWrap) { const o = r.render.bind(r); window.__camWrap = true; r.render = (s, c) => { const V = window.__camAt; if (V && (c === __lulu3d.ctx.camera || (window.__interiors && __interiors.room && __interiors.room.set && c === __interiors.room.set.camera))) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } return true; })()`);
        await t.frames(6);
        await t.shot("depot");
        await t.L(`(window.__camAt = null, true)`);
      }
    }
  },
};
