// 💺 Business class (features/abroad/cabin.js): nothing stands between the lens and her face or her dinner (the wall in front of her was as high as her
// chin), and the map's screen is only up while she looks at it. Upright.
module.exports = {
  name: "bizcabin", viewport: { width: 390, height: 844 }, query: "&abroad=1&enable=airport,interiors,foot,town", save2d: { totalCoins: 6000 },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, R = "window.__interiors.room"; await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`); await t.frames(30);
    await g(`(() => { const A = ctx.abroad, D = A.debug; D.passport(); A.buy(A.onSale("out")[0].k, "business"); D.TK.advance("boarded"); ctx.interiors.tkaCabin.enter({ exit() {} }); return true; })()`);
    if (!await t.until(`${R} && ${R}.ready && ${R}.def.id === "tkaCabin"`, "on the plane", 60000)) return; await t.frames(40);
    t.check("she's in business", await g(`${R}.data.biz === true`));
    // what a ray from the lens meets on its way to a point: null = nothing before it
    const clear = (dx, y, dz) => g(`import("three").then(T => { const r = ${R}, m = r.data.mine, c = r.set.camera, to = new T.Vector3(m.x + ${dx}, ${y}, m.z + ${dz}), k = new T.Raycaster(); c.updateMatrixWorld(); const v = to.clone().sub(c.position), d = v.length(); k.set(c.position.clone(), v.normalize()); k.camera = c; k.far = d - 0.22;
      const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }, hers = o => { for (; o; o = o.parent) if (o === r.lulu.obj || o === r.data.tray) return true; return false; }; const h = k.intersectObjects(r.set.scene.children, true).find(q => shown(q.object) && !hers(q.object)); const p = to.project(c); return { hit: h ? (h.object.name || "wall") : null, x: +p.x.toFixed(2), y: +p.y.toFixed(2) }; })`);
    const a = await clear(0, 0.95, 0); t.check("her face, with nothing in front of it", !a.hit && Math.abs(a.y) < 0.9, JSON.stringify(a));
    await g(`(() => { const d = ${R}.data; d.tray.visible = true; d.shot = "meal"; return true; })()`); await t.frames(20);
    const b = await clear(-0.24, 0.72, 0), c = await clear(0, 1.3, 0); t.check("her dinner too, and the top of her head", !b.hit && b.y > -0.75 && c.y < 0.95, JSON.stringify([b, c]));
    t.check("no screen in the way", await g(`${R}.data.screen.visible === false`)); await g(`(${R}.data.shot = "map", true)`); await t.frames(10); t.check("…it's up for the map", await g(`${R}.data.screen.visible === true`));
  },
};
