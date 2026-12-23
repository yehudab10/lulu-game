// 📷 WALKING DOWN THE CAR (ci/subway): somebody stands between the lens and her → the lens steps to the side, so she's never behind a coat. SW_DIR = pictures.
const path = require("path"), trip = require("../lib/subway.js");
module.exports = {
  name: "subwaylens", viewport: { width: 844, height: 390 }, query: "&enable=town,useit,foot,homes,atmos,cars,interiors,manhattan,timessq,adspend,qtrain,subway",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), CAR = `__lulu3d.ctx.qtrain.debug.CAR.rt`; if (!await q.midwood()) return;
    await g(`(ctx.subway.debug.acts.DBG.act = "cholent", ctx.qtrain.debug.board("manhattan", "look"), true)`);
    if (!await t.until(`${CAR} && ${CAR}.ready && ${CAR}.data.stage && ${CAR}.data.stage.act`, "in the car", 60000)) return;
    const who = await g(`(() => { const r = ctx.qtrain.debug.CAR.rt, a = r.data.stage.act.at; r.data.up = true; r.luluPose = null; const p = r.people.map(q => q.p.obj).sort((m, n) => Math.hypot(m.position.x - a[0], m.position.z - a[1]) - Math.hypot(n.position.x - a[0], n.position.z - a[1]))[0]; window.__who = p; return [p.position.x, p.position.z]; })()`);
    const bad = [];
    for (const dx of [-0.35, 0, 0.35]) for (const dz of [-1.3, -1.9]) {
      await g(`(() => { const r = ctx.qtrain.debug.CAR.rt, o = r.lulu.obj.position; window.__hold = () => { o.x = ${who[0]} + ${dx}; o.z = ${who[1]} + ${dz}; r.data.focus = null; r.data.up = true; }; const u = r.updateCamera; if (!r.__w) { r.__w = 1; r.updateCamera = (dt, s) => { window.__hold(); u(dt, s); }; } return true; })()`); await t.frames(75);
      const d = await g(`(() => { const r = ctx.qtrain.debug.CAR.rt, c = r.set.camera.position, p = r.lulu.obj.position, w = window.__who.position, k = Math.max(0, Math.min(1, ((w.x - c.x) * (p.x - c.x) + (w.z - c.z) * (p.z - c.z)) / ((p.x - c.x) ** 2 + (p.z - c.z) ** 2))); return Math.hypot(c.x + (p.x - c.x) * k - w.x, c.z + (p.z - c.z) * k - w.z); })()`);
      console.log(`   she ${dx} / ${dz}: ${d.toFixed(2)} m between the line of sight and them`); if (d < 0.36) bad.push([dx, dz, +d.toFixed(2)]);
      if (process.env.SW_DIR) await t.page.screenshot({ type: "jpeg", quality: 84, path: path.join(process.env.SW_DIR, `lens-${dx}-${dz}.jpg`) });
    }
    t.check("nobody stands in front of her", !bad.length, JSON.stringify(bad)); t.check("nothing threw", !(await g(`ctx.qtrain.debug.Q.err`)));
  },
};
