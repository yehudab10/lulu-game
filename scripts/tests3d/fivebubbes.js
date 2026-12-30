// Story Mode, chapters 4 and 6: Bubbe's house from inside (features/fivemin/bubbes.js). By itself, and in the street, behind the window of 1.2 (dish.js › makePlace({ home: true })). `FIVE=rooms|street` runs one part.
// The drawer is full and shut till somebody opens it, the front door turns into the hall, the lamp goes out, the clock goes; walls are behind whoever stands in a room, and nothing stays on the card.
module.exports = {
  name: "fivebubbes", save3d: { settings: { quality: process.env.FIVE_LOOK || "low" } }, hasTouch: true, viewport: { width: 390, height: 844 },
  async run(t) {
    const only = process.env.FIVE || "", want = k => !only || only.split(",").includes(k), origin = new URL(t.page.url()).origin;
    await t.page.goto(origin + "/3d/storymode.html?test&storymode=1"); if (!await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the story's page", 120000)) return;
    const run = (street) => t.page.evaluate(async street => {
      const M = "/3d/js/features/fivemin/", c = await import("/3d/js/core/ctx.js"), R = await import(M + "bubbes.js"), D = await import(M + "dish.js"), THREE = await import("three"), G = c.ctx.renderer, r = {}, V = THREE.Vector3; if (street) await D.need();
      let S, H; const view = (p, l, f = 60) => { const cam = H.set.camera; cam.position.set(...p); cam.lookAt(new V(...l)); cam.fov = f; cam.aspect = 390 / 844; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); G.render(H.set.scene, cam); return [G.info.render.calls, G.info.render.triangles]; };
      if (street) { S = D.makePlace({ again: true, home: true, night: true, blind: 0 }); H = S.rooms; } else { H = R.makeBubbes(); S = { update: dt => H.update(dt), dispose: () => H.dispose() }; } const at = (x, y, z) => H.spot(x, y, z).toArray(), B = R.B, step = () => S.update(1 / 30, 0, 52); step();
      r.sizes = [view(at(-4.6, 1.5, 0.75), at(-1.6, 1, 0.6)), view(at(-5.4, 1.5, 1.6), at(-5.4, 1, -2.6)), street ? view([0.5, 1.5, 49.5], [-6.4, 1.2, 54]) : null].filter(Boolean);
      // a wall behind everybody: from the middle of each room there's something in every direction, nearer than its far corner
      const ray = new THREE.Raycaster(), hit = (x, y, z, dx, dz) => { ray.set(H.spot(x, y, z), new V(dx, 0, dz).normalize()); const q = ray.intersectObject(H.obj, true).filter(h => h.object.visible); return q.length ? q[0].distance : 99; }; r.holes = []; for (const [n, x, z] of [["kitchen", -2.6, -0.4], ["hall", -5.3, -0.2]]) for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, d = hit(x, 2.3, z, Math.sin(a), Math.cos(a)); if (d > 6) r.holes.push(n + " " + i * 15 + "° " + d.toFixed(1)); }
      r.shut = !H.drawer.coins.visible; const x0 = H.drawer.position.x; H.A.drawer = 1; step(); r.open = H.drawer.coins.visible && H.drawer.coins.count > 80 && x0 - H.drawer.position.x > 0.2;
      const leaf = () => { const b = new THREE.Box3().setFromObject(H.door), o = H.obj.position; return [b.min.x - o.x, b.max.x - o.x, b.min.z - o.z, b.max.z - o.z]; }; const d0 = leaf(); H.A.door = 1; step(); const d1 = leaf(); r.door = d0[3] < B.kitchen[2] + 0.2 && d1[3] > B.kitchen[2] + 0.9 && d1[1] < B.hall[1]; r.leaf = [d0, d1].map(q => q.map(v => +v.toFixed(2)));
      const l = H.lights.lamp.intensity; H.A.lamp = 0; step(); r.dark = l > 5 && H.lights.lamp.intensity === 0; r.hers = (H.A.coat = false, step(), !H.obj.getObjectByName("HerCoat").visible); if (street) r.model = (() => { let on = []; S.set.scene.traverse(o => { if (o.isMesh && o.visible && o.material.name === "BubbeDoor") on.push(o.name); }); return on.length; })();
      S.dispose(); return r;
    }, street);
    for (const [k, name] of [["rooms", "by itself"], ["street", "in the street"]]) if (want(k)) {
      const r = await run(k === "street"); t.check(name + ": it's light enough", r.sizes.every(([c, n]) => c < (k === "street" ? 200 : 90) && n < (k === "street" ? 120000 : 60000)), JSON.stringify(r.sizes)); t.check(name + ": walls all round", !r.holes.length, r.holes.join(", "));
      t.check(name + ": the drawer is shut, and full", r.shut && r.open); t.check(name + ": the front door opens into the hall", r.door, JSON.stringify(r.leaf)); t.check(name + ": the lamp goes out", r.dark); t.check(name + ": her coat comes off the hook", r.hers); if (k === "street") t.check("the painted door isn't in the way", r.model === 0);
    }
  },
};
