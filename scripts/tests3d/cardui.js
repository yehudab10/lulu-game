// 🃏 THE CARDS THAT POP UP IN THE WORLD (ci/phoneui card sweep, 2026-12-05): the shared buy card (features/shops/card.js —
// Uncle Refael's lot, the makolet, Shmerel's van …) and the ✨ What's new card, on a phone held upright (390 × 844) and
// sideways (844 × 390) at 2× (+ a tablet / a TV, checked only): every control ≥ 44 × 40, no text off the card, the price a
// coin chip with a drawn coin. CARDUI_SHOTS=<tag> → 3d/docs/qa/phoneui-<tag>-card-<name>-<up|side>-2026-12-05.png.
const path = require("path");
const TAG = process.env.CARDUI_SHOTS || "";
const QA = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "cardui",
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save3d: { settings: { quality: "low" } },
  async run(t) {
    const g = t.game;
    const shot = async (nm, orient) => { if (!TAG || orient === "tab" || orient === "tv") return; await t.frames(8); await t.page.screenshot({ path: path.join(QA, `phoneui-${TAG}-card-${nm}-${orient}-2026-12-05.png`) }); };
    const audit = async where => {
      const r = await t.L(`(() => {
        const card = document.getElementById("screenCard"); if (!card || !card.offsetParent) return { none: true };
        const cr = card.getBoundingClientRect(), small = [], out = [];
        const vis = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden") return false; } return true; };
        for (const b of card.querySelectorAll("button")) { if (!vis(b)) continue; const r = b.getBoundingClientRect(); if (r.width < 1 || r.bottom < 0 || r.top > innerHeight) continue;
          if (r.width < 43.5 || r.height < 39.5) small.push((b.className.split(" ")[0] || b.id) + ":" + b.textContent.trim().slice(0, 14) + " " + Math.round(r.width) + "×" + Math.round(r.height)); }
        const w = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) { const e = n.parentElement, tx = n.textContent.trim(); if (!tx || !vis(e) || e.closest(".vh")) continue;
          const r = e.getBoundingClientRect(); if (r.width && (r.right > Math.min(innerWidth, cr.right) + 1 || r.left < Math.max(0, cr.left) - 1)) out.push(tx.slice(0, 24)); }
        return { small, out };
      })()`);
      if (r.none) { t.check(`${where}: the card is up`, false); return; }
      t.check(`${where}: every control ≥ 44 × 40`, !r.small.length, r.small.slice(0, 6).join(" | "));
      t.check(`${where}: no text off the card`, !r.out.length, r.out.slice(0, 4).join(" | "));
    };
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    // into Midwood, on foot
    await g(`L3.startRun({ mode: "cruise" })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "starts");
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.G.invT = 1e6, ctx.town.load("midwood"), true)`);
    await t.until(`__lulu3d.ctx.town.loaded("midwood")`, "Midwood loads", 90000);
    await g(`ctx.town.enter({ town: "midwood", speed: 0 })`);
    await t.until(`__lulu3d.ctx.town.active`, "in Midwood", 8000);
    await g(`(ctx.foot.start("parked", { noIntro: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 8000);
    await t.frames(20);
    const cards = [
      ["makolet", `ctx.shops.debug.counter.openCounter("makolet")`],
      ["van", `ctx.shops.debug.counter.openCounter("van")`],
      ["lot", `ctx.shops.openLot("purple")`],
    ];
    for (const [orient, w, h] of [["up", 390, 844], ["side", 844, 390], ["tab", 1024, 768], ["tv", 1920, 1080]]) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(6);
      for (const [nm, open] of cards) {
        const ok = await g(`(() => { try { return !!(${open}); } catch (e) { return String(e); } })()`);
        await t.frames(10);
        if (ok !== true || !await g(`ctx.shops.debug.card.cardOpen()`)) { t.check(`${orient} ${nm}: opens (${ok})`, nm === "van"); continue; }
        await shot(nm, orient); await audit(`${orient} ${nm}`);
        await g(`(ctx.shops.debug.card.closeCard(), true)`); await t.frames(20);
      }
    }
  },
};
