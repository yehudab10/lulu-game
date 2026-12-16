// 🎮 LOOKPASS 4 › CONTROLS AS A PICTURE, NOT A TABLE (ci/lookpass4-controls, 2026-12-16 — golden rule 12): the button
// guide was a 3-column wall of text (upright, labels wrapped to four lines). Now:
//   • tabs Touch · Controller · Keyboard; a touch phone opens on Touch — a DRAWN picture of its two layouts (driving, on foot);
//   • Controller / Keyboard: rows grouped Driving / On foot / Anywhere, a drawn button + a short name (≤ 2 lines on a phone);
//   • the long notes the features add stay as hidden text (the other tests' /carjack/ /Ride trick/ still find them);
//   • it fits: on screen, no sideways scroll, at 390×844 / 844×390 / 667×375. No bindings change.
module.exports = {
  name: "lookpass4controls",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&randomCalls=0",
  save3d: { settings: { quality: "low" }, f: { meta: { tutorialDone: true } } },
  async run(t) {
    const g = t.game;
    const at = async (w, h) => { await t.page.setViewportSize({ width: w, height: h }); await t.frames(10); };
    const open = async () => { await g(`(L3.openView("home"), true)`); await t.frames(4); await t.L(`(window.dispatchEvent(new Event("touchstart")), 0)`); await t.frames(2); await g(`L3.openMenuItem("title", "controls")`); await t.frames(10); };
    const fits = () => t.L(`(() => { const c = document.getElementById("screenCard"); if (!c || !c.classList.contains("controls-card")) return null; const r = c.getBoundingClientRect();
      const rows = [...c.querySelectorAll(".ctl-t")].map(e => ({ t: e.textContent, h: e.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(e).lineHeight) || 17 }));
      return { tab: (c.querySelector(".ctl-tab.on") || {}).dataset?.ct, figs: c.querySelectorAll(".ctl-ph svg").length, groups: c.querySelectorAll(".ctl-g").length, rows: rows.length,
        tall: rows.filter(x => x.h > x.lh * 2.2).map(x => x.t.slice(0, 30)), over: c.scrollWidth - c.clientWidth, on: r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 }; })()`);
    for (const [w, h] of [[390, 844], [844, 390], [667, 375]]) {
      await at(w, h);
      await open();
      const a = await fits();
      t.check(`${w}×${h} touch: the controls open on the Touch tab — a drawing of both layouts (${JSON.stringify(a)})`, !!a && a.tab === "touch" && a.figs === 2 && a.over <= 1 && a.on);
      await t.shot(`touch-${w}x${h}`);
      await t.L(`document.getElementById("ctlTab_pad").click()`); await t.frames(6);
      const b = await fits();
      t.check(`${w}×${h} controller tab: rows grouped (Driving · On foot · Anywhere), each name ≤ 2 lines, it fits (${JSON.stringify(b)})`, !!b && b.tab === "pad" && b.groups === 3 && b.rows >= 15 && !b.tall.length && b.over <= 1 && b.on);
      await t.shot(`pad-${w}x${h}`);
      await t.L(`document.getElementById("ctlTab_keyboard").click()`); await t.frames(6);
      const k = await fits();
      t.check(`${w}×${h} keyboard tab too (${JSON.stringify(k)})`, !!k && k.tab === "keyboard" && k.groups === 3 && !k.tall.length && k.over <= 1);
      await t.shot(`keys-${w}x${h}`);
      await t.tap(1); await t.frames(6);
    }
    const html = await t.L(`import("./js/core/screens.js").then(m => m.controlsHtml())`);
    t.check("the long notes stay as hidden text (carjack, Ride trick, Bail out, Jump, Look around, the phone)", /carjack/.test(html) && /Ride trick/.test(html) && /Bail out/.test(html) && /Jump/.test(html) && /Look around/.test(html) && /Lulu's phone/.test(html));
    t.check("no row says 'On foot:' twice (the group says it)", !/On foot: /.test(html.replace(/<span class="ic-vh">.*?<\/span>/g, "")));
  },
};
