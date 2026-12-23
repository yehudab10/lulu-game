// 🚪 THE FIRST START ON A SLOW LINE (models.js › THE FIRST START, onegame/playgate.js, index.html › earlyPlay) — as a player
// meets it (no ?test), on LOW and MEDIUM, a new save and an old one. The line is played by the test: which models are let through, when.
//   • ▶ PLAY stands on the loading screen before a single script is in; pressed there it's remembered
//   • the title comes up on its own few models, everything else still on the way; the list index.html asks for early is right
//   • her street comes next, nothing else shares the line with it; ▶ PLAY waits for ALL of it (houses, people, her parked car,
//     the street standing) and says how far it is; then she starts at home by herself, and nothing on her street was missing
//   • a file lost twice on the way is asked for again: no error, no half street; the title's own files too ("Trying again…")
//   • a new player's name card gets its turn first; a party link has no button (it joins by itself); Enter and a controller press it too
const fs = require("fs"), path = require("path");
const LIST = /list = "([^"]+)"\.split/.exec(fs.readFileSync(path.join(__dirname, "../../3d/index.html"), "utf8"))[1].split(" ");
module.exports = { name: "firststart", async run(t) {
  const base = new URL(t.page.url()).origin, browser = t.page.context().browser();
  /** A player's page with a line of its own: o.line(file, nth try) → true (through) | "drop" | a promise of either. */
  async function open(o = {}) {
    const c = await browser.newContext({ viewport: { width: 640, height: 296 }, hasTouch: !!o.touch }), P = { c, errors: [], asked: [], tries: {} };
    await c.addInitScript(o => { if (o.save && !localStorage.getItem("lulu3dSave")) localStorage.setItem("lulu3dSave", JSON.stringify(o.save)); if (o.pad) { window.__pad = false; navigator.getGamepads = () => [{ connected: true, id: "test", mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === 0 && window.__pad, value: 0 })) }]; } }, { save: o.save, pad: o.pad });
    await c.route(/fonts\.(googleapis|gstatic)\.com|workers\.dev/, r => r.abort()); await c.routeWebSocket(/workers\.dev/, w => w.close());
    if (o.scripts) await c.route(/\/3d\/js\/main\.js/, async r => { await o.scripts; r.continue().catch(() => {}); });
    await c.route(/\/3d\/assets\/[^/]+\.glb/, async r => {
      const f = r.request().url().split("/").pop().replace(/\.glb.*/, ""); P.asked.push(f);
      const v = o.line ? await o.line(f, P.tries[f] = (P.tries[f] || 0) + 1) : true;
      (v === "drop" ? r.abort("connectionreset") : r.continue()).catch(() => {});
    });
    const p = P.p = await c.newPage();
    p.on("pageerror", e => P.errors.push(String(e && e.stack || e).slice(0, 240)));
    p.on("console", m => { if (m.type() === "error" && !/net::|Failed to load resource|WebSocket|fonts\.g/.test(m.text())) P.errors.push(m.text().slice(0, 240)); });
    P.is = (code, ms = 60000) => p.waitForFunction(code, null, { timeout: ms, polling: 60 }).then(() => true, () => false);
    P.get = code => p.evaluate(code);
    await p.goto(`${base}/3d/?src=1${o.q || ""}`, { waitUntil: "commit" });
    return P;
  }
  const TITLE = `window.__lulu3d && __lulu3d.state === "title" && !!document.querySelector("#screenCard #play")`, HOME = `__lulu3d.state === "footRun" && __lulu3d.ctx.foot.phase === "walk"`;
  const gate = () => { let go; const p = new Promise(r => { go = r; }); p.go = go; return p; };

  const story = async tier => {
    const isNew = tier === "medium", at = isNew ? "MEDIUM, a new player" : "LOW, an old save", scripts = gate(), street = gate();
    let phase = 0; const firstAsked = new Set(), second = new Set();
    const save = { settings: { quality: tier } }; if (!isNew) Object.assign(save, { best: 1000, f: { meta: { tutorialDone: true } } });
    const T = await open({ save, scripts, touch: !isNew, line: async (f, n) => {
      if (f === "ima_person") phase = 1;          // (Ima at the door is the first of her street)
      if (phase === 0) { firstAsked.add(f); return true; }
      second.add(f);
      if (/^(homes_street|town_mw_house)$/.test(f) && n <= 2) { await street; return "drop"; }        // (lost twice on the way)
      await street; return true; } });
    try {
      t.check(`${at}: ▶ PLAY is there before the scripts`, await T.is(`(() => { const b = document.getElementById("earlyPlay"); return !!b && !b.hidden && b.getBoundingClientRect().height > 40 && !window.__lulu3d; })()`, 15000));
      await (isNew ? T.p.click("#earlyPlay") : T.p.tap("#earlyPlay"));
      t.check("…pressed, it says she's as good as in", await T.get(`document.getElementById("earlyPlay").className === "on" && /as soon as/.test(document.getElementById("earlySub").textContent)`));
      await T.get(`(() => { window.__ev = []; const iv = setInterval(() => { const L = window.__lulu3d; if (!L) return; clearInterval(iv); L.on("run:start", () => { const c = L.ctx, h = c.town.homeId, H = c.home; __ev.push({ up: (c.town.buildAt(h, c.town.home.exitS) || {}).ready === true || c.town.active, info: c.playGateInfo() }); }); }, 5); })()`);
      scripts.go();
      if (!t.check("…the title comes up with her street still on the way", await T.is(TITLE, 90000), T.errors[0])) return;
      const lib = await T.get(`import("./js/models.js").then(m => { const H = m.homeModels(), F = m.modelFiles(); window.__M = m; return { on: H.on, keys: H.keys, held: H.held, later: H.later, files: Object.fromEntries(Object.entries(F).map(([k, f]) => [k, f.split("/").pop().replace(".glb", "")])) }; })`);
      t.check("…on its own models: ≤ 20 files", firstAsked.size <= 20, [...firstAsked].join(" "));
      t.check("…the ones index.html asks for early are all among them", LIST.every(f => firstAsked.has(f)), LIST.filter(f => !firstAsked.has(f)).join());
      const mine = new Set(lib.keys.flatMap(k => [lib.files[k], lib.files[k + "__look"]]).filter(Boolean)), other = [...second].filter(f => !mine.has(f));
      t.check("her street comes next, and nothing else shares the line with it", lib.on && lib.keys.length > 45 && lib.held > 40 && !other.length, `${lib.keys.length} of hers, ${lib.held} waiting, others: ${other.slice(0, 5)}`);
      t.check("…the people on it and the stop by her house too", ["imaPerson", "homesStreet", "town_bochur", "rides_busstop"].every(k => lib.keys.includes(k)) && (tier === "low" || lib.keys.includes("luluCarLite")), lib.keys.join(" ").slice(0, 200));
      t.check("the press from the loading screen is waiting on the title", await T.is(`__lulu3d.ctx.playGateInfo().waiting && /Getting your street ready… \\d+%/.test((document.querySelector("#screenCard #play .t-s") || {}).textContent)`, 20000));
      await T.p.waitForTimeout(1200);
      t.check(isNew ? "…pressed with a mouse: the keys are what it speaks of" : "…pressed with a finger: it's touch from there on, nothing else touched", await T.get(`import("./js/input.js").then(m => m.input.device)`) === (isNew ? "keyboard" : "touch"));
      t.check("…and doesn't start on half a street", await T.get(`__lulu3d.state === "title" && !__ev.length`));
      if (isNew) {          // (she looks round the title meanwhile: that opens at once, and so does all that was held back)
        await T.get(`document.querySelector("#screenCard #tg_garage, #screenCard [data-tg]").click()`); await T.p.waitForTimeout(300);
        t.check("she opens the garage while she waits: nothing is held back any more", await T.get(`__M.homeModels().held === 0`));
        await T.get(`__lulu3d.openView("home")`);
      }
      street.go();
      if (!t.check("the street is in: she starts at home by herself", await T.is(HOME, 90000), T.errors[0])) return;
      if (!isNew) t.check("…and the stick is there for her thumb", await T.is(`!document.getElementById("touch").classList.contains("hidden")`, 5000));
      const ev = await T.get(`__ev[0]`), missing = await T.get(`__M.homeModels().keys.filter(k => !__M.models[k])`);
      t.check("…with the street standing and nothing on it missing (two files were lost twice on the way)", ev && ev.up && !missing.length && T.tries.homes_street >= 3 && T.tries.town_mw_house >= 3, JSON.stringify({ ev, missing, tries: [T.tries.homes_street, T.tries.town_mw_house] }));
      t.check("…then the rest comes", await T.is(`__M.homeModels().held === 0 && __M.homeModels().later.every(k => __M.models[k])`, 60000));
      t.check(`${at}: no error on the way`, !T.errors.length, T.errors.slice(0, 2).join(" | "));
    } finally { await T.c.close(); }
  };

  const small = async () => {
    // the title's own files get lost; the name card; the keys
    let lost = 0;
    const T = await open({ save: { settings: { quality: "low" } }, line: (f, n) => (f === "world_home" && n <= 4 ? (lost++, "drop") : true) });
    try {
      t.check("a file of the title is lost four times: it says so and tries again", await T.is(`/connection dropped/.test((document.getElementById("loadText") || {}).textContent || "")`, 60000));
      await T.p.keyboard.press("Enter");
      t.check("Enter presses ▶ PLAY on the loading screen", await T.get(`__lulu3dEarly.pressed && document.getElementById("earlyPlay").className === "on"`));
      await T.is(`!!(window.__lulu3d && __lulu3d.ctx.nameAsk)`);
      await T.get(`(() => { window.__card = { open: false, done: false }; __lulu3d.ctx.nameAsk = () => __card; setTimeout(() => { __card.open = true; }, 0); })()`);
      if (!t.check("…and the title comes", await T.is(TITLE, 90000), T.errors[0])) return;
      t.check("…lost and found", lost === 4);
      await T.is(`!!__lulu3d.ctx.town.buildAt(__lulu3d.ctx.town.homeId, __lulu3d.ctx.town.home.exitS) && __lulu3d.ctx.town.buildAt(__lulu3d.ctx.town.homeId, __lulu3d.ctx.town.home.exitS).ready`, 60000);
      await T.p.waitForTimeout(1000);
      t.check("a new player's name card is up: ▶ PLAY waits for it, the street ready behind it", await T.get(`__lulu3d.state === "title" && __lulu3d.ctx.playGateInfo().waiting`));
      await T.get(`(() => { __card.open = false; __card.done = true; })()`);
      t.check("…name picked: in she goes", await T.is(HOME, 60000), T.errors[0]);
      t.check("no error on the way (2)", !T.errors.length, T.errors.slice(0, 2).join(" | "));
    } finally { await T.c.close(); }
    const never = gate(), L = await open({ q: "&party=ABCD", scripts: never }), K = await open({ pad: true, scripts: never });
    try {
      await L.is(`!!window.__lulu3dEarly`, 15000); t.check("a party link has no ▶ PLAY to press: it joins by itself", await L.get(`document.getElementById("earlyPlay").hidden`));
      await K.is(`!!window.__lulu3dEarly`, 15000); await K.p.waitForTimeout(200); await K.get(`window.__pad = true`);
      t.check("a controller's ✕ presses it", await K.is(`__lulu3dEarly.pressed`, 5000));
      await K.p.reload({ waitUntil: "commit" });
      t.check("…and a page that had to start over remembers it", await K.is(`window.__lulu3dEarly && __lulu3dEarly.pressed && document.getElementById("earlyPlay").className === "on"`, 15000));
    } finally { never.go(); await L.c.close(); await K.c.close(); }
  };
  await story("low"); await story("medium"); await small();
} };
