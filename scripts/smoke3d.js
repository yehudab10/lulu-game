// Headless smoke tests for the 3D version (3d/index.html).
//
//   node scripts/smoke3d.js                           # every test file in scripts/tests3d/
//   SMOKE3D_ONLY=law,garage node scripts/smoke3d.js   # just those (comma list / regex on the file name)
//   node scripts/smoke3d.js --shots                   # also save screenshots to smoke-shots/3d-*.png
//
// Each scripts/tests3d/<name>.js exports { name, async run(t) } and gets a FRESH
// page (headless Chromium, software WebGL via SwiftShader) with a fake,
// scriptable controller plugged in. The game runs at a fixed 1/30 s per frame
// in ?test mode, so wait in FRAMES (t.frames(n)) or on a condition (t.until), never in milliseconds —
// under the fast test clock (below) a real-time sleep is worth a different number of frames.
//
//   SMOKE3D_QUERY="&newlulu=1"   added to every page's address (a file run with a switch on)
//   SMOKE3D_STOP_MIN=<n>    no new file after n minutes: says what it didn't play, and what was red so far (CI)
//   SMOKE3D_VIEW=390x844    every page at this size; with --shots it also prints what is cut off / on top of each other (lib/layoutaudit.js)
//   SMOKE3D_HOUR=21.5       the sky held at this hour whatever the file sets (to LOOK at a visit by night; what is shut then stays shut: a red check is no news)
//   SMOKE3D_STRIP=<dir>     a small picture every half second of play + who jumps, spins or repeats a line (lib/playstrip.js; sheets: lib/playstrip.py)
//   SMOKE3D_FAST=0          every file on the old clock (default: the fast test clock, except `fast: false` files)
//   SMOKE3D_PROF=1          a PROF line per file: wall, boot, game frames, draws, ms per game frame
//   SMOKE3D_TIMES=<file>    each file's seconds + pass, as JSON (CI → scripts/durations.js)
//
// Several agents testing on one machine? Use the test slots (up to 3 runs at once, one core each):
//   scripts/testslot.sh node scripts/smoke3d.js
// (the old way, one run at a time: flock /tmp/lulu3d-browser.lock node scripts/smoke3d.js)
const http = require("http");
const fs = require("fs");
const path = require("path");

let chromium;
try { ({ chromium } = require("playwright")); }
catch (e) {
  console.error("smoke3d: the `playwright` package isn't installed.\n" +
    "  npm install --no-save playwright && npx playwright install chromium");
  process.exit(2);
}

const ROOT = path.resolve(__dirname, "..");
const { installVirtualClock } = require("./lib/vclock.js");
const FW = require("./lib/fastwait.js");
const { evalRetry } = require("./lib/evalretry.js");
const TESTS = path.join(__dirname, "tests3d");
const SHOTS = process.argv.includes("--shots");
// SMOKE3D_TOURS=0 (the night run): --shots saves each file's own t.shot() pictures as always, but the files don't see the flag — a
// hundred of them answer it with a PICTURE TOUR for whoever is building the thing (both phone shapes, the slow clock: 22 files took 9,800 s
// instead of 2,000 and careersmayor went red on a picture). No check lives in a tour; the night run plays what everybody plays at home.
if (process.env.SMOKE3D_TOURS === "0") process.argv = process.argv.filter(a => a !== "--shots");
// SMOKE3D_VIEW=390x844   every page at this size (to LOOK at a file's --shots on a phone; a check that measures its own size may differ)
const VIEW = (m => m && { width: +m[1], height: +m[2] })(/^(\d+)x(\d+)$/.exec(process.env.SMOKE3D_VIEW || ""));
const NAN = require("./lib/nantrap.js");
const PROF = !!process.env.SMOKE3D_PROF;
// THE FAST TEST CLOCK (3d/js/core/testclock.js): the picture is drawn every 6th frame on a small canvas, the game runs
// a step every browser frame while a test waits (and the old pace between its commands), t.frames / t.until hold
// the game exactly where they stop, and the page's timers follow game time (scripts/lib/vclock.js). Same game time,
// same checks — far fewer draws.
//   ON BY DEFAULT for every file, except a file that says `fast: false` (it measures draws / pictures per frame, or
//   it's `core`, the real-time canary).  SMOKE3D_FAST=0 → every file on the old clock (one draw per 1/30 s step);
//   SMOKE3D_FAST=1 → the same as the default;  SMOKE3D_FAST=force → also the files that say `fast: false` (to try one).
//   `fast: "real"` — for two friends on the relay: the same thinned-out drawing, but game time runs at REAL time (30 steps a
//   second) and the page keeps its own clocks: what lives on the wall clock (messages, the party clock, presence) and what lives on
//   game time stay together, as they are for players.
const FAST_ENV = process.env.SMOKE3D_FAST;
const FAST_CFG = { every: +process.env.SMOKE3D_FAST_EVERY || 6, scale: +process.env.SMOKE3D_FAST_SCALE || 0.25, anim: +process.env.SMOKE3D_FAST_ANIM || 8 };
const fastFor = mod => FAST_ENV === "0" || (mod.fast === false && FAST_ENV !== "force") ? false : mod.fast === "real" ? "real" : true;
const ONLY = process.env.SMOKE3D_ONLY ? new RegExp("^(" + process.env.SMOKE3D_ONLY.split(",").join("|") + ")$") : null;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json" };

