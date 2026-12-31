// The iOS app (Capacitor) build of 2.0 — features/native + the staged bundle.
//
// 1. On the web (the harness's normal boot, no window.Capacitor) everything
//    native is a no-op: no ad SDK calls, no 📺 button, rumble untouched.
// 2. Then it stages the app bundle (scripts/copy-web.js → www/) and boots the
//    game FROM www/3d/ (exactly the layout the app ships) with a fake
//    window.Capacitor carrying stub AdMob (incl. App Tracking Transparency) and
//    Haptics plugins, and checks:
//      • zero 404s / failed requests from the bundle, every registered model,
//        the music and the Classic 2D page are in www/, and the save is shared;
//      • ATT is requested BEFORE AdMob initializes (Apple Guideline 2.1);
//      • game over #1 offers the rewarded "📺 WATCH" button (focusable with the
//        D-pad) and it pays +50 💰 once; game over #2 shows the interstitial;
//      • nothing shows mid-drive or in a 🎉 party;
//      • touch rumbles go to the Haptics plugin (and the toggle still stops them).
// 3. Updates from the server (features/native/ota.js) against a fake updater plugin that behaves like
//    @capgo/capacitor-updater (reuses unchanged bundled files, SHA-256-checks every downloaded one, set() =
//    reload into the copy, a copy that never calls notifyAppReady() is rolled back after a timeout):
//      • offline first launch boots normally; • a copy is downloaded (only the changed file) and boots on
//      Play; • the save is untouched; • a corrupted download is rejected; • a manifest that needs a
//      newer app is ignored (one App Store note); • a copy that never reaches the title is rolled back and
//      never tried again.
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..", "..");

// The fake Capacitor bridge (what the native app injects before any script runs).
function fakeCapacitor() {
  const m = /^\/(www(?:-ota-[\w-]+)?)\//.exec(location.pathname);
  if (!m) return;                                            // only the staged app bundle (+ test update copies) gets it
  // ── a fake @capgo/capacitor-updater: its state survives reloads like the real plugin's (UserDefaults) ──
  const FK = "__fakeCapgo";
  const st = JSON.parse(localStorage.getItem(FK) || '{"current":"builtin","fallback":"builtin","bundles":{}}');
  const saveSt = () => localStorage.setItem(FK, JSON.stringify(st));
  const dirOf = id => (id === "builtin" || !st.bundles[id]) ? "/www/" : st.bundles[id].dir;
  const go = id => location.replace(dirOf(id) + "3d/" + location.search);
  // a launch always opens the CURRENT copy (what the real plugin serves at capacitor://localhost/)
  if ("/" + m[1] + "/" !== dirOf(st.current)) { go(st.current); return; }
  const ulog = window.__otaLog = [];
  const cur = () => st.current === "builtin" ? { id: "builtin", version: "builtin", status: "success" } : Object.assign({ id: st.current }, st.bundles[st.current]);
  if (st.current !== "builtin" && st.bundles[st.current].status !== "success") {
    setTimeout(() => {                                        // appReadyTimeout: never said ready → roll back
      const s2 = JSON.parse(localStorage.getItem(FK));
      if (s2.current !== st.current || s2.bundles[st.current].status === "success") return;
      s2.bundles[st.current].status = "error"; s2.current = s2.fallback; localStorage.setItem(FK, JSON.stringify(s2));
      location.replace((s2.current === "builtin" ? "/www/" : s2.bundles[s2.current].dir) + "3d/" + location.search);
    }, 12000);
  }
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
  const CapacitorUpdater = {
    current: async () => ({ bundle: cur(), native: "2.0.0" }),
    list: async () => ({ bundles: Object.entries(st.bundles).map(([id, b]) => ({ id, version: b.version, status: b.status })) }),
    notifyAppReady: async () => { ulog.push("ready"); if (window.__otaMarker === "next") {
        // Observe the normal Play gate without mutating the save by starting a run.
        while (!window.__lulu3d) await new Promise(r => setTimeout(r, 20));          // (the running game's own ctx: the app plays the pack, an import would be a second copy)
        const { ctx } = window.__lulu3d;
        ctx.playGate = () => { window.__continued = (window.__continued || 0) + 1; };
      } if (st.current !== "builtin") { st.bundles[st.current].status = "success"; st.fallback = st.current; saveSt(); } return { bundle: cur() }; },
    addListener: async (event, fn) => { window.__progress = fn; return { remove() { delete window.__progress; } }; },
    download: async ({ url, version, manifest }) => {
      if (window.__holdDownload) {
        window.__progress({ bundle: { version }, percent: 41 });
        await new Promise(resolve => { window.__releaseDownload = resolve; });
      }
      ulog.push("download:" + version);
      const own = await (await fetch("/www/ota-build.json")).json();          // the bundled copy's files
      let fetched = 0;
      for (const e of manifest) {
        if (!/^https?:\/\//.test(e.download_url)) throw new Error("bad url");
        if (own.files[e.file_name] && own.files[e.file_name][0] === e.file_hash) continue;   // reused, not downloaded
        const r = await fetch(e.download_url);
        if (!r.ok) throw new Error("HTTP " + r.status + " " + e.file_name);
        fetched++;
        if (hex(await crypto.subtle.digest("SHA-256", await r.arrayBuffer())) !== e.file_hash) throw new Error("Checksum failed for " + e.file_name);
      }
      ulog.push("fetched:" + fetched);
      const id = "b" + Math.random().toString(36).slice(2, 8);
      st.bundles[id] = { version, status: "pending", dir: new URL(url).pathname.replace(/index\.html$/, "") };
      saveSt();
      return { id, version, status: "pending" };
    },
    set: async ({ id }) => { ulog.push("set:" + id); st.current = id; saveSt(); go(id); },
    reset: async () => { st.current = "builtin"; saveSt(); go("builtin"); },
    delete: async ({ id }) => { delete st.bundles[id]; saveSt(); },
  };
  const App = { getInfo: async () => ({ version: "2.0.0", build: "200" }), addListener: () => Promise.resolve({ remove() {} }) };
  const Network = { getStatus: async () => ({ connected: true, connectionType: "wifi" }) };
  const log = window.__capLog = [];
  const listeners = {};
  let att = "notDetermined";
  const AdMob = {
    trackingAuthorizationStatus: async () => { log.push("att:status"); return { status: att }; },
    requestTrackingAuthorization: async () => { log.push("att:request"); att = "denied"; return { status: att }; },
    initialize: async () => { log.push("admob:initialize"); },
    prepareInterstitial: async () => { log.push("admob:prepareInterstitial"); return { adUnitId: "x" }; },
    // (like the real v8 plugin: the promise resolves as the ad APPEARS; "dismissed" comes when it's closed)
    showInterstitial: async () => { log.push("admob:showInterstitial"); setTimeout(() => (listeners.interstitialAdDismissed || []).forEach(f => f({})), 300); },
    prepareRewardVideoAd: async () => { log.push("admob:prepareRewardVideoAd"); return { adUnitId: "y" }; },
    showRewardVideoAd: async () => {
      log.push("admob:showRewardVideoAd");
      // the plugin fires the reward event AND resolves with the item: it must pay once
      (listeners.onRewardedVideoAdReward || []).forEach(f => f({ type: "coins", amount: 50 }));
      setTimeout(() => (listeners.onRewardedVideoAdDismissed || []).forEach(f => f({})), 300);
      return { type: "coins", amount: 50 };
    },
    addListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); log.push("admob:listen:" + ev); return Promise.resolve({ remove() {} }); },
  };
  const Haptics = {
    impact: async o => { log.push("haptics:" + o.style); },
    notification: async o => { log.push("haptics:n:" + o.type); },
  };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: { AdMob, Haptics, CapacitorUpdater, App, Network } };
}

