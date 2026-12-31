// Story Mode, 6.6 B: five people on a rope (features/fivemin/rope.js, ropeset.js), opened by itself (try=rope). Pieces of one scene, each in a small file of its own.
// Always: nobody who's drawn is nearer to the lens than 0.6 m, nobody of the five gets wetter than the ankles, and the button is only there when it does something.
const PARTS = {
  // the key; then he gets up; and one after the other they climb down and take the rope
  set: { from: "roof", async run(t, k) {
    await k.until("N.log.includes('no')", "he's on his feet", 40000); await k.until("N.log.includes('first') && N.shot === 'out'", "he climbs down", 20000); await k.until("N.log.includes('third')", "then the cake, then Bubbe, in the same picture", 20000); t.check("…all of it", (await k.get("N.log.filter(q => /^(out|front|ankles)$/.test(q)).join()")) === "out"); await k.until("N.phase === 'walk'", "they go", 20000);
    t.check("five on the rope, four who hold it", await k.get("N.five.every(p => p.holds) && N.held.every(p => p.holds) && N.r1.m.visible && N.r2.m.visible")); await k.until("N.pace > 0.4 && !N.dark", "in her light", 8000); await k.until("N.log.includes('above')", "seen from up there", 30000); } },
  // halfway; nobody touches anything
  alone: { from: "half", async run(t, k) {
    await k.until("N.log.includes('off')", "a wave, and the light slides off the road", 30000); t.check("Bubbe has gone ahead, right behind him", (await k.get("N.five.map(p => p.key).join()")) === "zaidy,bubbe,leibish,bathrobe,fraidy");
    await k.until("N.phase === 'hello' && N.dark && N.pace < 0.1", "in the dark they stand still, all of them", 20000); await k.until("N.log.includes('hello by itself')", "long, short, short, by itself", 15000); await k.until("N.honked && N.phase === 'walk' && !N.dark && N.pace > 0.3", "the light's back, and they go on", 12000); await k.until("N.log.includes('toward')", "the door, over there", 30000); } },
  // the horn by hand
  hello: { from: "half", async run(t, k) {
    await k.until("N.phase === 'hello' && N.want", "halfway, a hand", 60000); await k.press(); await k.until("N.log.includes('hello')", "hello", 4000); await k.until("N.horn && N.horn.on", "the horn", 3000); await k.until("N.honked", "long, short, short", 6000); await k.until("!N.dark", "the light's back", 4000); } },
  // the door, the window, the small light, the front seat; and a finger
  door: { from: "door", async run(t, k) {
    await k.until("N.log.includes('him')", "three knocks", 30000); await k.until("N.beam.dark", "the light goes out to sea, and out", 40000); await k.until("N.open > 0.8 && N.who.mirel.f.obj.visible", "the door", 30000); await k.until("N.shot === 'window'", "from the car: a small window", 40000);
    t.check("six of them, standing up", (await k.get("[...N.five, N.who.mirel].filter(p => p.f.obj.visible && !p.sits).length")) === 6); await k.until("N.lamp.visible && N.shot === 'comes'", "a small light comes", 30000); await k.until("N.shot === 'both'", "and gets in, in the front", 60000); await k.until("N.log.includes('finger') && N.hung && N.lamp.visible", "the lamp stays on the car", 12000); await k.until("N.over", "over", 20000);
    t.check("what was said", (await k.said()).join().endsWith("itsmendel6,lettingwetin,yousaidfive,iknowisaid,whohasbunim"), (await k.said()).join()); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, only = process.env.FIVE || "";
    for (const p of parts) if (!only || only.split(",").includes(p)) {
      const P = PARTS[p]; await t.page.goto(`${origin}/3d/storymode.html?test&storymode=1&try=rope&from=${P.from}`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'smRope'", p + ": it opens by itself", 120000)) return;
      await t.page.evaluate(async () => {
        const at = "/3d/js/features/fivemin/", M = await import(at + "rope.js"), G = await import(at + "guard.js"), T = await import(at + "talk.js"), C = await import("/3d/js/core/ctx.js"), W = window.__K = { M: M.rope, near: 9, who: "", n: 0, wet: 0, bad: "", calls: 0, tri: 0, said: () => T.log.slice() };
        C.hook("prerenderView", (dt, cam) => { const N = W.M.st; if (!N || !C.ctx.view) return; W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(C.ctx.view.scene)) { if ((f.gone || 0) > 0.5) continue; f.obj.updateMatrixWorld(true); /* (as it will be drawn, not as it was) */ const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = f.def.name + " in " + N.shot + " " + N.st.toFixed(2) + " s; they " + [f.obj.position.x, f.obj.position.z].map(v => v.toFixed(2)) + ", lens " + [cam.position.x, cam.position.y, cam.position.z].map(v => v.toFixed(2)); } }
          for (const q of N.five) if (q.y > -0.01) W.wet = Math.max(W.wet, N.P.deep - q.y); if (N.want && N.phase !== "hello") W.bad = N.phase + " " + N.shot; if (N.t > 1) { const r = C.ctx.renderer.info.render; W.calls = Math.max(W.calls, r.calls); W.tri = Math.max(W.tri, r.triangles); } });
      });
      const wrap = js => `(() => { const N = window.__K.M.st; if (!N) return null; return ${js}; })()`, k = { get: js => t.L(wrap(js)), until: (js, what, ms = 15000) => t.until(wrap(js), what, ms), press: () => t.page.keyboard.press("KeyE"), said: () => t.L("window.__K.said()") };
      await P.run(t, k); const w = await t.L("({ near: __K.near, who: __K.who, n: __K.n, wet: __K.wet, bad: __K.bad, calls: __K.calls, tri: __K.tri })"); t.check(p + ": nobody nearer to the lens than 0.6 m", w.n > 40 && w.near > 0.59, JSON.stringify(w)); t.check(p + ": water to the ankles", w.wet <= 0.091, String(w.wet)); t.check(p + ": no button that does nothing", !w.bad, w.bad); t.check(p + ": at most 170 draws, 200000 triangles", w.calls <= 170 && w.tri <= 200000, w.calls + " / " + w.tri);
    }
  },
});
