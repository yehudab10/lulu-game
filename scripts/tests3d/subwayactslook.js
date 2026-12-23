// 📸 THE PEOPLE ON THE TRAIN, photographed + looked at (ci/subway step 3): each scene of acts-data.js on the way to Manhattan, car after car.
// SW_SHOTS=1 writes subway-act-<id>-<side|upright>.jpg (SW_UPRIGHT=1, SW_ONLY=<regex on the id>, SW_TALK=1 = with the question up, SW_DIR).
const path = require("path"), trip = require("../lib/subway.js");
const SHOTS = !!process.env.SW_SHOTS, UP = !!process.env.SW_UPRIGHT, ONLY = process.env.SW_ONLY ? new RegExp(process.env.SW_ONLY) : null, OUT = process.env.SW_DIR || path.join(__dirname, "..", "..", "3d", "docs", "qa");
module.exports = {
  name: "subwayactslook", viewport: UP ? { width: 390, height: 844 } : { width: 960, height: 540 }, deviceScaleFactor: +process.env.SW_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,useit,foot,homes,atmos,cars,interiors,manhattan,timessq,adspend,qtrain,subway",
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: process.env.SW_TIER || "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, q = trip(t), CAR = `__lulu3d.ctx.qtrain.debug.CAR.rt`;
    if (!await q.midwood()) return;
    const ids = (await g(`ctx.subway.debug.acts.ACTS.map(a => a.id)`)).filter(id => !ONLY || ONLY.test(id)).slice(0, SHOTS || ONLY ? 99 : 3); let first = true;
    for (const id of ids) {
      await g(first ? `(ctx.subway.debug.acts.DBG.act = "${id}", ctx.qtrain.debug.board("manhattan", "look"), true)` : `(() => { ctx.subway.debug.acts.DBG.act = "${id}"; const Q = ctx.qtrain.debug.Q; Q.car++; Q.hop = { t: 1, said: 9, ready: true }; window.__old = ctx.qtrain.debug.CAR.rt; window.__old.leave(); return true; })()`); 
      if (!await t.until(`${CAR} && ${CAR} !== window.__old && ${CAR}.ready && ${CAR}.data.stage && ${CAR}.data.stage.act && ${CAR}.data.stage.act.id === "${id}"`, "with " + id, 60000)) return t.check(id, false, await g(`ctx.qtrain.debug.Q.err`));
      first = false; await g(`(() => { const r = ctx.qtrain.debug.CAR.rt; r.data.up = false; r.luluPose = { sit: true }; return true; })()`);
      await t.until(`${CAR}.data.stage.T > 3.6`, id + " speaks", 30000);
      if (process.env.SW_TALK) { await g(`(ctx.qtrain.debug.CAR.rt.hots.find(h => h.id === "act").action(), true)`); await t.frames(70); }
      await t.frames(4); if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 84, path: path.join(OUT, `subway-act-${id}-${UP ? "upright" : "side"}.jpg`) });
      if (process.env.SW_TALK) await t.L(`import("./js/core/dialog.js").then(m => (m.closeDialog(), true))`);
      t.check(id, !(await g(`ctx.qtrain.debug.Q.err`)));
    }
  },
};
