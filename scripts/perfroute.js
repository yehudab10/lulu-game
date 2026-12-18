// 🐢 THE LAG ROUTE — where a player's frames go long, and why (ci/perf-nolag, 2026-12-18).
//
// One fixed scripted route through the heavy moments of the real game (every feature on, ?test's fixed 1/30 s step,
// seeded Math.random, a pinned Monday), with every rAF callback timed and every LONG FRAME (> 33 ms, > 100 ms)
// attributed: shader programs linked + the ms the page waited on a compile, textures uploaded (count, MB, ms),
// buffers uploaded, localStorage writes, innerHTML writes, the JS heap allocated that frame, GC ms, and the top
// functions the CPU profiler saw inside that frame.
//
//   node scripts/perfroute.js                    # MEDIUM, 844×390, CPU unthrottled → smoke-shots/perfroute-medium-x1.json
//   PERFROUTE_CPU=4 node scripts/perfroute.js     # Chrome's CPU throttling (a phone's CPU, roughly)
//   PERFROUTE_TIER=low|medium|high  PERFROUTE_LEGS=us,jerusalem,telaviv  PERFROUTE_SCENES=title,play,…  PERFROUTE_OUT=f.json
//   PERFROUTE_SHOTS=dir                           # a screenshot at the end of every scene (picture before / after a change)
//   node scripts/perfroute.js --compare a.json b.json
//
// What it can't tell: GPU time. The container draws in software (SwiftShader, in the GPU process), so fps here means
// nothing; a frame's JS time (the rAF callback) is true on any machine up to the CPU's speed, and the page only waits on
// the GPU process at a sync point (a shader's link status, a readPixels) — which IS the shader-compile hitch a phone has.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const TIER = process.env.PERFROUTE_TIER || "medium";
const CPU = +(process.env.PERFROUTE_CPU || 1);
const LEGS = (process.env.PERFROUTE_LEGS || "us,jerusalem,telaviv").split(",");
const ONLY = process.env.PERFROUTE_SCENES ? process.env.PERFROUTE_SCENES.split(",") : null;
const SHOTS = process.env.PERFROUTE_SHOTS || "";
const OUT = process.env.PERFROUTE_OUT || path.join(ROOT, "smoke-shots", `perfroute-${TIER}-x${CPU}.json`);
const VIEW = { width: 844, height: 390 };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" };
const SAVE2D = { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Perf Pal" };
// (PERFROUTE_F='{"interiors":{…}}': feature saves merged in — e.g. a room's remembered light set, as on a later visit)
const SAVE3D = { best: 1000, settings: { quality: TIER, vibration: true, invertLook: false, steerSens: 1, calm: false, tv: "off", hud: 1, hudMode: "full", chatter: "normal" },
  f: { meta: { tutorialDone: true } } };
if (process.env.PERFROUTE_F) Object.assign(SAVE3D.f, JSON.parse(process.env.PERFROUTE_F));
const BASEQ = (process.env.PERFROUTE_QUERY || "") + "&enable=all&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00&randomCalls=0&mpurl=" + encodeURIComponent("ws://127.0.0.1:9");

// ── the --compare table ──
function compare(a, b) {
  const A = JSON.parse(fs.readFileSync(a, "utf8")), B = JSON.parse(fs.readFileSync(b, "utf8"));
  const cols = ["frames", "jsMed", "jsP90", "jsMax", "long33", "long100", "longMs", "allocKB", "gcMs", "programs", "draws"];
  console.log(`before: ${a}\nafter:  ${b}\n\n| scene | ${cols.join(" | ")} |\n|---|${cols.map(() => "---").join("|")}|`);
  for (const k of Object.keys(Object.assign({}, A.scenes, B.scenes))) {
    const x = A.scenes[k] || {}, y = B.scenes[k] || {};
    console.log(`| ${k} | ${cols.map(c => `${x[c] ?? "–"} → ${y[c] ?? "–"}`).join(" | ")} |`);
  }
  const tot = R => Object.values(R.scenes).reduce((s, m) => ({ long33: s.long33 + m.long33, long100: s.long100 + m.long100, longMs: s.longMs + m.longMs }), { long33: 0, long100: 0, longMs: 0 });
  const ta = tot(A), tb = tot(B);
  console.log(`\nwhole route: frames > 33 ms ${ta.long33} → ${tb.long33} · > 100 ms ${ta.long100} → ${tb.long100} · ms over 33 ${Math.round(ta.longMs)} → ${Math.round(tb.longMs)}`);
}
if (process.argv.includes("--compare")) { const i = process.argv.indexOf("--compare"); compare(process.argv[i + 1], process.argv[i + 2]); process.exit(0); }

function serve() {
  const server = http.createServer((req, res) => {
    let url = decodeURIComponent(req.url.split("?")[0]);
    if (url.endsWith("/")) url += "index.html";
    const file = path.join(ROOT, url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "max-age=600" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r(server)));
}

// Installed before the game: seeded random, the fake pad, the saves, and the frame probe.
const PROBE = ({ s2, s3 }) => {
  if (!sessionStorage.getItem("__seeded")) { localStorage.setItem("luluSaveV2", JSON.stringify(s2)); localStorage.setItem("lulu3dSave", JSON.stringify(s3)); }
  sessionStorage.setItem("__seeded", "1");
  if (/[?&]warmlog\b/.test(location.search)) window.__warmLog = [];
  let a = 1234567;
  Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pad = { id: "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })),
    vibrationActuator: { effects: ["dual-rumble"], playEffect() { return Promise.resolve("complete"); }, reset() { return Promise.resolve("complete"); } } };
  window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null];
  window.__btn = (i, v) => { pad.buttons[i].value = v; pad.buttons[i].pressed = v > 0.5; };

  // the frame being run right now: counters every wrapped call adds to
  const Z = () => ({ prog: 0, compileMs: 0, tex: 0, texMB: 0, texMs: 0, buf: 0, bufMB: 0, bufMs: 0, store: 0, storeKB: 0, storeMs: 0, html: 0, htmlMs: 0 });
  const PR = window.__pr = { on: false, frames: [], cur: Z(), scene: "", outside: Z() };
  const C = () => (PR.cur);
  const time = (fn, add) => function () { const t0 = performance.now(); try { return fn.apply(this, arguments); } finally { add(performance.now() - t0, arguments); } };
  for (const K of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (K) {
    const P = K.prototype;
    P.linkProgram = time(P.linkProgram, () => { C().prog++; });
    for (const f of ["getProgramParameter", "getShaderParameter", "getProgramInfoLog", "getShaderInfoLog"]) P[f] = time(P[f], dt => { C().compileMs += dt; });
    const bytes = args => { for (const x of args) { if (x && x.byteLength) return x.byteLength; if (x && (x.width || x.videoWidth)) return (x.width || x.videoWidth) * (x.height || x.videoHeight) * 4; } return 0; };
    for (const f of ["texImage2D", "texSubImage2D", "compressedTexImage2D", "texImage3D", "texSubImage3D", "texStorage2D"]) if (P[f]) P[f] = time(P[f], (dt, args) => { const c = C(); c.tex++; c.texMs += dt; c.texMB += bytes(args) / 1048576; });
    for (const f of ["bufferData", "bufferSubData"]) P[f] = time(P[f], (dt, args) => { const c = C(); c.buf++; c.bufMs += dt; c.bufMB += bytes(args) / 1048576; });
  }
  const ss = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { const t0 = performance.now(); try { return ss.call(this, k, v); } finally { const c = C(); c.store++; c.storeKB += String(v).length / 1024; c.storeMs += performance.now() - t0; } };
  const ih = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  Object.defineProperty(Element.prototype, "innerHTML", { get: ih.get, set(v) { const t0 = performance.now(); try { ih.set.call(this, v); } finally { const c = C(); c.html++; c.htmlMs += performance.now() - t0; } }, configurable: true });
  // PERFROUTE_DIAG: who asked for each new shader program (the object, its material, main or shadow pass, how long it was in the scene)
  PR.diag = []; PR.born = new WeakMap();
  PR.wrapDiag = r => {
    if (r.__diag) return; r.__diag = true;
    const o = r.renderBufferDirect;
    r.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
      const n0 = r.info.programs ? r.info.programs.length : 0;
      const res = o.apply(this, arguments);
      if (PR.on && r.info.programs && r.info.programs.length > n0) {
        const p = []; for (let a = object; a && p.length < 5; a = a.parent) if (a.name) p.push(a.name);
        if (!PR.born.has(object)) PR.born.set(object, -1);
        PR.diag.push({ scene: PR.scene, f: window.__lulu3d.frames, pass: scene ? "main" : "shadow", obj: p.reverse().join("/") || object.type, mat: (material.name || "") + ":" + material.type,
          kind: (object.isSkinnedMesh ? "skinned " : "") + (object.isInstancedMesh ? "instanced " : "") + (object.isBatchedMesh ? "batched " : ""), key: (r.info.programs[r.info.programs.length - 1].cacheKey || "").slice(0, 60), w: (material.userData && material.userData.__w ? "WARMED " : "") + "age" + (material.userData && material.userData.__seen != null ? window.__lulu3d.frames - material.userData.__seen : "?") + " " });
      }
      return res;
    };
  };
  const raf = window.requestAnimationFrame.bind(window);
  const mem = () => (performance.memory ? performance.memory.usedJSHeapSize : 0);
  window.requestAnimationFrame = cb => raf(ts => {
    // (work between frames — timers, network callbacks, model parses — lands in the NEXT frame's "outside" bucket)
    const out = PR.cur; PR.cur = Z();
    const L3 = window.__lulu3d, r = L3 && L3.renderer;
    if (PR.diagOn && r) { PR.wrapDiag(r); const F = L3.frames, seen = o => { for (const m of [].concat(o.material || [])) if (m && m.userData && m.userData.__seen == null) m.userData.__seen = F; };
      L3.ctx.scene.traverse(seen); if (L3.ctx.view && L3.ctx.view.scene) L3.ctx.view.scene.traverse(seen); }
    const h0 = mem(), p0 = r && r.info.programs ? r.info.programs.length : 0, t0 = performance.now();
    try { cb(ts); } finally {
      const t1 = performance.now();
      if (PR.on && L3 && L3.frames !== PR.lastF) {
        PR.lastF = L3.frames;
        const h1 = mem(), c = PR.cur;
        PR.frames.push([PR.scene, +t0.toFixed(2), +(t1 - t0).toFixed(2), Math.max(0, h1 - h0), (r && r.info.programs ? r.info.programs.length : 0) - p0,
          r ? r.info.render.calls : 0, c.prog, +c.compileMs.toFixed(2), c.tex, +c.texMB.toFixed(2), +c.texMs.toFixed(2), c.buf, +c.bufMB.toFixed(2), +c.bufMs.toFixed(2),
          c.store, +c.storeKB.toFixed(1), +c.storeMs.toFixed(2), c.html, +c.htmlMs.toFixed(2),
          out.prog, +out.compileMs.toFixed(1), out.tex, +out.texMs.toFixed(1), out.store, out.html]);
      }
    }
  });
};
const FCOLS = ["scene", "t0", "ms", "allocB", "newProg", "draws", "prog", "compileMs", "tex", "texMB", "texMs", "buf", "bufMB", "bufMs", "store", "storeKB", "storeMs", "html", "htmlMs",
  "oProg", "oCompileMs", "oTex", "oTexMs", "oStore", "oHtml"];

const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", "--enable-precise-memory-info"] });
  const R = { tier: TIER, cpu: CPU, when: new Date().toISOString(), view: VIEW, scenes: {}, long: [], errors: [], skipped: [] };
  const allFrames = [];
  for (const leg of LEGS) {
    const context = await browser.newContext({ viewport: VIEW });
    await context.addInitScript(PROBE, { s2: SAVE2D, s3: SAVE3D });
    await context.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort());
    const page = await context.newPage();
    page.on("pageerror", e => R.errors.push(leg + ": " + String(e).slice(0, 200)));
    page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|Failed to load resource|net::|WebSocket/.test(m.text())) R.errors.push(leg + ": " + m.text().slice(0, 200)); });
    const cdp = await context.newCDPSession(page);
    if (CPU > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    const L = code => page.evaluate(code);
    const g = code => L(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx; return (${code}); })()`);
    const frames = async n => { const f0 = await L(`__lulu3d.frames`); await page.waitForFunction(f => window.__lulu3d.frames >= f, f0 + n, { polling: 16, timeout: 30 * 60000 }); };
    const until = async (code, label, ms = 120000) => { const end = Date.now() + ms * Math.max(1, CPU); for (;;) { if (await L(`(() => { try { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return !!(${code}); } catch (e) { return false; } })()`).catch(() => false)) return true; if (Date.now() > end) { R.skipped.push(`${leg}: ${label} (timed out)`); return false; } await sleep(50); } };
    const stick = (x, y) => L(`(__pad.axes[0] = ${x}, __pad.axes[1] = ${y})`);
    const tap = async i => { await L(`__btn(${i}, 1)`); await frames(2); await L(`__btn(${i}, 0)`); await frames(2); };
    // the CPU profile runs over the whole leg; a calibration mark ties its clock to performance.now()
    await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 500 });
    const q = leg === "us" ? "" : `&abroad=il&town=${leg}`;
    await page.goto(`${base}/3d/?test${BASEQ}${q}`);
    if (!await until(`window.__lulu3d && __lulu3d.state === "title"`, "boot", 240000)) { await context.close(); continue; }
    if (process.env.PERFROUTE_DIAG) await L(`(window.__pr.diagOn = true)`);
    await cdp.send("Profiler.start");
    const calib = await L(`(function __pfCalib() { const t = performance.now(), e = t + 25; while (performance.now() < e) { } return t; })()`);
    const scene = async (name, fn) => {
      if (ONLY && !ONLY.includes(name)) return;
      const k = `${leg}:${name}`; R.cur = name;
      // (an experiment: PERFROUTE_BEFORE_<scene>="code" runs in the game just before that scene starts)
      if (process.env["PERFROUTE_BEFORE_" + name]) { console.log(`  before ${name}: ` + JSON.stringify(await L(process.env["PERFROUTE_BEFORE_" + name]))); }
      await L(`(window.__pr.scene = ${JSON.stringify(k)}, window.__pr.on = true)`);
      const s0 = Date.now();
      try { await fn(); } catch (e) { R.skipped.push(`${k}: ${String(e && e.message || e).slice(0, 200)}`); }
      await L(`(window.__pr.on = false)`);
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${leg}-${name}.png`) }).catch(() => { }); }
      const info = await g(`(() => { const r = L3.renderer; return { textures: r.info.memory.textures, geometries: r.info.memory.geometries, programs: (r.info.programs || []).length, state: L3.state }; })()`).catch(() => ({}));
      info.warm = await L(`import("./js/core/warm.js").then(m => m.warmStats ? m.warmStats() : null).catch(() => null)`).catch(() => null);
      R.scenes[k] = Object.assign({ wallS: Math.round((Date.now() - s0) / 1000) }, info);
      console.log(`  ${k}: ${R.scenes[k].wallS} s · ${JSON.stringify(info)}`);
    };
    const setAtmos = (time, weather) => g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("${weather}", 1, true), ctx.atmos.debug.time("${time}"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    await L(`Promise.all([import("./js/core/ctx.js"), import("./js/core/driving.js")]).then(([m, d]) => {
      window.__drive = 0; window.__straight = 0;
      m.hook("controls", (ctl, dt) => { if (window.__drive > 0) Object.assign(ctl, d.autoDrive(dt, 5.25, window.__drive));
        else if (window.__straight > 0) { const v = m.ctx.car.speed; Object.assign(ctl, { steer: 0, throttle: v < window.__straight ? 0.6 : 0, brake: v > window.__straight + 3 ? 0.3 : 0, handbrake: false, analog: true }); } }, 1001);
      m.hook("damage", () => false, 9999);
    })`);
    const toPlaying = async () => { await g(`(window.__drive = 0, window.__straight = 0, ctx.foot.active && ctx.foot.end("car"), true)`); await frames(3); if (await g(`L3.state !== "playing"`)) { await g(`L3.setState("playing")`); await frames(3); } };
    // (an experiment: PERFROUTE_IN_<scene>="code" runs in the game inside a room, just before she leaves it)
    const inHook = async name => { const c = process.env["PERFROUTE_IN_" + name]; if (c) console.log(`  in ${name}: ` + JSON.stringify(await L(c))); };
    // (the walk up to a door: the game warms the room from ~22 m — features/foot — about 3 s before she steps in)
    const walkUp = async id => { await g(`(ctx.interiors[${JSON.stringify(id)}] && ctx.interiors[${JSON.stringify(id)}].warm && ctx.interiors[${JSON.stringify(id)}].warm(), true)`); await until(`!__lulu3d.ctx.interiors[${JSON.stringify(id)}] || __lulu3d.ctx.interiors[${JSON.stringify(id)}].ready()`, "warm " + id, 120000); await frames(90); };
    const leaveRoom = async () => { await inHook(R.cur); await g(`(window.__interiors && window.__interiors.room && window.__interiors.room.leave && window.__interiors.room.leave(), true)`); await until(`!window.__interiors || !window.__interiors.room`, "out of the room", 30000); await frames(20); };

    if (leg === "us") {
      // (a player looks at the title a moment: until her street stands built behind it — the home start's own warm-up — then 2 s)
      await scene("title", async () => { await frames(30);
        await until(`(() => { const T = __lulu3d.ctx.town; return !T || !T.standing || T.standing.some(b => b.ready); })()`, "home standing behind the title", 120000); await frames(60); });
      // ▶ PLAY → the home start (on foot in Midwood), walk down her street
      await scene("play", async () => {
        await L(`document.querySelector("#screenCard #play").click()`);
        await until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "home start", 180000);
        await setAtmos("noon", "clear");
        await stick(0, -1); await frames(90); await stick(0, 0);
      });
      await scene("house", async () => {
        const door = await g(`ctx.decor.debug.spotAt("door")`);
        await g(`(ctx.foot.pos.set(${door.x}, 0.05, ${door.z}), ctx.foot.obj.position.copy(ctx.foot.pos), true)`);
        await until(`__lulu3d.ctx.interiors.luluHome.ready()`, "house warmed", 60000);
        await frames(2); await tap(0);
        await until(`__lulu3d.state === "interior" && window.__interiors.room && window.__interiors.room.ready`, "inside her house", 30000);
        await stick(0.3, -1); await frames(60); await stick(0, 0);
        await leaveRoom();
      });
      await scene("highway", async () => {
        await toPlaying();
        await g(`(() => { const r = ctx.world.road, s = ctx.car.s + 400, p = r.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vF = 27; ctx.world.prebuild(s); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await g(`(window.__drive = 27, true)`);
        await frames(300);
      });
      for (const [id, st, along, mode] of [["midwood", "Avenue J", -200, "drive"], ["lakewood", "Main St", 60, "foot"]]) await scene(id, async () => {
        await toPlaying();
        if (await g(`ctx.town.active`)) { await g(`ctx.town.leave("reset")`); await frames(10); await toPlaying(); }
        await g(`(ctx.town.load("${id}"), true)`);
        await until(`__lulu3d.ctx.town.loaded("${id}")`, `${id} models`, 180000);
        await g(`ctx.town.enter({ town: "${id}", speed: 0 })`);
        await until(`__lulu3d.ctx.town.active && !__lulu3d.ctx.town.transitioning`, `into ${id}`, 60000);
        await toPlaying();
        await g(`ctx.town.debug.place("${st}", ${along}, 1.75, ${mode === "drive" ? 11 : 0}, 1)`);
        if (mode === "drive") { await g(`(window.__straight = 11, true)`); await frames(240); await g(`(window.__straight = 0, true)`); return; }
        await frames(4);
        await g(`ctx.foot.start("droveOff", { noIntro: true })`);
        await until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, `on foot in ${id}`, 60000);
        await stick(0, -1); await frames(240); await stick(0, 0);
      });
      await scene("bar", async () => {
        await walkUp("bar");
        await g(`ctx.interiors.bar.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
        await until(`window.__interiors && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`, "the bar", 90000);
        await stick(0.4, -1); await frames(60); await stick(0, 0);
        await leaveRoom();
      });
      await scene("arcade", async () => {
        await walkUp("arcade");
        await g(`ctx.arcade.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`);
        await until(`window.__interiors && window.__interiors.room && window.__interiors.room.ready`, "the arcade", 90000);
        await stick(0.2, -1); await frames(90); await stick(0, 0);
        await leaveRoom();
      });
      await scene("casino", async () => {
        await walkUp("casino");
        await g(`ctx.interiors.casino ? ctx.interiors.casino.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) }) : ctx.casino.enter()`);
        await until(`window.__interiors && window.__interiors.room && window.__interiors.room.ready`, "the casino", 90000);
        await stick(0.2, -1); await frames(90); await stick(0, 0);
        await leaveRoom();
      });
      await scene("nightrain", async () => {
        await toPlaying();
        if (await g(`ctx.town.active`)) { await g(`ctx.town.leave("reset")`); await frames(10); await toPlaying(); }
        await g(`(() => { const r = ctx.world.road, s = ctx.car.s + 900, p = r.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.car.vF = 27; ctx.world.prebuild(s); ctx.cam.snap && ctx.cam.snap(); return true; })()`);
        await setAtmos("night", "rain");
        await g(`(window.__drive = 27, true)`);
        await frames(300);
        await setAtmos("noon", "clear");
      });
      await scene("terminal", async () => {
        await toPlaying();
        await g(`ctx.foot.start("droveOff", { noIntro: true })`);
        await until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`, "on foot (terminal)", 60000);
        await walkUp("terminal");
        await g(`(ctx.airport.debug.enterTerminal(), true)`);
        await until(`window.__interiors && window.__interiors.room && window.__interiors.room.def.id === "terminal" && window.__interiors.room.ready`, "the terminal", 120000);
        await g(`(() => { const r = window.__interiors.room; r.lulu.obj.position.set(6, 0, 0.5); r.updateCamera(0, true); return true; })()`);
        await stick(0, -1); await frames(90); await stick(0, 0);
        await leaveRoom();
      });
    } else {
      await scene("title", async () => { await frames(60); });
      await scene("walk", async () => {
        await g(`L3.startRun({ mode: "cruise", quick: true })`);
        await until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "${leg}" && __lulu3d.state === "footRun"`, `${leg} start`, 180000);
        await setAtmos("noon", "clear");
        await stick(0, -1); await frames(240); await stick(0, 0);
      });
    }
    if (process.env.PERFROUTE_DIAG) { const D = await L(`window.__pr.diag`); (R.diag = R.diag || []).push(...D);
      for (const w of await L(`window.__warmLog || []`)) console.log(`  WARM f${w.f} ${w.scene} +${w.n}: ${w.what.join(", ")}`);
      for (const d of D) console.log(`  NEWPROG ${d.scene} f${d.f} ${d.pass} ${d.w || ""}${d.kind}${d.obj} · ${d.mat}`); }
    const { profile } = await cdp.send("Profiler.stop");
    // ── attribute: the profile's samples → each recorded frame ──
    const F = await L(`window.__pr.frames`);
    const nodes = new Map(profile.nodes.map(n => [n.id, n])), parent = new Map();
    for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
    let ts = profile.startTime, calAt = null;
    const samples = [];
    for (let i = 0; i < profile.samples.length; i++) { ts += profile.timeDeltas[i] || 0; samples.push([ts / 1000, profile.samples[i]]); }
    for (const [t, id] of samples) { for (let x = id; x != null; x = parent.get(x)) if (nodes.get(x).callFrame.functionName === "__pfCalib") { calAt = t; break; } if (calAt != null) break; }
    const off = calAt != null ? calAt - calib : null;
    const short = u => (u || "").replace(/^.*\/3d\//, "").replace(/\?.*$/, "");
    // the frame's "what": the innermost game function (not vendor three.js) under each sample, + the vendor leaf
    const label = id => { let leaf = nodes.get(id).callFrame, game = null;
      for (let x = id; x != null; x = parent.get(x)) { const cf = nodes.get(x).callFrame; if (cf.url && /\/3d\/js\//.test(cf.url) && !/vendor/.test(cf.url)) { game = `${short(cf.url)}:${cf.functionName || "(anon)"}:${cf.lineNumber + 1}`; break; } }
      const lf = leaf.url ? `${short(leaf.url)}:${leaf.functionName || "(anon)"}` : (leaf.functionName || "(native)");
      return [game || "(no game fn)", lf]; };
    let si = 0;
    for (const f of F) {
      const o = Object.fromEntries(FCOLS.map((c, i) => [c, f[i]]));
      o.gcMs = 0;
      if (off != null) {
        const a = o.t0 + off, b = a + o.ms, by = new Map(), leaf = new Map();
        while (si < samples.length && samples[si][0] < a) si++;
        let prev = a;
        for (let j = si; j < samples.length && samples[j][0] <= b; j++) {
          const dt = samples[j][0] - prev; prev = samples[j][0];
          const cf = nodes.get(samples[j][1]).callFrame;
          if (cf.functionName === "(garbage collector)") { o.gcMs += dt; continue; }
          const [gm, lf] = label(samples[j][1]); by.set(gm, (by.get(gm) || 0) + dt); leaf.set(lf, (leaf.get(lf) || 0) + dt);
        }
        if (o.ms > 33) { o.top = [...by].sort((x, y) => y[1] - x[1]).slice(0, 4).map(([k, v]) => `${v.toFixed(0)}ms ${k}`); o.leaf = [...leaf].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, v]) => `${v.toFixed(0)}ms ${k}`); }
        o.gcMs = +o.gcMs.toFixed(1);
      }
      allFrames.push(o);
    }
    await context.close();
  }
  await browser.close(); server.close();

  // ── per scene ──
  const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : 0; };
  for (const k of Object.keys(R.scenes)) {
    const fs_ = allFrames.filter(f => f.scene === k);
    if (!fs_.length) continue;
    const ms = fs_.map(f => f.ms), steady = fs_.slice(Math.floor(fs_.length / 3));
    Object.assign(R.scenes[k], { frames: fs_.length, jsMed: +pct(ms, 0.5).toFixed(1), jsP90: +pct(ms, 0.9).toFixed(1), jsMax: +Math.max(...ms).toFixed(0),
      long33: ms.filter(x => x > 33).length, long100: ms.filter(x => x > 100).length, longMs: +ms.filter(x => x > 33).reduce((a, x) => a + x - 33, 0).toFixed(0),
      steadyMed: +pct(steady.map(f => f.ms), 0.5).toFixed(1),
      allocKB: +(steady.reduce((a, f) => a + f.allocB, 0) / steady.length / 1024).toFixed(1),
      gcMs: +(steady.reduce((a, f) => a + f.gcMs, 0) / steady.length).toFixed(2),
      draws: Math.round(steady.reduce((a, f) => a + f.draws, 0) / steady.length),
      newPrograms: fs_.reduce((a, f) => a + f.newProg, 0), compileMs: Math.round(fs_.reduce((a, f) => a + f.compileMs, 0)),
      texUploads: fs_.reduce((a, f) => a + f.tex, 0), texMs: Math.round(fs_.reduce((a, f) => a + f.texMs, 0)),
      storeWrites: fs_.reduce((a, f) => a + f.store, 0), storeMs: +fs_.reduce((a, f) => a + f.storeMs, 0).toFixed(1),
      htmlWrites: +(steady.reduce((a, f) => a + f.html, 0) / steady.length).toFixed(2), htmlMs: +(steady.reduce((a, f) => a + f.htmlMs, 0) / steady.length).toFixed(2) });
  }
  R.long = allFrames.filter(f => f.ms > 33).sort((a, b) => b.ms - a.ms).slice(0, 80);
  const cols = ["frames", "jsMed", "steadyMed", "jsP90", "jsMax", "long33", "long100", "longMs", "allocKB", "gcMs", "draws", "newPrograms", "compileMs", "texUploads", "texMs", "storeWrites", "htmlWrites", "textures", "geometries"];
  console.log(`\n${"scene".padEnd(18)}${cols.map(c => c.padStart(11)).join("")}`);
  for (const [k, m] of Object.entries(R.scenes)) console.log(`${k.padEnd(18)}${cols.map(c => String(m[c] ?? "–").padStart(11)).join("")}`);
  console.log("\nLONGEST FRAMES:");
  for (const f of R.long.slice(0, 40)) {
    const what = [f.prog && `${f.prog} programs (${f.compileMs} ms waiting)`, f.tex && `${f.tex} tex ${f.texMB.toFixed(1)} MB ${f.texMs} ms`, f.buf > 20 && `${f.buf} buffers ${f.bufMB.toFixed(1)} MB ${f.bufMs} ms`,
      f.store && `${f.store} saves ${f.storeKB} KB ${f.storeMs} ms`, f.html && `${f.html} innerHTML ${f.htmlMs} ms`, f.gcMs > 2 && `GC ${f.gcMs} ms`].filter(Boolean).join(" · ");
    console.log(`  ${f.ms.toFixed(0).padStart(5)} ms  ${f.scene}  ${what}\n         ${(f.top || []).join(" | ")}\n         leaf: ${(f.leaf || []).join(" | ")}`);
  }
  if (R.skipped.length) console.log("\nSKIPPED: " + R.skipped.join("\n  "));
  if (R.errors.length) console.log("\nPAGE ERRORS: " + R.errors.slice(0, 8).join("\n  "));
  R.frames = allFrames.map(f => [f.scene, f.ms, f.allocB, f.gcMs, f.draws]);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(R));
  console.log(`\n(wrote ${path.relative(process.cwd(), OUT)})`);
})().catch(e => { console.error(e); process.exit(1); });
