// Headless smoke test for the whole game.
//
//   node scripts/smoke.js            # run it (needs `playwright` + Chromium)
//   node scripts/smoke.js --shots    # also save a screenshot per scene to smoke-shots/
//
// What it does: serves the repo root on a throwaway local port, boots
// classic.html (the 2D game) in headless Chromium with a FRESH save, then visits every major
// scene through its real entry function (via a test-only hook injected into
// the served copy of game.js — the file on disk is never touched) and mashes
// random taps + keys in each one. It fails on any uncaught page error and on
// any "Lulu frame error" the game loop swallowed (those would otherwise be
// invisible on the live site).
//
// Run it after `node build.js` and before pushing to main.
const http = require("http");
const fs = require("fs");
const path = require("path");

let chromium;
try { ({ chromium } = require("playwright")); }
catch (e) {
  console.error("smoke: the `playwright` package isn't installed.\n" +
    "  npm install --no-save playwright && npx playwright install chromium");
  process.exit(2);
}

const ROOT = path.resolve(__dirname, "..");
const SHOTS = process.argv.includes("--shots");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".png": "image/png", ".mp3": "audio/mpeg",
  ".webmanifest": "application/manifest+json", ".json": "application/json" };

// Expose a direct-eval hook INSIDE the game's IIFE so scenes can be entered
// through their real start functions: window.__lulu("startCookieCatch()").
function instrumentedGameJs() {
  const src = fs.readFileSync(path.join(ROOT, "game.js"), "utf8");
  const close = src.lastIndexOf("})();");
  if (close < 0) throw new Error("smoke: couldn't find the IIFE close in game.js");
  return src.slice(0, close) +
    "    window.__lulu = function (code) { return eval(code); };\n" +
    src.slice(close);
}

function serve() {
  const game = instrumentedGameJs();
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    if (url === "/game.js") { res.writeHead(200, { "Content-Type": MIME[".js"] }); return res.end(game); }
    const file = path.join(ROOT, url === "/" ? "classic.html" : url);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404); return res.end();
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r(server)));
}

