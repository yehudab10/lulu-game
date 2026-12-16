// 🎓 ci/worldlook3 — MIDWOOD'S COLLEGE BLOCK (Brooklyn Kollege of Knowledge, towns/midwood.js use "college",
// features/town/landmarks.js › college): a campus, not a brick box + an empty lawn — paths, trees, benches, lamp posts,
// front steps + columns on the halls, the name over the gate.
//   • pictures (COL_SHOTS=before|after): 3d/docs/qa/worldlook3-<tag>-college-<where>-2026-12-05.png
const fs = require("fs"), path = require("path");
const SHOTS = process.env.COL_SHOTS || "";
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "collegelook",
  fast: false,
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=all",
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: process.env.COL_TIER || "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const shot = async name => { if (!SHOTS) return; fs.mkdirSync(QA, { recursive: true }); await t.page.screenshot({ path: path.join(QA, `worldlook3-${SHOTS}-college-${name}-2026-12-05.png`) }); };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), document.querySelectorAll("#dialog.open").forEach(d => d.classList.remove("open")), true)`;
    const info = () => t.L(`(() => { const r = __lulu3d.renderer; const o = r.info.autoReset; r.info.autoReset = false; r.info.reset();
      return new Promise(res => requestAnimationFrame(() => { const i = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = o; res(i); })); })()`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "PLAY: on foot at home", 30000)) return;
    await g(hush);
    await g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    // (city hall's "Wrong Address" crowd stands outside a Midwood shop at lunchtime on half the REAL days (cityhall/parodyday.js,
    //  keyed on today's date) — in the avenue2 view on those days, ~36 draw calls of signs: the same commit passed one day
    //  and failed the next (ci/redsweep8). This measures the campus dressing, so the date's street scene is pinned off.)
    await t.L(`import("./js/features/cityhall/parodyday.js").then(m => { m.PD.force.wa = false; return true; })`);
    await t.frames(40);
    const sp = await g(`(() => { const s = ctx.town.debug.S.T.spots.college; if (!s) return null; const o = ctx.town.debug.PL.ORIGIN, R = ctx.town.debug.PL.ROT || 0, c = Math.cos(R), sn = Math.sin(R);
      const w = (x, z) => ({ x: o.x + x * c + z * sn, z: o.z - x * sn + z * c }); const dir = (x, z) => ({ x: x * c + z * sn, z: -x * sn + z * c });
      return { at: w(s.x, s.z), n: dir(s.nx, s.nz), u: dir(s.ux, s.uz) }; })()`);
    if (!t.check("the college spot exists", !!sp, JSON.stringify(sp))) return;
    const footAt = (x, z, yaw) => g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${x}, 0.05, ${z}); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos);
      F.lulu.obj.rotation.y = ${yaw}; F.camYaw = ${yaw}; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = ${yaw}; ctx.cam.snap && ctx.cam.snap(); } return true; })()`);
    // views: (1) on the avenue's sidewalk looking in through the gate; (2) inside on the lawn looking up the quad;
    // (3) along the avenue's sidewalk past the front (the "box beside the sidewalk")
    const P = (a, b) => ({ x: sp.at.x + sp.n.x * a + sp.u.x * b, z: sp.at.z + sp.n.z * a + sp.u.z * b });
    const yawTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
    const V = [
      { where: "gate", p: P(9, 0), q: P(-20, 0) },
      { where: "quad", p: P(-12, -14), q: P(-40, 6) },
      { where: "avenue", p: P(10, -30), q: P(8, 10) },
      { where: "avenue2", p: P(10, 34), q: P(8, -6) },
    ];
    const out = {};
    console.log("   models: " + JSON.stringify(await t.L(`import("./js/models.js").then(M => { const tri = k => { let n = 0; const r = M.models[k]; if (!r) return -1; r.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; }); return n; }; return { tree: tri("treeRound"), bench: tri("town_mw_bench"), lamp: tri("town_lamp") }; })`)));
    for (const v of V) {
      await footAt(v.p.x, v.p.z, yawTo(v.p, v.q)); await t.frames(30); await g(hush);
      out[v.where] = await info();
      await shot(v.where);
    }
    console.log("   views: " + JSON.stringify(out));
    // (the dressing is merged into the town's clusters: no draw call of its own; the triangle budgets are midwood's / places' / nightlife's)
    t.check("the campus views stay inside the town's draw budget (≤ 280 a frame incl. shadows)", Object.values(out).every(o => o.calls <= 280), JSON.stringify(out));
    const d = await g(`(() => { const T = ctx.town.debug.S.T, s = T.spots.college; return { lamps: T.lamps.length, benches: (T.benches || []).length }; })()`);
    t.check("the campus has its lamps + benches (the town's lists)", d.lamps > 0 && d.benches >= 4, JSON.stringify(d));
  },
};
