// 🏀 THE HARBOR PARK'S PAINTED COURTS (features/ball/sites.js): four of them, a board at both ends and never a rim. Now a rim, a net, a ball, and Tzipi from Legal.
const { G, D, SAVES, hands } = require("../lib/ball.js"), { hostPage } = require("../lib/party3d.js");
module.exports = Object.assign({
  name: "ballharbor", viewport: { width: 844, height: 390 }, query: "&enable=ball,foot,town,homes,useit,usables,world,atmos,earn,manhattan,chopper",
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
    // the harbor
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await U(`ctx.state === "playing"`, "a run")) return; await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9000), ctx.G.invT = 9999, ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.town.load("manhattan"), true)`); if (!await U(`ctx.town.loaded("manhattan")`, "Manhattan's models", 120000)) return;
    await g(`(ctx.town.enter({ town: "manhattan", exitS: ctx.town.exitOf("manhattan"), speed: 0 }), true)`); if (!await U(`ctx.town.active && ctx.town.id === "manhattan"`, "in Manhattan", 60000)) return; await g(`(ctx.foot.start("droveOff"), true)`); await U(`ctx.state === "footRun" && ctx.foot.phase === "walk"`, "on foot", 30000);
    await t.L(`import("./js/features/manhattan/data.js").then(({ ORIGIN }) => { const F = __lulu3d.ctx.foot.debug.F, x = ORIGIN.x - 271, z = ORIGIN.z - 283 + 4; F.pos.set(x, 0, z); F.lulu.obj.position.set(x, 0, z); return true; })`);
    await U(`${G} && ${G}.site && ${G}.site.place === "harbor"`, "the harbor's court is found", 20000); await play("the harbor park", "harbor");
    await g(`(${G}.force.hour = null, ${G}.force.who = "tzipi", ${G}.askT = 0, true)`); await U(`!!${G}.npc`, "Tzipi from Legal", 20000); await put(3, 7, 5.4, 5.2); await t.frames(20); await t.shot("tzipi");
  },
}, SAVES);
