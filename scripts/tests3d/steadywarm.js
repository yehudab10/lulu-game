// WHAT GETS A SET READY COUNTS ITS LAMPS THE WAY ITS PICTURE DOES (fivemin/steady.js, app.js › compileForPicture). A set that keeps its number of lamps the same speaks for every lamp in it, also for one that's hung up later; who asked for the shaders
// before the next picture had that one in the count as well, and all of them were built again the moment one saw the set (7.9's still picture: 23 at once).
module.exports = {
  name: "steadywarm", save3d: { settings: { quality: "low" } },
  async run(t) {
    await t.page.goto(new URL(t.page.url()).origin + "/3d/?test"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the page is there", 120000)) return;
    const R = await t.page.evaluate(async () => {
      const THREE = await import("three"), { makeSet } = await import("/3d/js/core/sets.js"), { steady } = await import("/3d/js/features/fivemin/steady.js"), { Rehearsal, SCREEN } = await import("/3d/js/core/rehearse.js"), { ctx } = __lulu3d, r = ctx.renderer, out = {};
      for (const way of ["compile", "compileAsync", "rehearse"]) {
        const S = makeSet({ light: "indoor" }), lamp = (x = 0) => { const l = new THREE.PointLight("#ffd9a8", 2, 9, 1.5); l.position.set(x, 2, 0); S.scene.add(l); return l; }, m = new THREE.MeshStandardMaterial({ color: "#c08040" }), box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m);
        m.customProgramCacheKey = () => "steadywarm-" + way; S.scene.add(box); S.camera.position.set(0, 1, 5); S.camera.lookAt(0, 0, 0); S.camera.updateMatrixWorld(); lamp(); steady(S.scene, 3); lamp(1); lamp(-1);
        const mine = () => r.info.programs.filter(p => p.cacheKey.includes("steadywarm-" + way)).length, was = r.getRenderTarget();
        if (way === "rehearse") { const q = new Rehearsal(function* (q) { yield* q.shaders([box], { ...SCREEN(S.scene, () => S.camera), target: () => ctx.drawTarget && ctx.drawTarget() }); }); q.blind = true; for (let i = 0; i < 900 && !q.done; i++) { q.tick(); await new Promise(n => setTimeout(n, 5)); } } else await r[way](S.scene, S.camera);
        const made = mine(); r.setRenderTarget(ctx.drawTarget ? ctx.drawTarget() : null); ctx.rawRender(S.scene, S.camera); r.setRenderTarget(was); out[way] = [made, mine()]; S.dispose && S.dispose();
      } return out;
    });
    for (const way in R) t.check(`${way}: the shader that was got ready is the one it's drawn with`, R[way][0] === 1 && R[way][1] === 1, R[way].join(" → ")); t.check("no page errors", !t.errors.length, t.errors.slice(0, 2).join(" | "));
  },
};
