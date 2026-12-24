// 📸 TIMES SQUARE-ISH, photographed + looked at (ci/timessq): the square by day, at night, in the rain, from the street, from the
// steps, from above, and the ball. TS_SHOTS=1 writes 3d/docs/qa/timessq-<name>-<side|upright>.jpg (TS_UPRIGHT=1: a phone held upright;
// TS_ONLY=<regex> just those; TS_OUT=<dir> somewhere else; TS_TIER=low|medium|high).
const path = require("path");
const SHOTS = !!process.env.TS_SHOTS, UP = !!process.env.TS_UPRIGHT, ONLY = process.env.TS_ONLY ? new RegExp(process.env.TS_ONLY) : null;
const OUT = process.env.TS_OUT || path.join(__dirname, "..", "..", "3d", "docs", "qa"), TIER = process.env.TS_TIER || "high";
module.exports = {
  name: "timessqlook", fast: !SHOTS, viewport: UP ? { width: 390, height: 844 } : { width: 960, height: 540 }, deviceScaleFactor: +process.env.TS_DSF || (SHOTS ? 2 : 1),
  query: "&enable=town,foot,homes,atmos,cars,manhattan,wallst,interiors,pins,world,timessq" + (TIER === "high" ? ",bloom" : ""),
  save2d: { totalCoins: 500, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: TIER }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, want = n => !ONLY || ONLY.test(n);
    const snap = async (name, n = 20) => { await t.frames(n); if (SHOTS) await t.page.screenshot({ type: "jpeg", quality: 84, path: path.join(OUT, `timessq-${name}-${UP ? "upright" : "side"}.jpg`) }); };
    const time = (w, rain = 0) => g(`(ctx.atmos.debug.weather("${rain ? "rain" : "clear"}", ${rain}, true), ctx.atmos.debug.time("${w}"), ctx.atmos.debug.freeze(true), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); await time("noon");
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(9999), ctx.G.tutorial = false, window.__go = null, ctx.manhattan.debug.go({ x: -73, z: 222, h: 0 }, 0).then(v => window.__go = !!v), true)`);
    if (!await t.until(`window.__go === true`, "in Manhattan", 120000)) return t.check("go", false);
    await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`);
    await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot", 30000);
    // a camera of our own: from → look, in the town's metres
    const cam = async (name, from, look, n = 12, fov = 60) => { if (!want(name)) return; await g(`(window.__cam = [${from}, ${look}, ${fov}], window.__camOn || (window.__camOn = true, ctx.foot.script({ noPickups: true, update(dt) { const L = ctx.foot.debug.F.lulu; L.update(dt, {}); return !!window.__cam; }, camera() { const c = window.__follow ? window.__follow() : window.__cam, o = ctx.manhattan.origin; if (!c) return false; ctx.camera.position.set(o.x + c[0], c[1], o.z + c[2]); ctx.camera.lookAt(o.x + c[3], c[4], o.z + c[5]); if (ctx.camera.fov !== c[6]) { ctx.camera.fov = c[6]; ctx.camera.updateProjectionMatrix(); } return true; } })), true)`); await snap(name, n); };
    const stand = async (name, x, z, h, n = 40) => { if (!want(name)) return; await g(`(window.__cam = null, true)`); await t.frames(4); await g(`(() => { window.__camOn = false; const o = ctx.manhattan.origin, F = ctx.foot.debug.F; F.pos.x = o.x + (${x}); F.pos.z = o.z + (${z}); F.h = ${h}; F.yaw = ${h}; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`); await snap(name, n); };
    await t.frames(40);
    const LOOKS = [["day", "noon", 0], ["dusk", "dusk", 0], ["night", "night", 0], ["rain", "night", 0.9]];
    for (const [when, w, rain] of LOOKS) {
      const N = ["south", "plaza", "walk", "tower", "steps", "drive", "west", "east", "top", "north"].map(n => `${n}-${when}`);
      if (!N.some(want)) continue;
      await time(w, rain); await t.frames(30);
      await cam(`south-${when}`, [-84, 3, 206], [-84, 16, 330], 20, 65);
      await cam(`plaza-${when}`, [-110, 2.4, 232], [-92, 17, 330], 14, 70);
      await cam(`tower-${when}`, [-88, 2.2, 300], [-66, 30, 402], 14, 70);
      await cam(`steps-${when}`, [-104, 3, 262], [-112, 6, 214], 14, 60);
      await cam(`drive-${when}`, [-81.75, 2.6, 240], [-80, 10, 330], 14, 65);
      await cam(`west-${when}`, [-76, 3, 290], [-120, 14, 270], 14, 70);
      await cam(`east-${when}`, [-120, 3, 262], [-66, 15, 290], 14, 70);
      await cam(`north-${when}`, [-60, 3, 434], [-80, 14, 330], 14, 70);
      await cam(`top-${when}`, [-90, 150, 180], [-85, 0, 330], 14, 60);
      await stand(`walk-${when}`, -100, 240, 0.15);
    }
    // the traffic (ci/timessq2): a camera that follows the bus, a pedicab, a van, the crossing while people cross · TS_CAM="name:x,y,z,lx,ly,lz,fov;…" = any place
    const flow = await import(require("url").pathToFileURL(path.join(__dirname, "..", "..", "3d/js/features/timessq/flow.js")).href);
    for (const [when, w, rain] of LOOKS) {
      const mine = ["bus", "pedicab", "van", "cross", "jam", "agent", "box"].map(n => `${n}-${when}`), own = (process.env.TS_CAM || "").split(";").filter(Boolean).map(c => c.split(":")).filter(c => want(c[0]) && (when === "day" || c[0].endsWith(when)));
      if (!mine.some(want) && !own.length) continue;
      await time(w, rain); await t.frames(30);
      for (const [name, c] of own) { const n = c.split(",").map(Number); await cam(name, n.slice(0, 3), n.slice(3, 6), 14, n[6] || 60); }
      for (const [name, q, back, side, up] of [["bus", `ctx.timessq.debug.traffic.cars.find(c => c.w.kind === "tsq_bus")`, 9, 5, 3.4], ["pedicab", `ctx.timessq.debug.traffic.cars.find(c => c.w.kind === "tsq_pedicab")`, 5, 3, 1.9], ["van", `(v => v && Object.assign({}, v.v))(ctx.timessq.debug.traffic.vans[0])`, -8, 4, 2.2]]) {
        if (!want(`${name}-${when}`)) continue;
        await g(`(window.__follow = () => { const S = ${q}; if (!S) return window.__cam; const s = Math.sin(S.h), c = Math.cos(S.h); return [S.x + s * ${back} + c * ${side}, ${up}, S.z + c * ${back} - s * ${side}, S.x, ${up * 0.55}, S.z, 62]; }, true)`);
        await cam(`${name}-${when}`, [-90, 3, 300], [-80, 3, 330], 8, 62); await g(`(window.__follow = null, true)`);
      }
      const during = async id => { if (want(`${id}-${when}`)) await t.until(`(() => { const T = __lulu3d.ctx.timessq.debug.traffic; return T.t && ((T.t - ${flow.CROSSINGS.find(c => c.id === "bw-tip").win[0]} - 5) % 60 + 60) % 60 < 3; })()`, "people cross", 240000); };      // (the light keeps the wall's clock, a wait is counted in frames: 70 s of frames could be over before the minute was)
      await cam(`agent-${when}`, [-84.4, 1.9, 310.5], [-86.5, 1.5, 305.2], 14, 58); await cam(`box-${when}`, [-79, 11, 292], [-80, 0, 334], 14, 66);
      await during("cross");
      await cam(`cross-${when}`, [-79, 4.2, 288], [-79, 2, 312], 14, 72); await cam(`jam-${when}`, [-76.5, 2.6, 304], [-81.5, 1.2, 262], 14, 62);
    }
    // December 31: from the plaza, by its clock (s from midnight)
    if (!await g(`!!ctx.timessq`)) return;
    const clock = s => t.L(`import("./js/features/timessq/drop.js").then(m => __lulu3d.ctx.timessq.debug.ball.at(m.dropOf(2026).at + ${s} * 1000, true))`);
    for (const [name, s] of [["ball-evening", -7200], ["ball-count", -9.6], ["ball-midnight", 5], ["ball-after", 1500]]) {
      if (!want(name) && !want(name + "-walk")) continue;
      await time("night"); await clock(s); await t.frames(20); await cam(name, [-96, 2.6, 262], [-72, 33, 400], 60, 75); await clock(s); await stand(name + "-walk", -98, 262, 0.15, 30);
    }
    t.check("nothing threw", !(await g(`ctx.timessq.debug.err()`)), await g(`ctx.timessq.debug.err()`));
  },
};
