// node timeline.js ROOT cues.json|- out.json secs : what happens when, per frame (nothing drawn)
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const [, , ROOT, cues = "-", out = "tl.json", secs = "42"] = process.argv; const MT = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp" };
const { patch } = require("./patch.js");
(async () => {
  const srv = http.createServer((q, r) => { const f = ROOT + decodeURIComponent(q.url.split("?")[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } if (f.endsWith("look/corner.js")) d = patch(d.toString()); r.writeHead(200, { "content-type": MT[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(0); await new Promise(r => srv.on("listening", r));
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), pg = await b.newPage({ viewport: { width: 422, height: 195 }, deviceScaleFactor: 1 }); pg.on("pageerror", e => console.log("PAGE", String(e.stack).slice(0, 400)));
  await pg.addInitScript(c => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.CUES = c; }, cues === "-" ? null : JSON.parse(fs.readFileSync(cues)));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/3d/docs/story/look/corner.html?hold=1&clean=1&t=0&tier=low`); await pg.waitForFunction("window.READY", null, { timeout: 90000 });
  const rows = await pg.evaluate(async n => { oro.go(-1.15, .95, { speed: 1.15 }).then(() => oro.go(-1.1, -.9, { speed: 1 })).then(() => sitDown()); const R = []; for (let i = 0; i < n; i++) { step(1, 1 / 30, false); for (let j = 0; j < 8; j++) await null; const S = oro.rig.S, T = window.TALK(); R.push([+(i / 30).toFixed(3), +oro.obj.position.x.toFixed(3), +oro.obj.position.z.toFixed(3), +oro.sp.toFixed(3), +oro.ph.toFixed(3), +oro.sit.toFixed(3), +((mose.t * .42) % 1).toFixed(3), mose.busy === false ? 0 : 1, T ? T.i : -1, T ? +T.t.toFixed(3) : 0, T ? +T.end.toFixed(3) : 0, +S.foot.L.y.toFixed(3), +S.foot.R.y.toFixed(3), +oro.obj.rotation.y.toFixed(2)]); } return R; }, Math.round(+secs * 30));
  fs.writeFileSync(out, JSON.stringify(rows)); await b.close(); srv.close(); console.log("ok", rows.length);
})();
