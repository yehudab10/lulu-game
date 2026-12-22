// 🐞 QA sweep, part 26b — THE 📱 PHONE on a phone ON ITS SIDE (667 × 375, fingers): qa26's fit checks — every app opens on
// foot and driving, every control inside the handset, ≥ 40 px, nothing clipped; 💼 Jobs opens at its top, on what she
// can take; the reason for the rest under it (ci/phone).
const W = require("../lib/qawatch.js");
const A = require("./qa26.js");

module.exports = {
  name: "qa26b",
  viewport: { width: 667, height: 375 },
  hasTouch: true,
  query: "&enable=all",
  save2d: A.save2d,
  save3d: A.save3d,
  async run(t) { try { await this.body(t); } finally { W.dropRelayErrors(t); } },
  async body(t) {
    const g = t.game;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await t.click(/PLAY/);
    if (!await t.until(`__lulu3d.state === "footRun"`, "▶ PLAY: at home", 60000)) return;
    await t.frames(30);
    await A.fitAll(t, "on its side, on foot");
    await A.openP(t, "jobs");
    // (the owner's order since 2026-12-21, ci/phone: the jobs she CAN take come first, why she can't drive one is ONE line under them, and
    //  the page opens at its top. It was "the reason first", from before the shifts on foot)
    const J = await t.L(`(() => { const app = document.getElementById("lpApp"), sc = app.closest(".lp-appbody") || document.querySelector("#lpBody"), s = sc.getBoundingClientRect(), rows = [...app.querySelectorAll("button.lp-row, button.btn")].filter(b => b.offsetParent && !b.disabled).map(b => b.getBoundingClientRect()), n = [...app.querySelectorAll(".lp-why")], r = n[0] && n[0].getBoundingClientRect();
      return { s: [Math.round(s.top), Math.round(s.bottom)], scroll: Math.round(sc.scrollTop), first: rows[0] && [Math.round(rows[0].top), Math.round(rows[0].bottom)], jobs: rows.length, whys: n.length, why: n[0] && n[0].textContent, whyTop: r && Math.round(r.top), above: rows.filter(q => r && q.bottom <= r.top + 1).length, lines: r && Math.round(r.height) }; })()`);
    t.check("💼 Jobs on its side: it opens at the top, on a job she CAN take", !!J && J.scroll === 0 && !!J.first && J.first[0] >= J.s[0] - 1 && J.first[1] <= J.s[1] + 1, JSON.stringify(J));
    t.check("…and why she can't take a driving one is said once, under them", !!J && J.whys === 1 && /no fares/i.test(J.why) && J.above >= 1, JSON.stringify(J));
    await g(`(ctx.phone.closePhone(), true)`);
    await g(`(ctx.foot.active && ctx.foot.end && ctx.foot.end("test"), L3.startRun({ mode: "cruise", quick: true }))`);
    if (await t.until(`__lulu3d.state === "playing" && !__lulu3d.ctx.foot.active`, "driving", 20000)) {
      await t.frames(20);
      await g(`(ctx.G.invT = 1e6, ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
      await A.fitAll(t, "on its side, driving");
    }
  },
};
