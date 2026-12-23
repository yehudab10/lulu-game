// 🌆 MANHATTAN — THE DRIVE (features/manhattan, ci/tunnel): the fake controller drives the whole way.
//   • the Dead Battery Tunnel's toll: she stops at a booth, 8 coins go, the arm lifts (a sink, inbound only)
//   • into the tube: Manhattan is built ahead in slices; the swap happens inside the tube — her speed, lane and the camera's
//     pose carry, and no frame is long
//   • out through the Hollandaise Tunnel: back on the lap at the B mouth's tube, up the approach (no toll that way), down the
//     slip onto the highway toward Lakewood
//   • pictures (MH_SHOTS=1 [MH_UPRIGHT=1]): 3d/docs/qa/manhattan-drive-*.png
const path = require("path");
const SHOTS = !!process.env.MH_SHOTS, UPRIGHT = !!process.env.MH_UPRIGHT;
const QA = path.join(__dirname, "..", "..", "3d", "docs", "qa");
const tag = UPRIGHT ? "upright" : "side";
module.exports = {
  name: "manhattandrive",
  fast: !SHOTS,
  viewport: UPRIGHT ? { width: 390, height: 844 } : { width: 844, height: 390 },
  deviceScaleFactor: SHOTS ? 2 : 1,
  hasTouch: true,
  query: "&enable=world,foot,town,homes,atmos,manhattan,banter,openworld" + (SHOTS ? ",horizon,highwaylook" : ""),
  save2d: { totalCoins: 300, cruiseUnlocked: true },
  save3d: { f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.stack || e).slice(0, 300)); } };
    const shot = async name => { if (!SHOTS) return; await t.frames(30); await t.page.screenshot({ path: path.join(QA, `manhattan-drive-${name}-${tag}.png`) }); };
    const noon = () => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true), true)`);
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 60000)) return;
    await g(`(ctx.law && ctx.law.hold && ctx.law.hold(99999), ctx.G.invT = 0, ctx.G.tutorial = false, true)`);   // (no invT: an invincible car blinks out of every other picture)
    await noon();
    // an autopilot in the page: steers the fake pad's stick at a list of world points (calibrated once), RT held
    await g(`(() => { const A = window.__auto = { pts: [], on: false, sign: 0, gas: 0.7, frames: 0, worst: 0, last: performance.now(), prev: null, worse: 0 };
      const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
      const loop = () => { requestAnimationFrame(loop); const now = performance.now(), dtm = now - A.last; A.last = now; if (A.on || A.watch) A.worst = Math.max(A.worst, dtm);
        if (!A.on) return; const car = ctx.car;
        if (A.stopOut && !ctx.town.active) { A.stopOut = false; A.pts = []; __pad.axes[0] = 0; }
        if (A.stopIn && ctx.manhattan.in()) { A.on = false; A.stopIn = false; __pad.axes[0] = 0; A.atIn = { h: car.h, v: car.vF }; return; } while (A.pts.length > 1 && Math.hypot(A.pts[0][0] - car.pos.x, A.pts[0][1] - car.pos.z) < 9) A.pts.shift();
        const p = A.pts[0]; if (!p) { __pad.axes[0] = 0; return; }
        const err = wrap(Math.atan2(p[0] - car.pos.x, p[1] - car.pos.z) - car.h);
        // (the stick's sign learns itself: steering that keeps making the error worse is steering the wrong way)
        if (Math.abs(err) > 0.15 && A.prev != null && Math.abs(err) > Math.abs(A.prev) + 0.002) { if (++A.worse > 40) { A.sign = -(A.sign || 1); A.worse = 0; } } else A.worse = 0;
        A.prev = err; __pad.axes[0] = Math.max(-1, Math.min(1, err * 2.5 * (A.sign || 1)));
        // (on the way out she keeps to about 45 mph, as the signs' 35 ask of a person: at 80 with a finger on the gas nobody holds a 120 m slip)
        const gas = A.vMax && car.vF > A.vMax ? 0 : A.gas; __pad.buttons[7].value = gas; __pad.buttons[7].pressed = gas > 0.1; const brk = A.vMax && car.vF > A.vMax + 3 ? 0.6 : 0; __pad.buttons[6].value = brk; __pad.buttons[6].pressed = brk > 0; };
      requestAnimationFrame(loop); return true; })()`);
    const carAt = (x, z, h, v = 0) => g(`(() => { const car = ctx.car; car.place(${x}, ${z}, ${h}); car.vx = Math.sin(${h}) * ${v}; car.vz = Math.cos(${h}) * ${v}; car.vF = ${v}; const n = ctx.world.road.nearest(${x}, ${z}, ctx.car.s, {}); car.s = n.s; car.d = n.d; ctx.cam && ctx.cam.snap(); return true; })()`);
    const lapPt = (id, u, d) => g(`(() => { const c = ctx.manhattan.debug.copyNear("${id}", ctx.manhattan.mouths.${id}.lap); const p = c.F.pt(${u}, ${d}, {}); return { x: p.x, z: p.z, h: p.h }; })()`);
    // calibrate the stick's sign: steer right a moment on the open road and see which way the heading goes
    await step("calibrate", async () => {
      const p = await g(`(() => { const s = 3000, p = ctx.world.road.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vx = Math.sin(p.h) * 12; ctx.car.vz = Math.cos(p.h) * 12; ctx.car.vF = 12; return p; })()`);
      const h0 = await g(`ctx.car.h`); await g(`(__pad.axes[0] = 1, true)`); await t.frames(12); const h1 = await g(`ctx.car.h`); await g(`(__pad.axes[0] = 0, true)`);
      // (it had this the wrong way round: every leg began with a swerve until the sign had learnt itself, once 0.7 m off the approach)
      await g(`(window.__auto.sign = ${h1 > h0 ? 1 : -1}, true)`);
    });

    // ── THE WAY IN: the Dead Battery Tunnel's toll ──
    await step("toll", async () => {
      const P = await lapPt("a", 55, 51.75);
      await carAt(P.x, P.z, P.h, 0);
      await t.frames(10);
      await shot("plaza");
      await t.until(`__lulu3d.ctx.manhattan.debug.TOLLS.paid >= 1`, "she pays at the booth", 20000);
      const T = await g(`({ paid: ctx.manhattan.debug.TOLLS.paid, last: ctx.manhattan.debug.TOLLS.last, arm: (() => { const c = [...ctx.manhattan.debug.MOUTH_STATE.copies.values()].find(c => c.m.id === "a"); return c ? +c.arms[0].want : null; })() })`);
      t.check("the booth takes the toll (inbound) and the arm lifts", T.paid === 1 && T.last && T.last.how === "paid" && T.arm === 1, JSON.stringify(T));
    });

    // ── INTO THE TUBE: the swap ──
    await step("swap in", async () => {
      const pts = [];
      for (const u of [70, 100, 130, 150, 170, 200, 230]) { const p = await lapPt("a", u, 51.75); pts.push([p.x, p.z]); }
      await g(`(window.__auto.pts = ${JSON.stringify(pts)}, window.__auto.on = true, window.__auto.stopIn = true, window.__auto.worst = 0, true)`);
      const ok = await t.until(`__lulu3d.ctx.manhattan.in()`, "the swap: she's in Manhattan's tube", 60000);
      const S = await g(`(() => { const car = ctx.car, cam = ctx.camera, O = ctx.manhattan.origin; const A = window.__auto.atIn || {}; return { v: Math.round(A.v || 0), x: Math.round(car.pos.x - O.x), z: Math.round(car.pos.z - O.z), h: +(A.h || 0).toFixed(2), camD: +Math.hypot(cam.position.x - car.pos.x, cam.position.z - car.pos.z).toFixed(1), map: (() => { const W = ctx.manhattan.debug.SWAP, w = a => Math.atan2(Math.sin(a), Math.cos(a)); return W.hIn ? +Math.abs(w(W.hIn.to - (W.hLap - W.hIn.axis))).toFixed(3) : null; })(), enterMs: +(ctx.manhattan.debug.SWAP.enterMs || 0).toFixed(1), far: ctx.town.far(), worst: Math.round(window.__auto.worst), swap: ctx.manhattan.debug.SWAP.last }; })()`);
      t.check("in Manhattan's Dead Battery tube, heading north, her speed carried, the camera still right behind her", ok && S.v >= 6 && Math.abs(S.x + 160) < 9 && S.z < -1300 && S.map != null && S.map < 0.02 && Math.abs(S.h) < 1 && S.camD < 14, JSON.stringify(S));
      const zin = await g(`ctx.openworld ? String(typeof ctx.openworld.zone === "function" ? ctx.openworld.zone() : ctx.openworld.zone) : null`);
      t.check("friends see her in Manhattan's frame, not on the highway (openworld zone = the town)", zin === "manhattan", String(zin));
      t.check("no long frame on the way in (the town was built ahead in slices; entering takes a few ms)", S.enterMs < 40 && (SHOTS || S.worst < 400), S.worst + " ms worst · enter " + S.enterMs + " ms");
      await shot("tube-in");
    });

    // ── OUT THE HOLLANDAISE: back on the lap, up the approach, down the slip ──
    await step("swap out", async () => {
      await g(`(window.__auto.on = false, __pad.axes[0] = 0, __pad.buttons[7].value = 0, __pad.buttons[7].pressed = false, true)`);
      const O = await g(`ctx.manhattan.origin`);
      // (into the Hollandaise from West St: heading west at depth 690, 340 m before the swap: the highway there streams in on her way)
      if (!await g(`ctx.manhattan.in()`)) { await g(`(window.__mhIn = null, ctx.manhattan.debug.go("a", 0).then(r => (window.__mhIn = r)), true)`); await t.until(`window.__mhIn === true`, "in Manhattan", 60000); }
      await carAt(O.x - 290 - 690, O.z + 130 + 1.75, -Math.PI / 2, 12);
      await noon();
      // (straight down the tube: the gas held, the wheel straight — the autopilot only for the curves after)
      await g(`(window.__auto.on = false, window.__auto.worst = 0, window.__auto.watch = true, __pad.axes[0] = 0, true)`);
      await t.hold(7, 1);
      const ok = await t.until(`!__lulu3d.ctx.manhattan.in() && !__lulu3d.ctx.town.active`, "the swap out: back on the lap", 30000);
      const S = await g(`({ s: Math.round(ctx.car.s), d: +ctx.car.d.toFixed(1), v: Math.round(ctx.car.vF), road: ctx.world.road === ctx.world.highway, worst: Math.round(window.__auto.worst) })`);
      t.check("back on the lap in the Hollandaise's tube stub (lap ≈ 10,800–10,920, d ≈ 50), moving", ok && S.road && S.s > 10700 && S.s < 10960 && Math.abs(S.d - 50) < 8 && S.v > 4, JSON.stringify(S));
      const zout = await g(`ctx.openworld ? String(typeof ctx.openworld.zone === "function" ? ctx.openworld.zone() : ctx.openworld.zone) : null`);
      t.check("…and back on the highway's frame once she's out (zone \"\")", zout === "", String(zout));
      t.check("no long frame on the way out (the highway there streamed in, in slices)", SHOTS || S.worst < 400, String(S.worst));
      await shot("tube-out");
      // drive out: the portal, the approach (no toll this way), the slip, the highway's right lane
      const pts = [];
      const slipD = u => 9 + 41 * (x => x * x * (3 - 2 * x))(Math.max(0, Math.min(1, (u + 100) / 120)));
      for (let u = 130; u >= -160; u -= 10) { const p = await lapPt("b", u, u >= 20 ? 51.75 : u > -100 ? slipD(u) + 1.2 : Math.max(5.25, 9 + (u + 100) * 0.065)); pts.push([p.x, p.z]); }
      for (const u of [-200, -260]) { const p = await lapPt("b", u, 5.25); pts.push([p.x, p.z]); }
      await t.hold(7, 0);
      await g(`(window.__auto.pts = ${JSON.stringify(pts)}, window.__auto.vMax = 20, window.__auto.on = true, window.__auto.watch = false, true)`);
      // (every second on the way out: the ground under her — the slip, the approach or the highway, never the grass)
      await g(`(window.__off = [], window.__offT = setInterval(() => { const c = ctx.car; if (ctx.town.active) return; import("./js/world.js").then(m => { const pv = Math.abs(c.d) <= 8.8 ? 3 : m.pavedAt(c.s, c.d); if (pv < 2) window.__off.push([Math.round(c.s), +c.d.toFixed(1)]); }); }, 1000), true)`);
      const on = await t.until(`__lulu3d.ctx.car.s > 11230 && __lulu3d.ctx.car.d < 8`, "down the slip onto the highway toward Lakewood", 60000);
      const E = await g(`({ s: Math.round(ctx.car.s), d: +ctx.car.d.toFixed(1), paid: ctx.manhattan.debug.TOLLS.paid })`);
      t.check("out on the highway past the B mouth, toward Lakewood — and no toll on the way out", on && E.paid === 1, JSON.stringify(E));
      const off = await g(`(clearInterval(window.__offT), window.__off)`);
      t.check("her wheels on asphalt the whole way out (sampled every second)", off.length === 0, JSON.stringify(off));
      await g(`(window.__auto.on = false, __pad.buttons[7].value = 0, __pad.buttons[7].pressed = false, true)`);
    });
  },
};