function serve() {
  const server = http.createServer((req, res) => {
    let url = decodeURIComponent(req.url.split("?")[0]);
    if (url.endsWith("/")) url += "index.html";
    const file = path.join(ROOT, url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r(server)));
}

const results = [];

/** The pretended microphone is a beep, the same one at the same moment in every page: what cleans up a real voice took it for an echo of the friend's beep, or for noise, and turned it
 *  down, now a little, now to nothing (0.34 … 0.0005: voicemove, voiceblock "they hear each other"). So a test's microphone is sent as it is; the game asks for the cleaning as before. */
function plainMic() {
  const md = navigator.mediaDevices, g = md && md.getUserMedia && md.getUserMedia.bind(md); if (!g) return;
  md.getUserMedia = c => g(c && c.audio ? { ...c, audio: { ...(c.audio === true ? {} : c.audio), echoCancellation: false, noiseSuppression: false, autoGainControl: false } } : c);
}
/** Every page a test file opens (its own + any friend's page via browser.newPage) gets the fast clock when it's on,
 *  and its screenshots draw one full-size frame first. */
function fastPage(page, on) {
  if (NAN.on) NAN.track(page);      // (SMOKE3D_NANTRAP=1: who writes a number that isn't one)
  page.addInitScript(plainMic);
  if (!on) return page;
  const real = on === "real";
  if (real) page.addInitScript(cfg => { window.__luluFast = cfg; }, { ...FAST_CFG, real: true });
  else page.addInitScript(installVirtualClock, FAST_CFG);     // (sets window.__luluFast + the page's game-time clock)
  FW.track(page);
  // CSS transitions / animations run on WALL time: a toast or the phone sliding in took a few game frames on the old
  // clock (~150–280 ms a frame) but ~7× more frames now — a test measured it mid-slide. Play the page's animation
  // timeline faster to match (they still play, and still fire their end events)
  if (!real) page.context().newCDPSession(page).then(async cdp => {
    await cdp.send("Animation.enable");
    await cdp.send("Animation.setPlaybackRate", { playbackRate: FAST_CFG.anim });
    page.on("framenavigated", f => { if (f === page.mainFrame()) cdp.send("Animation.setPlaybackRate", { playbackRate: FAST_CFG.anim }).catch(() => { }); });
  }).catch(() => { });
  // a test that boots / navigates AGAIN cancels the first page's lazy model downloads ("[foot] shop models: Failed to
  // fetch"): the old clock's slow frames always let them finish first — so let what's in flight finish (≤ 20 s)
  let inflight = 0;
  const counts = r => !/^(websocket|eventsource)$/.test(r.resourceType());
  page.on("request", r => { if (counts(r)) inflight++; });
  page.on("requestfinished", r => { if (counts(r)) inflight = Math.max(0, inflight - 1); });
  page.on("requestfailed", r => { if (counts(r)) inflight = Math.max(0, inflight - 1); });
  const settle = async () => {
    if (/\/3d\//.test(page.url())) for (const cap = Date.now() + 20000; inflight > 0 && Date.now() < cap;) await new Promise(r => setTimeout(r, 50));
    inflight = 0;
  };
  const goto0 = page.goto.bind(page), reload0 = page.reload.bind(page);
  page.goto = async (...a) => { await settle(); return goto0(...a); };
  // (a reload cancels the same in-flight downloads — sweeplogic's old-save reload: "[cameos] model load TypeError: Failed to fetch")
  page.reload = async (...a) => { await settle(); return reload0(...a); };
  const shot = page.screenshot.bind(page);
  page.screenshot = async (...a) => {
    await page.evaluate(() => window.__lulu3d && window.__lulu3d.realFrame && window.__lulu3d.realFrame()).catch(() => { });
    try { return await shot(...a); } finally { await page.evaluate(() => window.__lulu3d && window.__lulu3d.afterShot && window.__lulu3d.afterShot()).catch(() => { }); }
  };
  return page;
}

async function runFile(browser, base, file, run = {}) {
  const mod = require(path.join(TESTS, file));
  const name = mod.name || file.replace(/\.js$/, "");
  const FAST = fastFor(mod);
  const page = fastPage(await browser.newPage({ viewport: VIEW || mod.viewport || { width: 960, height: 540 }, userAgent: mod.userAgent || undefined, hasTouch: !!mod.hasTouch, deviceScaleFactor: mod.deviceScaleFactor || undefined }), FAST);
  if (VIEW) { const snap = page.screenshot.bind(page); page.screenshot = async (o, ...a) => { const r = await snap(o, ...a);
    for (const w of await page.evaluate(require("./lib/layoutaudit.js")).catch(() => [])) console.log(`    👀 ${path.basename((o && o.path) || "?", ".png")}: ${w}`); return r; }; }
  if (process.env.SMOKE3D_HOUR) await page.addInitScript(h => setInterval(() => { try { const c = window.__lulu3d && window.__lulu3d.ctx; if (c && c.atmos && c.atmos.debug && c.daytime) { c.atmos.debug.freeze(true); c.atmos.debug.time(c.daytime.clockFor(h)); } } catch (e) { /* not up yet */ } }, 400), +process.env.SMOKE3D_HOUR);
  if (process.env.SMOKE3D_STRIP) await require("./lib/playstrip.js")(page, path.resolve(process.env.SMOKE3D_STRIP), name);      // 🎞️ the visit as a strip of small pictures
  const newPage0 = browser.newPage;
  browser.newPage = async (...a) => fastPage(await newPage0.apply(browser, a), FAST);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e && e.stack || e)));
  page.on("console", m => {
    const txt = m.text();
    if (m.type() === "error" && !/fonts\.g|ERR_|Failed to load resource|net::/.test(txt)) errors.push(txt);
  });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  if (PROF) await page.addInitScript(() => {
    // SMOKE3D_PROF: where a test's wall time goes — each rAF callback's JS time, the renderer.render share of it
    // (wrapped once ctx.renderer exists), and the gap between callbacks (the browser presenting / the GPU process)
    const P = window.__prof = { n: 0, cb: 0, render: 0, gap: 0, last: 0, rn: 0 };
    const pnow = () => (window.__luluRealNow || performance.now.bind(performance))();
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = fn => raf(ts => {
      const a = pnow();
      if (P.last) P.gap += a - P.last;
      const L3 = window.__lulu3d, r = L3 && L3.ctx && L3.ctx.renderer;
      if (r && !r.__profWrapped) { const orig = r.render; r.render = function (...x) { const b = pnow(); try { return orig.apply(this, x); } finally { P.render += pnow() - b; P.rn++; } }; r.__profWrapped = true; }
      try { fn(ts); } finally { const e = pnow(); P.cb += e - a; P.n++; P.last = e; }
    });
  });
  await page.addInitScript(({ padId, save2d, save3d }) => {
    if (save2d && !sessionStorage.getItem("__seeded")) localStorage.setItem("luluSaveV2", JSON.stringify(save2d));
    if (save3d && !sessionStorage.getItem("__seeded")) localStorage.setItem("lulu3dSave", JSON.stringify(save3d));
    sessionStorage.setItem("__seeded", "1");
    const pad = {
      id: padId, index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })),
      vibrationActuator: {
        effects: ["dual-rumble", "trigger-rumble"],
        playEffect(type, p) { (window.__rumbles = window.__rumbles || []).push({ type, s: p.strongMagnitude }); return Promise.resolve("complete"); },
        reset() { return Promise.resolve("complete"); },
      },
    };
    window.__pad = pad;
    navigator.getGamepads = () => [pad, null, null, null];
    window.__btn = (i, v) => { pad.buttons[i].value = v; pad.buttons[i].pressed = v > 0.5; };
  }, { padId: mod.padId || "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", save2d: mod.save2d || null, save3d: mod.save3d || null });

  const fails = [];
  let bootS = 0;
  const L = evalRetry(page);   // (one retry on the CI-only "Execution context was destroyed": scripts/lib/evalretry.js)
  /** Fast clock (scripts/lib/fastwait.js): a gate in the game — true (hit) · false (gave up) · null (poll instead). */
  const gate = (spec, maxFrames, wallCap) => FW.gateWait(page, spec, maxFrames, wallCap);
  const t = {
    page, L, errors,
    check(label, ok, detail = "") {
      if (run.gone) return ok;      // (cut off: what it still says is about a browser that was closed under it)
      console.log(`  ${ok ? "✓" : "✗"} ${label}${detail ? "  (" + detail + ")" : ""}`);
      if (!ok) fails.push(label);
      return ok;
    },
    async frames(n) {
      if (FAST && (n | 0) <= 0) return;
      if (FAST && await gate(`{ frames: ${n | 0} }`)) return;
      const f0 = await L(`__lulu3d.frames`);
      await page.waitForFunction(f => window.__lulu3d.frames >= f, f0 + n, { polling: 16, timeout: 30 * 60000 });
    },
    /** Wait for an expression to become truthy. `timeout` is GAME time in ms (test mode runs
     *  30 frames per game second), so a busy CPU can't fail a correct test; a wall-clock cap
     *  (30 min, or 3× timeout before the game has booted) still catches real hangs. */
    async until(code, label, timeout = 90000) {
      const frames = () => L(`window.__lulu3d ? __lulu3d.frames : -1`).catch(() => -1);
      const f0 = await frames();
      const maxFrames = Math.ceil(timeout / 1000 * 30);
      const wallCap = Date.now() + (f0 < 0 ? timeout * 3 : Math.max(timeout * 3, 30 * 60000));
      // (fast clock: the game itself checks the condition after every step and holds at the first true one)
      if (FAST && f0 >= 0) { const r = await gate(`{ code: ${JSON.stringify(code)}, scope: false }`, maxFrames, wallCap); if (r === true) return true; }
      for (;;) {
        const ok = await L(`(() => { try { return !!(${code}); } catch (e) { return false; } })()`).catch(() => false);
        if (ok) return true;
        const f = await frames();
        if ((f0 >= 0 && f >= 0 && f - f0 > maxFrames) || Date.now() > wallCap) break;
        await page.waitForTimeout(100);
      }
      const st = await L(`window.__lulu3d ? __lulu3d.state + " @ frame " + __lulu3d.frames : "not booted"`).catch(() => "?");
      t.check(label, false, "timed out in state " + st);
      return false;
    },
    /** Hold a pad button for 2 frames, release, wait 2 frames.
     *  0 A/✕ 1 B/○ 2 X/□ 3 Y/△ 4 LB/L1 5 RB/R1 6 LT/L2 7 RT/R2 8 View/Share 9 Start/Options 10 L3 11 R3 12-15 D-pad ↑↓←→ 17 touchpad */
    async tap(i) { await L(`__btn(${i}, 1)`); await t.frames(2); await L(`__btn(${i}, 0)`); await t.frames(2); },
    async hold(i, v = 1) { await L(`__btn(${i}, ${v})`); },
    async stick(x, y = 0) { await L(`(__pad.axes[0] = ${x}, __pad.axes[1] = ${y})`); },
    async key(k) { await page.keyboard.press(k); await t.frames(2); },
    /** Evaluate an expression inside the game: t.game("ctx.G.hearts"). `ctx` and `L3` (= window.__lulu3d) are in scope. */
    game: code => L(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx; return (${code}); })()`),
    /** Click the first button on the open screen whose text matches. A title item tucked into
     *  a sub-menu (🚗 Garage, 📒 Scrapbook, ⚙️ More…) is revealed first; the group tiles
     *  themselves only match when nothing else does. */
    async click(re) {
      const find = groups => `[...document.querySelectorAll("#screenCard button, #dialog button, #screenCard .nav")].find(b => ${groups ? "true" : "!b.dataset.groupTile"} && ${re}.test(b.textContent))`;
      const tryClick = groups => L(`(() => { const b = ${find(groups)}; if (b) b.click(); return !!b; })()`);
      let ok = await tryClick(false);
      if (!ok && await L(`!!(window.__lulu3d && __lulu3d.revealMenuItem && __lulu3d.revealMenuItem("title", ${re}))`)) ok = await tryClick(false);
      if (!ok) ok = await tryClick(true);
      await t.frames(2);
      return ok;
    },
    /** Every title item (any group), as plain text — for "the title lists X" checks. */
    titleItems: () => L(`window.__lulu3d && __lulu3d.titleLabels ? __lulu3d.titleLabels().map(i => i.label) : []`),
    async shot(label) {
      if (!SHOTS) return;
      fs.mkdirSync(path.join(ROOT, "smoke-shots"), { recursive: true });
      await page.screenshot({ path: path.join(ROOT, "smoke-shots", `3d-${name}-${label}${VIEW ? "-" + VIEW.width : ""}.png`) });
    },
    async boot(query = mod.query || "") {
      // The game follows the REAL calendar (Erev Shabbos asks for the rush at the door, holidays dress the town), so a test
      // run on a Friday afternoon / during Chanukah saw a different game. Pin an ordinary Monday unless the test says otherwise
      // (a test that wants a Friday sets ctx.shabbos.debug.date(...) / its own ?shabbosDate= / ?season=).
      if (!/[?&]shabbosDate=/.test(query)) query += "&shabbosDate=2026-11-16T15:00";
      if (process.env.SMOKE3D_HOUR) query = query.replace(/([?&]enable=)(?!all)([^&]*)/, (a, k, v) => (v.split(",").includes("atmos") ? a : `${k}atmos,${v}`));      // (no sky, no night)
      if (!/[?&]ilDay=/.test(query)) query += "&ilDay=1";          // (Israel's weekday too: a run on a Friday found every van resting for Shabbos)
      if (!/[?&]season(Date)?=/.test(query)) query += "&seasonDate=2026-11-16T12:00";
      // Random incoming calls are PAUSED in the game (ctx.phone.randomCalls, off by default); the tests that wait for one
      // run with them on — a test that checks the paused behaviour (nocalls, calls) says &randomCalls=0 itself.
      if (!/[?&]randomCalls=/.test(query)) query += "&randomCalls=1";
      const b0 = Date.now();
      await page.goto(`${base}/3d/?test${query}${process.env.SMOKE3D_QUERY || ""}`);
      const ok = await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "boots to the title screen", 120000);
      bootS += (Date.now() - b0) / 1000;
      return ok;
    },
  };
  console.log(`▶ ${name}${FAST === "real" ? "  (real-time clock, few draws)" : FAST ? "  (fast clock)" : ""}`);
  const t0 = Date.now();
  try {
    if (await t.boot()) await mod.run(t);
  } catch (e) {
    t.check("test threw", false, String(e && e.message || e).slice(0, 300));
  }
  if (NAN.on) await NAN.report();
  t.check("no page errors", errors.length === 0, errors.slice(0, 3).map(s => s.slice(0, 400)).join(" | "));
  console.log(`  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (PROF) {
    const P = await page.evaluate(() => window.__prof).catch(() => null);
    if (P) {
      const wall = (Date.now() - t0) / 1000, s = ms => (ms / 1000).toFixed(1);
      const gf = await page.evaluate(() => window.__lulu3d ? window.__lulu3d.frames : 0).catch(() => 0);
      const line = { name, wall: +wall.toFixed(1), boot: +bootS.toFixed(1), gameFrames: gf, msPerGameFrame: +(gf ? (wall - bootS) * 1000 / gf : 0).toFixed(1), rafs: P.n, renders: P.rn, cbS: +s(P.cb), renderS: +s(P.render), gapS: +s(P.gap),
        msPerFrame: +(P.n ? (P.cb + P.gap) / P.n : 0).toFixed(1), jsPerFrame: +(P.n ? P.cb / P.n : 0).toFixed(1), renderPerFrame: +(P.rn ? P.render / P.rn : 0).toFixed(1) };
      console.log("  PROF " + JSON.stringify(line));
    }
  }
  if (run.gone) return;      // (cut off by the limit below: it has been reported already)
  results.push({ name, fails, s: Math.round((Date.now() - t0) / 1000), fast: !!FAST });
  browser.newPage = newPage0;
  await page.close();
}

