// 🚇 THE Q TO MANHATTAN (ci/qtrain, features/qtrain): ✋ at AVENUE J while the Q that leaves town stands there → the car → up the
// stairs on Broadway → ✋ home → down the stairs → AVENUE J's station house, her own car still parked where she left it. The far end's
// other cases (her car over there, the law, a build that fails, stay on): qtraincar, qtrainsafe.
const trip = require("../lib/qtrip.js");
module.exports = {
  name: "qtrain", viewport: { width: 390, height: 844 },
  query: "&enable=town,useit,foot,homes,atmos,cars,manhattan,wallst,qtrain,interiors,pins,pets,earn",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t);
    if (!await q.midwood()) return;
    await t.frames(30);
    const door = await q.station("AVENUE J");
    t.check("Coney Island's switch isn't needed", await g(`!ctx.coney.on`));
    const n = await q.train("AVENUE J", 1);
    t.check("a Q stands at Avenue J, leaving town", n >= 0 && await g(`!!ctx.qtrain.debug.outbound(ctx.useit.debug.station.ST.list.find(q => q.name === "AVENUE J"))`), n);
    t.check("✋ RIDE THE Q → MANHATTAN", /RIDE THE Q → MANHATTAN/.test(await q.label()), await q.label());
    const pin = await g(`(ctx.pins.get("midwood:manhattanQ") || {}).local`), dl = await t.L(`import("./js/features/town/plan.js").then(m => { const p = m.toLocal(${door.x}, ${door.z}, {}); return [+p.x.toFixed(1), +p.z.toFixed(1)]; })`);
    t.check("the Map's pin is at that door", !!pin && Math.hypot(pin[0] - dl[0], pin[1] - dl[1]) < 3, JSON.stringify([pin, dl]));
    // the timetable: how often do both Qs stand at Avenue J at once (then the ✋ is the one that leaves town)
    const both = await t.L(`import("./js/features/town/rail.js").then(m => { const S = __lulu3d.ctx.useit.debug.station, s = S.ST.list.find(q => q.name === "AVENUE J"), L = S.trains().filter(t => t.cfg.local), n0 = m.railNow(); let b = 0, i = 0, o = 0; for (let k = 0; k < 7200; k++) { const [a, c] = [1, -1].map(d => { const tr = L.find(t => t.cfg.dir === d), r = m.railAt(tr, n0 + k, {}); return r.on && r.dwell && Math.abs(r.z - s.zc) < 1; }); if (a) o++; if (c) i++; if (a && c) b++; } return { out: o, into: i, both: b }; })`);
    t.check("the Q the other way can be ridden from there too", both.into > both.both * 1.5, JSON.stringify(both));
    const coins0 = await g(`ctx.wallet ? ctx.wallet.coins : -1`);
    t.check("she gets on by the ✋", /MANHATTAN/.test(await q.use()));
    if (!await q.car("manhattan")) return t.check("ride", false, await q.err());
    t.check("one ride at a time", await g(`(ctx.qtrain.debug.board("home", "x"), ctx.qtrain.debug.Q.to === "manhattan")`));
    await t.frames(40); await t.shot("car"); await q.skip();
    if (!await t.until(`__lulu3d.ctx.manhattan.in() && __lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "script"`, "on the stairs", 120000)) return t.check("arrived", false, await q.err());
    const low = await q.at(); t.check("she comes up from below the street", low.y < -0.5, JSON.stringify(low));
    if (!await q.there()) return;
    const at0 = await g(`[ctx.town.highwayS, ctx.qtrain.debug.Q.exitS]`); t.check("the map has her at Midwood's exit, where she left the road (it took her street's own metre)", Math.abs(at0[0] - at0[1]) < 1, JSON.stringify(at0));
    const at = await q.at(); t.check("out on Broadway's sidewalk, on foot, her car not here", Math.abs(at.x + 73.1) < 0.6 && Math.abs(at.z + 55) < 0.6 && Math.abs(at.y) < 0.1 && at.own === "gone", JSON.stringify(at));
    t.check("no \"find a car\" over her head", !(await g(`ctx.foot.debug.F.goal`)));
    // the entrance blocks nothing: clear of every shop door, cart kerb, lot, lamp and the walk's line
    const near = await g(`(() => { const M = ctx.manhattan, S = [-74.1, -54.0, -72.1, -48.3], d = (x, z) => Math.hypot(Math.max(S[0] - x, 0, x - S[2]), Math.max(S[1] - z, 0, z - S[3])), out = {};
      out.kerb = Math.min(...M.kerbs().map(k => d(k.x, k.z))); out.door = Math.min(...M.plots().filter(p => p.door).map(p => d(p.door.x, p.door.z))); out.front = Math.min(99, ...ctx.town.fronts.concat(ctx.town.stores).map(f => { const p = M.toLocal(f.x, f.z); return d(p.x, p.z); }));
      const E = ctx.qtrain.debug.E, own = E.cols.map(c => M.toWorld(c[0], c[1])); let clash = 0, n = 0; for (const c of (ctx.town.built.colliders || [])) { const p = M.toLocal(c.x, c.z); if (own.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 0.01)) { n++; continue; } if (d(p.x, p.z) < (c.r || 0)) clash++; } out.clash = clash; out.own = n; return out; })()`);
    t.check("it stands clear of the carts, the doors and the street's lamps", near.kerb > 8 && near.door > 8 && near.front > 1.8 && near.clash === 0, JSON.stringify(near));
    const cost = await g(`(() => { let d = 0, n = 0; ctx.qtrain.debug.E.group.traverse(o => { if (!o.isMesh || !o.visible) return; d++; const G = o.geometry; n += (G.index ? G.index.count : G.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); }); return { draws: d, tris: Math.round(n) }; })()`);
    t.check("the entrance is cheap (≤ 6 draws, ≤ 8,000 triangles)", cost.draws <= 6 && cost.tris <= 8000, JSON.stringify(cost));
    // the rails are solid: she can't walk into the hole
    await g(`(() => { const F = ctx.foot.debug.F, w = ctx.manhattan.toWorld(-71.2, -51.5); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.copy(F.pos); F.h = F.camYaw = -Math.PI / 2; if (ctx.cam.free) ctx.cam.free.yaw = -Math.PI / 2; ctx.cam.snap(); return true; })()`);
    await t.stick(0, -1); await t.frames(60); await t.stick(0, 0); const rail = await q.at();
    t.check("the railing holds her", rail.x > -72.2, JSON.stringify(rail));
    await g(`(() => { const F = ctx.foot.debug.F, w = ctx.manhattan.toWorld(-72.4, -55.6); F.pos.set(w.x, 0, w.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); return true; })()`); await t.frames(6);
    t.check("✋ RIDE THE Q HOME at the top of the stairs", /HOME/.test(await q.label()), await q.label());
    await q.use(); t.check("she walks down the stairs", await t.until(`__lulu3d.ctx.foot.obj && __lulu3d.ctx.foot.obj.position.y < -1.5`, "down the stairs", 20000));
    if (!await q.car("home", "in the car home")) return t.check("home", false, await q.err());
    await t.frames(30); await q.skip();
    if (!await q.home()) return t.check("home", false, await q.err());
    await t.frames(60);
    const back = await g(`({ d: Math.hypot(ctx.foot.pos.x - ${door.x}, ctx.foot.pos.z - ${door.z}), e: !!ctx.qtrain.debug.E.group, y: ctx.foot.obj.position.y })`), car = await q.where();
    t.check("she walks out of AVENUE J's station house", back.d < 6 && Math.abs(back.y) < 0.2, JSON.stringify(back));
    t.check("the entrance is gone with Manhattan", !back.e);
    t.check("her car is still parked where she left it, in Midwood", !!car && /left|home/.test(car.kind) && car.town === "midwood", JSON.stringify(car));
    t.check("it's free, and pays nothing twice", await g(`ctx.wallet ? ctx.wallet.coins : -1`) >= coins0);
    t.check("nothing threw", !(await q.err()), await q.err());
  },
};
