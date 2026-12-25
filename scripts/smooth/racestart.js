// 🏁 What a friends' race costs at its start (ci/polish-engine): two real pages on the LOCAL relay, the lobby, the host picks Race.
//   node scripts/smooth/racestart.js [--tier medium] [--runs 1] [--query "&…"] [--out f.json] [--enable all|party,atmos,play]
// Per page: every frame ≥ 250 ms from the lobby to 12 s after GO (what state, how much of it waited for shaders), the longest
// time it sent nothing, how many programs it linked, how late its GO was, and whether the host changed.
// Software drawing: the seconds are this machine's; compare only with another run here.
const fs = require("fs"), http = require("http"), path = require("path");
const { chromium } = require("playwright");
const { WHO } = require("./programs.js");
const { startRelay } = require("../lib/party3d.js");
const ROOT = path.resolve(__dirname, "../.."), arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const TIER = arg("tier", "medium"), RUNS = +arg("runs", 1), Q = arg("query", ""), OUT = arg("out", ""), V = process.argv.includes("--v"), EN = arg("enable", "party,atmos,play");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const serve = () => new Promise(r => { const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); }
  a.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Cache-Control": "max-age=600" }); fs.createReadStream(f).pipe(a); }); s.listen(0, "127.0.0.1", () => r(s)); });

