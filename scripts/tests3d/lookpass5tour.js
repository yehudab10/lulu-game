// 🎞️ LOOKPASS5 TOUR (ci/lookpass5, 2026-12-16) — not a check: MOTION. Frame strips (8 frames ~0.1 s apart, exact game
// frames: the fast clock's gate holds the game while each picture is taken) of Lulu on foot, getting in / out of the car
// and through a shop door, the town's people, her pet and the car — plus numbers measured every game frame
// (the planted foot's drift, the turn per frame, teleports, the crowd's walk phases, pop-in distance, wheel spin).
//   LP5_VIEW=up (390×844) | side (844×390) | small (667×375)   LP5_TAG=before|after   LP5_PART=foot|feetside|push|car|door|people|bike|pet|drive|all
//   LP5_DOORIN=1 (door: a strip from the first room frame) · LP5_DIR=<folder> (pictures from another worktree, e.g. main's for BEFORE)
//   → 3d/docs/qa/lookpass5-raw/<tag>-<view>-<what>-<nn>.png + a contact sheet <tag>-<view>-<what>.jpg per strip
// Skipped unless LP5_TAG is set (pictures only).
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const VIEW = process.env.LP5_VIEW || "up";
const TAG = process.env.LP5_TAG || "";
const PART = process.env.LP5_PART || "all";
const DIR = process.env.LP5_DIR || path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass5-raw");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : VIEW === "small" ? { width: 667, height: 375 } : { width: 844, height: 390 };

