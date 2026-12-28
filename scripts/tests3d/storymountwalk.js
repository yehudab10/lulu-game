// 📖 HAR HABAYIS IN GRAY (map `mountwalk`: 3d/docs/story/places/2-jerusalem/mount.py): she walks from the lower town up the broad stairs, through the dark passage, out into the court, round to the east, through the women's court and up the
// fifteen steps into Nikanor's gate, to the gold plates, and by night up to the gallery and down again, and never needs carrying; every camera holds, on its side and upright (--shots: a picture of each). Inside the budget, nothing left behind.
const lib = require("../lib/story.js");
module.exports = {
  name: "storymountwalk", fast: false, viewport: { width: 844, height: 390 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = lib(t), rows = [], mem = []; await K.open("", null); const only = process.env.MOUNT_ONLY;
    if (!only) for (const s of ["up", "gold", "gallery"]) {
      await K.L(`(__story.go("mountwalk", { map: "mountwalk", scene: "${s}" }), 1)`); if (!await K.until(`__story.at === "mountwalk/${s}" && __story.fade < 0.5`, `${s} opens`, 60)) continue;
      const helped = () => K.L(`__bot.log.filter(l => /Take me there/.test(l[2] || "")).length`), n = await helped();
      if (s === "gallery") { if (await K.play(`__story.at !== "mountwalk/gallery" || __story.cur.G.her.y > 7.8`, "gallery: up the stairs", 120)) t.check("gallery: she stands up there", await K.L(`__story.at === "mountwalk/gallery" && Math.abs(__story.cur.G.her.y - 7.87) < 0.1`), await K.L(`String(__story.cur.G.her.y)`)); }
      const ok = await K.play(`__story.at !== "mountwalk/${s}" || __story.menu.open`, `${s}: walked`, 420), h = await helped() - n; if (ok) t.check(`${s}: she finds her own way`, h === 0, `carried ${h} times`);
    }
    const see = (await K.L(`import("/3d/js/features/story/mountwalk/script.js").then(m => Object.keys(m.default.scenes).filter(s => s.startsWith("see_")))`)).filter(s => !only || only.split(",").includes(s.slice(4)));
    for (const [w, h, side] of [[844, 390, "side"], [390, 844, "up"]]) {
      await t.page.setViewportSize({ width: w, height: h });
      for (const s of see) { await K.L(`(__story.go("mountwalk", { map: "mountwalk", scene: "${s}" }), 1)`); if (!await K.until(`__story.at === "mountwalk/${s}" && __story.fade < 0.05`, `${s} opens (${side})`, 60)) continue; await K.step(6, -1); await K.step(1);
        const r = await K.L(`(() => { __story.cur.draw(); const i = __story.renderer.info.render, c = __story.cur.camera; return [i.calls, i.triangles, c.held]; })()`); rows.push([s, side, ...r]); t.check(`${s} ${side}: the camera is held`, r[2]); if (side === "side") { const m = await K.L(`(() => { const m = __story.ledger.sum("mountwalk"); return [m.tex, m.geo]; })()`); mem.push([s, ...m]); } await K.shot(`${s}-${side}`); }
    }
    t.check("inside the budget", rows.every(r => r[2] <= 120 && r[3] < 150000), JSON.stringify(rows.sort((a, b) => b[2] - a[2])[0])); t.check("memory: 90 MB of pictures, 30 MB of shapes", mem.every(m => m[1] <= 90 && m[2] <= 30), JSON.stringify(mem.sort((a, b) => b[1] + b[2] - a[1] - a[2])[0])); t.check("nothing left behind, no trouble", await K.L(`!__story.T.trouble && !__story.T.swept.length && !__story.T.left && !__story.T.err`), await K.L(`[__story.T.trouble, __story.T.err, __story.T.swept.slice(0, 4)].join()`));
  },
};
