// 📋 LOOKPASS 4 › THE MENUS AS ONE GAME UI (ci/lookpass4-menus, 2026-12-16 — golden rule 12), on a phone upright
// (390×844), sideways (844×390) and the small 667×375, touch:
//   • 🛍️ Where to shop is a calm list: white rows, each with its drawn picture, ONE short line; the details on the row in
//     focus only; the marked place a small pill (it was six solid hot-pink cards of emoji + four lines each);
//   • 📒 the scrapbook's ‹ Back sits in a footer bar on the card (it floated over the badges), every tab name whole;
//   • 📜 the quest board is a cream card like the others (not a dark slate one), the three quests as cards even locked;
//   • one Back: "‹ Back" on these screens (no "⬅ Back");
//   • ⚙️ Settings never cuts a value ("AUTO · ME…");
//   • ⏸ the pause menu: every button a thumb target (≥ 44 px tall), a real title.
module.exports = {
  name: "lookpass4menus",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&randomCalls=0",
  save2d: { totalCoins: 300, cruiseUnlocked: true, cruisePlayed: true },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const SHAPES = [[390, 844], [844, 390], [667, 375]];
    const touch = () => t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    const at = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await touch(); await t.frames(12); };
    const home = async () => { await g(`(ctx.H && ctx.H.hideScreen ? ctx.H.hideScreen() : 0, L3.openView("home"), true)`); await t.frames(6); };
    await touch();

    // ── 🛍️ Where to shop ──
    for (const [w, h] of SHAPES) {
      await at(w, h); await home();
      await g(`L3.openMenuItem("title", "shop")`); await t.frames(10);
      const r = await t.L(`(() => { const rows = [...document.querySelectorAll("#screenCard .btn.sg-row")]; if (!rows.length) return null;
        const pinkish = rows.filter(b => { const c = getComputedStyle(b).backgroundColor.match(/\\d+/g).map(Number); return c[0] > 200 && c[1] < 120; }).length;
        const pics = rows.filter(b => b.querySelector(".sg-ic svg")).length;
        const details = rows.filter(b => { const m = b.querySelector(".sg-more"); return m && m.offsetParent !== null; }).length;
        const card = document.getElementById("screenCard"), cr = card.getBoundingClientRect();
        // PLAY + Done: on screen without scrolling, and not covered (the thing at their middle is the button)
        const btns = [...card.querySelectorAll(".menu .btn:not(.sg-row)")].map(b => { const q = b.getBoundingClientRect(), top = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
          return { t: b.textContent.replace(/\\s+/g, " ").trim().slice(0, 8), on: q.top >= cr.top - 1 && q.bottom <= Math.min(cr.bottom, innerHeight) + 1 && !!top && b.contains(top) }; });
        return { rows: rows.length, pinkish, pics, details, btns, over: card.scrollWidth - card.clientWidth, on: cr.left >= -1 && cr.right <= innerWidth + 1 }; })()`);
      t.check(`${w}×${h}: Where to shop — white rows with drawn pictures, details on the focused row only, PLAY + Done both on screen without scrolling (${JSON.stringify(r)})`,
        !!r && r.rows >= 5 && r.pinkish === 0 && r.pics === r.rows && r.details <= 1 && r.over <= 1 && r.on && r.btns.length === 2 && r.btns.every(b => b.on));
      await t.shot(`shop-${w}x${h}`);
    }
    // ── 📒 the scrapbook: Back in a footer bar with a drawn chevron, whole tab names, ≥ 2 full rows of badges in view ──
    for (const [w, h] of SHAPES) {
      await at(w, h); await home();
      await g(`L3.openMenuItem("title", "metaScrapbook")`); await t.frames(14);
      const r = await t.L(`(() => { const card = document.getElementById("screenCard"), m = card && card.querySelector(":scope > .menu"); if (!m) return null;
        const bg = getComputedStyle(m).backgroundImage, mr = m.getBoundingClientRect(), cr = card.getBoundingClientRect();
        const tabs = [...card.querySelectorAll(".mb-tab")].filter(b => { const s = b.querySelector("span"); return s && s.offsetParent !== null; });
        const cut = tabs.filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent.trim());
        const back = m.querySelector(".btn"), label = back ? back.textContent.replace(/\\s+/g, " ").trim() : "", chev = !!(back && back.querySelector("svg.ic-back"));
        const lo = Math.max(cr.top, card.querySelector(".mb-tabs").getBoundingClientRect().bottom), hi = Math.min(mr.top, innerHeight), info = card.querySelector(".mb-info").getBoundingClientRect();
        const whole = [...card.querySelectorAll(".mb-badge")].filter(b => { const q = b.getBoundingClientRect(); return q.top >= lo - 1 && q.bottom <= hi + 1 && !(q.left < info.right && q.right > info.left && q.top < info.bottom && q.bottom > info.top); });
        const rows = new Set(whole.map(b => Math.round(b.getBoundingClientRect().top / 10))).size;
        return { footer: bg !== "none", inCard: mr.bottom <= cr.bottom + 1 && mr.top >= cr.top, cut, label, chev, rows }; })()`);
      t.check(`${w}×${h}: the scrapbook — Back a footer bar with a drawn chevron, no tab name cut, ≥ 2 full rows of badges in view (${JSON.stringify(r)})`, !!r && r.footer && r.inCard && !r.cut.length && /Back/.test(r.label) && r.chev && r.rows >= 2);
      await t.shot(`book-${w}x${h}`);
    }
    // ── 📜 the quest board: a cream card, all three quests whole without scrolling ──
    for (const [w, h] of SHAPES) {
      await at(w, h); await home();
      await g(`L3.openMenuItem("title", "metaQuests")`); await t.frames(14);
      const r = await t.L(`(() => { const card = document.getElementById("screenCard"); if (!card || !card.classList.contains("meta-quests")) return null;
        const c = getComputedStyle(card).backgroundColor.match(/\\d+/g).map(Number), light = (c[0] + c[1] + c[2]) / 3;
        const back = card.querySelector(":scope > .menu .btn"), ft = card.querySelector(":scope > .menu").getBoundingClientRect(), cr = card.getBoundingClientRect();
        const whole = [...card.querySelectorAll(".mq-card")].filter(q => { const b = q.getBoundingClientRect(); return b.top >= cr.top - 1 && b.bottom <= Math.min(ft.top, innerHeight) + 1; }).length;
        return { light: Math.round(light), cards: card.querySelectorAll(".mq-card").length, whole, label: back ? back.textContent.replace(/\\s+/g, " ").trim() : "", chev: !!(back && back.querySelector("svg.ic-back")), over: card.scrollWidth - card.clientWidth }; })()`);
      t.check(`${w}×${h}: the quest board — a cream card, all 3 quests whole above the footer without scrolling, Back with a drawn chevron (${JSON.stringify(r)})`, !!r && r.light > 200 && r.cards === 3 && r.whole === 3 && /Back/.test(r.label) && r.chev && r.over <= 1);
      await t.shot(`quests-${w}x${h}`);
    }
    // ── ⚙️ Settings: no value cut ──
    for (const [w, h] of SHAPES) {
      await at(w, h); await home();
      await g(`L3.openMenuItem("title", "settings")`); await t.frames(12);
      const r = await t.L(`(() => { const vals = [...document.querySelectorAll("#screenCard .btn.setting b:not(.set-sw)")]; return { n: vals.length, cut: vals.filter(b => b.scrollWidth > b.clientWidth + 1 || b.getBoundingClientRect().right > b.closest(".btn").getBoundingClientRect().right + 1).map(b => b.textContent) }; })()`);
      t.check(`${w}×${h}: every settings value whole (${JSON.stringify(r)})`, r.n >= 3 && !r.cut.length);
      await t.shot(`settings-${w}x${h}`);
    }
    // ── ⏸ pause: thumb targets ──
    await at(390, 844); await home();
    await g(`L3.startRun({ mode: "cruise", quick: true })`);
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run", 60000);
    await t.frames(20);
    await t.tap(9); await t.frames(12);
    for (const [w, h] of SHAPES) {
      await at(w, h);
      const r = await t.L(`(() => { const c = document.getElementById("screenCard"); if (!c || !c.classList.contains("pause-card")) return null; const bs = [...c.querySelectorAll(".pause-menu .btn")].filter(b => b.offsetParent);
        const h2 = c.querySelector("h2"); return { n: bs.length, small: bs.filter(b => b.getBoundingClientRect().height < 44).map(b => b.textContent.trim() + " " + Math.round(b.getBoundingClientRect().height)), title: h2 ? parseFloat(getComputedStyle(h2).fontSize) : 0 }; })()`);
      t.check(`${w}×${h}: pause — every button ≥ 44 px tall, a real title (${JSON.stringify(r)})`, !!r && r.n >= 4 && !r.small.length && r.title >= 20);
      await t.shot(`pause-${w}x${h}`);
    }
    await t.tap(1); await t.frames(6);
  },
};
