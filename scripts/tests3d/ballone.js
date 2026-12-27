// 🏀 ONE-ON-ONE WITH THE LOCAL (features/ball): Mrs. Perel stands at Lakewood's court; both sides' baskets count, the ball goes to whoever was scored
// on and out past the line first; walking off ends it.
const { G, D, QUERY, SAVES, hands } = require("../lib/ball.js"), { hostPage } = require("../lib/party3d.js");
module.exports = Object.assign({
  name: "ballone", viewport: { width: 844, height: 390 }, query: QUERY,
  async run(t) {
    const g = t.game, { U, put, label, shoot, at, lakewood } = hands(hostPage(t), k => t.key(k));
    if (!await lakewood() || !await at()) return;
    await t.frames(4);
    await g(`(${G}.force.hour = null, ${G}.force.who = "perel", ${G}.askT = 0, true)`); await U(`${G}.npc && !${G}.g`, "Mrs. Perel is at the court", 30000);
    await put(3.2, 5.4, 4.3, 4.6); await t.frames(10); await t.shot("perel");
    t.check("✋ ONE-ON-ONE WITH MRS. PEREL", /ONE-ON-ONE WITH MRS\. PEREL/.test(await label() || ""), String(await label())); await t.key("e"); await t.frames(3);
    t.check("the game is on, her ball", await g(`${G}.g && ${G}.g.k === 1 && ${G}.g.only === 0`));
    const s1 = await shoot(0, 3.4, 0); t.check("her basket counts", s1.made ? await g(`${G}.g.s[0] === 1`) : true, JSON.stringify(s1) + await g(`JSON.stringify(${G}.g)`));
    await put(2, 6.5); await g(`(${G}.force.npc = 0, true)`); await U(`${G}.mode === "held" && ${G}.by === "npc"`, "the local gets the ball she was scored on with", 20000); await t.frames(20); await t.shot("oneonone");
    await U(`${G}.g && ${G}.g.s[1] > 0`, "…takes it out, comes in, scores", 40000); t.check("the local's basket counts", await g(`${G}.g.s[1] > 0`));
    t.check("…and it's Lulu's ball now, to take out past the line", await g(`${G}.g.b === 0 && ${G}.g.c === 0 && ${G}.g.only === 0`));
    await put(0, 15.5); await g(`(() => { const F = ctx.foot.debug.F; const s = ${G}.site; F.pos.x += Math.sin(s.rot) * 5; F.pos.z += Math.cos(s.rot) * 5; F.lulu.obj.position.copy(F.pos); return true; })()`);
    await U(`!${G}.g`, "she walks off: the game is over", 20000); t.check("walking off ends it, no box to close", await g(`!${G}.g && !ctx.dialogOpen && ctx.state === "footRun"`));
  },
}, SAVES);
