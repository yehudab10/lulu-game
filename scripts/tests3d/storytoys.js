// Story Mode: the toys of Jerusalem in gray (features/story/toys, &map=toys). Every one of them starts, is played badly, left alone, walked away from, and always goes on: to "Once more?".
module.exports = {
  name: "storytoys", viewport: { width: 390, height: 844 }, touch: true, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t), P = { "does nothing": "0,0,0", "only holds": "0,0,1", "leaves": "0,1,0" };
    for (const scene of ["ladder", "oven", "stones", "cellar", "roofs", "bed"]) for (const [how, v] of Object.entries(scene === "bed" ? { "does nothing": "0,0,0", "only holds": "0,0,1", "only runs": "0,-1,0" } : P)) {      // (the stream bed is danger, not a toy: nobody walks out of it)
      await K.open(`&map=toys&scene=${scene}`, null); if (!(await K.until("__story.G && __story.G.toy && __story.fade === 0", `${scene}: it's there`, 60))) continue;
      const r = await K.L(`(async () => { const [x, y, d] = [${v}]; __pad.axes[0] = x; __pad.axes[1] = y; __btn(0, d); let n = 0; for (; n < 4200 && __story.G.toy; n += 5) await __story.step(5, -1); __pad.axes[0] = __pad.axes[1] = 0; __btn(0, 0); const over = !__story.G.toy; await __story.step(60, -1); return { over, s: Math.round(n / 30), slips: __story.T.slips, err: String(__story.T.err || "") }; })()`);
      t.check(`${scene}, whoever ${how}: ${how === "only holds" ? "nothing breaks" : "it goes on"}`, (r.over || how === "only holds") && !r.err && !r.slips.length && (how !== "leaves" || r.s < 14), JSON.stringify(r));
    }
    // the word in the corner: from the second round on, for a finger · "Tap instead of holding" · whoever only ever throws and takes nothing
    for (const scene of ["ladder", "oven", "stones", "roofs"]) { await K.open(`&map=toys&scene=${scene}`, null); await K.until("__story.G && __story.G.toy && __story.fade === 0", `${scene}: once more`, 60);
      const r = await K.L(`(async () => { const E = document.getElementById("enough"), was = E.hidden; let n = 0; for (; n < 3600 && E.hidden && __story.G.toy; n += 5) { __pad.axes[0] = 0.4 * Math.sin(n / 9); __pad.axes[1] = ${scene === "roofs" ? -1 : 0}; __btn(0, n % 60 < 25 ? 1 : 0); await __story.step(5, -1); } __btn(0, 0); __pad.axes[0] = __pad.axes[1] = 0; const b = E.getBoundingClientRect(), seen = !E.hidden; E.click(); let m = 0; for (; m < 240 && __story.G.toy; m += 5) await __story.step(5, -1); return { was, seen, w: Math.round(b.width), h: Math.round(b.height), over: !__story.G.toy, gone: E.hidden, toy: document.body.classList.contains("toy"), err: String(__story.T.err || "") }; })()`);
      t.check(`${scene}: "That's enough" stands in the corner after the first round, and is enough`, r.was && r.seen && r.w >= 90 && r.h >= 44 && r.over && r.gone && !r.toy && !r.err, JSON.stringify(r)); }
    const m = await t.page.evaluate(async () => { const { makeStones } = await import("/3d/js/features/story/toys/stones.js"), S = makeStones({ seed: 4 }); let n = 0; for (let T = 0; T < 30; T += 1 / 30) for (const e of S.step(1 / 30, { down: T % 0.4 < 0.2 })) if (e[0] === "caught" && !e[1]) n++; return n; }); t.check("stones: nine empty throws come soon enough, and then it's Miriam's turn", m > 9, m);
  },
};
