// 🗺️ Look at the mini-map: the same few moments at every screen size, by day and by night, as pictures.
//   node scripts/minimap/look.js                         → smoke-shots/minimap/<scene>-<size>-<day|night>.png
//   LOOK_SIZES=390x844t,1280x720 LOOK_SCENES=foot,car,hwy LOOK_NIGHT=0,1 LOOK_OUT=dir LOOK_QUERY="&tv=1" LOOK_JPG=1
// (a size with a `t` = fingers; scenes: SCENES below; LOOK_CODE = an expression run before each picture)
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright"), { installVirtualClock } = require("../lib/vclock.js");
const FW = require("../lib/fastwait.js");
const ROOT = path.resolve(__dirname, "../..");
const SIZES = (process.env.LOOK_SIZES || "390x844t,844x390t,1280x720").split(",");
const NIGHTS = (process.env.LOOK_NIGHT || "0,1").split(",").map(Number);
const OUT = path.resolve(process.env.LOOK_OUT || path.join(ROOT, "smoke-shots/minimap"));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" };
const serve = () => new Promise(ok => { const s = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }); s.listen(0, "127.0.0.1", () => ok(s)); });

/** Each scene: put her there. h: { g(code), until(code, ms), frames(n) } */
const car = async h => { await h.g(`(ctx.foot.active && ctx.foot.end("test"), true)`); await h.frames(4); await h.g(`(L3.state !== "playing" && L3.setState("playing"), true)`); await h.frames(4); };
const town = id => async h => { await car(h); if (!await h.g(`ctx.town.active && ctx.town.id === ${JSON.stringify(id)}`)) {
  await h.g(`(ctx.town.active && ctx.town.leave("reset"), ctx.town.load(${JSON.stringify(id)}), true)`); await h.until(`ctx.town.loaded(${JSON.stringify(id)})`, 90000);
  await h.g(`(ctx.town.enter({ town: ${JSON.stringify(id)}, speed: 0, quiet: true }), true)`); } await h.frames(60); };
const foot = async h => { await h.g(`(ctx.foot.active || ctx.foot.start("parked", { noIntro: true }), true)`); await h.until(`L3.state === "footRun"`, 9000); await h.frames(90); };
const SCENES = {
  foot: async h => { await h.until(`ctx.town.active`, 60000); await foot(h); },
  car: async h => { await town("midwood")(h); await h.g(`(() => { const st = ctx.town.plan.byName["Coney Island Ave"], p = ctx.world.road.point(st.base + 40, 1.75, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = st.base + 40; ctx.cam.snap(); return true; })()`); await h.frames(60); },
  ping: async h => { await h.g(`ctx.pins.ping("midwood:bank")`); await h.frames(60); },
  hwy: async h => { await car(h); await h.g(`(ctx.town.active && ctx.town.leave("reset"), true)`); await h.frames(20); await h.g(`(() => { const s = ctx.town.exitOf("midwood", 0) - 260, p = ctx.world.highway.point(s, 5.25, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = s; ctx.car.d = 5.25; ctx.world.reset && 0; ctx.cam.snap(); return true; })()`); await h.frames(150); },
  drive: async h => { await h.g(`(window.__btn && __btn(7, 1), ctx.car.vx = Math.sin(ctx.car.h) * 30, ctx.car.vz = Math.cos(ctx.car.h) * 30, ctx.car.vF = 30, true)`); await h.frames(45); await h.g(`(window.__btn && __btn(7, 0), true)`); },
  midwood: town("midwood"), lakewood: town("lakewood"), manhattan: town("manhattan"), coney: town("coney"), jerusalem: town("jerusalem"), telaviv: town("telaviv"), deadsea: town("deadsea"),
  walk: foot, night: async () => {},
};
/** lap:<metre>:<d>  = the car there on the first lap. */
const lap = (m, d) => async h => { await car(h); await h.g(`(ctx.town.active && ctx.town.leave("reset"), true)`); await h.frames(6);
  for (let i = 0; i < 2; i++) { await h.g(`(() => { const p = ctx.world.highway.point(${m}, ${d}, {}); ctx.car.place(p.x, p.z, p.h); ctx.car.s = ${m}; ctx.car.d = ${d}; ctx.cam.snap(); return true; })()`); await h.frames(i ? 80 : 90); } };
