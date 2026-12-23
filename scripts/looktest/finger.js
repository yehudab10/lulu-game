// 📱 A phone in your hand (ci/polish-away): boots the game on a touch page that STAYS open; POST a line of JS to it and the helpers below play with real touches.
//   UP=1 CLOCK=21:30 PORT=7001 NODE_PATH=/opt/node-tools/node_modules node scripts/looktest/finger.js &   →   echo "return JSON.stringify([await me(), await btns()])" | curl -s --data-binary @- localhost:7001
const http = require("http"), L = require("./lib.js"), fs = require("fs"), DIR = process.env.OUT || require("os").tmpdir();
const ALL = fs.readdirSync(L.ROOT + "/3d/js/features").filter(f => !/\.js$|^bugreport$/.test(f)).join(",") + ",all";
const up = process.env.UP, PORT = +process.env.PORT || 7001, V = up ? { width: 390, height: 844 } : { width: 844, height: 390 };
(async () => {
  const s = await L.open({ query: (process.env.Q || "") , enable: ALL, quality: "low", viewport: V, scale: 1, touch: true, clock: process.env.CLOCK || "15:00", save2: { totalCoins: 5000 } });
  const p = s.page, cdp = await p.context().newCDPSession(p); let n = 0;
  const C = async () => { const r = await p.evaluate(`(() => { const e = document.querySelector("#stickZone *"), q = e && e.getBoundingClientRect(); return q && q.width ? [q.x + q.width / 2, q.y + q.height / 2] : null; })()`); return r || [V.width * 0.17, V.height * 0.72]; };
  const T = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
  const h = {
    s, p, g: s.g, L: s.L, wait: ms => p.waitForTimeout(ms), frames: s.frames, until: (c, l, ms = 30000) => s.until(c, l, ms),
    tap: async (x, y) => { await T("touchStart", [{ x, y }]); await p.waitForTimeout(120); await T("touchEnd", []); },
    // drag the stick towards (dx, dy) for ms
    stick: async (dx, dy, ms) => { const [x, y] = await C(); await T("touchStart", [{ x, y }]); await p.waitForTimeout(60); await T("touchMove", [{ x: x + dx * 60, y: y + dy * 60 }]); await p.waitForTimeout(ms); await T("touchEnd", []); },
    look: async (dx, dy = 0) => { const x = V.width * 0.6, y = V.height * 0.35; await T("touchStart", [{ x, y }]); for (let i = 1; i <= 6; i++) { await T("touchMove", [{ x: x + dx * i / 6, y: y + dy * i / 6 }]); await p.waitForTimeout(30); } await T("touchEnd", []); },
    // everything a finger can press now
    btns: () => s.L(`[...document.querySelectorAll("button, .nav, .tbtn")].filter(b => { const q = b.getBoundingClientRect(), c = getComputedStyle(b); if (!(q.width > 0 && c.visibility !== "hidden" && +c.opacity > 0.05 && q.x < innerWidth && q.right > 0 && q.y < innerHeight && q.bottom > 0)) return false; const e = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return e && (e === b || b.contains(e)); }).map(b => { const q = b.getBoundingClientRect(); return (b.id || "") + " [" + b.textContent.trim().replace(/\\s+/g, " ").slice(0, 60) + "] " + Math.round(q.x + q.width / 2) + "," + Math.round(q.y + q.height / 2); })`),
    press: async re => { const b = (await h.btns()).find(x => re.test(x)); if (!b) return "NO BUTTON " + re; const [x, y] = b.split(" ").pop().split(",").map(Number); await h.tap(x, y); await p.waitForTimeout(500); return "pressed " + b; },
    me: () => s.g(`(() => { const F = ctx.foot.debug && ctx.foot.debug.F, r = window.__interiors && window.__interiors.room, o = r && ctx.state === "interior" ? r.lulu.obj.position : F ? F.pos : ctx.car.pos, P = ctx.town && ctx.town.active && ctx.state !== "interior" ? ctx.town.debug.PL.ORIGIN : { x: 0, z: 0 }; return { st: ctx.state, room: r && ctx.state === "interior" ? r.def.id : null, ph: F && F.phase, at: [+(o.x - P.x).toFixed(1), +(o.z - P.z).toFixed(1)], h: F ? +(F.lulu.obj.rotation.y).toFixed(2) : 0, yaw: ctx.cam.free && +ctx.cam.free.yaw.toFixed(2), prompt: (document.querySelector("#prompt") || {}).textContent, dlg: ctx.dialogOpen ? document.querySelector("#dialog").textContent.replace(/\\s+/g, " ").slice(0, 240) : null, fps: 0, coins: ctx.coins || null }; })()`),
    shot: async name => { const f = `${DIR}/${name || ++n}.jpg`; await p.screenshot({ path: f, type: "jpeg", quality: 72 }); return f; },
    // walk to a spot with the stick, steering by the camera like a player (town metres or room metres)
    walk: async (x, z, r = 1, max = 40) => { const t0 = Date.now(); let a, last = "", stuck = 0;
      // (the first touch of a page only wakes the touch controls: it would turn the view)
      if (!(await p.evaluate(`(() => { const e = document.querySelector("#stickZone *"); return !!(e && e.getBoundingClientRect().width); })()`))) { await h.tap(V.width * 0.5, 100); await p.waitForTimeout(400); }
      const [sx, sy] = await C(); await T("touchStart", [{ x: sx, y: sy }]);
      for (;;) { a = await h.me(); const dx = x - a.at[0], dz = z - a.at[1], d = Math.hypot(dx, dz); if (d < r || Date.now() - t0 > max * 1000 || a.dlg || (a.ph !== "walk" && a.st === "footRun")) break;
        const y = a.yaw, fx = Math.sin(y), fz = Math.cos(y), f = (dx * fx + dz * fz) / d, rt = (-dx * fz + dz * fx) / d; const k = a.at.join(); stuck = k === last ? stuck + 1 : 0; last = k; const j = stuck > 4 ? 1.2 * (Math.floor(stuck / 5) % 2 ? 1 : -1) : 0, c = Math.cos(j), q = Math.sin(j), R2 = rt * c - f * q, F2 = f * c + rt * q; await T("touchMove", [{ x: sx + R2 * 60, y: sy - F2 * 60 }]); await p.waitForTimeout(150); }
      await T("touchEnd", []); await p.waitForTimeout(200); a = await h.me(); a.stuck = stuck; a.secs = Math.round((Date.now() - t0) / 1000); return a; },
    // stand her somewhere (town metres outside, room metres inside), looking along h
    put: (x, z, h = 0) => s.g(`(() => { const r = window.__interiors && window.__interiors.room; if (ctx.state === "interior" && r) { r.lulu.obj.position.set(${x}, r.lulu.obj.position.y, ${z}); r.lulu.obj.rotation.y = ${h}; } else { const F = ctx.foot.debug.F, P = ctx.town.active ? ctx.town.debug.PL.ORIGIN : { x: 0, z: 0 }; F.pos.set(P.x + ${x}, 0, P.z + ${z}); if (F.vel) F.vel.set(0, 0, 0); F.lulu.obj.position.copy(F.pos); F.lulu.obj.rotation.y = F.h = F.camYaw = F.yaw = ${h}; } if (ctx.cam.free) ctx.cam.free.yaw = ${h}; ctx.cam.snap && ctx.cam.snap(); return true; })()`),
    errors: () => s.errors ? s.errors.splice(0) : [],
  };
  http.createServer((q, r) => { let b = ""; q.on("data", d => b += d); q.on("end", async () => { try { const f = new (Object.getPrototypeOf(async function () { }).constructor)(...Object.keys(h), b); const o = await f(...Object.values(h)); r.end(typeof o === "string" ? o : JSON.stringify(o, null, 0) || "ok"); } catch (e) { r.end("ERR " + String(e.stack || e).slice(0, 500)); } }); }).listen(PORT, "127.0.0.1");
  console.log("ready");
})().catch(e => { console.log("DEAD", e); process.exit(1); });