// Every scene: [name, setup code evaluated inside the game, seconds to mash].
// Setups start from a fresh save with the tutorial done (except the first).
const SCENES = [
  ["menu (fresh player)",   "state = 'menu'", 2],
  ["story drive + tutorial", "save.tutorialDone = false; runMode = 'story'; resetGame(); state = 'playing'", 6],
  ["menu (veteran)",        "save.cruiseUnlocked = true; state = 'menu'", 3],
  ["cruise drive",          "runMode = 'cruise'; resetGame(); state = 'playing'", 8],
  ["story map",             "save.cruiseUnlocked = true; state = 'storyMap'", 3],
  ["shop",                  "state = 'shop'; shopTab = 'skins'; shopDetail = null", 4],
  ["shop bling",            "save.totalCoins = 3000; state = 'shop'; shopTab = 'bling'", 5],
  ["drive with every bling", "save.ownedDecor = DECOR.map(function (d) { return d.id; }); save.decor = 'unicorn'; save.horn = 'cucaracha'; runMode = 'cruise'; resetGame(); state = 'playing'", 5],
  ["quests",                "save.lifetimeScore = 300000; state = 'quests'; questScreenT = 0", 3],
  ["pause menu",            "runMode = 'cruise'; resetGame(); prevState = 'playing'; state = 'paused'", 3],
  ["parking minigame",      "runMode = 'cruise'; resetGame(); state = 'playing'; triggerParkingMinigame()", 5],
  ["parking challenge",     "startParkingChallenge()", 5],
  ["avigail porch",         "runMode = 'cruise'; resetGame(); startAvigailScene()", 5],
  ["salon",                 "runMode = 'cruise'; resetGame(); startSalonScene()", 5],
  ["cop bust",              "runMode = 'cruise'; resetGame(); state = 'playing'; startCopBust()", 5],
  ["arrest",                "runMode = 'cruise'; resetGame(); beginArrest(['SPEEDING'])", 5],
  ["jail cell",             "runMode = 'cruise'; resetGame(); goToJail(['SPEEDING'])", 5],
  ["courtroom",             "runMode = 'cruise'; resetGame(); openCourt(['SPEEDING'])", 6],
  ["hospital",              "runMode = 'cruise'; resetGame(); beginHospital('crash')", 5],
  ["on foot",               "runMode = 'cruise'; resetGame(); startFootWorld('carWreck')", 6],
  ["bar",                   "runMode = 'cruise'; resetGame(); startFootWorld('carWreck'); enterFootInterior('bars')", 4],
  ["school",                "runMode = 'cruise'; resetGame(); startFootWorld('carWreck'); enterFootInterior('school')", 4],
  ["hospital lobby",        "runMode = 'cruise'; resetGame(); startFootWorld('carWreck'); enterFootInterior('hospital')", 4],
  ["police precinct",       "runMode = 'cruise'; resetGame(); startFootWorld('carWreck'); enterFootInterior('police')", 4],
  ["beach",                 "runMode = 'cruise'; resetGame(); startFootWorld('carWreck'); enterFootInterior('beach')", 4],
  ["wedding",               "runMode = 'cruise'; resetGame(); startFootWorld('carWreck'); startFootWedding()", 6],
  ["scrapbook badges",      "save.cruiseUnlocked = true; openScrapbook(); scrapTab = 0", 3],
  ["scrapbook record",      "save.cruiseUnlocked = true; openScrapbook(); scrapTab = 1", 2],
  ["scrapbook crew",        "save.cruiseUnlocked = true; openScrapbook(); scrapTab = 2", 2],
  ["scrapbook stats",       "save.cruiseUnlocked = true; openScrapbook(); scrapTab = 3", 2],
  ["story finale (tour 2)",  "save.cruiseUnlocked = true; save.storyStop = 4; save.storyCycle = 1; runMode = 'story'; resetGame(); tripStopIdx = 4; tripArrival = { stop: TRIP_STOPS[4], t: 0, phase: 0, claimed: false, newPostcard: false }; state = 'arrival'", 4],
  ["Ima call (drive)",      "save.cruiseUnlocked = true; runMode = 'cruise'; resetGame(); state = 'playing'; gameTime = 40; imaCall = { phase: 'ring', t: 0, lines: IMA_CALL_LINES.slice(0, 3), ringBeat: 0 }", 6],
  ["chanukah menu + drive", "holidayTestDate = new Date(2026, 11, 9, 12); save.cruiseUnlocked = true; state = 'menu'", 6],
  ["purim drive (grogger)", "holidayTestDate = new Date(2027, 2, 23, 12); save.decor = 'crown'; runMode = 'cruise'; resetGame(); state = 'playing'", 5],
  ["sister picker",         "state = 'charSelect'", 2],
  ["dina bus",              "startDinaMode()", 3],
  ["dina run",              "startDinaMode(); startDinaRun()", 6],
  ["dina bedroom",          "enterDinaHome()", 4],
  ["dina bedroom + Mom",    "enterDinaHome(); momVisitCooldown = 0", 4],
  ["dina medal screen",     "startDinaMode(); dinaCoinsRun = 9; dinaStickers = 4; dinaEnding = 'ran'; bankDinaRunRewards(true); state = 'dinaCaught'; dinaRunTimer = 0", 3],
  ["morgan",                "enterDinaHome(); state = 'dinaMorgan'", 3],
  ["nap",                   "enterDinaHome(); state = 'dinaNap'", 3],
  ["cookie catch",          "save.totalCoins = 500; enterDinaHome(); startCookieCatch()", 5],
  ["sticker book",          "save.totalCoins = 500; enterDinaHome(); startStickerBook()", 4],
  ["random mash from menu", "save.cruiseUnlocked = true; save.totalCoins = 5000; state = 'menu'", 25],
];

