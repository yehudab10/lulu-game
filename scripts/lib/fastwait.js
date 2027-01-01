// Waits under the FAST TEST CLOCK (3d/js/core/testclock.js; scripts/smoke3d.js turns it on per test file).
//
// A wait sets a GATE in the game — "stop at frame N" or "stop the first step this condition is true" — and the game
// runs flat out until it's hit, then holds right there until we've seen it and let go. Meanwhile every OTHER page of
// the same test (a friend's) runs flat out too, so a condition that needs the friend's game to move still comes true.
// Between waits each page keeps the old clock's pace (one step per ~133 ms), so the game time that passes between
// two test commands is what it always was.
const PAGES = new Set();
/** smoke3d: a fast page of the current test file (its own or a friend's). */
function track(page) { PAGES.add(page); page.on("close", () => PAGES.delete(page)); }

const pause = ms => new Promise(r => setTimeout(r, ms));
/** Asks the page; a page that says nothing for a minute counts as "not yet", so the wait's own limit still holds (accountsfriends stood still for a quarter of an hour in here, and nobody knew at what). */
const ev = (page, code, fb) => { let tm = 0; return Promise.race([page.evaluate(code).catch(() => fb), new Promise(r => { tm = setTimeout(() => { silent(page, code).finally(() => r(fb)); }, 60000); })]).finally(() => clearTimeout(tm)); };
/** Where does a page stand that says nothing? Its code's place if it's going round in circles; else the calls into the browser it was in last (begun, not ended), and what the browser's processes do
 *  (S = waiting, R = busy). Only for pages `watch` was called on: a page that is busy can't be asked to begin listening. */
const WATCHED = new WeakMap(), MARK = "\u0001call ";
function calls(mark) {
  let n = 0; const say = console.debug.bind(console), wrap = (o, k, name) => { const f = o && o[k]; if (typeof f !== "function") return; o[k] = function (...a) { const id = ++n; say(mark + id + " > " + name + "." + k + (typeof a[0] === "string" ? " " + a[0].slice(0, 40) : "")); try { return f.apply(this, a); } finally { say(mark + id + " <"); } }; };
  for (const G of ["WebGL2RenderingContext", "WebGLRenderingContext"]) if (window[G]) for (const k of ["getProgramParameter", "getShaderParameter", "getProgramInfoLog", "getShaderInfoLog", "readPixels", "finish", "getError", "getActiveUniform", "clientWaitSync", "getBufferSubData"]) wrap(window[G].prototype, k, "gl");
  wrap(HTMLCanvasElement.prototype, "getContext", "canvas"); wrap(HTMLCanvasElement.prototype, "toDataURL", "canvas"); if (window.OffscreenCanvas) wrap(OffscreenCanvas.prototype, "getContext", "offscreen"); wrap(CanvasRenderingContext2D.prototype, "getImageData", "2d"); wrap(Storage.prototype, "getItem", "storage"); wrap(Storage.prototype, "setItem", "storage");
  for (const k of ["AudioContext", "OfflineAudioContext"]) if (window[k]) { const C = window[k]; window[k] = new Proxy(C, { construct(T, a) { const id = ++n; say(mark + id + " > new " + k); try { return Reflect.construct(T, a); } finally { say(mark + id + " <"); } } }); }
  setInterval(() => { const L = window.__lulu3d; say(mark + "at " + (L ? L.state + " @ frame " + L.frames : "no game yet") + " " + document.readyState); }, 1000);
}
async function watch(page, label) {
  const W = { cdp: null, label, open: new Map(), n: 0, at: "", t: Date.now() }; WATCHED.set(page, W);
  page.on("console", m => { const x = m.text(); if (!x.startsWith(MARK)) return; const q = x.slice(MARK.length); W.t = Date.now(); if (q.startsWith("at ")) { W.at = q.slice(3); return; } const id = q.split(" ")[0]; W.n++; if (q.endsWith(" <")) W.open.delete(id); else W.open.set(id, q); });
  await page.addInitScript(calls, MARK); try { W.cdp = await page.context().newCDPSession(page); await W.cdp.send("Debugger.enable"); } catch (e) { /* no matter: only for the log */ }
}
async function silent(page, what) {
  if (!page) return; const W = WATCHED.get(page) || {}; let at = "nobody listens in on this page";
  if (W.cdp) at = await new Promise(r => {
    const tm = setTimeout(() => r("no place in its code (the browser holds it)"), 8000);
    W.cdp.once("Debugger.paused", e => { clearTimeout(tm); r(e.callFrames.slice(0, 9).map(f => `${f.functionName || "(…)"} ${String(f.url).replace(/^.*\/3d\//, "")}:${f.location.lineNumber + 1}:${f.location.columnNumber + 1}`).join(" ← ")); W.cdp.send("Debugger.resume").catch(() => { }); });
    W.cdp.send("Debugger.pause").catch(() => { });
  });
  console.log(`  · ${W.label ? W.label + ": " : ""}the page has said nothing for a while, asked ${String(what).slice(0, 160)} · it is at: ${at}`);
  if (!W.cdp) return;
  console.log(`    its last word ${Math.round((Date.now() - W.t) / 1000)} s ago: ${W.at || "none"} · ${W.n} calls into the browser, begun and not ended: ${[...W.open.values()].slice(-5).join(" | ") || "none"}`);
  const other = await Promise.all([...PAGES].filter(p => p !== page).map(p => Promise.race([p.evaluate(`window.__lulu3d ? __lulu3d.state + " " + __lulu3d.frames : "no game"`).catch(() => "closed"), new Promise(r => setTimeout(() => r("SILENT TOO"), 5000))]))); console.log(`    the other pages: ${other.join(" | ") || "none"}`);
  try { const sh = c => require("child_process").execSync(c, { encoding: "utf8" }).trim(), G = sh(`pgrep -f -- "--type=gpu-process" | head -1`), cpu = () => sh(`cut -d" " -f14,15 /proc/${G}/stat`), a = cpu(); await new Promise(r => setTimeout(r, 2000));
    console.log(`    the graphics process ${G}: processor ticks in 2 s ${a} → ${cpu()} · its threads (name state waits-in, how many): ${sh(`ps -L -o comm=,stat=,wchan:24= -p ${G} | sed "s/  */ /g" | sort | uniq -c | sort -rn | head -20`).replace(/\s*\n\s*/g, " | ")}`); } catch (e) { console.log("    (no word about the graphics process: " + String(e && e.message).slice(0, 120) + ")"); }
}

