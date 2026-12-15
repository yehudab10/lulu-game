// 🔆 LOOKPASS › THE "GO HERE" BEAM (ci/lookpass item 3, 2026-12-15): the day's beam over the side job (features/day) — at
// the door it must not wash the storefront out, and from 100 m+ down the street it must still be easy to find, by day and
// by night. Upright + sideways. LOOKBEAM_TAG=before|after → 3d/docs/qa/lookpass-raw/beam-<tag>-<nn>-<what>-<view>.png
// Checks (always): the beam is drawn at 110 m (opacity ≥ 0.3) and faint at the door (≤ 0.1).
const fs = require("fs");
const path = require("path");
const TAG = process.env.LOOKBEAM_TAG || "";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass-raw");

module.exports = {
  name: "lookpassbeam",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: TAG ? 2 : 1,
  query: "&enable=all&randomCalls=0",
  hasTouch: true,
  save3d: { settings: { quality: process.env.LOOKBEAM_Q || "medium" } },
  async run(t) {
    const g = t.game, log = (...a) => console.log("   ·", ...a);
    if (TAG) fs.mkdirSync(DIR, { recursive: true });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.frames(30);
    await t.click(/PLAY/);
    await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000);
    if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.onegame.home(), true)`); await t.until(`__lulu3d.state === "footRun"`, "home on foot", 60000); }
    await g(`(ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`).catch(() => {});
    await t.frames(60);
    const beam = () => g(`(() => { const b = ctx.scene.getObjectByName("DayBeacon"); return b && b.visible ? { x: b.position.x, z: b.position.z, op: +b.children[0].material.opacity.toFixed(3) } : null; })()`);
    let B = await beam();
    if (!B) { await t.frames(60); B = await beam(); }
    t.check("the day's beam is up over the side job", !!B, JSON.stringify(B));
    if (!B) return;
    log("beam at", JSON.stringify(B));
    // stand `d` m from it on the street side, facing it (the street the beam stands by: walk out along its kerb normal)
    const stand = async (d) => {
      await g(`(() => { const F = ctx.foot.debug.F, b = ${JSON.stringify(B)}; let best = null;
        // the nearest street axis: pick a direction away from the beam that stays on a street (the plan's street points)
        const D = ctx.town.debug, PL = D.PL, o = PL.ORIGIN; let bd = 1e9, dir = null;
        for (const st of PL.STREETS) { for (let a = st.a0; a <= st.a1; a += 4) { const p = D.pt(st.name, a, 0); if (!p) continue; const x = o.x + p.x, z = o.z + p.z, dd = Math.hypot(x - b.x, z - b.z); if (dd < bd) { bd = dd; const q = D.pt(st.name, a + 1, 0); best = { st, a, ux: o.x + q.x - x, uz: o.z + q.z - z, x, z }; } } }
        const L = Math.hypot(best.ux, best.uz), ux = best.ux / L, uz = best.uz / L;
        // along that street, ${d} m from the beam, on the sidewalk on the beam's side
        const side = Math.sign((b.x - best.x) * -uz + (b.z - best.z) * ux) || 1, lat = side * (best.st.walk - 1);
        let p = D.pt(best.st.name, best.a - ${d}, lat), x = o.x + p.x, z = o.z + p.z;
        // (at the door: just past the beam, facing the shop — the camera behind her looks through the beam, as walking up does)
        let face = null;
        if (${d} < 10) { const vx = best.x - b.x, vz = best.z - b.z, vl = Math.hypot(vx, vz) || 1; x = b.x - vx / vl * 1.0; z = b.z - vz / vl * 1.0; face = Math.atan2(-vx, -vz); }
        F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); const h = face != null ? face : Math.atan2(b.x - x, b.z - z); F.h = F.camYaw = h; F.lulu.obj.rotation.y = h; F.camFree = true; F.phase = "walk";
        ctx.cam.free.reset(h); ctx.cam.free.pitch = ${d > 50 ? 0.12 : 0.29}; ctx.cam.snap(); return true; })()`);
      await t.frames(40);
    };
    const shots = [["door", 3], ["100m", 40], ["145m", 110]];
    let n = 0;
    for (const tod of ["noon", "night"]) {
      await g(`(ctx.atmos.debug.time(${JSON.stringify(tod)}), ctx.atmos.debug.freeze(true), ctx.atmos.debug.weather && ctx.atmos.debug.weather("clear", 0, true), true)`);
      for (const [w, h] of [[390, 844], [844, 390]]) {
        const view = w < h ? "up" : "side";
        await t.page.setViewportSize({ width: w, height: h });
        for (const [what, d] of shots) {
          await stand(d);
          const b = await beam(); n++;
          log(tod, view, what, "opacity", b && b.op, "camera", await g(`(() => { const p = ctx.camera.position, b = ${JSON.stringify(B)}; return Math.hypot(p.x - b.x, p.z - b.z).toFixed(1) + " m"; })()`));
          if (what === "145m") t.check(`${tod} ${view}: the beam is easy to see from ${d} m (opacity ≥ 0.3)`, b && b.op >= 0.3, JSON.stringify(b));
          if (what === "door") t.check(`${tod} ${view}: the beam is faint at the door (opacity ≤ 0.1)`, b && b.op <= 0.1, JSON.stringify(b));
          if (TAG) { await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); await t.page.screenshot({ path: path.join(DIR, `beam-${TAG}-${String(n).padStart(2, "0")}-${tod}-${what}-${view}.png`) }); }
        }
      }
    }
  },
};