// Behavior checks: [name, async fn(page, ev) → throws on failure]. `ev` runs
// code inside the game. Each gets a fresh page + save, like the scenes.
const CHECKS = [
  ["a game controller steers, boosts, honks and clicks menus", async (page, ev) => {
    await page.evaluate(() => {
      const pad = { id: "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)", index: 0, connected: true,
        mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
      window.__pad2d = pad;
      navigator.getGamepads = () => [pad];
    });
    const press = async (i, on) => { await page.evaluate(([i, on]) => { const b = window.__pad2d.buttons[i]; b.pressed = on; b.value = on ? 1 : 0; }, [i, on]); await page.waitForTimeout(120); };
    await ev("runMode = 'cruise'; resetGame(); state = 'playing'");
    await page.waitForTimeout(200);
    await press(15, true);
    if (!(await ev("keys.right"))) throw new Error("D-pad → didn't steer right");
    await press(15, false);
    if (await ev("keys.right")) throw new Error("releasing D-pad → didn't release");
    await press(7, true);
    if (!(await ev("keys.up"))) throw new Error("R2 didn't boost");
    await press(7, false);
    await press(9, true); await press(9, false);
    if ((await ev("state")) !== "paused") throw new Error("Options didn't pause (state " + (await ev("state")) + ")");
    // pointer: in the pause menu the left stick moves it and ✕ clicks where it is
    const before = await ev("padGP.cursor.x + ',' + padGP.cursor.y");
    await page.evaluate(() => { window.__pad2d.axes[0] = 1; });
    await page.waitForTimeout(300);
    await page.evaluate(() => { window.__pad2d.axes[0] = 0; });
    const after = await ev("padGP.cursor.x + ',' + padGP.cursor.y");
    if (before === after) throw new Error("stick didn't move the menu pointer");
    await press(0, true); await press(0, false);
    if (!(await ev("padGP.connected"))) throw new Error("controller not detected");
  }],
  ["Dina's run coins bank once (no sticker-book farming)", async (page, ev) => {
    await ev("save.totalCoins = 100; dinaCoinsRun = 50; enterDinaHome(); startStickerBook(); enterDinaHome(); enterDinaHome()");
    const c = await ev("save.totalCoins");
    if (c !== 100) throw new Error("coins went 100 → " + c);
  }],
  ["hiding the tab auto-pauses a drive", async (page, ev) => {
    await ev("runMode = 'cruise'; resetGame(); state = 'playing'");
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const st = await ev("state + '/' + prevState");
    if (st !== "paused/playing") throw new Error("state after hide: " + st);
  }],
  ["MUSIC / SOUND toggles survive a reload", async (page, ev) => {
    await ev("runMode = 'cruise'; resetGame(); prevState = 'playing'; state = 'paused'");
    await page.waitForTimeout(200);
    const h2 = (await ev("H")) / 2;   // logical canvas height varies (iPad clamps it)
    const box = await page.locator("#gameCanvas").boundingBox();
    const sy = box.height / (await ev("H"));
    await page.mouse.click(box.x + box.width / 2, box.y + (h2 + 26 + 23) * sy);   // MUSIC row
    await page.waitForTimeout(200);
    await page.mouse.click(box.x + box.width / 2, box.y + (h2 + 74 + 23) * sy);   // SOUND row
    await page.waitForTimeout(200);
    await page.reload();
    await page.waitForFunction(() => typeof window.__lulu === "function");
    const m = await ev("musicMuted + '/' + audioMuted");
    if (m !== "true/true") throw new Error("after reload music/sound muted = " + m);
  }],
  ["a corrupted save recovers from the backup", async (page, ev) => {
    await ev("save.totalCoins = 777; persistSave()");
    await page.reload();   // load → snapshots the good save into _bak
    await page.waitForFunction(() => typeof window.__lulu === "function");
    await page.evaluate(() => localStorage.setItem("luluSaveV2", "{not json"));
    await page.reload();
    await page.waitForFunction(() => typeof window.__lulu === "function");
    const c = await ev("save.totalCoins");
    if (c !== 777) throw new Error("coins after corrupt reload: " + c);
    const bad = await page.evaluate(() => localStorage.getItem("luluSaveV2_corrupt"));
    if (bad !== "{not json") throw new Error("corrupt text wasn't parked");
  }],
  ["CALM screen stills shake and softens flashes", async (page, ev) => {
    await ev("save.calmFx = true; runMode = 'cruise'; resetGame(); state = 'playing'; shakeTimer = 1; shakeIntensity = 12");
    await page.waitForTimeout(200);
    const r = await ev("shakeIntensity + '/' + flashA(0.8)");
    if (r !== "0/0.2") throw new Error("shake/flash in calm mode = " + r);
  }],
  ["lifetime stats tick even while quests are locked", async (page, ev) => {
    const n = await ev("save.lifetimeScore = 0; questAdd('honks10', 2); questBest('chain6', 5); stat('honks10') + '/' + statB('chain6')");
    if (n !== "2/5") throw new Error("stats after hooks = " + n);
  }],
  ["scrapbook save code round-trips (and restores via LOAD CODE)", async (page, ev) => {
    const same = await ev("save.totalCoins = 999; save.mpName = 'Lulu 💖'; var c = saveToCode(); " +
      "JSON.stringify(codeToSave(c)) === JSON.stringify(save)");
    if (!same) throw new Error("code didn't round-trip");
    const code = await ev("saveToCode()");
    await ev("save.totalCoins = 1; persistSave(); save.cruiseUnlocked = true; openScrapbook(); scrapTab = 3");
    page.on("dialog", d => d.type() === "prompt" ? d.accept(code) : d.accept());
    await page.waitForTimeout(300);
    const r = await ev("JSON.stringify(scrapBackupRects().load)");
    const box = await page.locator("#gameCanvas").boundingBox();
    const sc = box.height / (await ev("H")), L = JSON.parse(r);
    await Promise.all([
      page.waitForNavigation({ timeout: 8000 }),
      page.mouse.click(box.x + (L.x + L.w / 2) * sc, box.y + (L.y + L.h / 2) * sc),
    ]);
    await page.waitForFunction(() => typeof window.__lulu === "function");
    const c2 = await ev("save.totalCoins + '/' + save.mpName");
    if (c2 !== "999/Lulu 💖") throw new Error("after LOAD CODE: " + c2);
  }],
  ["bling: 1st tap previews, 2nd tap buys + equips; every horn plays", async (page, ev) => {
    const r = await ev("save.totalCoins = 1000; state = 'shop'; shopTab = 'bling'; " +
      "var L = blingLayout(), c = L.cells.filter(function (x) { return x.it.id === 'crown'; })[0], tap = { x: c.x + 5, y: c.y + 5 }; " +
      "blingClick(tap); var a = save.totalCoins + '/' + (save.decor || 'none'); blingClick(tap); " +
      "a + ' → ' + save.totalCoins + '/' + save.decor + '/' + blingOwned('decor', 'crown')");
    if (r !== "1000/none → 550/crown/true") throw new Error("purchase flow: " + r);
    await ev("HORNS.forEach(function (h) { playPlayerHorn(330, h.id); }); 1");
    await ev("save.horn = 'shofar'; runMode = 'cruise'; resetGame(); state = 'playing'; honkQueued = true");
    await page.waitForTimeout(300);
  }],
  ["dina: medals + best haul, Mom's hug pays once, sticker Clear needs 2 taps", async (page, ev) => {
    const m = await ev("startDinaMode(); dinaCoinsRun = 9; dinaStickers = 4; bankDinaRunRewards(true); " +
      "var a = dinaRunMedal + '/' + save.dinaMedals.gold + '/' + save.dinaBest; " +
      "dinaCoinsRun = 2; dinaStickers = 0; bankDinaRunRewards(false); a + ' ' + dinaRunMedal");
    if (m !== "gold/1/13 bronze") throw new Error("medals: " + m);
    const hug = await ev("save.totalCoins = 10; enterDinaHome(); momVisit = { phase: 1, t: 0, line: 'hi', hugged: false, hugT: 0 }; " +
      "var p = momVisitPos(); momVisitTap({ x: p.x, y: p.y - 10 }); momVisitTap({ x: p.x, y: p.y - 10 }); save.totalCoins");
    if (hug !== 11) throw new Error("coins after two hugs: " + hug);
    const clr = await ev("save.stickerBook = [{ kind: 'star', x: 100, y: 200, rot: 0, scale: 1 }]; startStickerBook(); " +
      "clickQueue = { x: W - 60, y: H - 32 }; updateStickerBook(0.016); var n1 = save.stickerBook.length; " +
      "clickQueue = { x: W - 60, y: H - 32 }; updateStickerBook(0.016); n1 + '/' + save.stickerBook.length");
    if (clr !== "1/0") throw new Error("sticker clear: " + clr);
  }],
  ["story: tour 2 pays 1.5× + a jackpot at Vegas", async (page, ev) => {
    const r = await ev("save.cruiseUnlocked = true; save.storyStop = 4; save.storyCycle = 1; runMode = 'story'; resetGame(); " +
      "tripStopIdx = 4; tripArrival = { stop: TRIP_STOPS[4], t: 0, phase: 0, claimed: false, newPostcard: false }; state = 'arrival'; " +
      "updateArrival(0.016); tripArrival.reward + '/' + tripArrival.jackpot + '/' + save.storyCycle");
    if (r !== "300/500/2") throw new Error("reward/jackpot/cycle = " + r);
  }],
  ["Ima's call: honk declines (+10); a full call flips steering then pays +30", async (page, ev) => {
    const d = await ev("save.cruiseUnlocked = true; runMode = 'cruise'; resetGame(); state = 'playing'; save.totalCoins = 0; " +
      "imaCall = { phase: 'ring', t: 0, lines: ['a', 'b', 'c'], ringBeat: 0 }; honkQueued = true; updateImaCall(0.016, false); " +
      "imaCall.result + '/' + save.totalCoins");
    if (d !== "declined/10") throw new Error("decline: " + d);
    const f = await ev("imaCall = { phase: 'talk', t: 0, lines: ['a', 'b', 'c'], ringBeat: 0 }; var talking = imaCallTalking(); " +
      "for (var i = 0; i < 500; i++) updateImaCall(0.016, false); talking + '/' + imaCall.result + '/' + save.totalCoins + '/' + imaCallTalking()");
    if (f !== "true/full/40/false") throw new Error("full call: " + f);
  }],
  ["holidays: Chanukah night 3 detected, gift once per day; none on a plain day", async (page, ev) => {
    const r = await ev("holidayTestDate = new Date(2026, 11, 7, 12); var c = currentHoliday(); save.totalCoins = 0; save.holidayGiftKey = null; menuMsgTimer = 0; " +   // (the key: on the real 2026-12-07 the menu had already given today's gift, so the check found none)
      "holidayMenuTick(); menuMsgTimer = 0; holidayMenuTick(); c.h.id + '/' + c.dayNum + '/' + save.totalCoins");
    if (r !== "chanukah/3/18") throw new Error("chanukah: " + r);
    const p = await ev("holidayTestDate = new Date(2027, 2, 23, 12); (currentHoliday() || {h:{}}).h.id");
    if (p !== "purim") throw new Error("purim 2027 (Adar II) not detected: " + p);
    const n = await ev("holidayTestDate = new Date(2026, 9, 21, 12); String(currentHoliday())");
    if (n !== "null") throw new Error("plain day returned " + n);
  }],
  ["tablet mode can't leak past the menu", async (page, ev) => {
    await ev("inTabletMode = true; runMode = 'cruise'; resetGame(); state = 'playing'");
    await page.waitForTimeout(200);
    await ev("state = 'menu'");   // e.g. a tablet run that exited via jail → menu
    await page.waitForTimeout(200);
    if (await ev("inTabletMode")) throw new Error("inTabletMode still set on the menu");
  }],
];

const KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "m", "h", "e"];

