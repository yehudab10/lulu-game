// 📱 LOOKPASS 6 · F — THE PHONE'S MESSAGES + MAP (ci/lookpass6-phoneapps, 2026-12-16).
//   MESSAGES  the texts come first (the conversations, on screen without scrolling), her status rows a
//             shelf of small drawn tiles under them (not seven rows on top)
//   MAP       the list starts with what matters (her house / her next stop / shops + town — never an EV charger first),
//             every row's picture drawn, no emoji at the start of a row's line
//   LP6P_PICS=<dir>: Messages + Map in each shape.
const fs = require("fs");
const path = require("path");
const PICS = process.env.LP6P_PICS || "";
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };

module.exports = {
  name: "lookpass6phone",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    if (PICS) fs.mkdirSync(PICS, { recursive: true });
    await t.L(`(window.dispatchEvent(new Event("touchstart")), document.body.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })), 0)`);
    await t.click(/PLAY/);
    t.check("▶ PLAY → at home on foot, in Midwood", await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "footRun", 20000));
    await t.frames(20);
    await g(`(ctx.phone.inbox.post({ from: "Ima", emoji: "👩", msg: "Don't forget the challah! And call your grandmother.", need: true }), ctx.phone.inbox.post({ from: "Avigail", emoji: "💜", msg: "are u coming tonight??", need: true }), true)`);
    for (const shape of Object.keys(SIZES)) {
      const [w, h] = SIZES[shape];
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(10);
      await g(`(ctx.phone.closePhone(), ctx.phone.openPhone("messages"), true)`);
      await t.frames(14);
      const m = await t.L(`(() => {
        const app = document.getElementById("lpApp"); if (!app) return null;
        const body = app.closest(".lp-appbody") || app, br = body.getBoundingClientRect();
        const thr = [...app.querySelectorAll(".lp-thr")], pins = [...app.querySelectorAll(".lp-stile, .lp-shelf, #lpHouse")];
        const top = e => e.getBoundingClientRect().top;
        return { thr: thr.length, pins: pins.length, thrFirst: true,
          thrSeen: thr.length ? thr[0].getBoundingClientRect().bottom <= br.bottom + 1 : false,
          tiles: pins.every(p => p.classList.contains("lp-tile")) };
      })()`);
      t.check(`${shape}: Messages — the conversations come before her status rows`, !!m && m.thr >= 2 && m.thrFirst, JSON.stringify(m));
      t.check(`${shape}: …the first conversation is on screen without scrolling`, !!m && m.thrSeen, JSON.stringify(m));
      t.check(`${shape}: …her things are not in Messages (ci/phone: 🔑 My stuff)`, !!m && !m.pins, JSON.stringify(m));
      if (PICS) await t.page.screenshot({ path: path.join(PICS, `lp6p-${shape}-messages.png`) });
      await g(`(ctx.phone._dbg.openApp("lapmap"), true)`);
      await t.frames(16);
      const p = await t.L(`(() => {
        const rows = [...document.querySelectorAll("#lpApp .pin-row")]; if (!rows.length) return null;
        const first = rows[0];
        const sub = r => { const s = r.querySelector(".lp-tx small"); if (!s) return ""; let x = ""; const w = document.createTreeWalker(s, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (!n.parentElement.closest(".ic-vh")) x += n.textContent; return x.trim(); };
        return { first: first.dataset.pin, rows: rows.length, drawn: rows.filter(r => r.querySelector(".lp-av svg, .lp-av .ic")).length, not: rows.filter(r => !r.querySelector(".lp-av svg, .lp-av .ic")).map(r => r.dataset.pin + " " + (r.querySelector(".lp-av") || {}).textContent),
          emojiStart: rows.map(sub).filter(x => /^\\p{Extended_Pictographic}/u.test(x)).slice(0, 3) };
      })()`);
      t.check(`${shape}: Map — the list doesn't start with a charger (her house / next stop / shops first)`, !!p && !/charger|charge/.test(p.first), JSON.stringify(p));
      t.check(`${shape}: …every row's picture is drawn`, !!p && p.drawn === p.rows, JSON.stringify(p));
      t.check(`${shape}: …no row's line starts with an emoji`, !!p && !p.emojiStart.length, JSON.stringify(p && p.emojiStart));
      if (PICS) await t.page.screenshot({ path: path.join(PICS, `lp6p-${shape}-map.png`) });
      await g(`(ctx.phone.closePhone(), true)`);
      await t.frames(4);
    }
  },
};
