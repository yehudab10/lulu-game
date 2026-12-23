// HER JEWELRY ON A BARE STAGE: the real new Lulu (features/lulu/newlulu.js), dressed by the real clothes, large.
//   NODE_PATH=/opt/node-tools/node_modules node scripts/jewels/bench.js <out.png> '<json rows>' [cell px] [shots]
// a row = { o: outfit, jw: code, hair, pose: {walk|sit|wave…}, t: seconds, look: [cam names], lod, act }   cams: face body side back hands handL handR neck ear top
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright"); const ROOT = path.resolve(__dirname, "../..");
const T = { ".js": "text/javascript", ".webp": "image/webp", ".glb": "model/gltf-binary", ".json": "application/json", ".css": "text/css" };
const PAGE = `<!DOCTYPE html><style>body{margin:0;background:#9fc4dd}canvas{display:block}</style><script type="importmap">{"imports":{"three":"/3d/vendor/three/build/three.module.min.js","three/addons/":"/3d/vendor/three/examples/jsm/"}}</script><base href="/3d/"><canvas id="c"></canvas><script type="module">
import * as THREE from "three"; import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"; import { ctx } from "/3d/js/core/ctx.js"; import * as N from "/3d/js/features/lulu/newlulu.js"; import * as W from "/3d/js/features/clothes/wear.js"; import * as R from "/3d/js/features/lulu/person.js";
const r = new THREE.WebGLRenderer({ canvas: document.getElementById("c"), antialias: true, preserveDrawingBuffer: true }); r.toneMapping = THREE.ACESFilmicToneMapping; r.autoClear = false; r.setScissorTest(true); ctx.renderer = r; ctx.gfx = { tier: "high" };
const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight("#dff0ff", "#b7a78f", 1.7)); const sun = new THREE.DirectionalLight("#fff1d8", 2.6); sc.add(sun, sun.target); const L = new GLTFLoader(), base = await L.loadAsync("/3d/assets/lulu/base.glb"); N.dressBase(base.scene); await N.preload("sheitel");
let J = null; try { J = await import("/3d/js/features/jewels/worn.js"); } catch (e) { console.log("no jewels yet", e.message); } window.J = J; if (J) { W.EXTRA.clean = J.cleanCode; W.EXTRA.hang = (o, c) => J.hang(o, c, 0); await J.loadPieces(); }
const D = await import("/3d/js/features/lulu/doll.js"), V = await import("/3d/js/features/lulu/wardrobe.js"), old = { };
const cam = new THREE.PerspectiveCamera(26, 1, 0.02, 40);
const CAMS = { face: [0.12, 0.02, 1.50, 0.66], face2: [0.7, 0.05, 1.50, 0.66], head: [0.15, 0.03, 1.56, 0.95], half: [0.35, 0.05, 1.3, 1.25], body: [0.25, 0.05, 0.92, 2.0], side: [1.45, 0.05, 1.0, 1.9], back: [3.3, 0.05, 1.0, 1.9], neck: [0.1, 0.12, 1.30, 0.34], ear: [1.0, 0.03, 1.50, 0.36], top: [0.4, 0.55, 1.68, 0.6], chest: [0.35, 0.1, 1.22, 0.45], legs: [0.3, 0.05, 0.5, 1.1] };
window.go = async (rows, S) => {
  const cols = Math.max(...rows.map(q => (q.look || ["face", "body"]).length)); r.setSize(cols * S, rows.length * S); r.setClearColor("#a9c3d2"); r.setScissor(0, 0, cols * S, rows.length * S); r.clear(); const info = [];
  for (const [y, q] of rows.entries()) {
    let p; const o = { ...(q.o || {}) }; if (q.jw) o.jw = q.jw;
    if (q.old) { const f = { sheitel: "lulu_rig", bouncy: "lulu_rig_bouncy", avigail: "lulu_rig_avigail" }[q.hair || "sheitel"]; const g = old[f] || (old[f] = await L.loadAsync("/3d/assets/" + f + ".glb")); p = R.lookPerson(g.scene, g.animations, { outfit: o }, (ob, of) => { ob.userData.personKey = "luluPerson_" + (q.hair || "sheitel"); W.dress(ob, of); }); }
    else { const l = V.lookOf(o, { hair: q.hair || "sheitel" }).parts.map(x => x[0]).filter(x => !/^(job|jw):/.test(x)); await D.loadShapes(l, 1); await D.loadShapes(l, 0); p = N.newLulu(base.scene, base.animations, "luluPerson_" + (q.hair || "sheitel"), { outfit: o }, W.dress); await new Promise(s => setTimeout(s, 20)); p.doll.lod(q.lod || 0); }
    sc.add(p.obj); const n = Math.round((q.t || 0.4) * 30); ctx.camera = cam; ctx.view = null; cam.position.set(0, 1.2, 3); cam.lookAt(0, 1, 0); cam.updateMatrixWorld(); if (q.act) setTimeout(() => 0); 
    for (let i = 0; i < n; i++) { if (q.act && i === 4) p.act(q.act, q.dur || 0); if (q.walk) p.obj.position.z += q.walk / 30; cam.position.z = p.obj.position.z + 3; cam.updateMatrixWorld(); if (q.hand) p.hand = { ...q.hand, z: q.hand.z + p.obj.position.z }; p.update(1 / 30, { ...(q.pose || {}), walk: q.walk || 0 }); p.handOff(); p.obj.updateMatrixWorld(true); if (p.cloth) p.cloth(1 / 30, p.cw); }
    if (p.doll) p.doll.face(0, 8); if (p.doll) info.push([p.doll.level, p.doll.g.geo.index.count / 3 | 0, p.doll.look.parts.map(x => x[0]).join()]); if (J && J.tick) J.tick(p, 0.03); p.obj.updateMatrixWorld(true);
    (q.look || ["face", "body"]).forEach((c, x) => {
      let [yaw, up, y0, s] = CAMS[c] || CAMS.face, at = new THREE.Vector3(p.obj.position.x, y0, p.obj.position.z); if (c === "face" || c === "face2" || c === "head" || c === "ear" || c === "top") { const h = p.bones.Head; if (h) { const v = new THREE.Vector3().setFromMatrixPosition(h.matrixWorld); at.x = v.x; at.z = v.z; at.y = v.y + (y0 - 1.41); } }
      if (c === "handL" || c === "handR") { const lf = c === "handL", v = p.palm(new THREE.Vector3(), lf); at.copy(v); yaw = lf ? 1.35 : -1.35; up = 0.1; s = 0.3; }
      if (q.cam) { const m = q.cam; yaw = m[0]; up = m[1]; s = m[3]; if (m[2]) at.set(p.obj.position.x + (m[4] || 0), m[2], p.obj.position.z + (m[5] || 0)); }
      const d = s / 2 / Math.tan(13 * Math.PI / 180), cu = Math.cos(up); cam.aspect = 1; cam.updateProjectionMatrix(); cam.position.set(at.x + Math.sin(yaw) * d * cu, at.y + Math.sin(up) * d, at.z + Math.cos(yaw) * d * cu); cam.lookAt(at); cam.updateMatrixWorld(); sun.target.position.copy(at); sun.position.set(at.x + Math.sin(yaw + 0.7) * 5, 7, at.z + Math.cos(yaw + 0.7) * 5);
      const X = x * S, Y = (rows.length - 1 - y) * S; r.setViewport(X, Y, S - 2, S - 2); r.setScissor(X, Y, S - 2, S - 2); r.clear(); r.render(sc, cam);
    }); sc.remove(p.obj);
  } return { size: [cols * S, rows.length * S], info };
}; window.ready = 1;
</script>`;
async function open() {
    const srv = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/" || u === "/bench") { a.writeHead(200, { "Content-Type": "text/html" }); return a.end(PAGE); } const f = path.join(ROOT, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); } a.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(a); }); await new Promise(r => srv.listen(0, r));
    const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1200, height: 800 } }); p.on("pageerror", e => console.log("ERR", e.message, (e.stack || "").slice(0, 600))); p.on("console", m => { if (/error|warn/.test(m.type()) || /^\[|no jewels/.test(m.text())) console.log(m.text().slice(0, 500)); });
    await p.goto(`http://127.0.0.1:${srv.address().port}/`); await p.waitForFunction("window.ready", null, { timeout: 60000 }); return { p, b, srv, close: async () => { await b.close(); srv.close(); } };
}
module.exports = { open };
if (require.main === module) (async () => {
    const [out, rows, S] = [process.argv[2], JSON.parse(process.argv[3]), +(process.argv[4] || 320)], X = await open(), q = await X.p.evaluate(([r, s]) => window.go(r, s), [rows, S]); console.log(JSON.stringify(q.info)); await X.p.setViewportSize({ width: q.size[0], height: q.size[1] }); await X.p.screenshot({ path: out }); await X.close();
})().catch(e => { console.error(e); process.exit(1); });
