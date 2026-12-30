// Story Mode, 6.4: a bowl of soup, the road back, eight seconds in the lamp room (features/fivemin/soup.js, soupset.js). Each part in a file of its own.
// Always: nobody nearer to the lens than 0.6 m, at most 90 draws and 80000 triangles (seven real figures stand together here, 50000 of them; the sea has 60000), and it ends by itself.
const { LISTEN, check } = require("./moments.js"), X = "__lulu3d.ctx.five", ORDER = "longway6,eatwhile,thelady,somebodygot6,whereto,justback";
/** The eight seconds: which way she looks and where her hand is, early and late. */
async function lamp(t, k, how) {
  await k.until("N.shot === 'lamp' && N.lt > 0.5", "up there", 60000); const a = await k.get("({ how: N.how, look: N.bend.toArray(), g: N.mi.hand.g, s: N.up.U.uTwoAt.value.y })"); t.check("as it went in chapter 5", a.how === how, JSON.stringify(a));
  t.check(how === "once" ? "she's looking the other way" : "she's looking out", how === "once" ? a.look[2] > -5 : a.look[2] < -200, JSON.stringify(a.look)); t.check(how === "again" ? "her hand has come off the brass" : "her hand is on the brass", how === "again" ? a.g < 0.4 : a.g > 0.8, String(a.g));
  await k.until("N.lt > 2.6", "a moment later", 15000); const b = await k.get("({ look: N.bend.toArray(), g: N.mi.hand.g, s: N.up.U.uTwoAt.value.y })"); t.check("she looks at them, and holds on", b.look[2] < -200 && b.g > 0.8, JSON.stringify(b)); t.check("two lights, and they stand there", b.s === a.s);
  await k.until("N.lt > 7.5", "and then", 20000); const c = await k.get("N.up.U.uTwoAt.value.y"); t.check("they move", c < b.s - 10, b.s + " → " + c); await k.over(); }
