// 🎬 THE FILM RIG (scripts/trailer): boots the real game in headless Chromium on the exact-frame clock (3d/js/core/testclock.js), puts OUR
// camera into it, and photographs one full picture per 1/30 s step — never a live recording. The game's own sounds are kept too: its
// audio graph runs into an OfflineAudioContext on the same clock, so a shot comes back as pictures + a WAV of what the game really played.
// Nothing in the game depends on this folder. See scripts/trailer/README.md.
const http = require("http"), fs = require("fs"), path = require("path");
const { installVirtualClock } = require("../lib/vclock.js");
const ROOT = path.resolve(__dirname, "..", "..");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json", ".woff2": "font/woff2" };
const PRE = 6;              // (s of the sound's clock kept for the setup: whatever it plays has died away before the first frame)

function serve() {
  const server = http.createServer((req, res) => {
    let url = decodeURIComponent(req.url.split("?")[0]); if (url.endsWith("/")) url += "index.html";
    const file = path.join(ROOT, url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" }); fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r(server)));
}

/** In the page: the same dice every time (a shot can be filmed again), and an ear on the shot's own clock. */
function installEar({ sr, len, seed }) {
  let a = seed | 0; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.__seed = n => { a = n | 0; };
  const ac = new OfflineAudioContext(2, Math.ceil(sr * len), sr); let t = 0.02;
  Object.defineProperty(ac, "state", { get: () => "running" }); Object.defineProperty(ac, "currentTime", { get: () => t });
  ac.resume = async () => { }; ac.suspend = async () => { }; window.__lulu3dAC = ac; window.__earAt = x => { t = x; };
  const P = AudioScheduledSourceNode.prototype, s0 = P.start, B = AudioBufferSourceNode.prototype, b0 = B.start, e0 = P.stop;
  P.start = function (...x) { return s0.apply(this, x.length ? x : [t]); };
  B.start = function (...x) { return b0.apply(this, x.length ? x : [t]); };
  P.stop = function (...x) { return e0.apply(this, x.length ? x : [t]); };
}

/** In the page: our camera, the CSS animations on game time, the events of a shot. */
function installDirector() {
  const T = window.__T = { cam: null, t: 0, on: false, at: [], upd: [], fov: 0 };
  T.ready = (async () => {
    const [C, K, THREE] = await Promise.all([import("./js/core/camera.js"), import("./js/core/ctx.js"), import("three")]);
    T.THREE = THREE; T.ctx = K.ctx;
    const put = cam => {
      if (!T.cam) return; const c = T.cam(T.t); if (!c) return;
      cam.up.set(0, 1, 0); cam.position.set(...c.p); cam.lookAt(...c.l); if (c.r) cam.rotateZ(c.r);
      const f = c.f || 45; if (cam.fov !== f || (cam.view && cam.view.enabled)) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); cam.fov = f; cam.updateProjectionMatrix(); }
      if (c.near && cam.near !== c.near) { cam.near = c.near; cam.updateProjectionMatrix(); }
      cam.updateMatrixWorld();
    };
    const u0 = C.cam.update; C.cam.update = function (dt) { const r = u0.call(this, dt); put(K.ctx.camera); return r; };
    K.hook("prerender", (dt, cam) => put(cam), 1000); K.hook("prerender", (dt, cam) => put(cam), -1000);
    K.hook("prerenderView", (dt, cam) => put(cam), 1000); K.hook("prerenderView", (dt, cam) => put(cam), -1000);
    K.hook("tick", dt => { if (!T.on) return; T.t += dt; for (const e of T.at) if (!e.done && T.t >= e.t - 1e-6) { e.done = true; try { e.fn(); } catch (x) { console.error("[film] event", x); } } for (const f of T.upd) { try { f(T.t, dt); } catch (x) { console.error("[film] update", x); } } }, 1000);
    return true;
  })();
  /** Keys → a camera: [{ t, p, l, f, r, e }]. Catmull-Rom through the points; e: "in" | "out" | "io" | "lin" eases that leg. at(): where the numbers are measured from. */
  T.path = (keys, at, lookAt) => {      // (lookAt(): the look points are measured from THERE: a camera that stands still and turns after her car)
    const E = { lin: k => k, in: k => k * k, out: k => 1 - (1 - k) * (1 - k), io: k => k * k * (3 - 2 * k), whip: k => k < 0.5 ? 8 * k ** 4 : 1 - 8 * (1 - k) ** 4 };
    const cr = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k ** 3);
    const g = (n, k) => { const x = keys[Math.max(0, Math.min(keys.length - 1, n))][k]; return x; };
    return t => {
      let i = 0; while (i < keys.length - 2 && t >= keys[i + 1].t) i++;
      const A = keys[i], B = keys[i + 1] || A, k0 = B.t > A.t ? Math.max(0, Math.min(1, (t - A.t) / (B.t - A.t))) : 0, k = (E[B.e || (keys.length > 2 ? "lin" : "io")])(k0);
      const v = n => [0, 1, 2].map(j => keys.length > 2 ? cr(g(i - 1, n)[j], A[n][j], B[n][j], g(i + 2, n)[j], k) : A[n][j] + (B[n][j] - A[n][j]) * k), m = (n, d) => { const a = A[n] == null ? d : A[n], b = B[n] == null ? a : B[n]; return a + (b - a) * k; };
      const fr = o => { const s = Math.sin(o.h || 0), c = Math.cos(o.h || 0); return q => [o.x + q[0] * c + q[2] * s, (o.y || 0) + q[1], o.z - q[0] * s + q[2] * c]; }, w = fr(at ? at() : { x: 0, y: 0, z: 0, h: 0 }), wl = lookAt ? fr(lookAt()) : w;
      return { p: w(v("p")), l: wl(v("l")), f: m("f", 45), r: m("r", 0) };
    };
  };
  /** One film frame: n game steps, then hold the game there, draw the full picture. */
  const raf = window.requestAnimationFrame.bind(window);
  T.step = n => new Promise(ok => { const L = window.__lulu3d; L.clearGate(); L.setGate({ frames: n }); const w = () => { if (L.gateHit()) ok(true); else raf(w); }; raf(w); });
  T.css = ms => { for (const a of document.getAnimations()) { try { a.pause(); a.currentTime = (+a.currentTime || 0) + ms; const e = a.effect && a.effect.getComputedTiming(); if (e && a.currentTime >= e.endTime && Number.isFinite(e.endTime)) a.finish(); } catch (e) { /* gone */ } } };
  T.frame = async (steps, ms, draw = true) => { await T.step(steps); T.css(ms); if (draw) window.__lulu3d.realFrame(); return T.t; };
}

