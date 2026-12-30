// Story Mode, 6.7 "Who has Bunim?": the shoe and the question (whohas.js, try=rope&from=who), after them (whodrive.js, in the story itself), the string and the bench (thirtynine.js, try=who&from=…). Pieces, each in a small file of its own.
// Always: nobody who's drawn is nearer to the lens than 0.6 m; the button is only there when it does something; draws and triangles stay in what a phone can do.
const HERE = "/3d/js/features/fivemin/";
const PARTS = {
  // a shoe, four sentences, a finger, and they run
  shoe: { at: "rope&from=who", mod: "rope", state: "smRope", async run(t, k) {
    await k.until("N.log.includes('sat')", "she sits down beside her", 20000); t.check("she's in her stockings, and there's water in the shoe", await k.get("!N.who.mirel.f.on.shoes && N.who.mirel.sits && N.who.bubby.sits")); t.check("the hump is dry", await k.get("N.P.deep < 0"));
    await k.until("N.log.includes('quiet')", "who has Bunim?", 60000); await k.until("['zaidy','bubbe','leibish','bathrobe','fraidy','judge','feldstein'].every(q => N.who[q].look === N.who.bubby.f.B.head)", "all of them look at one of them", 6000); await k.until("N.log.includes('run')", "they run", 20000); await k.until("N.who.leibish.v > 1.9", "really", 4000);
    await k.until("N.log.includes('rolls')", "it rolls", 20000); t.check("and the door is still open", (await k.get("N.log.filter(q => q.startsWith('in:')).length")) < 8); await k.until("N.over", "over", 15000); t.check("all eight are in it, and Mirel is with Lulu", await k.get("N.log.filter(q => q.startsWith('in:')).length === 8 && N.who.mirel.rides"));
    t.check("what was said", (await k.said()).join() === "whosaidit,didiwanttea,didyougetit,nonever,whohasbunim,dontlookatme", (await k.said()).join()); } },
  // she opens it
  opens: { at: "who", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.shot === 'him'", "a 37, and a man in a suit", 25000); t.check("37, a bow, the hat on his knee", await k.get("N.S.n === 37 && N.T.bow.visible && !N.T.gone && N.b.f.capAt === 'knee'")); await k.until("N.want", "the door is hers", 20000); await k.press(); await k.until("N.opened === 'lulu'", "she opens it", 3000); await k.until("N.T.k > 0.98 && N.S.door > 0.4", "the string goes tight", 4000);
    t.check("still 37: it takes a moment", (await k.get("N.S.n")) === 37); await k.until("N.log.includes('falls')", "far inside something falls over", 6000); await k.until("N.S.n === 38 && N.shot === 'show'", "ding", 8000); t.check("ten to five", await k.get("Math.abs(N.min - 50) < 0.01 || N.min === undefined")); await k.until("N.jerk > 0.6", "nine minutes to five", 8000);
    await k.until("N.log.includes('pockets')", "both hands in her pockets", 12000); t.check("the string lies before her feet, and no bow any more", await k.get("N.T.gone && !N.T.bow.visible && Math.hypot(N.who.fraidy.x - 0.12, N.who.fraidy.z - 2.04) < 0.5")); await k.until("N.log.includes('38')", "that's me", 8000); } },
  // nobody touches anything: a foot in the door
  malka: { at: "who&from=door", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.want", "the door is hers", 20000); await k.until("N.log.includes('malka')", "so long nobody does anything", 20000); await k.until("N.opened === 'malka'", "Malka does", 6000); await k.until("N.S.n === 38", "and it's the same", 14000); } },
  // that's me. Oh
  him: { at: "who&from=him", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.shot === 'oh'", "he has seen who's in the door", 12000); t.check("he stands, his hat in his hands", await k.get("!N.b.sits && N.b.f.capAt === 'hands'")); await k.until("N.log.includes('mayors')", "the others find the mayors very interesting", 30000); t.check("all seven of them, and Lulu", await k.get("['judge','feldstein','leibish','bathrobe','fraidy','malka','bubby','lulu'].every(q => Math.sin(N.who[q].h) > 0.8)"));
    await k.until("N.shot === 'down' && N.who.bubbe.z > 7", "down the steps", 12000); t.check("he's behind her, with her handbag", await k.get("N.who.zaidy.z < N.who.bubbe.z - 0.5 && !!N.bag && N.bag.visible")); t.check("what was said", (await k.said()).join() === "thatsme38,yourelate,didntcall", (await k.said()).join()); } },
  // so ask me: both faces
  ask: { at: "who&from=ask", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.shot === 'ask' && N.st > 1.5", "the two of them", 12000); const see = await k.get("(() => { const c = N.S.set.camera, V = c.position.constructor, F = ['mirel', 'bunim'].map(q => { const b = N.who[q].f.B.head; b.updateWorldMatrix(true, false); const p = new V(0, 0.12, 0.02).applyMatrix4(b.matrixWorld), n = new V(0, 0, 1).transformDirection(b.matrixWorld), s = p.clone().project(c); return { x: s.x, y: s.y, to: n.dot(c.position.clone().sub(p).normalize()) }; }); return F; })()");
    t.check("both faces are in the picture, and neither has its back to us", see.every(f => Math.abs(f.x) < 0.86 && Math.abs(f.y) < 0.8 && f.to > -0.35), JSON.stringify(see.map(f => [f.x.toFixed(2), f.y.toFixed(2), f.to.toFixed(2)])));
    await k.until("N.log.includes('goes')", "maybe. And she's outside", 60000); await k.until("N.who.mirel.z > 4", "really", 9000); t.check("what was said", (await k.said()).join() === "soaskme,itsfriday,justbunim,forawalk,maybewalk", (await k.said()).join()); } },
  // the cushion, and the next number
  cushion: { at: "who&from=cushion", mod: "thirtynine", state: "smThirty", async run(t, k) {
    await k.until("N.log.includes('sat')", "she sits down on it", 12000); t.check("on his cushion", await k.get("N.who.bubby.sits && Math.abs(N.who.bubby.x - N.cush.position.x) < 0.1")); await k.until("N.log.includes('thinks')", "it thinks", 10000); t.check("not yet", (await k.get("N.S.n")) === 38); await k.until("N.S.n === 39", "39", 6000); await k.until("N.over", "and it stays there", 9000); t.check("39", (await k.get("N.S.n")) === 39); } },
  // after them, and then it's in the story: the road, the bus, the lobby
  after: { mod: "whodrive", state: "playing", async run(t, k) {
    t.check("no line, no storm; the bus", await k.get("N.gap !== 0 && N.b.g.visible && N.R.next > 1e6")); await k.until("N.t > 5 && __lulu3d.ctx.car.speed > 15", "by itself", 12000); const g = await k.get("N.s - __lulu3d.ctx.car.s"); t.check("she stays behind them", g > 9 && g < 36, String(g)); await k.until("N.film", "Mirel, her hands in her lap", 8000); await k.until("N.t > 13", "the road again", 12000);
    await t.page.keyboard.down("KeyW"); await k.until("N.t > 18", "the pedal down", 9000); const h = await k.get("N.s - __lulu3d.ctx.car.s"); await t.page.keyboard.up("KeyW"); t.check("nobody gets past them", h > 7, String(h)); await t.until("__lulu3d.state === 'smThirty'", "and there's City Hall", 30000); t.check("the story knows where it is", (await t.L("__lulu3d.ctx.five.S.beat")) === "thirtynine"); } },
};
module.exports = (name, parts, wide) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: wide ? { width: 844, height: 390 } : { width: 390, height: 844 },
  async run(t) {
    const origin = new URL(t.page.url()).origin, only = process.env.FIVE || "";
    for (const p of parts) if (!only || only.split(",").includes(p)) {
      const P = PARTS[p]; await t.page.goto(`${origin}/3d/storymode.html?test&storymode=1${P.at ? "&try=" + P.at : ""}`);
      if (!P.at) { if (!await t.until("window.__lulu3d && __lulu3d.state === 'title' && __lulu3d.ctx.five", p + ": the story's page", 120000)) return; await t.L("(() => { const X = __lulu3d.ctx.five; X.open = 6; X.begin(6); Object.assign(X.facts(), { came: 'with', went: 'them' }); X.play('whodrive'); })()"); }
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