(async () => {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  // (--allow-natives-syntax: a test may ask the engine to compile a function for good before it measures it: poseperf)
  const launch = () => chromium.launch({ args: ["--js-flags=" + ["--allow-natives-syntax", process.env.SMOKE3D_JSFLAGS].filter(Boolean).join(" "), "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required",
    // (features/voice: a microphone that beeps once a second, and nobody to ask; the pages' own addresses as they are, there is no multicast on a test machine)
    "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--disable-features=WebRtcHideLocalIpsWithMdns"] });
  let browser = await launch();
  const files = fs.readdirSync(TESTS).filter(f => f.endsWith(".js"))
    .sort((a, b) => (a !== "core.js") - (b !== "core.js") || a.localeCompare(b))
    .filter(f => (ONLY ? ONLY.test(f.replace(/\.js$/, "")) : !/\bbyname: true\b/.test(fs.readFileSync(path.join(TESTS, f), "utf8"))));          // (byname: only when it's asked for: suiteplan.js)
  // (SMOKE3D_TIMES=<file>: each file's wall time + clock + pass, for scripts/durations.js — CI uploads it. Written after EVERY file: a machine
  //  that ran out of its 150 minutes uploaded nothing, so the files that were too slow were the ones nobody ever measured)
  const times = () => {
    if (!process.env.SMOKE3D_TIMES) return;
    fs.mkdirSync(path.dirname(path.resolve(process.env.SMOKE3D_TIMES)), { recursive: true });
    fs.writeFileSync(process.env.SMOKE3D_TIMES, JSON.stringify(results.map(r => ({ name: r.name, s: r.s, clock: r.fast ? "fast" : "slow", pass: !r.fails.length, fails: r.fails })), null, 1));
  };
  // (SMOKE3D_STOP_MIN=<n>: no new file after n minutes. A machine that's killed at its limit says nothing at all, not even which of the files
  //  it did play were red: on 2026-12-22 four of sixteen, with 6 red files nobody heard of)
  const STOP = +process.env.SMOKE3D_STOP_MIN || 0, began = Date.now(), left = [];
  // A FILE THAT NEVER COMES BACK (2026-12-24: accountsfriends stood still four minutes in, its machine was killed at 150 and ~80 files were never
  //  played; sweeproad3 began late and ran over the end of another). On a machine with an end (SMOKE3D_STOP_MIN) a file gets 20 minutes or 2.5 times
  //  what it is known to need, and never longer than STOP + 12 minutes: then it's red ("no answer"), its browser is closed and the next one gets
  //  a new one. The long ones go first, so that none begins just before the end. SMOKE3D_FILE_MIN=<n>: the same limit for every file, anywhere.
  let known = {}; try { known = JSON.parse(fs.readFileSync(path.join(__dirname, "tests3d-durations.json"), "utf8")).files || {}; } catch (e) { /* none yet */ }
  const secs = f => { const d = known[f.replace(/\.js$/, "")] || {}; return d.fast || d.slow || 0; };
  if (STOP) files.sort((a, b) => (a !== "core.js") - (b !== "core.js") || secs(b) - secs(a) || a.localeCompare(b));
  const limitOf = f => { const own = +process.env.SMOKE3D_FILE_MIN; if (!STOP && !own) return 0; const most = own ? own * 60000 : Math.max(20 * 60000, secs(f) * 2500); return STOP ? Math.min(most, (STOP + 12) * 60000 - (Date.now() - began)) : most; };
  for (const f of files) {
    if (STOP && Date.now() - began > STOP * 60000) { left.push(f.replace(/\.js$/, "")); continue; }
    const run = { gone: false }, ms = limitOf(f), t0 = Date.now(), playing = runFile(browser, base, f, run);
    let timer = null;
    const late = ms ? await Promise.race([playing.then(() => false), new Promise(r => { timer = setTimeout(() => r(true), ms); })]) : (await playing, false);
    clearTimeout(timer);
    if (late) {
      run.gone = true; playing.catch(() => { /* its browser is gone */ });
      const name = f.replace(/\.js$/, ""), why = `no answer in ${Math.round(ms / 60000)} minutes: cut off, the next file goes on`;
      console.log(`  ✗ ${name}: ${why}`);
      results.push({ name, fails: [why], s: Math.round((Date.now() - t0) / 1000), fast: fastFor(require(path.join(TESTS, f))) !== false, cut: true });
      await Promise.race([browser.close().catch(() => { }), new Promise(r => setTimeout(r, 15000))]);
      browser = await launch();
    }
    times();
  }
  await browser.close();
  server.close();
  const bad = results.filter(r => r.fails.length);
  if (left.length) console.log(`\nsmoke3d: OUT OF TIME, not played: ${left.join(",")}`);
  if (bad.length) {
    console.log(`\nsmoke3d: FAILED — ${bad.map(r => `${r.name} (${r.fails.join(", ")})`).join("; ")}`);
    process.exit(1);
  }
  console.log(`\nsmoke3d: all ${results.length} test file(s) passed.`);
  process.exit(left.length ? 1 : 0);      // (a file that was cut off may still hold something open)
})().catch(e => { console.error(e); process.exit(1); });