const sceneOf = n => SCENES[n] || (/^lap:/.test(n) ? lap(...n.split(":").slice(1).map(x => x.replace("A", "(ctx.airport.planned || { s: 5900 }).s"))) : null);
const WANT = (process.env.LOOK_SCENES || "foot,car,hwy").split(",");
/** A page of the real game at `size`, past ▶ PLAY → fn(h). */
async function session(size, fn, own = null) {
  const srv = own || await serve(), base = `http://127.0.0.1:${srv.address().port}`;
  const br = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  try {
    const touch = /t$/.test(size), [w, hh] = size.replace("t", "").split("x").map(Number);
    const h0 = { dead: false }, pg = await br.newPage({ viewport: { width: w, height: hh }, hasTouch: touch, isMobile: false, deviceScaleFactor: +(process.env.LOOK_DPR || (touch ? 2 : 1)) });
    pg.on("pageerror", e => console.log(size, "PAGE ERROR", String(e.stack || e).slice(0, 400)));
    pg.on("console", m => { if (/failed to load/.test(m.text())) h0.dead = true; if (m.type() === "error" && !/ERR_|Failed to load|net::/.test(m.text())) console.log(size, "ERR", m.text().slice(0, 400)); });
    await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    if (process.env.LOOK_FAST !== "0") { await pg.addInitScript(installVirtualClock, { every: 6, scale: 0.25, anim: 8 }); const cdp = await pg.context().newCDPSession(pg); await cdp.send("Animation.enable"); await cdp.send("Animation.setPlaybackRate", { playbackRate: 8 }); }
    await pg.addInitScript(({ tv }) => { if (sessionStorage.__s) return; sessionStorage.__s = 1;
      localStorage.setItem("luluSaveV2", JSON.stringify({ totalCoins: 300, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" }));
      localStorage.setItem("lulu3dSave", JSON.stringify({ settings: { quality: "low", tv: tv ? "on" : "off" }, f: { meta: { tutorialDone: true } } })); }, { tv: /tv/.test(process.env.LOOK_QUERY || "") });
    const g = c => pg.evaluate(c2 => { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return (0, eval)(`((L3, ctx) => (${c2}))`)(L3, ctx); }, c);
    const h = { g, pg, frames: async n => { if (process.env.LOOK_FAST !== "0") return void await FW.gateWait(pg, `{ frames: ${n} }`, n * 3, Date.now() + 600000); const f = await g("L3.frames"); await pg.waitForFunction(q => window.__lulu3d.frames >= q, f + n, { timeout: 600000, polling: 50 }); },
      until: async (c, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms * 4) { if (h0.dead) throw new Error("the game did not boot"); if (await g(`!!(${c})`).catch(() => false)) return true; await pg.waitForTimeout(150); } console.log(size, "TIMEOUT", c); return false; } };
    try {
      await pg.goto(`${base}/3d/?test&enable=${process.env.LOOK_ENABLE || "town,law,world,atmos,unstuck"}&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00&ilDay=1${process.env.LOOK_QUERY || ""}`);
      await h.until(`L3.state === "title"`, 120000);
      if (touch) await g(`(window.dispatchEvent(new Event("touchstart")), 0)`);
      await g(`([...document.querySelectorAll("#screenCard button")].find(b => /PLAY/.test(b.textContent)).click(), 0)`);
      await h.until(`L3.state === "footRun" || L3.state === "playing"`, 60000);
      await g(`(ctx.law.hold(99999), true)`);
      await fn(h);
    } catch (e) { console.log(size, "THREW", String(e.stack || e).slice(0, 600)); }
    await pg.close();
  } finally { await br.close(); if (!own) srv.close(); }
}
module.exports = { SCENES, serve, session };
if (require.main === module) { fs.mkdirSync(OUT, { recursive: true }); Promise.all(SIZES.map(size => session(size, async h => { const g = h.g, pg = h.pg;
      for (const sc of WANT) {
        await sceneOf(sc)(h);
        for (const n of NIGHTS) {
          await g(`(ctx.atmos && ctx.atmos.debug && ctx.atmos.debug.freeze && (ctx.atmos.debug.freeze(true), ctx.atmos.debug.time("${n ? "night" : "noon"}")), true)`).catch(() => 0);
          await h.frames(40);
          if (process.env.LOOK_CODE) { console.log(size, sc, JSON.stringify(await g(process.env.LOOK_CODE))); await h.frames(10); }
          await g(`(L3.realFrame && L3.realFrame(), 0)`); await pg.waitForTimeout(120);
          const f = path.join(OUT, `${sc.replace(/[:+]/g, "_")}-${size}-${n ? "night" : "day"}.${process.env.LOOK_JPG ? "jpg" : "png"}`);
          await pg.screenshot(process.env.LOOK_JPG ? { path: f, type: "jpeg", quality: 72 } : { path: f });
          await g(`(L3.afterShot && L3.afterShot(), 0)`); console.log("·", path.relative(ROOT, f));
        }
      }
}))); }
