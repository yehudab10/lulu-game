// 🧱 LOOKPASS › A STRIP OF BUILDINGS IS SOLID ALL ROUND (ci/lookpass item 13, 2026-12-15): a town's frontage strips (Midwood's
// Ocean Ave apartments, Avenue J's + Kings Hwy's store rows, Ocean Pkwy's) were solid only along their FRONT — round a
// corner she walked in behind them / into them and the camera stayed on the street side of a wall. Each strip, she tries
// to walk in: from past each END, straight in from the sidewalk, and slanting in at each end. She must never end up
// inside the row (between its front line and its back).
module.exports = {
  name: "lookpassstrip",
  viewport: { width: 390, height: 844 },
  query: "&enable=all&randomCalls=0",
  hasTouch: true,
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, log = (...a) => console.log("   ·", ...a);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.frames(30);
    await t.click(/PLAY/);
    await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000);
    if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.onegame.home(), true)`); await t.until(`__lulu3d.state === "footRun"`, "home on foot", 60000); }
    await g(`(ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), true)`).catch(() => {});
    await t.frames(60);
    await t.L(`(() => { const I = __lulu3d.input; let real = I.moveY; window.__walkY = null; Object.defineProperty(I, "moveY", { configurable: true, get: () => window.__walkY != null ? window.__walkY : real, set: v => { real = v; } }); return 0; })()`);
    const strips = await g(`ctx.town.debug.PL.STRIPS.map((sp, i) => ({ i, street: sp.street, use: sp.use, side: sp.side, from: sp.from, to: sp.to, depth: sp.depth || 13 })).filter(s => s.use !== "college")`);
    log("strips:", strips.map(s => `${s.street}/${s.use}`).join(", "));
    let tries = 0, inside = 0;
    const bad = [];
    for (const s of strips) {
      // [start along, start lateral (from the street's front line, + = into the row), heading: "u+" / "u-" / "in" / slant]
      const mid = (s.from + s.to) / 2;
      const runs = [[s.from - 4, s.depth / 2, "u+"], [s.to + 4, s.depth / 2, "u-"], [mid, -1.5, "in"], [s.from - 3, -1.5, "slant+"], [s.to + 3, -1.5, "slant-"]];
      for (const [al, lat, hd] of runs) {
        const ok = await g(`(() => { const D = ctx.town.debug, PL = D.PL, o = PL.ORIGIN, st = PL.STREETS.find(q => q.name === ${JSON.stringify(s.street)}); if (!st) return false;
          const P = (a, d) => { const p = D.pt(st.name, a, ${s.side} * (st.front + d)); return PL.world(p.x, p.z, {}); };
          const a = P(${al}, ${lat}); let b;
          if (${JSON.stringify(hd)} === "u+") b = P(${al} + 10, ${lat}); else if (${JSON.stringify(hd)} === "u-") b = P(${al} - 10, ${lat});
          else if (${JSON.stringify(hd)} === "in") b = P(${al}, ${lat} + 10); else if (${JSON.stringify(hd)} === "slant+") b = P(${al} + 8, ${lat} + 8); else b = P(${al} - 8, ${lat} + 8);
          const u1 = P(${al} + 1, ${lat}), n1 = P(${al}, ${lat} + 1); window.__sf = { a, al: ${al}, lat: ${lat}, ux: u1.x - a.x, uz: u1.z - a.z, nx: n1.x - a.x, nz: n1.z - a.z };
          const F = ctx.foot.debug.F; F.pos.set(a.x, 0.05, a.z); F.vel.set(0, 0, 0); const h = Math.atan2(b.x - a.x, b.z - a.z);
          F.h = F.camYaw = h; F.lulu.obj.rotation.y = h; F.camFree = true; F.phase = "walk"; ctx.cam.free.reset(h); ctx.cam.snap(); return true; })()`);
        if (!ok) continue;
        await t.frames(6);
        await t.L(`(window.__walkY = -1, 0)`);
        let worst = -99;
        for (let k = 0; k < 10; k++) {
          await t.frames(12);
          // how far inside the row she stands (m; < 0 = outside it): along from → to, from 1.5 m behind the front line to its back
          const w = await g(`(() => { const S = window.__sf, F = ctx.foot.debug.F, dx = F.pos.x - S.a.x, dz = F.pos.z - S.a.z;
            const al = S.al + dx * S.ux + dz * S.uz, lat = S.lat + dx * S.nx + dz * S.nz;
            return Math.min(al - ${s.from}, ${s.to} - al, lat - 1.5, ${s.depth} - lat); })()`);
          if (k === 0 && typeof w !== "number") log("  (measure gave", JSON.stringify(w), ")");
          worst = Math.max(worst, w);
        }
        await t.L(`(window.__walkY = null, 0)`);
        tries++;
        if (worst > 0) { inside++; bad.push(`${s.street}/${s.use} ${hd} ${worst.toFixed(1)} m`); }
        log(`${s.street}/${s.use}`, hd, "deepest into the row:", worst.toFixed(1), "m");
      }
    }
    t.check(`she never gets inside a strip of buildings (${inside} of ${tries} tries got in)`, inside === 0, bad.join(" | "));
  },
};