const HIDE = `#qaTab,#cpHow,#touch,#padHint,#minimap,.touch,#pauseBtn,#phoneBtn,#skipPill,#skipBtn,.skip-pill,#yaHow,.law-banner,.heist-cap{display:none!important}`;
const NOHUD = `#hud,.hud,#toasts,.toast,#objective,.chip,#notify,#banner,.banner{display:none!important}` + HIDE;

// (every feature by its name: some look for their own in ?enable, "all" is not enough for them)
const ALL = ["all", ...fs.readdirSync(path.join(ROOT, "3d/js/features")).filter(f => !/\./.test(f))].filter(f => !["multiplayer", "native", "coach", "whatsnew", "casino", "lottery"].includes(f)).join(",");
async function open({ query = "", enable = "all", bloom = true, w = 1920, h = 1080, scale = 1, quality = "high", save2 = {}, f = {}, date = "2026-11-16", clock = "15:00", len = 20, seed = 7, off = "" } = {}) {
  const { chromium } = require("playwright"), server = await serve(), base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }), page = await context.newPage(), errors = [];
  page.on("pageerror", e => errors.push(String(e && e.stack || e).slice(0, 400)));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|Failed to load resource|net::/.test(m.text())) errors.push(m.text().slice(0, 400)); });
  await page.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort());
  await page.addInitScript(installVirtualClock, { every: 100000, scale: 1, idleMs: 1e9 });
  await page.addInitScript(installEar, { sr: 48000, len: PRE + len + 2, seed });
  await page.addInitScript(({ s2, s3 }) => { if (!sessionStorage.getItem("__s")) { localStorage.setItem("luluSaveV2", JSON.stringify(s2)); localStorage.setItem("lulu3dSave", JSON.stringify(s3)); } sessionStorage.setItem("__s", "1"); },
    { s2: Object.assign({ totalCoins: 900000, ownedSkins: ["pink"], selectedSkin: "pink" }, save2),
      s3: { best: 1000, music: false, sound: true, settings: { quality, vibration: false, invertLook: false, steerSens: 1, calm: true, tv: "off", hud: 1, hudMode: "full", chatter: "quiet" }, f: Object.assign({ meta: { tutorialDone: true } }, f) } });
  await page.addInitScript(() => {      // (a hand on the stick for the shots that are really driven)
    const pad = { id: "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })), vibrationActuator: null };
    window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null]; window.__btn = (i, v) => { pad.buttons[i].value = v; pad.buttons[i].pressed = v > 0.5; };
  });
  await page.goto(`${base}/3d/?test&shabbosDate=${date}T${clock}&seasonDate=${date}T12:00&randomCalls=0&enable=${enable.replace(/^all\b/, ALL)}${bloom ? ",bloom" : ""}${query}`);
  const L = code => page.evaluate(code), g = code => L(`(() => { const L3 = __lulu3d, ctx = L3.ctx, T = window.__T; return ${code}; })()`);
  const s = { page, L, g, errors, w, h, tall: h > w,
    /** n game steps (nothing drawn). */
    frames: n => L(`__T.step(${n})`),
    async until(code, label, maxS = 240) {
      const t0 = Date.now();
      for (; ;) {
        if (await L(`(() => { try { const ctx = window.__lulu3d && __lulu3d.ctx; return !!(${code}); } catch (e) { return false; } })()`).catch(() => false)) return true;
        if (Date.now() - t0 > maxS * 1000) throw new Error("timed out: " + label + " · " + await g(`ctx.state + " " + ctx.frames`).catch(() => "?"));
        if (await L(`!!(window.__lulu3d && __lulu3d.state && window.__T && __T.ctx)`).catch(() => false)) await s.frames(3); else await page.waitForTimeout(100);
        await page.waitForTimeout(5);
      }
    },
    css: c => page.addStyleTag({ content: c }),
    async close() { await browser.close(); server.close(); } };
  const boot = Date.now(); while (!await L(`!!(window.__lulu3d && __lulu3d.state === "title")`).catch(() => false)) { if (Date.now() - boot > 200000) throw new Error("no title"); await page.waitForTimeout(150); }
  await page.evaluate(installDirector); await L(`__T.ready`); await L(`import("./js/audio.js").then(A => { A.unlockAudio(); return 1; })`);
  await s.css(NOHUD); await s.frames(4);
  // (only the lines a shot asks for: window.__talk = (who, own) => true lets one through)
  await s.g(`(ctx.foot && ctx.foot.hushSay && ctx.foot.hushSay((a, own) => !(window.__talk && window.__talk(a, own))), true)`);
  return s;
}

