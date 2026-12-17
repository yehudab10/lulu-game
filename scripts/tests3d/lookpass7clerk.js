// 🗨️ LOOKPASS 7 · B — A BUBBLE NEVER COVERS THE CARD SHE'S READING (ci/lookpass7-clerk, 2026-12-17). In a shop the
// clerk's hello (a room speech bubble — a sprite in the 3D picture, features/interiors/fx.js) was drawn right over an open
// rack card. Now a room bubble that would overlap an open card (#screenCard) slides up to just above it, or — no room
// there — isn't drawn while the card is up. Checked at 390×844, 844×390, 667×375: the clothes shop's rack card open, the
// clerk says her hello (and a long line), every frame sampled for a while — no drawn bubble's box overlaps the card.
// `--shots`: smoke-shots/3d-lookpass7clerk-<w>x<h>.png.
const { make, W } = require("../lib/sweepplaces.js");
module.exports = {
  name: "lookpass7clerk",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save2d: { totalCoins: 2400, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, S = make(t);
    await W.install(t);
    try {
      if (!await S.start()) return;
      await W.pause(t, false);
      await S.town("midwood"); await S.onFoot(); await t.frames(20);
      const d = (await S.findDoors()).find(d => d.name === "clothes");
      if (!t.check("Avenue J'adore's door", !!d)) return;
      if (!t.check("into the clothes shop", await S.enter(d, "clothes") === true)) return;
      const fl = await S.flood();
      const cardUp = `(() => { const c = document.querySelector("#screenCard"); return !!(c && c.querySelector(".sp") && c.offsetParent !== null && c.getBoundingClientRect().height > 40); })()`;
      // every drawn bubble's box on the picture vs the card's (pixels)
      const over = () => t.L(`import("three").then(T => { const r = window.__interiors.room, cam = r.set.camera, Wd = innerWidth, H = innerHeight;
        const c = document.querySelector("#screenCard"); if (!c || !c.offsetParent) return null; const q = c.getBoundingClientRect();
        const out = []; for (const b of r.bubbles.list) { if (!(b.mat.opacity > 0.02)) continue; const P = b.sp.position;
          const sx = b.sp.scale.x * (b.fill || 1) / 2, sy = b.sp.scale.y / 2, R = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), U = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
          const pts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, e]) => P.clone().addScaledVector(R, a * sx).addScaledVector(U, e * sy).project(cam)).map(v => ({ x: (v.x + 1) / 2 * Wd, y: (1 - v.y) / 2 * H }));
          const x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
          out.push({ text: String(b.text || "").slice(0, 24), box: [x0, y0, x1, y1].map(Math.round), hit: x1 > q.left + 2 && x0 < q.right - 2 && y1 > q.top + 2 && y0 < q.bottom - 2 }); }
        return { card: [q.left, q.top, q.right, q.bottom].map(Math.round), shown: out.length, hits: out.filter(o => o.hit) }; })`);
      const clerk = `(__interiors.room.byId.clerk ? __interiors.room.byId.clerk.p.obj : null)`;
      for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
        if (w !== 390) { await t.page.setViewportSize({ width: w, height: h }); await t.frames(8); }
        const i = await g(`__interiors.room.hots.findIndex(h => h.id === "rackA")`);
        await S.useHot(i, fl[i]);
        if (!await t.until(cardUp, "the rack's card", 8000)) continue;
        let worst = null, shown = 0;
        // 1. the first open (straight in from the door): the hello said on the way in is still up
        for (let k = 0; k < 8; k++) { await t.frames(4); const o = await over(); if (!o) continue; shown = Math.max(shown, o.shown); if (o.hits.length && !worst) worst = o; }
        // 2. a line pinned where the card is on the picture (as far off as she is): the worst case, every shape
        await t.L(`import("three").then(T => { const r = window.__interiors.room, cam = r.set.camera, c = document.querySelector("#screenCard").getBoundingClientRect();
          const nx = ((c.left + c.right) / 2) / innerWidth * 2 - 1, ny = 1 - ((c.top + c.bottom) / 2) / innerHeight * 2;
          const d = cam.position.distanceTo(r.lulu.obj.position), dir = new T.Vector3(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
          r.bubbles.say("Lulu! Come in, come in. Everything here is SO you. Even the things that aren't.", cam.position.clone().addScaledVector(dir, d), 4); return true; })`);
        for (let k = 0; k < 8; k++) { await t.frames(4); const o = await over(); if (!o) continue; shown = Math.max(shown, o.shown); if (o.hits.length && !worst) worst = o; }
        t.check(`${w}×${h}: no bubble drawn over the open rack card (${JSON.stringify(worst || { shown })})`, !worst);
        await t.shot(`${w}x${h}`);
        for (let k = 0; k < 6 && await t.L(cardUp); k++) { await t.tap(1); await t.frames(6); }
        await t.until(`!(window.__interiors.room.mode)`, "the browse is over", 4000);
        await t.frames(20);
        // card closed: the clerk's line shows again (hidden only while the card is up)
        if (w === 390) {
          await g(`(() => { const c = ${clerk}; if (c) __interiors.room.bubbles.say("Come back soon, sheifele!", c, 3); return true; })()`);
          await t.frames(12);
          t.check("card closed: a clerk's line is drawn again", await g(`__interiors.room.bubbles.list.some(b => b.mat.opacity > 0.02)`));
        }
      }
    } finally { W.dropRelayErrors(t); }
  },
};
