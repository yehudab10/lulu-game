// ✨ POLISH 1 — THE PICTURES (ci/polish1): a passer-by's line on the street, upright and sideways, at the play camera, HUD
// on, plus the check behind it: a world bubble sits whole inside the safe area (hud.js › bubbleSpot) — side gutters, under
// the hearts / coins / the objective line, over the ✋ prompt. (→ smoke-shots/3d-polish1pics-*.png with --shots.)
module.exports = {
  name: "polish1pics",
  fast: false,
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=world,foot,day,town,decor,places,parking,onegame,exits,homes,interiors,phone,shops",
  save2d: { totalCoins: 5130 },
  save3d: { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = c => t.game(c);
    await g(`L3.setState("title")`);
    await t.frames(10);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot at home", 90000)) return;
    await g(`(ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), true)`);
    await t.frames(60);
    const LINES = await t.L(`import("./js/features/foot/lines.js").then(m => m.FOOT_PED_REPLY)`);
    const long = LINES.slice().sort((a, b) => b.length - a.length)[0];
    // the passer-by nearest the edge of the picture says the pool's longest line (the hard case: a wide bubble by a side)
    const say = () => t.L(`(() => { const ctx = __lulu3d.ctx; const F = ctx.foot.debug.F, cam = ctx.camera; let best = null, bx = -1;
      for (const q of F.peds) { const o = q.p.obj; if (!o.visible) continue; const p = o.getWorldPosition(new (o.position.constructor)()); const d = Math.hypot(p.x - ctx.foot.pos.x, p.z - ctx.foot.pos.z); p.y += 1.9; p.project(cam);
        if (p.z > 1 || Math.abs(p.x) > 1.1 || Math.abs(p.y) > 1 || d > 30) continue; if (Math.abs(p.x) > bx) { bx = Math.abs(p.x); best = q; } }
      if (!best) return null; const b = ctx.foot.bubble(best.p.obj, ${JSON.stringify(long)}, 30, { own: true }); b.el.classList.remove("calm-off"); window.__pb = b.el; return +bx.toFixed(2); })()`);
    // (townsfolk off the homes' crowd aren't foot's own passers-by: a few of those are stood around her, one will be in the picture)
    await g(`(() => { const D = ctx.foot.debug, F = D.F; for (const ds of [4, 7, 10]) for (const d of [-9, -5, -2.5, 2.5, 5, 9]) D.spawnPed({ s: F.s + ds, d: (F.d || 0) + d, speed: 0, drunk: false, key: "npcWoman" }); return F.peds.length; })()`);
    await t.frames(10);
    // she turns to face them (the play camera follows her round)
    await g(`(() => { const F = ctx.foot.debug.F, a = ctx.foot.pos, q = F.peds.map(q => q.p.obj.position).sort((u, v) => Math.hypot(u.x - a.x, u.z - a.z) - Math.hypot(v.x - a.x, v.z - a.z))[2]; const yaw = Math.atan2(q.x - a.x, q.z - a.z);
      ctx.foot.obj.rotation.y = yaw; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = yaw; ctx.cam.free.pitch = 0.2; } return true; })()`);
    await t.frames(60);
    let at = null;
    for (let k = 0; k < 40 && at == null; k++) { at = await say(); if (at == null) await t.frames(30); }
    if (at == null) console.log("   · diag:", await t.L(`(() => { const ctx = __lulu3d.ctx, F = ctx.foot.debug.F; return JSON.stringify({ n: F.peds.length, s: F.s, d: F.d, pos: [ctx.foot.pos.x, ctx.foot.pos.z].map(Math.round), cam: ctx.camera.position.toArray().map(Math.round), view: !!ctx.view, peds: F.peds.slice(0, 6).map(q => { const o = q.p.obj, p = o.position.clone(); const w = [Math.round(p.x), Math.round(p.z), o.visible, !!o.parent]; p.y += 1.9; p.project(ctx.camera); return w.concat([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(3)]); }) }); })()`));
    if (at == null) { t.check("a passer-by in view to say a line", false, "nobody walked into the picture in 40 s"); return; }
    const box = () => t.L(`(() => { const r = window.__pb.getBoundingClientRect(), out = { l: Math.round(r.left), r: Math.round(innerWidth - r.right), t: Math.round(r.top), b: Math.round(r.bottom), on: [] };
      for (const sel of ["#hud .hud-tl .pill", "#phoneBtn", "#pauseBtn", "#objLine:not(.empty) .obj-main > *", "#slot-bottom .prompt", "#touch .tbtn", "#touch #stickBase"]) for (const e of document.querySelectorAll(sel)) {
        const q = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!q.width || cs.visibility === "hidden" || cs.display === "none" || +cs.opacity < 0.05) continue;
        if (q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) out.on.push(sel); }
      return out; })()`);
    for (const [w, h] of [[390, 844], [844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(20);
      const b = await box();
      t.check(`${w}x${h}: the passer-by's line is whole on the screen, off every HUD piece (${JSON.stringify(b)})`, b.l >= 6 && b.r >= 6 && b.t >= 6 && b.b <= h - 6 && !b.on.length, JSON.stringify(b));
      await t.shot(`street-bubble-${w}x${h}`);
    }
    // a shop line: the pizza shop's first person in view speaks (the room's own camera; the sprite bubbles — interiors/fx.js)
    await t.page.setViewportSize({ width: 390, height: 844 });
    await g(`(ctx.interiors.shopsPizza.enter({ exit: () => { L3.setState("footRun", { resume: "interior" }); } }), true)`);
    if (!await t.until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready && __interiors.room.def.id === "shopsPizza"`, "in the pizza shop", 60000)) return;
    await t.frames(90);
    for (const [w, h] of [[390, 844], [844, 390]]) {
      await t.page.setViewportSize({ width: w, height: h });
      await g(`(() => { const r = __interiors.room, q = r.people[0]; r.bubbles.clear(); const a = r.lulu.obj.position, b = q.p.obj.position, yaw = Math.atan2(b.x - a.x, b.z - a.z); r.lulu.obj.rotation.y = yaw; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = yaw; ctx.cam.free.pitch = 0.2; } return true; })()`);
      await t.frames(40);
      await g(`(() => { const r = __interiors.room; r.bubble("Lulu! The usual? You don't have a usual. Pick one already!", r.people[0].p.obj, 30); return true; })()`);
      await t.until(`__interiors.room.bubbles.list.length > 0`, "the line is said", 20000);
      await t.frames(30);
      const c = await t.L(`(() => { const r = __interiors.room, b = r.bubbles.list[0], q = b.rect; return q ? { x0: +q.x0.toFixed(2), x1: +q.x1.toFixed(2), y0: +q.y0.toFixed(2), y1: +q.y1.toFixed(2) } : null; })()`);
      t.check(`${w}x${h}: the shop line is whole in the picture (${JSON.stringify(c)})`, !!c && c.x0 > -0.99 && c.x1 < 0.99 && c.y0 > -0.99 && c.y1 < 0.99, JSON.stringify(c));
      await t.shot(`shop-bubble-${w}x${h}`);
    }
  },
};
