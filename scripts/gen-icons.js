// Every icon the site and the iOS app need, from the two masters store/make-icon.js renders out of the 3D game
// (store/icon/master.png — the icon; store/icon/master-safe.png — the same view from further back, for the
// "maskable" icon whose edges a launcher may cut off):
//
//   NODE_PATH=/opt/node-tools/node_modules node store/make-icon.js --name=master
//   NODE_PATH=/opt/node-tools/node_modules node store/make-icon.js --name=master-safe --zoom=0.78
//   NODE_PATH=/opt/node-tools/node_modules node scripts/gen-icons.js
//
//   icon-1024.png · assets/icon.png   the App Store / app icon: a full square, NO transparency and no alpha channel
//                                     (Apple masks the corners itself and rejects an icon with alpha; Codemagic's
//                                     "@capacitor/assets generate" step turns assets/icon.png into the AppIcon set)
//   icon-512.png · icon-192.png       the website / installed web app (manifest.webmanifest, the favicon)
//   icon-maskable-512.png             the installed web app on launchers that cut their own shape
//   assets/splash.png · splash-dark.png   the app's launch screen: the icon on the game's dark blue, the name under it
//   store/icon/app-icon-1024.png      a copy of the App Store icon next to the other store material
//
// Needs ffmpeg (resizing, dropping the alpha channel) and playwright's Chromium (the splash's text).
// The old flat 2D icon stays as icon-192.svg / icon-512.svg: the Classic 2D page still uses it.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "store", "icon", "master.png"), SAFE = path.join(ROOT, "store", "icon", "master-safe.png");
for (const f of [SRC, SAFE]) if (!fs.existsSync(f)) { console.error(`missing ${path.relative(ROOT, f)} — run store/make-icon.js first (see the top of this file)`); process.exit(1); }

/** src → out at size², RGB (no alpha channel), sharp downscale. */
function png(src, out, size) {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync("ffmpeg", ["-nostdin", "-hide_banner", "-loglevel", "error", "-y", "-i", src,
    "-vf", `scale=${size}:${size}:flags=lanczos,format=rgb24`, "-frames:v", "1", "-update", "1", out]);
  console.log("wrote", path.relative(ROOT, out), `${size}×${size}`);
}

(async () => {
  png(SRC, path.join(ROOT, "icon-1024.png"), 1024);
  png(SRC, path.join(ROOT, "assets", "icon.png"), 1024);
  png(SRC, path.join(ROOT, "store", "icon", "app-icon-1024.png"), 1024);
  png(SRC, path.join(ROOT, "icon-512.png"), 512);
  png(SRC, path.join(ROOT, "icon-192.png"), 192);
  png(SAFE, path.join(ROOT, "icon-maskable-512.png"), 512);

  // the launch screen: 2732² (the largest iPad), the icon with round corners in the middle, the name under it
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2732, height: 2732 }, deviceScaleFactor: 1 });
  const data = "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "icon-1024.png")).toString("base64");
  await page.setContent(`<body style="margin:0;background:#1a1a2e;width:2732px;height:2732px;display:flex;flex-direction:column;align-items:center;justify-content:center">
    <img src="${data}" style="width:820px;height:820px;border-radius:184px;box-shadow:0 30px 90px rgba(0,0,0,.45)">
    <div style="margin-top:110px;font:700 150px 'Arial Rounded MT Bold', 'Helvetica Neue', Arial, sans-serif;color:#FF4FA3;letter-spacing:1px">Lulu&#39;s Road Trip</div>
  </body>`);
  const tmp = path.join(ROOT, "assets", ".splash-tmp.png");
  await page.screenshot({ path: tmp });
  await browser.close();
  for (const name of ["splash.png", "splash-dark.png"]) png(tmp, path.join(ROOT, "assets", name), 2732);
  fs.unlinkSync(tmp);
})().catch(e => { console.error(e); process.exit(1); });
