// 📏 What the open world weighs while a chapter is on, three ways (ci/story-engine): asleep / let go inside the page / another page.
//   node scripts/story/measure.js            → smoke-shots/story-measure.json + the table (about 2 min). No graphics chip here: MB are exact or
//   the process's own, seconds only compare with each other. Plays the PACK, as a player's browser does, with Pages' 10-minute cache.
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "../.."), MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json" };
const TIER = process.env.TIER || "low";
// (the third way's stand-in for a chapter: three.js and a plain ground)
const PLAIN = `<!DOCTYPE html><canvas id=c></canvas><script type="importmap">{"imports":{"three":"./vendor/three/build/three.module.min.js"}}</script><script type="module">
import * as T from "three"; const r = new T.WebGLRenderer({ canvas: c }), s = new T.Scene(), k = new T.PerspectiveCamera(); s.add(new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshStandardMaterial()), new T.HemisphereLight()); k.position.z = 5; r.render(s, k); window.READY = performance.now();</script>`;
const HOOK = () => { const P = WebGL2RenderingContext.prototype, M = window.__mem = { tex: new Map(), buf: new Map() }, bind = new Map(); let unit = 0; const w = (f, g) => { const o = P[f]; P[f] = function (...a) { g(a); return o.apply(this, a); }; }, T = t => bind.get(unit + ":" + (t >= 0x8515 && t <= 0x851a ? 0x8513 : t));
  const B = f => ({ 0x881a: 8, 0x8814: 16, 0x8229: 1, 0x822b: 2, 0x9279: 1, 0x9278: 1, 0x83f3: 1, 0x8c4f: 1, 0x93b0: 1, 0x93d0: 1, 0x8e8c: 1, 0x8e8d: 1 }[f] || 4);
  w("activeTexture", a => { unit = a[0]; }); w("bindTexture", a => bind.set(unit + ":" + a[0], a[1])); w("texStorage2D", a => { const x = T(a[0]); if (x) M.tex.set(x, a[3] * a[4] * B(a[2]) * (a[1] > 1 ? 1.333 : 1) * (a[0] === 0x8513 ? 6 : 1)); });
  w("texImage2D", a => { if (a[1]) return; const s = a[a.length - 1], W = a.length > 6 ? a[3] : s && s.width, H = a.length > 6 ? a[4] : s && s.height, x = T(a[0]); if (x && W) M.tex.set(x, W * H * B(a[2])); }); w("deleteTexture", a => M.tex.delete(a[0]));
  const cur = {}; w("bindBuffer", a => { cur[a[0]] = a[1]; }); w("bufferData", a => M.buf.set(cur[a[0]], typeof a[1] === "number" ? a[1] : a[1].byteLength)); w("deleteBuffer", a => M.buf.delete(a[0]));
  M.sum = m => [...m.values()].reduce((a, b) => a + b, 0) / 1048576; };
/** Every browser process we started: { renderer, gpu } in MB (its own share: PSS). */
const procs = root => { const out = { renderer: 0, gpu: 0 }, rows = execFileSync("ps", ["-eo", "pid,ppid,args"]).toString().split("\n").map(l => /^\s*(\d+)\s+(\d+)\s+(.*)/.exec(l)).filter(Boolean), kids = new Set([root]); for (let n = 0; n < 4; n++) for (const r of rows) if (kids.has(+r[2])) kids.add(+r[1]);
  for (const r of rows) { if (!kids.has(+r[1])) continue; const k = /--type=renderer/.test(r[3]) ? "renderer" : /--type=gpu/.test(r[3]) ? "gpu" : null; if (!k) continue; try { out[k] += +/^Pss:\s+(\d+)/m.exec(fs.readFileSync(`/proc/${r[1]}/smaps_rollup`, "utf8"))[1] / 1024; } catch (e) { /* gone */ } } return out; };
