// 🪙 ci/worldlook3 — THE PICKUP COIN looks like a game coin (core/coin.js): a struck face (raised rim, an embossed star),
// a milled edge, a glint now and then, a slow spin + bob, a little smaller on foot, a quick POP when taken. No gameplay
// change: the same positions, values and pickup radius.
//   • pictures (COIN_SHOTS=before|after): 3d/docs/qa/worldlook3-<tag>-coins-<where>-2026-12-05.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.COIN_SHOTS || "";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "coinlook",
  fast: false,
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `worldlook3-${SHOTS}-coins-${name}-2026-12-05.png`) }); };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await t.frames(40);

    // ── on foot: stand 4 m from a town coin, facing it ──
    const c0 = await g(`(() => { const T = ctx.town.debug.S.T, F = ctx.foot.debug.F; let best = null, bd = 1e9;
      T.coins.forEach((c, i) => { if (c.taken) return; const d = Math.hypot(c.x - F.pos.x, c.z - F.pos.z); if (d < bd) { bd = d; best = { i, x: c.x, z: c.z, value: c.value }; } }); return best; })()`);
    if (!t.check("a town coin to look at", !!c0, JSON.stringify(c0))) return;
    const yaw = 0.6;
    const stand = (dist, side = 0) => g(`(() => { const F = ctx.foot.debug.F, x = ${c0.x} - Math.sin(${yaw}) * ${dist} + Math.cos(${yaw}) * ${side}, z = ${c0.z} - Math.cos(${yaw}) * ${dist} - Math.sin(${yaw}) * ${side};
      F.pos.set(x, 0.05, z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = ${yaw}; F.camYaw = ${yaw};
      if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = ${yaw}; ctx.cam.snap && ctx.cam.snap(); } return true; })()`);
    await stand(3.6, 1.3); await t.frames(30); await g(hush);
    await shot("foot");
    if (SHOTS !== "before") {
      const geo = await g(`(() => { const m = ctx.town.debug.S.T.coinMesh; return { cface: !!m.geometry.attributes.cface, tris: m.geometry.index ? m.geometry.index.count / 3 : m.geometry.attributes.position.count / 3, coin: !!m.material.userData.coin }; })()`);
      t.check("the coin is the struck coin (its face attribute, the patched material) and stays cheap (≤ 120 triangles)", geo.cface && geo.coin && geo.tris <= 120, JSON.stringify(geo));
      const k = await g(`(() => { const m = ctx.town.debug.S.T.coinMesh, e = new __lulu3d.ctx.camera.matrix.constructor(); m.getMatrixAt(${c0.i}, e); const s = Math.hypot(e.elements[0], e.elements[1], e.elements[2]); return +s.toFixed(2); })()`);
      t.check("on foot the coin is drawn a little smaller (≈ 0.7 of its road size)", k > 0.5 && k < 0.95 * (c0.value > 1 ? 1.25 : 1), String(k));
    }
    // ── walk into it: paid the same, then it pops and is gone ──
    const before = await g(`ctx.wallet ? ctx.wallet.coins : (__lulu3d.ctx.save2d && __lulu3d.ctx.save2d.totalCoins)`);
    await stand(0.2); await t.frames(3);
    const taken = await g(`ctx.town.debug.S.T.coins[${c0.i}].taken`);
    t.check("walking into it takes it", taken === true);
    if (SHOTS !== "before") {
      await t.frames(30);
      const gone = await g(`(() => { const m = ctx.town.debug.S.T.coinMesh, e = new __lulu3d.ctx.camera.matrix.constructor(); m.getMatrixAt(${c0.i}, e); return Math.hypot(e.elements[0], e.elements[1], e.elements[2]); })()`);
      t.check("after its pop it's gone (scale 0)", gone === 0, String(gone));
    }
    const after = await g(`ctx.wallet ? ctx.wallet.coins : (__lulu3d.ctx.save2d && __lulu3d.ctx.save2d.totalCoins)`);
    console.log(`   wallet ${before} → ${after} (coin value ${c0.value})`);

    // ── from the car on the highway: a coin trail ahead ──
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.debug.getIn() || ctx.foot.end("test"), true)`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 15000); }
    const s = await g(`(() => { if (ctx.town.active) ctx.town.leave("reset"); ctx.world.prebuild(6000); let best = null;
      for (const ch of ctx.world.activeChunks()) for (const c of ch.coins) if (!c.taken && c.s > 5000 && (!best || c.s < best.s)) best = { s: c.s, d: c.d };
      return best; })()`);
    if (s) {
      await g(`(() => { const s0 = ${s.s} - 11, d = ${s.d}, p = ctx.world.road.point(s0, d, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s0; ctx.car.d = d;
        ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.law.hold(999); ctx.G.invT = 999; ctx.traffic.clear(); L3.state !== "playing" && L3.setState("playing"); return true; })()`);
      await t.frames(30);
      await shot("car");
    } else console.log("   (no highway coin trail found near 6 km)");
  },
};
