// Story Mode: nobody before the lens (features/fivemin/guard.js). It plays the scenes with a hand on nothing and looks at every picture they make, right before it's drawn: whoever is still to be seen is no nearer than CLEAR.near
// to the lens, and the faces a scene has named have nobody else's head before them. `FIVE=<part>` runs one; `guard` puts people into its way by hand.
const PARTS = { home: [[1, "night", 44], [1, "window", 46]], street: [[1, "street", 24], [1, "outside", 62]], kitchen: [[2, "ima", 62], [2, "second", 46]], lot: [[2, "townout", 78, "out = 1"]] };
module.exports = (name, parts) => ({
  name, save2d: { totalCoins: 777, ownedSkins: ["pink", "blue"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } }, hasTouch: true, viewport: { width: 640, height: 320 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => parts.includes(k) && (!only || only.split(",").includes(k)), origin = new URL(t.page.url()).origin, X = "__lulu3d.ctx.five";
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && ${X}`, "the story's page", 120000)) return;
    await t.page.evaluate(async () => {
      const at = "/3d/js/features/fivemin/", C = await import("/3d/js/core/ctx.js"), G = await import(at + "guard.js"), S = await import(at + "state.js"), W = window.__W = { t: 0, n: 0, near: 9, who: "", G, C, facts: S.facts };
      const see = (scene, cam) => { W.n++; cam.updateMatrixWorld(); for (const f of G.drawn(scene)) { if ((f.gone || 0) > 0.6) { W.faded = Math.max(W.faded || 0, f.gone); continue; } const d = G.distance(f, cam.position); if (d < W.near) { W.near = d; W.who = f.def.name + " @" + W.t.toFixed(1) + " gone " + (f.gone || 0).toFixed(2); } } };
      C.hook("tick", dt => { W.t += dt; }, 999); C.hook("prerenderView", (dt, cam) => { if (C.ctx.view) see(C.ctx.view.scene, cam); }, -950); C.hook("prerender", (dt, cam) => { if (!C.ctx.view) see(C.ctx.scene, cam || C.ctx.camera); }, -950);
    });
    const begin = (ch, beat, f) => t.game(`(ctx.five.talk.log.length = 0, ctx.five.begin(${ch}), ${f ? "window.__W.facts()." + f : 0}, ctx.five.play("${beat}"))`).then(() => t.until(`${X}.S.beat === "${beat}" && ${X}.stage.world.on && __lulu3d.state !== "title"`, beat + ": begins", 90000));
    for (const p of parts) if (want(p) && PARTS[p]) for (const [ch, beat, s, f] of PARTS[p]) {
      if (!await begin(ch, beat, f)) continue; const t0 = await t.L("(Object.assign(window.__W, { n: 0, near: 9, who: '', faded: 0 }), window.__W.t)"); await t.until(`window.__W.t > ${t0 + s}`, beat + ": " + s + " seconds of it", 240000);
      const w = await t.L("({ n: window.__W.n, near: window.__W.near, who: window.__W.who, faded: window.__W.faded })"), min = await t.L("window.__W.G.CLEAR.near"); t.check(beat + ": nobody one still sees is nearer than " + min + " m", w.n > 60 && w.near > min - 0.02, JSON.stringify(w));
    }
    if (want("guard")) {
      if (!await begin(2, "ima")) return; await t.until(`__lulu3d.state === "smKitchen" && window.__W.G.drawn(__lulu3d.ctx.view.scene).length > 2`, "guard: three of them in a room", 60000);
      const r = await t.L(`(() => { const { G } = window.__W, v = __lulu3d.ctx.view, V = v.camera.position.constructor, c = v.camera.clone(), [a, b] = G.drawn(v.scene), R = {}; const head = f => { G.distance(f, c.position); f.obj.updateWorldMatrix(true, true); return new V(0, 0.15, 0.02).applyMatrix4(f.B.head.matrixWorld); };
        const put = p => { c.position.copy(p); c.lookAt(head(a)); c.updateMatrixWorld(); }, h = head(a);
        put(h.clone().add(new V(0.3, 0, 0))); const p0 = c.position.clone(); G.guard(c, v.scene, 0.016); R.fades = a.gone; R.still = c.position.distanceTo(p0);
        put(h.clone().add(new V(3, 0.2, 0))); G.guard(c, v.scene, 0.016); R.back = a.gone;
        G.faces(c, a); put(h.clone().add(new V(0.3, 0, 0))); G.guard(c, v.scene, 0.016); R.keeps = a.gone; R.off = G.distance(a, c.position); const p1 = c.position.clone(); G.guard(c, v.scene, 0); G.guard(c, v.scene, 0); R.same = c.position.distanceTo(p1);
        G.faces(c, a, b); const k = b.obj.position.clone(); { const q = head(b), e = head(a); b.obj.position.add(new V(e.x + 1.1 - q.x, e.y - q.y, e.z - q.z)); b.obj.updateWorldMatrix(true, true); } const h2 = head(a), side = () => { const q = head(b), dx = h2.x - c.position.x, dz = h2.z - c.position.z, l = Math.hypot(dx, dz); return Math.abs(((q.x - c.position.x) * dz - (q.z - c.position.z) * dx) / l); };
        const place = () => { c.position.set(h2.x + 3.2, h2.y, h2.z + 0.05); c.lookAt(h2); c.updateMatrixWorld(); }; place(); R.before = side(); for (let i = 0; i < 150; i++) { place(); G.guard(c, v.scene, 0.033); } R.after = side(); b.obj.position.copy(k); G.faces(c); return R; })()`);
      t.check("guard: a stranger right before the lens isn't drawn, and the lens stays", r.fades === 1 && r.still < 1e-6, JSON.stringify(r)); t.check("guard: three metres off she's all there", r.back === 0, JSON.stringify(r));
      t.check("guard: whom it's about stays, and the lens steps back", !r.keeps && r.off > 0.58, JSON.stringify(r)); t.check("guard: standing still (the pause menu) nothing adds up", r.same < 1e-4, JSON.stringify(r)); t.check("guard: with somebody before her face the lens moves over", r.before < 0.1 && r.after > 0.25, JSON.stringify(r));
    }
  },
});
