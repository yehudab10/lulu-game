// Story Mode, 6.3: the ring of a hundred cars and how it opens (features/fivemin/bigwater.js, waterpath.js, waterset.js). Pieces of one scene, each in a small file of its own.
// Always: nobody is nearer to the lens than 0.6 m, no two cars on the thread touch, and the picture costs what it may.
const X = "__lulu3d.ctx.five", OUT = "N.phase = 'out'; N.ht = 0; N.head = -0.1; N.v = 1; N.beam.lie = N.beam.ahead = N.beam.set = 1; N.beam.a = 0.13;";
const PARTS = {
  // by hand: the gap, in, the light lies down, long short short, twice; the tower; the ring
  hello: { wrote: true, crossed: "honked", async run(t, k) {
    await k.until("N.phase === 'gap' && N.near", "the gap is there, and a hand", 30000); t.check("the ring stands and waits for her", await k.get("N.v < 0.1")); await k.press(); await k.until("N.phase === 'ring'", "she's in it", 12000);
    const a = await k.get("({ man: Math.hypot(N.list[1].x - N.me.x, N.list[1].z - N.me.z), w: N.head })"); t.check("the man in the minivan is right behind her", a.man > 6 && a.man < 8, a.man.toFixed(1)); await k.until("N.phase === 'hello'", "the light has stopped, and lies on the water", 50000); t.check("half a round, about", (await k.get("N.head")) - a.w > 1.6);
    for (let n = 1; n < 3; n++) { await k.until("N.near && !N.toot", "a hand: the horn, " + n, 9000); await k.press(); await k.until("N.toot && N.toot.i === 1 && N.toot.on", "long", 3000); await k.press(); await k.until("N.hello === " + n, "short, short, whatever the rhythm", 9000); if (n < 2) await k.until("N.pulse.some(p => p.i === 1)", "one of them knows her", 5000); }
    await k.until("N.phase === 'answer' && N.beam.on === 0", "far away it goes out", 9000); await k.until("N.beam.on === 1 && N.beam.ahead > 0.98", "and lies down on her car", 12000); await k.until("N.pulse.length > 90", "all of them", 5000); await k.until("N.phase === 'out' && N.near", "and then it's quiet", 20000); } },
  // nobody touches anything
  alone: { wrote: true, async run(t, k) {
    await k.until("N.blinked", "he blinks at her", 30000); await k.until("N.phase === 'ring'", "in, by herself", 15000); await k.until("N.phase === 'hello'", "the light", 50000); await k.until("N.hello === 1", "the horn, by itself", 20000); await k.until("N.phase === 'round'", "answered", 40000); await k.until("N.phase === 'line'", "nudged out", 40000); await k.until("N.rung >= 8", "from coin to coin", 25000);
    const o = await k.get("({ off: Math.abs(N.me.x - N.way.x(N.me.z)), in: N.inside })"); t.check("on the gold, and they're coming", o.off < 3 && o.in < 100, JSON.stringify(o)); } },
  // out of it, by hand; the picture rises; she draws
  opens: { wrote: true, skip: true, async run(t, k) {
    await k.until("N.near && N.phase === 'out'", "a hand", 12000); await k.stick(1); await k.until("N.phase === 'line'", "out of the circle", 6000); await k.stick(0); await k.until("N.rung > 0", "ding", 12000); await k.until("N.t - N.out > 9 && N.inside < 99", "one pair of lights comes out, then the next", 20000);
    await k.until("N.up > 0.999", "the picture goes up", 30000); const a = await k.get("({ y: N.S.cam.position.y, uy: new N.S.cam.position.constructor(0, 0, -1).applyQuaternion(N.S.cam.quaternion).y, x: N.me.x, z: N.me.z })"); t.check("straight up, and straight down is where one looks", a.y > 200 && a.uy < -0.999, JSON.stringify(a));
    await k.stick(1); await k.until("N.me.x > N.way.x(N.me.z) + 8", "she draws where she wants", 15000); await k.stick(0); const n = await k.get("N.th.x.length"), p = await k.get("[N.th.x[" + (n - 5) + "], N.th.z[" + (n - 5) + "]]"); await k.until("N.rung > 0 && Math.abs(N.me.x - N.way.x(N.me.z)) < 4", "let go: the gold has her again", 20000); const q = await k.get("[N.th.x[" + (n - 5) + "], N.th.z[" + (n - 5) + "]]"); t.check("what's drawn stays", p[0] === q[0] && p[1] === q[1]); } },
  // to the end: no ring any more
  last: { wrote: false, skip: true, async run(t, k) {
    await k.press(); await k.until("N.phase === 'line'", "out", 15000); await k.until("N.inside < 50", "half of them are out", 90000); await k.until("N.whole", "the last one: a white veil", 90000); const o = await k.get("(() => { const T = N.cars.s, b = N.list[100]; let min = 1e9, max = 0; for (let i = 1; i <= 100; i++) { min = Math.min(min, T[i - 1] - T[i]); max = Math.max(max, T[i - 1] - T[i]); } let seen = 0; for (const q of N.list) { const v = new N.S.cam.position.constructor(q.x, 0, q.z).project(N.S.cam); if (Math.abs(v.x) < 1 && Math.abs(v.y) < 1) seen++; } return { min, max, seen, straight: Math.max(...N.list.slice(1, 90).map(q => Math.abs(q.x - N.way.x(q.z)))) }; })()");
    t.check("a hundred pairs of lights, all in the picture, evenly", o.seen === 101 && o.min > 6 && o.max < 16, JSON.stringify(o)); t.check("nothing was written: a straight line of light", o.straight < 4, String(o.straight)); await k.until(`!N || ${X}.S.beat !== 'bigwater' || __lulu3d.state === 'title'`, "and it's over", 40000); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", origin = new URL(t.page.url()).origin;
    for (const p of parts) if (!only || only.split(",").includes(p)) {
      const P = PARTS[p]; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
      await t.page.evaluate(async wrote => {
        const at = "/3d/js/features/fivemin/", M = await import(at + "bigwater.js"), G = await import(at + "guard.js"), C = await import("/3d/js/core/ctx.js"), { Ink } = await import(at + "wrote.js"), ink = new Ink(); if (wrote) for (let i = 0; i < 300; i++) ink.add(4 + i * 0.75, 5 * Math.sin(i * 0.045) * Math.cos(i * 0.017), i === 0);
        const W = window.__K = { M: M.water, text: wrote ? ink.text : "", near: 9, who: "", n: 0, gap: 99, calls: 0, tri: 0 }; C.hook("prerenderView", (dt, cam) => { const N = W.M.st; if (!C.ctx.view || !N) return; W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(C.ctx.view.scene)) { const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = f.def.name + " in " + N.shot; } }
          if (cam.position.y < 12) N.list.forEach((q, i) => { const x = cam.position.x - q.x, z = cam.position.z - q.z, s = Math.sin(q.h), c = Math.cos(q.h), a = Math.max(0, Math.abs(x * s + z * c) - 2.6), b = Math.max(0, Math.abs(x * c - z * s) - 1.0), y = Math.max(0, cam.position.y - 1.85), d = Math.hypot(a, b, y); if (d < W.near) { W.near = d; W.who = "car " + i + " in " + N.shot; } });
          if (N.cars) for (let i = 1; i < N.cars.s.length; i++) W.gap = Math.min(W.gap, N.cars.s[i - 1] - N.cars.s[i]); if (N.t > 1) { const r = C.ctx.renderer.info.render; W.calls = Math.max(W.calls, r.calls); W.tri = Math.max(W.tri, r.triangles); } });
      }, !!P.wrote);
      const down = {}, wrap = js => `(() => { const N = window.__K.M.st; if (!N) return ${/^!N/.test(js) || null}; return ${js}; })()`, k = { get: js => t.L(wrap(js)), until: (js, what, ms = 15000) => t.until(wrap(js), what, ms), press: async () => { await t.page.keyboard.press("KeyE"); }, stick: async x => { const want = { ArrowRight: x > 0, ArrowLeft: x < 0 }; for (const q in want) if (want[q] !== !!down[q]) { await t.page.keyboard[want[q] ? "down" : "up"](q); down[q] = want[q]; } } };
      await t.game(`(${X}.open = 6, ${X}.begin(6), Object.assign(${X}.facts(), { came: "with", wrote: window.__K.text, crossed: ${JSON.stringify(P.crossed || "")} }), ${X}.play("bigwater"))`); if (!await k.until("N.t > 0.2", p + ": begins", 120000)) continue; if (P.skip) await t.L(`(() => { const N = window.__K.M.st; ${OUT} return 1; })()`);
      await P.run(t, k); const w = await t.L("({ near: window.__K.near, who: window.__K.who, n: window.__K.n, gap: window.__K.gap, calls: window.__K.calls, tri: window.__K.tri })"); t.check(p + ": nothing nearer to the lens than 0.6 m", w.n > 40 && w.near > 0.6, JSON.stringify(w)); t.check(p + ": no two cars touch", w.gap > 5.4, w.gap.toFixed(2)); t.check(p + ": at most 90 draws, 60000 triangles", w.calls <= 90 && w.tri <= 60000, w.calls + " / " + w.tri);
    }
  },
});
