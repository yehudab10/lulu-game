// 🦶 LOOKPASS5 #1+#3, height changes (ci/lookpass5-feet; the coordinator: "foot-lock IK can go wrong on height changes").
// Her planted feet on ground that ISN'T flat, and at a running turn:
//   · the TKA Hotel lobby's grand stair (14 treads, 3.6 m up — her floor there is the stair's ramp, rt.groundAt), up + down
//   · the lounge pit's step (0.6 m down a 1 m ramp), in + out
//   · a running 90° turn on the street
// Every game frame, for each foot: how high the ankle is over the floor UNDER THAT FOOT (groundAt at the foot), and the
// knee's angle. Checks: no foot sinks into the floor (the sole ≥ 3 cm under it at worst — the ankle sits ~8.5 cm over the sole), the
// planted (lower) foot never hangs in the air while she walks (≤ 8 cm over its floor: a heel lifting before the toe-off), no knee
// over-bends (thigh ↔ shin ≥ 35°) or bends backwards (the knee stays in front of the hip → ankle line).
// (The town's kerbs are painted, not raised, and a porch's steps are the door's ✋ — features/foot/jump.js: the stair and
// the pit are the real steps she walks on.) LP5_TAG=before|after + LP5_VIEW: also films each as a frame strip.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const W = require("../lib/qawatch.js");
const VIEW = process.env.LP5_VIEW || "side", TAG = process.env.LP5_TAG || "";
const DIR = process.env.LP5_DIR || path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass5-raw");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : VIEW === "small" ? { width: 667, height: 375 } : { width: 844, height: 390 };
module.exports = {
  name: "lookpass5feetsteps",
  viewport: SIZE,
  query: "&enable=airport,foot,atmos",
  save2d: { totalCoins: 400, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await W.install(t);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts")) return;
    await g(`(ctx.atmos && ctx.atmos.debug ? (ctx.atmos.debug.weather("clear"), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)) : 0, true)`);
    await W.pause(t, false);
    if (!await t.until(`!!__lulu3d.ctx.airport.planned`, "the airport planned", 60000)) return;
    const E = await g(`ctx.airport.planned.s`);
    await g(`(() => { const s = ${E} - 250, p = ctx.world.highway.point(s, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 1.75; ctx.car.vx = ctx.car.vz = ctx.car.vF = 0; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
    await t.frames(10);
    await g(`ctx.airport.debug.buildNow()`);
    if (!await t.until(`!!__lulu3d.ctx.airport.at(0, 200)`, "the landside built", 90000)) return;
    if (!await t.until(`__lulu3d.ctx.hotel.ready`, "the hotel stands with it", 20000)) return;
    await g(`(() => { const p = ctx.airport.debug.world(-121, 193.5), h = ctx.airport.debug.G().F.yaw(1, 0); const n = ctx.world.highway.nearest(p.x, p.z, ctx.car.s, {}); ctx.car.place(p.x, p.z, h); ctx.car.s = n.s; ctx.car.d = n.d; ctx.cam.snap(); return true; })()`);
    if (!await t.until(`__lulu3d.ctx.airport.inside`, "on the landside", 20000)) return;
    await g(`ctx.foot.start("droveOff")`);
    if (!await t.until(`__lulu3d.ctx.foot.phase === "walk"`, "out on foot at the kerb", 30000)) return;
    await g(`(ctx.law.hold(99999), ctx.hotel.debug.SAVE.stay = null, ctx.hotel.debug.SAVE.dayRoom = null, ctx.hotel.debug.SAVE.spot = { seen: [], done: 0 }, true)`);
    await g(`ctx.hotel.enter()`);
    if (!await t.until(`__lulu3d.state === "interior" && __interiors.room && __interiors.room.ready && __interiors.room.def.id === "hotelLobby"`, "in the lobby", 60000)) return;
    await t.frames(30);
    // ── the recorder: per rAF game frame (a room draws its own scene), both feet + the knees ──
    await t.L(`import("./js/core/ctx.js").then(m => { const THREE = m.ctx.THREE; window.__fs = { on: false, s: [], last: -1 }; const V = new THREE.Vector3(), H = new THREE.Vector3(), K = new THREE.Vector3(), A = new THREE.Vector3();
      const tick = () => { const R = window.__fs, C = m.ctx; if (R.on && C.frames !== R.last) { R.last = C.frames;
        const inRoom = C.state === "interior", r = inRoom ? __interiors.room : null, L = r ? r.lulu : (C.foot.debug.F && C.foot.debug.F.lulu);
        if (L && L.bones && L.bones.FootL) { L.obj.updateWorldMatrix(true, true); const B = L.bones, o = { f: C.frames, sp: 0 };
          for (const [k, th, sh, ft] of [["l", B.ThighL, B.ShinL, B.FootL], ["r", B.ThighR, B.ShinR, B.FootR]]) {
            th.getWorldPosition(H); sh.getWorldPosition(K); ft.getWorldPosition(A);
            const floor = r ? r.groundAt(A.x, A.z) : 0.05; o[k + "h"] = A.y - floor;
            const u = H.clone().sub(K), w = A.clone().sub(K); o[k + "knee"] = u.angleTo(w) * 180 / Math.PI;
            // (bending backwards: the knee BEHIND the hip→ankle line, along her facing)
            const fwd = V.set(Math.sin(L.obj.rotation.y), 0, Math.cos(L.obj.rotation.y)), mid = H.clone().lerp(A, (K.y - H.y) / Math.min(-1e-3, A.y - H.y));
            o[k + "back"] = -K.clone().sub(mid).dot(fwd);
          }
          o.y = L.obj.position.y; o.walk = L.w ? L.w.walk : 0; o.run = L.w ? L.w.run : 0; o.dbg = (L.lock ? L.lock.map(k => (k.on ? "on" : "off") + k.w.toFixed(1)).join("/") : "-") + " t" + (L.t || 0).toFixed(2); R.s.push(o); } }
        requestAnimationFrame(tick); }; requestAnimationFrame(tick); })`);
    const shots = async (what, n, every) => {
      if (!TAG) { await t.frames(n * every); return; }
      fs.mkdirSync(DIR, { recursive: true }); const files = [];
      const crops = [];
      for (let i = 0; i < n; i++) { await t.frames(every); await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {}); const f = path.join(DIR, `${TAG}-${VIEW}-steps-${what}-${String(i).padStart(2, "0")}.png`); await t.page.screenshot({ path: f }); files.push(f);
        // (+ her legs, 2× — a box round her on screen)
        const p = await t.L(`(() => { const C = __lulu3d.ctx, r = C.state === "interior" ? __interiors.room : null, L = r ? r.lulu : C.foot.debug.F.lulu, cam = (C.view && C.view.camera) || C.camera, V = new C.THREE.Vector3(); L.obj.getWorldPosition(V); V.y += 0.5; V.project(cam); return { x: (V.x + 1) / 2 * innerWidth, y: (1 - V.y) / 2 * innerHeight }; })()`).catch(() => null);
        if (p) { const w = 150, h = 170, x = Math.max(0, Math.min(SIZE.width - w, p.x - w / 2)), y = Math.max(0, Math.min(SIZE.height - h, p.y - h * 0.55)); const cf = f.replace(/\.png$/, "-crop.png"); await t.page.screenshot({ path: cf, clip: { x, y, width: w, height: h } }); crops.push(cf); } }
      if (crops.length) { const big = crops.map(f => { const o = f.replace(/\.png$/, "-x2.png"); execFileSync("convert", [f, "-resize", "200%", o]); return o; }); execFileSync("montage", [...big, "-tile", `${n}x1`, "-geometry", "+2+2", "-background", "#222", "-quality", "82", path.join(DIR, `${TAG}-${VIEW}-steps-${what}-crop.jpg`)]); }
      const small = files.map(f => { const o = f.replace(/\.png$/, "-s.png"); execFileSync("convert", [f, "-resize", "50%", o]); return o; });
      execFileSync("montage", [...small, "-tile", `${VIEW === "up" ? Math.min(8, n) : 4}x`, "-geometry", "+2+2", "-background", "#222", "-quality", "82", path.join(DIR, `${TAG}-${VIEW}-steps-${what}.jpg`)]);
    };
    const REST = 0.085;      // (her ankle over the sole, standing: what "on the floor" reads as)
    const judge = (label, s) => {
      const walking = s.filter(x => x.walk > 0.3 && x.run < 0.3);       // (a run has its moment in the air: walking only)
      let sink = 9, hang = 0, knee = 180, back = -9, ws = null;
      for (let i = 0; i < s.length; i++) { const x = s[i]; const m = Math.min(x.lh, x.rh) - REST; if (m < sink) { sink = m; ws = { i, foot: x.lh < x.rh ? "L" : "R", walk: +x.walk.toFixed(2), y: +x.y.toFixed(2), lh: +x.lh.toFixed(3), rh: +x.rh.toFixed(3) }; } knee = Math.min(knee, x.lknee, x.rknee); back = Math.max(back, x.lback, x.rback); }
      for (const x of walking) hang = Math.max(hang, Math.min(x.lh, x.rh) - REST);
      const r = { frames: s.length, sinkCm: +(sink * 100).toFixed(1), hangCm: +(hang * 100).toFixed(1), kneeMinDeg: +knee.toFixed(0), backCm: +(back * 100).toFixed(1), worstSink: ws };
      console.log("   · steps", label, JSON.stringify(r));
      if (process.env.LP5_TRACE && label === process.env.LP5_TRACE) console.log(s.map((x, i) => `${i}: L${(x.lh * 100).toFixed(0)} R${(x.rh * 100).toFixed(0)} w${x.walk.toFixed(2)} r${x.run.toFixed(2)} y${x.y.toFixed(2)} ${x.dbg}`).join("\n"));
      t.check(`${label}: no foot sinks into the floor (the sole ≥ 3 cm under it at worst: ${r.sinkCm} cm)`, sink >= -0.03);
      t.check(`${label}: the planted foot never hangs in the air (≤ 8 cm over its floor — a heel coming up: ${r.hangCm} cm)`, hang <= 0.08);
      t.check(`${label}: no knee over-bends (≥ 35°: ${r.kneeMinDeg}°)`, knee >= 35);
      t.check(`${label}: no knee bends backwards (≤ 3 cm behind the line: ${r.backCm} cm)`, back <= 0.03);
    };
    const R = `__interiors.room`;
    const put = (x, y, z, yaw) => g(`(() => { const r = ${R}; r.lulu.obj.position.set(${x}, ${y}, ${z}); r.lulu.obj.rotation.y = ${yaw}; if (ctx.cam && ctx.cam.free) { ctx.cam.free.yaw = ${yaw}; ctx.cam.free.pitch = 0.15; } r.updateCamera(0, true); return true; })()`);
    const run = async (label, x, y, z, yaw, sx, sy, frames, n, every) => {
      await put(x, y, z, yaw); await t.frames(10);
      await t.L(`(window.__fs.s = [], window.__fs.on = true)`);
      await t.stick(sx, sy);
      await shots(label, n, every); if (frames > n * every) await t.frames(frames - n * every);
      await t.stick(0, 0); await t.frames(20);
      judge(label, await t.L(`(window.__fs.on = false, window.__fs.s.slice())`));
    };
    // up the right stair (the desk's side) to the balcony, then back down it
    await run("stair up", 13.5, 0, 7.6, Math.PI, 0, -0.7, 150, 8, 6);
    const top = await g(`(() => { const o = ${R}.lulu.obj.position; return { x: o.x, y: o.y, z: o.z }; })()`);
    await run("stair down", 13.5, 3.6, -0.2, 0, 0, -0.7, 150, 8, 6);
    // into the lounge pit over its step and out again
    await run("pit in", 0, 0, -1.2, Math.PI, 0, -0.7, 60, 8, 3);
    await run("pit out", 0, -0.6, -6, 0, 0, -0.7, 60, 8, 3);
    t.check(`(she climbed the stair: y ${top.y.toFixed(2)})`, top.y > 2.5);
    // a running 90° turn on the street outside
    await g(`(${R}.leave(), true)`);
    if (!await t.until(`__lulu3d.state === "footRun"`, "back out", 30000)) return;
    await t.frames(30);
    await t.L(`(window.__fs.s = [], window.__fs.on = true)`);
    await t.hold(7, 1); await t.stick(0, -1); await t.frames(30);
    await t.stick(1, 0);
    await shots("run turn", 8, 2);
    await t.stick(0, 0); await t.hold(7, 0); await t.frames(20);
    judge("running turn", await t.L(`(window.__fs.on = false, window.__fs.s.slice())`));
  },
};
