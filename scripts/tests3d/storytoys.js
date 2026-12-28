// Story Mode: the toys of Jerusalem in gray (features/story/toys, &map=toys). Every one of them starts, is played badly, left alone, walked away from, and always goes on: to "Once more?".
module.exports = {
  name: "storytoys", viewport: { width: 390, height: 844 }, touch: true, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), P = { "does nothing": "0,0,0", "only holds": "0,0,1", "leaves": "0,1,0" };
    for (const scene of ["ladder", "oven", "stones", "cellar"]) for (const [how, v] of Object.entries(P)) {
      await K.open(`&map=toys&scene=${scene}`, null); if (!(await K.until("__story.G && __story.G.toy && __story.fade === 0", `${scene}: it's there`, 60))) continue;
      const r = await K.L(`(async () => { const [x, y, d] = [${v}]; __pad.axes[0] = x; __pad.axes[1] = y; __btn(0, d); let n = 0; for (; n < 4200 && __story.G.toy; n += 5) await __story.step(5, -1); __pad.axes[0] = __pad.axes[1] = 0; __btn(0, 0); const over = !__story.G.toy; await __story.step(60, -1); return { over, s: Math.round(n / 30), slips: __story.T.slips, err: String(__story.T.err || "") }; })()`);
      t.check(`${scene}, whoever ${how}: ${how === "only holds" ? "nothing breaks" : "it goes on"}`, (r.over || how === "only holds") && !r.err && !r.slips.length && (how !== "leaves" || r.s < 14), JSON.stringify(r));
    }
  },
};