const PROBE = ({ s2, s3 }) => {
  localStorage.setItem("luluSaveV2", JSON.stringify(s2)); localStorage.setItem("lulu3dSave", JSON.stringify(s3));
  const M = window.__rs = { progs: [], frames: [], sends: [], links: 0, wait: 0, waits: {}, host: [] };
  const P = WebGL2RenderingContext.prototype;
  const link = P.linkProgram; P.linkProgram = function (p) { M.links++; M.progs.push([performance.now(), p, M.inFrame ? 1 : 0, (new Error().stack.match(/js\/[\w\/]+\.js:\d+/g) || []).slice(0, 3).join(" < ")]); return link.apply(this, arguments); };
  for (const f of ["getProgramParameter", "getShaderParameter", "getProgramInfoLog", "getShaderInfoLog", "getActiveUniform", "getUniformLocation"]) { const o = P[f]; P[f] = function (a, b) { const t = performance.now(); try { return o.apply(this, arguments); } finally { const d = performance.now() - t; M.wait += d; const k = f + (f === "getProgramParameter" ? ":" + b : ""); M.waits[k] = (M.waits[k] || 0) + d; } }; }
  const send = WebSocket.prototype.send; WebSocket.prototype.send = function () { M.sends.push(performance.now()); return send.apply(this, arguments); };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(ts => {
    const L = window.__lulu3d, t0 = performance.now(), w0 = M.wait, l0 = M.links, st = L && L.ctx ? L.ctx.state : "";
    try { cb(ts); } finally {
      const t1 = performance.now(), N = L && L.ctx && L.ctx.party && L.ctx.party._debug;
      M.frames.push([t0, t1 - t0, M.wait - w0, M.links - l0, st, L && L.ctx ? L.ctx.state : ""]);
      if (N) { const h = L.ctx.party.hostUid || (N.N && N.N.host) || ""; if (!M.host.length || M.host[M.host.length - 1][1] !== h) M.host.push([t1, h]); }
    }
  });
};
(async () => {
  const server = await serve(), relay = await startRelay(), base = `http://127.0.0.1:${server.address().port}/3d/?test&enable=${EN}&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00&mpurl=${encodeURIComponent(relay.url)}${Q}`;
  const all = [];
  for (let run = 0; run < RUNS; run++) {
    const browsers = [];          // (one browser each: two pages of one browser share a graphics process, and each waits for the other's work: no phone does)
    const launch = async () => { const b = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--enable-precise-memory-info"] }); browsers.push(b); return b; };
    const open = async (name, query, skin) => {
      const page = await (await launch()).newPage({ viewport: { width: 844, height: 390 } });
      page.on("pageerror", e => console.log(name, "PAGE ERROR", String(e).slice(0, 300)));
      page.on("console", m => { if (m.type() === "error" && !/fonts|ERR_|Failed to load|net::/.test(m.text())) console.log(name, m.text().slice(0, 300)); });
      await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
      await page.addInitScript(PROBE, { s2: { totalCoins: 300, ownedSkins: ["pink", skin], selectedSkin: skin, mpName: name, cruiseUnlocked: true, cruisePlayed: true }, s3: { best: 1000, settings: { quality: TIER, vibration: true, steerSens: 1, tv: "off", hud: 1, hudMode: "full", chatter: "normal" }, f: { meta: { tutorialDone: true } } } });
      await page.goto(base + query);
      const g = code => page.evaluate(`(() => { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return (${code}); })()`);
      const until = async (code, ms = 240000) => { const cap = Date.now() + ms; while (Date.now() < cap) { try { if (await g(`!!(${code})`)) return true; } catch (e) { /* booting */ } await sleep(200); } console.log(name, "TIMED OUT:", code, await g("ctx.state").catch(() => "?")); return false; };
      return { name, page, g, until };
    };
    const A = await open("Kugel Kid", "", "gold");
    await A.until(`L3.state === "title"`);
    await A.g(`(ctx.party.hostParty(), true)`); await A.until(`ctx.state === "partyLobby" && ctx.party.connected`);
    const B = await open("Babka Baron", "&party=" + await A.g(`ctx.party.code`), "red");
    await B.until(`ctx.state === "partyLobby" && ctx.party.connected && ctx.party.host`);
    await A.until(`ctx.party.players.length === 2`);
    await sleep(4000);
    if (process.argv.includes("--roam")) {          // (the race the group votes for while everybody walks and drives about: the lobby's start is only the way there)
      await A.g(`(document.querySelector("#pt_act_roam") || { click() {} }).click()`); await sleep(500); await A.g(`(document.querySelector("#pt_go").click(), true)`);
      for (const p of [A, B]) await p.until(`(ctx.party._debug.N.A || {}).k === "roam" && ["playing", "footRun"].includes(ctx.state)`); await sleep(9000);
    }
    for (const p of [A, B]) p.at = await p.g(`performance.now()`);
    for (const p of [A, B]) p.links0 = await p.g(`window.__rs.links`);
    if (process.argv.includes("--roam")) { await A.g(`(ctx.party._debug.start("race", { fromRoam: 1 }), true)`); for (const p of [A, B]) { await p.until(`(ctx.party._debug.N.A || {}).k === "race"`); await p.until(`ctx.state === "playing" && ctx.party._debug.P.goAt`); } }
    else {
    await A.g(`(document.querySelector("#pt_act_race") || { click() {} }).click()`); await sleep(500);
    await A.g(`(document.querySelector("#pt_go").click(), true)`);
    for (const p of [A, B]) await p.until(`ctx.state === "playing" && ctx.party._debug.P.goAt`);
    }
    await sleep(12000);
    const row = [];
    for (const p of [A, B]) {
      const M = await p.g(`(({ progs, ...x }) => x)(window.__rs)`), go = await p.g(`ctx.party._debug.P.goAt`), end = await p.g(`performance.now()`);
      const fr = M.frames.filter(f => f[0] >= p.at), se = [p.at, ...M.sends.filter(x => x > p.at), end];
      let gap = 0, gapAt = 0; for (let i = 1; i < se.length; i++) if (se[i] - se[i - 1] > gap) { gap = se[i] - se[i - 1]; gapAt = se[i - 1] - p.at; }
      const r = { page: p.name, silent: Math.round(gap), silentAt: Math.round(gapAt), links: M.links - p.links0, linksBefore: p.links0, shaderMs: Math.round(fr.reduce((a, f) => a + f[2], 0)), worst: Math.round(Math.max(...fr.map(f => f[1]))),
        goLate: Math.round(go.party - go.t0), hostChanges: M.host.filter(h => h[0] > p.at).length, long: fr.filter(f => f[1] >= 250).map(f => `${((f[0] - p.at) / 1000).toFixed(1)}s ${f[4]}→${f[5]} ${Math.round(f[1])}ms (${Math.round(f[2])} shaders, ${f[3]} links)`) };
      row.push(r); console.log(`\nrun ${run + 1} ${r.page}: silent ${r.silent} ms (at ${r.silentAt}) · worst frame ${r.worst} ms · shaders ${r.shaderMs} ms, ${r.links} links (${r.linksBefore} before) · GO late ${r.goLate} ms · host changes ${r.hostChanges}`);
      for (const l of r.long) console.log("   " + l);
      if (V) for (const x of await p.g(`(() => { const who = ${WHO}, by = new Map(L3.renderer.info.programs.map(p => [p.program, p])); return window.__rs.progs.filter(x => x[0] > ${p.at}).map(x => { const q = by.get(x[1]); return ((x[0] - ${p.at}) / 1000).toFixed(1) + "s " + (x[3] || "") + " · " + (q ? q.type + " " + q.name + " [" + q.cacheKey.split(",").slice(-14).join(",").slice(0, 90) + "]" + " · " + who(q) : "(gone)"); }); })()`)) console.log("   built " + x);
      console.log("   picture held " + JSON.stringify(await p.g(`ctx.picture ? (({ heldMs, heldFrames, heldLeft, bootMs }) => ({ heldMs, heldFrames, heldLeft, bootMs }))(ctx.picture.stats()) : null`)));
      console.log("   waits:", Object.entries(M.waits).filter(x => x[1] > 50).map(([k, v]) => k + " " + Math.round(v)).join(" · "));
    }
    all.push(row);
    for (const b of browsers) await b.close();
  }
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(all, null, 1));
  relay.kill(); server.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
