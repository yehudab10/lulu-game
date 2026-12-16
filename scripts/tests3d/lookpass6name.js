// 🪪 LOOKPASS 6 · A — THE NAME CARD (ci/lookpass6-name, 2026-12-16). The first-time "Pick your name" card over the title
// is a game screen, whole on a phone upright, sideways and the small 667×375: the field first, the ideas as small chips
// (a tap puts one in the field, lit) + a drawn die for more, ONE primary button, "Later" always on screen, drawn pictures
// (no emoji in its head, chips or buttons).
//   LP6N_PICS=<dir>: a picture per shape (+ after a chip tap).
const fs = require("fs");
const path = require("path");
const PICS = process.env.LP6N_PICS || "";
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };

module.exports = {
  name: "lookpass6name",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    for (const shape of Object.keys(SIZES)) {
      const [w, h] = SIZES[shape];
      await t.page.setViewportSize({ width: w, height: h });
      await g(`(L3.setState("title"), true)`);
      await t.frames(40);
      await t.L(`import("./js/features/accounts/ui.js").then(m => (m.nameCard({ first: true, done: () => {} }), true))`);
      await t.until(`document.querySelectorAll("#acctIdeas [data-n]").length >= 3`, `${shape}: the card with 3 ideas`, 30000);
      await t.frames(12);
      const r = await t.L(`(() => {
        const c = document.getElementById("screenCard"), cr = c.getBoundingClientRect(), out = [], hidden = [];
        const vis = e => e.offsetParent !== null && e.getBoundingClientRect().width > 0;
        const els = [...c.querySelectorAll("button, input")].filter(vis);
        for (const e of els) {
          const b = e.getBoundingClientRect();
          if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) out.push(e.id || e.textContent.trim().slice(0, 14));
          if (b.bottom > cr.bottom + 1 || b.right > cr.right + 1 || b.top < cr.top - 1) hidden.push(e.id || e.textContent.trim().slice(0, 14));
        }
        const prim = [...c.querySelectorAll(".btn")].filter(vis).filter(b => !b.classList.contains("alt") && !b.classList.contains("chip"));
        const emo = [];
        for (const sel of ["h2", ".menu", "#acctIdeas", ".acct-fine", "#acctMore"]) for (const e of c.querySelectorAll(sel)) if (/\\p{Extended_Pictographic}/u.test(e.textContent)) emo.push(sel + ":" + e.textContent.trim().slice(0, 16));
        const inp = document.getElementById("acctIn"), chip = document.getElementById("acctIdea0"), later = document.getElementById("acctLater");
        return { card: [cr.left, cr.top, cr.right, cr.bottom].map(Math.round), vw: innerWidth, vh: innerHeight,
          inCard: cr.left >= -1 && cr.top >= -1 && cr.right <= innerWidth + 1 && cr.bottom <= innerHeight + 1, out, hidden,
          prim: prim.map(b => b.id || b.textContent.trim()), emo,
          fieldFirst: !!(inp && chip && inp.getBoundingClientRect().bottom <= chip.getBoundingClientRect().top + 1),
          chipH: chip ? Math.round(chip.getBoundingClientRect().height) : 0, later: !!(later && vis(later)),
          die: !!document.querySelector("#acctMore svg"),
          chips: [...document.querySelectorAll("#acctIdeas [data-n]")].filter(b => { const q = b.getBoundingClientRect(); return vis(b) && q.right <= cr.right + 1 && q.bottom <= cr.bottom + 1 && b.scrollWidth <= b.clientWidth + 1; }).length };
      })()`);
      t.check(`${shape}: the card is whole on the screen`, r.inCard && !r.out.length && !r.hidden.length, JSON.stringify(r));
      t.check(`${shape}: "Later" is on screen`, r.later && !r.out.includes("acctLater") && !r.hidden.includes("acctLater"), JSON.stringify(r.out.concat(r.hidden)));
      t.check(`${shape}: ONE primary button (Use this name)`, r.prim.length === 1 && r.prim[0] === "acctUse", JSON.stringify(r.prim));
      t.check(`${shape}: the field first, the ideas as small chips under it (≤ 42 px)`, r.fieldFirst && r.chipH > 0 && r.chipH <= 42, JSON.stringify({ f: r.fieldFirst, h: r.chipH }));
      t.check(`${shape}: all three ideas whole (nothing cut)`, r.chips === 3, String(r.chips));
      t.check(`${shape}: drawn pictures — no emoji in the head, chips or buttons; a drawn die for more`, !r.emo.length && r.die, JSON.stringify(r.emo));
      if (PICS) { fs.mkdirSync(PICS, { recursive: true }); await t.page.screenshot({ path: path.join(PICS, `lp6n-${shape}-0-card.png`) }); }
      // a tap on an idea puts it in the field (lit); the one button then names her
      const n1 = await t.L(`document.getElementById("acctIdea1").dataset.n`);
      await t.L(`document.getElementById("acctIdea1").click()`);
      await t.frames(4);
      t.check(`${shape}: a tap on an idea puts it in the field, its chip lit`, await t.L(`document.getElementById("acctIn").value === ${JSON.stringify(n1)} && document.getElementById("acctIdea1").classList.contains("on") && !document.getElementById("acctIdea0").classList.contains("on")`));
      if (PICS) await t.page.screenshot({ path: path.join(PICS, `lp6n-${shape}-1-picked.png`) });
      await t.L(`(window.__lulu3d.H.hideScreen(), true)`);
      await t.frames(4);
    }
  },
};
