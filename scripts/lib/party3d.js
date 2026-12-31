// Shared helpers for the multi-page 🎉 party tests (scripts/tests3d/party*.js, openworld.js).
//
// waitOn(page, code, ms): wait for `code` (evaluated with L3 = window.__lulu3d, ctx in scope) to be truthy on
// a game page. `ms` is GAME time (a ?test page runs 30 frames per game second, so the budget is ms/1000×30 of
// THAT page's frames), not wall time: a CI runner with 2–3 pages can drop to ~1 fps, and a wait measured with
// Date.now() then failed a correct test ("same code failed twice then passed"). A wall-clock cap (3× ms, at
// least 20 min) still catches a page that has stopped drawing altogether.
const sleep = ms => new Promise(r => setTimeout(r, ms));
const FW = require("./fastwait.js");     // (the fast test clock: gate-based waits — a no-op fallback on a slow page)
const { evalRetry } = require("./evalretry.js");
const FPS = 30;
let WALL_MIN = 20 * 60000;
/** A test can lower the wall-clock floor of every wait (it then fails within minutes when a page stops drawing). */
function setWallCap(ms) { WALL_MIN = ms; }

/** page.evaluate that gives up after `ms` (a hung page would otherwise block the whole test run forever). */
const evalT = (page, code, fallback, ms = 60000) => Promise.race([page.evaluate(code).catch(() => fallback), sleep(ms).then(() => fallback)]);
async function waitOn(page, code, ms = 90000) {
  const frames = () => evalT(page, `window.__lulu3d ? __lulu3d.frames : -1`, -1);
  let f0 = await frames();
  const maxFrames = Math.ceil(ms / 1000 * FPS);
  const cap = Date.now() + Math.max(ms * 3, WALL_MIN);
  if (f0 >= 0) { const r = await FW.untilGate(page, code, maxFrames, cap, true); if (r === true) return true; }
  for (;;) {
    const ok = await evalT(page, `(() => { try { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return !!(${code}); } catch (e) { return false; } })()`, false);
    if (ok) return true;
    const f = await frames();
    if (f0 < 0 && f >= 0) f0 = f;                       // (the page booted while we waited: count from here)
    if ((f0 >= 0 && f >= 0 && f - f0 > maxFrames) || Date.now() > cap) return false;
    await sleep(150);
  }
}
/** Wait about `n` frames of `page` (a real-time sleep can be 0 frames or 300 on a CI runner). */
async function framesOn(page, n) {
  if ((n | 0) > 0 && await FW.framesGate(page, n)) return true;
  const f0 = await page.evaluate(`window.__lulu3d ? __lulu3d.frames : 0`).catch(() => 0);
  const cap = Date.now() + Math.max(60000, n * 2000);
  while (Date.now() < cap) {
    const f = await page.evaluate(`window.__lulu3d ? __lulu3d.frames : 0`).catch(() => 0);
    if (f - f0 >= n) return true;
    await sleep(60);
  }
  return false;
}

/** Wait until `page`'s WORLD CLOCK has settled: measured, a few socket pings in, and done slewing to its best sample.
 *  The clock's first sample is taken while the page is still loading (a slow round trip on a busy CI machine, so up to a
 *  few hundred ms off); better pings follow within seconds, but the offset only slews 2 ms per 100 ms of REAL time — and a
 *  wait counted in game frames is no real time at all on the fast test clock. So: poll in wall time. → true / false */
async function clockSettled(page, ms = 40000) {
  const cap = Date.now() + ms;
  for (;;) {
    const ok = await evalT(page, `(() => { try { const i = window.__lulu3d.ctx.worldClock.info(); return i.synced && i.samples >= 3 && Math.abs(i.off - i.target) <= 2; } catch (e) { return false; } })()`, false, 10000);
    if (ok) return true;
    if (Date.now() > cap) return false;
    await sleep(150);
  }
}

