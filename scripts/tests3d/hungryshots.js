// 🍽️ Pictures of Seconds on the real clock (features/hungry). Does nothing unless HUNGRY_SHOTS=<dir>; HUNGRY_PART = street | arrive | table | soup |
// spoon | chute; HUNGRY_UP=1 upright; HUNGRY_TIER = low | medium | high; HUNGRY_FROM = the first picture's step.
const H = require("../lib/hungry.js"), PART = process.env.HUNGRY_PART || "";
module.exports = Object.assign(H.setup("hungryshots", !!H.SHOTS), {
  async run(t) {
    if (!H.SHOTS) return t.check("no pictures asked for", true);
    const { g, D, HG, RT, B, W, snap, tapDlg, err, until, stage, Z, Z2, near } = await H.start(t, true);
      const series = async (name, w, ms, gap = 45) => { let k = 0; const t0 = Date.now(); while (Date.now() - t0 < ms && !await t.L(w)) { await t.frames(gap); await snap(name + String(k++).padStart(2, "0")); await err(name); if (await g(`!!ctx.dialogOpen`)) { await tapDlg(0); await t.frames(2); await tapDlg(0); } } };
      if (PART === "street") { await near(); await t.frames(60); await snap("street"); return; }
      if (PART === "arrive") { await stage("arrive"); await series("arrive", `${W}${B}.phase === "look"`, 200000); await t.frames(60); await snap("arrive-free"); return; }
      if (PART === "table") { await stage("thirteen"); await series("table", `(${W}ctx.hungry.cur || {}).step === "soup"`, 300000, 30); return; }
      if (PART === "soup") { await stage("soup", { gone: Z }, { take: 0.9, give: { nochum: 0.3 } }); await series("soup", `(${W}ctx.hungry.cur || {}).step === "parlor"`, 420000, 50); return; }
      if (PART === "spoon") { await stage("spoon", { gone: Z2 }, { ring: true, hers: "perel" }); await series("spoon", `(${W}ctx.hungry.cur || {}).step === "after" || !${W}ctx.hungry.cur`, 300000, 30); return; }
      if (PART === "chute") { await stage("soup", { gone: Z }, { take: 0.7, give: { nochum: 0.6 } }, true); await until(`${W}${B}.phase === "table" && ${W}${D}.LOG.some(l => l.k === "soup")`, "her bowl"); await g(`(${HG}.fast = false, true)`); await series("chute", `!${W}ctx.hungry.cur`, 200000, 30); return; }
  },
});
