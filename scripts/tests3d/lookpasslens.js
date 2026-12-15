// 👥 LOOKPASS › NOTHING AT THE LENS (ci/lookpass item 6, 2026-12-15): on foot outdoors a passer-by right at the camera
// (City Hall's protesters) and a coin right at the lens (by the makolet) filled the screen. Now a person within 1.3 m of
// the lens (not beside her) is left out of that frame, a coin within 1 m is gone (shrinking from 2.2 m). Never Lulu, never
// a talk shot's pair. Street props too (the arcade cabinet by the pizza shop, a notice board, a HELP WANTED board). LOOKLENS_TAG=before|after → 3d/docs/qa/lookpass-raw/lens-<tag>-<nn>-<where>-<view>.png
const fs = require("fs");
const path = require("path");
const TAG = process.env.LOOKLENS_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass-raw");

module.exports = {
  name: "lookpasslens",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: TAG ? 2 : 1,
  query: "&enable=all&randomCalls=0",
  hasTouch: true,
  save3d: { settings: { quality: "medium" } },
  async run(t) {
    const g = t.game, log = (...a) => console.log("   ·", ...a);
    if (TAG) fs.mkdirSync(DIR, { recursive: true });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.frames(30);
    await t.click(/PLAY/);
    await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000);
    if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.onegame.home(), true)`); await t.until(`__lulu3d.state === "footRun"`, "home on foot", 60000); }
    await g(`(ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`).catch(() => {});
    await t.frames(60);
    const stand = (sp, out, along) => g(`(() => { const F = ctx.foot.debug.F, a = ctx.town.spot(${JSON.stringify(sp)}); if (!a || a.nx == null) return false;
      const ux = -a.nz, uz = a.nx; F.pos.set(a.x + a.nx * ${out} + ux * ${along}, 0.05, a.z + a.nz * ${out} + uz * ${along}); F.vel.set(0, 0, 0);
      const hh = Math.atan2(ux, uz); F.h = F.camYaw = hh; F.lulu.obj.rotation.y = hh; F.camFree = true; F.phase = "walk"; ctx.cam.free.reset(hh); ctx.cam.snap(); return true; })()`);
    // what's within 1.3 m of the lens right now (people drawn / not), and is Lulu drawn
    const atLens = () => t.L(`import("./js/core/people.js").then(m => { const c = __lulu3d.ctx, cam = c.camera.position, out = { drawnNear: 0, outNear: 0, lulu: true };
      const v = new cam.constructor();
      for (const p of m.livePeople()) { const o = p.obj; if (!o || !o.visible || !o.parent) continue; o.getWorldPosition(v); const d = Math.hypot(v.x - cam.x, v.z - cam.z);
        let shown = false; o.traverse(q => { if ((q.isMesh || q.isSkinnedMesh) && q.layers.mask) shown = true; });
        if (String(o.userData.personKey || "").startsWith("luluPerson")) { if (!shown) out.lulu = false; continue; }
        if (o === (window.__lp && window.__lp.obj)) { if (shown) out.drawnNear++; else out.outNear++; } }
      return out; })`);
    let n = 0;
    for (const [w, h] of [[390, 844], [844, 390]]) {
      const view = w < h ? "up" : "side";
      await t.page.setViewportSize({ width: w, height: h });
      for (const [sp, out, along] of [["cityhall", 3.5, -3], ["makolet", 3.5, -3], ["pizza", 1.4, -1.5], ["bakery", 3.5, -3]]) {
        if (!await stand(sp, out, along)) continue;
        await t.frames(60);
        // a passer-by stepping between the lens and her (2.6 m in front of the lens, on the line to her) — as the protesters did
        await t.L(`import("./js/core/people.js").then(m => { const c = __lulu3d.ctx, cam = c.camera.position, F = c.foot.debug.F, dx = F.pos.x - cam.x, dz = F.pos.z - cam.z, L = Math.hypot(dx, dz) || 1;
          if (window.__lp) window.__lp.obj.parent && window.__lp.obj.parent.remove(window.__lp.obj);
          const p = window.__lp = m.spawnPerson("npcMan", { colors: { Top: "#7B1FA2", Bottom: "#212121" } }); p.obj.position.set(cam.x + dx / L * 2.6, 0.05, cam.z + dz / L * 2.6); p.obj.rotation.y = Math.atan2(-dz, dx); c.scene.add(p.obj); return 1; })`);
        await t.frames(4);
        n++;
        const r = await atLens();
        log(view, sp, out, JSON.stringify(r));
        t.check(`${view} ${sp}: Lulu is always drawn`, r.lulu);
        if (!TAG) t.check(`${view} ${sp}: a passer-by at the lens is left out of the picture`, r.outNear >= 1 && r.drawnNear === 0, JSON.stringify(r));
        if (TAG) { await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); await t.page.screenshot({ path: path.join(DIR, `lens-${TAG}-${String(n).padStart(2, "0")}-${sp}-${view}.png`) }); }
      }
    }
    await t.L(`(window.__lp && window.__lp.obj.parent && window.__lp.obj.parent.remove(window.__lp.obj), window.__lp = null, 0)`);
    // the street props: her back to one (the arcade cabinet, a notice board, a HELP WANTED board), 3 m on — the lens lands
    // on it. Shot with the rule off (as main draws it) and on; a shop's door and sign are never registered, so never go.
    const props = await t.L(`import("./js/core/lensfolk.js").then(m => m.lensProps().map(o => ({ n: o.name || "prop", x: o.position.x, z: o.position.z, ry: o.rotation.y })))`);
    log("props", JSON.stringify(props));
    t.check("the street props are registered (arcade, notice board, HELP WANTED boards)", props.length >= 3, props.length);
    const pick = [props.find(p => /^ShiftSign_/.test(p.n)), props.find(p => p.n === "SpotProp_arcade")].filter(Boolean);
    for (const [w, h] of [[390, 844], [844, 390]]) {
      const view = w < h ? "up" : "side";
      await t.page.setViewportSize({ width: w, height: h });
      for (const pr of pick) {
        // her 3 m from it, along the pavement, looking away from it
        const ok = await g(`(() => { const F = ctx.foot.debug.F, P = ${JSON.stringify(pr)}; let best = null;
          for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = P.x + Math.sin(a) * 3, z = P.z + Math.cos(a) * 3;
            const s = ctx.town.solidAt ? ctx.town.solidAt(x, z) : false; if (s) continue;
            const ra = /^ShiftSign_/.test(P.n) ? Math.abs(Math.cos(a - P.ry)) : Math.abs(Math.sin(a - P.ry));   // along the pavement if (!best || ra > best.ra) best = { x, z, a, ra }; }
          if (!best) return false; F.pos.set(best.x, 0.05, best.z); F.vel.set(0, 0, 0); F.h = F.camYaw = best.a; F.lulu.obj.rotation.y = best.a;
          F.camFree = true; F.phase = "walk"; ctx.cam.free.reset(best.a); ctx.cam.snap(); return true; })()`);
        if (!ok) continue;
        for (const tag of ["off", "on"]) {
          await t.L(`import("./js/core/lensfolk.js").then(m => { const L = m.LENS_FOLK; window.__lf0 = window.__lf0 || { ...L };
            Object.assign(L, ${tag === "off" ? "{ gone: -1, prop: -1, cover: 0 }" : "window.__lf0"}); return 1; })`);
          await t.frames(30);
          const r = await t.L(`import("./js/core/lensfolk.js").then(m => { const c = __lulu3d.ctx, cam = c.camera.position, P = ${JSON.stringify(pr)};
            const o = m.lensProps().find(o => Math.abs(o.position.x - P.x) < 0.01 && Math.abs(o.position.z - P.z) < 0.01); let shown = false;
            if (o) o.traverse(q => { if ((q.isMesh || q.isSprite) && q.layers.mask) shown = true; });
            return { d: +Math.hypot(cam.x - P.x, cam.z - P.z).toFixed(2), shown }; })`);
          log(view, pr.n, tag, JSON.stringify(r));
          if (tag === "on" && r.d <= 1.7) t.check(`${view} ${pr.n}: right at the lens, it's left out`, !r.shown, JSON.stringify(r));
          if (TAG) { n++; await t.page.screenshot({ path: path.join(DIR, `lens-prop-${tag}-${String(n).padStart(2, "0")}-${pr.n}-${view}.png`) }); }
        }
      }
    }
  },
};
