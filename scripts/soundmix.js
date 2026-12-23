#!/usr/bin/env node
// 🔊 THE SOUND MIX, side by side: every synthesized sound of the game rendered offline through the game's own graph (its feature's
// gain → the shared bus → master → the safety limiter), then measured: loudness (the loudest 0.4 s, K-weighted as LUFS), peak, length.
//   node scripts/soundmix.js [--json]        a table, loudest first; what's far off its KIND's band is marked, and exits 1
// The game's page runs with an OfflineAudioContext for an ear (window.__lulu3dAC, audio.js) and a clock of ours: one sound every 3 s.
// Music + the recorded voice are files: not in here (their levels: audio.js › setMusic, hustle/voice.js › VOICE.vol).
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), T = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
// where the sounds are: every exported function of these files …
const FILES = ["audio.js:sfx", "features/town/sfx.js", "features/hustle/sfx.js", "features/law/sfx.js", "features/atmos/sfx.js", "features/memory/sfx.js", "features/shabbos/sfx.js", "features/journey/sfx.js", "features/parking/sfx.js", "features/garage/sound.js:sfx",
  // … and the methods of these `sfx` objects
  "features/timessq/sfx.js#sfx", "features/streets/common.js#sfx", "features/roadevents/common.js#sfx", "features/heist/common.js#sfx", "features/cameos/common.js#sfx", "features/dina/common.js#sfx", "features/play/common.js#sfx", "features/community/common.js#sfx", "features/interiors/fx.js#sfx", "features/coneypark/kit.js:sfx", "features/broadway/sound.js:laughter,applause,crowdLaugh"];
// what they're called with where the default says nothing (a list = one row each); null = not a sound (or a loop's off switch)
const ARGS = { "audio.sfxFoley": ["click", "clink", "thud", "crunch", "snore", "squeak", "splash", "slurp", "beep", "whoosh", "honk", "burp", "bark", "pop"], "audio.sfxCarDoor": ["open", "shut"], "audio.sfxHorn": [true], "audio.sfxCloseCall": [2], "audio.sfxLand": [0.3, 1], "audio.sfxCrash": [0.5, 1],
  "law.sirenUpdate": null, "law.sirenOff": null, "law.pin": [2], "law.work": [2], "law.blip": ["cop"], "law.rotorThump": [1], "law.boom": [1], "atmos.rainLoop": null, "atmos.rainInfo": null, "atmos.propLoop": null, "atmos.hush": null, "atmos.thunder": [0.3, 1], "town.rumble": null, "town.rumbleStop": null, "town.tune": null,
  "journey.setVolume": null, "dina.tone": null, "broadway.laughter": null, "broadway.applause": null, "broadway.crowdLaugh": null, "streets.hiss": null, "streets.geyser": null, "streets.scrape": null, "parking.tone": null, "parking.notes": null, "roadevents.siren": null };
