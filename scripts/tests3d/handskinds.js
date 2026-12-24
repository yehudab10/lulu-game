// 🙌 EVERY MOMENT, ONE AFTER THE OTHER (features/hands/street.js): the couch, the car on its roof, the kugel cart, the dance floor, the pickle. Each is built, one person alone does it with her
// hands on it all the way, the model ends where it should, and it's gone from memory when she walks off. HK=<id>,… for some of them.
const { hostPage } = require("../lib/party3d.js"), K = require("../lib/hands.js"), H = K.H;
const IDS = (process.env.HK || "couch,flipped,kugel,floor,pickle").split(",");
module.exports = {
  name: "handskinds", viewport: { width: 390, height: 844 }, query: K.Q("&mp=0"), save2d: K.SAVE("Shoulder"), save3d: K.SAVE3D,
  async run(t) {
    const A = hostPage(t), g = t.game; A.label = "A"; await K.town(A, false); await t.L(`import("./js/core/ctx.js").then(m => { window.__m = []; m.on("hands:moment", e => __m.push([e.moment, e.mine, e.n])); return true; })`); await K.play(A, 3); let n = 1;
    for (const id of IDS) {
      const o = await K.force(A, id, 6, ++n); if (!t.check(`${id}: there's a place for it`, !!o)) continue; await K.stand(A, -1.5, -8); await t.until(`[...__lulu3d.${H}.MO.up.values()].some(M => M.m.id === "${id}" && M.h$ && M.h$.pose)`, `${id} is there`, 60000); await t.frames(25);
      const th = await g(`[...${H}.THINGS.keys()][0]`), h = `ctx.hands.get("${th}")`; await K.stand(A, -1.6, -4.4); await t.frames(20); if (!t.check(`${id}: she takes hold`, await g(`${h}.join(0)`))) continue;
      await t.until(`!__lulu3d.${h} || __lulu3d.${h}.p > 0.45`, `${id}: half way`, 90000); const at = await g(`(() => { const T = ${h}._T, w = T.pose, F = ctx.foot.debug.F, gr = T.grips[ctx.hands.debug.V.me.grip], c = Math.cos(w.h), s = Math.sin(w.h); return { off: +Math.hypot(F.pos.x - (w.x + gr.x * c + gr.z * s), F.pos.z - (w.z - gr.x * s + gr.z * c)).toFixed(2), act: F.lulu.acting }; })()`);
      t.check(`${id}: her hands stay on it while it moves`, at.off < 0.35 && at.act === "hands", JSON.stringify(at)); await t.shot(id); await t.until(`__m.some(m => m[0] === "${id}")`, `${id}: one person does it`, 120000); await t.frames(75); await t.shot(id + "-end");
      t.check(`${id}: it was her, and she's free`, await g(`__m.some(m => m[0] === "${id}" && m[1] === true && m[2] === 1) && ctx.foot.phase === "walk"`));
      if (id === "couch") { const y = await g(`(() => { const T = ctx.hands.debug.THINGS.values().next().value, F = ctx.foot.debug.F; return T ? { y: +F.y.toFixed(2), drawn: +F.lulu.obj.position.y.toFixed(2), floor: +T.o.floor(F.pos.x, F.pos.z).toFixed(2), air: !!F.air } : null; })()`); t.check("couch: she stands on the ramp, not in it", y && Math.abs(y.drawn - y.floor) < 0.25, JSON.stringify(y)); }
      const key = await g(`[...${H}.MO.up.keys()][0]`); await g(`(${H}.clear("${key}"), 1)`);
    }
    await g(`(${H}.MO.force = { rest: true }, 1)`); await t.frames(40); t.check("nothing left behind", await g(`${H}.THINGS.size === 0 && ${H}.MO.up.size === 0 && !document.querySelector(".mhands")`));
  },
};
