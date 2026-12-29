// Story Mode, the race over the roof (features/story/play/roofs.js): whoever plays sees herself. In every picture of the run Shappira is inside the frame, upright and sideways, for somebody who runs well, one who only pushes and one who does nothing; and whoever speaks at the start is in the picture too.
module.exports = {
  name: "storyrace", viewport: { width: 390, height: 844 }, touch: true, query: "&story=1", save3d: { settings: { quality: "low" } },
  async run(t) {
    const K = require("../lib/story.js")(t);
    for (const [w, h] of [[390, 844], [844, 390]]) { const how = w < h ? "upright" : "sideways"; await t.page.setViewportSize({ width: w, height: h });
      for (const who of ["hops", "pushes", "nothing"]) {
        await K.open("&map=jerusalem2&scene=race", null); await K.L(`(() => { const S = __story; window.__in = id => { const G = S.G, C = G.camera.cam, o = (id === "her" ? G.her.p : G.folk.get(id).p).obj.position; C.updateMatrixWorld(); C.updateProjectionMatrix(); return [0.35, 1.05].map(y => { const v = new G.THREE.Vector3(o.x, o.y + y, o.z).project(C); return v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.97 ? 1 : 0; }); }; return 1; })()`);
        if (who === "hops") { await K.until(`/carries/.test(__story.talk.text || __story.talk.asideText || "")`, "Miriam says it", 60); const m = await K.L(`[...__in("miriam"), ...__in("her")]`); t.check(`${how}: whoever says "Last one down" is in the picture, and so is the other one`, m.every(Boolean), JSON.stringify(m)); }
        await K.play(`__story.G && __story.G.toy && __story.fade === 0`, "the race", 60, { tell: 4 });
        const r = await K.L(`(async () => { let n = 0, out = [], run = 0, worst = 0; for (; n < 1500 && __story.G.toy && !(__story.G.toy.phase === "over"); n++) { const S = __story.G.toy; __pad.axes[0] = 0; __pad.axes[1] = ${who === "nothing" ? 0 : -1}; __btn(0, ${who === "hops" ? "n % 40 < 9 ? 1 : 0" : "0"}); await __story.step(1, -1); const q = __in("her"); if (q[0] + q[1] < 2) { run++; worst = Math.max(worst, run); if (out.length < 8 && run === 1) out.push([+S.t.toFixed(1), +S.me.s.toFixed(1), ...q]); } else run = 0; } __btn(0, 0); __pad.axes[1] = 0; return { n, out, worst, over: __story.G.toy && __story.G.toy.phase, err: String(__story.T.err || "") }; })()`);
        t.check(`${how}, whoever ${who}: she is in every picture of the run`, r.n > 100 && !r.out.length && r.over === "over" && !r.err, JSON.stringify(r));
      } }
  },
};
