// 🏀 EVERY HOOP IN THE WORLD PLAYS (features/ball/sites.js): the hoop over Lulu's garage, a garage hoop on a Lakewood townhouse (the harbor park's
// painted courts: ballharbor.js) — each found, a ball lying at it on open ground she can reach, a shot from its line in the green goes in.
const { G, D, SAVES, hands } = require("../lib/ball.js"), { hostPage } = require("../lib/party3d.js");
module.exports = Object.assign({
  name: "ballplaces", viewport: { width: 844, height: 390 }, query: "&enable=ball,foot,town,homes,useit,usables,world,atmos,earn,manhattan,chopper",
  async run(t) {
    const g = t.game, { U, put, label, shoot, lakewood } = hands(hostPage(t), k => t.key(k));
    const play = async (what, pic) => {
      if (!await U(`${G} && ${G}.site && ${G}.T`, `${what}: found`, 30000)) return; await g(`(${G}.force.hour = 3, true)`);
      const s = await g(`(s => ({ id: s.id, place: s.place, rest: s.rest, line: s.line, h: s.h }))(${G}.site)`);
      await put(s.rest[0] - 0.2, s.rest[1] + 1.1, ...s.rest); await t.frames(20); await t.shot(pic);
      const at = await g(`(() => { const s = ${G}.site, p = ctx.foot.pos, c = Math.cos(s.rot), n = Math.sin(s.rot), dx = p.x - s.x, dz = p.z - s.z; return [dx * c - dz * n, dx * n + dz * c]; })()`);
      t.check(`${what}: she can stand by the ball (nothing pushes her off), and ✋ picks it up`, Math.hypot(at[0] - s.rest[0] + 0.2, at[1] - s.rest[1] - 1.1) < 0.5 && /PICK UP THE BALL/.test(await label() || ""), JSON.stringify([s, at, await label()]));
      const r = await shoot(0.3, s.line + 0.2, 0); t.check(`${what}: a shot from the line in the green goes in`, r.made && r.rule, JSON.stringify(r)); await g(`(ctx.ball.debug.game.letGo(), true)`);
    };
    // home: where every run starts
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await U(`ctx.state === "playing"`, "a run")) return; await g(`(ctx.foot.start("droveOff"), true)`); if (!await U(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot at home", 30000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9000), ctx.G.invT = 9999, true)`);
    await t.L(`import("./js/features/world/home.js").then(({ home }) => { const h = home.house, c = __lulu3d.ctx, F = c.foot.debug.F; h.updateWorldMatrix(true, false); const w = h.localToWorld(h.position.clone().set(-5.4, 0, 8)); F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); return [h.visible, home.site]; })`); await play("her garage", "home");
    // Lakewood's townhouses
    if (!await lakewood(true)) return;
    const n = await g(`(ctx.town.debug.S.T.hoops || []).length`); t.check(`Lakewood's garages have hoops (${n})`, n > 3);
    await t.L(`Promise.all([import("./js/features/town/plan.js")]).then(([P]) => { const c = __lulu3d.ctx, q = c.town.debug.S.T.hoops[0], w = P.toWorld(q.x + Math.sin(q.rot) * 5, q.z + Math.cos(q.rot) * 5, {}), F = c.foot.debug.F; F.pos.set(w.x, 0, w.z); F.lulu.obj.position.set(w.x, 0, w.z); F.lulu.obj.rotation.y = P.wH(q.rot) + Math.PI; return true; })`);
    await U(`${G} && ${G}.site && ${G}.site.place === "block"`, "the garage hoop is found", 20000); await play("a townhouse's garage", "garage");
  },
}, SAVES);
