// 👆 LOOKPASS › THE ✋ PROMPT PILL ON FOOT (ci/lookpass item 2, 2026-12-15): at a shop row in Midwood (a parked car, a shop
// door), with a chat bubble over her and the side-job chip up, upright 390×844 AND sideways 844×390 — the pill must not sit
// on her (her body's box on screen), must not cover a touch button, the stick, the objective line or a speech bubble, and
// must stay on screen. LOOKPROMPT_TAG=before|after → pictures 3d/docs/qa/lookpass-raw/prompt-<tag>-<nn>-<view>.png.
const fs = require("fs");
const path = require("path");
const TAG = process.env.LOOKPROMPT_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass-raw");

module.exports = {
  name: "lookpassprompt",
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
    // where: standing at a spot, facing along the shop row / at its door (the parked car's or the door's ✋)
    const SPOTS = [["makolet", 3.5, -3, "along"], ["bank", 3.5, -3, "along"], ["bakery", 1.4, 0, "door"], ["clothes", 3.5, -3, "along"]];
    let n = 0, bad = 0;
    for (const [w, h] of [[390, 844], [844, 390]]) {
      const view = w < h ? "up" : "side";
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(20);
      for (const [sp, out, along, face] of SPOTS) {
        const ok = await g(`(() => { const F = ctx.foot.debug.F, a = ctx.town.spot(${JSON.stringify(sp)}); if (!a || a.nx == null) return false;
          const ux = -a.nz, uz = a.nx; F.pos.set(a.x + a.nx * ${out} + ux * ${along}, 0.05, a.z + a.nz * ${out} + uz * ${along}); F.vel.set(0, 0, 0);
          const hh = ${JSON.stringify(face)} === "door" ? Math.atan2(-a.nx, -a.nz) : Math.atan2(ux, uz);
          F.h = F.camYaw = hh; F.lulu.obj.rotation.y = hh; F.camFree = true; F.phase = "walk"; ctx.cam.free.reset(hh); ctx.cam.snap(); return true; })()`);
        if (!ok) continue;
        await t.frames(40);
        // a chat bubble over her (her own line) on every other spot
        if (n % 2 === 0) await g(`(ctx.foot.bubble(ctx.foot.debug.F.lulu.obj, "So many cars… none are MINE.", 6), true)`).catch(() => {});
        await t.frames(30);
        n++;
        const r = await t.L(`import("three").then(THREE => {
          const c = __lulu3d.ctx, cam = c.camera, me = c.foot.debug.F.lulu.obj, W = innerWidth, H = innerHeight;
          const box = new THREE.Box3().setFromObject(me), pts = [];
          for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) { const v = new THREE.Vector3(x, y, z).project(cam); pts.push([(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]); }
          const her = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
          const rect = e => { if (!e) return null; for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden") return null; } const q = e.getBoundingClientRect(); return q.width > 1 ? [q.left, q.top, q.right, q.bottom] : null; };
          const pr = rect(document.querySelector("#slot-bottom .prompt, .hud-slot.bottom .prompt"));
          const ov = (a, b) => a && b ? Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])) : 0;
          const hits = [];
          if (pr) {
            const hb = [her[0], her[1], her[2], her[3]], area = (pr[2] - pr[0]) * (pr[3] - pr[1]);
            if (ov(pr, hb) > 0.12 * area) hits.push("on her " + Math.round(100 * ov(pr, hb) / area) + "%");
            for (const sel of ["#touch .tbtn", "#touchExtra button", "#footPad .tbtn", "#stickBase", "#objLine:not(.empty)", "#phoneBtn", ".bubble, .foot-bubble, .speech"]) for (const e of document.querySelectorAll(sel)) { const q = rect(e); if (q && ov(pr, q) > 4) hits.push(sel + (e.id ? "#" + e.id : "")); }
            if (pr[0] < 0 || pr[2] > W || pr[1] < 0 || pr[3] > H) hits.push("off screen");
          }
          return { text: pr ? document.querySelector(".hud-slot.bottom .prompt").innerText.trim().slice(0, 40) : "", pr: pr && pr.map(Math.round), her: her.map(Math.round), hits };
        })`);
        if (r.hits.length) bad++;
        log(view, sp, JSON.stringify(r));
        if (TAG) { await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); await t.page.screenshot({ path: path.join(DIR, `prompt-${TAG}-${String(n).padStart(2, "0")}-${sp}-${view}.png`) }); }
      }
    }
    log(`prompt problems: ${bad} / ${n}`);
    if (!TAG) t.check(`the ✋ prompt on foot: never on her, a button, the stick, a bubble or the objective line (${n} spots, upright + sideways)`, bad === 0);
  },
};
