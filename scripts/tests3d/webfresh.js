// 🔄 A fresh tab on ▶ PLAY (features/fresh — the website's version check; the iPhone app's is native/ota.js).
// The page's Last-Modified (this tab's version) and the live answer (a HEAD of 3d/index.html?sw=fresh…) are played by
// page.route on the test server, which sends no Last-Modified of its own:
//   • the harness page (no marker, not enabled): nothing runs
//   • same version (or < 45 s newer: one deploy, another server's stamp) → ▶ PLAY goes straight in (one HEAD, no reload, no measurable delay next to ?fresh=off) — keyboard
//   • newer version → exactly one reload, query + hash kept, and it lands in the game by itself — controller ✕
//   • the CDN still serves the old page after the reload → it plays anyway, and the next ▶ PLAY never reloads — touch
//   • the server down / hanging / garbage / a 500 → plays within the 1.5 s cap; a second press while it asks → at once
//   • back on the title after a long time hidden → a reload onto the title (not into the game); never mid-game
//   • never in the iOS app (a fake Capacitor): no request at all
module.exports = {
  name: "webfresh",
  hasTouch: true,
  async run(t) {
    const g = t.game;
    t.check("the harness page (no Last-Modified, not enabled): off", !(await g(`ctx.fresh.info().on`)), JSON.stringify(await g(`ctx.fresh.info()`)));

    const OLD = "Fri, 04 Dec 2026 10:00:00 GMT", NEW = "Fri, 04 Dec 2026 11:00:00 GMT";
    const S = { page: OLD, live: OLD, mode: "ok", heads: 0, navs: 0, hung: [], methods: new Set() };
    await t.page.route(u => u.pathname === "/3d/" || u.pathname === "/3d/index.html", async r => {
      const u = new URL(r.request().url());
      if (u.searchParams.has("sw")) {
        S.heads++; S.methods.add(r.request().method());
        if (S.mode === "down") return r.abort("connectionrefused");
        if (S.mode === "hang") { S.hung.push(r); return; }
        if (S.mode === "garbage") return r.fulfill({ status: 200, headers: { "last-modified": "banana" }, body: "" });
        if (S.mode === "500") return r.fulfill({ status: 500, body: "" });
        return r.fulfill({ status: 200, headers: { "last-modified": S.live, "content-type": "text/html" }, body: "" });
      }
      S.navs++;
      const res = await r.fetch();
      return r.fulfill({ response: res, headers: Object.assign({}, res.headers(), { "last-modified": S.page }) });
    });
    const base = t.page.url().split("?")[0], q0 = t.page.url().split("?")[1].split("#")[0];
    const URLQ = `${q0}&enable=fresh&keepme=7`, HASH = "#from-a-link";
    let nBoot = 0;
    const boot = async (extra = "") => {
      // (a fresh query each time: a goto to the very same URL + hash is only a jump to the hash, no load)
      await t.page.goto(`${base}?${URLQ}&b=${++nBoot}${extra}${HASH}`);
      // (the ▶ is in the DOM before the title card has been shown: a tap on it then waits for "visible" and times out — wait until it is)
      return t.until(`window.__lulu3d && __lulu3d.state === "title" && (() => { const b = document.querySelector("#screenCard #play"); if (!b) return false; const r = b.getBoundingClientRect(); const cs = getComputedStyle(b); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; })()`, "boots to the title", 120000);
    };
    const state = () => t.L(`window.__lulu3d ? __lulu3d.state : "?"`).catch(() => "?");
    const info = () => g(`ctx.fresh.info()`);
    /** Press ▶ PLAY one way, then count game frames until she's off the title (or `max`). */
    // (a ▶ PLAY that reloads the page takes the game away mid-wait: wait on real time then)
    const frame = n => t.frames(n).catch(() => t.page.waitForTimeout(100));
    const press = async (how, max = 90) => {
      const f0 = await t.L(`__lulu3d.frames`);
      if (how === "key") await t.page.keyboard.press("Enter");
      else if (how === "pad") { await t.L(`__btn(0, 1)`); await frame(2); await t.L(`__btn(0, 0)`).catch(() => { }); }
      // (a tap that starts the reload: Playwright re-resolves the button on the NEW document, which goes straight into the game and never shows it — it
      //  then waits its 30 s for a button that will not come; the tap itself landed, so a short timeout + catch is the honest read)
      // (a real touch at the button's centre: page.tap() re-resolves the button and waits "for it to be visible" for 30 s here — even with the
      //  button on screen and visible — and a tap that starts a reload would be chasing a new document anyway)
      else if (how === "touch") {
        const c = await t.L(`(() => { const r = document.querySelector("#screenCard #play").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
        await t.page.touchscreen.tap(c[0], c[1]).catch(() => { });
      }
      else await t.L(`document.querySelector("#screenCard #play").click()`);
      for (let i = 0; i < max; i++) {
        const st = await state();
        if (st !== "title") { if (st === "?") return -2; try { return (await t.L(`__lulu3d.frames`)) - f0; } catch (e) { return -2; } }       // (a reload can land between the two reads: __lulu3d is gone for a moment)
        await frame(1);
      }
      return -1;
    };
    const inGame = () => t.until(`window.__lulu3d && __lulu3d.state !== "title" && __lulu3d.state !== "loading"`, "lands in the game", 60000);

    // ── a baseline: ?fresh=off (the old ▶ PLAY) ──
    if (!await boot("&fresh=off")) return;
    t.check("?fresh=off: off", !(await info()).on);
    const fOff = await press("key");
    t.check("…▶ PLAY (keyboard) goes in", fOff >= 0, `${fOff} frames`);

    // ── same version: straight in ──
    if (!await boot()) return;
    t.check("a page with a Last-Modified + ?test&enable=fresh: on, knows its version", (await info()).on && (await info()).loaded === Date.parse(OLD), JSON.stringify(await info()));
    let h0 = S.heads, n0 = S.navs;
    const fSame = await press("key");
    t.check("same version: ▶ PLAY (keyboard) goes straight in", fSame >= 0 && (await info()).last === "same", `${fSame} frames, ${JSON.stringify(await info())}`);
    t.check("…one HEAD request, no reload", S.heads - h0 === 1 && S.navs === n0 && [...S.methods].join() === "HEAD", `${S.heads - h0} asks, ${S.navs - n0} loads, ${[...S.methods]}`);
    t.check("…no measurable delay (frames to leave the title, next to ?fresh=off)", fSame <= fOff + 4, `${fSame} vs ${fOff}`);

    // ── one deploy, two servers: Pages stamps the same deploy up to ~20 s apart → not a new version ──
    if (!await boot()) return;
    S.live = "Fri, 04 Dec 2026 10:00:30 GMT"; n0 = S.navs;
    const fSkew = await press("key");
    t.check("the live page 30 s newer (one deploy, another server's stamp): no reload, plays", fSkew >= 0 && S.navs === n0 && (await info()).last === "same", `${fSkew} frames, ${S.navs - n0} loads`);

    // ── a newer version: one reload, then straight into the game ──
    if (!await boot()) return;
    S.live = NEW; S.page = NEW;
    h0 = S.heads; n0 = S.navs;
    await press("pad", 5);
    const landed = await inGame();
    t.check("newer version: ▶ PLAY (controller ✕) reloads exactly once", S.navs - n0 === 1, `${S.navs - n0} loads`);
    t.check("…and lands in the game by itself", landed && (await info()).last === "auto" && (await info()).reloads === 1, JSON.stringify(await info()));
    t.check("…on the new version", (await info()).loaded === Date.parse(NEW));
    const url = t.page.url();
    t.check("…query string + hash kept", url.includes("keepme=7") && url.includes("enable=fresh") && url.endsWith(HASH), url);
    await t.frames(30);
    t.check("…and stays loaded (no second reload)", S.navs - n0 === 1 && S.heads - h0 === 1, `${S.navs - n0} loads, ${S.heads - h0} asks`);

    // ── never a loop: the CDN still hands out the old page after the reload ──
    S.page = OLD; S.live = "Fri, 04 Dec 2026 12:00:00 GMT";
    if (!await boot()) return;
    n0 = S.navs;
    await press("touch", 5);
    const landed2 = await inGame();
    t.check("old page still served after the reload (CDN lag): ▶ PLAY (touch) reloads once, then plays", landed2 && S.navs - n0 === 1, `${S.navs - n0} loads`);
    if (!await boot()) return;                          // (back to the title, same tab: the reload is remembered)
    n0 = S.navs;
    const fLag = await press("touch");
    t.check("…the next ▶ PLAY doesn't reload again: it plays", fLag >= 0 && S.navs === n0 && (await info()).last === "still different", `${fLag} frames, ${S.navs - n0} loads, ${JSON.stringify(await info())}`);

    // ── the server down / hanging / garbage / a 500: plays within the cap ──
    for (const mode of ["down", "garbage", "500", "hang"]) {
      if (!await boot()) return;
      S.mode = mode; n0 = S.navs;
      const f = await press("click", 80);
      t.check(`the server ${mode === "500" ? "answers 500" : mode}: plays within the 1.5 s cap`, f >= 0 && f <= 50 && S.navs === n0 && (await info()).last === "no answer", `${f} frames (30 a second), ${JSON.stringify(await info())}`);
    }
    if (!await boot()) return;
    S.mode = "hang";
    await t.L(`document.querySelector("#screenCard #play").click()`);
    await t.frames(4);
    const fSecond = await press("click", 20);
    t.check("a second press while it asks: plays at once", fSecond >= 0 && fSecond <= 6 && (await info()).last === "second press", `${fSecond} frames`);
    S.mode = "ok";
    for (const r of S.hung.splice(0)) await r.abort().catch(() => { });

    // ── back on the title after a long time hidden ──
    S.page = OLD; S.live = "Fri, 04 Dec 2026 13:00:00 GMT";
    if (!await boot("&freshHidden=50")) return;
    // (shown again, it reloads at once: the page may go away under this very call. Asked straight, not through t.L: its second try lands in
    //  the new page before the game's script is there)
    const hide = v => t.page.evaluate(v => { Object.defineProperty(document, "hidden", { configurable: true, get: () => v }); document.dispatchEvent(new Event("visibilitychange")); }, v)
      .catch(e => { if (!/context was destroyed|navigation|Cannot find context/i.test(String(e && e.message))) throw e; });
    n0 = S.navs;
    await hide(true); await t.page.waitForTimeout(200); await hide(false);
    // (the old page is on the title too while it asks the server: the load first, then the title)
    for (let i = 0; i < 300 && S.navs === n0; i++) await t.page.waitForTimeout(100);
    await t.until(`window.__lulu3d && __lulu3d.state === "title" && !!document.querySelector("#screenCard #play")`, "reloads onto the title", 120000);
    await t.frames(30);
    t.check("hidden a long time, back on the title, newer version: one reload onto the TITLE (not into the game)", S.navs - n0 === 1 && (await state()) === "title", `${S.navs - n0} loads, ${await state()}`);
    // mid-game: never
    n0 = S.navs;
    const fIn = await press("click");                    // (this version was already reloaded for: plays)
    S.live = "Fri, 04 Dec 2026 14:00:00 GMT";
    await hide(true); await t.page.waitForTimeout(200); await hide(false);
    await t.frames(30);
    t.check("…never mid-game", fIn >= 0 && S.navs === n0 && (await state()) !== "title", `${S.navs - n0} loads, ${await state()}`);

    // ── never in the iOS app ──
    await t.page.addInitScript(() => { window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "ios", Plugins: {} }; });
    S.page = OLD; S.live = NEW;
    if (!await boot()) return;
    h0 = S.heads; n0 = S.navs;
    const fApp = await press("key");
    t.check("inside the (fake) iOS app: off, ▶ PLAY goes in with no request and no reload", fApp >= 0 && !(await info()).on && S.heads === h0 && S.navs === n0, `${fApp} frames, ${S.heads - h0} asks`);
    await t.page.unrouteAll({ behavior: "ignoreErrors" }).catch(() => { });
  },
};
