// Story Mode, "Who has Bunim?": the finger and the question (whohas.js, try=rope&from=who), the string and the bench (6.7, thirtynine.js, try=who&from=…). Pieces, each in a small file of its own.
// Always: nobody who's drawn is nearer to the lens than 0.6 m; the button is only there when it does something; draws and triangles stay in what a phone can do.
const HERE = "/3d/js/features/fivemin/";
const PARTS = {
  // a finger, one question, and everybody looks at somebody else
  finger: { at: "rope&from=who", mod: "rope", state: "smRope", async run(t, k) {
    await k.until("N.log.includes('finger')", "a finger with nothing on it", 20000); t.check("the hump is dry, and the lamp hangs on the car", await k.get("N.P.deep < 0 && N.hung && N.lamp.visible")); await k.until("N.log.includes('quiet')", "who has Bunim?", 20000);
    await k.until("(() => { const L = ['judge','leibish','bathrobe','feldstein','zaidy','bubbe','fraidy']; return L.every((q, i) => N.who[q].look === N.who[L[(i + 1) % 7]].f.B.head); })()", "one looks at the other", 6000); await k.until("N.over", "over", 15000); t.check("what was said", (await k.said()).join() === "whohasbunim", (await k.said()).join()); } },
  // she opens it
  opens: { at: "who", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.shot === 'him'", "a 37, and a man in a suit", 25000); t.check("37, a bow, the hat on his knee", await k.get("N.S.n === 37 && N.T.bow.visible && !N.T.gone && N.b.f.capAt === 'knee'")); await k.until("N.want", "the door is hers", 20000); await k.press(); await k.until("N.opened === 'lulu'", "she opens it", 3000); await k.until("N.T.k > 0.98 && N.S.door > 0.4", "the string goes tight", 4000);
    t.check("still 37: it takes a moment", (await k.get("N.S.n")) === 37); await k.until("N.log.includes('falls')", "far inside something falls over", 6000); await k.until("N.S.n === 38 && N.shot === 'show'", "ding", 8000); t.check("ten to five", await k.get("Math.abs(N.min - 50) < 0.01 || N.min === undefined")); await k.until("N.jerk > 0.6", "nine minutes to five", 8000);
    await k.until("N.log.includes('38')", "that's me", 8000); t.check("no string and no bow any more", await k.get("N.T.gone && !N.T.bow.visible")); } },
  // nobody touches anything: a foot in the door
  malka: { at: "who&from=door", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.want", "the door is hers", 20000); await k.until("N.log.includes('malka')", "so long nobody does anything", 20000); await k.until("N.opened === 'malka'", "Malka does", 6000); await k.until("N.S.n === 38", "and it's the same", 14000); } },
  // that's me. Oh
  him: { at: "who&from=him", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.shot === 'oh'", "he has seen who's in the door", 12000); t.check("he stands, his hat in his hands", await k.get("!N.b.sits && N.b.f.capAt === 'hands'")); await k.until("N.shot === 'ask'", "the two of them", 30000); t.check("the others look at the wall, and Lulu, too", await k.get("['judge','feldstein','leibish','bathrobe','fraidy','malka','bubby','lulu'].every(q => Math.sin(N.who[q].h) > 0.8)")); t.check("what was said", (await k.said()).join() === "thatsme38,yourelate,didntcall", (await k.said()).join()); } },
  // so ask me: both faces
  ask: { at: "who&from=ask", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.shot === 'ask' && N.st > 0.6", "the two of them", 12000); const see = await k.get("(() => { const c = N.S.set.camera, V = c.position.constructor, F = ['mirel', 'bunim'].map(q => { const b = N.who[q].f.B.head; b.updateWorldMatrix(true, false); const p = new V(0, 0.12, 0.02).applyMatrix4(b.matrixWorld), n = new V(0, 0, 1).transformDirection(b.matrixWorld), s = p.clone().project(c); return { x: s.x, y: s.y, to: n.dot(c.position.clone().sub(p).normalize()) }; }); return F; })()");
    t.check("both faces are in the picture, and neither has its back to us", see.every(f => Math.abs(f.x) < 0.86 && Math.abs(f.y) < 0.8 && f.to > -0.35), JSON.stringify(see.map(f => [f.x.toFixed(2), f.y.toFixed(2), f.to.toFixed(2)])));
    await k.until("N.log.includes('goes')", "maybe. And she's outside", 60000); await k.until("N.who.mirel.z > 4", "really", 9000); t.check("what was said", (await k.said()).join() === "soaskme,forawalk,maybewalk", (await k.said()).join()); } },
  // the cushion, and the next number
  cushion: { at: "who&from=ask", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.log.includes('sat')", "somebody sits down on it", 40000); t.check("on his cushion", await k.get("N.who.bubby.sits && Math.abs(N.who.bubby.x - N.cush.position.x) < 0.1")); await k.until("N.log.includes('thinks')", "it thinks", 10000); t.check("not yet", (await k.get("N.S.n")) === 38); await k.until("N.S.n === 39", "39", 6000); await k.until("N.over", "and it stays there", 9000); t.check("39", (await k.get("N.S.n")) === 39); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, only = process.env.FIVE || "";
    for (const p of parts) if (!only || only.split(",").includes(p)) {
      const P = PARTS[p]; await t.page.goto(`${origin}/3d/storymode.html?test&storymode=1&try=${P.at}`);
      if (!await t.until(`window.__lulu3d && __lulu3d.state === '${P.state}'`, p + ": it opens", 120000)) return;
      await t.page.evaluate(async ([at, mod]) => {
        const M = await import(at + mod + ".js"), G = await import(at + "guard.js"), T = await import(at + "talk.js"), C = await import("/3d/js/core/ctx.js"), now = () => (M.rope ? M.rope.st : M.now()), W = window.__K = { now, near: 9, who: "", n: 0, bad: "", calls: 0, tri: 0, at: "", said: () => T.log.slice() };
        C.hook("prerenderView", (dt, cam) => { const N = now(); if (!N || !C.ctx.view) return; W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(C.ctx.view.scene)) { if ((f.gone || 0) > 0.5) continue; f.obj.updateMatrixWorld(true); const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = f.def.name + " in " + (N.shot || "road") + " " + (N.st || 0).toFixed(2) + " s"; } }
          if (N.want && N.phase !== "door") W.bad = N.phase + " " + N.shot; if (N.t > 1) { const r = C.ctx.renderer.info.render; if (r.calls > W.calls) { W.calls = r.calls; W.at = N.shot || "road"; } W.tri = Math.max(W.tri, r.triangles); } });
      }, [HERE, P.mod]);
      const wrap = js => `(() => { const N = window.__K.now(); if (!N) return null; return ${js}; })()`, k = { get: js => t.L(wrap(js)), until: (js, what, ms = 15000) => t.until(wrap(js), what, ms), press: () => t.page.keyboard.press("KeyE"), said: () => t.L("window.__K.said()") };
      await P.run(t, k); const w = await t.L("({ near: __K.near, who: __K.who, n: __K.n, bad: __K.bad, calls: __K.calls, tri: __K.tri, at: __K.at })"); t.check(p + ": nobody nearer to the lens than 0.6 m", w.n > 40 && w.near > 0.59, JSON.stringify(w)); t.check(p + ": no button that does nothing", !w.bad, w.bad); t.check(p + ": at most 170 draws, 200000 triangles", w.calls <= 170 && w.tri <= 200000, w.calls + " / " + w.tri + " " + w.at);
    }
  },
});
