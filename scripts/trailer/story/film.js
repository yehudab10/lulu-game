#!/usr/bin/env node
// STORY=<checkout with the story's look> node film.js <shot> <outdir> [every nth frame | f1,f2,…] [w] [h]   → <outdir>/<shot>/00000.jpg …
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), ROOT = process.env.STORY, MT = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".webp": "image/webp", ".json": "application/json", ".css": "text/css" };
(async () => {
    const [, , shot, out, pick = "1", w = "1920", h = "804"] = process.argv, dir = path.join(out, shot); fs.mkdirSync(dir, { recursive: true });
    const srv = http.createServer((q, r) => { const f = decodeURIComponent(q.url.split("?")[0]), p = f.startsWith("/t/") ? path.join(__dirname, f.slice(3)) : path.join(ROOT, f); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MT[path.extname(p)] || "application/octet-stream" }); r.end(d); }); }).listen(0); await new Promise(r => srv.on("listening", r));
    const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), pg = await b.newPage({ viewport: { width: +w, height: +h } }); pg.on("pageerror", e => console.log("PAGE", String(e.stack).slice(0, 500))); pg.on("console", m => m.type() === "error" && !/404/.test(m.text()) && console.log(m.text().slice(0, 600)));
    await pg.addInitScript(() => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; }); const t0 = Date.now(); await pg.goto(`http://127.0.0.1:${srv.address().port}/t/stage.html?shot=${shot}&w=${w}&h=${h}${process.env.Q || ""}`); await pg.waitForFunction("window.READY", null, { timeout: 170000 });
    const n = await pg.evaluate("SHOT.n"), L = pick.includes(",") || pick.startsWith("=") ? pick.replace("=", "").split(",").map(Number).filter(i => i < n) : Array.from({ length: Math.ceil(n / +pick) }, (_, i) => i * +pick); const t1 = Date.now();
    for (const i of L) { await pg.evaluate(i => SHOT.frame(i), i); await pg.screenshot({ path: `${dir}/${String(i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 95 }); }
    console.log(shot, n, "frames; ready", ((t1 - t0) / 1000).toFixed(0), "s,", ((Date.now() - t1) / 1000 / L.length).toFixed(2), "s a frame"); await b.close(); srv.close();
})();
