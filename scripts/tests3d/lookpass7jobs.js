// 💼 LOOKPASS 7 · D — THE 📱 JOBS APP, DRAWN (ci/lookpass7-jobs, 2026-12-17; golden rule 12a). The Jobs app showed its
// side jobs as emoji (a strip of them while she can't take one, an emoji on each job's row). Now every picture in the app
// is drawn in the phone's style (a rounded-square tile with the drawn thing, like lookpass6's Messages / Map): the
// waiting strip, each job's row, the tip line — no emoji showing anywhere in the app, in both states (waiting / take one)
// and all three shapes (390×844, 844×390, 667×375), nothing cut off the sides.
// `--shots`: smoke-shots/3d-lookpass7jobs-<state>-<w>x<h>.png.
module.exports = {
  name: "lookpass7jobs",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  save2d: { totalCoins: 500, cruiseUnlocked: true, cruisePlayed: true, ownedSkins: ["pink"], selectedSkin: "pink", convictions: 0, offenses: 0, wanted: [] },
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const look = () => t.L(`(() => {
      const app = document.getElementById("lpApp"); if (!app) return null;
      const emo = []; const tw = document.createTreeWalker(app, NodeFilter.SHOW_TEXT); let n;
      while ((n = tw.nextNode())) { const p = n.parentElement; if (!p || p.closest(".vh, .ic-vh, svg") || !p.offsetParent) continue; const m = n.textContent.match(/\\p{Extended_Pictographic}/gu); if (m) emo.push(...m); }
      const avs = [...app.querySelectorAll(".lp-av, .lp-strip i")].filter(e => e.offsetParent);
      const bare = avs.filter(a => !a.querySelector("svg, img")).map(a => a.textContent.slice(0, 6));
      const ar = app.getBoundingClientRect();
      const off = [...app.querySelectorAll(".lp-row, .lp-card, .lp-note, .lp-fine")].filter(e => { const r = e.getBoundingClientRect(); return e.offsetParent && (r.left < ar.left - 1 || r.right > ar.right + 1); }).map(e => e.textContent.slice(0, 16));
      const hd = document.querySelector(".lphone .lp-head"), why = app.querySelector(".lp-why"), hb = hd ? hd.getBoundingClientRect().bottom : 0;
      const bar = why ? { top: Math.round(why.getBoundingClientRect().top), head: Math.round(hb), ok: why.getBoundingClientRect().top >= hb - 1 } : null;
      return { bar, emo: [...new Set(emo)], pics: avs.length, bare, off, rows: app.querySelectorAll(".lp-job").length, strip: app.querySelectorAll(".lp-strip i").length };
    })()`);
    const SIZES = [[390, 844], [844, 390], [667, 375]];
    const shoot = async (state, want) => {
      for (const [w, h] of SIZES) {
        await t.page.setViewportSize({ width: w, height: h }); await t.frames(6);
        await g(`(ctx.phone.isOpen && ctx.phone.closePhone(), ctx.phone.openPhone("jobs"), true)`);
        await t.frames(14);
        const q = await look();
        t.check(`${state} ${w}×${h}: the app shows what it should (${JSON.stringify(q && { rows: q.rows, strip: q.strip })})`, !!q && want(q));
        t.check(`${state} ${w}×${h}: every picture drawn, no emoji showing (${JSON.stringify(q && { emo: q.emo, bare: q.bare, pics: q.pics })})`, !!q && !q.emo.length && !q.bare.length && q.pics > 0);
        t.check(`${state} ${w}×${h}: nothing off the sides (${JSON.stringify(q && q.off)})`, !!q && !q.off.length);
        if (state === "waiting") t.check(`${state} ${w}×${h}: the "why" bar opens whole below the header (${JSON.stringify(q && q.bar)})`, !!q && !!q.bar && q.bar.ok);
        await t.shot(`${state}-${w}x${h}`);
      }
      await g(`(ctx.phone.closePhone(), true)`);
      await t.page.setViewportSize({ width: 390, height: 844 }); await t.frames(4);
    };

    await t.until(`__lulu3d.state === "title"`, "title", 90000);
    await g(`(L3.startRun({ mode: "cruise", quick: true }), true)`);
    if (!await t.until(`__lulu3d.state === "playing"`, "cruise starts", 120000)) return;
    await g(`(ctx.traffic.config.enabled = false, ctx.traffic.clear(), true)`);
    await t.frames(10);
    // 1. driving: the jobs she can take, one row each
    await shoot("take", q => q.rows >= 3);
    // 2. on foot: she can't take one — the line why + the strip of what's waiting
    await g(`(ctx.foot.start("parked", { noIntro: true, drivable: true }), true)`);
    await t.until(`__lulu3d.state === "footRun"`, "on foot", 10000);
    await t.frames(8);
    await shoot("waiting", q => q.strip >= 3 && q.rows === 0);
  },
};