/** → true (hit), false (gave up: frame budget / wall cap), null (no fast clock on this page: poll instead). */
async function gateWait(page, spec, maxFrames = 0, wallCap = Date.now() + 30 * 60000) {
  const f0 = await ev(page, `window.__lulu3d && __lulu3d.fast && __lulu3d.setGate ? __lulu3d.frames : -1`, -1);
  if (f0 < 0) return null;
  if (!await ev(page, `(__lulu3d.setGate(${spec}), true)`, false)) return null;
  const others = [...PAGES].filter(p => p !== page);
  await Promise.all(others.map(p => ev(p, `window.__lulu3d && __lulu3d.runAdd ? __lulu3d.runAdd(1) : 0`, 0)));
  try {
    for (let last = f0; ;) {
      const st = await ev(page, `[__lulu3d.gateHit(), __lulu3d.frames]`, [false, -1]);
      if (st[0]) return true;
      // (the page reloaded under us — a restored save, a test's own goto: the gate went with the old page → poll instead)
      if (st[1] >= 0 && st[1] < last) return null;
      if (st[1] >= 0) last = st[1];
      if ((maxFrames && st[1] >= 0 && st[1] - f0 > maxFrames) || Date.now() > wallCap) return false;
      await pause(8);
    }
  } finally {
    await ev(page, `__lulu3d.clearGate()`, 0);
    await Promise.all(others.map(p => ev(p, `window.__lulu3d && __lulu3d.runAdd ? __lulu3d.runAdd(-1) : 0`, 0)));
  }
}
/** Wait `n` game frames on `page`. → true / false / null (as gateWait). */
const framesGate = (page, n) => gateWait(page, `{ frames: ${Math.max(1, n | 0)} }`);
/** Wait for `code` (scope: L3 + ctx like party3d's waitOn; false = page globals like smoke3d's t.until). */
const untilGate = (page, code, maxFrames, wallCap, scope = true) => gateWait(page, `{ code: ${JSON.stringify(code)}, scope: ${!!scope} }`, maxFrames, wallCap);

module.exports = { track, gateWait, framesGate, untilGate, PAGES, watch, silent };
