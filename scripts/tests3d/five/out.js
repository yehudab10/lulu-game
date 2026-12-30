// Story Mode, 6.1 "Everybody out": noon and the street (everybody.js, try=out), the highway behind the others (behind.js, only in the story), the last hill (lastrise.js, try=rise). Pieces, each in a small file of its own.
// Always: nobody who's drawn is nearer to the lens than 0.6 m; the button is only there when it does something; draws and triangles stay in what a phone can do.
const HERE = "/3d/js/features/fivemin/", X = "__lulu3d.ctx.five";
const street = async (t, k) => {
  await k.until("N.shot === 'noon' && N.st > 1", "noon, a milk truck", 40000); t.check("she's asleep between the cans, the cart on the roof", await k.get("N.noon.L.obj.parent === N.noon.g && N.noon.C.g.parent === N.noon.g && N.noon.C.g.position.y > 2")); await k.until("N.shot === 'street' && N.st > 1", "the street, evening", 20000);
  t.check("Ima and Dina are in the back of the neighbor's car", await k.get("N.dina.obj.parent === N.wagon.g && N.ima.obj.parent === N.wagon.g")); await k.until("N.shot === 'dina'", "are you coming", 15000); await k.until("N.shot === 'lulu'", "she's at the cart", 15000);
};
const PARTS = {
  // by thumb: ✋ Drive
  drive: { at: "out", mod: "everybody", state: "smOut", async run(t, k) {
    await street(t, k); await k.until("N.want", "at the wheel, and a hand", 20000); t.check("not yet", await k.get("!N.goes")); await k.press(); await k.until("N.goes", "she drives", 3000); t.check("by her hand", await k.get("N.log.includes('drive') && !N.log.includes('drives by herself')")); await k.until("N.me.v > 2 && N.me.x < 0", "after them", 9000); t.check("the cart comes along", await k.get("Math.hypot(N.tied.C.x - N.me.x, N.tied.C.z - N.me.z) < 3.4")); await k.until("N.over", "over", 12000);
    t.check("what was said", (await k.said()).join() === "youcoming,rightbehind", (await k.said()).join()); } },
  // nobody touches anything
  alone: { at: "out", mod: "everybody", state: "smOut", async run(t, k) { await street(t, k); await k.until("N.log.includes('drives by herself')", "so long nobody does anything, she drives", 40000); await k.until("N.over", "over", 12000); } },
  // in the story: the highway by itself, then the pedal down, then the last hill
  behind: { beat: "behindthem", mod: "behind", state: "playing", async run(t, k) {
    await k.until("N.t > 4 && __lulu3d.ctx.car.speed > 12", "it rolls along by itself", 20000); const g = await k.get("__lulu3d.ctx.car.s - N.s"); t.check("behind them", g > 8 && g < 36, String(g)); await k.until("N.log.includes('radio')", "the radio", 9000); t.check("the sea stands as high as the road", await k.get("N.R.U.uSea.value.x > -0.5"));
    await t.page.keyboard.down("KeyW"); await k.until("N.t > 10", "the pedal down", 12000); const h = await k.get("__lulu3d.ctx.car.s - N.s"); await t.page.keyboard.up("KeyW"); t.check("nobody gets past them", h > 7, String(h)); t.check("what was said", (await k.said()).join().endsWith("annoyed"), (await k.said()).join()); await t.until("__lulu3d.state === 'smRise'", "and there's the last hill", 40000); } },
  // the ring, the beam
  rise: { at: "rise", mod: "lastrise", state: "smRise", async run(t, k) {
    await k.until("N.t > 1", "up the last hill", 20000); const a = await k.get("N.head"); const seen = () => k.get("(() => { const c = N.P.cam, V = c.position.constructor, q = N.P.others.slice(1).map(o => new V(o.x, 0.5, o.z).project(c)).filter(p => p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1); return q.length / (N.P.others.length - 1); })()");
    await k.until("N.k > 0.98", "the lens is up there", 15000); const over = await seen(); t.check("one sees the whole ring", over > 0.94, String(over)); t.check("it turns", (await k.get("N.head")) > a); t.check("and the tower is in the picture", await k.get("(() => { const c = N.P.cam, p = new c.position.constructor(0, 27, -208.4).project(c); return p.z < 1 && Math.abs(p.x) < 0.95 && Math.abs(p.y) < 0.95; })()"));
    await k.until("(() => { const x = -95, z = -34 + 208.4, l = Math.hypot(x, z); return (Math.sin(N.spin) * x - Math.cos(N.spin) * z) / l > 0.985; })()", "the beam goes over it", 14000); await k.until("N.over", "over", 12000); } },
  // …and in the story: over it, and 6.2 begins
  into: { beat: "lastrise", mod: "lastrise", state: "smRise", async run(t, k) { await k.until("N.t > 2", "the last hill", 20000); await t.until("__lulu3d.state === 'smRope'", "and 6.2 begins by itself", 60000); t.check("the story knows where it is", (await t.L(`${X}.S.beat`)) === "promise"); } },
  // the whole of the first two pictures in the story (for five/reach.js, which measures there)
  story: { beat: "everybody", mod: "everybody", state: "smOut", async run(t, k) { await k.until("N.want", "a hand", 90000); /* (its button is drawn a frame after the scene wants it: whoever measures it has to see it first) */ await t.frames(4); await k.press(); await k.until("N.goes", "she drives", 8000); await t.until("__lulu3d.state === 'playing'", "and there's the highway", 60000); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, only = process.env.FIVE || "";
    for (const p of parts) if (!only || only.split(",").includes(p)) {
      const P = PARTS[p]; await t.page.goto(`${origin}/3d/storymode.html?test&storymode=1${P.at ? "&try=" + P.at : ""}`);
      if (P.beat) { if (!await t.until("window.__lulu3d && __lulu3d.state === 'title' && __lulu3d.ctx.five", p + ": the story's page", 120000)) return; await t.L(`(() => { const X = ${X}; X.open = 6; X.begin(6); Object.assign(X.facts(), { came: 'with', went: 'them' }); X.play('${P.beat}'); })()`); }
      if (!await t.until(`window.__lulu3d && __lulu3d.state === '${P.state}'`, p + ": it opens", 120000)) return;
      await t.page.evaluate(async ([at, mod]) => {
        const M = await import(at + mod + ".js"), G = await import(at + "guard.js"), T = await import(at + "talk.js"), C = await import("/3d/js/core/ctx.js"), now = () => M.now(), W = window.__K = { now, near: 9, who: "", n: 0, bad: "", calls: 0, tri: 0, at: "", said: () => T.log.slice() };
        C.hook("prerenderView", (dt, cam) => { const N = now(); if (!N || !C.ctx.view) return; W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(C.ctx.view.scene)) { if ((f.gone || 0) > 0.5) continue; f.obj.updateMatrixWorld(true); const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = f.def.name + " in " + (N.shot || "road") + " " + (N.st || 0).toFixed(2) + " s"; } }
          if (N.want && N.phase !== "ready") W.bad = N.phase + " " + N.shot; if (N.t > 1) { const r = C.ctx.renderer.info.render; if (r.calls > W.calls) { W.calls = r.calls; W.at = N.shot || "road"; } W.tri = Math.max(W.tri, r.triangles); } });
      }, [HERE, P.mod]);
      const wrap = js => `(() => { const N = window.__K.now(); if (!N) return null; return ${js}; })()`, k = { get: js => t.L(wrap(js)), until: (js, what, ms = 15000) => t.until(wrap(js), what, ms), press: () => t.page.keyboard.press("KeyE"), said: () => t.L("window.__K.said()") };
      await P.run(t, k); const w = await t.L("({ near: __K.near, who: __K.who, n: __K.n, bad: __K.bad, calls: __K.calls, tri: __K.tri, at: __K.at })"); t.check(p + ": nobody nearer to the lens than 0.6 m", w.n > 40 && w.near > 0.59, JSON.stringify(w)); t.check(p + ": no button that does nothing", !w.bad, w.bad); t.check(p + ": at most 170 draws, 200000 triangles", w.calls <= 170 && w.tri <= 200000, w.calls + " / " + w.tri + " " + w.at);
    }
  },
});
