// Story Mode, chapter 6: 6.2 "Five minutes" (promise.js), 6.5 the turn-off and 6.6 A, she drives (over.js), each opened by itself (try=five, try=rope&from=…). Pieces, each in a small file of its own.
// Always: nobody who's drawn is nearer to the lens than 0.6 m; the button is only there when it does something; draws and triangles stay in what a phone can do.
const PARTS = {
  // she promises
  promise: { at: "five", async run(t, k) {
    await k.until("N.log.includes('circle')", "the car stops for the hand; the ring, out there", 20000); t.check("the way to the tower is dry, and there's no bus", await k.get("N.P.hump.way.visible && !N.P.bus.visible && N.P.deep < 0")); t.check("a hundred cars go round", (await k.get("N.P.others.length")) === 101);
    await k.until("N.want && N.asks > 0.5", "what did you promise me?", 40000); await k.press(); await k.until("N.log.includes('gave')", "she promises", 4000); await k.until("N.log.includes('goes')", "Mirel goes", 30000); await k.until("N.over", "over", 20000);
    t.check("what was said", (await k.said()).join() === "goesround,thenstopit,holdittoo,howdoiget,sayhello6,whatpromised,themagain,mgood6,illbesix,fiveminutes6,okfive", (await k.said()).join()); t.check("she walks away along the stones", (await k.get("N.who.mirel.z")) < -11); } },
  // she says nothing
  silent: { at: "five", async run(t, k) {
    await k.until("N.log.includes('asks')", "the question", 60000); await k.until("N.log.includes('silent')", "twenty seconds", 26000); await k.until("N.log.includes('goes')", "she says it for both of them, and goes", 12000); t.check("Lulu hasn't said it", !(await k.said()).includes("okfive") && (await k.said()).includes("fiveminutes6")); } },
  // she turns the key: them
  key: { at: "rope&from=hump", async run(t, k) {
    await k.until("N.log.includes('eight')", "Malka; the road; eight faces", 60000); t.check("eight of them in the bus, no umbrella", await k.get("['zaidy','bubbe','fraidy','leibish','bubby','bathrobe','judge','feldstein'].every(q => N.who[q].f.obj.visible && N.who[q].y > 0.3) && !N.who.bubby.f.on.umbrella"));
    await k.until("N.phase === 'choose' && N.want", "it's hers", 40000); t.check("a stick and a hand", await t.L("!document.body.classList.contains('sm-stick-soft')")); await k.press(); await k.until("N.log.includes('them')", "the engine's off", 4000); t.check("the fact", (await t.L("__K.facts().went")) === "them"); await k.until("N.log.includes('no')", "he gets up", 40000); await k.until("N.who.zaidy.downs", "down, a hand on the pole", 15000); await k.until("N.who.zaidy.y === 0 && !N.who.zaidy.downs", "and he stands in the water", 12000); } },
  // she drives on, and out to the tower
  drives: { at: "rope&from=hump", async run(t, k) {
    await k.until("N.phase === 'choose' && N.want", "it's hers", 90000); await t.page.keyboard.down("KeyW"); await k.until("N.log.includes('lulu')", "past the bus", 15000); await t.page.keyboard.up("KeyW"); t.check("the fact", (await t.L("__K.facts().went")) === "lulu"); await k.until("N.P.me.z < -20 && N.P.car.position.y < -0.1", "into the water, by itself", 20000); await k.until("N.log.includes('shoved')", "a wave", 25000); await k.until("N.log.includes('seen')", "in the mirror: a lamp, a door, somebody", 30000); } },
  // out of the light, and nobody steers
  fetched: { at: "rope&from=over", async run(t, k) {
    await k.until("N.P.me.z < -25", "on the light", 20000); await t.page.keyboard.down("KeyD"); await k.until("N.log.includes('dark')", "out of the light", 12000); await t.page.keyboard.up("KeyD"); await k.until("N.log.includes('fetched') || N.log.includes('back')", "it comes and gets her", 12000); t.check("she's still on the road", Math.abs(await k.get("N.P.me.x")) <= 3.3); await k.until("N.phase === 'tower'", "the tower", 60000); } },
  // the tower's door, the lamp on the car; then the bus, and two arms out of a window
  tower: { at: "rope&from=tower", async run(t, k) {
    await k.until("N.log.includes('turns')", "just you; and the light turns again", 60000); t.check("what was said", (await k.said()).join() === "justyou,justme,askednotto,iknowasked", (await k.said()).join()); await k.until("N.hung && N.lamp.visible", "the lamp on the car", 20000); await k.until("N.log.includes('home') && N.who.mirel.rides", "in the front", 15000); await k.until("N.log.includes('arms')", "two arms", 12000); } },
  // …and one finger. Then everybody's gone
  arms: { at: "rope&from=arms", async run(t, k) {
    await k.until("N.log.includes('arms')", "two arms", 30000); await k.until("N.log.includes('finger')", "a finger", 15000); t.check("everybody stands beside the bus, on a dry road; Mirel is with Lulu", await k.get("N.P.deep < 0 && ['zaidy','bubbe','leibish','bathrobe','fraidy','judge','feldstein'].every(q => N.who[q].f.obj.visible && !N.who[q].sits && N.who[q].y === 0) && N.who.mirel.rides && N.hung")); await k.until("N.over", "over", 25000); t.check("what was said", (await k.said()).join() === "somebodywent,whohasbunim", (await k.said()).join()); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, only = process.env.FIVE || "";
    for (const p of parts) if (!only || only.split(",").includes(p)) {
      const P = PARTS[p]; await t.page.goto(`${origin}/3d/storymode.html?test&storymode=1&try=${P.at}`); if (!await t.until("window.__lulu3d && __lulu3d.state === 'smRope'", p + ": it opens by itself", 120000)) return;
      await t.page.evaluate(async () => {
        const at = "/3d/js/features/fivemin/", M = await import(at + "rope.js"), G = await import(at + "guard.js"), T = await import(at + "talk.js"), S = await import(at + "state.js"), C = await import("/3d/js/core/ctx.js"), W = window.__K = { M: M.rope, near: 9, who: "", n: 0, bad: "", calls: 0, tri: 0, said: () => T.log.slice(), facts: S.facts };
        C.hook("prerenderView", (dt, cam) => { const N = W.M.st; if (!N || !C.ctx.view) return; W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(C.ctx.view.scene)) { if ((f.gone || 0) > 0.5) continue; f.obj.updateMatrixWorld(true); const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = f.def.name + " in " + N.shot + " " + (N.st || 0).toFixed(2) + " s"; } }
          if (N.want && !/hello|choose|five/.test(N.phase)) W.bad = N.phase + " " + N.shot; if (N.t > 1) { const r = C.ctx.renderer.info.render, m = N.mirror && N.glass || { calls: 0, tri: 0 }, own = r.calls === m.calls ? 0 : 1; /* (the mirror is a picture of its own; the two together are the frame) */ const c = m.calls + own * r.calls, q = m.tri + own * r.triangles; if (c > W.calls) W.at = N.shot; W.calls = Math.max(W.calls, c); W.tri = Math.max(W.tri, q); } });
      });
      const wrap = js => `(() => { const N = window.__K.M.st; if (!N) return null; return ${js}; })()`, k = { get: js => t.L(wrap(js)), until: (js, what, ms = 15000) => t.until(wrap(js), what, ms), press: () => t.page.keyboard.press("KeyE"), said: () => t.L("window.__K.said()") };
      await P.run(t, k); const w = await t.L("({ near: __K.near, who: __K.who, n: __K.n, bad: __K.bad, calls: __K.calls, tri: __K.tri, at: __K.at })"); t.check(p + ": nobody nearer to the lens than 0.6 m", w.n > 40 && w.near > 0.59, JSON.stringify(w)); t.check(p + ": no button that does nothing", !w.bad, w.bad); t.check(p + ": at most 170 draws, 200000 triangles", w.calls <= 170 && w.tri <= 200000, w.calls + " / " + w.tri + " " + w.at);
    }
  },
});