module.exports = {
  name: "lookpass5tour",
  viewport: SIZE,
  deviceScaleFactor: 1,
  query: "&enable=all&pets=1",
  hasTouch: true,
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!TAG) { t.check("lookpass5tour: pictures only (set LP5_TAG)", true); return; }
    fs.mkdirSync(DIR, { recursive: true });
    const g = t.game;
    const log = (...a) => console.log("   ·", ...a);
    const want = p => PART === "all" || PART.split(",").includes(p);
    // ── exact frames: a gate N frames on, held while we look ──
    const step = async n => {
      await t.L(`__lulu3d.setGate({ frames: ${Math.max(1, n | 0)} })`);
      for (let k = 0; k < 4000; k++) { if (await t.L(`__lulu3d.gateHit()`)) return; await new Promise(r => setTimeout(r, 6)); }
    };
    const release = () => t.L(`(__lulu3d.clearGate(), true)`);
    // ── the recorder: every game frame (prerender), what the motion numbers need ──
    await t.L(`import("./js/core/ctx.js").then(m => { if (window.__rec) return; const THREE = m.ctx.THREE; window.__rec = { on: false, s: [], what: null };
      m.hook("prerender", () => { const R = window.__rec; if (!R.on || !R.what) return; try { const v = R.what(m.ctx); if (v) R.s.push(v); } catch (e) { R.s.push({ err: String(e).slice(0, 80) }); } }); })`);
    const rec = async (fnSrc) => t.L(`(window.__rec.s = [], window.__rec.what = ${fnSrc}, window.__rec.on = true, true)`);
    const recStop = async () => t.L(`(window.__rec.on = false, window.__rec.s.slice())`);
    // ── a strip: n pictures every `every` frames (+ a crop round `focus`, 2× bigger) → one contact sheet ──
    const focusXY = (expr) => t.L(`(() => { const L3 = __lulu3d, ctx = L3.ctx; const o = ${expr}; if (!o) return null; const V = new ctx.THREE.Vector3(); (o.getWorldPosition ? o.getWorldPosition(V) : V.set(o.x, o.y || 0, o.z)); V.y += 0.8;
      const cam = (ctx.view && ctx.view.camera) || ctx.camera; V.project(cam); return { x: (V.x + 1) / 2 * innerWidth, y: (1 - V.y) / 2 * innerHeight, z: V.z }; })()`).catch(() => null);
    const strip = async (what, { n = 8, every = 3, focus = null, crop = 0, before = null } = {}) => {
      const files = [], cropFiles = [];
      for (let i = 0; i < n; i++) {
        if (i || every) await step(i ? every : 1);
        if (before) await before(i);
        await t.L(`(__lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
        const f = path.join(DIR, `${TAG}-${VIEW}-${what}-${String(i).padStart(2, "0")}.png`);
        await t.page.screenshot({ path: f });
        files.push(f);
        if (focus && crop) {
          const p = await focusXY(focus);
          if (p) {
            const w = crop, h = Math.round(crop * 1.25), x = Math.max(0, Math.min(SIZE.width - w, p.x - w / 2)), y = Math.max(0, Math.min(SIZE.height - h, p.y - h * 0.55));
            const cf = f.replace(/\.png$/, "-crop.png");
            await t.page.screenshot({ path: cf, clip: { x, y, width: w, height: h } });
            cropFiles.push(cf);
          }
        }
      }
      await release();
      const sheet = (list, out, tile) => { try { execFileSync("montage", [...list, "-tile", tile, "-geometry", "+2+2", "-background", "#222", "-quality", "82", out]); } catch (e) { log("montage failed", String(e.message).slice(0, 120)); } };
      const cols = VIEW === "up" ? Math.min(n, 8) : 4, rows = Math.ceil(n / cols);
      const scale = VIEW === "up" ? "50%" : "50%";
      const small = files.map(f => { const s = f.replace(/\.png$/, "-s.png"); try { execFileSync("convert", [f, "-resize", scale, s]); } catch (e) { return f; } return s; });
      sheet(small, path.join(DIR, `${TAG}-${VIEW}-${what}.jpg`), `${cols}x${rows}`);
      if (cropFiles.length) {
        const big = cropFiles.map(f => { const s = f.replace(/\.png$/, "-x2.png"); try { execFileSync("convert", [f, "-filter", "point", "-resize", "200%", s]); } catch (e) { return f; } return s; });
        sheet(big, path.join(DIR, `${TAG}-${VIEW}-${what}-crop.jpg`), `${Math.min(8, cropFiles.length)}x${Math.ceil(cropFiles.length / 8)}`);
      }
      log(`strip ${what}: ${files.length} pictures${cropFiles.length ? " + crops" : ""}`);
    };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.G.invT = 0, true)`;
    const time = h => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${h}"), ctx.atmos.debug.freeze(true), true)`);
    const F = `ctx.foot.debug.F`;
    // her feet, her body, her yaw — every frame
    const LULU_REC = `(ctx) => { const F = ctx.foot.debug.F; if (!F || !F.lulu) return null; const L = F.lulu, B = L.bones || {}, V = new ctx.THREE.Vector3(), out = { f: ctx.frames, x: L.obj.position.x, z: L.obj.position.z, y: L.obj.position.y, h: L.obj.rotation.y, ph: F.phase, vis: L.obj.visible && !!L.obj.parent };
      if (B.FootL && B.FootR) { B.FootL.getWorldPosition(V); out.lx = V.x; out.ly = V.y; out.lz = V.z; B.FootR.getWorldPosition(V); out.rx = V.x; out.ry = V.y; out.rz = V.z; }
      const c = ctx.camera.position; out.cx = c.x; out.cy = c.y; out.cz = c.z; out.w = L.w ? [+L.w.idle.toFixed(2), +L.w.walk.toFixed(2), +L.w.run.toFixed(2)] : null; return out; }`;
    /** The planted foot's drift: each frame, the LOWER foot (within 2.5 cm of the ground it stands on) — how far it moved
     *  along the ground since the last frame (a foot on the ground should not move at all). */
    const footDrift = (s) => {
      let n = 0, sum = 0, max = 0, body = 0;
      for (let i = 1; i < s.length; i++) {
        const a = s[i - 1], b = s[i]; if (a.lx == null || b.lx == null) continue;
        const left = b.ly <= b.ry, fy = left ? b.ly : b.ry, oy = left ? b.ry : b.ly;
        if (oy - fy < 0.025) continue;                  // (both feet level: a stand, not a step)
        const d = left ? Math.hypot(b.lx - a.lx, b.lz - a.lz) : Math.hypot(b.rx - a.rx, b.rz - a.rz);
        const was = left ? a.ly <= a.ry : a.ry <= a.ly; if (!was) continue;     // (the same foot planted both frames)
        n++; sum += d * 30; max = Math.max(max, d * 30); body += Math.hypot(b.x - a.x, b.z - a.z) * 30;
      }
      return { frames: n, footSpeed: +(sum / Math.max(1, n)).toFixed(2), footMax: +max.toFixed(2), bodySpeed: +(body / Math.max(1, n)).toFixed(2), slide: +((sum / Math.max(1, body)) * 100).toFixed(0) + "%" };
    };
    const turnStats = s => { let max = 0; for (let i = 1; i < s.length; i++) { let d = s[i].h - s[i - 1].h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; max = Math.max(max, Math.abs(d)); } return +(max * 180 / Math.PI).toFixed(0); };
    const jumps = (s, kx, kz, lim) => { const o = []; for (let i = 1; i < s.length; i++) { const d = Math.hypot(s[i][kx] - s[i - 1][kx], s[i][kz] - s[i - 1][kz]); if (d > lim) o.push({ f: s[i].f, d: +d.toFixed(2), ph: s[i].ph }); } return o; };
    const visFlips = s => { const o = []; for (let i = 1; i < s.length; i++) if (s[i].vis !== s[i - 1].vis) o.push({ f: s[i].f, vis: s[i].vis, ph: s[i].ph }); return o; };

    await t.frames(30);
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) return;
    await t.frames(60);
    await g(hush);
    await time("noon");
    const onFoot = async () => {
      if (await g(`__lulu3d.state`) !== "footRun") { await g(`(ctx.car.vx = ctx.car.vz = 0, ctx.car.speed = 0, ctx.foot.start("droveOff"))`); await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.debug.F && __lulu3d.ctx.foot.debug.F.phase === "walk"`, "on foot", 30000); }
    };
    // an open bit of pavement: she stands on the road's side, facing along it, the camera behind her
    const openGround = async (ahead = 0) => g(`(() => { const F = ${F}, r = ctx.world.road, s = F.s + ${ahead}; const p = r.point(s, -9.5, {}); F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = p.h; F.camYaw = p.h; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = p.h; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return { x: p.x, z: p.z, h: p.h }; })()`);
    const results = {};

    if (want("foot")) {
      await onFoot();
      await g(`(ctx.foot.debug.F.parked = [], true)`);
      log("start", JSON.stringify(await openGround()));
      await t.frames(40);
      const L = `ctx.foot.debug.F.lulu.obj`;
      await strip("foot-idle", { every: 6, focus: L, crop: 150 });
      // start: stick up from a stand
      await rec(LULU_REC);
      await t.stick(0, -1);
      await strip("foot-start", { every: 2, focus: L, crop: 150 });
      await t.frames(20);
      await rec(LULU_REC);
      await strip("foot-walk", { every: 3, focus: L, crop: 150 });
      results.walk = footDrift(await recStop());
      // run (RT)
      await t.hold(7, 1);
      await t.frames(30);
      await rec(LULU_REC);
      await strip("foot-run", { every: 2, focus: L, crop: 150 });
      results.run = footDrift(await recStop());
      // walk ↔ run blend: let go of the run mid-stride
      await rec(LULU_REC);
      await t.hold(7, 0);
      await strip("foot-run2walk", { every: 2, focus: L, crop: 150 });
      results.run2walk = footDrift(await recStop());
      // stop from a run
      await t.hold(7, 1); await t.frames(30);
      await rec(LULU_REC);
      await t.stick(0, 0); await t.hold(7, 0);
      await strip("foot-stop", { every: 2, focus: L, crop: 150 });
      results.stop = Object.assign(footDrift(await recStop()), {});
      // turn on the spot: standing, the stick straight back
      await t.frames(30);
      await rec(LULU_REC);
      await t.stick(0, 1);
      await strip("foot-turn180", { every: 1, n: 8, focus: L, crop: 150 });
      results.turn180 = { maxDegPerFrame: turnStats(await recStop()) };
      // reverse while walking
      await t.frames(30);
      await rec(LULU_REC);
      await t.stick(0, -1);
      await strip("foot-reverse", { every: 1, n: 8, focus: L, crop: 150 });
      results.reverse = { maxDegPerFrame: turnStats(await recStop()) };
      await t.frames(30);
      // jump
      await rec(LULU_REC);
      await t.hold(1, 1);
      await strip("foot-jump", { every: 2, n: 10, focus: L, crop: 150, before: async i => { if (i === 4) await t.hold(1, 0); } });
      results.jump = { teleports: jumps(await recStop(), "x", "z", 0.5) };
      await t.frames(20);
      // roll (□)
      await rec(LULU_REC);
      await t.tap(2);
      await strip("foot-roll", { every: 2, n: 10, focus: L, crop: 150 });
      results.roll = { teleports: jumps(await recStop(), "x", "z", 0.5) };
      await t.frames(20);
      // run + roll = slide
      await t.hold(7, 1); await t.frames(25);
      await rec(LULU_REC);
      await t.tap(2);
      await strip("foot-slide", { every: 2, n: 10, focus: L, crop: 150 });
      results.slide = { teleports: jumps(await recStop(), "x", "z", 0.5) };
      await t.hold(7, 0); await t.stick(0, 0);
      await t.frames(30);
      // bump into a house: walk at the nearest building, keep pushing
      const wall = await g(`(() => { const F = ${F}; const r = ctx.world.road, p = r.point(F.s, -9.5, {}); const n = r.nearest(F.pos.x, F.pos.z, F.s, {}); return { h: n.h }; })()`);
      await g(`(() => { const F = ${F}, r = ctx.world.road; const p = r.point(F.s, -11, {}); F.pos.set(p.x, 0.05, p.z); const y = p.h - Math.PI / 2; F.lulu.obj.rotation.y = y; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = y; F.camFree = true; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(10);
      await rec(LULU_REC);
      await t.stick(0, -1);
      await t.frames(30);
      await strip("foot-bump", { every: 3, n: 8, focus: L, crop: 150 });
      results.bump = footDrift(await recStop());
      await t.stick(0, 0);
      log("FOOT", JSON.stringify(results));
    }

    if (want("feetside")) {
      // her feet from the side, on the street (traffic off): the lens 3.2 m to her side at knee height (a test-only hook);
      // "up" on the stick held to the street's heading, so she goes straight along it
      await onFoot();
      await g(`(ctx.foot.debug.F.parked = [], ctx.traffic && ctx.traffic.config && (ctx.traffic.config.enabled = false), ctx.traffic && ctx.traffic.clear && ctx.traffic.clear(), true)`);
      const h0 = await g(`(() => { const F = ctx.foot.debug.F, r = ctx.world.road, p = r.point(F.s - 30, -2.2, {}); F.pos.set(p.x, 0.05, p.z); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = p.h; F.camFree = true; if (ctx.cam.free) ctx.cam.free.yaw = p.h; return p.h; })()`);
      await t.L(`import("./js/core/ctx.js").then(m => { window.__sideH = ${h0}; if (window.__sideHook) return; window.__sideHook = m.hook("prerender", (dt, cam) => { if (!window.__side) return; const C = m.ctx, F = C.foot.debug.F; if (!F || !F.lulu) return; if (C.cam.free) C.cam.free.yaw = window.__sideH; const o = F.lulu.obj, h = window.__sideH, c = cam || C.camera;
        c.position.set(o.position.x - Math.cos(h) * 3.2, 0.75, o.position.z + Math.sin(h) * 3.2); c.lookAt(o.position.x, 0.55, o.position.z); c.updateMatrixWorld(); }, -999); })`);
      await t.L(`(window.__side = true)`);
      const L = `ctx.foot.debug.F.lulu.obj`;
      await t.frames(10);
      await t.stick(0, -0.6); await t.frames(30);
      await strip("side-walk", { every: 2, n: 8, focus: L, crop: 260 });
      await t.stick(0, -1); await t.hold(7, 1); await t.frames(30);
      await strip("side-run", { every: 2, n: 8, focus: L, crop: 260 });
      await t.hold(7, 0); await t.stick(0, -0.6); await t.frames(30);
      await t.stick(0, 0);
      await strip("side-stop", { every: 2, n: 8, focus: L, crop: 260 });
      await t.L(`(window.__side = false)`);
    }

    if (want("push")) {
      // walking into her parked car head on, and pushing on (a 3/4 camera from behind her shoulder, held still)
      await onFoot();
      await t.frames(20);
      await g(`(() => { const F = ctx.foot.debug.F, c = F.car.stub, rx = Math.cos(c.h), rz = -Math.sin(c.h);
        F.pos.set(c.x + rx * 2.6, 0.05, c.z + rz * 2.6); F.vel.set(0, 0, 0); F.parked = []; F.peds = [];
        const y = Math.atan2(c.x - F.pos.x, c.z - F.pos.z); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camFree = true; window.__pushY = y; if (ctx.cam.free) ctx.cam.free.yaw = y; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.L(`import("./js/core/ctx.js").then(m => { if (window.__pushHook) return; window.__pushHook = m.hook("prerender", (dt, cam) => { if (window.__pushY == null) return; const C = m.ctx; if (C.cam.free) C.cam.free.yaw = window.__pushY; const F = C.foot.debug.F, o = F.lulu.obj, h = window.__pushY + 0.9, c = cam || C.camera;
        c.position.set(o.position.x - Math.sin(h) * 2.6, 1.1, o.position.z - Math.cos(h) * 2.6); c.lookAt(o.position.x, 0.6, o.position.z); c.updateMatrixWorld(); }, -999); })`);
      await t.frames(5);
      await t.stick(0, -0.6);
      await t.frames(45);
      await strip("push", { every: 3, n: 8, focus: `ctx.foot.debug.F.lulu.obj`, crop: 260 });
      await t.stick(0, 0);
      await t.L(`(window.__pushY = null)`);
    }

    if (want("bike")) {
      // an e-bike put 9 m before its street's end, riding toward it: the U-turn, filmed from above + to the side
      await onFoot();
      await t.frames(30);
      const ok = await t.L(`import("./js/features/homes/crowd.js").then(M => { const C = M.C; const b = C.peds.find(p => p.kind === "bike" && p.out); if (!b) return false; window.__bike = b;
        b.dir = 1; b.along = b.st.a1 - 6 - 9; b.speed = b.base; b.lastNode = null; return true; })`);
      log("bike", ok);
      if (ok) {
        await t.L(`import("./js/core/ctx.js").then(m => { if (window.__bikeHook) return; window.__bikeHook = m.hook("prerender", (dt, cam) => { const b = window.__bike; if (!b || !window.__bikeCam) return; const c = cam || m.ctx.camera;
          if (!window.__bc) window.__bc = { x: b.x, z: b.z }; c.position.set(window.__bc.x + 6, 6.5, window.__bc.z + 6); c.lookAt(window.__bc.x, 0.5, window.__bc.z); c.updateMatrixWorld(); }, -999); })`);
        await t.L(`(window.__bikeCam = true, window.__bc = null)`);
        // (hold the bike's place in front of the lens: move her near it so the town around it is drawn)
        await g(`(() => { const b = window.__bike, F = ctx.foot.debug.F; F.pos.set(b.x + 6, 0.05, b.z + 6); F.lulu.obj.position.copy(F.pos); return true; })()`);
        await strip("bike-uturn", { every: 3, n: 12, focus: `window.__bike`, crop: 230, before: async i => { if (i === 0) await t.L("(window.__bc = { x: window.__bike.x + Math.sin(window.__bike.h) * 6, z: window.__bike.z + Math.cos(window.__bike.h) * 6 }, 0)"); } });
        await t.L(`(window.__bikeCam = false)`);
      }
    }

    if (want("car")) {
      await onFoot();
      await t.frames(20);
      // beside her car → ✋ get in (door), strip; then drive a bit, stop, get out (strip)
      await g(`(() => { const F = ctx.foot.debug.F, c = F.car && F.car.stub; if (!c) return false; F.pos.set(c.x + Math.cos(c.h) * 2.6 - Math.sin(c.h) * 1.5, 0.05, c.z - Math.sin(c.h) * 2.6 - Math.cos(c.h) * 1.5); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
      await t.frames(20);
      log("✋ offers", await g(`(ctx.foot.debug.interactables() || {}).label || ""`));
      await rec(`(ctx) => { const F = ctx.foot.debug.F, c = ctx.camera.position; const o = { f: ctx.frames, st: ctx.state, cx: c.x, cy: c.y, cz: c.z }; if (F && F.lulu) { o.x = F.lulu.obj.position.x; o.z = F.lulu.obj.position.z; o.vis = F.lulu.obj.visible && !!F.lulu.obj.parent; o.ph = F.phase; } else { o.x = ctx.car.pos.x; o.z = ctx.car.pos.z; o.vis = "car"; } return o; }`);
      await t.L(`__btn(0, 1)`); await t.frames(2); await t.L(`__btn(0, 0)`);
      await strip("car-getin", { every: 3, n: 12, focus: `ctx.car.model || ctx.car.obj`, crop: 0 });
      let s = await recStop();
      results.getin = { camJumps: jumps(s, "cx", "cz", 0.6), herJumps: jumps(s.filter(x => x.vis !== "car"), "x", "z", 0.45), states: [...new Set(s.map(x => x.st))] };
      await t.until(`__lulu3d.state === "playing"`, "in the car", 8000);
      await t.frames(20);
      await g(`(ctx.car.vx = ctx.car.vz = 0, true)`);
      await rec(`(ctx) => { const F = ctx.foot.debug.F, c = ctx.camera.position; const o = { f: ctx.frames, st: ctx.state, cx: c.x, cy: c.y, cz: c.z }; if (F && F.lulu) { o.x = F.lulu.obj.position.x; o.z = F.lulu.obj.position.z; o.vis = F.lulu.obj.visible && !!F.lulu.obj.parent; o.ph = F.phase; } else { o.x = ctx.car.pos.x; o.z = ctx.car.pos.z; o.vis = "car"; } return o; }`);
      await g(`ctx.foot.start("droveOff")`);
      await strip("car-getout", { every: 3, n: 12 });
      s = await recStop();
      results.getout = { camJumps: jumps(s, "cx", "cz", 0.6), herJumps: jumps(s.filter(x => x.vis !== "car"), "x", "z", 0.45), visFlips: visFlips(s.filter(x => x.vis !== "car")) };
      log("CAR", JSON.stringify(results));
    }

    if (want("door")) {
      await onFoot();
      const pick = await g(`(() => { const L = ctx.doors && ctx.doors.list ? ctx.doors.list() : []; let best = null; const F = ctx.foot.debug.F;
        ctx.foot.spots().forEach((sp, k) => { if (!sp.walkIn || !sp.door) return; let at = null; try { at = sp.pos ? sp.pos() : sp; } catch (e) { return; } if (!at || at.nx == null) return;
          for (const d of L) { const k2 = Math.hypot(d.x - at.x, d.z - at.z), far = Math.hypot(at.x - F.pos.x, at.z - F.pos.z); if (d.w < 2 && k2 < 6 && (!best || far < best.far)) best = Object.assign({ far, fromSpot: +k2.toFixed(2), sx: at.x, sz: at.z, snx: at.nx, snz: at.nz, short: sp.short || "" }, d); } });
        return best; })()`);
      log("door pick", JSON.stringify(pick));
      if (pick) {
        await g(`(() => { const d = ${JSON.stringify(pick)}, F = ctx.foot.debug.F, y = Math.atan2(-d.snx, -d.snz); F.pos.set(d.sx + d.snx * 3.2, 0.05, d.sz + d.snz * 3.2); F.vel.set(0, 0, 0);
          F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = y; F.camYaw = y; if (ctx.cam) { if (ctx.cam.free) ctx.cam.free.yaw = y; ctx.cam.snap(); } return true; })()`);
        await t.frames(30);
        await rec(`(ctx) => { const c = ((ctx.view && ctx.view.camera) || ctx.camera).position; return { f: ctx.frames, st: ctx.state, cx: c.x, cy: c.y, cz: c.z, room: !!(ctx.view && ctx.view.camera) }; }`);
        await t.stick(0, -0.7);
        if (process.env.LP5_DOORIN) {
          // from the last street frames through the swap and the first 1.6 s in the room, the stick held
          await t.until(`__lulu3d.state === "interior"`, "in", 10000);
          await strip("door-enter", { every: 3, n: 16, before: async i => { if (i === 0) await t.L("0"); } });
          await t.stick(0, 0); return;
        }
        await strip("door-in", { every: 3, n: 16 });
        await t.stick(0, 0);
        await t.frames(40);
        await strip("door-inside", { every: 4, n: 4 });
        const s = await recStop();
        results.doorIn = { camJumps: jumps(s, "cx", "cz", 0.8), rooms: s.filter((x, i) => i && x.room !== s[i - 1].room).map(x => x.f) };
        // back out: turn round and walk out
        await t.stick(0, 1);
        await strip("door-out", { every: 3, n: 16 });
        await t.stick(0, 0);
      }
      log("DOOR", JSON.stringify(results));
    }

    if (want("people")) {
      await onFoot();
      await g(`(ctx.foot.debug.F.parked = [], true)`);
      await t.frames(60);
      const crowdInfo = await t.L(`import("./js/features/homes/crowd.js").then(M => { const C = M.C; const cam = __lulu3d.ctx.camera.position; const near = C.peds.filter(p => p.out && p.dist < 30 && p.kind === "walker" && !(p.chatT > 0));
        const ph = near.map(p => ((p.phase % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
        const sp = near.map(p => +(p.speed || 0).toFixed(2));
        return { peds: C.peds.length, out: C.peds.filter(p => p.out).length, nearWalkers: near.length, phases: ph.map(x => +x.toFixed(2)), speeds: sp, nearR: C.nearR, skinned: Object.values(C.rigs).filter(r => r.skinned).length, rigs: Object.keys(C.rigs) }; })`);
      log("crowd", JSON.stringify(crowdInfo));
      results.crowd = crowdInfo;
      // a walker near her: put the camera to look at them
      const ped = await t.L(`import("./js/features/homes/crowd.js").then(M => { const C = M.C, F = __lulu3d.ctx.foot.debug.F; let best = null; for (const p of C.peds) { if (!p.out || p.kind !== "walker" || p.chatT > 0) continue; const d = Math.hypot(p.x - F.pos.x, p.z - F.pos.z); if (!best || d < best.d) best = { d, i: C.peds.indexOf(p), x: p.x, z: p.z }; } window.__ped = best ? C.peds[best.i] : null; return best; })`);
      log("nearest walker", JSON.stringify(ped));
      if (ped) {
        await g(`(() => { const F = ctx.foot.debug.F, p = window.__ped; const a = Math.atan2(p.x - F.pos.x, p.z - F.pos.z); F.pos.set(p.x - Math.sin(p.h + Math.PI / 2) * 4.5, 0.05, p.z - Math.cos(p.h + Math.PI / 2) * 4.5); F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); const y = Math.atan2(p.x - F.pos.x, p.z - F.pos.z); F.lulu.obj.rotation.y = y; if (ctx.cam && ctx.cam.free) ctx.cam.free.yaw = y; F.camFree = true; ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await t.frames(4);
        await rec(`(ctx) => { const p = window.__ped; return p ? { f: ctx.frames, x: p.x, z: p.z, ph: p.phase, sp: p.speed, h: p.h, d: p.dist } : null; }`);
        await strip("people-walker", { every: 3, n: 8, focus: `window.__ped`, crop: 160 });
        const s = await recStop();
        results.walker = { turn: turnStats(s), moved: s.length > 1 ? +Math.hypot(s[s.length - 1].x - s[0].x, s[s.length - 1].z - s[0].z).toFixed(2) : 0, speed: s[0] && s[0].sp, phaseRate: s.length > 1 ? +((s[s.length - 1].ph - s[0].ph) / ((s.length - 1) / 30)).toFixed(2) : 0 };
      }
      // the street from her eyes: a wide strip while she walks up the pavement (pop-in, lockstep)
      await openGround();
      await t.stick(0, -1);
      await t.frames(20);
      await strip("people-street", { every: 6, n: 8 });
      await t.stick(0, 0);
      // pop-in: who changes between the LOD and the full figure, how far from the camera
      await t.L(`import("./js/features/homes/crowd.js").then(M => { const C = M.C; window.__popS = { swaps: [], last: new Map() }; const R = window.__rec; R.what = (ctx) => { const P = window.__popS; for (const p of C.peds) { if (!p.out) continue; const near = p.dist < (C.nearR || 30); const was = P.last.get(p); if (was != null && was !== near) P.swaps.push(+p.dist.toFixed(1)); P.last.set(p, near); } return null; }; R.on = true; return true; })`);
      await t.stick(0, -1); await t.hold(7, 1);
      await t.frames(240);
      await t.stick(0, 0); await t.hold(7, 0);
      results.lodSwaps = await t.L(`(window.__rec.on = false, window.__popS.swaps.slice(0, 40))`);
      log("PEOPLE", JSON.stringify(results));
    }

    if (want("pet")) {
      await onFoot();
      log("adopt", JSON.stringify(await g(`(() => { ctx.pets.debug.reset(); ctx.pets.debug.setDay("2026-12-14"); const a = ctx.pets.adopt("dog", { look: "fluffy", free: true }); return { ok: a.ok, why: a.why, active: !!ctx.pets.active(), world: !!ctx.pets.world }; })()`)));
      await t.frames(60);
      await openGround();
      await t.frames(30);
      const petObj = `(ctx.pets.world && ctx.pets.world.W.comp && ctx.pets.world.W.comp.animal && ctx.pets.world.W.comp.animal.group)`;
      log("pet", await g(`!!${petObj}`));
      await rec(`(ctx) => { const c = ctx.pets.world && ctx.pets.world.W.comp; if (!c) return null; const g = c.animal.group; const F = ctx.foot.debug.F; return { f: ctx.frames, x: g.position.x, z: g.position.z, h: g.rotation.y, clip: c.animal.cur || c.animal.clip || "", lx: F.pos.x, lz: F.pos.z }; }`);
      await strip("pet-idle", { every: 6, n: 6, focus: `ctx.foot.debug.F.lulu.obj`, crop: 200 });
      await t.stick(0, -1);
      await strip("pet-walk", { every: 3, n: 8, focus: `ctx.foot.debug.F.lulu.obj`, crop: 220 });
      await t.hold(7, 1);
      await strip("pet-run", { every: 3, n: 8, focus: `ctx.foot.debug.F.lulu.obj`, crop: 240 });
      await t.hold(7, 0); await t.stick(0, 0);
      await strip("pet-stop", { every: 4, n: 8, focus: `ctx.foot.debug.F.lulu.obj`, crop: 220 });
      const s = await recStop();
      const sp = []; for (let i = 1; i < s.length; i++) sp.push(+(Math.hypot(s[i].x - s[i - 1].x, s[i].z - s[i - 1].z) * 30).toFixed(2));
      results.pet = { clips: [...new Set(s.map(x => typeof x.clip === "string" ? x.clip : (x.clip && x.clip.name) || "?"))], maxSpeed: Math.max(...sp), turn: turnStats(s) };
      log("PET", JSON.stringify(results.pet));
    }

    if (want("drive")) {
      if (await g(`__lulu3d.state`) === "footRun") { await g(`ctx.foot.debug.getIn()`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 30000); }
      await t.frames(30);
      await rec(`(ctx) => { const c = ctx.car, m = c.model || c.obj; const w = c.wheels && c.wheels[0]; return { f: ctx.frames, sp: c.speed || Math.hypot(c.vx || 0, c.vz || 0), pitch: c.pitch || 0, roll: c.roll || 0, wy: m ? m.position.y : 0, spin: w ? (w.spin != null ? w.spin : (w.obj || w).rotation.x) : null }; }`);
      await t.hold(7, 1);
      await strip("drive-launch", { every: 3, n: 8 });
      await t.frames(60);
      await t.stick(-1, 0);
      await strip("drive-turn", { every: 3, n: 8 });
      await t.stick(0, 0); await t.hold(7, 0);
      await t.hold(6, 1);
      await strip("drive-brake", { every: 2, n: 8 });
      await t.hold(6, 0);
      const s = await recStop();
      results.drive = { samples: s.length, pitchRange: [Math.min(...s.map(x => x.pitch)).toFixed(3), Math.max(...s.map(x => x.pitch)).toFixed(3)], rollRange: [Math.min(...s.map(x => x.roll)).toFixed(3), Math.max(...s.map(x => x.roll)).toFixed(3)], spinSeen: s.some(x => x.spin != null) };
      log("DRIVE", JSON.stringify(results.drive));
    }
    fs.writeFileSync(path.join(DIR, `${TAG}-${VIEW}-${PART}-numbers.json`), JSON.stringify(results, null, 1));
    t.check("lookpass5tour: done", true);
  },
};
