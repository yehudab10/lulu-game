// 🧵 Every shader program the game builds on a plain start: who asked for it, when, and whether anything was ever DRAWN with it (ci/polish-engine).
//   node scripts/smooth/programs.js [--tier medium] [--enable all] [--query "&…"] [--steps title,play,road] [--v]   (--v: every program, not only the idle ones)
// "idle" = compiled, never used by a draw. Its twin = the drawn program whose key differs in the fewest places (what was wrong when it was built).
const fs = require("fs"), http = require("http"), path = require("path");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, "../.."), arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const TIER = arg("tier", "medium"), Q = arg("query", ""), EN = arg("enable", "all"), V = process.argv.includes("--v"), STEPS = arg("steps", "title,play,road").split(",");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json", ".webp": "image/webp", ".woff2": "font/woff2" };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const serve = () => new Promise(r => { const s = http.createServer((q, a) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u.endsWith("/")) u += "index.html"; const f = path.join(ROOT, u);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); }
  a.writeHead(200, { "Content-Type": MIME[path.extname(f)] || "application/octet-stream", "Cache-Control": "max-age=600" }); fs.createReadStream(f).pipe(a); }); s.listen(0, "127.0.0.1", () => r(s)); });
const PROBE = ({ s2, s3 }) => {
  localStorage.setItem("luluSaveV2", JSON.stringify(s2)); localStorage.setItem("lulu3dSave", JSON.stringify(s3)); Error.stackTraceLimit = 40;
  const M = window.__pg = { list: [], byGl: new Map(), wait: 0, worst: [], step: "boot" };
  const P = WebGL2RenderingContext.prototype, link = P.linkProgram, use = P.useProgram;
  P.linkProgram = function (p) { const e = { at: Math.round(performance.now()), step: M.step, st: window.__lulu3d && window.__lulu3d.ctx ? window.__lulu3d.ctx.state : "", used: 0, stack: new Error().stack.split("\n").slice(2).map(x => (x.match(/at (?:async )?([^ ]+) .*\/3d\/(?:js\/)?([^:]+:\d+)/) || x.match(/()\/3d\/(?:js\/)?([^:]+:\d+)/) || []).slice(1).join("@")).filter(x => x && !/three\.module/.test(x)).slice(0, 6), p }; M.list.push(e); M.byGl.set(p, e); return link.apply(this, arguments); };
  P.useProgram = function (p) { const e = M.byGl.get(p); if (e) e.used++; return use.apply(this, arguments); };
  for (const f of ["getProgramParameter", "getShaderParameter", "getProgramInfoLog", "getShaderInfoLog"]) { const o = P[f]; P[f] = function () { const t = performance.now(); try { return o.apply(this, arguments); } finally { M.wait += performance.now() - t; } }; }
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(ts => { const t = performance.now(), w = M.wait; try { cb(ts); } finally { const d = performance.now() - t; if (d > 60) M.worst.push([M.step, Math.round(d), Math.round(M.wait - w)]); } });
};
const WHO = `(() => { const R = __lulu3d.renderer, m = new Map(), roots = [ctx.scene, ...(ctx.view && ctx.view.scene ? [ctx.view.scene] : [])];
    for (const r of roots) r.traverse(o => { for (const mt of [].concat(o.material || [], o.customDepthMaterial || [])) { const P = R.properties.get(mt).programs; if (P) for (const p of P.values()) { let L = m.get(p); if (!L) m.set(p, L = []); if (L.length < 40) { const n = []; let vis = true; for (let a = o; a; a = a.parent) { if (a.name && n.length < 4) n.push(a.name); if (!a.visible) vis = false; } L.push((vis ? "" : "(hidden) ") + (n.reverse().join("/") || o.type)); } } } });
    return p => { const L = m.get(p) || []; return L.length ? [...new Set(L)].slice(0, 3).join(" ; ") + (L.length > 3 ? " +" + (L.length - 3) : "") : "nothing in the scene"; }; })()`;
