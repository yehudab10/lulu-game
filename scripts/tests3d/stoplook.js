// 🚨 THE TRAFFIC STOP'S PICTURE (ci/polish-connect part 7): while the officer talks, his face and Lulu's are both on the screen, upright and
// sideways (it was the back of her head, and upright he stood off the side); she looks up at him, with her own face in the box; a truck
// or a bus she borrowed never swallows the lens.
module.exports = {
  name: "stoplook", viewport: { width: 390, height: 844 }, hasTouch: true,
  query: "&enable=law,banter,rides,foot,cars,world,town&randomCalls=0",
  save2d: { totalCoins: 300 }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, SEE = `(() => { const car = ctx.car, h = car.h, V = ctx.camera.position.constructor, cam = ctx.camera; cam.updateMatrixWorld();
      const at = (l, f, y) => new V(car.pos.x + Math.cos(h) * l + Math.sin(h) * f, y, car.pos.z - Math.sin(h) * l + Math.cos(h) * f);
      const p2 = v => { const q = v.clone().project(cam); return { x: +q.x.toFixed(2), y: +q.y.toFixed(2), front: q.z < 1 }; };
      const c = cam.position, dx = c.x - car.pos.x, dz = c.z - car.pos.z, box = document.querySelector("#dialog .box"), r = box && box.getBoundingClientRect();
      const q = ctx.banter.pose().head || [0, 0, 0, 1];
      return { cop: p2(at(1.45, 0.15, 1.6)), lulu: p2(at(0.38, -0.4, 1.6)), l: +(dx * Math.cos(h) - dz * Math.sin(h)).toFixed(2), f: +(dx * Math.sin(h) + dz * Math.cos(h)).toFixed(2),
        top: r ? +(1 - 2 * r.top / innerHeight).toFixed(2) : -1, yaw: +(2 * Math.atan2(q[1], q[3])).toFixed(2), who: (document.querySelector("#dialog") || {}).innerText || "" }; })()`;
    const on = (p, s) => p.front && Math.abs(p.x) < 0.86 && p.y < 0.86 && p.y > s.top;
    const stop = async () => {
      await g(`(() => { const r = ctx.world.road, s = ctx.car.s + 300, p = r.point(s, 5, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; return true; })()`); await t.frames(4);
      await g(`(ctx.law._dbg.FORCE.bustOutcome = "free", ctx.law.stop({ reason: "SPEEDING" }))`);
      const ok = await t.until(`__lulu3d.state === "lawBust" && !!document.querySelector("#dialog.open")`, "the officer talks", 20000); await t.frames(60); return ok;
    };
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "driving", 60000)) return;
    if (!await stop()) return;
    let s = await g(SEE);
    t.check("upright: his face and hers are both on the screen, above the words", on(s.cop, s) && on(s.lulu, s), JSON.stringify(s));
    t.check("…seen from in front of her, not from behind", s.f > 2.5, `f ${s.f}`);
    t.check("…and she looks up at him (her left)", s.yaw > 0.3, `yaw ${s.yaw}`);
    await t.until(`document.querySelectorAll("#dialog .opt").length > 1`, "she's asked", 30000); await t.frames(20); s = await g(SEE);
    t.check("…also over a list of answers", on(s.cop, s) && on(s.lulu, s), JSON.stringify(s));
    t.check("the box shows her own face, not the stand-in", await t.L(`!!document.querySelector("#dialog canvas.dlg-face")`));
    await t.page.setViewportSize({ width: 844, height: 390 }); await t.frames(60); s = await g(SEE);
    t.check("sideways: both, above the answers", on(s.cop, s) && on(s.lulu, s), JSON.stringify(s));
    await t.page.setViewportSize({ width: 390, height: 844 }); await g(`(L3.setState("playing"), true)`); await t.frames(6);
    for (const id of ["truck", "bus"]) {
      await t.page.evaluate(id => window.__lulu3d.ctx.rides.debug.board(id), id); await t.frames(10);
      if (!await stop()) return;
      s = await g(SEE);
      t.check(`in a ${id}: the lens is beside it, and he's in the picture`, s.l > 1.3 && on(s.cop, s), JSON.stringify(s));
      await g(`(L3.setState("playing"), true)`); await t.frames(6);
    }
  },
};
