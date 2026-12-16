// 📝 LOOKPASS 6 · D — THE FIRST GOAL + WORDS A NEW PHONE PLAYER DOESN'T NEED (ci/lookpass6-goals, 2026-12-16).
//   • frame one's goal line SHOWS: a drawn list + pips for the progress (no bare "0/3"), a drawn picture for the next thing,
//     the distance as its own chip — and the 📱 Messages "Next" is the SAME thing the line points at;
//   • the title on a touch phone never shows the "Got a controller?…" sentence;
//   • 📱 Jobs while the first-drive lesson runs: a plain line ("Jobs open after your first drive."), no emoji blob.
//   LP6G_PICS=<dir>: the goal line (3 shapes), the Messages row, the title, the Jobs lock.
const fs = require("fs");
const path = require("path");
const PICS = process.env.LP6G_PICS || "";
const SIZES = { up: [390, 844], side: [844, 390], small: [667, 375] };

module.exports = {
  name: "lookpass6goals",
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  query: "&enable=all&randomCalls=0",
  async run(t) {
    const g = t.game;
    if (PICS) fs.mkdirSync(PICS, { recursive: true });
    const pic = async n => { if (PICS) await t.page.screenshot({ path: path.join(PICS, `lp6g-${n}.png`) }); };
    await t.L(`(window.dispatchEvent(new Event("touchstart")), document.body.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true })), 0)`);
    await g(`(L3.setState("title"), true)`);
    await t.frames(20);
    const ctl = await t.L(`/Got a controller/.test((document.getElementById("screenCard") || {}).textContent || "")`);
    t.check("a touch phone's title: no 'Got a controller?' sentence", !ctl);
    await pic("title-up");
    await t.click(/PLAY/);
    t.check("▶ PLAY → at home on foot", await t.until(`__lulu3d.state === "footRun" && __lulu3d.ctx.town.active`, "footRun", 20000));
    await t.until(`!!document.querySelector("#objLine .day-chip")`, "the goal line", 20000);
    await t.frames(20);
    for (const shape of Object.keys(SIZES)) {
      const [w, h] = SIZES[shape];
      await t.page.setViewportSize({ width: w, height: h });
      await t.frames(16);
      const r = await t.L(`(() => {
        const c = document.querySelector("#objLine .day-chip"); if (!c) return null;
        const vis = n => { for (let e = n.parentElement; e && e !== c.parentElement; e = e.parentElement) if (e.classList.contains("ic-vh")) return false; return true; };
        let shown = ""; const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (vis(n)) shown += n.textContent;
        const b = c.getBoundingClientRect();
        return { shown: shown.replace(/\\s+/g, " ").trim(), pips: c.querySelectorAll(".dc-pips i").length, pic: !!c.querySelector(".dc-next svg, .dc-next .ic"),
          far: !!c.querySelector(".dc-far"), whole: b.left >= 0 && b.right <= innerWidth && b.top >= 0, emoji: /\\p{Extended_Pictographic}/u.test(shown) };
      })()`);
      t.check(`${shape}: the goal line shows — pips, not a bare count; a drawn picture for the next thing; the distance as a chip`, !!r && r.pips >= 2 && !/\d\/\d/.test(r.shown) && r.pic && r.far && !r.emoji, JSON.stringify(r));
      t.check(`${shape}: …whole on the screen`, !!r && r.whole, JSON.stringify(r));
      await pic(`line-${shape}`);
    }
    await t.page.setViewportSize({ width: 390, height: 844 });
    await t.frames(10);
    // the 📱 says the same "next"
    const hud = await g(`ctx.day.next ? ctx.day.next() : null`);
    const lineWords = await t.L(`(document.querySelector("#objLine .day-chip .dc-next b, #objLine .day-chip small") || {}).textContent || ""`);
    await g(`(ctx.phone.openPhone("messages"), true)`);
    await t.frames(14);
    const row = await t.L(`(document.querySelector("#lpImaList small") || {}).textContent || ""`);
    await pic("messages-up");
    const nextText = hud && hud.text ? hud.text : "";
    t.check("📱 Messages' 'Next' is the thing the goal line points at", !!nextText && row.includes(nextText), JSON.stringify({ hud, row, lineWords }));
    // 📱 Jobs during the first-drive lesson: plain words, no emoji blob
    await g(`(ctx.phone.closePhone(), true)`);
    await t.frames(4);
    await g(`ctx.foot.debug.getIn()`);
    await t.until(`__lulu3d.state === "playing"`, "driving", 30000);
    const calm = await g(`!!(ctx.meta && ctx.meta.calm && ctx.meta.calm())`);
    await g(`(ctx.phone.openPhone("jobs"), true)`);
    await t.frames(14);
    const lock = await t.L(`(document.querySelector("#lpApp .lp-lock") || {}).textContent || ""`);
    await pic("jobs-up");
    t.check("📱 Jobs during the lesson: a plain line, no emoji, no 'driving lesson'", !calm || (!!lock && !/\p{Extended_Pictographic}/u.test(lock.replace(/^🔒\s*/, "")) && !/driving lesson/i.test(lock)), JSON.stringify({ calm, lock }));
    await g(`(ctx.phone.closePhone(), true)`);
  },
};
