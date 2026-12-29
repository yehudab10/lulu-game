// The band for somebody's ears: the page's own player (js/features/fivemin/band.js) with the page's own files, played into a file. One hand, four hundred, the roofs, the men, the end.
//   NODE_PATH=/opt/node-tools/node_modules scripts/testslot.sh node 3d/docs/next/five/sound/listen-band.js out.mp3 [name of a run, see RUN]        (needs ffmpeg)
const http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process"), { chromium } = require("playwright"), ROOT = path.resolve(__dirname, "../../../../.."), OUT = process.argv[2], WHAT = process.argv[3] || "all";
// [beat, word, …]; "secs": how long
const RUN = {
    all: { secs: 116, plan: [[0, "hands", 1], [8, "hands", 2], [16, "hands", 3], [32, "hands", 5], [48, "hands", 8], [64, "hands", 12], [79, "at", "street"], [79, "hands", 50], [95, "hands", 100], [111, "hands", 200], [127, "hands", 400], [149, "at", "boards"], [157, "at", "roof"], [157, "lift"], [184, "at", "street"], [186, "men", 0.3, 0.9], [190, "men", 0.7, 0.6], [194, "men", 1, 0], [200, "men", 0.8, -0.5], [205, "men", 0.3, -0.9], [208, "men", 0, -1], [207, "at", "hall"], [209, "finish"]] },
    verse: { secs: 40, from: 112, verse: true, plan: [[0, "hands", 400], [0, "at", "street"]] },
};
const STUB = { "/3d/js/core/ctx.js": "export const ctx = { paused: false };", "/3d/js/features/interiors/fx.js": "export const synth = () => window.__s || null;", "/3d/js/features/fivemin/talk.js": "export const speaking = () => null;", "/": "<!doctype html><title>x</title>" };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (STUB[u] != null) { r.setHeader("content-type", u === "/" ? "text/html" : "text/javascript"); return r.end(STUB[u]); } fs.readFile(path.join(ROOT, path.normalize(u)), (e, b) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader("content-type", u.endsWith(".js") ? "text/javascript" : "audio/mpeg"); r.end(b); }); });
const PLAY = async R => {
    const X = await import("/3d/js/features/fivemin/sound.js"), B = await import("/3d/js/features/fivemin/band.js"), SR = 32000, n0 = R.from || 0, ac = new OfflineAudioContext(2, R.secs * SR, SR), out = ac.createGain(); out.gain.value = 0.55; out.connect(ac.destination); window.__s = { ac, out };
    await B.load(); X.io.log = []; const b = B.band(), said = [], plan = R.plan.map(q => [...q]); b.verse = !!R.verse; const DT = 1 / 30; let most = 0;
    if (n0) { let i = 0; const g = X.io.get; X.io.get = () => null; b.start(); while (b.beat() < n0) b.update(DT); X.io.get = g; } else b.start();
    const step = async () => { while (plan.length && b.beat() >= n0 + plan[0][0] - 0.5) { const [t, w, ...a] = plan.shift(), r = b[w](...a); said.push([+(ac.currentTime).toFixed(2), w, ...a, r && typeof r === "object" ? r : ""]); } b.update(DT); await new Promise(r => setTimeout(r, 4)); most = Math.max(most, B.mem()); };
    for (let k = 1; k * DT < R.secs - 0.1; k++) ac.suspend(k * DT).then(async () => { await step(); ac.resume(); });
    await step(); const buf = await ac.startRendering(), a = buf.getChannelData(0), c = buf.getChannelData(1), o = new Int16Array(a.length * 2); for (let i = 0; i < a.length; i++) { o[2 * i] = Math.max(-1, Math.min(1, a[i])) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, c[i])) * 32767; }
    const u = new Uint8Array(o.buffer); let s = ""; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { pcm: btoa(s), log: X.io.log, said, most, beat: b.beat(), over: b.over };
};
(async () => {
    await new Promise(r => srv.listen(0, r)); const br = await chromium.launch(), page = await br.newPage(); page.on("console", m => console.log("page:", m.text())); page.on("pageerror", e => console.log("error:", e.message)); await page.goto(`http://localhost:${srv.address().port}/`);
    const R = await page.evaluate(`(${PLAY})(${JSON.stringify(RUN[WHAT])})`); await br.close(); srv.close(); fs.writeFileSync(OUT + ".raw", Buffer.from(R.pcm, "base64")); for (const q of R.said) console.log(q.map(v => (typeof v === "object" ? JSON.stringify(v) : v)).join(" ")); console.log(R.log.length, "pieces played,", (R.most / 1e6).toFixed(1), "MB unpacked at most, over:", R.over); fs.writeFileSync(OUT + ".json", JSON.stringify(R.log));
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "s16le", "-ar", "32000", "-ac", "2", "-i", OUT + ".raw", "-ar", "44100", "-b:a", "192k", OUT]); fs.unlinkSync(OUT + ".raw");
})();