// THE BANDS (LUFS; the music under it all is about -24): the few BIG moments may be as loud as they like up to -14; everything else
// stays under -26.5, and over -50 unless it is meant to be a whisper (TINY: a key, a tick, a step).
const BIG = /^(audio\.(sfxHorn|sfxCrash|sfxSiren)|atmos\.thunder|\w+\.(sfxExplosion|explosion|boom)|heist\.siren|cameos\.boom|roadevents\.crunch|timessq\.midnight|memory\.honk|dina\.schoolBell)/, TINY = /\.(step|tick|click|sfxClick|clap|type|rotorThump|prompt|move|plop|shutter|wrench|blip|hop|pickUp|sfxWhiff|buzz|feathers|babble)\b/;
const off = r => (r.s === 0 ? "silent" : r.lufs > (BIG.test(r.n) ? -14 : -26.5) ? "too loud" : r.lufs < -50 && !TINY.test(r.n) ? "too quiet" : r.peak > -1.5 ? "clips" : "");
(async () => {
  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 320, height: 180 } });
  await c.route(/workers\.dev|fonts\.|\.mp3/, r => r.abort()); await c.routeWebSocket(/workers\.dev/, w => w.close());
  await c.addInitScript(() => {
    localStorage.setItem("lulu3dSave", JSON.stringify({ settings: { quality: "low" } }));
    const SR = 24000, ac = new OfflineAudioContext(1, SR * 3 * 330, SR); let t = 0;
    Object.defineProperty(ac, "state", { get: () => "running" }); Object.defineProperty(ac, "currentTime", { get: () => t }); ac.resume = async () => {}; ac.suspend = async () => {};
    window.__lulu3dAC = ac; { const P = AudioScheduledSourceNode.prototype, s0 = P.start, B = AudioBufferSourceNode.prototype, b0 = B.start; P.start = function (...a) { return s0.apply(this, a.length ? a : [t]); }; B.start = function (...a) { return b0.apply(this, a.length ? a : [t]); }; } window.__at = x => { t = x; }; window.AudioContext = class { constructor() { window.__more = (window.__more || 0) + 1; throw new Error("a second AudioContext"); } };
  });
  const p = await c.newPage(); p.on("pageerror", e => console.error("page:", String(e).slice(0, 160)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/3d/?src=1`); await p.waitForFunction(() => window.__lulu3d && window.__lulu3d.state === "title", null, { timeout: 90000 });
  const rows = await p.evaluate(async ({ FILES, ARGS }) => {
    const A = await import("/3d/js/audio.js"), ctx = window.__lulu3d.ctx, S = [], SR = 24000; A.unlockAudio(); A.updateEngine(0, 0, 0, 0, false, false); ctx.hold = true;       // (the game stands still: only we make noise)
    if (ctx.timessq) ctx.timessq.in = () => true;
    for (const F of FILES) {
      const [f, obj] = F.split("#"), [file, pre] = f.split(":"), M = await import("/3d/js/" + file), id = file === "audio.js" ? "audio" : file.split("/")[1], src = obj ? M[obj] : M;
      for (const k of Object.keys(src)) { if (typeof src[k] !== "function" || (pre && !pre.split(",").some(x => k.startsWith(x)))) continue; const a = ARGS[id + "." + k]; if (a === null) continue; for (const x of a || [undefined]) S.push([id + "." + k + (a && a.length > 1 ? `(${x})` : ""), () => (x === undefined ? src[k]() : src[k](x))]); }
    }
    const { ui, UI_SOUNDS } = await import("/3d/js/core/uisfx.js").catch(() => ({})); const U = await import("/3d/js/core/uisfx.js");
    for (const n of UI_SOUNDS || []) S.push(["ui." + n, () => { const o = A.uiOut(); if (o) U.renderUi(window.__shift(3 * i0), o.bus, n, { k: 0.5 }); }]);
    // (renderUi builds at t = 0.01: a context that adds our time)
    let i0 = 0; window.__shift = at => { const ac = window.__lulu3dAC, sh = x => { for (const m of ["setValueAtTime", "linearRampToValueAtTime", "exponentialRampToValueAtTime"]) { const g = x[m].bind(x); x[m] = (v, t) => g(v, t + at); } const s = x.setTargetAtTime.bind(x); x.setTargetAtTime = (v, t, k) => s(v, t + at, k); return x; };
      return new Proxy(ac, { get: (o, k) => { const v = o[k]; if (k === "currentTime") return 0; if (typeof v !== "function") return v; return (...a) => { const n = v.apply(o, a); if (n && n.connect) { for (const q of ["frequency", "gain", "Q", "detune", "playbackRate", "delayTime"]) if (n[q] && n[q].setValueAtTime) sh(n[q]); if (n.start) { const s = n.start.bind(n), e = n.stop.bind(n); n.start = (t = 0, ...r) => s(t + at, ...r); n.stop = (t = 0) => e(t + at); } } return n; }; } }); };
    const bad = [];
    for (let i = 0; i < S.length; i++) { i0 = i; window.__at(3 * i + 0.05); try { const r = S[i][1](); if (r && r.catch) r.catch(() => {}); } catch (e) { bad.push(S[i][0] + ": " + String(e.message).slice(0, 80)); } await null; if (S[i][0].startsWith("audio.sfxHorn")) { window.__at(3 * i + 1.2); A.sfxHorn(false); } }
    const d = (await window.__lulu3dAC.startRendering()).getChannelData(0);
    // K-weighting (BS.1770) at any rate: a high shelf, then a high pass
    const bq = (b0, b1, b2, a1, a2) => x => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
    const shelf = (() => { const G = 3.99984, f = 1681.97, Q = 0.70717, K = Math.tan(Math.PI * f / SR), Vh = 10 ** (G / 20), Vb = Vh ** 0.49966, a0 = 1 + K / Q + K * K; return bq((Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0); })();
    const high = (() => { const f = 38.1355, Q = 0.50033, K = Math.tan(Math.PI * f / SR), a0 = 1 + K / Q + K * K; return bq(1, -2, 1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0); })();
    const out = S.map(([n], i) => { const x = d.subarray(3 * i * SR, 3 * (i + 1) * SR); let peak = 0, a = -1, z = 0; for (let k = 0; k < x.length; k++) { const v = Math.abs(x[k]); if (v > peak) peak = v; if (v > 0.002) { if (a < 0) a = k; z = k; } }
      const y = high(shelf(x)), W = Math.round(0.4 * SR); let s = 0, best = 0; for (let k = 0; k < y.length; k++) { s += y[k] * y[k]; if (k >= W) s -= y[k - W] * y[k - W]; if (s > best) best = s; }
      return { n, lufs: best > 0 ? +(-0.691 + 10 * Math.log10(best / W)).toFixed(1) : -99, peak: peak > 0 ? +(20 * Math.log10(peak)).toFixed(1) : -99, s: a < 0 ? 0 : +((z - a) / SR).toFixed(2) }; });
    return { out, bad, more: window.__more || 0 };
  }, { FILES, ARGS });
  await b.close(); srv.close();
  const L = rows.out.sort((x, y) => y.lufs - x.lufs);
  if (process.argv.includes("--json")) console.log(JSON.stringify(L)); else { console.log("| sound | loudness, LUFS | peak, dB | length, s |\n|---|--:|--:|--:|"); for (const r of L) console.log(`| ${off(r) ? "⚠️ " : ""}${r.n}${off(r) ? ` (${off(r)})` : ""} | ${r.lufs} | ${r.peak} | ${r.s} |`); }
  if (rows.bad.length) console.error("didn't play: " + rows.bad.join(" · ")); if (rows.more) console.error(`${rows.more} more AudioContext(s) were asked for`);
  const W = L.filter(off); if (W.length || rows.bad.length || rows.more) { console.error(`${W.length} out of their band: ${W.map(r => `${r.n} ${r.lufs} (${off(r)})`).join(", ")}`); process.exit(1); }
  console.error(`${L.length} sounds, each in its band; one AudioContext`);
})().catch(e => { console.error(e); process.exit(1); });
