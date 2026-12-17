// 📸 LOOKPASS 6 · E — PHOTO MODE AS A CAMERA APP (ci/lookpass6-photo, 2026-12-16): drawn icons on round buttons (no emoji
// in the bar), every button a real thumb target (≥ 44 px), the bar whole on the screen in all three phone shapes, no badge /
// chip row across the top of the picture, the how-to line only the first times (then gone).
//   LP6E_PICS=<dir>: photo mode per shape.
const fs = require("fs");
const path = require("path");
const PICS = process.env.LP6E_PICS || "";
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };

module.exports = {
  name: "lookpass6photo",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    if (PICS) fs.mkdirSync(PICS, { recursive: true });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), document.body.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })), 0)`);
    await t.click(/PLAY/);
    t.check("▶ PLAY → at home on foot", await t.until(`__lulu3d.state === "footRun"`, "footRun", 20000));
    await t.frames(20);
    let n = 0;
    for (const shape of Object.keys(SIZES)) {
      const [w, h] = SIZES[shape];
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(8);
      await g(`(ctx.phone.openPhone(), ctx.phone._dbg.openApp("camera"), true)`);
      if (!await t.until(`__lulu3d.state === "playPhoto"`, `${shape}: photo mode`, 10000)) continue;
      n++;
      await t.frames(12);
      const r = await t.L(`(() => {
        const bar = document.querySelector("#pp-ui .pp-bar"); if (!bar) return null;
        const shown = el => { let x = ""; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); for (let k; (k = w.nextNode());) if (!k.parentElement.closest(".ic-vh")) x += k.textContent; return x; };
        const btns = [...bar.querySelectorAll(".pp-btn")].filter(b => b.offsetParent !== null);
        const small = btns.filter(b => { const e = b.querySelector(".e") || b, q = e.getBoundingClientRect(); return q.width < 43.5 || q.height < 43.5; }).map(b => b.dataset.act);
        const br = bar.getBoundingClientRect(), top = document.querySelector("#pp-ui .pp-top");
        return { emoji: /\\p{Extended_Pictographic}/u.test(shown(bar)), drawn: btns.filter(b => b.querySelector("svg, img")).length, n: btns.length, small,
          whole: br.left >= 0 && br.right <= innerWidth && br.top >= 0 && br.bottom <= innerHeight, topText: top && top.offsetParent !== null ? shown(top).trim() : "" };
      })()`);
      t.check(`${shape}: the bar is drawn round buttons, no emoji`, !!r && !r.emoji && r.drawn === r.n && r.n >= 6, JSON.stringify(r));
      t.check(`${shape}: every button ≥ 44 px`, !!r && !r.small.length, JSON.stringify(r && r.small));
      t.check(`${shape}: the bar whole on the screen`, !!r && r.whole, JSON.stringify(r));
      t.check(`${shape}: no badge / chip row across the top of the picture`, !!r && !r.topText, JSON.stringify(r && r.topText));
      // the world's markers (her car's pink cone, the goal beam, "go here" lights) stay out of her pictures
      const MK = `(() => { const out = { drawn: 0, all: 0 }; ctx.scene.traverse(o => { if (!/^(HomeCarMarker|DayBeacon|WorldBeacon)$/.test(o.name || "")) return;
        let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false; if (!vis) return;
        o.traverse(m => { if (!m.isMesh) return; out.all++; if (m.layers.test(ctx.camera.layers)) out.drawn++; }); }); return out; })()`;
      const mk = await g(MK);
      t.check(`${shape}: no world marker (the pink car cone, a goal beam) drawn in photo mode`, mk.drawn === 0, JSON.stringify(mk));
      if (shape === "up") t.check("(there was a marker up to hide: her car's cone at home)", mk.all > 0, JSON.stringify(mk));
      if (PICS) await t.page.screenshot({ path: path.join(PICS, `lp6e-${shape}.png`) });
      // (later opens: the how-to line is gone after its moment)
      if (n === 3) {
        await t.frames(200);
        const help = await t.L(`(() => { const e = document.querySelector("#pp-ui .pp-help"); return e ? getComputedStyle(e).opacity : "none"; })()`);
        t.check(`the how-to line is gone after its moment (opacity ${help})`, help === "none" || +help < 0.05);
      }
      await t.L(`(() => { const b = document.querySelector('[data-act="exit"]'); if (b) b.click(); return !!b; })()`);
      await t.until(`__lulu3d.state !== "playPhoto"`, `${shape}: Done closes it`, 10000);
      const back = await g(MK);
      t.check(`${shape}: …and they're back after Done`, back.drawn === back.all, JSON.stringify(back));
      await g(`(ctx.phone.closePhone && ctx.phone.closePhone(), true)`);
      await t.frames(6);
    }
  },
};
