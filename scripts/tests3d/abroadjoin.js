// ✈️👯 JOINING A FRIEND WHO IS OUTDOORS IN ISRAEL (ci/il-office): two pages, the local relay. B, on Yaffo, joins A who walks on Yaffo, in Tel Aviv, at Ein Kvetch: on foot
// beside her in the same place every time, never through a car (hers is in America: none is parked there), and the trip knows where she is now. AJ_AT=<place> = one.
const F = require("../lib/doorfriends.js"), S = F.S, PORT = 34000 + ((process.pid + 7) % 20000);
const Q = `&enable=${S.ENABLE},telaviv,deadsea,sherut&randomCalls=0&abroad=il&town=jerusalem&mpurl=${encodeURIComponent(`ws://127.0.0.1:${PORT}`)}`;
module.exports = {
  name: "abroadjoin", viewport: { width: 640, height: 360 }, hasTouch: true, query: Q, save2d: Object.assign({}, F.SAVE, { mpName: "Kugel Kid" }), save3d: F.S3,
  run: t => F.run(t, PORT, Q, async (A, B) => {
    const walk = `ctx.town.active && ctx.state === "footRun" && ctx.foot.phase === "walk" && !ctx.town.transitioning`, st = P => P.game(`(() => { const p = ctx.foot.pos || ctx.car.pos; return { st: ctx.state, town: ctx.town.id, own: ctx.foot.ownCar, at: ctx.abroad.at, x: p.x, z: p.z }; })()`);
    for (const P of [A, B]) { await P.game(`L3.startRun({ mode: "cruise", quick: true })`); if (!await P.until(`${walk} && ctx.town.id === "jerusalem"`, `${P.label}: on Yaffo`, 150000)) return; await P.game(S.CALM); }
    const goes = (P, id) => P.game(`(window.__g = 0, ctx.abroad.destinations().find(d => d.id === "${id}").go().then(() => { ctx.abroad.standsIn("${id}"); window.__g = 1; }), true)`), there = (P, id) => P.until(`window.__g === 1 && ${walk} && ctx.town.id === "${id}"`, `${P.label}: in ${id}`, 90000);
    await A.game(`(() => { const s = ctx.town.spot("iriya"), G = ctx.foot.debug.F; G.pos.set(s.x + 1.5, 0, s.z); G.lulu.obj.position.copy(G.pos); return true; })()`);
    for (const id of (process.env.AJ_AT || "jerusalem,telaviv,deadsea").split(",")) {
      if (id !== "jerusalem") { await goes(A, id); if (!await there(A, id)) return; } if ((await st(B)).town !== "jerusalem") { await goes(B, "jerusalem"); if (!await there(B, "jerusalem")) return; }
      const h = await F.host(t, A); if (!h) return; await B.game(`(window.__cars = 0, window.__iv = window.__iv || setInterval(() => { if (ctx.foot.ownCar === "parked") window.__cars++; }, 50), ctx.party.join(${JSON.stringify(h.code)}, { with: ${JSON.stringify(h.uid)} }), true)`);
      const ok = await B.until(`ctx.party.players.length === 2 && !ctx.party.joining && ${walk} && ctx.town.id === "${id}" && (() => { const r = ctx.party.remoteCar(${JSON.stringify(h.uid)}), p = ctx.foot.pos; return !!r && Math.hypot(r.x - p.x, r.z - p.z) < 6; })()`, `B: beside A in ${id}`, 60000);
      await B.frames(60); const a = await st(A), b = await st(B), d = Math.hypot(a.x - b.x, a.z - b.z); t.check(`${id}: B is on foot beside A (${d.toFixed(1)} m)`, ok && b.st === "footRun" && b.town === id && d < 6, JSON.stringify([a, b]));
      t.check(`${id}: no car of hers in Israel, not for a moment`, b.own === "gone" && await B.game(`window.__cars`) === 0, b.own); t.check(`${id}: the trip knows where she is`, b.at === id, b.at);
      t.check(`${id}: the highway's cars stay on the highway, on both screens`, (await Promise.all([A, B].map(P => P.game(`ctx.traffic.config.enabled === false && !ctx.traffic.cars.some(c => c.data && c.data.spawned)`)))).every(Boolean), JSON.stringify(await Promise.all([A, B].map(P => P.game(`[ctx.traffic.config.enabled, ctx.traffic.cars.length]`)))));
      if (id === "telaviv") {          // (having a swim: she stood ON the water on a friend's screen)
        await A.game(`(import("./js/features/town/plan.js").then(m => { const w = m.toWorld(-20, 150, {}), G = __lulu3d.ctx.foot.debug.F; G.pos.set(w.x, 0, w.z); G.lulu.obj.position.set(w.x, 0, w.z); }), true)`);
        await B.game(`(import("./js/features/town/plan.js").then(m => { const w = m.toWorld(-20, 122, {}), G = __lulu3d.ctx.foot.debug.F; G.pos.set(w.x, 0, w.z); G.lulu.obj.position.set(w.x, 0, w.z); }), true)`);
        const low = await B.until(`(() => { const r = ctx.party.remoteCar(${JSON.stringify(h.uid)}); return !!(r && r.walker && r.walker.obj.position.y < -0.4 && r.walker.obj.rotation.x > 0.8); })()`, "A swimming, on B's screen", 20000); t.check("telaviv: a friend having a swim is IN the water, not on it", low);
        const pal = () => B.game(`(() => { const r = ctx.party.remoteCar(${JSON.stringify(h.uid)}); return !!(r && r.walker && r.walker.obj.getObjectByName("Tlv_scooter_pal")); })()`);
        await A.game(`(import("./js/features/town/plan.js").then(m => { const w = m.toWorld(-20, 48, {}), G = __lulu3d.ctx.foot.debug.F; G.pos.set(w.x, 0, w.z); G.lulu.obj.position.set(w.x, 0, w.z); }), true)`); await A.frames(20);
        await A.game(`(ctx.telaviv.debug.scooter.rent(), true)`); let on = false; for (let i = 0; i < 40 && !on; i++) { await B.frames(10); on = await pal(); }
        // (knocked over on the way: she gets up and the ride she paid for goes on)
        await A.game(`(() => { const F = ctx.foot.debug.F; F.knock = { vx: 0, vz: 0, vy: 1, y: 0.05, fatal: false }; F.phase = "knock"; F.phaseT = 0; return true; })()`); await A.until(`ctx.foot.phase === "walk"`, "up again", 10000); await A.frames(10);
        t.check("telaviv: knocked over, she rides on", await A.game(`ctx.telaviv.debug.scooter.R.on && ctx.telaviv.debug.scooter.R.mesh.visible`));
        await A.game(`(ctx.telaviv.debug.scooter.hopOff(), true)`); let off = false; for (let i = 0; i < 40 && !off; i++) { await B.frames(10); off = !(await pal()); }
        t.check("telaviv: a friend on a scooter stands on a scooter, and off it when she's off", on && off, `${on} ${off}`);
      }
      for (const P of [B, A]) { await P.game(`(ctx.group.leave(), true)`); await P.until(`!ctx.group.active`, `${P.label}: on her own again`, 20000); } t.check(`${id}: leaving the group leaves her there, on foot`, (b2 => b2.town === id && b2.st === "footRun")(await st(B)));
    }
    // ── from the trip's own rooms, and from the title: out of Ben Gurion's hall she landed on the title screen, out of the group; on a plane she'd have too ──
    if (process.env.AJ_AT) return;
    const RM = `ctx.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === `, join = h => B.game(`(ctx.party.join(${JSON.stringify(h.code)}, { with: ${JSON.stringify(h.uid)} }), true)`), left = async () => { for (const P of [B, A]) { await P.game(`(ctx.group.leave(), true)`); await P.until(`!ctx.group.active`, `${P.label}: on her own again`, 20000); } };
    const beside = async (h, where) => { t.check(`${where}: beside A, on foot, still in the group`, await B.until(`ctx.party.players.length === 2 && ${walk} && (() => { const r = ctx.party.remoteCar(${JSON.stringify(h.uid)}), p = ctx.foot.pos; return !!r && Math.hypot(r.x - p.x, r.z - p.z) < 6; })() && !document.querySelector("#abroadCard.on")`, `B: ${where} → A`, 60000), JSON.stringify(await st(B))); };
    await goes(A, "jerusalem"); if (!await there(A, "jerusalem")) return; await B.game(`(ctx.abroad.sherut(), true)`); if (!await B.until(`${RM}"sherutCabin"`, "B: the van", 60000)) return; await B.game(`(__interiors.room.leave(), true)`); if (!await B.until(`${RM}"benGurion"`, "B: Ben Gurion", 60000)) return;
    let h = await F.host(t, A); await join(h); await beside(h, "from Ben Gurion"); await left();
    await B.game(`(L3.setState("title"), true)`); await B.frames(20); h = await F.host(t, A); await join(h); await beside(h, "from the title"); await left();
    await B.game(`(ctx.abroad.deport("test"), true)`); if (!await B.until(`${RM}"tkaCabin"`, "B: on a plane", 60000)) return; h = await F.host(t, A); await join(h); await B.until(`ctx.party.players.length === 2`, "B: in the group", 30000); await B.frames(200); t.check("in the air she stays in her seat", await B.game(`ctx.abroad.flying && ctx.party.active`));
  }),
};