// ── update copies for part 3: www/ hard-linked, the changed files written fresh, + a manifest each ──────────
function makeCopy(name, change) {
  const src = path.join(ROOT, "www"), dst = path.join(ROOT, name);
  fs.rmSync(dst, { recursive: true, force: true });
  const walk = d => fs.readdirSync(d).forEach(f => {
    const a = path.join(d, f), b = path.join(dst, path.relative(src, a));
    if (fs.statSync(a).isDirectory()) { fs.mkdirSync(b, { recursive: true }); walk(a); }
    else if (f !== "ota-build.json") fs.linkSync(a, b);
  });
  fs.mkdirSync(dst, { recursive: true });
  walk(src);
  for (const [rel, fn] of Object.entries(change)) {
    const f = path.join(dst, rel), was = fs.readFileSync(f, "utf8"), txt = fn(was);
    // (a "broken" copy that isn't broken tests nothing: the page's <script> tag grew an attribute once and it booted fine)
    if (txt === was) throw new Error(`makeCopy(${name}): the change to ${rel} changed nothing`);
    fs.unlinkSync(f); fs.writeFileSync(f, txt);
  }
}
function manifestOf(name, origin, extra = {}) {
  const dir = path.join(ROOT, name), files = {};
  const walk = d => fs.readdirSync(d).forEach(f => {
    const a = path.join(d, f);
    if (fs.statSync(a).isDirectory()) return walk(a);
    const buf = fs.readFileSync(a);
    files[path.relative(dir, a).split(path.sep).join("/")] = [crypto.createHash("sha256").update(buf).digest("hex"), buf.length];
  });
  walk(dir);
  return Object.assign({ schema: 1, channel: "stable", version: "test-" + name.replace(/^www-ota-/, ""), commit: "0".repeat(40), minNative: "2.0.0", paused: false, revert: false, base: origin + "/" + name + "/", files }, extra);
}