async function mash(page, seconds, rnd) {
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    const r = rnd();
    if (r < 0.55) await page.mouse.click(Math.floor(rnd() * 480), Math.floor(rnd() * 854));
    else {
      const k = KEYS[Math.floor(rnd() * KEYS.length)];
      await page.keyboard.down(k); await page.waitForTimeout(80 + rnd() * 200); await page.keyboard.up(k);
    }
    // Never pause/quit via keyboard (Escape/P) — random taps already cover menus.
    await page.waitForTimeout(60 + rnd() * 160);
  }
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

(async () => {
  const server = await serve();
  const base = "http://127.0.0.1:" + server.address().port + "/classic.html";
  const browser = await chromium.launch();
  if (SHOTS) fs.mkdirSync(path.join(ROOT, "smoke-shots"), { recursive: true });

  const only = process.env.SMOKE_ONLY ? new RegExp(process.env.SMOKE_ONLY, "i") : null;
  const failures = [];

  for (const [name, fn] of CHECKS) {
    if (only && !only.test("check: " + name)) continue;
    const ctx = await browser.newContext({ viewport: { width: 480, height: 854 } });
    const page = await ctx.newPage();
    const ev = code => page.evaluate(c => window.__lulu(c), code);
    let err = null;
    try {
      await page.goto(base);
      await page.waitForFunction(() => typeof window.__lulu === "function", null, { timeout: 15000 });
      await page.mouse.click(5, 840);
      await ev("save.tutorialDone = true; save.mpAutoOff = true");
      await fn(page, ev);
    } catch (e) { err = e.message.split("\n")[0]; }
    console.log((err ? "✗ " : "✓ ") + "check: " + name);
    if (err) { console.log("     " + err); failures.push("check: " + name); }
    await ctx.close();
  }

  for (let i = 0; i < SCENES.length; i++) {
    const [name, setup, secs] = SCENES[i];
    if (only && !only.test(name)) continue;
    const ctx = await browser.newContext({ viewport: { width: 480, height: 854 } });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", e => errs.push("pageerror: " + (e.stack || e.message).split("\n").slice(0, 3).join(" | ")));
    page.on("console", m => {
      if (m.type() !== "error") return;
      const t = m.text();
      // Network noise (offline relay, missing optional assets) isn't a game bug.
      if (/Failed to load resource|WebSocket|net::ERR_/i.test(t)) return;
      errs.push("console: " + t.slice(0, 300));
    });
    try {
      await page.goto(base);
      await page.waitForFunction(() => typeof window.__lulu === "function", null, { timeout: 15000 });
      await page.mouse.click(5, 840);   // first gesture: unlocks audio (harmless spot)
      await page.evaluate(code => window.__lulu(
        "save.tutorialDone = true; save.mpAutoOff = true; " + code), setup);
      await page.waitForTimeout(400);
      if (SHOTS) await page.screenshot({ path: path.join(ROOT, "smoke-shots", String(i).padStart(2, "0") + "-" + name.replace(/\W+/g, "_") + ".png") });
      await mash(page, secs, seeded(1000 + i));
    } catch (e) {
      errs.push("harness: " + e.message.split("\n")[0]);
    }
    const st = await page.evaluate(() => { try { return window.__lulu("state"); } catch (e) { return "?"; } }).catch(() => "?");
    console.log((errs.length ? "✗ " : "✓ ") + name.padEnd(24) + " (ended in " + st + ")");
    // A broken draw repeats every frame — show each distinct error once.
    const uniq = [...new Set(errs)];
    uniq.slice(0, 5).forEach(e => console.log("     " + e.split("\n").slice(0, 3).join(" | ")));
    if (errs.length > 1) console.log("     (" + errs.length + " errors, " + uniq.length + " distinct)");
    if (errs.length) failures.push(name);
    await ctx.close();
  }
  await browser.close();
  server.close();
  if (failures.length) {
    console.error("\nsmoke: " + failures.length + " failure(s): " + failures.join(", "));
    process.exit(1);
  }
  console.log("\nsmoke: all checks passed and every scene ran clean.");
})();
