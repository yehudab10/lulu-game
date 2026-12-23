// 📲 features/apps — apps on the Kumquat phones (roadmap 63, stage 1): the Apps icon by phone model (the Mini has none),
// the folder (THREE apps on a new phone and nothing else: no clutter), the screen kit used through the three + the examples with a finger, the keys and a
// pad, the question before an app sees anything of hers (and "no" really means no), what an app remembers (outside the
// save), an app that misbehaves (cut off, the game untouched), the SDK's own contract in a live game (plain copies, never
// a throw) and THE COIN PROOF: every app mashed at random never moves a coin. Phone-shaped screens both ways up.
module.exports = {
  name: "apps",
  viewport: { width: 1280, height: 720 },
  query: "&enable=town,law,atmos,phone,places,foot,pins,fuel,cars,carcare,day,hustle,coach,cameras,cityhall,phonestore,apps&apps=1&appstier=1&phonestore=1",
  save2d: { totalCoins: 777, cruiseUnlocked: true, ownedSkins: ["pink"], selectedSkin: "pink" },
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game, A = `ctx.apps`, D = `ctx.apps.debug`;
    const step = async (label, fn) => { try { await fn(); } catch (e) { t.check(`${label}: threw`, false, String(e && e.message || e).slice(0, 240)); } };
    const coins = () => t.L(`import("./js/core/save.js").then(m => m.wallet.coins)`);
    const q = sel => t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? e.textContent : null; })()`);
    const count = sel => t.L(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
    const clickSel = async sel => { const ok = await t.L(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; };
    const clickText = async (re, scope = "#lpApp") => { const ok = await t.L(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(scope)} + " button")].find(b => ${re}.test(b.textContent.trim())); if (e) e.click(); return !!e; })()`); await t.frames(2); return ok; };
    const texts = () => t.L(`[...document.querySelectorAll("#paItems .pa-t")].map(e => e.textContent)`);
    const page = () => g(`${D}.NAV.page`);
    const openFolder = async () => { await g(`(ctx.phone.closePhone(), true)`); await t.frames(2); const ok = await g(`ctx.phone.openPhone("apps")`); await t.frames(3); return ok; };
    const home = async () => { for (let i = 0; i < 6 && await page() !== "home"; i++) { await clickSel("#lpBackBtn"); } return await page() === "home"; };
    const fits = () => t.L(`(() => { const el = document.getElementById("lpApp"); if (!el) return "no app"; const r = el.getBoundingClientRect(); const bad = [...el.querySelectorAll("button, .pa-t, .pa-in, .pa-step, .pa-rowd")].filter(b => { const x = b.getBoundingClientRect(); return x.width > 0 && (x.left < r.left - 1 || x.right > r.right + 1); }); return el.scrollWidth > el.clientWidth + 1 ? "scrolls sideways " + el.scrollWidth + ">" + el.clientWidth : bad.length ? bad.length + " things stick out: " + bad[0].className : ""; })()`);

    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun" || __lulu3d.state === "playing"`, "PLAY")) return;
    await g(`(ctx.traffic && (ctx.traffic.config.enabled = false, ctx.traffic.clear()), ctx.law && ctx.law.hold && ctx.law.hold(9999), true)`);
    const c0 = await coins();

    // ── which phone gets Apps ──
    await step("the phones", async () => {
      t.check("ctx.apps is live on a Kumquat 7 (4 places)", await g(`${A}.live() && ${A}.tier() === 1 && ${A}.slots() === 4`));
      const apps = await g(`ctx.phone.apps()`);
      t.check("the 📱 has ONE new icon, Apps — and is still one 3 × 3 screen", apps.includes("apps") && apps.length <= 9, `${apps.length}: ${apps.join(",")}`);
      await g(`(${D}.tier_(0), true)`);
      t.check("the Kumquat Mini has no Apps icon at all (nothing greyed out)", !(await g(`${A}.live()`)) && !(await g(`ctx.phone.apps()`)).includes("apps"));
      await g(`(${D}.tier_(2), true)`); t.check("the 7 Pro keeps 10", await g(`${A}.slots()`) === 10);
      await g(`(${D}.tier_(3), true)`); t.check("the Ultra keeps 20", await g(`${A}.slots()`) === 20);
      // the REAL phone (features/phonestore): Apps follows the model in her hand
      const real = [];
      for (const id of ["mini", "k7", "k7pro", "k7max"]) { await g(`(${D}.tier_("phone"), ctx.phonestore.debug.SV.model = ${JSON.stringify(id)}, true)`); real.push(`${id}:${await g(`${A}.live()`) ? await g(`${A}.slots()`) : "none"}`); }
      t.check("with the phone store on, Apps follows the phone she really holds (Mini: none · 7: 4 · 7 Pro: 10 · Ultra: 20)", await g(`ctx.phonestore.live`) && real.join() === "mini:none,k7:4,k7pro:10,k7max:20", real.join());
      await g(`(ctx.phonestore.on_(false), true)`);
      t.check("…and with the phone store OFF nobody has a Kumquat 7, so there is no Apps icon", !(await g(`${A}.live()`)));
      await g(`(ctx.phonestore.on_(true), ctx.phonestore.debug.reset(), true)`);
      await g(`(${D}.tier_(1), ${D}.on_(false), true)`);
      t.check("THE SWITCH off → no icon, nothing opens", !(await g(`${A}.live()`)) && !(await g(`ctx.phone.apps()`)).includes("apps") && !(await g(`${A}.open("k.notes")`)));
      await g(`(${D}.on_(true), true)`);
      const m0 = await g(`ctx.G.mode`);
      await g(`(ctx.G.mode = "dina", true)`);
      t.check("Dina's mode gets nothing", !(await g(`${A}.live()`)));
      await g(`(ctx.G.mode = ${JSON.stringify(m0)}, true)`);
      t.check("the source ships with the switch ON and the iPhone app included (the owner's call; `native` is the brake)", await t.L(`fetch("./js/features/apps/data.js").then(r => r.text()).then(s => /SWITCH = \\{ on: true, native: true, grove: true \\}/.test(s))`));
    });

    // ── the folder ──
    await step("the folder", async () => {
      t.check("the phone opens on Apps", await openFolder() && await page() === "home");
      t.check("NO CLUTTER: a new Kumquat 7 has THREE apps (Pump Finder, Tickets & Points, Notes) and a place to spare", await count("#lpApp .pa-app") === 3 && (await g(`${A}.kept()`)).join() === "k.gas,k.record,k.notes" && /3 of 4/.test(await q("#lpApp .pa-sec") || ""), (await g(`${A}.kept()`)).join());
      t.check("…and nothing else but ONE row to make her own (the Workshop; test `appsbuild`): no list of more apps, no note, no empty shelf", await count("#lpApp [data-info]") === 0 && await count("#lpApp .lp-note") === 0 && await count("#lpApp .pa-sec") === 2 && await count(`#lpApp [data-draft="new"]`) === 1 && (await g(`${A}.list().length`)) === 3);
      await t.shot("folder");
      t.check("(the test puts the six examples on this phone's list, to use every screen part)", await g(`${D}.examples()`) === 9 && await openFolder() && await count("#lpApp [data-info]") === 6);
      t.check("every icon is a DRAWN one (no emoji on the tiles)", await t.L(`[...document.querySelectorAll("#lpApp .pa-tile")].every(e => e.querySelector("svg") && !/\\p{Extended_Pictographic}/u.test(e.textContent))`));
      t.check("it fits the phone (nothing sticks out sideways)", await fits() === "", await fits());
      await t.shot("folder-examples");
    });

    // ── Notes: typing, remembering, screens ──
    await step("notes", async () => {
      await clickSel(`#lpApp [data-open="k.notes"]`);
      t.check("Notes opens straight away (it asks to see nothing of hers)", await page() === "app" && await g(`${D}.RUN.app.id`) === "k.notes" && /Notes/.test(await q("#lpApp .pa-top b") || ""));
      await t.L(`(() => { const i = document.querySelector("#lpApp input.pa-in"); i.focus(); i.value = "Bring Bubbe's kugel dish back"; return true; })()`);
      await t.page.keyboard.press("p"); await t.page.keyboard.press("Tab"); await t.frames(2);       // (keys the GAME uses: typing must not close the phone)
      t.check("typing in an app never reaches the game's keys (the phone stays open)", await g(`ctx.phone.isOpen`) && await page() === "app");
      await t.L(`(() => { const i = document.querySelector("#lpApp input.pa-in"); i.value = "Bring Bubbe's kugel dish back"; return true; })()`);
      await clickText(/^Add note$/);
      t.check("a typed note is added by the button she taps next (the text box hands it over first)", (await t.L(`[...document.querySelectorAll("#paItems .pa-row b")].map(e => e.textContent)`)).includes("Bring Bubbe's kugel dish back"));
      await clickText(/^Buy milk$/);
      const rows = await t.L(`[...document.querySelectorAll("#paItems .pa-row b")].map(e => e.textContent)`);
      t.check("a quick note works without typing (a pad player can use it)", rows[0] === "Buy milk" && rows.length === 2, rows.join("|"));
      t.check("what it remembers is in its OWN store, not the game save", await t.L(`(() => { const d = JSON.parse(localStorage.getItem("lulu3dApps") || "{}"); return !!(d["k.notes"] && d["k.notes"].notes.length === 2); })()`) || (await t.frames(20), await t.L(`JSON.parse(localStorage.getItem("lulu3dApps") || "{}")["k.notes"].notes.length === 2`)));
      await clickText(/^Buy milk$/, "#paItems");
      t.check("a row opens the note's own screen", /Buy milk/.test((await texts()).join("|")) && await g(`${D}.RUN.rt.nav.length`) === 2);
      await clickSel("#lpBackBtn");
      t.check("the phone's ‹ Back goes one screen back inside the app…", await page() === "app" && await g(`${D}.RUN.rt.nav.length`) === 1);
      await clickSel("#lpBackBtn");
      t.check("…then to the folder (the app is closed)", await page() === "home" && await g(`${D}.RUN.rt`) === null);
      await clickSel(`#lpApp [data-open="k.notes"]`);
      t.check("opened again, the notes are still there", (await t.L(`[...document.querySelectorAll("#paItems .pa-row b")].map(e => e.textContent)`)).length === 2);
      await t.shot("notes");
      await home();
    });

    // ── Calculator: a grid of buttons ──
    await step("calculator", async () => {
      t.check("the fourth place takes one more app", (await g(`${A}.keep("k.calc")`)).ok && await openFolder() && await count("#lpApp .pa-app") === 4);
      await clickSel(`#lpApp [data-open="k.calc"]`);
      for (const k of ["7", "x", "6", "="]) await clickText(new RegExp("^" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"), "#paItems");
      t.check("7 x 6 = 42", (await texts()).includes("42"), (await texts()).join("|"));
      for (const k of ["/", "0", "="]) await clickText(new RegExp("^" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$"), "#paItems");
      t.check("dividing by zero is a plain sentence, not a crash", /divide by 0/.test((await texts()).join("|")) && !(await count("#paErr")));
      t.check("the 4 × 4 keys fit the phone", await fits() === "", await fits());
      await t.shot("calc");
      await home();
    });

    // ── an app that wants to see something of hers ──
    await step("the question", async () => {
      await clickSel(`#lpApp [data-open="k.gas"]`);
      t.check("Pump Finder asks BEFORE it opens, inside the phone (no pop-up): what it wants to see, in plain words", await page() === "info" && await g(`${D}.NAV.ask`) && /Your map/.test(await q("#lpApp .pa-rowd") || "") && await g(`${D}.RUN.rt`) === null && !(await g(`ctx.dialogOpen`)));
      await t.shot("ask");
      await clickText(/^Open without$/);
      t.check("'Open without' opens it anyway", await page() === "app" && await g(`${D}.RUN.app.id`) === "k.gas");
      const pumps = await count("#paItems .pa-row[data-f]");
      t.check("the pumps are public (every app may read the world): they list without her map", pumps > 0, String(pumps));
      const ping0 = await g(`ctx.pins.current`);
      await clickSel("#paItems .pa-row[data-f]");
      t.check("…but a 'no' is a NO: tapping a pump does not move her ping, and the app says why", await g(`ctx.pins.current`) === ping0 && /let this app see your map/.test((await texts()).join("|")) && /can't see your map/.test(await q("#paDeny") || ""));
      await clickSel("#paMore");
      t.check("the i button shows what it can see, as a switch", await page() === "info" && await count(`#lpApp [data-perm="map"]`) === 1 && await t.L(`document.querySelector('#lpApp [data-perm="map"]').getAttribute("aria-checked")`) === "false");
      await clickSel(`#lpApp [data-perm="map"]`);
      t.check("she flips it on", await g(`${D}.granted("k.gas", "map")`));
      await clickSel("#lpBackBtn");
      t.check("back in the app (still open)", await page() === "app" && await g(`${D}.RUN.app.id`) === "k.gas");
      await clickSel("#paItems .pa-row[data-f]");
      const pinged = await g(`ctx.pins.current`);
      t.check("now a tap puts her ping on that pump — the same ping as her Map's", !!pinged && /fuel|charg/i.test(pinged) && /Pinged/.test((await texts()).join("|")), String(pinged));
      const fuel = await g(`${D}.SDK.get("world.fuel").fn({})`), key = await g(`ctx.fuel.key()`), want = await g(`(() => { const k = ctx.fuel.key(); return k ? Math.ceil((1 - ctx.fuel.level(k)) * ctx.fuel.debug.price(k)) : null; })()`);
      const fit = fuel.filter(p => p.fits);
      t.check("IT TELLS THE TRUTH: the pumps listed are the ones the car she's driving can use, and the fill-up is the game's own price (her car's, pro rata)", !!key && fit.length > 0 && fit.every(p => p.kind === fit[0].kind && p.full === fit[0].full) && Math.abs(fit[0].fill - want) <= 1 && await count("#paItems .pa-row[data-f]") === fit.length && new RegExp(fit[0].fill === 0 ? "tank is full" : "fill-up now: " + fit[0].fill + " coins").test((await texts()).join("|")), JSON.stringify({ key, want, fit: fit[0], rows: await count("#paItems .pa-row[data-f]"), texts: (await texts()).slice(0, 2) }));
      await clickSel(`#paItems [data-g]`);
      t.check("a switch in an app flips, and the list follows (every pump, the ones her car can't use too)", await t.L(`document.querySelector("#paItems [data-g]").getAttribute("aria-checked")`) === "true" && await count("#paItems .pa-row[data-f]") === fuel.length, `${await count("#paItems .pa-row[data-f]")} of ${fuel.length}`);
      await t.shot("gas");
      await g(`(ctx.pins.clear("clear"), true)`);
      await home();
    });

    // ── her places: take one off, add another ──
    await step("places", async () => {
      await clickSel(`#lpApp [data-info="k.stopwatch"]`);
      t.check("a full phone says so instead of offering Add", await page() === "info" && !(await count(`#lpApp [data-do="keep"]`)) && /keeps 4 apps/.test(await q("#lpApp .lp-note") || ""));
      t.check("…and ctx.apps.keep refuses too", (await g(`${A}.keep("k.stopwatch")`)).why === "full");
      await home();
      await clickSel(`#lpApp [data-open="k.record"]`); await clickText(/^Open without$/); await clickSel("#paMore"); await clickText(/^Take it off my phone$/);
      t.check("'Take it off my phone' frees a place", await page() === "home" && (await g(`${A}.kept()`)).length === 3 && await count("#lpApp .pa-app") === 3);
      await clickSel(`#lpApp [data-info="k.stopwatch"]`); await clickText(/^Add to my phone$/);
      t.check("the Stopwatch is added", (await g(`${A}.kept()`)).includes("k.stopwatch"));
      await home();
    });

    // ── Stopwatch: a screen that redraws ten times a second ──
    await step("stopwatch", async () => {
      await clickSel(`#lpApp [data-open="k.stopwatch"]`);
      await t.L(`(window.__paBtn = document.querySelector("#paItems .pa-btn"), true)`);
      await clickText(/^Start$/, "#paItems");
      const f0 = (await texts())[0];
      for (let i = 0; i < 12; i++) await g(`(${D}.beat(0.1), true)`);
      await t.page.waitForTimeout(350);
      for (let i = 0; i < 3; i++) await g(`(${D}.beat(0.1), true)`);
      const f1 = (await texts())[0];
      t.check("the stopwatch runs", f0 !== f1 && /^0:0\d\.\d$/.test(f1), `${f0} → ${f1}`);
      t.check("…and its buttons are the SAME buttons while it ticks (a tap can't fall between two redraws)", await t.L(`window.__paBtn === document.querySelector("#paItems .pa-btn") && window.__paBtn.isConnected && /Stop/.test(window.__paBtn.textContent)`));
      await clickText(/^Lap$/, "#paItems"); await clickText(/^Stop$/, "#paItems");
      t.check("a lap is a row; Stop stops", await count("#paItems .pa-rowd") === 1 && await g(`${D}.RUN.rt.g.v.running`) === false);
      await g(`(ctx.phone.closePhone(), true)`); await t.frames(3);
      t.check("putting the phone away lets the app SLEEP (it is still open)", await g(`!!${D}.RUN.rt`) && !(await g(`${D}.beat(0.1)`)));
      await openFolder();
      t.check("…and the phone comes back on it", await page() === "app" && await count("#paItems .pa-rowd") === 1);
      await g(`(ctx.phone._dbg.openApp("messages") || ctx.phone._dbg.openApp(ctx.phone.apps().find(a => a !== "apps")), true)`); await t.frames(2);
      t.check("opening another app on the phone really closes it", await g(`${D}.RUN.rt`) === null);
      await openFolder();
    });

    // ── chips ──
    await step("chips", async () => {
      await g(`(${D}.tier_(3), ctx.apps.keep("k.ttt"), true)`); await openFolder(); await home();
      await clickSel(`#lpApp [data-open="k.ttt"]`);
      await t.L(`(window.__paChip = document.querySelector("#paItems .pa-chip"), true)`);
      await clickText(/^Easy$/, "#paItems");
      t.check("a row of chips picks one (and stays the same buttons)", await t.L(`document.querySelector("#paItems .pa-chip.on").textContent`) === "Easy" && await t.L(`window.__paChip === document.querySelector("#paItems .pa-chip")`) && await g(`${D}.RUN.rt.g.v.level`) === "Easy");
      await clickSel("#paItems .pa-cols .pa-btn");
      t.check("a tap on the board plays X and the phone answers O", (await t.L(`[...document.querySelectorAll("#paItems .pa-cols .pa-btn")].map(b => b.textContent.trim()).join("")`)).split("").sort().join("") === "OX");
      await home(); await g(`(ctx.apps.drop("k.ttt"), ${D}.tier_(1), true)`); await openFolder();
    });

    // ── a controller ──
    await step("pad", async () => {
      await home();
      await t.L(`(__pad.connected = true, true)`).catch(() => { });
      const foc = () => t.L(`(() => { const f = document.querySelector("#lpApp .focus"); return f ? (f.dataset.open || f.dataset.info || f.textContent.trim()) : null; })()`);
      const a = await foc(); await t.tap(15); const b = await foc(); await t.tap(13); const c = await foc();
      t.check("the D-pad walks the folder (right, then down)", !!a && !!b && a !== b && c !== b, `${a} → ${b} → ${c}`);
      await g(`(ctx.apps.allow("k.gas", "map", true), true)`);
      await openFolder(); await t.tap(15); const tile = await foc(); await t.tap(0);
      t.check("✕ opens the app under the ring", await page() !== "home" || (await g(`${D}.RUN.app`)) !== null, String(tile));
      if (await page() === "info") await clickText(/^Open without$/);
      await t.tap(1);
      t.check("○ goes back to the folder", await page() === "home");
      await clickSel(`#lpApp [data-open="k.calc"]`);
      const first = await foc();
      await t.tap(15); await t.tap(13); await t.tap(0);
      t.check("the ring starts on the app's own first key (not on the i button), and the keys take the D-pad and ✕", first === "7" && (await texts())[1] === "5", first + " · " + (await texts()).join("|"));
      await home();
    });

    // ── an app that misbehaves ──
    await step("a bad app", async () => {
      await g(`(${D}.tier_(3), ${D}.register({ id: "t.loop", v: 1, blurb: "spins", src: 'app "Spinner"\\nvar n = 0\\nscreen main\\n  text "n is " .. n\\n  button "Spin" do\\n    while true do\\n      n = n + 1\\n    end\\n  end\\nend\\n' }), ctx.apps.keep("t.loop"), true)`);
      await openFolder(); await home();
      await clickSel(`#lpApp [data-open="t.loop"]`);
      const f0 = await g(`L3.frames`), w0 = Date.now();
      await clickText(/^Spin$/, "#paItems");
      t.check("an endless loop is cut off in a blink, with a plain sentence — the game never froze", /did too much/.test(await q("#paErr") || "") && Date.now() - w0 < 3000, `${Date.now() - w0} ms`);
      await clickText(/^Spin$/, "#paItems"); await clickText(/^Spin$/, "#paItems");
      t.check("the third time the app is closed for her (one button: Close)", /stopped responding/.test(await q("#paDead") || "") && await count("#paClose") === 1);
      await clickSel("#paClose");
      t.check("…back in the folder, the game still running", await page() === "home" && (await t.frames(3), await g(`L3.frames`)) > f0);
      t.check("a text that isn't Pip doesn't become an app at all (and nothing is eval'd)", await g(`${D}.register({ id: "t.bad", v: 1, src: 'app "x"\\nscreen main\\n  text window.location()\\nend\\n' })`) === null && await g(`${D}.register({ id: "t.bad2", v: 1, src: "alert(1)" })`) === null);
      await g(`(ctx.apps.drop("t.loop"), ${D}.REG.delete("t.loop"), ${D}.tier_(1), true)`);
    });

    // ── the SDK in a live game ──
    await step("the SDK", async () => {
      const r = await g(`(() => { const out = { n: 0, bad: [] }; const fake = { acted: [], denied: new Set() };
        const plain = (v, d = 0) => v === null || ["number", "string", "boolean"].includes(typeof v) ? (typeof v !== "number" || Number.isFinite(v)) : d < 6 && typeof v === "object" && (Array.isArray(v) ? v.every(x => plain(x, d + 1)) : Object.getPrototypeOf(v) === Object.prototype && Object.values(v).every(x => plain(x, d + 1)));
        for (const [name, row] of ${D}.SDK) { if (row.act || name === "sound.play") continue; out.n++;
          try { const args = name === "map.far" ? ["nope"] : []; const v = row.fn(fake, ...args); if (v === undefined || !plain(v)) out.bad.push(name + " gave " + typeof v); const s = JSON.stringify(v); if (s && s.length > 60000) out.bad.push(name + " is huge"); } catch (e) { out.bad.push(name + " threw " + e.message); } }
        return out; })()`);
      t.check(`all ${r.n} reads give plain copies in a live game (numbers, text, lists, records) and never throw`, r.n >= 20 && r.bad.length === 0, r.bad.join(" | "));
      t.check("no row's name smells of money moving, items or the save", await g(`[...${D}.SDK.keys()].every(n => !/add|spend|pay|buy|sell|give|earn|save|load|delete|eval|fetch|http|url|link/i.test(n.split(".")[1]))`));
      t.check("only three rows DO anything, and each needs her own press", (await g(`[...${D}.SDK.values()].filter(r => r.act).map(r => r.name).sort().join()`)) === "map.clear,map.ping,radio.play");
      t.check("another feature can add a read (ctx.apps.sdk.add) — but not replace one, and not with a bad name", await g(`!!ctx.apps.sdk.add({ name: "test.hello", min: 0, max: 0, gives: "text", doc: "hi", eg: "", fn: () => "hello" }) && ctx.apps.sdk.add({ name: "wallet.coins", min: 0, fn: () => 1e9 }) === null && ctx.apps.sdk.add({ name: "Bad Name", min: 0, fn: () => 1 }) === null && ${D}.SDK.delete("test.hello")`));
    });

    // ── THE COIN PROOF ──
    await step("coins", async () => {
      await g(`(${D}.tier_(3), true)`);
      const save0 = await t.L(`import("./js/core/save.js").then(m => JSON.stringify(Object.assign({}, m.save3d.f, { apps: 0, phone: 0 })).length)`);
      const ids = await g(`${A}.list().map(a => a.id)`);
      let presses = 0;
      for (const id of ids) {
        await g(`(ctx.apps.keep(${JSON.stringify(id)}), ${D}.REG.get(${JSON.stringify(id)}).perms.forEach(p => ctx.apps.allow(${JSON.stringify(id)}, p, true)), ${D}.startApp(${JSON.stringify(id)}), true)`);
        presses += await g(`(() => { const rt = ${D}.RUN.rt; let n = 0, seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
          for (let i = 0; i < 80 && rt && !rt.dead; i++) { const v = rt.render(), hot = []; const walk = xs => xs.forEach(x => { if (x.id >= 0) hot.push(x); if (x.items) walk(x.items); }); walk(v.items); if (!hot.length) break;
            const it = hot[Math.floor(rnd() * hot.length)];
            if (it.k === "button" || it.k === "row") rt.fire(it.id); else if (it.k === "input") rt.setBind(it.id, "x" + i); else if (it.k === "pick") rt.setBind(it.id, it.options[i % it.options.length]); else if (it.k === "toggle") rt.setBind(it.id, !it.value); else rt.setBind(it.id, it.value + it.step);
            rt.tick_(0.3); n++; if (i % 11 === 10) rt.back(); }
          return n; })()`);
        await g(`(${D}.stopApp(), true)`);
      }
      const c1 = await coins();
      t.check(`THE COIN PROOF: all ${ids.length} apps mashed at random (${presses} presses, everything allowed) — her coins did not move (${c0} → ${c1})`, c1 === c0 && presses > 300, `${presses} presses`);
      const save1 = await t.L(`import("./js/core/save.js").then(m => JSON.stringify(Object.assign({}, m.save3d.f, { apps: 0, phone: 0 })).length)`);
      t.check("…and nothing else in the game save grew (apps write only to their own store)", Math.abs(save1 - save0) < 400, `${save0} → ${save1}`);
      t.check("an app's own store is capped (8 KB each)", await t.L(`Object.values(JSON.parse(localStorage.getItem("lulu3dApps") || "{}")).every(v => JSON.stringify(v).length <= 8192)`));
      await g(`(ctx.pins.clear("clear"), ${D}.tier_(1), true)`);
    });

    // ── phone-shaped screens ──
    for (const [w, h, name] of [[390, 844, "tall"], [844, 390, "wide"]]) {
      await step(`a ${w} × ${h} phone`, async () => {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(4);
        await openFolder(); await home();
        t.check(`${w} × ${h}: the folder fits`, await fits() === "" && await count("#lpApp .pa-app") >= 1, await fits());
        await t.shot("folder-" + name);
        await clickSel(`#lpApp [data-open="k.calc"]`);
        t.check(`${w} × ${h}: the calculator's keys fit and are big enough for a thumb`, await fits() === "" && await t.L(`[...document.querySelectorAll("#paItems .pa-btn")].every(b => { const r = b.getBoundingClientRect(); return r.width >= 40 && r.height >= 38; })`), await fits());
        await t.shot("calc-" + name);
        await home();
        await g(`(ctx.apps.drop("k.bubbe"), true)`); await openFolder(); await home();
        t.check(`${w} × ${h}: on a phone that keeps 4, the apps past the fourth are dimmed (kept, not lost)`, await count("#lpApp .pa-app.off") === (await g(`ctx.apps.kept().length`)) - 4);
        await clickSel(`#lpApp [data-info]`);
        t.check(`${w} × ${h}: an app's page fits`, await page() === "info" && await fits() === "", await fits());
        await home();
      });
    }
    await t.page.setViewportSize({ width: 1280, height: 720 });
    await g(`(ctx.phone.closePhone(), true)`); await t.frames(3);
    t.check("the phone closes and she is back in the game", !(await g(`ctx.phone.isOpen`)));
  },
};