module.exports = { WHO };
if (require.main === module) (async () => {
  const server = await serve(), browser = await chromium.launch({ args: ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--enable-precise-memory-info"] });
  const [VW, VH] = arg("view", "844x390").split("x").map(Number), page = await browser.newPage({ viewport: { width: VW, height: VH } });
  page.on("pageerror", e => console.log("PAGE ERROR", String(e).slice(0, 300)));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(PROBE, { s2: { totalCoins: 3000, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink" }, s3: { best: 1000, settings: { quality: TIER, vibration: true, steerSens: 1, tv: "off", hud: 1, hudMode: "full", chatter: "normal" }, f: { meta: { tutorialDone: true } } } });
  const g = code => page.evaluate(`(() => { const L3 = window.__lulu3d, ctx = L3 && L3.ctx; return (${code}); })()`);
  const until = async (code, ms = 200000) => { const cap = Date.now() + ms; while (Date.now() < cap) { try { if (await g(`!!(${code})`)) return true; } catch (e) { /* booting */ } await sleep(150); } console.log("TIMED OUT", code, await g("ctx.state").catch(() => "?")); return false; };
  const t0 = Date.now(), times = {};
  await page.goto(`http://127.0.0.1:${server.address().port}/3d/?test&enable=${EN}&shabbosDate=2026-11-16T15:00&seasonDate=2026-11-16T12:00&randomCalls=0&mpurl=ws://127.0.0.1:9${Q}`);
  await until(`L3.state === "title"`); times.title = Date.now() - t0;
  const settle = async f => { const f0 = await g("L3.frames"); await until(`L3.frames > ${f0 + f}`); };
  await settle(20);
  if (STEPS.includes("play")) { const t = Date.now(); await g(`(window.__pg.step = "play", document.getElementById("play").click(), 1)`); await until(`ctx.state !== "title"`); times.play = Date.now() - t; await settle(90); }
  if (STEPS.includes("road")) { const t = Date.now(); await g(`(window.__pg.step = "road", ctx.G, L3.startRun ? L3.startRun({ mode: "cruise" }) : 0, 1)`); await settle(60); times.road = Date.now() - t; await g(`(ctx.banter && (ctx.banter.autopilot = { d: 1.75, speed: 24 }), 1)`); await settle(240); }
  const out = await g(`(() => { const M = window.__pg, who = ${WHO}, by = new Map(L3.renderer.info.programs.map(p => [p.program, p])); return { state: ctx.state, st: ctx.picture ? ctx.picture.stats() : {}, wait: Math.round(M.wait), worst: M.worst, mem: Math.round(performance.memory.usedJSHeapSize / 1048576), list: M.list.map(e => { const q = by.get(e.p); return { at: e.at, step: e.step, st: e.st, used: e.used, stack: e.stack, alive: !!q, name: q ? q.name : "", type: q ? q.type : "", key: q ? q.cacheKey : "", who: q ? who(q) : "" }; }) }; })()`);
  const L = out.list, idle = L.filter(e => !e.used), F = e => e.key.split(",");
  console.log(`tier ${TIER} · ${out.state} · ${L.length} programs linked, ${idle.length} never drawn with · shader waits ${out.wait} ms · heap ${out.mem} MB · under the loading screen ${out.st.bootMs} ms, finished ahead ${out.st.finished} in ${out.st.finishMs} ms · seconds ${JSON.stringify(times)}`);
  for (const s of ["boot", "play", "road"]) { const w = out.worst.filter(x => x[0] === s); console.log(`  ${s}: ${L.filter(e => e.step === s).length} built (${L.filter(e => e.step === s && !e.used).length} idle) · frames > 60 ms: ${w.length}, worst ${Math.max(0, ...w.map(x => x[1]))} ms (${(w.sort((a, b) => b[1] - a[1])[0] || [0, 0, 0])[2]} shaders)`); }
  for (const e of V ? L : idle) {
    let best = null, bd = 1e9; if (e.key && !e.used) for (const o of L) if (o.used && o.key && o.type === e.type) { const a = F(e), b = F(o); if (a.length !== b.length) continue; const d = a.map((x, i) => [i, x, b[i]]).filter(x => x[1] !== x[2]); if (d.length < bd) { bd = d.length; best = d; } }
    console.log(`${e.used ? "  " : "✗ "}${e.at}ms ${e.step}/${e.st} ${e.type || (e.alive ? "?" : "(gone)")} "${e.name}" · ${e.type === "MeshDepthMaterial" ? e.key : e.who} · ← ${e.stack.filter(x => !/warm.js|present@|loop@/.test(x)).slice(0, 4).join(" ← ") || "warm pass"}${best ? ` · twin differs at ${best.slice(0, 5).map(d => d[0] + ":" + String(d[1]).slice(0, 40) + "≠" + String(d[2]).slice(0, 40)).join(" ")}` : ""}`);
  }
  await browser.close(); server.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
