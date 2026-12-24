// 🍽️ Pictures of Seconds on the real clock (features/hungry). Does nothing unless HUNGRY_SHOTS=<dir>; HUNGRY_PART = street | arrive | table | soup |
// spoon | point | chute; HUNGRY_UP=1 upright; HUNGRY_TIER = low | medium | high; HUNGRY_FROM = the first picture's step.
const H = require("../lib/hungry.js"), PART = process.env.HUNGRY_PART || "";
module.exports = Object.assign(H.setup("hungryshots", !!H.SHOTS), {
  async run(t) {
    if (!H.SHOTS) return t.check("no pictures asked for", true);
    const { g, D, HG, RT, B, W, snap, tapDlg, err, until, stage, Z, Z2, near } = await H.start(t, true);
      const cost = async k => { const r = await g(`(() => { const I = ctx.renderer.info, a = I.autoReset; I.autoReset = false; I.reset(); ctx.renderer.render(${RT}.set.scene, ${RT}.set.camera); const o = { draws: I.render.calls, tris: I.render.triangles }; I.autoReset = a; return o; })()`); t.check(`cost ${k}`, true, JSON.stringify(r)); };
      const series = async (name, w, ms, gap = 45) => { let k = 0; const t0 = Date.now(); while (Date.now() - t0 < ms && !await t.L(w)) { await t.frames(gap); await snap(name + String(k++).padStart(2, "0")); await err(name); if (await g(`!!ctx.dialogOpen`)) { await tapDlg(0); await t.frames(2); await tapDlg(0); } } };
      if (PART === "street") { await near(); await t.until(`${W}ctx.hungry.debug.street.p`, "Mr. Swain", 30000); await near(); await g(`(() => { const a = ${D}.street.at, p = ctx.foot.pos; ctx.cam.free.yaw = Math.atan2(a.x - p.x, a.z - p.z) + 0.5; return 1; })()`); await t.frames(90); await snap("street"); await g(`(${D}.talk(), true)`); await t.frames(70); await snap("street2"); return; }
      if (PART === "arrive") { await stage("arrive"); await series("arrive", `${W}${B}.phase === "look"`, 200000); await t.frames(60); await snap("arrive-free"); await cost("parlor"); await g(`(${RT}.lulu.obj.position.set(-1.2, 0, -8.4), true)`); await t.frames(60); await snap("arrive-free2"); return; }
      if (PART === "table") { await stage("thirteen"); await t.frames(60); await cost("table"); await series("table", `(${W}ctx.hungry.cur || {}).step === "soup"`, 300000, 30); return; }
      if (PART === "soup") { await stage("soup", { gone: Z }, { take: 0.9, give: { nochum: 0.3 } }); await series("soup", `(${W}ctx.hungry.cur || {}).step === "parlor"`, 420000, 50); return; }
      if (PART === "spoon") { await stage("spoon", { gone: Z2 }, { ring: true, hers: "perel" }); await series("spoon", `(${W}ctx.hungry.cur || {}).step === "after" || !${W}ctx.hungry.cur`, 300000, 30); return; }
      if (PART === "point") { await stage("spoon", { gone: Z2, trust: { rivka: 3, malka: 3, lazer: 2 }, sp: { where: "tamar", seen: [], told: [], asked: {}, blamed: {}, owned: false } }, { ring: true, hers: "tamar" }); await until(`${W}${B}.phase === "vote"`, "vote"); await cost("vote"); await series("point", `(${W}ctx.hungry.cur || {}).step === "after" || !${W}ctx.hungry.cur`, 300000, 30); await series("pointafter", `!${W}ctx.hungry.cur`, 100000, 40); return; }
      if (PART === "chute") { await stage("soup", { gone: Z }, { take: 0.7, give: { nochum: 0.6 } }, true); await until(`${W}${B}.phase === "table" && ${W}${D}.LOG.some(l => l.k === "soup")`, "her bowl"); await g(`(${HG}.fast = false, true)`); await series("chute", `!${W}ctx.hungry.cur`, 200000, 30); return; }
  },
});
