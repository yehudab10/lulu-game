// 📱 THE CAMERA CUT-OUT AND THE HOME BAR (ci/bugs-touch): a real iPhone's edges, which a test browser never has. Sideways the camera sits in the middle of
// a side: the GIVE button at Kilometer 101, the rented car's hand and the bug tab were right under it; upright the little car's dash was.
const { AUDIT, safeEdges } = require("../lib/notchaudit.js");
module.exports = {
  name: "notch", hasTouch: true, viewport: { width: 844, height: 390 }, query: "&enable=town,foot,law,world,atmos,phone,meta,abroad,km101,rental,bugreport,garage",
  save2d: { totalCoins: 5000, ownedSkins: ["pink"], selectedSkin: "pink" }, save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game, SIZES = [[844, 390], [390, 844]]; await safeEdges(t.page); await t.frames(4);
    t.check("(the page really has a notch now)", await t.L(`(() => { const e = document.createElement("i"); e.style.cssText = "position:fixed;padding-left:env(safe-area-inset-left)"; document.body.appendChild(e); const p = getComputedStyle(e).paddingLeft; e.remove(); return p; })()`) === "59px");
    const look = async where => { for (const [width, height] of SIZES) { await t.page.setViewportSize({ width, height }); await t.frames(12); const w = await t.page.evaluate(AUDIT); t.check(`${where}, ${width}×${height}: nothing under the camera or the home bar`, !w.length, w.join(" | ")); } };
    await look("the title");
    // the title's three doors and the menu's tabs on the smallest phones: the whole word, its picture beside it (sideways the book lay on "Scrapbook", upright a tab read "Scrap…")
    for (const [width, height] of [[667, 375], [568, 320], [841, 673], [320, 568], [375, 667]]) { await t.page.setViewportSize({ width, height }); await t.frames(10);
      const w = await t.L(`(() => [...document.querySelectorAll("#screenCard .tile")].filter(e => e.offsetWidth).map(e => { const l = e.querySelector(".t-l"), i = e.querySelector(".t-ic"), a = i && i.getBoundingClientRect(), b = l && l.getBoundingClientRect(), q = e.getBoundingClientRect(); return !a || !b ? null : { t: l.textContent.trim(), ok: b.right <= q.right + 1 && b.left >= q.left - 1 && (a.right <= b.left + 1 || a.bottom <= b.top + 3) && l.scrollWidth <= l.clientWidth + 1 }; }).filter(Boolean))()`); t.check(`the title, ${width}×${height}: every door's word whole, off its picture`, w.length >= 4 && w.every(x => x.ok), JSON.stringify(w));
      // (sideways the menu stood in the middle: no room for her house, and the lens backed 2.4 times as far, into the neighbours' wall — the first picture of the game was brown)
      await t.frames(40); const k = await t.L(`import("./js/features/world/home.js").then(m => m.FIT.last && +m.FIT.last.k.toFixed(2))`); t.check(`the title, ${width}×${height}: the menu leaves her house room (the lens stays on its own side of the street)`, k > 0 && k < 1.9, String(k)); }
    await t.page.setViewportSize({ width: 320, height: 568 }); await g(`(L3.openView("more"), true)`); await t.frames(8); const tabs = await t.L(`[...document.querySelectorAll("#screenCard .tsub-tab")].map(e => [e.textContent.trim(), e.scrollWidth - e.clientWidth])`); t.check("320 px: the menu's tabs aren't cut", tabs.length >= 3 && tabs.every(([, d]) => d <= 1), JSON.stringify(tabs)); await g(`(L3.openView("home"), true)`); await t.frames(4);
    await g(`L3.setState("shop")`); if (await t.until(`document.body.classList.contains("gx-open") && !!document.querySelector(".gx-body")`, "the garage")) { await t.frames(6); await look("the garage"); } await g(`(L3.showTitle ? L3.showTitle(true) : L3.setState("title"), true)`); await t.frames(3);
    await g(`L3.startRun({ mode: "cruise", quick: true })`); if (!await t.until(`__lulu3d.state === "playing"`, "driving")) return; await look("driving");
    await t.L(`(document.getElementById("phoneBtn").click(), true)`); await t.frames(10); await look("the phone"); await t.page.keyboard.press("Backspace"); await t.frames(6); await g(`(ctx.hideScreen ? ctx.hideScreen() : 0, true)`);
    // (their scenes are far away: the same buttons, by their own names and styles, on any screen)
    await t.L(`(() => { const mk = (tag, id, cls, html) => { let e = document.getElementById(id); if (!e) { e = document.createElement(tag); e.id = id; document.body.appendChild(e); } e.className = cls; e.innerHTML = html; e.dataset.nt = 1; return e; };
      mk("div", "kmBelt", "on", '<svg viewBox="0 0 9 9"></svg><div class="kb-n">12</div>'); mk("button", "kmGive", "on", "Give it"); mk("button", "rdHand", "on", "hand"); mk("div", "rdHud", "on", '<div class="rd-dash"><div class="rd-v">60</div></div>'); mk("button", "qaTab", "", "🐞"); return true; })()`);
    for (const [width, height] of SIZES) { await t.page.setViewportSize({ width, height }); await t.frames(14);
      const r = await t.L(`(() => { const land = innerWidth > innerHeight, o = {}; for (const s of ["#kmBelt .kb-n", "#kmGive", "#rdHand", "#rdHud .rd-dash"]) { const q = document.querySelector(s).getBoundingClientRect(); o[s] = land ? q.left >= 58 && q.right <= innerWidth - 58 && q.bottom <= innerHeight - 20 : q.top >= 58 && q.bottom <= innerHeight - 33; if (!q.width) o[s] = false; }
        const b = document.getElementById("qaTab"), q = b.getBoundingClientRect(), c = getComputedStyle(b); o.bug = q.width - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight) >= 30 && (land ? parseFloat(c.paddingLeft) + parseFloat(c.paddingRight) >= 58 : true); return o; })()`);
      t.check(`${width}×${height}: the belt, GIVE, the hand, the dash and the bug tab too`, Object.values(r).every(Boolean), JSON.stringify(r)); }
    await t.L(`(document.querySelectorAll("[data-nt]").forEach(e => e.remove()), true)`);
    await g(`(ctx.foot.active || ctx.foot.start("droveOff", { noIntro: true, drivable: true }), true)`); await t.until(`__lulu3d.ctx.foot.active && __lulu3d.ctx.foot.phase === "walk"`, "on foot"); await look("on foot");
    await g(`(ctx.law.arrest(["JAYWALKING"], { skipCinematic: true }), true)`); if (await t.until(`!!document.getElementById("lawCourtBtn") && !document.getElementById("screen").classList.contains("hidden")`, "the cell", 60000)) { await t.frames(10); await look("the cell"); }
  },
};
