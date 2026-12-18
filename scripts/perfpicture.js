// 🖼️ SAME PICTURE? — the check that a performance change didn't change what's drawn (ci/perf-nolag, 2026-12-18).
//
// Boots the game the same way twice per variant (?test: fixed 1/30 s steps, seeded Math.random, a pinned Monday, every
// feature on), walks a few fixed shots, and FREEZES the game at an exact frame number for each (ctx.hold, the ads' pause:
// no game time, no draw), then screenshots. Two runs of the SAME build give the noise floor (things that load
// asynchronously can land a frame apart); a change passes when its pictures differ from the base no more than that.
//
//   node scripts/perfpicture.js "" "&warm=0"           # variant A query vs variant B query (extra URL flags)
//   PERFPIC_ROOT_A=<another checkout> node scripts/perfpicture.js     # build A (e.g. a worktree of main) vs this tree
//   PERFPIC_SHOTS=title,bar  PERFPIC_TIER=medium  PERFPIC_OUT=dir
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const TIER = process.env.PERFPIC_TIER || "medium";
const OUT = process.env.PERFPIC_OUT || path.join(ROOT, "smoke-shots", "perfpicture");
const WANT = (process.env.PERFPIC_SHOTS || "title,home,bar,terminal").split(",");
const VIEW = { width: 844, height: 390 };
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" };
const SAVE2D = { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Perf Pal" };
const SAVE3D = { best: 1000, settings: { quality: TIER, vibration: true, invertLook: false, steerSens: 1, calm: true, tv: "off", hud: 1, hudMode: "full", chatter: "off" }, f: { meta: { tutorialDone: true } } };
const BASEQ = "&enable=all&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00&randomCalls=0&mpurl=" + encodeURIComponent("ws://127.0.0.1:9");

function serve(ROOT) {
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
const INIT = ({ s2, s3 }) => {
  if (!sessionStorage.getItem("__seeded")) { localStorage.setItem("luluSaveV2", JSON.stringify(s2)); localStorage.setItem("lulu3dSave", JSON.stringify(s3)); }
  sessionStorage.setItem("__seeded", "1");
  let a = 1234567;
  Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pad = { id: "Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)", index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })), vibrationActuator: { effects: [], playEffect() { return Promise.resolve(); }, reset() { return Promise.resolve(); } } };
  navigator.getGamepads = () => [pad, null, null, null];
  window.__btn = (i, v) => { pad.buttons[i].value = v; pad.buttons[i].pressed = v > 0.5; };
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run(browser, base, q, tag) {
  const context = await browser.newContext({ viewport: VIEW });
  await context.addInitScript(INIT, { s2: SAVE2D, s3: SAVE3D });
  await context.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort());
  const page = await context.newPage();
  const L = c => page.evaluate(c);
  const g = c => L(`(() => { const L3 = window.__lulu3d, ctx = L3.ctx; return (${c}); })()`);
  const until = async (c, ms = 240000) => { const end = Date.now() + ms; for (;;) { if (await L(`(() => { try { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return !!(${c}); } catch (e) { return false; } })()`).catch(() => false)) return true; if (Date.now() > end) throw new Error("timed out: " + c); await sleep(50); } };
  // hold the game at exactly frame F, screenshot, let go
  const shot = async (name, F) => {
    await L(`(window.__holdAt = ${F}, true)`);
    await until(`window.__lulu3d.ctx.hold && window.__lulu3d.frames === ${F}`, 600000);
    await sleep(300);
    fs.mkdirSync(OUT, { recursive: true });
    await page.screenshot({ path: path.join(OUT, `${tag}-${name}.png`) });
    await g(`(ctx.hold = false, true)`);
  };
  await page.goto(`${base}/3d/?test${BASEQ}${q}`);
  await until(`window.__lulu3d && __lulu3d.state === "title"`);
  await L(`import("./js/core/ctx.js").then(m => { m.on("_never", () => { }); const tick = () => { requestAnimationFrame(tick); const L3 = window.__lulu3d; if (window.__holdAt && L3.frames >= window.__holdAt && !L3.ctx.hold) { L3.ctx.hold = true; window.__holdAt = 0; } }; requestAnimationFrame(tick); })`);
  await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 1, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), true)`);
  await until(`(() => { const T = __lulu3d.ctx.town; return !T || !T.standing || T.standing.some(b => b.ready); })()`);
  // everything that loads in the background, loaded: then the shots are at fixed frame numbers after a fixed start
  await sleep(4000);
  let F = await L(`__lulu3d.frames`);
  F = Math.ceil((F + 60) / 100) * 100;
  if (WANT.includes("title")) await shot("title", F);
  await L(`document.querySelector("#screenCard #play").click()`);
  await until(`__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`);
  await g(`(ctx.atmos && ctx.atmos.debug && (ctx.atmos.debug.weather("clear", 1, true), ctx.atmos.debug.time("noon"), ctx.atmos.debug.freeze(true)), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
  await sleep(3000);
  if (WANT.includes("home")) { const f = await L(`__lulu3d.frames`); await shot("home", f + 90); }
  for (const [name, enter] of [["bar", `ctx.interiors.bar.enter({ exit: () => L3.setState("footRun", { resume: "interior" }) })`],
    ["terminal", `(ctx.airport.debug.enterTerminal(), true)`]]) {
    if (!WANT.includes(name)) continue;
    await g(enter);
    await until(`window.__interiors && window.__interiors.room && window.__interiors.room.ready && window.__interiors.room.fadeIn >= 1`);
    await sleep(3000);
    const f = await L(`__lulu3d.frames`);
    await shot(name, f + 60);
    await g(`(window.__interiors.room.leave(), true)`);
    await until(`!window.__interiors || !window.__interiors.room`);
    await sleep(1000);
  }
  await context.close();
}

