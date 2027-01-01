// 📱 STORY MODE IN THE IPHONE APP (the owner, 2026-12-31), played out of the real bundle (scripts/copy-web.js) as the app serves it: every address without a file name is the app's ROOT page (Capacitor's router), there is
// a bridge, and what isn't in the bundle comes from lulu.boats (core/far.js): here from this checkout, and only what the bundle left at home on purpose.
const fs = require("fs"), path = require("path"), os = require("os"), { spawnSync } = require("child_process"), ROOT = path.resolve(__dirname, "../.."), APP = "https://inapp.test", SITE = "https://lulu.boats";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg", ".glb": "model/gltf-binary", ".json": "application/json" };
const FAR = /^\/3d\/assets\/(fivemin|athome)\/.*\.(glb|mp3)$/, SWITCH = "/3d/js/features/fivemin/switch.js", PAGE = "/3d/storymode.html";
module.exports = {
  name: "storyinapp", fast: true, query: "", save2d: { totalCoins: 5, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" } },
  async run(t) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "storyinapp-")), p = t.page, L = t.L; let online = true; const lost = [], far = [], odd = [];
    try {
      for (const f of fs.readdirSync(ROOT)) if (!["www", "node_modules", "smoke-shots", "scripts"].includes(f)) fs.symlinkSync(path.join(ROOT, f), path.join(tmp, f)); fs.mkdirSync(path.join(tmp, "scripts")); fs.copyFileSync(path.join(ROOT, "scripts/copy-web.js"), path.join(tmp, "scripts/copy-web.js"));
      const r = spawnSync(process.execPath, [path.join(tmp, "scripts/copy-web.js")], { encoding: "utf8" }); t.check("the bundle is made", r.status === 0, (r.stderr || "").slice(-300)); const www = path.join(tmp, "www"), files = Object.entries(JSON.parse(fs.readFileSync(path.join(www, "ota-build.json"), "utf8")).files);
      const hers = files.filter(([f]) => /storymode\.html$|play\/story\/|assets\/(fivemin|athome)\/|features\/(fivemin|athome)\//.test(f)), mb = hers.reduce((s, [, v]) => s + v[1], 0) / 1048576;
      t.check(`Story Mode is in it: its page, its pack, its pictures, and not what comes from the website (${hers.length} files, ${mb.toFixed(1)} MB; at most 14, so an update still comes over any connection)`, hers.some(([f]) => f === "3d/storymode.html") && hers.some(([f]) => /play\/story\//.test(f)) && !hers.some(([f]) => /\.(glb|mp3)$/.test(f)) && mb < 14);
      const F = await L(`import(new URL("/3d/js/core/far.js", location.href).href).then(m => m.FAR.source)`); t.check("the bundle leaves out exactly what the game fetches from the website", fs.readFileSync(path.join(ROOT, "scripts/copy-web.js"), "utf8").includes(F.replace(/^assets/, "^3d\\/assets")), F);

      await p.addInitScript(() => { if (location.host === "inapp.test") window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }; });
      const give = (r, file, h = {}) => r.fulfill({ status: 200, body: fs.readFileSync(file), headers: { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", ...h } });
      await p.route(APP + "/**", r => { const u = decodeURIComponent(new URL(r.request().url()).pathname), f = path.join(www, path.extname(u) ? u : "/index.html"); if (fs.existsSync(f)) return give(r, f); lost.push(u); return r.fulfill({ status: 404, body: "" }); });
      await p.route(SITE + "/**", r => { const u = decodeURIComponent(new URL(r.request().url()).pathname); if (!online) return r.abort("internetdisconnected"); far.push(u); const f = path.join(ROOT, u); if (!FAR.test(u) && u !== SWITCH && u !== PAGE) odd.push(u); return fs.existsSync(f) ? give(r, f, { "Access-Control-Allow-Origin": "*" }) : (lost.push("site " + u), r.fulfill({ status: 404, body: "", headers: { "Access-Control-Allow-Origin": "*" } })); });

      // ── the title: a button, and without the net it says so and stays ──
      await p.goto(APP + "/3d/index.html?test&pack=1"); await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "the app's title", 120000); await t.frames(10);
      t.check("the app's title has Story Mode on it", (await t.titleItems()).some(x => /Story Mode/.test(x)), (await t.titleItems()).join());
      const press = () => L(`([...document.querySelectorAll("#screenCard button, #screenCard .tile, #screenCard [data-id]")].find(b => /Story Mode/.test(b.textContent)) || { click() { throw new Error("no button"); } }).click()`);
      online = false; await press(); await t.until(`/can't be reached/.test(document.getElementById("screenCard").textContent)`, "without the net: the button says so", 30000); t.check("without the net she stays in the game", new URL(p.url()).pathname === "/3d/index.html");
      online = true; await press(); await p.waitForURL(u => u.pathname === PAGE, { timeout: 60000 });

      // ── the story itself ──
      await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "Story Mode's own title", 120000); t.check("it plays from the pack in the bundle", await L(`!!window.__lulu3dPack`)); far.length = 0;
      await L(`(() => { const b = [...document.querySelectorAll("#screenCard button")].find(q => /^\\s*(Begin|Season one)/.test(q.textContent)); b.click(); return true; })()`); await t.until(`!/^(title|loading)$/.test(__lulu3d.state)`, "chapter 1 begins", 60000); await t.frames(60);
      t.check("its people come from the website", far.some(u => /assets\/fivemin\/.*\.glb$/.test(u)), far.slice(0, 6).join()); t.check("…its sounds, too", far.some(u => /\.mp3$/.test(u)), `${far.length} files`);
      await p.goto(`${APP}${PAGE}?test&pack=1`); await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the page again", 120000); far.length = 0; await L(`(() => { const f = __lulu3d.ctx.five; f.begin(7); f.S.done = [1, 2, 3, 4, 5, 6]; f.play("hmlamp"); return true; })()`); await t.until(`!/^(title|loading)$/.test(__lulu3d.state)`, "season two begins", 60000); await t.frames(60);
      t.check("season two has its people and sounds from there, too", far.some(u => /\.(glb|mp3)$/.test(u)), far.slice(0, 6).join()); if (t.shot) await t.shot("in the app");

      // ── and home ──
      await p.goto(`${APP}${PAGE}?test&pack=1`); await t.until(`window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.five`, "the page a third time", 120000);
      await L(`(document.querySelector("#screenCard") && [...document.querySelectorAll("#screenCard button, #screenCard a")].find(b => /Back to the game/.test(b.textContent)).click(), true)`); await p.waitForURL(u => u.pathname === "/3d/index.html", { timeout: 60000 }); await t.until(`window.__lulu3d && __lulu3d.state === "title" && !window.__luluSave`, "back in the game", 120000);
      t.check("Back to the game is the game, not the app's root page", new URL(p.url()).pathname === "/3d/index.html"); t.check("nothing asked for is missing, in the bundle or on the website", !lost.length, [...new Set(lost)].slice(0, 8).join()); t.check("and nothing comes from the website but what stayed there on purpose", !odd.length, [...new Set(odd)].slice(0, 8).join());
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  },
};
