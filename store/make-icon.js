// The app icon — a REAL frame of Lulu's Road Trip 2.0 (the 3D game in 3d/): Lulu in her pink convertible.
//
//   NODE_PATH=/opt/node-tools/node_modules node store/make-icon.js --name=master            # → store/icon/master.png (2048²)
//   NODE_PATH=/opt/node-tools/node_modules node store/make-icon.js --name=master-safe --zoom=0.78   # the car inside the "maskable" safe zone
//   node store/make-icon.js --variant=world                                   # in the world (the highway) instead of the studio backdrop
//   then: node scripts/gen-icons.js   (every size the site + the app need, from those two)
//
// Boots 3d/?test in headless Chromium (software WebGL), starts a drive, and renders ONE square frame with its own
// camera (a three-quarter view from the front, a long lens) straight from the game's renderer — no HUD, nothing
// composited. `studio` (the default) hides the world and puts the game's own car + Lulu on a plain backdrop the icon
// can be read against at 60 px; `world` keeps the highway around her. scripts/gen-icons.js turns the master into
// every size the site and the app need.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(__dirname, "icon");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json" };
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith("--" + k + "=")); return a ? a.split("=")[1] : d; };
const VARIANT = arg("variant", "studio"), SIZE = +arg("size", 2048);
// the look: where the camera stands (metres, relative to the car: ahead / to her left / up), what it looks at, the lens
// (`--zoom=0.8` = the same view from further back: the car smaller in the frame — the "maskable" icon's safe zone)
const ZOOM = +arg("zoom", 1), NAME = arg("name", "");
const SHOT = { ahead: +arg("ahead", 8.2) / ZOOM, side: +arg("side", 5.4) / ZOOM, up: +arg("up", 2.9) / ZOOM, lookY: +arg("lookY", 0.72), lookAhead: +arg("lookAhead", 0.25), fov: +arg("fov", 21), disc: +arg("disc", 3.6) };
const QUERY = "?test&enable=atmos&seasonDate=2026-11-16T12:00&shabbosDate=2026-11-16T15:00";
const SAVE2D = { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" };
const SAVE3D = { settings: { quality: "high" }, f: { meta: { tutorialDone: true } } };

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

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const context = await browser.newContext({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  await context.addInitScript(([a, b]) => { try { localStorage.setItem("luluSaveV2", JSON.stringify(a)); localStorage.setItem("lulu3dSave", JSON.stringify(b)); } catch (e) { /* */ } }, [SAVE2D, SAVE3D]);
  const page = await context.newPage();
  page.on("pageerror", e => console.error("page error:", String(e && e.message || e)));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.goto(base + "/3d/" + QUERY);
  await page.waitForFunction(() => window.__lulu3d && __lulu3d.state === "title", null, { timeout: 600000 });
  await page.evaluate(`__lulu3d.startRun({ mode: "cruise", quick: true })`);
  await page.waitForFunction(() => __lulu3d.state === "playing", null, { timeout: 120000 });
  await page.evaluate(`(() => { const ctx = __lulu3d.ctx; ctx.traffic.config.enabled = false; ctx.traffic.clear();
    try { ctx.atmos.debug.weather("clear"); ctx.atmos.debug.time("noon"); ctx.atmos.debug.freeze(true); } catch (e) { /* no atmos */ } return true; })()`);
  await page.waitForTimeout(2500);

  const png = await page.evaluate(async ({ SHOT, VARIANT, SIZE }) => {
    const THREE = await import("three");
    const ctx = window.__lulu3d.ctx, car = ctx.car, R = ctx.renderer, scene = ctx.scene;
    const h = car.h, fx = Math.sin(h), fz = Math.cos(h), lx = Math.cos(h), lz = -Math.sin(h);      // forward · her left
    const cam = new THREE.PerspectiveCamera(SHOT.fov, 1, 0.3, 900);
    cam.position.set(car.pos.x + fx * SHOT.ahead + lx * SHOT.side, SHOT.up, car.pos.z + fz * SHOT.ahead + lz * SHOT.side);
    cam.lookAt(car.pos.x + fx * SHOT.lookAhead, SHOT.lookY, car.pos.z + fz * SHOT.lookAhead);
    const undo = [];
    if (VARIANT === "studio") {
      // only her car (and the lights) — on a backdrop painted for the icon: a warm sky, a sun burst behind her
      const keep = new Set();
      let o = car.model || car.obj;
      for (; o; o = o.parent) keep.add(o);
      for (const c of scene.children) {
        if (keep.has(c) || c.isLight || (c.type || "").endsWith("Light")) continue;
        if (c.visible) { c.visible = false; undo.push(() => { c.visible = true; }); }
      }
      const cv = document.createElement("canvas"); cv.width = cv.height = 1024;
      const g = cv.getContext("2d");
      const sky = g.createLinearGradient(0, 0, 0, 1024);
      sky.addColorStop(0, "#39b8ff"); sky.addColorStop(0.55, "#8fdcff"); sky.addColorStop(0.56, "#ffd75e"); sky.addColorStop(1, "#ffb648");
      g.fillStyle = sky; g.fillRect(0, 0, 1024, 1024);
      // the sun burst
      g.save(); g.translate(512, 574); g.globalAlpha = 0.32; g.fillStyle = "#ffffff";
      for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, -1100); g.lineTo(70, -1100); g.closePath(); g.fill(); }
      g.restore();
      // the ground: nothing but the car's own shadow on it
      // (a disc just big enough for the car's own shadow: the world's shadow casters further off stay out of the picture)
      const ground = new THREE.Mesh(new THREE.CircleGeometry(SHOT.disc, 48), new THREE.ShadowMaterial({ opacity: 0.3 }));
      ground.rotation.x = -Math.PI / 2; ground.position.set(car.pos.x, 0.02, car.pos.z); ground.receiveShadow = true;
      scene.add(ground);
      undo.push(() => { scene.remove(ground); ground.geometry.dispose(); ground.material.dispose(); });
      const bg0 = scene.background, fog0 = scene.fog;
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
      scene.background = tex; scene.fog = null;
      undo.push(() => { scene.background = bg0; scene.fog = fog0; tex.dispose(); });
    }
    const pr0 = R.getPixelRatio(), size0 = R.getSize(new THREE.Vector2());
    R.setPixelRatio(1); R.setSize(SIZE, SIZE, false);
    R.setRenderTarget(null);
    if (R.shadowMap) R.shadowMap.needsUpdate = true;       // (the shadows of what's on screen NOW: the hidden trees' are gone)
    R.render(scene, cam);
    const url = R.domElement.toDataURL("image/png");
    R.setPixelRatio(pr0); R.setSize(size0.x, size0.y, false);
    for (const u of undo) u();
    return url;
  }, { SHOT, VARIANT, SIZE });
  const file = path.join(OUT, NAME ? `${NAME}.png` : `icon-${VARIANT}-${SIZE}.png`);
  fs.writeFileSync(file, Buffer.from(png.split(",")[1], "base64"));
  console.log("wrote", path.relative(ROOT, file));
  await browser.close();
  server.close();
})().catch(e => { console.error(e); process.exit(1); });
