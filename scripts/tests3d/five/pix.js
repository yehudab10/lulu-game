// Pictures of set-up moments (only on this branch, taken away before it lands).
module.exports = (name, scene, list, wide) => ({ name, save3d: { settings: { quality: "high" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 }, async run(t) {
  const p = t.page, origin = new URL(p.url()).origin; await p.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the page", 120000)) return;
  await p.evaluate(async scene => { window.M = await import(`/3d/js/features/fivemin/${scene}.js`); const W = await import("/3d/js/features/fivemin/wrote.js"); const I = new W.Ink(); for (let u = 20; u < 200; u += 30) for (let k = 0; k < 12; k++) I.add(u + k, -5 + k * 0.8, k === 0); const f = __lulu3d.ctx.five; f.open = 5; f.begin(5); Object.assign(f.facts(), { came: "late", missed: 3, crossed: "honked", crate: 1, wrote: I.text, own: 5 }); f.play(scene); }, scene);
  if (!await t.until("!!M.now()", "the scene", 180000)) return;
  for (const [k, code, sec = 1.5] of list) { await p.evaluate(code => { const n = M.now(), ctx = __lulu3d.ctx; return (0, eval)(`(async(n,M,ctx)=>{${code}})`)(n, M, ctx); }, code).catch(e => t.check("pix " + k, false, e.message.slice(0, 300))); await t.frames(Math.round(sec * 30)); await t.shot(k); }
} });
