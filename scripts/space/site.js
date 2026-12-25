#!/usr/bin/env node
// 🚀 The things of features/space/site alone on a bare page (a few seconds): LOOK at them after every change.
//   node scripts/space/site.js <what> out.jpg [night] [low|medium|high] [up]      what: ship · fire · (more in VIEWS)
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "../.."), A = process.argv.slice(2), what = A[0] || "ship", out = A[1] || "space.jpg", night = A.includes("night"), tier = A.find(a => ["low", "medium", "high"].includes(a)) || "medium";
const MIME = { ".js": "text/javascript", ".json": "application/json" };
const VIEWS = {          // [name, camera, look at, seconds or state]
    ship: { c: 4, w: 420, h: 620, v: [["ship", [22, 9, 46], [0, 18, 0]], ["ship", [-30, 4, 34], [0, 17, 0]], ["ship", [5, 34, 14], [0, 31, 0]], ["hatch", [15, 31, 6], [1, 30.6, 0]], ["ship", [0, 2, 17], [0, 7, 0]], ["land", [18, 5, 30], [0, 12, 0]], ["far", [60, 6, 130], [0, 18, 0]], ["steam", [-34, 14, 30], [-2, 16, 0]]] },
    fire: { c: 4, w: 420, h: 480, v: [["fly 0.4", [20, 12, 44], [0, 8, 0]], ["fly 1", [26, 6, 60], [0, 4, 0]], ["fly 1", [6, -34, 14], [0, 0, 0]], ["fly 1 thin", [60, 10, 90], [0, -10, 0]], ["fly 0.7", [0, 60, 30], [0, 0, 0]], ["fly 1", [10, 4, 22], [0, 0, 0]], ["pad 1", [30, 8, 60], [0, 8, 0]], ["pad 0.6", [16, 4, 30], [0, 6, 0]]] },
};
const V = VIEWS[what];
const page = `<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"/3d/vendor/three/build/three.module.min.js","three/addons/":"/3d/vendor/three/examples/jsm/"}}</script><script type="module">
import * as THREE from "three"; import { makeShip } from "/3d/js/features/space/site/rocket.js";
const W = ${V.w}, H = ${V.h}, C = ${V.c}, N = ${night}, views = ${JSON.stringify(V.v)}, rows = Math.ceil(views.length / C);
const rd = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); rd.setSize(W * C, H * rows); rd.shadowMap.enabled = true; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = 1.05; document.body.append(rd.domElement); rd.setScissorTest(true); const log = [];
views.forEach(([k, p, l], i) => { const s = new THREE.Scene(); s.background = new THREE.Color(N ? "#1B2250" : "#9FD0F2"); s.fog = new THREE.Fog(N ? "#1B2250" : "#BFE0F5", 90, 420); s.add(new THREE.HemisphereLight("#fff", "#C9B79A", N ? 0.5 : 1.5)); const sun = new THREE.DirectionalLight("#FFF2D8", N ? 0.25 : 2.4); sun.position.set(26, 44, 24); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 160 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.06; s.add(sun);
  if (!k.startsWith("fly")) { const g = new THREE.Mesh(new THREE.CircleGeometry(200, 24), new THREE.MeshStandardMaterial({ color: "#9FB37A" })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g); }
  const sh = makeShip({ tier: "${tier}" }); s.add(sh.obj); sh.night(N ? 1 : 0); const w = k.split(" ");
  if (w[0] === "hatch") sh.hatch(1); if (w[0] === "land") { sh.capsule.visible = false; sh.legs(1); } if (w[0] === "far") sh.far(true); if (w[0] === "steam") sh.vent(1, 20);
  if (w[0] === "fly" || w[0] === "pad") { sh.flame(+w[1], 3.3, w[0] === "pad" ? { cut: -2.6 } : w[2] ? { thin: 0.8, len: 60 } : {}); sh.heat(+w[1]); if (w[0] === "pad") sh.obj.position.y = 1.4; }
  const c = new THREE.PerspectiveCamera(40, W / H, 0.1, 900); c.position.set(...p); c.lookAt(...l); const x = (i % C) * W, y = (rows - 1 - Math.floor(i / C)) * H; rd.setViewport(x, y, W, H); rd.setScissor(x, y, W, H); rd.render(s, c); log.push(k + " " + rd.info.render.triangles + " tris " + rd.info.render.calls + " calls"); });
window.__done = log.join("\\n");
</script>`;
(async () => {
  const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") { s.setHeader("content-type", "text/html"); return s.end(page); } const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader("content-type", MIME[path.extname(f)] || "application/octet-stream"); s.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: V.w * V.c, height: V.h * Math.ceil(V.v.length / V.c) } }); p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader/i.test(m.text()) && console.log(m.text().slice(0, 1500))); p.on("pageerror", e => console.log(String(e && e.stack || e)));
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__done, null, { timeout: 60000 }).catch(e => console.log(String(e))); console.log(await p.evaluate(() => window.__done)); await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); srv.close();
})().catch(e => { console.error(String(e)); process.exit(1); });
