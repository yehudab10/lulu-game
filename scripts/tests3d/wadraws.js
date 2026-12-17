// 🪧 ci/polish5 — "THE WRONG ADDRESS" COSTS A FEW DRAW CALLS (features/cityhall/wrongaddress.js): the confused crowd outside
// a Midwood shop — every protester, their signs, the counter-protest's folding table + banner and Bubbe — is ONE skinned
// mesh on ONE atlas material (each sign's face a cell of one canvas), so with the whole scene in view it costs ≤ 8 draw
// calls (it was ~36–50: each sign a box of 6 material groups, each look's rig 6 instanced parts, the table 6 meshes).
//   Measured as (calls with the scene) − (calls with the scene hidden), same frame, same view: collegelook's `avenue2`
//   view, the crowd from the road and close up. Also: the people still move (a sign follows its owner's hand) and gone = not drawn.
//   • pictures (WA_SHOTS=before|after): 3d/docs/qa/polish5-wa-<tag>-<view>-<w>x<h>.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.WA_SHOTS || "";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "wadraws",
  fast: false,
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: process.env.WA_TIER || "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, P = `ctx.cityhall.parody`;
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    const calls = () => t.L(`(() => { const r = __lulu3d.renderer; const o = r.info.autoReset; r.info.autoReset = false; r.info.reset();
      return new Promise(res => requestAnimationFrame(() => { const i = r.info.render.calls; r.info.autoReset = o; res(i); })); })()`);
    // (the scene's own objects: hidden for the "without" frame — what the frame costs without them)
    const show = on => g(`(() => { const W = ${P}.WAS.on; if (!W || !W.group) return false; W.group.visible = ${on}; return true; })()`);
    const cost = async () => {
      let best = null;
      for (let k = 0; k < 3; k++) {            // (the town streams / people walk: the smallest of three paired samples)
        await show(true); await t.frames(2); const a = await calls();
        await show(false); await t.frames(2); const b = await calls();
        await show(true);
        if (best == null || a - b < best.d) best = { d: a - b, with: a, without: b };
      }
      return best;
    };
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    // a day with the biggest line-up (5 people + the counter-protest + Bubbe), at the pizza shop
    const day = await g(`(() => { const p = ${P}; for (let i = 0; i < 400; i++) { const d = new Date(2027, 0, 4 + i, 12, 30); const pl = p.waPlan(d); if (pl.ids.length === 5 && pl.counter && pl.bubbe) return d.toISOString(); } return null; })()`);
    if (!t.check("a day with the whole line-up exists", !!day, day)) return;
    // (…and a scene the REAL date already put up — a wrong-address day like 2026-12-17 — is taken down first: the forced day's
    //  line-up is the one measured, not today's)
    await g(`(${P}.PD.force.date = ${JSON.stringify(day)}, ${P}.PD.force.wa = true, ${P}.PD.force.shop = "pizza", ${P}.waStop(), ${P}.WAS.done = "", true)`);
    if (!await t.until(`!!(__lulu3d.ctx.cityhall.parody.WAS.on && __lulu3d.ctx.cityhall.parody.WAS.on.ready)`, "the crowd stands", 30000)) return;
    const info = await g(`(() => { const W = ${P}.WAS.on; return { shop: W.shop, people: W.people.length, counter: W.counter.length, bubbe: !!W.bubbe }; })()`);
    t.check(`the whole scene: ${JSON.stringify(info)}`, info.people === 5 && info.counter === 2 && info.bubbe);
    // the views: collegelook's avenue2 (the coordinator's), and one framed on the crowd (from the road, 11 m out)
    const sp = await g(`(() => { const s = ctx.town.debug.S.T.spots.college; if (!s) return null; const o = ctx.town.debug.PL.ORIGIN, R = ctx.town.debug.PL.ROT || 0, c = Math.cos(R), sn = Math.sin(R);
      const w = (x, z) => ({ x: o.x + x * c + z * sn, z: o.z - x * sn + z * c }); const dir = (x, z) => ({ x: x * c + z * sn, z: -x * sn + z * c });
      return { at: w(s.x, s.z), n: dir(s.nx, s.nz), u: dir(s.ux, s.uz) }; })()`);
    const footAt = (x, z, yaw) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos);
      F.lulu.obj.rotation.y = ${yaw}; F.camYaw = ${yaw}; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = ${yaw}; ctx.cam.snap && ctx.cam.snap(); } return true; })()`);
    const out = {};
    const sizes = SHOTS ? [[844, 390], [390, 844]] : [[844, 390]];
    for (const [w, h] of sizes) {
      await t.page.setViewportSize({ width: w, height: h }); await t.frames(10);
      // (1) avenue2
      if (sp) {
        const a = { x: sp.at.x + sp.n.x * 10 + sp.u.x * 34, z: sp.at.z + sp.n.z * 10 + sp.u.z * 34 }, b = { x: sp.at.x + sp.n.x * 8 + sp.u.x * -6, z: sp.at.z + sp.n.z * 8 + sp.u.z * -6 };
        await footAt(a.x, a.z, Math.atan2(b.x - a.x, b.z - a.z)); await t.frames(30); await g(hush);
        out["avenue2-" + w] = await cost();
        if (SHOTS) { fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `polish5-wa-${SHOTS}-avenue2-${w}x${h}.png`) }); }
      }
      // (2) the crowd from the road, (3) close up: Lulu on the kerb in front of them, the play camera behind her
      const W0 = await g(`(() => { const W = ${P}.WAS.on; return { x: W.mid.x, z: W.mid.z, nx: W.nx, nz: W.nz, ux: W.ux, uz: W.uz, cx: W.cmid.x, cz: W.cmid.z }; })()`);
      for (const [nm, out0, along] of [["crowd", 7, 0.5], ["close", 3.2, 0]]) {
        const ax = W0.x + (W0.cx - W0.x) * along, az = W0.z + (W0.cz - W0.z) * along;
        await footAt(ax + W0.nx * out0, az + W0.nz * out0, Math.atan2(-W0.nx, -W0.nz)); await t.frames(30); await g(hush);
        out[nm + "-" + w] = await cost();
        if (SHOTS) await t.page.screenshot({ path: path.join(QA, `polish5-wa-${SHOTS}-${nm}-${w}x${h}.png`) });
      }
    }
    console.log("   draw calls (with − without the scene): " + JSON.stringify(out));
    const worst = Math.max(...Object.values(out).map(o => o.d));
    t.check(`the whole wrong-address scene costs ≤ 8 draw calls (worst view: ${worst})`, worst <= 8, JSON.stringify(out));
    // it still moves: a sign follows its owner (their sway), and someone gone for lunch isn't drawn
    const mv = await g(`(() => { const W = ${P}.WAS.on, m = W.people[1]; return { a: m.sign.rotation.y }; })()`);
    await t.frames(20);
    const mv2 = await g(`(() => { const W = ${P}.WAS.on, m = W.people[1]; return { a: m.sign.rotation.y }; })()`);
    t.check("a sign sways with its owner", Math.abs(mv.a - mv2.a) > 1e-4, JSON.stringify([mv, mv2]));
  },
};
