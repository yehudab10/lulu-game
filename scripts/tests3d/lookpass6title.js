// 🌅 LOOKPASS 6 · C — LOADING → TITLE → WORLD (ci/lookpass6-title, 2026-12-16).
//   LOADING  the title's own sky + sticker logo over a drawn street, her car driving the progress road, no stray grey bar
//            behind it (the empty screen card), and it FADES into the title (no hard cut) — in all three phone shapes
//   THE HOUR the title is drawn near the hour the world will start at (≤ 1.5 h off — the best light of that part of the
//            day), so ▶ PLAY never goes from a sunny title to a night street; the game's clock stays the real one.
//   LP6T_PICS=<dir>: pictures of the loading screen per shape + a title → PLAY strip at night.
const fs = require("fs");
const path = require("path");
const PICS = process.env.LP6T_PICS || "";
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };

module.exports = {
  name: "lookpass6title",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    if (PICS) fs.mkdirSync(PICS, { recursive: true });
    // ── the loading screen, held on screen: a second page whose game module never arrives ──
    const base = t.page.url();
    for (const shape of Object.keys(SIZES)) {
      const [w, h] = SIZES[shape];
      const P = await t.page.context().browser().newPage({ viewport: { width: w, height: h }, hasTouch: true });
      await P.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
      await P.route(/\/3d\/js\/app\.js/, () => { /* held: the loading screen stays */ });
      await P.goto(base, { waitUntil: "domcontentloaded" }).catch(() => 0);
      await P.waitForSelector("#loading .ld-road", { timeout: 20000 }).catch(() => 0);
      await P.evaluate(() => { document.getElementById("loadFill").style.width = "50%"; document.getElementById("loading").style.setProperty("--ld-p", "calc(29px + (100% - 58px) * 0.5)"); }).catch(() => 0);
      await P.waitForTimeout(900);      // (the car eases along its road)
      const r = await P.evaluate(() => {
        const L = document.getElementById("loading"), S = document.getElementById("screen"), card = document.getElementById("screenCard");
        const vis = e => !!e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0;
        const lr = L.getBoundingClientRect(), logo = L.querySelector(".logo .l1"), car = L.querySelector(".ld-car"), road = L.querySelector(".ld-road");
        const cs = logo && getComputedStyle(logo);
        return { full: lr.width >= innerWidth - 1 && lr.height >= innerHeight - 1, strayCard: vis(S) && vis(card),
          sticker: !!cs && cs.transform !== "none" && /rgb\(255, 61, 139\)/.test(cs.color), car: vis(car), street: vis(L.querySelector(".ld-street")),
          inView: [...L.querySelectorAll(".logo, .ld-road, #loadText")].every(e => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight; }),
          carX: car && road ? +((car.getBoundingClientRect().left + car.getBoundingClientRect().width / 2 - road.getBoundingClientRect().left) / road.getBoundingClientRect().width).toFixed(2) : -1 };
      }).catch(e => ({ err: String(e) }));
      t.check(`${shape}: loading — full screen, the title's sticker logo, a drawn street, everything in view`, r.full && r.sticker && r.street && r.inView, JSON.stringify(r));
      t.check(`${shape}: loading — no stray card behind it`, r.strayCard === false, JSON.stringify(r));
      t.check(`${shape}: loading — her car drives the progress road (half-way at 50 %)`, r.car && r.carX > 0.4 && r.carX < 0.6, String(r.carX));
      if (PICS) await P.screenshot({ path: path.join(PICS, `lp6t-${shape}-loading.png`) });
      await P.close();
    }
    // it FADES into the title (the game's own hideLoading: fading first, gone after)
    await g(`(() => { const L = document.getElementById("loading"); L.classList.remove("hidden", "out"); L3.H.hideLoading(); return true; })()`);
    const fade = await t.L(`(() => { const L = document.getElementById("loading"); return { out: L.classList.contains("out"), hidden: L.classList.contains("hidden") }; })()`);
    t.check("the loading screen fades into the title (not a cut)", fade.out && !fade.hidden, JSON.stringify(fade));
    t.check("…and is gone after the fade", await t.until(`document.getElementById("loading").classList.contains("hidden")`, "gone", 20000));
    // ── the title's hour = the world's hour (± its best light) ──
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(10);
    const NIGHT = 0.86;      // (≈ 4:00 a.m. — core/daytime.js hourOf: 7.3 + c × 24)
    await g(`(ctx.atmos.titleClock = () => ${NIGHT}, true)`);
    await t.frames(20);
    const lk = await g(`(() => { const lk = ctx.atmos.titleLook ? ctx.atmos.titleLook() : null; const h = c => ((7.3 + c * 24) % 24 + 24) % 24;
      let d = lk == null ? 0 : h(lk) - h(${NIGHT}); d -= Math.round(d / 24) * 24; return { lk, hour: lk == null ? null : +h(lk).toFixed(2), off: +Math.abs(d).toFixed(2) }; })()`);
    t.check("a night device: the title is drawn within 1.5 h of the real hour (the night street, not a sunny afternoon)", lk.lk != null && lk.off <= 1.51, JSON.stringify(lk));
    const shot = async n => { if (PICS) await t.page.screenshot({ path: path.join(PICS, `lp6t-night-${n}.png`) }); };
    await shot("0-title");
    const sky0 = await g(`+ctx.atmos.info().night.toFixed(2)`);
    await t.click(/PLAY/);
    let worst = 0;
    for (let i = 1; i <= 6; i++) {
      await t.frames(14);
      const n = await g(`+ctx.atmos.info().night.toFixed(2)`);
      worst = Math.max(worst, Math.abs(n - sky0));
      await shot(i);
    }
    t.check("▶ PLAY: the sky barely changes (no day → night cut)", worst <= 0.25, JSON.stringify({ sky0, worst }));
  },
};
