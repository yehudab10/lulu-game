// 📵 Pictures drawn ONCE into a texture of their own, after the graphics were taken away and came back (core/comeback.js; ci/glowup6; the shadows and the paint: contextback.js). The mugshot on the
// WANTED posters and the garage's studio light are drawn again; the coaster's photo can't be (that moment is over): the board shows none and nobody pays for an empty one; and of a thing drawn
// many times the copies IN VIEW are drawn, not the first ones of the list (core/instcull.js).
module.exports = {
  name: "contextback2", viewport: { width: 480, height: 270 }, query: "&enable=law,garage,coneypark,coney,town,decor", save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await t.L(`(async () => { const c = __lulu3d.ctx, T = c.THREE, R = __lulu3d.renderer, cops = await import("/3d/js/features/law/cops.js"), park = await import("/3d/js/features/coneypark/coaster.js"), P = await import("/3d/js/features/coneypark/print.js"), I = await import("/3d/js/core/instcull.js"), G = await import("/3d/js/features/garage/shop.js");
      const B = window.__b2 = { P, S: park.debug.S, shop: G.shopDebug };
      const read = rt => { const px = new Uint8Array(rt.width * rt.height * 4); R.readRenderTargetPixels(rt, 0, 0, rt.width, rt.height, px); return px; }, into = (fn, bg = "#000") => { const rt = new T.WebGLRenderTarget(64, 64), was = R.getRenderTarget(), old = new T.Color(), a = R.getClearAlpha(); R.getClearColor(old); try { R.setRenderTarget(rt); R.setClearColor(bg, 1); R.clear(); fn(); return read(rt); } finally { R.setRenderTarget(was); R.setClearColor(old, a); rt.dispose(); } }, lit = px => { let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 60) n++; return n; };
      // a texture as it is now, on a square of its own
      const flat = map => { const s = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({ map, toneMapped: false })); s.add(q); const px = into(() => c.rawRender(s, new T.OrthographicCamera(-1, 1, 1, -1, -1, 1))); q.geometry.dispose(); q.material.dispose(); return px; };
      B.mug = () => { const m = cops.mugshot(); return m ? lit(flat(m)) : -1; };
      // a shiny ball under the garage's light alone
      B.env = () => { const e = B.shop.set && B.shop.set.scene.environment; if (!e) return -1; const s = new T.Scene(), q = new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshStandardMaterial({ metalness: 1, roughness: 0.4 })), cam = new T.PerspectiveCamera(40, 1, 0.1, 10); s.environment = e; s.add(q); cam.position.z = 4; const px = into(() => c.rawRender(s, cam)); q.geometry.dispose(); q.material.dispose(); return lit(px); };
      // forty boxes in a row high above the world; the camera sees the last three
      const im = B.im = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1, 4, 4, 4), new T.MeshBasicMaterial({ color: "#ff0000", fog: false }), 40), m = new T.Matrix4(); for (let i = 0; i < 40; i++) im.setMatrixAt(i, m.makeTranslation(i * 6, 900, 0)); im.name = "contextbackRow"; c.scene.add(im); I.cullCopies(im); const cam = new T.PerspectiveCamera(60, 1, 0.1, 60); cam.position.set(37 * 6 + 6, 900, 14); cam.updateMatrixWorld();
      B.row = () => { const px = into(() => R.render(c.scene, cam)); let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 120 && px[i + 1] < 60 && px[i + 2] < 60) n++; return n; };
      return true; })()`);
    await g(`(ctx.garage.open("cars"), true)`); if (!await t.until(`__b2.shop.set && __b2.shop.set.scene.environment`, "the garage's room stands", 60000)) return;
    if (!await t.until(`__b2.mug() > 0`, "there is a mugshot", 30000)) return;
    // the photo at the drop: a picture in the board's texture, as photo() leaves it
    await t.L(`(() => { const c = __lulu3d.ctx, T = c.THREE, R = __lulu3d.renderer, S = __b2.S, rt = S.shot = new T.WebGLRenderTarget(440, 280, { samples: 0 }), was = R.getRenderTarget(); R.setRenderTarget(rt); R.setClearColor("#8CC4F0", 1); R.clear(); R.setRenderTarget(was); S.photo = { hands: true, at: 0 }; S.print = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: rt.texture })); new T.Group().add(S.print); return true; })()`);
    const now = `({ mug: __b2.mug(), env: __b2.env(), row: __b2.row() })`, base = await t.L(now); t.check("before: a mugshot, light in the garage, the three boxes in view", base.mug > 3000 && base.env > 300 && base.row > 60, JSON.stringify(base));
    for (const turn of [1, 2]) {
      await t.L(`(() => { const x = window.__lose = window.__lose || __lulu3d.renderer.getContext().getExtension("WEBGL_lose_context"); __b2.row(); x.loseContext(); })()`); await t.page.waitForTimeout(700); await t.L(`(__lose.restoreContext(), true)`); await t.page.waitForTimeout(1000); await t.frames(20);
      const r = await t.L(now), like = k => Math.abs(r[k] - base[k]) <= base[k] * 0.05;
      t.check(`back again (${turn}): the mugshot is on the poster`, like("mug"), JSON.stringify([base.mug, r.mug])); t.check(`back again (${turn}): the garage is lit`, like("env"), JSON.stringify([base.env, r.env])); t.check(`back again (${turn}): the boxes in view are drawn`, like("row"), JSON.stringify([base.row, r.row]));
    }
    const p = await t.L(`({ shot: !!__b2.S.shot, photo: !!__b2.S.photo, print: !!__b2.S.print, sold: __b2.P.makePrint(__b2.S.shot) })`); t.check("the coaster's board has no empty photo, and none is sold", !p.shot && !p.photo && !p.print && !p.sold, JSON.stringify(p));
    await t.L(`(__b2.im.removeFromParent(), __b2.im.dispose(), true)`);
  },
};
