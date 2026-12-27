// 📐 THE PLACES' TABLE ON THE STAGE (features/story/table.js; map `segovia` = chapter 3's measures in gray): all seven pieces open, she walks from spot to spot on ground that falls, never through it, never a step she couldn't take; inside the budget; nothing left behind.
const lib = require("../lib/story.js"), fs = require("fs"), path = require("path");
module.exports = {
  name: "storytable", fast: false, viewport: { width: 640, height: 320 }, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = lib(t), P = ["quarter", "house", "uphill", "sol", "hill", "road", "border"]; const T = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../3d/assets/story/spain/graybox.json"), "utf8")); t.check("the table has its seven pieces, each with a ground", P.every(p => T.pieces.some(q => q.id === p && q.ground)));
    await K.open("", null); const rows = [];
    for (const p of P) {
      await K.L(`(__story.go("segovia", { map: "segovia", scene: "${p}" }), 1)`); if (!await K.until(`__story.at === "segovia/${p}" && __story.fade < 0.5`, `${p} opens`, 40)) continue;
      await K.L(`(() => { const S = __story, H = S.G.her; window.__walk = { max: 0, off: 0, y: H.y, x: H.x, z: H.z, far: 0 }; const u = S.cur.update; S.cur.update = (dt, P) => { u(dt, P); const W = window.__walk, d = Math.hypot(H.x - W.x, H.z - W.z); if (d < 0.5) { W.max = Math.max(W.max, Math.abs(H.y - W.y)); W.far += d; } W.y = H.y; W.x = H.x; W.z = H.z; }; })()`); await K.step(60, -1); await K.step(1); await K.shot(p); const r = await K.L(`(() => { __story.cur.draw(); const i = __story.renderer.info.render; return [i.calls, i.triangles]; })()`);
      const n = await K.L(`__bot.log.filter(l => /Take me there/.test(l[2] || "")).length`), ok = await K.play(`__story.at !== "segovia/${p}" || __story.menu.open`, `${p}: walked`, 200), w = await K.L(`window.__walk`), help = await K.L(`__bot.log.filter(l => /Take me there/.test(l[2] || "")).length`) - n; rows.push([p, ...r, +w.far.toFixed(0), +w.max.toFixed(2), help]); if (ok) t.check(`${p}: no step she couldn't take`, w.max <= 0.45, `${w.max.toFixed(2)} m`);
    }
    console.log("      piece, draws, triangles, metres walked, highest step, times carried\n      " + rows.map(r => r.join(" · ")).join("\n      ")); t.check("inside the budget", rows.every(r => r[1] <= 90 && r[2] < 110000)); t.check("nothing left behind, no trouble", await K.L(`!__story.T.trouble && !__story.T.swept.length && !__story.T.left && !__story.T.err`), await K.L(`[__story.T.trouble, __story.T.swept.slice(0, 4)].join()`));
  },
};