(async () => {
  const qa = process.argv[2] || "", qb = process.argv[3] || "";
  const server = await serve(ROOT), serverA = process.env.PERFPIC_ROOT_A ? await serve(path.resolve(process.env.PERFPIC_ROOT_A)) : server;
  const base = `http://127.0.0.1:${server.address().port}`, baseA = `http://127.0.0.1:${serverA.address().port}`;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  await run(browser, baseA, qa, "A1");
  await run(browser, baseA, qa, "A2");
  await run(browser, base, qb, "B");
  await browser.close(); server.close(); serverA.close();
  // compare: A1 vs A2 = the noise floor; A1 vs B = the change
  const cmp = await (async () => { const b2 = await chromium.launch(); const p = await b2.newPage(); const out = {};
    for (const name of WANT) {
      const f = t => path.join(OUT, `${t}-${name}.png`);
      if (![f("A1"), f("A2"), f("B")].every(fs.existsSync)) continue;
      const data = t => "data:image/png;base64," + fs.readFileSync(f(t)).toString("base64");
      out[name] = await p.evaluate(async ([a, b, c]) => {
        const load = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
        const px = async s => { const i = await load(s), cv = document.createElement("canvas"); cv.width = i.width; cv.height = i.height; const x = cv.getContext("2d"); x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height).data; };
        const [A, A2, B] = [await px(a), await px(b), await px(c)];
        const diff = (P, Q) => { let n = 0, max = 0; for (let k = 0; k < P.length; k += 4) { const d = Math.max(Math.abs(P[k] - Q[k]), Math.abs(P[k + 1] - Q[k + 1]), Math.abs(P[k + 2] - Q[k + 2])); if (d > 0) n++; if (d > max) max = d; } return { pixels: n, max }; };
        return { noise: diff(A, A2), change: diff(A, B) };
      }, [data("A1"), data("A2"), data("B")]);
    }
    await b2.close(); return out; })();
  for (const [k, v] of Object.entries(cmp)) console.log(`${k.padEnd(10)} noise (A vs A again): ${v.noise.pixels} px differ (max ${v.noise.max}) · change (A vs B): ${v.change.pixels} px differ (max ${v.change.max})`);
})().catch(e => { console.error(e); process.exit(1); });
