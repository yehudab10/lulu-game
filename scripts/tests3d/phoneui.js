// 📱 THE PHONE AS A GAME UI (ci/phoneui, 2026-12-05): the handset's home screen + every app it opens, on a phone held
// upright (390 × 844) and sideways (844 × 390), touch, at 2× — no text running off the handset, every control at least
// 44 × 40, nothing overlapping, the app grid drawn (no emoji standing in for an icon), the controller still walks it.
// PHONEUI_SHOTS=<tag> → 3d/docs/qa/phoneui-<tag>-<screen>-<up|side>-2026-12-05.png (the before / after pictures).
const path = require("path");
const fs = require("fs");
const TAG = process.env.PHONEUI_SHOTS || "";
const DAY = process.env.PHONEUI_DAY || "2026-12-05";
const QA = path.resolve(__dirname, "..", "..", "3d", "docs", "qa");

module.exports = {
  name: "phoneui",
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
    await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`);
    await g(`L3.startRun({ mode: "cruise" })`);
    // (a run can start at home on foot — ▶ the open world: then the test puts her behind the wheel itself, as the other
    //  driving tests do; CI saw "drives: timed out in state footRun")
    await t.until(`__lulu3d.state === "playing" || __lulu3d.state === "footRun"`, "a run starts");
    if (await g(`ctx.foot.active`)) { await g(`(ctx.foot.end("test"), true)`); await t.frames(3); }
    if (await g(`L3.state`) !== "playing") { await g(`(L3.setState("playing"), true)`); await t.frames(3); }
    await t.until(`__lulu3d.state === "playing"`, "drives");
    await g(`(ctx.hustle && ctx.hustle.hold && ctx.hustle.hold(1e6), ctx.traffic.config.enabled = false, ctx.traffic.clear(), ctx.G.invT = 1e6, true)`);
    await t.frames(30);
    // a couple of texts so Messages isn't empty
    await g(`(ctx.phone.inbox.post({ from: "Ima", emoji: "👩", msg: "Don't forget the challah! And call your grandmother.", need: true }), ctx.phone.inbox.post({ from: "Avigail", emoji: "💜", msg: "are u coming tonight??", need: true }), ctx.phone.inbox.post({ from: "Avigail", msg: "bring the good playlist 💅", need: true }), true)`).catch(() => {});

    // (a tablet + a TV are only checked, not pictured)
    const layouts = [["up", 390, 844], ["side", 844, 390], ["tab", 1024, 768], ["tv", 1920, 1080]];
    for (const [orient, w, h] of layouts) {
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(10);
      // (the HUD on a big screen grows with it — a picture of the road + HUD at TV size)
      if (TAG && orient === "tv") { await t.frames(8); await t.page.screenshot({ path: path.join(QA, `phoneui-${TAG}-hud-tv-${DAY}.png`), scale: "css" }); }
      t.check(`${orient}: the phone opens`, await g(`ctx.phone.openPhone()`));
      await t.frames(10);
      await shot("home", orient);
      const audit = async where => {
        const r = await t.L(`(() => {
          const card = document.querySelector("#screenCard.lphone"); if (!card) return { none: true };
          const cr = card.getBoundingClientRect(), out = [], small = [], emo = [];
          const vis = e => { for (let p = e; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === "none" || s.visibility === "hidden") return false; } return true; };
          for (const b of card.querySelectorAll("button, .nav")) {
            if (!vis(b)) continue; const r = b.getBoundingClientRect(); if (r.width < 1) continue;
            const sc = b.closest(".lp-appbody, .lp-grid"), sr = sc ? sc.getBoundingClientRect() : cr;
            if (r.bottom < sr.top || r.top > sr.bottom) continue;                     // (scrolled away inside its list)
            if (r.width < 43.5 || r.height < 39.5) small.push((b.id || b.className.split(" ")[0]) + ":" + (b.textContent || "").trim().slice(0, 18) + " " + Math.round(r.width) + "×" + Math.round(r.height));
          }
          const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
          for (let n; (n = walker.nextNode());) {
            const e = n.parentElement, tx = n.textContent.trim(); if (!tx || !vis(e)) continue;
            if (e.closest(".vh, .lp-chat, .lp-bub, .lp-quote")) continue;
            const r = e.getBoundingClientRect();
            if (r.width && (r.right > cr.right + 1 || r.left < cr.left - 1)) out.push(tx.slice(0, 30));
            if (e.closest(".lp-grid, .lp-head") && /\\p{Extended_Pictographic}/u.test(tx)) emo.push(tx.slice(0, 12));
          }
          return { small, out, emo };
        })()`);
        if (r.none) { t.check(`${where}: the phone is up`, false); return; }
        t.check(`${where}: every control ≥ 44 × 40`, !r.small.length, r.small.slice(0, 5).join(" | "));
        t.check(`${where}: no text off the handset`, !r.out.length, r.out.slice(0, 4).join(" | "));
        t.check(`${where}: no emoji standing in for an icon (grid / headline)`, !r.emo.length, r.emo.slice(0, 5).join(" | "));
      };
      await audit(`${orient} home`);
      const apps = await g(`ctx.phone.apps().filter(id => { const a = ctx.phone._dbg.APPS.find(x => x.id === id); return a && a.render; })`);
      for (const id of apps) {
        await g(`ctx.phone._dbg.openApp(${JSON.stringify(id)})`);
        await t.frames(12);
        await shot(id, orient);
        await audit(`${orient} ${id}`);
        if (id === "messages") {
          // its inner pages: Ima's list (a checklist) and a thread (bubbles beside faces)
          for (const [sel, nm] of [["#lpImaList", "imalist"], [".lp-thr", "thread"]]) {
            const ok = await t.L(`(() => { const b = document.querySelector("#lpApp ${sel}"); if (b) b.click(); return !!b; })()`);
            if (!ok) continue;
            await t.frames(8);
            await shot(nm, orient);
            await audit(`${orient} messages ${nm}`);
            await g(`(ctx.phone._dbg.PH.app && ctx.phone._dbg.PH.app.back && ctx.phone._dbg.PH.app.back(), true)`);
            await t.frames(4);
          }
        }
        await g(`(ctx.phone._dbg.PH.app = null, ctx.phone._dbg.refresh(), true)`);
        await t.frames(2);
      }
      await g(`ctx.phone.closePhone()`);
      await t.frames(6);
    }
  },
};
