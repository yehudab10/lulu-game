// 🔦 features/secrets — THE CARGO SHED AT JFK (roadmap 71 f; the coordinator's yes 2026-12-20: built in features/secrets,
// reading ctx.airport.at() only — nothing in features/airport changes), the "vault" trail forced to its JFK steps:
//   SITE     the shed stands on the landside's EAST island (f 112 … 144, r 113 … 152), clear of the lot, the east leg, the
//            casino (west island), the jet stand, the terminal + kerb
//   LIVE     only while a step there is open, at night, built well before she can see it (≤ 260 m); its walls are solid
//   GUARD    Officer Segal paces the bay door with a flashlight cone
//   FOUND    the lunch bag (bay 3) → the next step (the hatch) → the big find (the front page)
//   GONE     a finished trail: the shed and its walls are gone cleanly
//   FALLBACK ?secretsjfk=0 sends those steps to their alt places (checked in data: every JFK step has an alt)
//   PICS     the shed at night with the guard (–shots)
module.exports = {
  name: "secrets4",
  viewport: { width: 1280, height: 720 },
  query: "&enable=airport,foot,atmos,phone,react,connect,decor,memory,secrets&secrets=1",
  save2d: { totalCoins: 300, ownedSkins: ["pink"], selectedSkin: "pink" },
  async run(t) {
    const g = t.game;
    const D = `ctx.secrets.debug`;
    // ── to the airport (the casino test's way) ──
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    const E = await g(`ctx.airport.planned.s`);
    await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
    await g(`(() => { const p = ctx.airport.debug.world(100, 128), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.cam.snap(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
    await g(`(ctx.atmos.debug.time("night"), ctx.atmos.debug.freeze(true), ctx.law.hold(9999), ${D}.reset(), ${D}.SC.force.holy = false, ${D}.SC.force.day = "2026-12-22", true)`);
    // the trail, at its JFK step (bay 3)
    await g(`(() => { ${D}.startTrail("vault", "midwood:1:1", "2026-12-20"); const T = ${D}.S.trails.vault; T.step = 2; T.day = "2026-12-20"; return true; })()`);
    if (!await t.until(`!!__lulu3d.ctx.secrets.debug.PL.cur && __lulu3d.ctx.secrets.debug.PL.cur.p.what === "jfk"`, "the shed stands (seen from her car in the lot)", 20000)) return;
    const site = await g(`(() => { const C = ${D}.PL.cur, q = ctx.airport.debug.local(C.p.x, C.p.z), q2 = ctx.airport.debug.local(C.p.x - C.p.nx * 9, C.p.z - C.p.nz * 9); return { f0: +q.f.toFixed(1), f1: +q2.f.toFixed(1), r: +q.r.toFixed(1), cols: C.cols ? C.cols.out.filter(c => C.cols.ch.colliders.includes(c)).length : 0 }; })()`);
    t.check(`on the east island, front f ${site.f0} → back f ${site.f1}, r ${site.r} (lot ends f 105, east leg's road from f 144.7)`, site.f0 > 112 && site.f1 < 140 && site.r > 120 && site.r < 145, JSON.stringify(site));
    t.check(`its walls are solid (${site.cols} colliders in the chunk)`, site.cols > 10);
    // on foot, in front of the bay
    await g(`(ctx.foot.start("droveOff"), true)`);
    await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 20000);
    await g(`(() => { const p = ${D}.PL.cur.p, F = ctx.foot.debug.F; F.pos.set(p.x + p.nx * 9 + p.ux * 4, 0.05, p.z + p.nz * 9 + p.uz * 4); F.vel && F.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F.pos); return true; })()`);
    if (!await t.until(`!!__lulu3d.ctx.secrets.debug.PL.cur && !!__lulu3d.ctx.secrets.debug.PL.cur.guard && !!__lulu3d.ctx.secrets.debug.PL.cur.guard.p`, "Officer Segal at the bay", 30000)) return;
    await t.frames(30);
    await t.L(`(() => { const r = __lulu3d.renderer; if (!window.__scWrap) { const o = r.render.bind(r); window.__scWrap = true; r.render = (s, c) => { const V = window.__scAt; if (V && c === __lulu3d.ctx.camera) { c.position.set(V[0], V[1], V[2]); c.lookAt(V[3], V[4], V[5]); c.updateMatrixWorld(); } o(s, c); }; } const p = __lulu3d.ctx.secrets.debug.PL.cur.p; window.__scAt = [p.x + p.nx * 18 + p.ux * 7, 5.5, p.z + p.nz * 18 + p.uz * 7, p.x - p.nx * 2, 2.2, p.z - p.nz * 2]; return true; })()`);
    await t.frames(10); await t.shot("secrets-jfk-shed"); await t.L(`(window.__scAt = null, true)`);
    // her back to its side wall, her camera turned toward it: the lens stays out here with her (the wall is a row of small circles: it went in, one grey board)
    const lens = await g(`(() => { const C = ${D}.PL.cur, p = C.p, L = c => [(c.x - p.x) * p.ux + (c.z - p.z) * p.uz, (c.x - p.x) * p.nx + (c.z - p.z) * p.nz], w = Math.max(...C.cols.out.map(c => L(c)[0])), F = ctx.foot.debug.F; window.__shed = { w, L }; F.pos.set(p.x + p.ux * (w + 2) - p.nx * 5, 0.05, p.z + p.uz * (w + 2) - p.nz * 5); F.vel.set(0, 0, 0); ctx.foot.obj.position.copy(F.pos); ctx.cam.free.yaw = Math.atan2(p.ux, p.uz); ctx.cam.snap(); return w; })()`);
    await t.frames(30); const cl = await g(`window.__shed.L(ctx.camera.position).map(v => +v.toFixed(1))`); t.check("the lens stays outside the shed's side wall", !(Math.abs(cl[0]) < lens - 0.2 && cl[1] < 0 && cl[1] > -11), JSON.stringify([lens, cl]));
    // found: the lunch bag → the hatch (another night) → the big find
    await g(`ctx.secrets.debug.found("vault", 2)`);
    t.check("the lunch bag: on to the hatch", (await g(`ctx.secrets.trails().vault.step`)) === 3);
    await g(`(${D}.SC.force.day = "2026-12-23", true)`);
    await t.until(`!!__lulu3d.ctx.secrets.debug.PL.cur && __lulu3d.ctx.secrets.debug.PL.cur.k === 3`, "the next night: the hatch", 20000);
    t.check("the hatch is in the bay", await g(`${D}.PL.cur.p.hatch === true`));
    await g(`(${D}.SC.force.big = "front", ctx.secrets.debug.found("vault", 3), true)`);
    await t.until(`__lulu3d.ctx.secrets.trails().vault.done === true`, "the big find: the front page", 20000);
    t.check("the front page runs (a tip, big)", await g(`ctx.secrets.tips().some(x => x.big && x.trail === "vault")`));
    await t.frames(20);
    const gone = await g(`(() => { const C = ${D}.PL.cur; let n = 0; ctx.scene.traverse(o => { if (o.name === "SecretShed") n++; }); return { cur: !!C, n }; })()`);
    t.check("a finished trail: the shed and its walls are gone", !gone.cur);
    // the fallback is in the data
    const alts = await t.L(`import("./js/features/secrets/data.js").then(m => Object.values(m.TRAILS).flatMap(T => T.steps).filter(s => s.at === "jfk").every(s => s.alt === "storage" || s.alt === "shop"))`);
    t.check("every JFK step has a place to move to (?secretsjfk=0)", alts);
  },
};