/** Film: dur seconds → dir/00000.jpg … + dir/sound.wav. every > 1 = a sparse blocking pass (one picture every n frames). */
async function film(s, { dur, dir, every = 1, from = 0, sound = true }) {
  fs.mkdirSync(dir, { recursive: true });
  await s.L(`(__T.t = -1/30, __T.on = true, __seed(11), 1)`);
  const n = Math.round(dur * 30), t0 = Date.now(); let k = 0, step = code => s.L(code);
  if (s.rec) {      // (a test drives: it asks for its next frame, we take the picture, it reads the game, and so on)
    let ask = null, got = null; s.stepTest = () => new Promise(done => { ask = done; if (got) { const g = got; got = null; g(); } });
    step = async code => { if (!ask) await new Promise(r => { got = r; if (s.go) { const g = s.go; s.go = null; g(); } }); const done = ask; ask = null; const r = await s.L(code); s.after = done; return r; };
  }
  await s.page.screenshot({ type: "jpeg", quality: 30 });      // (the first one after a resize is slow)
  for (let i = 0; i < n; i++) {
    const draw = i >= from && i % every === 0;
    await step(`(__earAt(${PRE} + ${i} / 30), __T.frame(1, 1000 / 30, ${draw}))`);
    if (draw) { await s.page.screenshot({ type: "jpeg", quality: 96, path: path.join(dir, String(k++).padStart(5, "0") + ".jpg") }); await s.L(`__lulu3d.afterShot && __lulu3d.afterShot()`); }
    if (s.after) { const d = s.after; s.after = null; d(); }
    if (i === 30 || i === 1) console.log(`    ${path.basename(dir)}: frame ${i}/${n}, ${((Date.now() - t0) / 1000 / (i + 1)).toFixed(2)} s each`);
  }
  if (sound) try {
    const b64 = await s.L(`(async () => { const b = await __lulu3dAC.startRendering(), o = Math.round(${PRE} * b.sampleRate), n = Math.min(b.length - o, Math.round(${dur + 1.5} * b.sampleRate)), L = b.getChannelData(0), R = b.getChannelData(1), d = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) { d[2 * i] = Math.max(-1, Math.min(1, L[o + i])) * 32767; d[2 * i + 1] = Math.max(-1, Math.min(1, R[o + i])) * 32767; }
      const u = new Uint8Array(d.buffer); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); })()`);
    const pcm = Buffer.from(b64, "base64"), h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
    fs.writeFileSync(path.join(dir, "sound.wav"), Buffer.concat([h, pcm]));
  } catch (e) { console.log("    no sound:", String(e.message).slice(0, 200)); }
  return k;
}
module.exports = { open, film, ROOT, NOHUD, HIDE, PRE };