(async () => {
  const srv = http.createServer((q, s) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/3d/plain.html") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end(PLAIN); } if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Cache-Control": "max-age=600" }); fs.createReadStream(f).pipe(s); });
  await new Promise(r => srv.listen(0, "127.0.0.1", r)); const base = `http://127.0.0.1:${srv.address().port}/3d/`;
  const server = await chromium.launchServer(), b = await chromium.connect(server.wsEndpoint()), pid = server.process().pid, c = await b.newContext({ viewport: { width: 844, height: 390 } }); await c.addInitScript(HOOK);
  await c.addInitScript(q => { if (!localStorage.lulu3dSave) { localStorage.lulu3dSave = JSON.stringify({ settings: { quality: q } }); localStorage.luluSaveV2 = JSON.stringify({ totalCoins: 50, ownedSkins: ["pink"], selectedSkin: "pink", mpName: "Test", cruiseUnlocked: true, cruisePlayed: true }); } }, TIER);
  const p = await c.newPage(), cdp = await c.newCDPSession(p), R = { tier: TIER, rows: {} }, sleep = ms => new Promise(r => setTimeout(r, ms)); const errs = []; p.on("pageerror", e => errs.push(String(e).slice(0, 200)));
  const mem = async name => { await sleep(1500); await cdp.send("HeapProfiler.enable"); for (let i = 0; i < 3; i++) await cdp.send("HeapProfiler.collectGarbage"); await sleep(500); const m = await p.evaluate(() => ({ tex: __mem.sum(__mem.tex), buf: __mem.sum(__mem.buf) })), h = await cdp.send("Runtime.getHeapUsage"), q = procs(pid);
    R.rows[name] = { tex: Math.round(m.tex), buf: Math.round(m.buf), heap: Math.round(h.usedSize / 1048576), arrays: Math.round((h.backingStorageSize || 0) / 1048576), page: Math.round(q.renderer), card: Math.round(q.gpu) }; console.log(name.padEnd(46), JSON.stringify(R.rows[name])); };
  const title = async () => { const t = Date.now(); await p.waitForFunction(() => window.__lulu3d && __lulu3d.state === "title", null, { timeout: 240000 }); return (Date.now() - t) / 1000; };
  const go = async u => { const t = Date.now(); await p.goto(base + u, { waitUntil: "commit" }); return t; };
  let t = await go(""); await title(); R.cold = (Date.now() - t) / 1000; await sleep(8000); await mem("title");
  await p.evaluate(() => { __lulu3d.startRun({ mode: "cruise" }); }); await p.waitForFunction(() => __lulu3d.state === "footRun", null, { timeout: 60000 }).catch(() => {}); await sleep(6000); await mem("her street (after ▶ PLAY)");
  await p.evaluate(() => { __lulu3d.endRun("quit"); __lulu3d.setState("title"); }); await sleep(2000); await mem("1. asleep: title again, world kept");
  R.drop = await p.evaluate(async () => { const { ctx, renderer } = __lulu3d, geo = new Set(), mat = new Set(), tex = new Set(); ctx.hold = true; const t0 = performance.now();
    ctx.scene.traverse(o => { if (o.geometry) geo.add(o.geometry); for (const m of [].concat(o.material || [])) { mat.add(m); for (const k in m) if (m[k] && m[k].isTexture) tex.add(m[k]); } if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } });
    for (const x of [...geo, ...tex, ...mat]) x.dispose(); window.__back = () => { const t = performance.now(); ctx.hold = false; renderer.render(ctx.scene, ctx.camera); renderer.getContext().finish(); return performance.now() - t; }; return performance.now() - t0; });
  await mem("2. let go in the page (card only)"); R.dropBack = await p.evaluate(() => window.__back()); await sleep(1500); await mem("2. …and back");
  t = await go("plain.html"); await p.waitForFunction(() => window.READY); R.toPlain = (Date.now() - t) / 1000; await mem("3. another page (three.js + a ground)");
  t = await go(""); await title(); R.back = (Date.now() - t) / 1000; await sleep(8000); await mem("3. …and back: title");
  R.errs = errs; console.log(JSON.stringify({ ...R, rows: undefined })); fs.mkdirSync(path.join(ROOT, "smoke-shots"), { recursive: true }); fs.writeFileSync(path.join(ROOT, `smoke-shots/story-measure-${TIER}.json`), JSON.stringify(R, null, 1)); await b.close(); await server.close(); srv.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