module.exports = {
  name: "native",
  async run(t) {
    const g = t.game;
    const log = () => t.L(`window.__capLog || []`);
    const wallet2d = () => t.L(`(JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins || 0)`);

    // ── 1. the web: a no-op ───────────────────────────────────────────────
    t.check("web: no Capacitor → native off", await g(`!!ctx.native && ctx.native.active === false && ctx.ads.native === false && ctx.haptics.native === false`));
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "web: drives")) return;
    await g(`(ctx.G.invT = 0, window.__rumbles = [], L3.damage(1, "test", "test"))`);
    await t.frames(4);
    t.check("web: damage rumbles the controller", await t.L(`(window.__rumbles || []).some(r => r.s >= 0.9)`));
    await g(`L3.setState("gameover", {})`);
    await t.frames(6);
    await g(`L3.setState("gameover", {})`);
    await t.frames(6);
    t.check("web: game over shows no 📺 button", await t.L(`!document.getElementById("adReward")`));
    t.check("web: no ad bookkeeping at all", await g(`ctx.ads.debug.S.gameOvers === 0 && ctx.ads.debug.S.started === false && ctx.ads.debug.log.length === 0`));
    await g(`L3.setState("title")`);
    await t.frames(4);
    // a coin balance written by "the old app" (the classic 2D game at the same origin)
    await t.L(`(() => { const s = JSON.parse(localStorage.getItem("luluSaveV2") || "{}"); s.totalCoins = 4321; s.ownedSkins = ["pink", "blue"]; localStorage.setItem("luluSaveV2", JSON.stringify(s)); })()`);

    // (every model the game registers, from the source page: the app's bundle has no source files to ask)
    const MODELS = await t.L(`import("./js/models.js").then(m => Object.values(m.modelFiles()))`);
    t.check("web: the game registers its models", MODELS.length > 300, String(MODELS.length));

    // ── 2. the staged app bundle (www/) with a fake Capacitor ─────────────
    let staged = "";
    try { staged = execFileSync(process.execPath, [path.join(ROOT, "scripts", "copy-web.js")], { cwd: ROOT, encoding: "utf8" }); }
    catch (e) { t.check("copy-web.js stages www/ cleanly", false, String(e.stdout || e.message).slice(-400)); return; }
    t.check("copy-web.js stages www/ cleanly", /every referenced file is in www/.test(staged), staged.trim().split("\n")[0]);

    const bad = [];
    t.page.on("response", r => { if (r.status() >= 400) bad.push(r.status() + " " + r.url()); });
    // (ERR_ABORTED = the game itself cancelled it, e.g. the music switching tracks — not a missing file)
    t.page.on("requestfailed", r => { const why = (r.failure() || {}).errorText || ""; if (!/fonts\.(googleapis|gstatic)\.com/.test(r.url()) && !/ABORTED/.test(why)) bad.push("failed " + r.url() + " " + why); });
    await t.page.addInitScript(fakeCapacitor);
    const origin = new URL(t.page.url()).origin;
    const config = JSON.parse(fs.readFileSync(path.join(ROOT, "capacitor.config.json"), "utf8"));
    const nativeEntry = config.server.appStartPath;
    t.check("iOS opens the bundled 3D document directly", nativeEntry === "/3d/index.html");

    // Reloads and update switches may still request the bundle root. Exercise the
    // actual staged launcher with the custom scheme that the HTTP harness cannot serve.
    const launcher = fs.readFileSync(path.join(ROOT, "www", "index.html"), "utf8");
    const script = launcher.match(/<script>([\s\S]*?)<\/script>/)[1];
    for (const [from, expected] of [
      ["capacitor://localhost/", "capacitor://localhost/3d/index.html"],
      ["capacitor://localhost/3d/", "capacitor://localhost/3d/index.html"],
      [origin + "/www/", origin + "/www/3d/"],
    ]) {
      const url = new URL(from + "?party=ABC#join");
      let target;
      require("node:vm").runInNewContext(script, { location: {
        protocol: url.protocol, search: url.search, hash: url.hash,
        replace: value => { target = new URL(value, url).href; },
      } });
      t.check("launcher preserves the invite from " + from, target === expected + "?party=ABC#join", target);
      // in the app the target must be a FILE other than the launcher: Capacitor iOS answers any folder address
      // (no extension) with the root page — that was the TestFlight launch loop
      if (url.protocol === "capacitor:") {
        const p = new URL(target).pathname;
        t.check("launcher (app) never lands back on itself: " + p, /\.html$/.test(p) && p !== "/index.html" && p !== "/");
      }
    }
    // …and if something ever does send it back to itself, it stops after a few rounds and says so (no endless flashing)
    {
      const store = {}, sessionStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
      let replaced = 0, noted = false;
      for (let i = 0; i < 5; i++) {
        const ctxv = { sessionStorage, location: { protocol: "capacitor:", search: "", hash: "", replace: () => { replaced++; } },
          document: { addEventListener: (ev) => { if (ev === "DOMContentLoaded") noted = true; } }, window: {} };
        ctxv.window = ctxv;
        require("node:vm").runInNewContext(script, ctxv);
      }
      t.check("launcher: a loop stops after 3 rounds and shows a note instead", replaced === 3 && noted, `replaced ${replaced}×, note ${noted}`);
    }

    await t.page.goto(`${origin}/www${nativeEntry}?test&pack=1&enable=ads`);
    if (!await t.until(`window.__lulu3d && __lulu3d.state === "title"`, "app bundle: native entry boots to the title", 120000)) return;
    t.check("app bundle: native on (Capacitor + AdMob + Haptics)", await g(`ctx.native.active && ctx.ads.native && ctx.haptics.native`));
    t.check("app bundle: the shared save carried over (same origin, new path)",
      await g(`(() => { const s = JSON.parse(localStorage.getItem("luluSaveV2")); return s.totalCoins === 4321 && s.ownedSkins.includes("blue"); })()`));

    // everything the game can load is in the bundle (lazy models too), plus the Classic 2D page + music
    const missing = await t.L(`(async () => {
      const urls = ${JSON.stringify(MODELS)}.concat(["../classic.html", "../game.js", "../style.css", "../luludriving.mp3", "../story-beach.mp3", "../dina.mp3", "../"]);
      const out = [];
      for (const u of urls) { const r = await fetch(u); if (!r.ok) out.push(r.status + " " + u); else await r.arrayBuffer(); }   // GET + read it all (a HEAD the test server answers with a body counts as a failed request)
      return out;
    })()`);
    t.check("app bundle: every registered model, the music and Classic 2D are in www/", missing.length === 0, missing.slice(0, 5).join(" | "));
    const src = fs.readdirSync(path.join(ROOT, "www", "3d", "js"), { recursive: true }).map(f => String(f).split(path.sep).join("/")).filter(f => f.endsWith(".js")).sort().join();
    t.check("app bundle: it plays the pack, and carries no other source than the starter, the notes and Story Mode's switch", await t.L(`window.__lulu3dPack === true`)
      && src === "features/fivemin/switch.js,features/whatsnew/notes.js,main.js", src);
    t.check("app bundle: everything the page loaded came from www/", await t.L(`performance.getEntriesByType("resource").filter(e => e.name.startsWith(location.origin) && !new URL(e.name).pathname.startsWith("/www/")).length === 0`));

    // ATT → AdMob.initialize (after the ~1.2 s launch delay)
    await t.until(`window.__lulu3d.ctx.ads.ready`, "AdMob initializes", 60000);
    let L0 = await log();
    const iStat = L0.indexOf("att:status"), iReq = L0.indexOf("att:request"), iInit = L0.indexOf("admob:initialize");
    t.check("ATT is requested BEFORE AdMob initializes", iStat >= 0 && iReq > iStat && iInit > iReq, L0.slice(0, 6).join(" → "));
    t.check("both ad kinds preload after init", L0.includes("admob:prepareInterstitial") && L0.includes("admob:prepareRewardVideoAd"));
    t.check("ATT answer is remembered", await g(`ctx.ads.att`) === "denied");

    // a drive: never an ad mid-drive
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    if (!await t.until(`__lulu3d.state === "playing"`, "app: drives")) return;
    await t.hold(7, 1); await t.frames(30); await t.hold(7, 0);
    t.check("no ad mid-drive", !(await log()).some(x => /show/.test(x)));

    // haptics: a touch-play crash → the Taptic engine; the setting turns it off
    await g(`(L3.input.device = "touch", ctx.G.invT = 0, L3.damage(1, "test", "test"))`);
    await t.frames(2);
    t.check("touch rumble → Capacitor Haptics impact (HEAVY)", (await log()).includes("haptics:HEAVY"), (await log()).filter(x => /hapt/.test(x)).join(","));
    const nH = (await log()).filter(x => /^haptics/.test(x)).length;
    await t.frames(20);
    await g(`(L3.input.rumbleOn = false, ctx.G.invT = 0, L3.damage(1, "test", "test"))`);
    await t.frames(2);
    t.check("the Rumble & haptics toggle silences it", (await log()).filter(x => /^haptics/.test(x)).length === nH);
    await g(`(L3.input.rumbleOn = true, ctx.G.hearts = Math.max(ctx.G.hearts, 2))`);

    // game over #1: no interstitial, the 📺 rewarded button
    await g(`L3.setState("gameover", {})`);
    await t.frames(6);
    t.check("game over #1: no interstitial yet", !(await log()).includes("admob:showInterstitial"));
    t.check("game over #1: the 📺 WATCH button is offered", await t.L(`!!document.getElementById("adReward") && /Watch an ad/.test(document.getElementById("adReward").textContent)`));
    await t.shot("gameover-rewarded");
    const w0 = await wallet2d();
    // the controller reaches it: D-pad ↓ from "Try again", ✕/A presses it
    await t.tap(13); await t.frames(2);
    t.check("the 📺 button is controller-focusable", await t.L(`document.getElementById("adReward") && document.getElementById("adReward").classList.contains("focus")`));
    await t.tap(0);
    await t.frames(40);
    const w1 = await wallet2d();
    t.check("watching pays +50 💰 once (event + result)", w1 - w0 === 50, `${w0} → ${w1}`);
    t.check("one reward per game over (button gone)", await t.L(`!document.getElementById("adReward")`) && await g(`ctx.ads.debug.S.rewards === 1`));

    // game over #2: the interstitial
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing"`, "app: drives again");
    await g(`L3.setState("gameover", {})`);
    await t.frames(6);
    t.check("game over #2: interstitial", (await log()).filter(x => x === "admob:showInterstitial").length === 1);

    // ✍️ an ad for more "Describe it" builds (ci/appdescribe): parked and calm she may watch one; it says "watched", and not one coin moves
    {
      await t.until(`!window.__lulu3d.ctx.ads.holding`, "the interstitial is gone", 20000);
      await g(`L3.startRun({ mode: "cruise", quick: true })`); await t.until(`__lulu3d.state === "playing"`, "app: drives again");
      const coins = () => t.L(`JSON.parse(localStorage.getItem("luluSaveV2") || "{}").totalCoins`), c0 = await coins();
      await t.until(`window.__lulu3d.ctx.ads.rewardedReady`, "a rewarded ad is loaded", 20000);
      const dr = await g(`(ctx.car.vz = 25, [ctx.ads.buildAdState(), ctx.state, ctx.car.speed, ctx.foot && ctx.foot.phase, ctx.ads.rewardedReady, !!ctx.ads.holding, !!(ctx.party && ctx.party.active)].join())`); t.check("build ad: never while driving", /^busy/.test(dr), dr);
      const r = await t.L(`(async () => { const A = window.__lulu3d.ctx; A.car.vx = A.car.vz = 0; const st = A.ads.buildAdState(), n = A.ads.debug.S.rewards; const how = await A.ads.watchForBuild("t"); return { st, how, n, n2: A.ads.debug.S.rewards }; })()`);
      t.check("build ad: parked = ready; watched to the end = \"watched\", no coin, no coin reward counted", r.st === "ready" && r.how === "watched" && r.n === r.n2 && await coins() === c0, JSON.stringify(r));
    }

    // a 🎉 party: never any ads (party.active stubbed on just for the game-over moment)
    const nShow = (await log()).filter(x => /show/.test(x)).length;
    for (let i = 0; i < 2; i++) {
      await g(`L3.startRun({ mode: "cruise", quick: true })`);
      await t.until(`__lulu3d.state === "playing"`, "party: drives");
      await g(`(() => { window.__partyDesc = Object.getOwnPropertyDescriptor(ctx.party, "active"); Object.defineProperty(ctx.party, "active", { get: () => true, configurable: true }); L3.setState("gameover", {}); })()`);
      await t.frames(6);
      t.check(`party game over #${i + 1}: no 📺 button`, await t.L(`!document.getElementById("adReward")`));
      await g(`Object.defineProperty(ctx.party, "active", window.__partyDesc)`);
    }
    t.check("no ads in a party", (await log()).filter(x => /show/.test(x)).length === nShow);
    const partySrc = require("fs").readFileSync(path.join(ROOT, "3d/js/features/party/index.js"), "utf8");
    t.check("party's OFF set turns ads off", /const OFF = new Set\(\[[^\]]*"ads"/.test(partySrc));
    await g(`L3.setState("title")`);
    await t.frames(6);

    t.check("app bundle: zero 404s / failed requests", bad.length === 0, bad.slice(0, 5).join(" | "));
    await t.shot("app-title");

    // ── 3. updates from the server ────────────────────────────────────────
    const OTA_DIRS = ["www-ota-next", "www-ota-bad", "www-ota-test", "www-ota-launch"].map(d => path.join(ROOT, d));
    const err0 = t.errors.length;
    try {
      t.check("ota: on in the app, running the bundled copy", await g(`ctx.native.ota.active && ctx.native.ota.debug.current.id === "builtin"`));
      t.check("ota: the bundled copy told the updater it's ready", (await t.L(`window.__otaLog || []`)).includes("ready"));
      t.check("ota: it read its own file list (what the phone already has)", await g(`ctx.native.ota.debug.state.have.split(",").length > 500 && ctx.native.ota.debug.state.builtin.length === 40`));
      await t.L(`(() => { const s = JSON.parse(localStorage.getItem("luluSaveV2")); s.otaSentinel = "keep-me"; localStorage.setItem("luluSaveV2", JSON.stringify(s)); })()`);
      const saveNow = () => t.L(`(() => { const s = JSON.parse(localStorage.getItem("luluSaveV2")); return JSON.stringify([s.totalCoins, s.ownedSkins, s.otaSentinel]); })()`);
      const saveBefore = await saveNow();

      makeCopy("www-ota-next", { "3d/index.html": h => h.replace("</head>", '<script>window.__otaMarker = "next";</script></head>') });
      makeCopy("www-ota-bad", { "3d/index.html": h => h.replace(/<script type="module" src="js\/main\.js"[^\n]*<\/script>/, "") });
      fs.mkdirSync(OTA_DIRS[2], { recursive: true });
      const put = (f, m) => fs.writeFileSync(path.join(OTA_DIRS[2], f), JSON.stringify(m));
      const next = manifestOf("www-ota-next", origin);
      next.notes = [{ title: "Road news", text: "A new road!" }];
      put("next.json", next);
      const corrupt = JSON.parse(JSON.stringify(next));
      corrupt.version = "test-corrupt"; corrupt.files["3d/index.html"][0] = "f".repeat(64);
      put("corrupt.json", corrupt);
      put("future.json", Object.assign({}, next, { version: "test-future", minNative: "9.0.0" }));
      put("bad.json", manifestOf("www-ota-bad", origin));
      put("old.json", Object.assign({}, next, { version: "test-old", committed: "2000-01-01T00:00:00Z" }));
      makeCopy("www-ota-launch", { "3d/index.html": h => h.replace("</head>", '<script>window.__otaMarker = "launch";</script></head>') });
      put("launch.json", Object.assign(manifestOf("www-ota-launch", origin), { notes: [
        { title: "🛝 A slide in the park", text: "Climb up and slide down.", id: "t-ota-slide", date: "2026-01-02", kind: "small", emoji: "🛝", t: "A slide in the park" },
        { title: "no id (an old channel's note)", text: "ignored by the list" }] }));
      const open = (q, label) => t.page.goto(`${origin}/www/3d/?test&pack=1&otaManifest=${q}`).then(() => t.until(`window.__lulu3d && __lulu3d.state === "title"`, label, 120000));
      const otaLog = () => t.L(`window.__otaLog || []`);
      const fake = () => t.L(`JSON.parse(localStorage.getItem("__fakeCapgo"))`);

      // a first launch with no internet: the bundled copy boots; the check fails quietly
      await t.L(`localStorage.removeItem("luluOtaV1")`);
      const offline = u => !u.href.startsWith(origin);
      await t.page.route(offline, r => r.abort("internetdisconnected"));
      await open("https://raw.githubusercontent.com/yehudab10/lulu-game/ota/stable.json", "ota: offline first launch boots to the title");
      t.check("ota: offline, the check fails quietly", await g(`ctx.native.ota.check()`) === "offline");
      // ▶ PLAY with no internet is never a dead end, and a controller answers the box (the title behind it stays put)
      await t.tap(0);
      await t.until(`document.querySelectorAll("dialog button").length === 3`, "ota: no internet → PLAY offers Retry / Play solo / Back", 30000);
      await t.frames(3);
      t.check("ota: …starting on Play solo, with what it means", await t.L(`document.querySelector("dialog button.focus")?.textContent === "Play solo" && /no other players/.test(document.querySelector("dialog small").textContent)`));
      await t.tap(15);
      t.check("ota: a controller moves inside the box, not the title behind it", await t.L(`document.querySelector("dialog button.focus")?.textContent === "Back" && document.querySelector("#screenCard .focus")?.id === "play"`),
        await t.L(`(document.querySelector("dialog button.focus")?.textContent || "none") + " / " + (document.querySelector("#screenCard .focus")?.id || "none")`));
      await t.tap(1); await t.frames(3);
      t.check("ota: ○ closes the box, still on the title", await t.L(`!document.querySelector("dialog") && __lulu3d.state === "title"`));
      await t.key("Enter");
      await t.until(`document.querySelectorAll("dialog button").length === 3`, "ota: the keyboard opens it too", 30000);
      await t.frames(3);
      await t.key("Enter");
      await t.until(`__lulu3d.state !== "title"`, "ota: Play solo starts the game", 60000);
      t.check("ota: …solo: online play is off for this run", await g(`ctx.native.ota.solo === true`) && await t.L(`!document.querySelector("dialog")`));
      await t.page.unroute(offline);

      // an app built from a newer commit than stable never goes BACK to the older copy
      await open("/www-ota-test/old.json", "ota: launches the bundled copy");
      t.check("ota: an older stable than the app's own copy is ignored", await g(`ctx.native.ota.check()`) === "bundled copy is newer");

      // a new copy: downloaded in the background, only the changed file, NOT switched under the running game
      await open("/www-ota-test/next.json&otaSolo=3000", "ota: launches the bundled copy");
      t.check("ota: back online, the next PLAY is no longer solo", await g(`ctx.native.ota.solo === false`));
      await t.L('(window.__holdDownload = true, window.__transfer = __lulu3d.ctx.native.ota.check(), true)');
      await t.until('!!window.__releaseDownload', "ota: transfer begins");
      await t.L('document.getElementById("play").click()');
      t.check("ota: Play shows live progress and incoming notes", await t.L('document.querySelector("dialog progress")?.value === 41 && document.querySelector("dialog").textContent.includes("A new road!")'));
      await t.until(`document.querySelectorAll("dialog button").length === 2 && /solo/i.test(document.querySelectorAll("dialog button")[1].textContent)`, "ota: a download that stops moving offers Play solo (never a dead end)", 20000);
      await t.L('(document.querySelector("dialog button").click(), window.__releaseDownload())');
      t.check("ota: a new copy downloads", await t.L('window.__transfer') === "downloaded", await g(`ctx.native.ota.debug.state.log.slice(-2).join(" | ")`));
      t.check("ota: only the changed file came down (the rest reused from the app)", (await otaLog()).includes("fetched:1"), (await otaLog()).join(","));
      t.check("ota: the running game is left alone", await t.L(`location.pathname === "/www/3d/" && !window.__otaMarker`));
      // Play switches without a relaunch, then continues once on the new copy.
      await t.L('document.getElementById("play").click()');
      const booted = await t.until(`location.pathname.startsWith("/www-ota-next/") && window.__lulu3d && __lulu3d.state === "title"`, "ota: Play boots the downloaded copy", 120000);
      if (booted) {
        t.check("ota: it is the new copy", await t.L(`window.__otaMarker === "next"`));
        await t.until(`(window.__otaLog || []).includes("ready") && !__lulu3d.ctx.native.ota.debug.state.trying`, "ota: the new copy says ready", 60000);
        await t.until("window.__continued === 1", "ota: Play continues after ready", 30000);
        const f = await fake();
        t.check("ota: …and the updater keeps it", f.bundles[f.current].status === "success" && f.bundles[f.current].version === "test-next");
        t.check("ota: the save is untouched across the update", (await saveNow()) === saveBefore, (await saveNow()) + " vs " + saveBefore);
        t.check("ota: now up to date", await g(`ctx.native.ota.check()`) === "up to date");
      }

      // a corrupted download is rejected (a file's fingerprint doesn't match)
      await open("/www-ota-test/corrupt.json", "ota: relaunch");
      t.check("ota: a corrupted download is rejected", await g(`ctx.native.ota.check()`) === "download failed" && await g(`ctx.native.ota.debug.state.pending === null`));
      t.check("ota: …and nothing was installed", Object.values((await fake()).bundles).every(b => b.version !== "test-corrupt"));

      // a copy that needs a newer app (native code this app doesn't have) is ignored, with one App Store note
      await open("/www-ota-test/future.json", "ota: relaunch");
      t.check("ota: a copy needing a newer app is ignored", await g(`ctx.native.ota.check()`) === "needs a newer app" && !(await otaLog()).some(x => /test-future/.test(x)));
      t.check("ota: …one 'new version in the App Store' note", await g(`ctx.native.ota.debug.state.storeNote === "9.0.0@2.0.0"`));

      // a copy that never reaches the title: rolled back to the last good copy, never tried again
      await open("/www-ota-test/bad.json", "ota: relaunch");
      t.check("ota: the broken copy downloads", await g(`ctx.native.ota.check()`) === "downloaded");
      await t.L('document.getElementById("play").click()');
      const back = await t.until(`location.pathname.startsWith("/www-ota-next/") && window.__lulu3d && __lulu3d.state === "title" && __lulu3d.ctx.native.ota.debug.state.bad.includes("test-bad")`,
        "ota: a copy that never reaches the title is rolled back to the last good one", 180000);
      if (back) {
        t.check("ota: …it really was tried (and marked failed)", Object.values((await fake()).bundles).some(b => b.version === "test-bad" && b.status === "error"));
        t.check("ota: …and is never tried again", await g(`ctx.native.ota.check()`) === "known bad");
        t.check("ota: the save is still untouched", (await saveNow()) === saveBefore);
      }

      // ✨ the list isn't one app-open behind (the owner, 2026-12-06): (a) the OLD copy's What's new learns the notes of the
      // copy that is coming; (b) a copy that finished downloading earlier is switched in at the next launch, before the
      // title — and stays ON the title (nobody pressed ▶ PLAY)
      await open("/www-ota-test/launch.json", "ota: relaunch (a newer copy is on the channel)");
      t.check("ota: a newer copy downloads behind the title", await g(`ctx.native.ota.check()`) === "downloaded" && await g(`ctx.native.ota.debug.state.pending && ctx.native.ota.debug.state.pending.version === "test-launch"`));
      t.check("ota: …and this copy's ✨ What's new already lists what it brings (never the note without an id)",
        await g(`ctx.whatsnew.debug.incoming.map(n => n.id).join() === "t-ota-slide" && ctx.whatsnew.debug.history().some(n => n.id === "t-ota-slide") && ctx.whatsnew.unseen().includes("t-ota-slide")`),
        await g(`JSON.stringify(ctx.whatsnew.debug.incoming)`));
      t.check("ota: …still the old copy (nothing switched under the title)", await t.L(`window.__otaMarker !== "launch"`));
      await t.page.goto(`${origin}/www/3d/?test&pack=1&otaManifest=/www-ota-test/launch.json`);
      const launched = await t.until(`location.pathname.startsWith("/www-ota-launch/") && window.__otaMarker === "launch" && window.__lulu3d && __lulu3d.state === "title"`,
        "ota: the next launch opens ON the copy that was ready (before the title)", 180000);
      if (!launched) t.check("ota: (why the launch switch didn't happen)", false, await g(`ctx.native.ota.debug.state.log.slice(-6).join(" | ")`) + " · " + await t.L(`location.pathname`));
      if (launched) {
        await t.until(`(window.__otaLog || []).includes("ready") && !__lulu3d.ctx.native.ota.debug.state.trying`, "ota: …it says ready", 60000);
        await t.frames(20);
        t.check("ota: …and waits on the title (a launch switch never starts a run)", await g(`ctx.state === "title" && ctx.native.ota.debug.state.good === "test-launch"`), await g(`ctx.state`));
        t.check("ota: …its own notes are code now (nothing left 'incoming')", await g(`ctx.native.ota.check()`) === "up to date" && await g(`ctx.whatsnew.debug.incoming.length === 0`));
        t.check("ota: …the save is untouched", (await saveNow()) === saveBefore);
      }
      // …but never on a channel that paused meanwhile (the brakes hold at launch too)
      await t.L(`(() => { const s = JSON.parse(localStorage.getItem("luluOtaV1")); s.pending = { id: "ghost", version: "test-ghost" }; localStorage.setItem("luluOtaV1", JSON.stringify(s)); })()`);
      put("ghost.json", Object.assign({}, next, { version: "test-ghost", paused: true }));
      await open("/www-ota-test/ghost.json", "ota: relaunch with a ready copy on a paused channel");
      t.check("ota: a paused channel: the launch switches nothing", await t.L(`!(window.__otaLog || []).some(x => /^set:ghost/.test(x))`) && await t.L(`location.pathname.startsWith("/www-ota-launch/") || location.pathname.startsWith("/www-ota-next/")`), (await otaLog()).join(","));
      await t.L(`(() => { const s = JSON.parse(localStorage.getItem("luluOtaV1")); s.pending = null; localStorage.setItem("luluOtaV1", JSON.stringify(s)); })()`);

      // the app never shows a silent screen: a copy whose game code doesn't load → after a while a plain panel
      // (what failed, which copy) with "Use the built-in copy" → back to the bundled game, that copy never retried
      await t.L(`(() => { const st = JSON.parse(localStorage.getItem("__fakeCapgo")); st.bundles.dead = { version: "test-dead", status: "success", dir: "/www-ota-bad/" }; st.current = "dead"; localStorage.setItem("__fakeCapgo", JSON.stringify(st)); })()`);
      await t.page.goto(`${origin}/www-ota-bad/3d/?test&pack=1&stuck=3000`);
      const panel = await t.until(`!!document.getElementById("nativeStuck") && /test-dead/.test(document.getElementById("nsVer").textContent)`, "stuck: the panel appears", 60000);
      if (panel) {
        t.check("stuck: it says the game didn't start + which copy", await t.L(`/didn't start/.test(document.getElementById("nativeStuck").textContent) && /downloaded/.test(document.getElementById("nsVer").textContent)`));
        t.check("stuck: 'Use the built-in copy' is offered", await t.L(`getComputedStyle(document.getElementById("nsBuilt")).display !== "none"`));
        await t.L(`document.getElementById("nsBuilt").click()`);
        const home = await t.until(`location.pathname.startsWith("/www/") && window.__lulu3d && __lulu3d.state === "title"`, "stuck: the built-in copy boots", 120000);
        if (home) t.check("stuck: …and that copy is never tried again", await g(`ctx.native.ota.debug.state.bad.includes("test-dead")`));
      }
    } finally {
      for (const d of OTA_DIRS) fs.rmSync(d, { recursive: true, force: true });
      // switching copies reloads the page while the old one may still be loading models: its cancelled
      // fetches surface as "Failed to fetch" on the page being left. That's the switch itself, not a bug.
      for (let i = t.errors.length - 1; i >= err0; i--) if (/^TypeError: Failed to fetch/.test(t.errors[i])) t.errors.splice(i, 1);
    }
  },
};
