// 🎨 LOOKPASS2 TOUR (ci/lookpass2, 2026-12-16) — not a check: the highway drive out of Midwood (the ramp, the highway,
// an interchange, traffic, day + night, the HUD) and Lakewood (arriving, its streets by car, on foot, shopfronts,
// homes, people), screenshotted at phone size on MEDIUM with the touch layout, for a person to judge the look.
//   LP2_VIEW=up (390×844) | side (844×390) | small (667×375)   LP2_TAG=before|after   LP2_PART=hwy|lkw|all
//   → 3d/docs/qa/lookpass2-raw/<tag>-<view>-<nn>-<what>.png  (+ a line per picture: state, HUD text, draws)
// Skipped unless LP2_TAG is set (pictures only).
const fs = require("fs");
const path = require("path");
const VIEW = process.env.LP2_VIEW || "up";
const TAG = process.env.LP2_TAG || "";
const PART = process.env.LP2_PART || "all";
const DIR = path.resolve(__dirname, "..", "..", "3d", "docs", "qa", "lookpass2-raw");
const SIZE = VIEW === "up" ? { width: 390, height: 844 } : VIEW === "small" ? { width: 667, height: 375 } : { width: 844, height: 390 };

module.exports = {
  name: "lookpass2tour",
  viewport: SIZE,
  deviceScaleFactor: 1,
  query: "&enable=all",
  hasTouch: true,
  save2d: { totalCoins: 1250, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    if (!TAG) { t.check("lookpass2tour: pictures only (set LP2_TAG)", true); return; }
    fs.mkdirSync(DIR, { recursive: true });
    const g = t.game;
    let n = 0;
    const log = (...a) => console.log("   ·", ...a);
    const touch = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const gas = async (on) => t.L(`(() => { const e = document.getElementById("tGas"); if (!e) return 0; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        e.dispatchEvent(new PointerEvent(${on ? '"pointerdown"' : '"pointerup"'}, { bubbles: true, pointerType: "touch", pointerId: 7, clientX: x, clientY: y })); return 1; })()`);
    const info = () => t.L(`(() => { const r = __lulu3d.renderer; const o = r.info.autoReset; r.info.autoReset = false; r.info.reset();
      if (__lulu3d.realFrame) __lulu3d.realFrame(); const i = { calls: r.info.render.calls, tris: r.info.render.triangles }; r.info.autoReset = o; return i; })()`).catch(() => ({}));
    const shot = async (what) => {
      n++;
      const f = `${TAG}-${VIEW}-${String(n).padStart(2, "0")}-${what}.png`;
      const inf = await info();
      await t.L(`(window.__lulu3d && __lulu3d.realFrame && __lulu3d.realFrame(), true)`).catch(() => {});
      await t.page.screenshot({ path: path.join(DIR, f) });
      const txt = await t.L(`(() => { const o = []; for (const sel of ["#hud", "#toasts", "#banterBubbles", "#slot-center", "#objLine", "#dialog"]) { const e = document.querySelector(sel); if (e && e.offsetParent !== null) { const s = e.innerText.replace(/\\s+/g, " ").trim(); if (s) o.push(sel + ": " + s.slice(0, 200)); } } return o.join(" ‖ "); })()`).catch(() => "");
      const st = await t.L(`(() => { const L = window.__lulu3d, c = L && L.ctx; if (!c) return ""; const p = c.camera.position, q = c.car.pos; return c.state + " town=" + (c.town.active ? c.town.id : "-") + " s=" + (c.car.s|0) + " v=" + ((c.car.speed||0)|0) + " camd=" + Math.hypot(p.x - q.x, p.z - q.z).toFixed(1) + " camy=" + p.y.toFixed(1); })()`).catch(() => "");
      log(`[${f}] {${st}} draws=${inf.calls} tris=${inf.tris} :: ${txt}`);
    };
    const step = async (name, fn) => { try { await fn(); } catch (e) { log(`step ${name} threw: ${String(e && e.message || e).slice(0, 200)}`); } };
    const hush = `(ctx.law.hold(99999), ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.G.invT = 999, true)`;
    const time = h => g(`(ctx.atmos.debug.weather("clear", 0, true), ctx.atmos.debug.time("${h}"), ctx.atmos.debug.freeze(true), true)`);

    await t.frames(30);
    await touch();
    await t.click(/PLAY/);
    if (!await t.until(`/footRun|playing/.test(__lulu3d.state)`, "PLAY → in the game", 60000)) return;
    await touch();
    await t.frames(30);
    await g(hush);
    await time("noon");

    if (PART === "probe") {
      if (await g(`__lulu3d.state`) === "footRun") { await g(`ctx.foot.debug.getIn()`); await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 30000); }
      await g(`ctx.town.leave("highway")`);
      for (let i = 0; i < 3; i++) { await t.frames(6); await shot("probe-leave-" + i); }
      await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "on the highway", 30000);
      await g(`(ctx.roadevents && (ctx.roadevents.autopilot = { d: 1.75, speed: 28 }), true)`);
      for (let i = 0; i < 8; i++) {
        await t.frames(150);
        const tr = await g(`(() => { const T = ctx.traffic, s = ctx.car.s; const L = (T.cars || []).filter(c => c.obj && c.obj.visible && c.obj.parent); const near = L.filter(c => Math.abs(c.s - s) < 250); return { s: s | 0, all: L.length, near: near.length, en: T.config.enabled, shared: !!T.shared, ours: T.config.ours, onc: T.config.oncoming, dir: T.dir, ss: T.cars.map(c => ((c.s - s) | 0) + ":" + c.dir + (c.hit ? "h" : "") + (c.ai ? "a" : "")).join(" ") }; })()`);
        log("traffic", JSON.stringify(tr));
      }
      t.check("probe", true); return;
    }
    if (PART !== "lkw") {
      // ── A. leaving Midwood ──
      await step("car", async () => {
        if (await g(`__lulu3d.state`) === "footRun") {
          await g(`ctx.foot.debug.getIn()`);
          await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "in the car", 30000);
        }
        await touch(); await t.frames(30);
        await shot("midwood-in-car");
        await gas(true); await t.frames(90); await shot("midwood-drive"); await t.frames(90); await shot("midwood-drive-2"); await gas(false);
      });
      await step("leave", async () => {
        await g(`ctx.town.leave("highway")`);
        await t.frames(4); await shot("leave-0");
        await t.frames(20); await shot("leave-1");
        await t.until(`!__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, "on the highway", 30000);
        await t.frames(30); await shot("leave-2");
        await g(hush);
      });
      // ── the highway at speed (autopilot holds a lane) ──
      await step("highway", async () => {
        await g(`(ctx.roadevents && (ctx.roadevents.autopilot = { d: 1.75, speed: 28 }), true)`);
        await t.frames(120); await shot("hwy-speed");
        await t.frames(240); await shot("hwy-speed-2");
        await g(`(ctx.roadevents.autopilot = { d: 5.25, speed: 31 }, true)`);
        await t.frames(200); await shot("hwy-lane2");
        // traffic: the nearest car ahead
        const tr = await g(`(() => { const T = ctx.traffic; if (!T || !T.cars) return null; const s = ctx.car.s; const a = T.cars.filter(c => c.s > s).sort((p, q) => p.s - q.s); return a.length ? { n: T.cars.length, ahead: +(a[0].s - s).toFixed(0) } : { n: T.cars.length }; })()`);
        log("traffic", JSON.stringify(tr));
        await g(`(() => { const T = ctx.traffic; if (!T || !T.cars) return 0; const s = ctx.car.s; let k = 0; for (const c of T.cars) { if (k < 3 && c.s > s + 400) { c.s = s + 22 + k * 14; k++; } } return k; })()`);
        await t.frames(30); await shot("hwy-traffic");
        await t.frames(90); await shot("hwy-traffic-2");
      });
      await step("hwy-night", async () => {
        await time("golden"); await t.frames(60); await shot("hwy-golden");
        await time("night"); await t.frames(60); await shot("hwy-night");
        await g(`(() => { const T = ctx.traffic; if (!T || !T.cars) return 0; const s = ctx.car.s; let k = 0; for (const c of T.cars) { if (k < 3 && c.s > s + 400) { c.s = s + 22 + k * 14; k++; } } return k; })()`);
        await t.frames(40); await shot("hwy-night-traffic");
        await time("noon");
      });
      // ── the Lakewood interchange ──
      await step("exit", async () => {
        const ex = await g(`ctx.town.exitOf("lakewood")`);
        log("lakewood exit", ex);
        if (typeof ex !== "number") return;
        for (const [k, back] of [["exit-far", 420], ["exit-sign", 220], ["exit-gore", 60]]) {
          await g(`(() => { const s = ${ex} - ${back}, r = ctx.world.road, p = r.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vF = 24; ctx.car.vx = Math.sin(p.h) * 24; ctx.car.vz = Math.cos(p.h) * 24; ctx.world.prebuild(s); ctx.cam.snap(); ctx.roadevents.autopilot = { d: 5.25, speed: 24 }; return true; })()`);
          await t.frames(60); await shot(k);
        }
        await time("night");
        await g(`(() => { const s = ${ex} - 220, r = ctx.world.road, p = r.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.world.prebuild(s); ctx.cam.snap(); return true; })()`);
        await t.frames(60); await shot("exit-sign-night");
        await time("noon");
        await g(`(ctx.roadevents.autopilot = null, true)`);
      });
    }

    if (PART !== "hwy") {
      // ── B. Lakewood ──
      await step("arrive", async () => {
        await g(`(ctx.roadevents && (ctx.roadevents.autopilot = null), true)`);
        await g(`ctx.town.load("lakewood")`);
        await t.until(`__lulu3d.ctx.town.loaded("lakewood")`, "lakewood models", 60000);
        await g(`ctx.town.enter({ town: "lakewood", exitS: ctx.town.exitOf("lakewood"), speed: 8 })`);
        await t.until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood"`, "in Lakewood", 60000);
        await g(hush);
        await t.frames(10); await shot("lkw-arrive-0");
        await t.frames(60); await shot("lkw-arrive-1");
      });
      await step("lkw-drive", async () => {
        await touch();
        await gas(true);
        for (let i = 0; i < 4; i++) { await t.frames(100); await shot("lkw-drive-" + i); }
        await gas(false);
        await t.frames(60); await shot("lkw-stop");
      });
      await step("lkw-foot", async () => {
        await g(`(ctx.foot.start("parked", {}), true)`);
        await t.until(`__lulu3d.state === "footRun"`, "out on foot", 20000);
        await touch(); await t.frames(40); await shot("lkw-foot");
        await t.stick(0, -1); await t.frames(70); await t.stick(0, 0); await t.frames(6); await shot("lkw-walk");
      });
      const goto = async (x, z, nx, nz, back, what) => {
        await g(`(() => { const F = ctx.foot.debug.F; F.pos.set((${x}) + (${nx}) * ${back}, 0.05, (${z}) + (${nz}) * ${back}); F.yaw = Math.atan2(-(${nx}), -(${nz})); F.phase = "walk"; ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await t.frames(45); await shot(what);
      };
      await step("lkw-fronts", async () => {
        const fr = await g(`ctx.town.fronts.map(f => ({ x: f.x, z: f.z, nx: f.nx, nz: f.nz, name: f.name, st: f.st && (f.st.kind || f.st.state || "") }))`);
        log("fronts", fr.length, fr.slice(0, 12).map(f => f.name + ":" + f.st).join(", "));
        const pick = [0, Math.floor(fr.length / 3), Math.floor(2 * fr.length / 3)].filter((v, i, a) => fr[v] && a.indexOf(v) === i);
        for (const i of pick) await goto(fr[i].x, fr[i].z, fr[i].nx, fr[i].nz, 7, "lkw-front-" + i);
      });
      await step("lkw-homes", async () => {
        const hs = await g(`ctx.town.homes.map(h => ({ x: h.x, z: h.z, nx: h.nx, nz: h.nz }))`);
        log("homes", hs.length);
        for (const i of [3, Math.floor(hs.length / 2)]) if (hs[i]) await goto(hs[i].x, hs[i].z, hs[i].nx, hs[i].nz, 11, "lkw-home-" + i);
      });
      await step("lkw-people", async () => {
        const pp = await g(`ctx.town.people()`);
        log("people", pp.length, pp.map(p => p.name).join(", "));
        const p = pp[0];
        if (p) { await g(`(() => { const F = ctx.foot.debug.F; F.pos.set(${p.x} + 2.4, 0.05, ${p.z} + 1.2); ctx.cam && ctx.cam.snap && ctx.cam.snap(); return true; })()`); await t.frames(40); await shot("lkw-person"); }
      });
      await step("lkw-night", async () => {
        await time("night"); await t.frames(40); await shot("lkw-foot-night");
        await g(`(ctx.foot.debug.getIn ? ctx.foot.debug.getIn() : ctx.foot.end("test"), true)`);
        await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "back in the car", 20000);
        await touch(); await gas(true); await t.frames(120); await shot("lkw-drive-night"); await gas(false);
        await time("noon");
      });
    }
    t.check(`lookpass2tour: ${n} pictures`, true);
  },
};
