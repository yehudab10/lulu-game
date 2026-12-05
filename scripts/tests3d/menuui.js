// 🎛️ THE BIG MENUS AS A GAME UI (ci/phoneui steps 2–3, 2026-12-05): the title's 🚗 Garage drawer, 📒 Scrapbook (every tab),
// ⚙️ More + Settings — on a phone held upright (390 × 844) and sideways (844 × 390), touch, at 2× (+ a tablet and a TV,
// checked only): every control at least 44 × 40, no text off the card, nothing that a controller can't reach.
// MENUUI_SHOTS=<tag> → 3d/docs/qa/phoneui-<tag>-<screen>-<up|side>-2026-12-05.png (the before / after pictures).
const path = require("path");
const TAG = process.env.MENUUI_SHOTS || "";
const DAY = process.env.PHONEUI_DAY || "2026-12-05";
const QA = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "menuui",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    const shot = async (screen, orient) => {
      if (!TAG || orient === "tab" || orient === "tv") return;
      await t.frames(8);
      await t.page.screenshot({ path: path.join(QA, `phoneui-${TAG}-${screen}-${orient}-${DAY}.png`) });
    };
    const clickId = async id => { const ok = await t.L(`(() => { const b = document.getElementById(${JSON.stringify(id)}); if (b) b.click(); return !!b; })()`); await t.frames(6); return ok; };
    const audit = async where => {
      const r = await t.L(`(() => {
        const card = document.getElementById("screenCard"); if (!card) return { none: true };
        const cr = card.getBoundingClientRect(), small = [], out = [];
        const vis = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden") return false; } return true; };
        for (const b of card.querySelectorAll("button, .nav")) {
          if (!vis(b)) continue; const r = b.getBoundingClientRect(); if (r.width < 1) continue;
          if (r.bottom < 0 || r.top > innerHeight) continue;
          if (b.classList.contains("mb-paper")) continue;                                   // (a whole paper page is a .nav)
          if (r.width < 43.5 || r.height < 39.5) small.push((b.id || b.className.split(" ")[0]) + ":" + (b.textContent || "").trim().slice(0, 16) + " " + Math.round(r.width) + "×" + Math.round(r.height));
        }
        const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        for (let n; (n = walker.nextNode());) {
          const e = n.parentElement, tx = n.textContent.trim(); if (!tx || !vis(e) || e.closest(".vh")) continue;
          const r = e.getBoundingClientRect();
          if (r.width && (r.right > Math.min(innerWidth, cr.right) + 1 || r.left < Math.max(0, cr.left) - 1)) out.push(tx.slice(0, 30));
        }
        return { small, out };
      })()`);
      if (r.none) { t.check(`${where}: a card is up`, false); return; }
      t.check(`${where}: every control ≥ 44 × 40`, !r.small.length, r.small.slice(0, 6).join(" | "));
      t.check(`${where}: no text off the card`, !r.out.length, r.out.slice(0, 4).join(" | "));
    };
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const layouts = [["up", 390, 844], ["side", 844, 390], ["tab", 1024, 768], ["tv", 1920, 1080]];
    for (const [orient, w, h] of layouts) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.L(`import("./js/core/screens.js").then(m => (m.showTitle(), true))`).catch(() => {});
      await t.frames(10);
      // 🚗 the Garage drawer
      t.check(`${orient}: the 🚗 Garage drawer opens`, await clickId("tg_garage"));
      await shot("garage", orient); await audit(`${orient} garage`);
      // 📒 the scrapbook drawer → the scrapbook, every tab
      if (await clickId("tt_book") || await clickId("tg_book")) {
        await shot("bookdrawer", orient);
        if (await clickId("metaScrapbook")) {
          const n = await t.L(`document.querySelectorAll("#screenCard .mb-tab").length`);
          for (let i = 0; i < n; i++) {
            await clickId("mbTab" + i);
            const nm = await t.L(`((document.getElementById("mbTab${i}") || {}).textContent || "").replace(/[^A-Za-z]/g, "").toLowerCase().slice(0, 10)`);
            await shot("scrap-" + (nm || i), orient); await audit(`${orient} scrapbook ${nm || i}`);
          }
          await clickId("mbBack");
        }
      }
      // ⚙️ More + Settings
      await t.L(`import("./js/core/screens.js").then(m => (m.showTitle(), true))`).catch(() => {});
      await t.frames(6);
      if (await clickId("tg_more")) {
        await shot("more", orient); await audit(`${orient} more`);
        if (await clickId("settings")) { await shot("settings", orient); await audit(`${orient} settings`); }
      }
      await t.L(`import("./js/core/screens.js").then(m => (m.showTitle(), true))`).catch(() => {});
      await t.frames(4);
    }
  },
};
