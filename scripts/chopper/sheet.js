#!/usr/bin/env node
// 🚁 The models of features/chopper alone on a bare page (a few seconds): LOOK at them after every change.   node scripts/chopper/sheet.js out.jpg [night]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), root = path.join(__dirname, "../.."), out = process.argv[2] || "chopper-sheet.jpg", night = process.argv[3] === "night";
const MIME = { ".js": "text/javascript", ".json": "application/json" };
const page = `<!doctype html><body style="margin:0"><script type="importmap">{"imports":{"three":"/3d/vendor/three/build/three.module.min.js","three/addons/":"/3d/vendor/three/examples/jsm/"}}</script><script type="module">
import * as THREE from "three"; import * as M from "/3d/js/features/chopper/model.js";
const W = 560, H = 380, C = 3, N = ${night};
const views = [["heli", [7.4, 3.6, 8.2], [0, 1.9, -0.6]], ["heli", [-9, 2.6, -4.6], [0, 1.8, -1.4]], ["heli spin", [0.4, 2.6, 9.5], [0, 1.9, 0]], ["base", [-13, 7.5, 24], [-1, 3.9, 0]], ["base", [19, 11, 15], [0, 4, -1]], ["base", [-3, 2.0, 14], [-2.6, 1.3, 5]], ["field", [-9, 7, 19], [0, 0.6, 0]], ["gold", [6.8, 4.6, 7.2], [0, 1.9, -0.6]], ["shoe", [0.7, 0.55, 0.8], [0, 0.06, 0]]];
const rd = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); rd.setSize(W * C, H * 3); rd.shadowMap.enabled = true; rd.toneMapping = THREE.ACESFilmicToneMapping; document.body.append(rd.domElement); rd.setScissorTest(true); const log = [];
views.forEach(([k, p, l], i) => { const s = new THREE.Scene(); s.background = new THREE.Color(N ? "#1B2250" : "#9FD0F2"); s.add(new THREE.HemisphereLight("#fff", "#C9B79A", N ? 0.5 : 1.5)); const sun = new THREE.DirectionalLight("#FFF2D8", N ? 0.2 : 2.4); sun.position.set(12, 20, 10); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.03; s.add(sun);
  const g = new THREE.Mesh(new THREE.CircleGeometry(90, 24), new THREE.MeshStandardMaterial({ color: "#7DB35A" })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; s.add(g);
  const put = (x, y, z, o) => { const h = M.buildHeli(o); h.obj.position.set(x, y, z); s.add(h.obj); return h; };
  if (k.startsWith("heli")) { const h = put(0, 0, 0); if (k.includes("spin")) { h.setSpin(1); h.spin(0.4); h.tilt.rotation.set(0.1, 0, 0.12); h.obj.position.y = 0.6; } }
  if (k === "gold") put(0, 0, 0, { paint: "#E8B53A", gold: true });
  if (k === "base") { s.add(M.buildBase()); put(M.BASE.pad.x, M.BASE.roof + 0.05, M.BASE.pad.z).obj.rotation.y = 0.5; }
  if (k === "field") { s.add(M.buildField()); put(0, 0.1, 0).obj.rotation.y = -0.6; }
  if (k === "shoe") s.add(M.buildShoe());
  const c = new THREE.PerspectiveCamera(40, W / H, 0.05, 300); c.position.set(...p); c.lookAt(...l); const x = (i % C) * W, y = (2 - Math.floor(i / C)) * H; rd.setViewport(x, y, W, H); rd.setScissor(x, y, W, H); rd.render(s, c); log.push(k + " " + rd.info.render.triangles + " tris " + rd.info.render.calls + " calls"); });
window.__done = log.join("\\n");
</script>`;
(async () => {
  const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") { s.setHeader("content-type", "text/html"); return s.end(page); } const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader("content-type", MIME[path.extname(f)] || "application/octet-stream"); s.end(fs.readFileSync(f)); });
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1680, height: 1140 } }); p.on("console", m => m.type() === "error" && console.log(m.text())); p.on("pageerror", e => console.log(String(e)));
  await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__done, null, { timeout: 40000 }); console.log(await p.evaluate(() => window.__done)); await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); srv.close();
})().catch(e => { console.error(String(e)); process.exit(1); });
