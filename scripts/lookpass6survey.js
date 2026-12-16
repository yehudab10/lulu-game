// 🔎 LOOKPASS 6 SURVEY (ci/lookpass6, 2026-12-16) — not a test: pictures of a BRAND-NEW player's first ten minutes and
// the 📱, on a touch phone, the real clock (no ?test, nothing seeded: a cleared save), for a harsh look pass.
//   node scripts/lookpass6survey.js <tag> [up|side|small ...]       (NODE_PATH=/opt/node-tools/node_modules)
//   LP6_PART=load,first,drive,phone (default all) · LP6_DIR=<out> (default 3d/docs/qa/lookpass6-raw/, not committed)
// Each shape is its own fresh browser (cleared storage) so every shape sees the true first run.
const fs = require("fs");
const path = require("path");
const http = require("http");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const TAG = process.argv[2] || "before";
const VIEWS = process.argv.slice(3).length ? process.argv.slice(3) : ["up", "side", "small"];
const PART = (process.env.LP6_PART || "load,first,drive,phone").split(",");
const DIR = process.env.LP6_DIR || path.join(ROOT, "3d", "docs", "qa", "lookpass6-raw");
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };

function serve() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split("?")[0]);
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(ROOT, p);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r(server)));
}

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  for (const view of VIEWS) {
    const [w, h] = SIZES[view];
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: true, isMobile: true,
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
    const page = await context.newPage();
    await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const errors = [];
    page.on("pageerror", e => errors.push(String(e).slice(0, 200)));
    let n = 0;
    const log = (...a) => console.log(`[${view}]`, ...a);
    const L = code => page.evaluate(code).catch(e => "ERR " + String(e).slice(0, 120));
    const g = code => L(`(() => { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return (${code}); })()`);
    const shot = async name => {
      n++;
      const f = `lp6-${TAG}-${String(n).padStart(2, "0")}-${name}-${view}.png`;
      await page.screenshot({ path: path.join(DIR, f) });
      const st = await g(`L3 ? ctx.state + (ctx.foot && ctx.foot.active ? "/foot" : "") : "loading"`);
      const ui = await L(`(() => { const out = []; for (const s of ["#screenCard", "#dialog", "#coach", ".coach", "#banner", "#toasts"]) { const e = document.querySelector(s); if (e && e.offsetParent !== null && e.innerText.trim()) out.push(s + ": " + e.innerText.replace(/\\s+/g, " ").trim().slice(0, 140)); } return out.join(" | "); })()`);
      log(`${f} {${st}} ${ui}`);
    };
    const wait = ms => page.waitForTimeout(ms);
    const tapAt = async (x, y) => { await page.touchscreen.tap(x, y); };
    const tapEl = async sel => { const b = await page.$(sel); if (!b) return false; const r = await b.boundingBox(); if (!r) return false; await tapAt(r.x + r.width / 2, r.y + r.height / 2); return true; };

    await page.goto(`${base}/3d/`);
    if (PART.includes("load")) {
      for (const ms of [300, 1500, 4000]) { await wait(ms); await shot(`load-${ms}`); }
    }
    await page.waitForFunction(() => window.__lulu3d && window.__lulu3d.state === "title", null, { timeout: 240000 }).catch(() => log("no title"));
    await wait(1500);
    await shot("title");
    // a brand-new player is asked for a name first: take the first idea, as most would
    if (await page.$("#acctUse")) {
      await shot("name-card");
      await tapEl("#acctIdea0"); await wait(400); await tapEl("#acctUse");
      await wait(2500);
      await shot("after-name");
    }
    await wait(2000);
    await shot("title-later");
    if (PART.includes("first")) {
      // ▶ PLAY, as a player would tap it
      const ok = await tapEl("#play") || await L(`(() => { const b = [...document.querySelectorAll("#screenCard button")].find(b => /play/i.test(b.textContent)); if (b) b.click(); return !!b; })()`);
      log("tapped play:", ok);
      for (const ms of [200, 800, 2000, 4000, 7000, 10000, 15000]) { await wait(ms - (ms > 200 ? 0 : 0)); await shot(`play-${ms}`); }
      // what a new player sees on foot: names of the visible touch buttons, the coach
      log("buttons:", await L(`[...document.querySelectorAll("button")].filter(b => b.offsetParent !== null && b.getBoundingClientRect().width > 0).map(b => (b.id || "") + ":" + b.innerText.replace(/\\s+/g, " ").trim().slice(0, 20)).join(" · ")`));
      // walk forward a bit with the stick (touch: drag in the stick zone)
      const z = await page.$("#footStick, #stickZone");
      if (z) {
        const r = await z.boundingBox();
        if (r) {
          const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
          await page.mouse.move(cx, cy); // (touch drag via CDP)
          const cdp = await context.newCDPSession(page);
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: cx, y: cy }] });
          for (let k = 1; k <= 6; k++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: cx, y: cy - k * 10 }] }); await wait(60); }
          await wait(3500);
          await shot("walk");
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }).catch(() => 0);
        }
      }
      await wait(1500);
      await shot("walk-stop");
    }
    if (PART.includes("drive")) {
      // into the car: the game's own way (the ✋ prompt) when it's up, else put her in
      const r = await g(`(() => { try { return ctx.foot.debug.getIn() + " " + ctx.state; } catch (e) { return String(e); } })()`);
      log("in the car:", r);
      for (const ms of [400, 1200, 2500]) { await wait(ms); await shot(`car-${ms}`); }
      const gas = await page.$("#tGas");
      if (gas) {
        const b = await gas.boundingBox();
        const cdp = await context.newCDPSession(page);
        if (b) await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }] });
        for (const ms of [2500, 4000, 6000, 8000]) { await wait(ms); await shot(`drive-${ms}`); }
        await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }).catch(() => 0);
      }
      await wait(2000);
      await shot("drive-stop");
    }
    if (PART.includes("phone")) {
      await g(`(ctx.phone && ctx.phone.inbox && (ctx.phone.inbox.post({ from: "Ima", emoji: "👩", msg: "Don't forget the challah! And call your grandmother.", need: true }), ctx.phone.inbox.post({ from: "Avigail", emoji: "💜", msg: "are u coming tonight??", need: true })), true)`);
      await wait(800);
      await shot("hud-with-texts");
      const open = await tapEl("#phoneBtn, .lp-corner, #lpCorner") || await g(`ctx.phone.openPhone()`);
      log("phone open:", open);
      await wait(1200);
      await shot("phone-home");
      const apps = await g(`ctx.phone.apps()`);
      log("apps:", JSON.stringify(apps));
      for (const id of (Array.isArray(apps) ? apps : [])) {
        await g(`ctx.phone._dbg.openApp(${JSON.stringify(id)})`);
        await wait(1000);
        await shot(`app-${id}`);
        if (id === "messages") {
          const ok = await L(`(() => { const b = document.querySelector("#lpApp .lp-thr"); if (b) b.click(); return !!b; })()`);
          if (ok) { await wait(800); await shot("app-messages-thread"); await g(`(ctx.phone._dbg.PH.app && ctx.phone._dbg.PH.app.back && ctx.phone._dbg.PH.app.back(), true)`); }
        }
        await g(`(ctx.phone._dbg.PH.app = null, ctx.phone._dbg.refresh(), true)`);
        await wait(300);
      }
      await g(`ctx.phone.closePhone()`);
    }
    log("errors:", errors.slice(0, 5).join(" | ") || "none");
    await context.close();
  }
  await browser.close();
  server.close();
})();
