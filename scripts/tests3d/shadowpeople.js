// 🌑 WHO THE PEOPLE'S SHADOW BATCH HOLDS (lod.js, ci/glowup6): nobody of a room that was thrown away (they had a parent, the dead room, and stayed for good with all of it), nobody at all
// where no shadows are drawn; but a pooled room's people cast again when it comes back, however long it was away. Found by ci/bugs-israel.
module.exports = {
  name: "shadowpeople", viewport: { width: 320, height: 180 }, save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    await t.L(`import("/3d/js/lod.js").then(m => { const c = __lulu3d.ctx, T = c.THREE, R = __lulu3d.renderer, geo = new T.BoxGeometry(1, 1, 1), mat = new T.MeshLambertMaterial(), cam = new T.PerspectiveCamera(50, 1, 0.1, 50), rt = new T.WebGLRenderTarget(4, 4); cam.position.z = 8;
      const B = window.__sp = { info: () => m.shadowBatchInfo(R), rooms: {}, weak: {}, room(id) { const s = new T.Scene(), sun = new T.DirectionalLight(), p = new T.Group(), q = new T.Mesh(geo, mat); sun.castShadow = true; sun.position.set(2, 5, 4); sun.shadow.mapSize.set(16, 16); q.castShadow = true; p.add(q); s.add(sun, sun.target, p); m.shadowBatch(p); B.rooms[id] = { s, q, p }; B.weak[id] = new WeakRef(s); },
        draw(id, n = 1) { const was = R.getRenderTarget(), o = B.rooms[id]; R.setRenderTarget(rt); for (let i = 0; i < n; i++) { R.shadowMap.needsUpdate = true; c.rawRender(o.s, cam); } R.setRenderTarget(was); return o.q.castShadow; } }; return true; })`);
    const cdp = await t.page.context().newCDPSession(t.page); await cdp.send("HeapProfiler.enable"); const gc = async () => { for (let i = 0; i < 3; i++) { await t.frames(3); await cdp.send("HeapProfiler.collectGarbage"); } };
    await t.L(`(__sp.room("dead"), __sp.room("pool"), __sp.room("never"), true)`);
    const a = await t.L(`({ dead: __sp.draw("dead", 2), pool: __sp.draw("pool", 2) })`); t.check("in the room drawn, she casts through the batch", a.dead === false && a.pool === false, JSON.stringify(a));
    // away for longer than it waits: other rooms are drawn meanwhile
    await t.L(`(__sp.room("other"), __sp.draw("other", 700), delete __sp.rooms.dead, delete __sp.rooms.never, true)`); await gc();
    const b = await t.L(`({ dead: !!__sp.weak.dead.deref(), never: !!__sp.weak.never.deref(), pool: !!__sp.weak.pool.deref(), own: __sp.rooms.pool.q.castShadow })`);
    t.check("a room thrown away is let go, with everyone in it", !b.dead, JSON.stringify(b)); t.check("…and one no shadow pass ever drew (LOW)", !b.never, JSON.stringify(b)); t.check("a pooled room's people have their own shadows back meanwhile", b.pool && b.own, JSON.stringify(b));
    t.check("…and are in the batch again when it is back", await t.L(`__sp.draw("pool", 2)`) === false, ""); await t.L(`(__sp.rooms = {}, true)`);
  },
};
