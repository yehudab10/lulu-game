// 📖 YERUSHALAYIM IN GRAY (map `jerusalemwalk`: the places session's table, 3d/docs/story/places/2-jerusalem/): she walks all six places from spot to spot, the bakery, the roof, the lane down to the great wall, the drain, the bank, the field, and never needs carrying;
// every camera of the table holds, on its side and upright (with --shots: a picture of each). Inside the budget, nothing left behind. On the hill hangs a blank card, on purpose: a painted picture later, never a shape.
const lib = require("../lib/story.js");
module.exports = {
  name: "storyjerusalemwalk", fast: false, viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = lib(t), rows = []; await K.open("", null);
    for (const s of ["home", "roof", "way", "under", "bank", "field"]) {
      await K.L(`(__story.go("jerusalemwalk", { map: "jerusalemwalk", scene: "${s}" }), 1)`); if (!await K.until(`__story.at === "jerusalemwalk/${s}" && __story.fade < 0.5`, `${s} opens`, 40)) continue;
      const helped = () => K.L(`__bot.log.filter(l => /Take me there/.test(l[2] || "")).length`), n = await helped(), ok = await K.play(`__story.at !== "jerusalemwalk/${s}" || __story.menu.open`, `${s}: walked`, 200), h = await helped() - n; if (ok) t.check(`${s}: she finds her own way`, h === 0, `carried ${h} times`);
    }
    const see = await K.L(`import("/3d/js/features/story/jerusalemwalk/script.js").then(m => Object.keys(m.default.scenes).filter(s => s.startsWith("see_")))`);
    for (const [w, h, side] of [[844, 390, "side"], [390, 844, "up"]]) {
      await t.page.setViewportSize({ width: w, height: h });
      for (const s of see) { await K.L(`(__story.go("jerusalemwalk", { map: "jerusalemwalk", scene: "${s}" }), 1)`); if (!await K.until(`__story.at === "jerusalemwalk/${s}" && __story.fade < 0.05`, `${s} opens (${side})`, 40)) continue; await K.step(20, -1); await K.step(1);
        const r = await K.L(`(() => { __story.cur.draw(); const i = __story.renderer.info.render, c = __story.cur.camera; return [i.calls, i.triangles, c.held]; })()`); rows.push([s, side, ...r]); t.check(`${s} ${side}: the camera is held`, r[2]); await K.shot(`${s}-${side}`); }
    }
    t.check("inside the budget", rows.every(r => r[2] <= 120 && r[3] < 110000), JSON.stringify(rows.sort((a, b) => b[2] - a[2])[0])); t.check("nothing left behind, no trouble", await K.L(`!__story.T.trouble && !__story.T.swept.length && !__story.T.left && !__story.T.err`), await K.L(`[__story.T.trouble, __story.T.err, __story.T.swept.slice(0, 4)].join()`));
  },
};