// what one hears, whoever plays it: Dina on her neck, the blanket and the bowl out of two hands into two others, the bowl on the wall (once), the key; and up there a hand closes round the brass
const ALWAYS = [["soup-street", "hug", 1, 1], ["soup-given", "bowl", 1, 1], ["soup-wool", "bowl|stays", 2, 2], ["soup-wall", "puts", 1, 1], ["key-hand", "stays", 1, 1], ["car-unlock", "stays", 1, 1], ["lamp-hum", "lamp", 1, 1], ["soup-grip", "lamp", 1, 1]];
const PARTS = {
  // by hand: eat, sit down, be hugged, and put it down
  hand: { facts: { waited: "once" }, heard: [["soup-hug", "hug|all", 2, 3], ["soup-sip", "all", 2, 2], ["soup-crate", "all", 1, 1], ["soup-step", "bowl|all|wall|stays", 5, 60], ["on-brass", "lamp", 0, 0]], async run(t, k) {
    await k.until("N.shot === 'hug' && N.st > 0.5", "Dina hangs on her neck", 20000); t.check("off the ground", await k.get("N.d.obj.position.y > 0.3")); await k.until("N.phase === 'eat' && N.near", "a bowl in her hand, and it can be eaten", 40000); t.check("the bowl is in her hand", await k.get("Math.hypot(N.bowl.position.x - N.lu.obj.position.x, N.bowl.position.z - N.lu.obj.position.z) < 0.6 && N.bowl.position.y > 0.8"));
    await k.press(); await k.until("N.sips === 1 && N.gulp < 0", "she eats", 15000); await k.until("N.log.includes('hugged')", "somebody puts her arms round her", 40000); await k.until("N.log.includes('somebodygot6')", "asked and answered", 40000);
    await k.hold("KeyS"); await k.until("N.sits && N.wk > 0.9 && N.near", "she sits down", 15000); await k.press(); await k.until("N.sips === 2 && N.gulp < 0", "one can eat sitting", 15000); await k.hold("KeyW"); await k.until("!N.sits", "she gets up", 15000); await k.hold("KeyW"); await k.until("N.place === 'wall' && N.near", "and turns to the wall", 15000); t.check("nothing says so", !(await k.get("N.log.includes('lightsays')")));
    await k.press(); await k.until("N.held === false", "she puts it down", 15000); const b = await k.get("({ y: N.bowl.position.y, z: N.bowl.position.z, held: N.held, log: N.log.filter(q => /down/.test(q)).join() })"); t.check("by her own hand, on the wall", b.log === "down" && Math.abs(b.y - 0.9) < 0.01 && Math.abs(b.z) < 0.03, JSON.stringify(b)); await k.until("N.shot === 'road'", "Back.", 40000); t.check("what was said", (await k.said()) === ORDER, await k.said());
    t.check("alone: no line, no other car", await k.get("N.list.slice(1).every(q => q.y < -50) && !N.G.root.visible")); await lamp(t, k, "once"); } },
  // nobody touches anything
  alone: { facts: { waited: "again" }, heard: [["soup-hug", "hug|all", 3, 3], ["soup-sip", "all", 0, 0], ["on-brass", "lamp", 1, 1]], async run(t, k) {
    await k.until("N.phase === 'eat'", "a bowl in her hand", 60000); const t0 = await k.get("N.t"); await k.until("N.log.includes('lightsays')", "the light, from far out", 90000); const t1 = await k.get("N.t"); t.check("after half a minute", t1 - t0 > 28 && t1 - t0 < 34, String(t1 - t0)); t.check("the soup is cold", await k.get("N.hot < 0.35"), String(await k.get("N.hot")));
    const seen = []; for (let i = 0; i < 400 && await k.get("N.sig < 4.6"); i++) { seen.push(await k.get("N.shine > 0.6 ? 1 : 0")); await t.frames(2); } const runs = seen.join("").replace(/^1+/, "").split(/0+/).filter(Boolean).map(s => s.length); t.check("long, short, short", runs.length >= 3 && runs[0] > runs[1] && runs[0] > runs[2], runs.join(" "));
    await k.until("N.log.includes('thatsforyou')", "That's for you", 20000); await k.until("N.log.includes('down by herself')", "and she puts it down by herself", 90000); const t2 = await k.get("N.t"); t.check("after a minute", t2 - t0 > 58 && t2 - t0 < 66, String(t2 - t0)); await lamp(t, k, "again"); } },
  // eats all of it: then she stands at the wall. And the third way it can have gone up there
  empty: { facts: { waited: "five" }, heard: [["soup-sip", "all", 5, 5], ["soup-crate", "all", 0, 0], ["on-brass", "lamp", 0, 0]], async run(t, k) {
    await k.until("N.phase === 'eat' && N.near", "a bowl", 60000); for (let i = 1; i < 6; i++) { await k.until("N.near || N.place === 'wall'", "ready", 15000); await k.press(); await k.until(`N.sips >= ${i}`, "spoon " + i, 15000); } await k.until("N.place === 'wall' && N.near", "it's empty, and there's the wall", 30000); await k.press(); await k.until("N.log.includes('down')", "down", 15000); await lamp(t, k, "five"); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", origin = new URL(t.page.url()).origin;
    for (const p of parts) if (!only || only.split(",").includes(p)) {
      const P = PARTS[p]; await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
      await t.page.evaluate(async LISTEN => {
        const at = "/3d/js/features/fivemin/", M = await import(at + "sealine.js"), G = await import(at + "guard.js"), T = await import(at + "talk.js"), C = await import("/3d/js/core/ctx.js"), Q = await import(at + "sound.js"), ac = new OfflineAudioContext(2, 32000, 32000), out = ac.createGain(); out.connect(ac.destination); Q.io.get = () => ({ ac, out }); eval(LISTEN)(Q, M.sea);
        const W = window.__K = { M: M.sea, near: 9, who: "", n: 0, most: {}, said: () => T.log.slice() }; C.hook("prerenderView", (dt, cam) => { const N = W.M.st; if (!C.ctx.view || !N) return; W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(C.ctx.view.scene)) { if ((f.gone || 0) > 0.5) continue; f.obj.updateMatrixWorld(true); const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = N.shot + " " + N.st.toFixed(1); } }
          if (N.t > 1) { const r = C.ctx.renderer.info.render, m = W.most[N.shot] = W.most[N.shot] || [0, 0]; if (N.st > 0.3) { m[0] = Math.max(m[0], r.calls); m[1] = Math.max(m[1], r.triangles); } } });
      }, LISTEN);
      const wrap = js => `(() => { const N = window.__K.M.st; if (!N) return null; return ${js}; })()`, k = { get: js => t.L(wrap(js)), until: (js, what, ms = 15000) => t.until(wrap(js), what, ms), press: async () => { await t.page.keyboard.press("KeyE"); }, hold: async key => { await t.page.keyboard.down(key); await t.frames(6); await t.page.keyboard.up(key); await t.frames(6); }, said: () => t.L("window.__K.said().join()"), over: () => t.until(`!window.__K.M.st || ${X}.S.beat !== 'soup'`, "and it's over", 30000) };
      await t.game(`(${X}.open = 6, ${X}.begin(6), Object.assign(${X}.facts(), { came: "with", wrote: "", own: 0, crossed: "" }, ${JSON.stringify(P.facts)}), ${X}.play("soup"))`); if (!await k.until("N.t > 0.2", p + ": begins", 120000)) continue;
      await P.run(t, k); await check(t, p, [...ALWAYS, ...P.heard]);
      const w = await t.L("({ near: window.__K.near, who: window.__K.who, n: window.__K.n, most: window.__K.most })"), m = Object.values(w.most); t.check(p + ": nobody nearer to the lens than 0.6 m", w.n > 40 && w.near > 0.6, w.near + " " + w.who); t.check(p + ": at most 90 draws, 80000 triangles", m.length > 5 && m.every(q => q[0] <= 90 && q[1] <= 80000), JSON.stringify(w.most));
    }
  },
});
