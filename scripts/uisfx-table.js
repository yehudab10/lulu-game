#!/usr/bin/env node
// Render every UI sound (3d/js/core/uisfx.js) offline in headless Chromium (OfflineAudioContext, through the same
// UI bus → sfx bus → master gains the game uses) and measure it: peak dBFS, DC offset, the first / last samples
// (a click = a non-zero edge), audible length, and the fundamental of its loudest 40 ms (autocorrelation).
// Prints a markdown table (for 3d/docs/next/ci-uisound.md) and exits 1 if a sound breaks the spec.
//   NODE_PATH=/opt/node-tools/node_modules node scripts/uisfx-table.js
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..");
const TYPES = { ".js": "text/javascript", ".html": "text/html" };

const PAGE = `<!doctype html><script type="importmap">{ "imports": { "three": "/3d/vendor/three/build/three.module.min.js",
  "three/addons/": "/3d/vendor/three/examples/jsm/" } }</script><body>`;

(async () => {
    const srv = http.createServer((req, res) => {
        const u = decodeURIComponent(req.url.split("?")[0]);
        if (u === "/") { res.writeHead(200, { "content-type": "text/html" }); return res.end(PAGE); }
        const f = path.join(ROOT, u);
        if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
        fs.createReadStream(f).pipe(res);
    }).listen(0);
    const port = srv.address().port;
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${port}/`);
    const { rows, horn } = await page.evaluate(async () => {
        const U = await import("/3d/js/core/uisfx.js");
        const { UI_LEVEL } = await import("/3d/js/audio.js");
        const SR = 48000, out = [];
        for (const name of U.UI_SOUNDS) {
            const ac = new OfflineAudioContext(1, SR * 1.2, SR);
            const ui = ac.createGain(), sfx = ac.createGain(), master = ac.createGain();
            ui.gain.value = UI_LEVEL; sfx.gain.value = 0.8; master.gain.value = 0.9;       // (audio.js's levels)
            ui.connect(sfx).connect(master).connect(ac.destination);
            const end = U.renderUi(ac, ui, name, { k: 0.5 });
            const d = (await ac.startRendering()).getChannelData(0);
            let peak = 0, sum = 0, first = -1, last = -1;
            for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; sum += d[i]; }
            const thr = peak * 0.003;                        // −50 dB under its own peak = "audible"
            for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > thr) { if (first < 0) first = i; last = i; }
            // the loudest 40 ms window → autocorrelation pitch (80 Hz … 4 kHz)
            const W = Math.round(SR * 0.04); let best = 0, bi = 0;
            for (let i = 0; i + W < d.length; i += 240) { let e = 0; for (let j = 0; j < W; j += 4) e += d[i + j] * d[i + j]; if (e > best) { best = e; bi = i; } }
            let lagBest = 0, cBest = -1;
            for (let lag = Math.floor(SR / 4000); lag <= Math.floor(SR / 80); lag++) {
                let c = 0, n0 = 0, n1 = 0;
                for (let j = 0; j < W - lag; j++) { c += d[bi + j] * d[bi + j + lag]; n0 += d[bi + j] ** 2; n1 += d[bi + j + lag] ** 2; }
                c /= Math.sqrt(n0 * n1) || 1;
                if (c > cBest + 0.02) { cBest = c; lagBest = lag; }
            }
            out.push({ name, peakDb: 20 * Math.log10(peak || 1e-9), dc: sum / d.length, edge0: Math.abs(d[0]), edgeEnd: Math.abs(d[d.length - 1]),
                start: first / SR, len: (last - first) / SR, built: end, f0: cBest > 0.6 ? SR / lagBest : 0, tonal: cBest });
        }
        // the reference: the car horn as audio.js builds it (two squares → lowpass 1800 → 0.16 → sfx 0.8 → master 0.9)
        const hc = new OfflineAudioContext(1, SR * 0.4, SR);
        const g = hc.createGain(); g.gain.value = 0.16 * 0.8 * 0.9; g.connect(hc.destination);
        const lp = hc.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; lp.connect(g);
        for (const f of [415, 523]) { const o = hc.createOscillator(); o.type = "square"; o.frequency.value = f; o.connect(lp); o.start(0); }
        const hd = (await hc.startRendering()).getChannelData(0); let hp = 0; for (const v of hd) hp = Math.max(hp, Math.abs(v));
        return { rows: out, horn: 20 * Math.log10(hp) };
    });
    await browser.close(); srv.close();
    const NOTE = f => { if (!f) return "noise"; const n = Math.round(12 * Math.log2(f / 440)) + 69; return "C C# D D# E F F# G G# A A# B".split(" ")[n % 12] + (Math.floor(n / 12) - 1); };
    let bad = 0;
    console.log("| sound | pitch (Hz · note) | audible length | peak dBFS | DC | edges | ok |");
    console.log("|---|---|---|---|---|---|---|");
    for (const r of rows) {
        const jingle = /^(reward|start|chaching|doorIn|doorOut|plaque|msg|ping)$/.test(r.name);
        const ok = r.peakDb <= -6 && Math.abs(r.dc) < 1e-3 && r.edge0 < 1e-4 && r.edgeEnd < 1e-4 && r.len >= 0.025 && r.len <= (jingle ? 0.42 : 0.26);
        if (!ok) bad++;
        console.log(`| ${r.name} | ${r.f0 && r.f0 < 3000 ? Math.round(r.f0) + " · " + NOTE(r.f0) : "noise / chord"} | ${Math.round(r.len * 1000)} ms | ${r.peakDb.toFixed(1)} | ${r.dc.toExponential(1)} | ${r.edge0.toExponential(0)} / ${r.edgeEnd.toExponential(0)} | ${ok ? "✓" : "✗"} |`);
    }
    const loud = Math.max(...rows.map(r => r.peakDb));
    console.log(`\nReference: the car horn peaks at ${horn.toFixed(1)} dBFS; the loudest UI sound at ${loud.toFixed(1)} dBFS.`);
    if (loud > horn - 3) { console.error("a UI sound is within 3 dB of the horn"); bad++; }
    if (bad) { console.error(`${bad} sound(s) outside the spec`); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
