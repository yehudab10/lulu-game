#!/usr/bin/env node
// 🎡 The contact sheet of what she can build (features/works): N random rides (or buildings) on one picture, rendered alone on a
// bare page — LOOK at it after every change to the kit.
//   node scripts/works-sheet.js [rides|buildings] [--n 24] [--seed 1] [--u 0.45] [--night] [--only move=drop,theme=pickle] [--each move|theme|kind] [--out file.jpg]
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf("--" + k); return i < 0 ? d : A[i + 1] && !A[i + 1].startsWith("--") ? A[i + 1] : true; };
const root = path.join(__dirname, ".."), what = A[0] && !A[0].startsWith("--") ? A[0] : "rides", out = path.resolve(opt("out", "works-sheet.jpg"));
const Q = { what, n: +opt("n", 24), seed: +opt("seed", 1), u: +opt("u", 0.45), night: !!opt("night", false), only: String(opt("only", "")), each: String(opt("each", "")), cols: +opt("cols", 6), w: +opt("w", 320), h: +opt("h", 230) };
const MIME = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".woff2": "font/woff2" };
const HTML = `<!doctype html><body style="margin:0;background:#222"><script type="importmap">{"imports":{"three":"/3d/vendor/three/build/three.module.min.js","three/addons/":"/3d/vendor/three/examples/jsm/"}}</script><script type="module">import("/scripts/lib/works-sheet-page.js").then(m => m.draw(${JSON.stringify(Q)})).then(r => { window.__done = r; }).catch(e => { window.__done = { err: String(e.stack || e) }; });</script>`;
(async () => {
    const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") { s.setHeader("content-type", "text/html"); return s.end(HTML); } const f = path.join(root, u); if (!f.startsWith(root) || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader("content-type", MIME[path.extname(f)] || "application/octet-stream"); fs.createReadStream(f).pipe(s); });
    await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: Q.cols * Q.w, height: Math.ceil(Q.n / Q.cols) * Q.h } }); p.on("console", m => console.log("page:", m.text())); p.on("pageerror", e => console.log("page error:", e.message));
    await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.__done, null, { timeout: 180000 }); const r = await p.evaluate(() => window.__done); if (r.err) { console.error(r.err); process.exitCode = 1; } else { await p.screenshot({ path: out, type: "jpeg", quality: 88 }); console.log(out); if (r.log) console.log(r.log); }
    await b.close(); srv.close();
})();