/** The LOCAL relay (server/local-relay.js on a private port; never production). → { url, kill() } */
function startRelay(port = 25000 + (process.pid % 20000)) {
  const { spawn } = require("child_process");
  const path = require("path");
  return new Promise((resolve, reject) => {
    const relay = spawn(process.execPath, [path.join(__dirname, "..", "..", "server", "local-relay.js")], { env: Object.assign({}, process.env, { PORT: String(port) }), stdio: ["ignore", "pipe", "pipe"] });
    const out = { url: `ws://127.0.0.1:${port}`, kill: () => { try { relay.kill(); } catch (e) { } } };
    let done = false;
    const ok = () => { if (!done) { done = true; resolve(out); } };
    relay.stdout.on("data", d => { if (/listen/i.test(String(d))) ok(); });
    relay.on("error", reject);
    process.on("exit", out.kill);
    setTimeout(ok, 1500);
  });
}
/** A second game page (a friend) in the same browser, opened at …/3d/?test<query>. */
async function guestPage(t, label, save2d, query, viewport = { width: 640, height: 360 }, save3d = null, init = null) {
  const browser = t.page.context().browser();
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e && e.stack || e)));
  page.on("console", m => { const x = m.text(); if (m.type() === "error" && !/fonts\.g|ERR_|Failed to load resource|net::/.test(x)) errors.push(x); });
  page.on("crash", () => errors.push("the page CRASHED (its renderer died — out of memory?)"));   // (else: only "Execution context was destroyed")
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  // (save3d: a 3D save to start from — e.g. { settings: { quality: "medium" } }, so AUTO can't step a slow CI machine's page
  //  down to LOW mid-test and switch off what the test watches)
  await page.addInitScript(({ save2d, save3d }) => {
    if (!sessionStorage.getItem("__seeded")) { localStorage.setItem("luluSaveV2", JSON.stringify(save2d)); if (save3d) localStorage.setItem("lulu3dSave", JSON.stringify(save3d)); }
    sessionStorage.setItem("__seeded", "1");
  }, { save2d, save3d });
  if (init) await page.addInitScript(init);          // (something in place before any of the game's own code: features/voice's test plays the app)
  // (a guest page that navigates on its own after its first load is a bug worth naming: Chrome says WHY — "reload",
  //  "scriptInitiated", "formSubmissionGet", "anchorClick"… — and to where; it lands in `errors` → "<label>: no page errors")
  const navs = [];
  try {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Page.enable");
    cdp.on("Page.frameRequestedNavigation", e => navs.push({ why: e.reason, url: e.url, disposition: e.disposition }));
  } catch (e) { /* no CDP: nothing recorded */ }
  let loads = 0, at = "";
  const bare = u => String(u).split(/[?&]/).filter(x => !/^(party|with)=/.test(x)).join("&");
  page.on("framenavigated", f => {
    if (f !== page.mainFrame()) return;
    const was = at; at = f.url(); if (loads && was !== at && bare(was) === bare(at)) return;          // (no new page: she left the group, and its link goes out of the address — party/index.js › dropLink)
    if (++loads > 1) errors.push(`page navigated on its own (#${loads}): ${f.url()} — Chrome's reason: ${JSON.stringify(navs.slice(-2))}`);
  });
  const base = t.page.url().split("/3d/")[0];
  // (the same calendar pins as the first page — smoke3d.js boot(): a second player booted on a real Saturday saw Shabbos,
  //  and every shop that closes for it was shut on B's screen while A's was open)
  query = query || "";
  if (!/[?&]shabbosDate=/.test(query)) query += "&shabbosDate=2026-11-16T15:00";
  if (!/[?&]ilDay=/.test(query)) query += "&ilDay=1";
  if (!/[?&]season(Date)?=/.test(query)) query += "&seasonDate=2026-11-16T12:00";
  await page.goto(`${base}/3d/?test${query}`);
  const ev = evalRetry(page, label);   // (one retry on the CI-only "Execution context was destroyed")
  return {
    label, page, errors, navs,
    L: code => ev(code),
    game: code => ev(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx; return (${code}); })()`),
    frames: n => framesOn(page, n),
    async until(code, what, ms = 90000) {
      if (await waitOn(page, code, ms)) return true;
      t.check(`${label}: ${what}`, false, "timed out in " + await page.evaluate(`window.__lulu3d && (__lulu3d.state + " @ frame " + __lulu3d.frames)`).catch(() => "?"));
      return false;
    },
  };
}
/** The host page (the test's own page) with the same shape as a guest. */
function hostPage(t) {
  return {
    label: "host", page: t.page, errors: [],
    L: c => t.L(c), game: c => t.game(c), frames: n => t.frames(n),
    async until(code, what, ms = 90000) {
      if (await waitOn(t.page, code, ms)) return true;
      t.check(what, false, "timed out in " + await t.game(`ctx.state + " @ frame " + L3.frames`).catch(() => "?"));
      return false;
    },
  };
}
/** How loud friend `uid` (none = the only one) is on page P, the loudest moment of `ms` (stop: enough once it's above that). Listened to here, every 20 ms: the pretended microphone
 *  beeps for 60 ms every half second, and the game's own gauge looks at 43 ms every 100 ms, so it can fall beside the beep each time (measured: two starts in ten never hear it).
 *  A voice doesn't come by the clock, a beep does. */
const loudest = (P, uid, ms, stop = 1e9) => P.L(`new Promise(r => { let m = 0; const buf = new Float32Array(2048), end = Date.now() + ${ms}, t = setInterval(() => { const C = __lulu3d.ctx.voice._c(), Q = C && ${uid ? `C.V.peers.get(${JSON.stringify(uid)})` : `[...C.V.peers.values()][0]`};
  if (Q && Q.an) { Q.an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; m = Math.max(m, Math.sqrt(s / buf.length)); } if (m > ${stop} || Date.now() > end) { clearInterval(t); r(m); } }, 20); })`);
module.exports = { loudest, waitOn, framesOn, clockSettled, sleep, startRelay, guestPage, hostPage, setWallCap };
