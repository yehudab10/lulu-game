// 🚶 LOOKPASS 6 · G — THE WALKING CAMERA vs HEDGES + WALLS (ci/lookpass6-walkcam, 2026-12-16). A brand-new player's first
// steps: up on the stick from the porch straight into the hedge / the house beside her lot, and on along it. The lens never
// ends up inside a hedge / a wall, never in her hair: at every look it's ≥ MIN m from her head and not inside anything
// solid (foot's own camera colliders), in all three phone shapes.
//   LP6W_PICS=<dir>: a strip per shape.
const fs = require("fs");
const path = require("path");
const PICS = process.env.LP6W_PICS || "";
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };
const MIN = 0.95;      // (under a street tree the lens may not rise into the leaves — core/camera.js noLift — so it can sit ~1 m back there)
// the walks: [stick x, stick y, frames] — up into her lot's side, then along it, then back toward the house
const WALK = [[0, -1, 110], [1, -0.3, 60], [-1, -0.6, 70], [0, 1, 60]];

module.exports = {
  name: "lookpass6walk",
  viewport: { width: 844, height: 390 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    if (PICS) fs.mkdirSync(PICS, { recursive: true });
    for (const shape of Object.keys(SIZES)) {
      const [w, h] = SIZES[shape];
      await t.page.setViewportSize({ width: w, height: h });
      await g(`(L3.setState("title"), true)`);
      await t.frames(20);
      await t.click(/PLAY/);
      if (!await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, `${shape}: on foot at home`, 20000)) continue;
      await t.frames(50);

      await t.L(`import("three").then(T => { window.__lp6ray = { r: new T.Raycaster(), o: new T.Vector3(), d: new T.Vector3() }; return true; })`);
      let worst = null, k = 0, hidN = 0, coneN = 0, eaveN = 0, solidN = 0; const eaveK = [], solidK = [];
      for (const [sx, sy, n] of WALK) {
        await t.stick(sx, sy);
        for (let f = 0; f < n; f += 6) {
          await t.frames(6);
          const r = await g(`(() => { const c = ctx.camera.position, p = ctx.foot.pos, head = { x: p.x, y: (p.y || 0) + 1.55, z: p.z };
            const d = Math.hypot(c.x - head.x, c.y - head.y, c.z - head.z);
            // (inside: a town block's house front, or any collider circle she'd bump into — the hedges round her lot are those)
            let solid = false;
            // (deep inside: the family house's box by > 1 m — its front takes in the garage's trim, ~0.9 m out past the door — — her lot is an open lot in its block, so the blocks' outlines don't count here)
            // (…nor when she stands as deep in that box herself: the driveway's end under the garage's trim is open ground, looked at in pictures;
            //  a wall that is really there between the two is the ray's, below)
            try { solid = !!(ctx.home.camSolid && ctx.home.camSolid(c.x, c.z, -1.5) && !ctx.home.camSolid(p.x, p.z, -1.1)); } catch (e) { /* none */ }
            const S = ctx.town && ctx.town.debug && ctx.town.debug.S, cols = [].concat(S && S.T && S.T.colliders || []);
            for (const ch of ctx.world.activeChunks()) for (const q of ch.colliders) cols.push(q);
            for (const q of cols) { if (!q || q.off || !(q.r > 0.3) || c.y > 3.2 || (q.r < 0.8 && c.y > 1.6)) continue;      // (a hedge's circles: 1.3 m tall — a lens over it isn't in it)
              if (Math.hypot(c.x - q.x, c.z - q.z) < q.r - 0.05) { solid = q.kind || "collider"; break; } }
            // (the house itself between the lens and her head — its walls, its porch roof: a real ray at its meshes)
            let hid = false;
            try { const H = ctx.places.debug.home.house; if (H && window.__lp6ray) { const T = window.__lp6ray; T.o.set(head.x, head.y, head.z); T.d.set(c.x - head.x, c.y - head.y, c.z - head.z).normalize(); T.r.set(T.o, T.d); T.r.far = d - 0.15;
              hid = T.r.intersectObject(H, true).some(h => h.object.isMesh && h.object.visible && !/^(Deco_|Anchor_|shadowProxy)/.test(h.object.name || "")); } } catch (e) { hid = false; }
            const my = ctx.home.lensMaxY ? ctx.home.lensMaxY(c.x, c.z) : null, by = my != null && !!window.__lp6by, eave = by && c.y > my + 0.3 && ctx.cam.free.clipD >= 1.2;      // (the cap eases in: 0.3 m of slack…
            //  …and a fifth of a second: it counts from the second look by the roof, 6 frames on, when 94 % of the way down is done. Only the look that
            //  finds it just arriving is let off; going up through the slab once it's there is what this is for)
            window.__lp6by = my != null;
            const mk = ctx.places.debug.home.group && ctx.places.debug.home.group.getObjectByName("HomeCarMarker");
            const cone = !!(mk && mk.visible && Math.hypot(c.x - mk.position.x, c.z - mk.position.z) < 3);
            return { d: +d.toFixed(2), solid, hid, cone, eave, y: +c.y.toFixed(2), clipD: +ctx.cam.free.clipD.toFixed(2) }; })()`).catch(() => null);
          if (r && (!worst || r.d < worst.d || (r.solid && !worst.solid))) worst = Object.assign({ at: k }, r);
          if (r && r.hid) hidN++;
          if (r && r.cone) coneN++;
          if (r && r.eave) { eaveN++; eaveK.push(k); }
          if (r && r.solid) { solidN++; solidK.push(k); }
          if (process.env.LP6W_TRACE && r) console.log(`   ${shape} ${k}`, JSON.stringify(r), JSON.stringify(await t.L(`import("./js/features/world/home.js").then(m => { const c = __lulu3d.ctx.camera.position, p = __lulu3d.ctx.foot.pos; return { cam: m.houseLocal(c.x, c.z), her: m.houseLocal(p.x, p.z), clipD: __lulu3d.ctx.cam.free.clipD, swing: __lulu3d.ctx.cam.free.swing }; })`)));
          if (PICS && k % 3 === 0) await t.page.screenshot({ path: path.join(PICS, `lp6w-${shape}-${String(k).padStart(2, "0")}.png`) });
          k++;
        }
      }
      await t.stick(0, 0);
      t.check(`${shape}: walking into the hedge / along the house, the lens stays ≥ ${MIN} m from her head`, !!worst && worst.d >= MIN, JSON.stringify(worst));
      t.check(`${shape}: …and never inside a hedge / a wall`, solidN === 0, `${solidN} of ${k} looks: ${solidK.join(",")}`);
      t.check(`${shape}: …and the house (its walls, its porch roof) never stands between the lens and her`, hidN === 0, `${hidN} of ${k} looks`);
      t.check(`${shape}: …and by the porch roof the lens stays under its height (the slab above the picture, not in it)`, eaveN === 0, `${eaveN} of ${k} looks: ${eaveK.join(",")}`);
      t.check(`${shape}: …and the pink "your car" cone never fills the lens (hidden within 3 m of it)`, coneN === 0, `${coneN} of ${k} looks`);
    }
  },
};
