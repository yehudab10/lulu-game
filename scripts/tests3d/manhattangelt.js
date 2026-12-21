// 🌆 MANHATTAN × GELT STREET — THE LOOK PASS WITH ci/wallst's STREET PRESENT (ci/tunnel; the coordinator, 2026-12-21):
//   ci/tunnel's ground + ci/wallst's five buildings, the Stubborn Goat, the carts and its 48 walkers, by day and at dusk:
//   • our town crowd stays off ci/wallst's ground (its lots, the plaza, its carts' kerbs) — sampled over a few seconds
//   • the look budget with everything there (≤ 420 draws, ≤ 900 k triangles) + a frame-time sample on a phone-sized view
//   • nothing floats or sinks: every building / cart sits on the ground (its lowest point within a few cm of y 0)
//   pictures (MH_SHOTS=1 [MH_UPRIGHT=1]): 3d/docs/qa/manhattan-gelt-<spot>-<day|dusk>-<side|upright>.png
const path = require("path");
const SHOTS = !!process.env.MH_SHOTS, UPRIGHT = !!process.env.MH_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const tag = UPRIGHT ? "upright" : "side";
module.exports = {
  name: "manhattangelt",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&manhattan=1&enable=world,foot,town,homes,atmos,manhattan,wallst,stocks,interiors,perks,together,banter" + (SHOTS ? ",horizon" : ""),
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    if (!await g(`!!(ctx.wallst && ctx.wallst.debug && ctx.wallst.debug.out)`)) { t.check("ci/wallst's street is on this branch", false); return; }
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 0, ctx.G.tutorial = false, true)`);
    const time = when => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${when}"), ctx.atmos.debug.freeze(true), true)`);
    // (a weekday at the open: the full street — the shared clock decides who is out, so pin it to a Monday 10:00 if it can be)
    await g(`(window.__mhIn = null, ctx.manhattan.debug.go("gelt", 0).then(r => (window.__mhIn = r)), true)`);
    if (!await t.until(`window.__mhIn === true`, "in Manhattan", 120000)) { t.check("entered", false); return; }
    await t.until(`!!(__lulu3d.ctx.wallst.debug.out.OUT.S)`, "ci/wallst's street built", 30000);
    const ws = await g(`(() => { const S = ctx.wallst.debug.out.OUT.S; return { carts: S.carts.length, keys: Object.keys(S).join(",") }; })()`);
    t.check("ci/wallst's street stands on our lots (its carts on our kerbs)", ws.carts >= 2, JSON.stringify(ws));
    const at = async (x, z, h) => { await g(`(() => { const O = ctx.manhattan.origin, car = ctx.car, x = O.x + ${x}, z = O.z + ${z}, h = ${h}; ctx.G.invT = 999; car.place(x, z, h); car.vx = car.vz = car.vF = 0; const n = ctx.world.road.nearest(x, z, null, {}); car.s = n.s; car.d = n.d; ctx.cam.snap(); return true; })()`); await t.frames(60); await g(`(ctx.G.invT = 0, ctx.cam.snap(), true)`); };
    // our crowd vs ci/wallst's ground: lots + the plaza (inset 1 m: a walker on the pavement in front is fine) + 2.2 m round each cart
    const offTheirs = async label => {
      const R = await t.L(`import("./js/features/homes/crowd.js").then(async m => { const ctx = __lulu3d.ctx, O = ctx.manhattan.origin, S = ctx.wallst.debug.out.OUT.S, bad = new Set(); let n = 0;
        const lots = ctx.manhattan.plots().filter(P => P.owner === "wallst" || P.id === "plaza");
        for (let k = 0; k < 8; k++) { for (const p of m.C.peds) { const o = p.obj || p.rig || p; const px = (o.position ? o.position.x : p.x) - O.x, pz = (o.position ? o.position.z : p.z) - O.z; if (!isFinite(px) || (o.visible === false)) continue; n++;
            for (const P of lots) if (px > P.x0 + 1 && px < P.x1 - 1 && pz > P.z0 + 1 && pz < P.z1 - 1) bad.add(P.id + "@" + px.toFixed(0) + "," + pz.toFixed(0));
            for (const c of S.carts) if (Math.hypot(px - c.x, pz - c.z) < 2.2) bad.add("cart " + c.id + "@" + px.toFixed(1) + "," + pz.toFixed(1)); }
          await new Promise(r => setTimeout(r, 400)); }
        return { n, bad: [...bad].slice(0, 8), owners: lots.map(P => P.id + ":" + P.owner).join(" ") }; })`);
      t.check(`${label}: our town crowd stays off ci/wallst's lots, plaza and carts`, R.n > 0 && R.bad.length === 0, JSON.stringify(R));
    };
    const budget = async label => {
      const B = await g(`(() => { const r = ctx.renderer; r.info.autoReset = false; r.info.reset(); r.render(ctx.scene, ctx.camera); const o = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = true;
        const gl = r.getContext(), px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t0 = Date.now(); for (let i = 0; i < 6; i++) { r.render(ctx.scene, ctx.camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } o.ms = +((Date.now() - t0) / 6).toFixed(1); return o; })()`);
      t.check(`${label}: the look budget with Gelt Street's buildings + people (≤ 420 draws, ≤ 900 k triangles)`, B.calls <= 420 && B.tris <= 900000, JSON.stringify(B));
      return B;
    };
    // nothing floats / sinks: ci/wallst's root children (the buildings, carts, statue) rest on the ground
    const grounded = async () => {
      const G = await t.L(`import("three").then(T => { const ctx = __lulu3d.ctx, root = ctx.manhattan.root(), bad = [], box = new T.Box3(); let n = 0;
        const G = ctx.wallst.debug.out.OUT.S.group;
        for (const o of G ? G.children : []) { if (!o.visible || o.isLight || o.isSprite || /Glass|Signs/.test(o.name || "")) continue; box.setFromObject(o); if (box.isEmpty() || box.max.y < 0.3) continue; n++;
          if (box.min.y > 0.15 || box.min.y < -0.6) bad.push((o.name || o.type) + " y " + box.min.y.toFixed(2) + " at " + ((box.min.x + box.max.x) / 2 - ctx.manhattan.origin.x).toFixed(0) + "," + ((box.min.z + box.max.z) / 2 - ctx.manhattan.origin.z).toFixed(0)); }
        // the carts stand on the pavement, not in the road: their middle between the kerb (5.6 m from the street's centre) and the walk's far edge
        const GR = ctx.manhattan.debug.GRID || {}, cen = { "Gelt St": ["z", -100], "Broke St": ["x", 60], "Broadway": ["x", -80], "Dead Battery Pl": ["z", -260] };
        for (const K of ctx.manhattan.kerbs()) { const c = ctx.wallst.debug.out.OUT.S.carts.find(k => k.id === K.id); if (!c || !cen[K.street]) continue; const [ax, v] = cen[K.street], lat = Math.abs((ax === "x" ? c.x : c.z) - v);
          if (lat < 6.0 || lat > 8.6) bad.push("cart " + K.id + " " + lat.toFixed(1) + " m from " + K.street + "'s centre"); }
        return { n, bad: bad.slice(0, 8) }; })`);
      t.check("nothing of Gelt Street floats or sinks; every cart on the pavement by the kerb", G.bad.length === 0, JSON.stringify(G));
    };
    const shot = async name => { if (!SHOTS) return; await t.frames(40); await t.page.screenshot({ path: path.join(QA, `manhattan-gelt-${name}-${tag}.png`) }); };
    await time("noon");
    await grounded();
    // a lot ci/wallst has claimed shows its building, not our COMING SOON hoarding (it claims on manhattan:built, after ours is built)
    const HO = await g(`(() => { const root = ctx.manhattan.root(), out = [];
      for (const P of ctx.manhattan.plots()) { const h = root && root.getObjectByName("MhHoarding:" + P.id); if (!h) continue; let vis = true; for (let a = h; a; a = a.parent) if (!a.visible) vis = false; if (P.owner ? vis : !vis) out.push(P.id + (P.owner ? " claimed but its hoarding shows" : " unclaimed but no hoarding")); }
      return out; })()`);
    t.check("claimed lots show no hoarding (the free ones do)", HO.length === 0, JSON.stringify(HO));
    const spots = [["west", -150, -101.75, Math.PI / 2], ["east", 20, -98.25, -Math.PI / 2], ["bway", -81.75, -60, 0], ["broke", 61.75, -110, Math.PI], ["green", -78.25, -240, Math.PI]];
    const ms = [];
    for (const when of ["noon", "dusk"]) {
      await time(when);
      for (const [name, x, z, h] of spots) { await at(x, z, h); const B = await budget(`${name} ${when}`); ms.push(B.ms); await shot(`${name}-${when === "noon" ? "day" : "dusk"}`); if (name === "bway" || name === "broke" || name === "green") await offTheirs(`${name} ${when}`); }
    }
    console.log("  frame ms (software GL, this machine): " + ms.join(" "));
  },
};
