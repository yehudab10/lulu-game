// 📦 THE PACK (scripts/pack.js): the game as players load it — ~100 chunks, not ~1,430 files — boots and plays the same.
//   • every other test file loads 3d/js file by file (its own imports must be the game's modules): only this one runs what's live
//   • the page (no ?test) asks for the chunks, three.js and the two small starters, nothing else from 3d/js; every chunk arrives
//   • title → ▶ PLAY → on foot at home → a room → out → into Lakewood: no error on the way
//   • on MEDIUM: Avenue J's new look (features/artblock) comes in lazily and finds its files from its own place
//   • ?src=1 is the way round it. (The ORDER the files run in is checked when it's built: pack.js refuses another one.)
const path = require("path"), { spawnSync } = require("child_process");
const PACK = path.join(__dirname, "..", "pack.js");
module.exports = { name: "pack", async run(t) {
  // (work in progress: 3d/js is newer than the pack until it lands — build it, as scripts/land.sh will)
  if (spawnSync(process.execPath, [PACK, "--check"]).status !== 0) { const r = spawnSync(process.execPath, [PACK], { encoding: "utf8" }); if (!t.check("the pack builds from 3d/js", r.status === 0, (r.stderr || r.stdout || "").slice(-400))) return; }
  const base = new URL(t.page.url()).origin, browser = t.page.context().browser(), errors = [], js = [], lost = [];
  const c = await browser.newContext({ viewport: { width: 640, height: 296 } });
  await c.addInitScript(() => { if (!localStorage.getItem("lulu3dSave")) localStorage.setItem("lulu3dSave", JSON.stringify({ best: 1000, settings: { quality: "medium" }, f: { meta: { tutorialDone: true } } })); });
  await c.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort()); await c.routeWebSocket(/workers\.dev/, w => w.close());
  const p = await c.newPage();
  p.on("pageerror", e => errors.push(String(e && e.stack || e).slice(0, 240)));
  p.on("console", m => { if (m.type() === "error" && !/net::|Failed to load resource|WebSocket|fonts\.g/.test(m.text())) errors.push(m.text().slice(0, 240)); });
  p.on("request", r => { const u = new URL(r.url()); if (u.origin === base && u.pathname.endsWith(".js")) js.push(u.pathname); });
  p.on("response", r => { if (r.status() >= 400 && r.url().startsWith(base)) lost.push(r.url()); });
  const until = async (code, label, ms = 120000) => t.check(label, await p.waitForFunction(code, null, { timeout: ms, polling: 100 }).then(() => true, () => false), errors.slice(0, 2).join(" | "));
  try {
    await p.goto(`${base}/3d/`);
    if (!await until(`window.__lulu3d && __lulu3d.state === "title" && !!document.querySelector("#screenCard #play")`, "the packed game reaches its title")) return;
    const files = js.filter(u => u.startsWith("/3d/js/")), chunks = js.filter(u => u.startsWith("/3d/play/"));
    t.check("…from chunks: nothing of 3d/js but the starter", files.length === 1 && files[0].endsWith("/main.js"), files.slice(0, 5).join());
    t.check("…each asked for once, ≤ 160 of them", chunks.length > 20 && chunks.length <= 160 && new Set(chunks).size === chunks.length, String(chunks.length));
    // (index.html: only what app.js needs is asked for before the title; the moon, the piano, chess… come after it, one at a time)
    const list = await p.evaluate(() => Object.entries(JSON.parse(document.querySelector('script[type="importmap"]').textContent).imports).filter(([k]) => k.startsWith("./play/")).map(([k, u]) => [k, new URL(u, location.href).pathname])), cut = list.findIndex(([k]) => k === "./play/app.js") + 1;
    t.check("…what's only needed later isn't in front of the title", cut > 20 && list.length > cut && list.slice(0, cut).every(([, u]) => chunks.includes(u)) && list.slice(cut).some(([, u]) => !chunks.includes(u)), `${cut} of ${list.length}, ${chunks.length} asked for by the title`);
    await until(`(() => { const got = new Set(performance.getEntriesByType("resource").map(r => new URL(r.name).pathname)); return ${JSON.stringify(list.map(([, u]) => u))}.every(u => got.has(u)); })()`, "…and it comes by itself, after it", 60000);
    await p.evaluate(() => document.querySelector("#screenCard #play").click());
    if (!await until(`["footRun", "playing"].includes(__lulu3d.state)`, "▶ PLAY starts her at home")) return;
    await p.evaluate(() => { __lulu3d.ctx.interiors.bar.enter(); });
    await until(`__lulu3d.state === "interior" && __lulu3d.ctx.view && __lulu3d.ctx.view.scene`, "…she walks into a room");
    await p.evaluate(() => { __lulu3d.setState("playing"); });
    await until(`__lulu3d.state !== "interior"`, "…and out");
    await p.evaluate(() => { __lulu3d.ctx.town.load("lakewood"); });
    await until(`__lulu3d.ctx.town.loaded("lakewood")`, "Lakewood's models arrive");
    await p.evaluate(() => { const c = __lulu3d.ctx; if (c.town.active) c.town.leave("reset"); c.town.enter({ town: "lakewood", speed: 0 }); });
    await until(`__lulu3d.ctx.town.active && __lulu3d.ctx.town.id === "lakewood" && !__lulu3d.ctx.town.transitioning`, "…and a town");
    const f0 = await p.evaluate(() => __lulu3d.frames); await until(`__lulu3d.frames > ${f0 + 20}`, "…and it runs on");
    const art = await p.evaluate(() => performance.getEntriesByType("resource").map(r => r.name).filter(u => /artblock/.test(u)).map(u => new URL(u).pathname));
    t.check("the new look's files are asked for where they are", art.every(u => u.startsWith("/3d/assets/artblock/") || u.startsWith("/3d/play/")), art.filter(u => !u.startsWith("/3d/assets/artblock/")).slice(0, 3).join() || `${art.length} files`);
    t.check("no error on the way", !errors.length, errors.slice(0, 3).join(" | "));
    t.check("every file arrived", !lost.length, lost.slice(0, 3).join());
    const q = await c.newPage(), src = []; q.on("request", r => { if (/\/3d\/(js|play)\//.test(r.url())) src.push(new URL(r.url()).pathname); });
    await q.goto(`${base}/3d/?src=1`); await q.waitForFunction(() => window.__lulu3dBooted, null, { timeout: 30000 }); await q.waitForTimeout(1500);
    t.check("?src=1 loads the source files instead", src.length > 5 && !src.some(u => u.startsWith("/3d/play/")), `${src.length}`);
  } finally { await c.close(); }
} };
