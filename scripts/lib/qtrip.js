// What the Q-to-Manhattan tests share: a run, her on foot in Midwood with her car by the kerb, the timetable run on to a train, the trip.
const D = `__lulu3d.ctx.qtrain.debug`;
module.exports = t => {
  const g = t.game;
  const q = {
    D, err: () => g(`ctx.qtrain.debug.Q.err`), label: () => g(`(() => { const s = ctx.foot.debug.interactables(); return s ? s.label : ""; })()`),
    async midwood() {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await g(`(ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.law && ctx.law.hold && ctx.law.hold(900), true)`);
      await g(`(window.__up = false, ctx.town.load("midwood").then(() => { const h = ctx.town.home, sp = ctx.town.spotOf("midwood", "luluHome", h.exitS); if (ctx.foot.active) ctx.foot.end("test"); ctx.town.warp({ town: "midwood", exitS: h.exitS, at: { x: sp.x, z: sp.z, h: 0 }, quiet: true }); ctx.foot.start("droveOff", { noIntro: true, drivable: true }); window.__up = true; }).catch(e => { window.__up = String(e); }), true)`);
      return t.until(`window.__up === true && __lulu3d.state === "footRun"`, "on foot in Midwood", 120000);
    },
    /** By a station's door. */
    async station(name) { return g(`(() => { const S = ctx.useit.debug.station; S.ensure(); const s = S.ST.list.find(q => q.name === "${name}"), F = ctx.foot.debug.F, x = s.door.x + 0.6, z = s.door.z; F.pos.set(x, 0, z); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.set(x, 0, z); return { x: s.door.x, z: s.door.z }; })()`); },
    /** Run the timetable on till a Q going `dir` stands in that station, with some seconds left. */
    async train(name, dir) { const n = await t.L(`import("./js/features/town/rail.js").then(m => { const c = __lulu3d.ctx, S = c.useit.debug.station, s = S.ST.list.find(q => q.name === "${name}"); for (let i = 0; i < 1200; i++) { if (S.trains().some(tr => tr.cfg.local && tr.cfg.dir === ${dir} && [0.2, 3, 6].every(a => { const r = m.railAt(tr, m.railNow() + a, {}); return r.on && r.dwell && Math.abs(r.z - s.zc) < 1; }))) return i; m.railSkip(1); } return -1; })`); await t.frames(6); return n; },
    board: (to, key = "test") => g(`(ctx.qtrain.debug.board("${to}", "${key}"), true)`),
    car: (to, what = "in the train car") => t.until(`${D}.CAR.rt && ${D}.CAR.rt.data.riders && ${D}.CAR.rt.data.to === "${to}" && __lulu3d.state === "interior"`, what, 60000),
    skip: (at = 34) => g(`(ctx.qtrain.debug.CAR.rt.data.t = ${at}, true)`),
    there: (what = "up on Broadway") => t.until(`__lulu3d.ctx.manhattan.in() && __lulu3d.state === "footRun" && !${D}.Q.to && __lulu3d.ctx.foot.phase === "walk"`, what, 120000),
    home: (what = "back in Midwood") => t.until(`__lulu3d.ctx.town.id === "midwood" && __lulu3d.state === "footRun" && !${D}.Q.to`, what, 120000),
    at: () => g(`(() => { const p = ctx.manhattan.toLocal(ctx.foot.pos.x, ctx.foot.pos.z); return { x: +p.x.toFixed(2), z: +p.z.toFixed(2), y: ctx.foot.obj.position.y, own: ctx.foot.ownCar }; })()`),
    where: () => g(`ctx.cars.where("pink")`),
    /** ✋ now (the nearest thing's own action). */
    use: () => g(`(() => { const s = ctx.foot.debug.interactables(); if (s && s.ent && s.ent.act) { s.ent.act(); return s.label; } return ""; })()`),
  };
  return q;
};
