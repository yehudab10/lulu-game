// 📖 HAR HABAYIS IN GRAY (map `mountwalk`: 3d/docs/story/places/2-jerusalem/mount.py): she walks from the lower town up the broad stairs, through the dark passage, out into the court, round to the east, through the women's court and up the
// fifteen steps into Nikanor's gate, and never needs carrying; every camera holds, on its side and upright (--shots: a picture of each). Inside the budget, nothing left behind.
const lib = require("../lib/story.js");
module.exports = {
  name: "storymountwalk", fast: false, viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = lib(t), rows = []; await K.open("", null); const only = process.env.MOUNT_ONLY;
    if (!only) { await K.L(`(__story.go("mountwalk", { map: "mountwalk", scene: "up" }), 1)`); if (await K.until(`__story.at === "mountwalk/up" && __story.fade < 0.5`, "up opens", 60)) { const ok = await K.play(`__story.at !== "mountwalk/up" || __story.menu.open`, "up: walked", 420), h = await K.L(`__bot.log.filter(l => /Take me there/.test(l[2] || "")).length`); if (ok) t.check("up: she finds her own way", h === 0, `carried ${h} times`); } }
    const see = (await K.L(`import("/3d/js/features/story/mountwalk/script.js").then(m => Object.keys(m.default.scenes).filter(s => s.startsWith("see_")))`)).filter(s => !only || only.split(",").includes(s.slice(4)));
    for (const [w, h, side] of [[844, 390, "side"], [390, 844, "up"]]) {
      await t.page.setViewportSize({ width: w, height: h });
      for (const s of see) { await K.L(`(__story.go("mountwalk", { map: "mountwalk", scene: "${s}" }), 1)`); if (!await K.until(`__story.at === "mountwalk/${s}" && __story.fade < 0.05`, `${s} opens (${side})`, 60)) continue; await K.step(6, -1); await K.step(1);
        const r = await K.L(`(() => { __story.cur.draw(); const i = __story.renderer.info.render, c = __story.cur.camera; return [i.calls, i.triangles, c.held]; })()`); rows.push([s, side, ...r]); t.check(`${s} ${side}: the camera is held`, r[2]); await K.shot(`${s}-${side}`); }
    }
    t.check("inside the budget", rows.every(r => r[2] <= 120 && r[3] < 150000), JSON.stringify(rows.sort((a, b) => b[2] - a[2])[0])); t.check("nothing left behind, no trouble", await K.L(`!__story.T.trouble && !__story.T.swept.length && !__story.T.left && !__story.T.err`), await K.L(`[__story.T.trouble, __story.T.err, __story.T.swept.slice(0, 4)].join()`));
  },
};
